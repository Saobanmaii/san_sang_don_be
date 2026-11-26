using System.Collections;
using System.Collections.Generic;
using System.IO;
using PIno.Baby;
using TMPro;
using UnityEngine;

namespace PIno.Debugging
{
    /// <summary>
    /// Quay video demo trong Editor: chạy AutoPilot (2 tay giả có hình), ghi từng khung hình JPG ở 30 fps
    /// (Time.captureFramerate nên video mượt dù máy chậm), kèm phụ đề theo từng bước.
    /// Ghép video bằng ffmpeg: Temp/PInoVideo/frame_%05d.jpg.
    /// </summary>
    [DefaultExecutionOrder(1000)]
    public class DemoRecorder : MonoBehaviour
    {
        public const string OutDir = "Temp/PInoVideo";
        public static bool IsRecording => s_Current != null;

        static DemoRecorder s_Current;
        Camera _cam;
        RenderTexture _rt;
        Texture2D _tex;
        TextMeshPro _caption;
        Transform _baby;
        Vector3 _look;
        int _frame;
        bool _drop;
        readonly List<Renderer> _hidden = new();

        static readonly Dictionary<string, string> Captions = new()
        {
            { "start", "Bế bé: luồn cẳng tay xuống dưới lưng bé rồi nhấc lên" },
            { "on_arm_supine", "Bé bị sặc! Kẹp bé giữa hai cẳng tay, xoay để úp bé, đầu thấp" },
            { "on_arm_prone", "Vỗ lưng 5 cái vào giữa hai bả vai" },
            { "sandwich_back", "Kẹp lại, lật ngửa bé, vẫn giữ đầu thấp" },
            { "on_arm_supine_again", "Ấn ngực 5 lần bằng 2 ngón tay" },
            { "done", "Bé thở lại bình thường: ĐẠT" },
            { "drop_before", "Thử nghiêng tay quá dốc..." },
            { "drop_after", "Bé trượt rơi: hệ thống ghi lỗi \"Làm rơi bé\"" },
        };

        public static void Record(bool dropTest)
        {
            if (s_Current) return;
            s_Current = new GameObject("DemoRecorder").AddComponent<DemoRecorder>();
            s_Current._drop = dropTest;
        }

        IEnumerator Start()
        {
            if (Directory.Exists(OutDir)) foreach (var f in Directory.GetFiles(OutDir, "*.jpg")) File.Delete(f);
            Directory.CreateDirectory(OutDir);
            _baby = FindFirstObjectByType<BabyController>().transform;
            _look = _baby.position;

            // Ẩn tay cầm/tia của bộ giả lập XR (chỉ để video gọn)
            var rig = GameObject.Find("XR Origin Hands (XR Rig)");
            if (rig)
                foreach (var r in rig.GetComponentsInChildren<Renderer>())
                    if (r.enabled) { r.enabled = false; _hidden.Add(r); }

            _cam = new GameObject("DemoCam").AddComponent<Camera>();
            _cam.transform.SetParent(transform, false);
            _cam.fieldOfView = 52f;
            _cam.nearClipPlane = 0.02f;
            _rt = new RenderTexture(1280, 720, 24) { antiAliasing = 4 };
            _cam.targetTexture = _rt;
            _tex = new Texture2D(1280, 720, TextureFormat.RGB24, false);
            PlaceCamera(1f);
            MakeCaption();

            Time.captureFramerate = 30;
            ScenarioAutoPilot.ShowHands = true;
            ScenarioAutoPilot.Checkpoint += OnCheckpoint;
            if (_drop) ScenarioAutoPilot.RunDropTest(); else ScenarioAutoPilot.RunHands();
            yield return null;
            _started = true;
        }

        bool _started;
        float _doneAt = -1f;

        // Chụp sau khi mọi thứ (kể cả xương bé trong LateUpdate) đã cập nhật
        void LateUpdate()
        {
            if (!_started) return;
            PlaceCamera(0.08f);
            Capture();
            if (!ScenarioAutoPilot.IsRunning && _doneAt < 0f) _doneAt = Time.time;
            if ((_doneAt >= 0f && Time.time - _doneAt > 2.5f) || _frame > 30 * 90) { _started = false; Stop(); }
        }

        void OnCheckpoint(string name)
        {
            if (Captions.TryGetValue(name, out var text) && _caption) _caption.text = text;
        }

        void PlaceCamera(float follow)
        {
            // Góc nhìn ngang vai người tập, hơi chếch phải, nhìn theo bé (mượt)
            _look = Vector3.Lerp(_look, _baby.position, follow);
            var target = _look + new Vector3(-0.12f, 0.05f, 0.05f);
            _cam.transform.position = target + new Vector3(0.42f, 0.42f, -0.78f);
            _cam.transform.LookAt(target);
        }

        void MakeCaption()
        {
            var font = FindFirstObjectByType<PIno.UI.TrainingPanel>()?.GetComponentInChildren<TMP_Text>(true)?.font;
            _caption = new GameObject("Caption").AddComponent<TextMeshPro>();
            _caption.transform.SetParent(_cam.transform, false);
            _caption.transform.localPosition = new Vector3(0f, -0.155f, 0.4f);
            if (font) _caption.font = font;
            _caption.fontSize = 0.28f;
            _caption.fontStyle = FontStyles.Bold;
            _caption.alignment = TextAlignmentOptions.Center;
            _caption.rectTransform.sizeDelta = new Vector2(0.62f, 0.08f);
            _caption.color = Color.white;
            _caption.outlineWidth = 0.25f;
            _caption.outlineColor = new Color32(46, 111, 115, 255);
            _caption.text = "";
        }

        void Capture()
        {
            _cam.Render();
            var prev = RenderTexture.active;
            RenderTexture.active = _rt;
            _tex.ReadPixels(new Rect(0, 0, 1280, 720), 0, 0);
            _tex.Apply();
            RenderTexture.active = prev;
            File.WriteAllBytes(Path.Combine(OutDir, $"frame_{_frame++:00000}.jpg"), _tex.EncodeToJPG(92));
        }

        void Stop()
        {
            Time.captureFramerate = 0;
            ScenarioAutoPilot.ShowHands = false;
            ScenarioAutoPilot.Checkpoint -= OnCheckpoint;
            foreach (var r in _hidden) if (r) r.enabled = true;
            Debug.Log($"[DemoRecorder] Done: {_frame} frames → {Path.GetFullPath(OutDir)}");
            Destroy(_rt); Destroy(_tex);
            s_Current = null;
            Destroy(gameObject);
        }
    }
}
