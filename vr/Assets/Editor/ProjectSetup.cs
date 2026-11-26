// Thiết lập project một lần: cài gói XR + mcp-unity, nhập các sample cần dùng.
// Chạy từ dòng lệnh (batchmode) hoặc menu P-Ino/Setup.
using System.Collections.Generic;
using System.Linq;
using UnityEditor;
using UnityEditor.PackageManager;
using UnityEditor.PackageManager.Requests;
using UnityEditor.PackageManager.UI;
using UnityEngine;

namespace PIno.EditorTools
{
    public static class ProjectSetup
    {
        static readonly string[] RegistryPackages =
        {
            "com.unity.xr.interaction.toolkit",
            "com.unity.xr.hands",
            "com.unity.xr.openxr",
            "com.unity.xr.management",
            "com.unity.cloud.gltfast",   // đọc file .glb/.gltf (mô hình em bé từ Sketchfab)
        };

        const string McpUnityGit = "https://github.com/CoderGamester/mcp-unity.git";

        static readonly Queue<string> _searchQueue = new Queue<string>();
        static readonly List<string> _toAdd = new List<string>();
        static SearchRequest _search;
        static AddAndRemoveRequest _add;
        static string _current;

        // ---------- Bước 1: cài gói ----------
        [MenuItem("P-Ino/Setup/1. Install XR packages")]
        public static void InstallPackages()
        {
            if (_search != null || (_add != null && !_add.IsCompleted))
            {
                Debug.LogWarning("[P-Ino] Đang cài gói, đợi lượt trước xong.");
                return;
            }
            _add = null;
            _searchQueue.Clear();
            _toAdd.Clear();
            foreach (var p in RegistryPackages) _searchQueue.Enqueue(p);
            EditorApplication.update += SearchLoop;
        }

        static void SearchLoop()
        {
            if (_search == null)
            {
                if (_searchQueue.Count == 0)
                {
                    EditorApplication.update -= SearchLoop;
                    if (UnityEditor.PackageManager.PackageInfo.FindForPackageName("com.gamelovers.mcp-unity") == null)
                        _toAdd.Add(McpUnityGit);
                    if (_toAdd.Count == 0)
                    {
                        Debug.Log("[P-Ino] All packages already installed.");
                        Finish(0);
                        return;
                    }
                    Debug.Log("[P-Ino] Installing: " + string.Join(", ", _toAdd));
                    _add = Client.AddAndRemove(_toAdd.ToArray());
                    EditorApplication.update += AddLoop;
                    return;
                }
                _current = _searchQueue.Dequeue();
                if (UnityEditor.PackageManager.PackageInfo.FindForPackageName(_current) != null) return; // đã cài
                _search = Client.Search(_current);
                return;
            }
            if (!_search.IsCompleted) return;

            if (_search.Status == StatusCode.Success && _search.Result.Length > 0)
            {
                // Chọn bản ổn định mới nhất (bỏ -exp, -pre); không có thì lấy bản Unity khuyên dùng
                var v = _search.Result[0].versions;
                var pick = v.compatible.Where(x => !x.Contains("-")).LastOrDefault();
                if (string.IsNullOrEmpty(pick)) pick = !string.IsNullOrEmpty(v.recommended) ? v.recommended : v.latestCompatible;
                _toAdd.Add($"{_current}@{pick}");
            }
            else
            {
                Debug.LogWarning($"[P-Ino] Search failed for {_current}, adding without version");
                _toAdd.Add(_current);
            }
            _search = null;
        }

        static void AddLoop()
        {
            if (!_add.IsCompleted) return;
            EditorApplication.update -= AddLoop;
            if (_add.Status == StatusCode.Success)
            {
                foreach (var p in _add.Result) Debug.Log($"[P-Ino] Installed {p.name}@{p.version}");
                Finish(0);
            }
            else
            {
                Debug.LogError("[P-Ino] Install failed: " + _add.Error?.message);
                Finish(1);
            }
        }

        // ---------- Bước 2: nhập sample ----------
        static readonly (string package, string sample)[] WantedSamples =
        {
            ("com.unity.xr.interaction.toolkit", "Starter Assets"),
            ("com.unity.xr.interaction.toolkit", "XR Interaction Simulator"),
            ("com.unity.xr.interaction.toolkit", "XR Device Simulator"),
            ("com.unity.xr.interaction.toolkit", "Hands Interaction Demo"),
            ("com.unity.xr.hands", "HandVisualizer"),
        };

        [MenuItem("P-Ino/Setup/2. Import XR samples")]
        public static void ImportSamples()
        {
            int code = 0;
            foreach (var (pkg, name) in WantedSamples)
            {
                var info = UnityEditor.PackageManager.PackageInfo.FindForPackageName(pkg);
                if (info == null) { Debug.LogError($"[P-Ino] Package missing: {pkg}"); code = 1; continue; }

                var sample = Sample.FindByPackage(pkg, info.version).FirstOrDefault(s => s.displayName == name);
                if (string.IsNullOrEmpty(sample.displayName))
                {
                    Debug.Log($"[P-Ino] Sample not in this version (skipped): {pkg} / {name}");
                    continue;
                }
                if (sample.isImported) { Debug.Log($"[P-Ino] Already imported: {name}"); continue; }

                var ok = sample.Import(Sample.ImportOptions.OverridePreviousImports | Sample.ImportOptions.HideImportWindow);
                Debug.Log($"[P-Ino] Import {name}: {(ok ? "ok" : "FAILED")}");
                if (!ok) code = 1;
            }
            AssetDatabase.Refresh();
            Finish(code);
        }

        static void Finish(int code)
        {
            if (Application.isBatchMode) EditorApplication.Exit(code);
        }
    }
}
