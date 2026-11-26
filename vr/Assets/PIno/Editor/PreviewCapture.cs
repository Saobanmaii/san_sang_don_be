// Chụp ảnh xem trước em bé ra file PNG (để Claude kiểm tra hình mà không cần người chụp màn hình).
using System.IO;
using PIno.Baby;
using UnityEditor;
using UnityEngine;

namespace PIno.EditorTools
{
    public static class PreviewCapture
    {
        public const string OutDir = "Temp/PInoPreview";

        [MenuItem("P-Ino/Debug/Capture baby preview")]
        public static void CaptureBaby()
        {
            var baby = Object.FindFirstObjectByType<BabyController>();
            if (!baby) { Debug.LogError("[P-Ino] Không thấy em bé."); return; }
            var c = baby.transform.position;
            Shot("baby_top", c + new Vector3(0.15f, 0.75f, -0.35f), c);
            Shot("baby_side", c + new Vector3(0f, 0.25f, -0.9f), c);
            Shot("room", new Vector3(0f, 1.6f, -2.2f), c);
            Debug.Log("[P-Ino] Preview saved to " + Path.GetFullPath(OutDir));
        }

        [MenuItem("P-Ino/Debug/Close tutorial")]
        static void CloseTutorial()
        {
            var t = Object.FindFirstObjectByType<PIno.UI.TutorialPanel>();
            if (t && t.IsOpen) t.Hide();
        }

        [MenuItem("P-Ino/Debug/Reset tutorial (show again next Play)")]
        static void ResetTutorial()
        {
            PlayerPrefs.DeleteKey("pino_tutorial_seen_v2");
            PlayerPrefs.Save();
        }

        static int s_PlayerShot;

        [MenuItem("P-Ino/Debug/Capture player view")]
        public static void CapturePlayerView()
        {
            // Đứng chỗ người dùng xuất phát (cao 1,6 m), nhìn về bàn thay tã và bảng hướng dẫn
            // Góc nhìn rộng gần giống trong kính (~90°)
            Shot($"player_{s_PlayerShot++}", new Vector3(0f, 1.6f, -0.35f), new Vector3(-0.15f, 1.05f, 0.2f), 1280, 800, 80f);
            Debug.Log("[P-Ino] Player view saved: player_" + (s_PlayerShot - 1));
        }

        [MenuItem("P-Ino/Debug/Capture panel close-up")]
        public static void CapturePanel()
        {
            var panel = Object.FindFirstObjectByType<PIno.UI.TrainingPanel>();
            if (!panel) return;
            var t = panel.transform;
            Shot("panel", t.position - t.forward * 0.75f, t.position, 1600, 1100);
        }

        [MenuItem("P-Ino/Debug/Capture baby preview + zones")]
        public static void CaptureZones()
        {
            var baby = Object.FindFirstObjectByType<BabyController>();
            if (!baby) return;
            var temp = new System.Collections.Generic.List<GameObject>();
            var colors = new System.Collections.Generic.Dictionary<BabyZoneType, Color>
            {
                { BabyZoneType.Head, new Color(1f, 0.9f, 0.2f) }, { BabyZoneType.Face, new Color(1f, 0.5f, 0f) },
                { BabyZoneType.Mouth, Color.red }, { BabyZoneType.Neck, Color.magenta },
                { BabyZoneType.Chest, Color.green }, { BabyZoneType.Back, Color.cyan },
            };
            try
            {
                foreach (var z in baby.GetComponentsInChildren<BabyZone>())
                {
                    var box = z.GetComponent<BoxCollider>();
                    var cube = GameObject.CreatePrimitive(PrimitiveType.Cube);
                    cube.hideFlags = HideFlags.HideAndDontSave;
                    Object.DestroyImmediate(cube.GetComponent<Collider>());
                    cube.transform.SetPositionAndRotation(z.transform.TransformPoint(box.center), z.transform.rotation);
                    cube.transform.localScale = Vector3.Scale(box.size, z.transform.lossyScale);
                    var m = new Material(Shader.Find("Universal Render Pipeline/Unlit"));
                    m.SetColor("_BaseColor", colors[z.Type]);
                    cube.GetComponent<Renderer>().sharedMaterial = m;
                    temp.Add(cube);
                }
                var c = baby.transform.position;
                Shot("zones_top", c + new Vector3(0.1f, 0.7f, -0.3f), c);
                Shot("zones_side", c + new Vector3(0f, 0.02f, -0.8f), c);
            }
            finally
            {
                foreach (var t in temp) { Object.DestroyImmediate(t.GetComponent<Renderer>().sharedMaterial); Object.DestroyImmediate(t); }
            }
        }

        // Đổi trạng thái bé khi đang Play (để thử màu da mà không cần bấm phím)
        [MenuItem("P-Ino/Debug/Baby state: Normal")] static void SNormal() => SetState(BabyState.Normal);
        [MenuItem("P-Ino/Debug/Baby state: Choking")] static void SChoking() => SetState(BabyState.Choking);
        [MenuItem("P-Ino/Debug/Baby state: Cyanotic")] static void SCyan() => SetState(BabyState.Cyanotic);
        [MenuItem("P-Ino/Debug/Baby state: Seizure")] static void SSeizure() => SetState(BabyState.Seizure);

        [MenuItem("P-Ino/Debug/Auto-run scenario (correct)")] static void AutoOk() => Auto(true);
        [MenuItem("P-Ino/Debug/Auto-run scenario (mistakes)")] static void AutoBad() => Auto(false);
        [MenuItem("P-Ino/Debug/Log hand status")]
        static void LogHands()
        {
            var t = Object.FindFirstObjectByType<PIno.Hands.HandTracker>();
            if (!t) { Debug.LogWarning("[P-Ino] Không có HandTracker."); return; }
            foreach (var h in new[] { t.Left, t.Right })
                Debug.Log($"[Hands] subsystem={t.HasSubsystem} {h.side}: tracked={h.tracked} pose={h.pose} palm={h.palm} " +
                          $"ext(i,m,r,l)={h.indexExtended},{h.middleExtended},{h.ringExtended},{h.littleExtended}");
        }

        [MenuItem("P-Ino/Debug/Auto-run scenario (synthetic hands + captures)")]
        static void AutoHands()
        {
            if (!Application.isPlaying) { Debug.LogWarning("[P-Ino] Bấm Play trước."); return; }
            HookCaptures();
            PIno.Debugging.ScenarioAutoPilot.RunHands();
        }

        [MenuItem("P-Ino/Debug/Record demo video")]
        static void RecordDemo()
        {
            if (!Application.isPlaying) { Debug.LogWarning("[P-Ino] Bấm Play trước."); return; }
            PIno.Debugging.ScenarioAutoPilot.Checkpoint -= OnCheckpoint;   // không chụp ảnh lẻ khi quay
            PIno.Debugging.DemoRecorder.Record(false);
        }

        [MenuItem("P-Ino/Debug/Record drop demo video")]
        static void RecordDropDemo()
        {
            if (!Application.isPlaying) { Debug.LogWarning("[P-Ino] Bấm Play trước."); return; }
            PIno.Debugging.ScenarioAutoPilot.Checkpoint -= OnCheckpoint;
            PIno.Debugging.DemoRecorder.Record(true);
        }

        [MenuItem("P-Ino/Debug/Auto-run drop test")]
        static void AutoDrop()
        {
            if (!Application.isPlaying) { Debug.LogWarning("[P-Ino] Bấm Play trước."); return; }
            HookCaptures();
            PIno.Debugging.ScenarioAutoPilot.RunDropTest();
        }

        // Mỗi mốc của AutoPilot → chụp 2 ảnh quanh bé (ngang + chéo trên)
        static void HookCaptures()
        {
            PIno.Debugging.ScenarioAutoPilot.Checkpoint -= OnCheckpoint;
            PIno.Debugging.ScenarioAutoPilot.Checkpoint += OnCheckpoint;
        }

        static void OnCheckpoint(string name)
        {
            var baby = Object.FindFirstObjectByType<BabyController>();
            if (!baby) return;
            var c = baby.transform.position;
            Shot($"auto_{name}_side", c + new Vector3(0f, 0.1f, -0.85f), c, 960, 640, 50f);
            Shot($"auto_{name}_top", c + new Vector3(0.45f, 0.55f, -0.45f), c, 960, 640, 50f);
        }

        [MenuItem("P-Ino/Debug/Capture baby close-up (play)")]
        static void CaptureBabyCloseUp()
        {
            var baby = Object.FindFirstObjectByType<BabyController>();
            if (!baby) return;
            var c = baby.transform.position;
            Shot($"baby_close_{s_PlayerShot++}", c + new Vector3(0.05f, 0.6f, -0.45f), c, 1200, 800, 45f);
        }

        static void Auto(bool correct)
        {
            if (!Application.isPlaying) { Debug.LogWarning("[P-Ino] Bấm Play trước."); return; }
            PIno.Debugging.ScenarioAutoPilot.Run(correct);
        }

        static void SetState(BabyState s)
        {
            if (!Application.isPlaying) { Debug.LogWarning("[P-Ino] Chỉ đổi trạng thái được khi đang Play."); return; }
            var baby = Object.FindFirstObjectByType<BabyController>();
            if (baby) baby.SetState(s);
        }

        static void Shot(string name, Vector3 from, Vector3 lookAt, int width = 960, int height = 640, float fov = 45f)
        {
            Directory.CreateDirectory(OutDir);
            var go = new GameObject("PreviewCam") { hideFlags = HideFlags.HideAndDontSave };
            var cam = go.AddComponent<Camera>();
            cam.transform.position = from;
            cam.transform.LookAt(lookAt);
            cam.fieldOfView = fov;
            cam.nearClipPlane = 0.02f;
            cam.clearFlags = CameraClearFlags.Skybox;

            var rt = new RenderTexture(width, height, 24) { antiAliasing = 4 };
            var tex = new Texture2D(rt.width, rt.height, TextureFormat.RGB24, false);
            var prevActive = RenderTexture.active;
            try
            {
                cam.targetTexture = rt;
                cam.Render();
                RenderTexture.active = rt;
                tex.ReadPixels(new Rect(0, 0, rt.width, rt.height), 0, 0);
                tex.Apply();
                File.WriteAllBytes(Path.Combine(OutDir, name + ".png"), tex.EncodeToPNG());
            }
            finally
            {
                RenderTexture.active = prevActive;
                cam.targetTexture = null;
                Object.DestroyImmediate(rt);
                Object.DestroyImmediate(tex);
                Object.DestroyImmediate(go);
            }
        }
    }
}
