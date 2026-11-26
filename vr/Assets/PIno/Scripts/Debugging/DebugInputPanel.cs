using System.Collections.Generic;
using System.Linq;
using PIno.Actions;
using PIno.Baby;
using PIno.Hands;
using PIno.Scenario;
using UnityEngine;
using UnityEngine.InputSystem;

namespace PIno.Debugging
{
    /// <summary>
    /// Dùng khi chạy trên laptop (không có kính): bấm phím F để giả thao tác, đổi trạng thái bé,
    /// chạy kịch bản và xem tiến trình. Dùng phím F vì phím chữ đã bị XR Interaction Simulator chiếm.
    /// </summary>
    public class DebugInputPanel : MonoBehaviour
    {
        [SerializeField] BabyController _baby;
        [SerializeField] ScenarioRunner _runner;
        [SerializeField] bool _showPanel = true;

        readonly Queue<string> _log = new Queue<string>();
        GUIStyle _style, _big;

        static readonly (Key key, string label, BabyState state)[] StateKeys =
        {
            (Key.F1, "Bé bình thường", BabyState.Normal),
            (Key.F2, "Bé sặc", BabyState.Choking),
            (Key.F3, "Bé tím tái", BabyState.Cyanotic),
            (Key.F4, "Bé co giật", BabyState.Seizure),
        };

        // Thao tác giả: gửi kèm vùng + tư thế tay đúng như khi tay thật làm
        static readonly (Key key, string label, string action, string zone, string pose)[] ActionKeys =
        {
            (Key.F5, "Úp bé lên tay", ActionIds.TurnProne, "", "head_down"),
            (Key.F6, "Vỗ lưng", ActionIds.BackBlow, nameof(BabyZoneType.Back), HandPoses.OpenPalm),
            (Key.F7, "Lật ngửa", ActionIds.TurnSupine, "", ""),
            (Key.F8, "Ấn ngực", ActionIds.ChestThrust, nameof(BabyZoneType.Chest), HandPoses.TwoFingers),
            (Key.F11, "(SAI) Cho uống nước", ActionIds.GiveWater, "", ""),
        };

        void Awake()
        {
            if (!_baby) _baby = FindFirstObjectByType<BabyController>();
            if (!_runner) _runner = FindFirstObjectByType<ScenarioRunner>();
            _hands = FindFirstObjectByType<HandTracker>();
            _recognizer = FindFirstObjectByType<BabyActionRecognizer>();
        }

        HandTracker _hands;
        BabyActionRecognizer _recognizer;

        void OnEnable()
        {
            ActionBus.Performed += OnAction;
            if (_runner) _runner.Message += OnMessage;
        }

        void OnDisable()
        {
            ActionBus.Performed -= OnAction;
            if (_runner) _runner.Message -= OnMessage;
        }

        void Update()
        {
            var kb = Keyboard.current;
            if (kb == null) return;

            if (kb[Key.F12].wasPressedThisFrame) _showPanel = !_showPanel;

            foreach (var (key, _, state) in StateKeys)
                if (kb[key].wasPressedThisFrame && _baby) _baby.SetState(state);

            foreach (var (key, _, action, zone, pose) in ActionKeys)
                if (kb[key].wasPressedThisFrame) ActionBus.Publish(action, "debug", zone, pose);

            if (_runner)
            {
                if (kb[Key.F9].wasPressedThisFrame) { _log.Clear(); _runner.StartScenario(); }
                if (kb[Key.F10].wasPressedThisFrame) { _log.Clear(); _runner.ResetScenario(); }
            }
        }

        void OnAction(ActionEvent e) => Push("→ " + e);
        void OnMessage(string text, MessageKind kind) => Push(kind switch
        {
            MessageKind.Warning or MessageKind.Fail => $"<color=#ff6b6b>{text}</color>",
            MessageKind.Success => $"<color=#6bff8f>{text}</color>",
            MessageKind.Incident => $"<color=#ffd36b><b>{text}</b></color>",
            MessageKind.Advice => $"<color=#c9a6ff><i>{text}</i></color>",
            _ => text,
        });

        void Push(string line)
        {
            _log.Enqueue(line);
            while (_log.Count > 9) _log.Dequeue();
        }

        void OnGUI()
        {
            if (!_showPanel) return;
            _style ??= new GUIStyle(GUI.skin.label) { fontSize = 14, richText = true, wordWrap = true };
            _big ??= new GUIStyle(_style) { fontSize = 18 };

            // Đặt bên phải để không che bảng hướng dẫn phím của XR Interaction Simulator (bên trái)
            const float w = 340f;
            GUILayout.BeginArea(new Rect(Screen.width - w - 10, 10, w, Screen.height - 20), GUI.skin.box);
            GUILayout.Label("<b>P-Ino debug</b>  (F12 ẩn/hiện)", _style);
            GUILayout.Label($"Trạng thái bé: <b>{(_baby ? _baby.State.ToString() : "-")}</b>", _style);

            if (_runner)
            {
                GUILayout.Space(4);
                GUILayout.Label("F9: chạy kịch bản   F10: làm lại", _style);
                if (_runner.Phase != ScenarioPhase.Idle && _runner.Data != null)
                {
                    GUILayout.Label($"<b>{_runner.Data.name}</b> · {_runner.Phase}", _style);
                    if (_runner.Phase == ScenarioPhase.Active)
                    {
                        GUILayout.Label($"Còn <b>{_runner.TimeLeft:0}</b> giây", _big);
                        var s = _runner.CurrentStep;
                        var sr = _runner.Result.steps[_runner.CurrentStepIndex];
                        if (s != null) GUILayout.Label($"Bước {_runner.CurrentStepIndex + 1}/{_runner.Data.steps.Count} ({sr.done}/{sr.required}): {s.instruction}", _style);
                    }
                    if (_runner.Phase == ScenarioPhase.Finished)
                    {
                        var r = _runner.Result;
                        GUILayout.Label(r.success ? "<color=#6bff8f><b>THÀNH CÔNG</b></color>" : "<color=#ff6b6b><b>CHƯA ĐẠT</b></color>", _big);
                        GUILayout.Label($"Phản ứng: {(r.reactionSeconds < 0 ? "không" : r.reactionSeconds.ToString("0.0") + "s")} · Tổng: {r.totalSeconds:0.0}s · Lỗi: {r.errors.Count}", _style);
                        if (r.reviewLessons.Count > 0) GUILayout.Label("Bài ôn: " + string.Join(", ", r.reviewLessons), _style);
                    }
                }
            }

            if (_hands)
            {
                GUILayout.Space(4);
                GUILayout.Label(_hands.HasSubsystem ? "<b>Tay</b> (XR Hands)" : "<b>Tay</b>: <color=#ff6b6b>chưa có dữ liệu tay</color>", _style);
                if (!_hands.Left.tracked && !_hands.Right.tracked)
                    GUILayout.Label("<color=#ffd36b>Simulator đang ở tay cầm: bấm ] rồi ] lần nữa để đổi sang bàn tay</color>", _style);
                foreach (var h in new[] { _hands.Left, _hands.Right })
                    GUILayout.Label(h.tracked
                        ? $"{h.side}: {h.pose} · chạm: {(_recognizer ? _recognizer.DebugState(h.side) : "-")} · {h.palmVelocity.magnitude:0.00} m/s"
                        : $"{h.side}: không thấy", _style);
            }

            GUILayout.Space(4);
            foreach (var (key, label, _) in StateKeys) GUILayout.Label($"{key}: {label}", _style);
            foreach (var (key, label, _, _, _) in ActionKeys) GUILayout.Label($"{key}: {label}", _style);
            GUILayout.Space(6);
            GUILayout.Label("<b>Diễn biến</b>", _style);
            foreach (var line in _log.Reverse()) GUILayout.Label(line, _style);
            GUILayout.EndArea();
        }
    }
}
