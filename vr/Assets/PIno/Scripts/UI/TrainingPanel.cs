using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using PIno.Scenario;
using TMPro;
using UnityEngine;
using UnityEngine.UI;

namespace PIno.UI
{
    /// <summary>
    /// Bảng nổi trong phòng ảo: thanh tiêu đề, icon bước hiện tại, hướng dẫn lớn, chấm tiến độ,
    /// đồng hồ, diễn biến, kết quả, nút Bắt đầu / Làm lại / Hướng dẫn (bấm bằng tay).
    /// </summary>
    public class TrainingPanel : MonoBehaviour
    {
        [Serializable] public class ActionIcon { public string action; public Sprite sprite; }

        [SerializeField] ScenarioRunner _runner;
        [SerializeField] TutorialPanel _tutorial;

        [Header("Chữ")]
        [SerializeField] TMP_Text _title;
        [SerializeField] TMP_Text _version;
        [SerializeField] TMP_Text _headline;
        [SerializeField] TMP_Text _timer;
        [SerializeField] TMP_Text _step;
        [SerializeField] TMP_Text _feed;
        [SerializeField] TMP_Text _result;

        [Header("Hình")]
        [SerializeField] Image _header;
        [SerializeField] Image _timerPill;
        [SerializeField] Image _stepIcon;
        [SerializeField] RectTransform _dotsRoot;
        [SerializeField] Sprite _dotSprite;
        [SerializeField] Sprite _logo, _iconSuccess, _iconWarning, _iconTimer;
        [SerializeField] List<ActionIcon> _actionIcons = new List<ActionIcon>();

        [Header("Nút")]
        [SerializeField] Button _startButton;
        [SerializeField] Button _resetButton;
        [SerializeField] Button _helpButton;

        readonly Queue<string> _lines = new Queue<string>();
        readonly List<Image> _dots = new List<Image>();
        float _flash;
        Color _flashColor;

        void Awake()
        {
            if (!_runner) _runner = FindFirstObjectByType<ScenarioRunner>();
            if (!_tutorial) _tutorial = GetComponentInChildren<TutorialPanel>(true);
            if (_version) _version.text = "v" + Application.version;
            if (_startButton) _startButton.onClick.AddListener(() => { _lines.Clear(); _runner.StartScenario(); });
            if (_resetButton) _resetButton.onClick.AddListener(() => { _lines.Clear(); _runner.ResetScenario(); });
            if (_helpButton) _helpButton.onClick.AddListener(() => { if (_tutorial) _tutorial.Show(); });
        }

        void OnEnable()
        {
            if (!_runner) return;
            _runner.Message += OnMessage;
            _runner.PhaseChanged += OnPhase;
            _runner.StepProgress += OnStepProgress;
            OnPhase(_runner.Phase);
        }

        void OnDisable()
        {
            if (!_runner) return;
            _runner.Message -= OnMessage;
            _runner.PhaseChanged -= OnPhase;
            _runner.StepProgress -= OnStepProgress;
        }

        // ---------- Sự kiện từ kịch bản ----------
        void OnPhase(ScenarioPhase p)
        {
            bool idle = p == ScenarioPhase.Idle, done = p == ScenarioPhase.Finished;
            Show(_startButton, idle || done);
            Show(_resetButton, !idle);
            Show(_helpButton, idle || done);
            if (_result) _result.gameObject.SetActive(done);
            if (_feed) _feed.gameObject.SetActive(!done);
            if (_title) _title.text = _runner.Data != null ? _runner.Data.name : "Sẵn Sàng Đón Bé";

            switch (p)
            {
                case ScenarioPhase.Idle:
                    SetIcon(_logo);
                    Set(_headline, "Tập xử lý khi bé gặp nguy hiểm.\nBấm <b>Bắt đầu</b> khi bạn sẵn sàng.");
                    Set(_step, ""); Set(_feed, "");
                    BuildDots(0);
                    break;
                case ScenarioPhase.Calm:
                    SetIcon(_logo);
                    Set(_headline, "Bé đang bú… hãy để ý bé nhé.");
                    BuildDots(_runner.Data.steps.Count);
                    break;
                case ScenarioPhase.Active:
                    SetIcon(_iconWarning);
                    break;
                case ScenarioPhase.Finished:
                    SetIcon(_runner.Result != null && _runner.Result.success ? _iconSuccess : _iconWarning);
                    ShowResult(_runner.Result);
                    break;
            }
            RefreshFeed();
        }

        void OnMessage(string text, MessageKind kind)
        {
            string coral = UIPalette.HexOf(UIPalette.CoralStrong), teal = UIPalette.HexOf(UIPalette.Teal);
            switch (kind)
            {
                case MessageKind.Incident:
                    Set(_headline, $"<color=#{coral}><b>{text}</b></color>");
                    Flash(UIPalette.CoralStrong);
                    break;
                case MessageKind.Instruction:
                    var s = _runner.CurrentStep;
                    if (s != null) SetIcon(IconFor(s.action) ?? _iconWarning);
                    if (_runner.Data != null && _runner.Data.difficulty == "hard") break; // mức khó: không gợi ý
                    Set(_headline, text);
                    break;
                case MessageKind.Warning:
                    // "Sai vị trí! <hướng dẫn>" → chỉ giữ phần trước dấu ! (hướng dẫn đã hiện ở dòng lớn)
                    int bang = text.IndexOf('!');
                    Push($"<color=#{coral}>! {(bang > 0 && bang < text.Length - 1 ? text.Substring(0, bang) : text.TrimEnd('!'))}</color>");
                    Flash(UIPalette.CoralStrong);
                    break;
                case MessageKind.Advice:
                    Push($"<color=#8E6FB8><i>{text}</i></color>");
                    break;
                case MessageKind.Success:
                    Set(_headline, $"<color=#{UIPalette.HexOf(UIPalette.Success)}><b>{text}</b></color>");
                    Flash(UIPalette.Success);
                    break;
                case MessageKind.Fail:
                    Set(_headline, $"<color=#{coral}><b>{text}</b></color>");
                    break;
                default:
                    Push($"<color=#{teal}>{text}</color>");
                    break;
            }
        }

        void OnStepProgress(ScenarioStep step, StepResult sr)
        {
            var name = Short(step);
            Push(sr.required > 1 ? $"<color=#{UIPalette.HexOf(UIPalette.Teal)}>• {name} {sr.done}/{sr.required}</color>" : $"<color=#{UIPalette.HexOf(UIPalette.Teal)}>• {name}</color>");
        }

        static string Short(ScenarioStep s) => s.action switch
        {
            "back_blow" => "Vỗ lưng",
            "chest_thrust" => "Ấn ngực",
            "turn_prone" => "Úp bé",
            "turn_supine" => "Lật ngửa",
            _ => s.id,
        };

        // ---------- Mỗi frame ----------
        void Update()
        {
            if (!_runner) return;
            bool active = _runner.Phase == ScenarioPhase.Active;

            if (_timerPill) _timerPill.gameObject.SetActive(active);
            if (active)
            {
                float left = _runner.TimeLeft;
                Set(_timer, $"{left:0}s");
                if (_timerPill) _timerPill.color = left <= 10f ? UIPalette.CoralStrong : UIPalette.Teal;

                int i = _runner.CurrentStepIndex;
                if (i >= 0)
                {
                    var sr = _runner.Result.steps[i];
                    Set(_step, $"Bước {i + 1}/{_runner.Data.steps.Count}" + (sr.required > 1 ? $"  ·  {sr.done}/{sr.required}" : ""));
                }
            }
            else Set(_step, "");

            UpdateDots();

            if (_header)
            {
                _flash = Mathf.MoveTowards(_flash, 0f, Time.deltaTime * 1.2f);
                _header.color = Color.Lerp(UIPalette.Teal, _flashColor, _flash);
            }
        }

        // ---------- Chấm tiến độ ----------
        void BuildDots(int count)
        {
            if (!_dotsRoot) return;
            foreach (var d in _dots) if (d) Destroy(d.gameObject);
            _dots.Clear();
            for (int i = 0; i < count; i++)
            {
                var go = new GameObject("Dot" + i, typeof(RectTransform), typeof(Image));
                go.transform.SetParent(_dotsRoot, false);
                ((RectTransform)go.transform).sizeDelta = new Vector2(26, 26);
                var img = go.GetComponent<Image>();
                img.sprite = _dotSprite;
                img.raycastTarget = false;
                _dots.Add(img);
            }
        }

        void UpdateDots()
        {
            if (_dots.Count == 0 || _runner.Result == null) return;
            int cur = _runner.CurrentStepIndex;
            for (int i = 0; i < _dots.Count && i < _runner.Result.steps.Count; i++)
            {
                bool done = _runner.Result.steps[i].completed;
                _dots[i].color = done ? UIPalette.Mint : i == cur ? UIPalette.CoralStrong : UIPalette.Pending;
                _dots[i].rectTransform.localScale = Vector3.one * (i == cur && _runner.Phase == ScenarioPhase.Active ? 1f + 0.15f * Mathf.Sin(Time.time * 6f) : 1f);
            }
        }

        // ---------- Kết quả ----------
        void ShowResult(SessionResult r)
        {
            if (r == null || !_result) return;
            string ok = UIPalette.HexOf(UIPalette.Success), bad = UIPalette.HexOf(UIPalette.CoralStrong), ink = UIPalette.HexOf(UIPalette.Ink);
            var sb = new StringBuilder();
            sb.AppendLine(r.success ? $"<color=#{ok}><b>ĐẠT</b></color>" : $"<color=#{bad}><b>CHƯA ĐẠT</b></color>");
            sb.AppendLine($"<color=#{ink}>Phản ứng sau: <b>{(r.reactionSeconds < 0 ? "không phản ứng" : r.reactionSeconds.ToString("0.0") + " giây")}</b>   ·   Lỗi: <b>{r.errors.Count}</b></color>");
            foreach (var e in r.errors.Take(3)) sb.AppendLine($"<color=#{bad}>• {e.message}</color>");
            if (r.reviewLessons.Count > 0) sb.AppendLine($"<color=#{UIPalette.HexOf(UIPalette.Teal)}>App sẽ giao {r.reviewLessons.Count} bài ôn cho bạn.</color>");
            _result.text = sb.ToString();
        }

        // ---------- Tiện ích ----------
        Sprite IconFor(string action) => _actionIcons.FirstOrDefault(a => a.action == action)?.sprite;

        void SetIcon(Sprite s)
        {
            if (!_stepIcon) return;
            _stepIcon.sprite = s;
            _stepIcon.enabled = s;
            _stepIcon.preserveAspect = true;
        }

        void Push(string line)
        {
            _lines.Enqueue(line);
            while (_lines.Count > 3) _lines.Dequeue();
            RefreshFeed();
        }

        void RefreshFeed() => Set(_feed, string.Join("\n", _lines.Reverse()));
        void Flash(Color c) { _flashColor = c; _flash = 1f; }
        static void Show(Button b, bool on) { if (b) b.gameObject.SetActive(on); }
        static void Set(TMP_Text t, string s) { if (t && t.text != s) t.text = s; }
    }
}
