// Cấu hình & build APK cho Meta Quest 2/3.
// Menu: P-Ino/Build/1. Configure for Quest  → làm 1 lần (cần module Android Build Support)
//       P-Ino/Build/2. Build Quest APK       → mỗi lần muốn gửi bản mới (tự tăng phiên bản)
//       P-Ino/Build/3. Build & Run on Quest   → khi kính cắm thẳng vào máy này
using System.IO;
using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.XR.Management;
using UnityEditor.XR.Management.Metadata;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.XR.Hands.OpenXR;
using UnityEngine.XR.Management;
using UnityEngine.XR.OpenXR;
using UnityEngine.XR.OpenXR.Features.Interactions;
using UnityEngine.XR.OpenXR.Features.MetaQuestSupport;

namespace PIno.EditorTools
{
    public static class QuestBuild
    {
        const string AppId = "vn.ptit.pino";
        const string ProductName = "P-Ino";
        const string CompanyName = "PTIT P-Ino";
        static string BuildsDir => Path.GetFullPath(Path.Combine(Application.dataPath, "../../builds"));

        static bool AndroidAvailable()
        {
            if (BuildPipeline.IsBuildTargetSupported(BuildTargetGroup.Android, BuildTarget.Android)) return true;
            EditorUtility.DisplayDialog("P-Ino",
                "Chưa cài module Android Build Support cho Unity này.\n\nUnity Hub → Installs → 6000.0.44f1 → Add modules → Android Build Support (+ OpenJDK, Android SDK & NDK).", "OK");
            return false;
        }

        [MenuItem("P-Ino/Build/1. Configure for Quest")]
        // "Active Input Handling = Both" làm Unity hiện hộp thoại chặn build Android (treo build khi không có người bấm).
        // Code P-Ino chỉ dùng Input System mới → đặt 1 = Input System Package (New).
        static void UseNewInputSystemOnly()
        {
            var ps = AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset").FirstOrDefault();
            if (!ps) return;
            var so = new SerializedObject(ps);
            var prop = so.FindProperty("activeInputHandler");
            if (prop == null || prop.intValue == 1) return;
            prop.intValue = 1;
            so.ApplyModifiedPropertiesWithoutUndo();
            AssetDatabase.SaveAssets();
            Debug.Log("[P-Ino] Active Input Handling → Input System (New)");
        }

        public static void Configure()
        {
            if (!AndroidAvailable()) return;

            // Chuyển nền tảng sang Android (lần đầu sẽ import lại asset, mất vài phút)
            if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.Android)
                EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android, BuildTarget.Android);

            // --- Player ---
            PlayerSettings.companyName = CompanyName;
            PlayerSettings.productName = ProductName;
            PlayerSettings.SetApplicationIdentifier(NamedBuildTarget.Android, AppId);
            PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel32;
            PlayerSettings.Android.targetSdkVersion = (AndroidSdkVersions)34;   // ghim để máy nào build cũng giống nhau
            PlayerSettings.SetScriptingBackend(NamedBuildTarget.Android, ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;
            PlayerSettings.colorSpace = ColorSpace.Linear;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android, false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.Android, new[] { GraphicsDeviceType.Vulkan });
            EditorUserBuildSettings.androidBuildSubtarget = MobileTextureSubtarget.ASTC;

            // --- XR Plug-in Management: OpenXR cho Android ---
            EditorBuildSettings.TryGetConfigObject(XRGeneralSettings.settingsKey, out XRGeneralSettingsPerBuildTarget perTarget);
            if (!perTarget) { Debug.LogError("[P-Ino] Không thấy XR General Settings. Mở Project Settings → XR Plug-in Management một lần rồi chạy lại."); return; }
            var general = perTarget.SettingsForBuildTarget(BuildTargetGroup.Android);
            if (!general)
            {
                general = ScriptableObject.CreateInstance<XRGeneralSettings>();
                general.name = "Android Settings";
                var manager = ScriptableObject.CreateInstance<XRManagerSettings>();
                manager.name = "Android Providers";
                general.Manager = manager;
                perTarget.SetSettingsForBuildTarget(BuildTargetGroup.Android, general);
                AssetDatabase.AddObjectToAsset(general, perTarget);
                AssetDatabase.AddObjectToAsset(manager, perTarget);
            }
            general.InitManagerOnStart = true;
            XRPackageMetadataStore.AssignLoader(general.Manager, typeof(OpenXRLoader).FullName, BuildTargetGroup.Android);

            // --- Tính năng OpenXR ---
            UnityEditor.XR.OpenXR.Features.FeatureHelpers.RefreshFeatures(BuildTargetGroup.Android);
            var openxr = OpenXRSettings.GetSettingsForBuildTargetGroup(BuildTargetGroup.Android);
            if (!openxr) { Debug.LogError("[P-Ino] Chưa có OpenXR settings cho Android."); return; }
            Enable<MetaQuestFeature>(openxr);
            Enable<HandTracking>(openxr);
            Enable<MetaHandTrackingAim>(openxr);
            Enable<HandInteractionProfile>(openxr);
            Enable<OculusTouchControllerProfile>(openxr);
            Enable<MetaQuestTouchPlusControllerProfile>(openxr);

            EditorUtility.SetDirty(perTarget);
            EditorUtility.SetDirty(openxr);
            AssetDatabase.SaveAssets();
            Debug.Log("[P-Ino] Đã cấu hình cho Quest. Mở Project Settings → XR Plug-in Management → Project Validation, bấm Fix All nếu còn mục đỏ.");
        }

        static void Enable<T>(OpenXRSettings s) where T : UnityEngine.XR.OpenXR.Features.OpenXRFeature
        {
            var f = s.GetFeature<T>();
            if (f) f.enabled = true;
            else Debug.LogWarning($"[P-Ino] Không thấy tính năng OpenXR {typeof(T).Name}");
        }

        [MenuItem("P-Ino/Build/2. Build Quest APK")]
        public static void BuildApk() => Build(run: false);

        [MenuItem("P-Ino/Build/3. Build & Run on Quest (cable)")]
        public static void BuildAndRun() => Build(run: true);

        // APK thiếu OpenXR sẽ mở như app 2D → kiểm tra trước, thiếu thì dừng
        static bool XrReady(out string why)
        {
            why = null;
            EditorBuildSettings.TryGetConfigObject(XRGeneralSettings.settingsKey, out XRGeneralSettingsPerBuildTarget perTarget);
            var general = perTarget ? perTarget.SettingsForBuildTarget(BuildTargetGroup.Android) : null;
            if (!general || !general.Manager) { why = "Android chưa có XR settings"; return false; }
            if (!general.Manager.activeLoaders.Any(l => l is OpenXRLoader)) { why = "Android chưa bật OpenXR loader"; return false; }
            var openxr = OpenXRSettings.GetSettingsForBuildTargetGroup(BuildTargetGroup.Android);
            if (!openxr) { why = "Chưa có OpenXR settings cho Android"; return false; }
            var quest = openxr.GetFeature<MetaQuestFeature>(); var hands = openxr.GetFeature<HandTracking>();
            if (!quest || !quest.enabled) { why = "Chưa bật Meta Quest Support"; return false; }
            if (!hands || !hands.enabled) { why = "Chưa bật Hand Tracking"; return false; }
            return true;
        }

        static void Build(bool run)
        {
            if (!AndroidAvailable()) return;
            Configure();   // luôn cấu hình lại (nhanh, idempotent) để không build thiếu thứ gì
            if (EditorUserBuildSettings.activeBuildTarget != BuildTarget.Android)
            {
                Debug.LogError("[P-Ino] Dừng build: chưa chuyển được sang Android.");
                return;
            }
            if (!XrReady(out var why))
            {
                Debug.LogError("[P-Ino] Dừng build: " + why);
                return;
            }

            // SideQuest cần file .apk thường (không phải App Bundle / project Gradle)
            bool aab = EditorUserBuildSettings.buildAppBundle, export = EditorUserBuildSettings.exportAsGoogleAndroidProject;
            EditorUserBuildSettings.buildAppBundle = false;
            EditorUserBuildSettings.exportAsGoogleAndroidProject = false;
            try { DoBuild(run); }
            finally
            {
                EditorUserBuildSettings.buildAppBundle = aab;
                EditorUserBuildSettings.exportAsGoogleAndroidProject = export;
            }
        }

        static void DoBuild(bool run)
        {
            UseNewInputSystemOnly();

            // Tăng phiên bản: 0.1.0 → 0.1.1; versionCode tăng 1 để kính nhận là bản mới
            var parts = PlayerSettings.bundleVersion.Split('.').Select(p => int.TryParse(p, out var n) ? n : 0).ToList();
            while (parts.Count < 3) parts.Add(0);
            parts[2]++;
            PlayerSettings.bundleVersion = string.Join(".", parts.Take(3));
            PlayerSettings.Android.bundleVersionCode = Mathf.Max(PlayerSettings.Android.bundleVersionCode + 1, parts[0] * 10000 + parts[1] * 100 + parts[2]);

            Directory.CreateDirectory(BuildsDir);
            var apk = Path.Combine(BuildsDir, $"pino-v{PlayerSettings.bundleVersion}.apk");
            var scenes = EditorBuildSettings.scenes.Where(s => s.enabled).Select(s => s.path).ToArray();

            var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
            {
                scenes = scenes,
                locationPathName = apk,
                target = BuildTarget.Android,
                targetGroup = BuildTargetGroup.Android,
                options = run ? BuildOptions.AutoRunPlayer : BuildOptions.None,
            });

            if (report.summary.result == BuildResult.Succeeded)
            {
                Debug.Log($"[P-Ino] Build OK: {apk} ({report.summary.totalSize / (1024 * 1024)} MB, {report.summary.totalTime.TotalSeconds:0}s)");
                if (!run && !Application.isBatchMode) EditorUtility.RevealInFinder(apk);
            }
            else
            {
                Debug.LogError($"[P-Ino] Build lỗi: {report.summary.result}, {report.summary.totalErrors} lỗi. Xem Console.");
            }
        }
    }
}
