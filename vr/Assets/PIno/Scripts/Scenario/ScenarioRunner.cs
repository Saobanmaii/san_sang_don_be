using System;
using System.Linq;
using PIno.Actions;
using PIno.Baby;
using UnityEngine;

namespace PIno.Scenario
{
    public enum ScenarioPhase { Idle, Calm, Active, Finished }
    public enum MessageKind { Info, Incident, Instruction, Warning, Advice, Success, Fail }

    /// <summary>
    /// Chạy một kịch bản JSON: chờ → sự cố xảy ra → theo dõi thao tác theo từng bước → kết thúc + kết quả.
    /// Không biết gì về giao diện; UI nghe các event bên dưới.
    /// </summary>
    public class ScenarioRunner : MonoBehaviour
    {
        [SerializeField] BabyController _baby;
        [SerializeField] TextAsset _scenarioJson;
        [SerializeField] bool _startOnPlay;

        public ScenarioData Data { get; private set; }
        public ScenarioPhase Phase { get; private set; } = ScenarioPhase.Idle;
        public SessionResult Result { get; private set; }
        /// <summary>Giây kể từ khi sự cố bắt đầu (0 nếu chưa xảy ra).</summary>
        public float Elapsed => Phase == ScenarioPhase.Active || Phase == ScenarioPhase.Finished ? _endOrNow - _incidentAt : 0f;
        public float TimeLeft => Data == null ? 0f : Mathf.Max(0f, Data.timeLimitSeconds - Elapsed);
        public int CurrentStepIndex => Result == null ? -1 : Result.steps.FindIndex(s => !s.completed);
        public ScenarioStep CurrentStep => CurrentStepIndex >= 0 ? Data.steps[CurrentStepIndex] : null;

        public event Action<ScenarioPhase> PhaseChanged;
        public event Action<string, MessageKind> Message;
        public event Action<ScenarioStep, StepResult> StepProgress;
        public event Action<SessionResult> Finished;
        /// <summary>Lượt đang tập bị bỏ dở (bấm Làm lại giữa chừng).</summary>
        public event Action<SessionResult> Aborted;

        float _calmStart, _incidentAt, _finishedAt;
        float _endOrNow => Phase == ScenarioPhase.Finished ? _finishedAt : Time.time;
        bool[] _escalationDone, _adviceDone;
        bool[] _wrongOrderReported;

        void OnEnable() => ActionBus.Performed += OnAction;
        void OnDisable() => ActionBus.Performed -= OnAction;

        void Start()
        {
            if (_startOnPlay) StartScenario();
        }

        public void SetScenario(TextAsset json)
        {
            _scenarioJson = json;
            ResetScenario();
        }

        public void StartScenario()
        {
            if (!_scenarioJson) { Debug.LogError("[Scenario] Chưa gán file kịch bản."); return; }
            Data = JsonUtility.FromJson<ScenarioData>(_scenarioJson.text);
            if (Data == null || Data.steps == null || Data.steps.Count == 0)
            {
                Debug.LogError($"[Scenario] File {_scenarioJson.name} không hợp lệ hoặc không có bước nào.");
                return;
            }

            Result = new SessionResult
            {
                scenarioId = Data.id,
                scenarioName = Data.name,
                difficulty = Data.difficulty,
                startedAtUtc = DateTime.UtcNow.ToString("o"),
                steps = Data.steps.Select(s => new StepResult { id = s.id, action = s.action, required = Mathf.Max(1, s.count) }).ToList(),
            };
            _escalationDone = new bool[Data.escalations.Count];
            _adviceDone = new bool[Data.wrongAdvice.Count];
            _wrongOrderReported = new bool[Data.steps.Count];

            SetBaby(Data.startState);
            _calmStart = Time.time;
            SetPhase(ScenarioPhase.Calm);
            Say($"Bắt đầu: {Data.name}", MessageKind.Info);
        }

        public void ResetScenario()
        {
            // Đang tập dở mà bấm Làm lại → vẫn ghi nhận lượt này là "bỏ dở"
            if (Result != null && (Phase == ScenarioPhase.Calm || Phase == ScenarioPhase.Active))
            {
                Result.aborted = true;
                Result.totalSeconds = Elapsed;
                Aborted?.Invoke(Result);
            }
            Data = null;
            Result = null;
            if (_baby) _baby.SetState(BabyState.Normal);
            SetPhase(ScenarioPhase.Idle);
        }

        void Update()
        {
            switch (Phase)
            {
                case ScenarioPhase.Calm:
                    if (Time.time - _calmStart >= Data.trigger.afterSeconds) BeginIncident();
                    break;

                case ScenarioPhase.Active:
                    float t = Elapsed;
                    for (int i = 0; i < Data.escalations.Count; i++)
                    {
                        if (_escalationDone[i] || t < Data.escalations[i].atSecond) continue;
                        _escalationDone[i] = true;
                        SetBaby(Data.escalations[i].babyState);
                        if (!string.IsNullOrEmpty(Data.escalations[i].message)) Say(Data.escalations[i].message, MessageKind.Warning);
                    }
                    for (int i = 0; i < Data.wrongAdvice.Count; i++)
                    {
                        if (_adviceDone[i] || t < Data.wrongAdvice[i].atSecond) continue;
                        _adviceDone[i] = true;
                        Say(Data.wrongAdvice[i].text, MessageKind.Advice);
                    }
                    if (t >= Data.timeLimitSeconds)
                    {
                        AddError("timeout", null, CurrentStep?.id, "Hết thời gian xử lý.");
                        Finish(false);
                    }
                    break;
            }
        }

        void BeginIncident()
        {
            _incidentAt = Time.time;
            SetBaby(Data.trigger.babyState);
            SetPhase(ScenarioPhase.Active);
            Say(string.IsNullOrEmpty(Data.trigger.message) ? "Có chuyện xảy ra với bé!" : Data.trigger.message, MessageKind.Incident);
            AnnounceCurrentStep();
        }

        void OnAction(ActionEvent e)
        {
            // Làm rơi bé: lỗi chung, tính cả lúc chờ sự cố (đang chăm bé bình thường)
            if (e.Id == ActionIds.DropBaby && (Phase == ScenarioPhase.Calm || Phase == ScenarioPhase.Active)
                && !Data.wrongActions.Any(w => w.action == e.Id))
            {
                AddError("drop_baby", e.Id, CurrentStep?.id, "Làm rơi bé.", "be-be-dung-cach");
                Say("Cẩn thận! Bé bị rơi. Giữ cẳng tay nằm ngang, đỡ chắc đầu và cổ bé.", MessageKind.Warning);
                return;
            }
            if (Phase != ScenarioPhase.Active) return;
            float t = Elapsed;

            // 1) Thao tác sai được kịch bản liệt kê
            var wrong = Data.wrongActions.FirstOrDefault(w => w.action == e.Id);
            if (wrong != null)
            {
                AddError("wrong_action", e.Id, null, wrong.message, wrong.reviewLesson);
                if (!string.IsNullOrEmpty(wrong.babyState)) SetBaby(wrong.babyState);
                Say(wrong.message, MessageKind.Warning);
                return;
            }

            int cur = CurrentStepIndex;
            if (cur < 0) return;
            var step = Data.steps[cur];
            var sr = Result.steps[cur];

            // 2) Đúng thao tác của bước hiện tại
            if (e.Id == step.action)
            {
                if (!string.IsNullOrEmpty(step.zone) && e.Zone.Length > 0 && e.Zone != step.zone)
                {
                    AddError("wrong_zone", e.Id, step.id, $"Sai vị trí: cần {step.zone}, bạn làm ở {e.Zone}.", step.reviewLesson);
                    Say($"Sai vị trí! {step.instruction}", MessageKind.Warning);
                    return;
                }
                if (!string.IsNullOrEmpty(step.handPose) && e.Pose.Length > 0 && e.Pose != step.handPose)
                {
                    AddError("wrong_pose", e.Id, step.id, $"Sai tư thế: cần {step.handPose}.", step.reviewLesson);
                    Say($"Sai tư thế! {step.instruction}", MessageKind.Warning);
                    return;
                }

                if (Result.reactionSeconds < 0f) Result.reactionSeconds = t;
                sr.done++;
                if (sr.done >= sr.required)
                {
                    sr.completed = true;
                    sr.completedAtSecond = t;
                }
                StepProgress?.Invoke(step, sr);

                if (Result.steps.All(s => s.completed)) Finish(true);
                else if (sr.completed) AnnounceCurrentStep();
                return;
            }

            // 3) Làm bước sau trước khi xong bước hiện tại
            int later = Data.steps.FindIndex(cur + 1, s => s.action == e.Id);
            if (later >= 0 && !_wrongOrderReported[later])
            {
                _wrongOrderReported[later] = true;
                AddError("wrong_order", e.Id, step.id, $"Sai thứ tự: chưa xong \"{step.instruction}\".", step.reviewLesson);
                Say($"Chưa đúng thứ tự! {step.instruction}", MessageKind.Warning);
            }
        }

        void Finish(bool success)
        {
            _finishedAt = Time.time;
            Result.success = success;
            Result.totalSeconds = Elapsed;
            foreach (var l in Data.reviewLessons) AddLesson(l);
            if (!success)
                for (int i = 0; i < Data.steps.Count; i++)
                    if (!Result.steps[i].completed) AddLesson(Data.steps[i].reviewLesson);

            SetBaby(success ? Data.onSuccessState : Data.onFailState);
            SetPhase(ScenarioPhase.Finished);
            Say(success ? Data.successMessage : Data.failMessage, success ? MessageKind.Success : MessageKind.Fail);
            Debug.Log("[Scenario] Result: " + JsonUtility.ToJson(Result, true));
            Finished?.Invoke(Result);
        }

        void AnnounceCurrentStep()
        {
            var s = CurrentStep;
            if (s != null && !string.IsNullOrEmpty(s.instruction)) Say(s.instruction, MessageKind.Instruction);
        }

        void AddError(string type, string action, string stepId, string message, string lesson = null)
        {
            Result.errors.Add(new SessionError { type = type, action = action, stepId = stepId, atSecond = Elapsed, message = message });
            AddLesson(lesson);
        }

        void AddLesson(string lesson)
        {
            if (!string.IsNullOrEmpty(lesson) && !Result.reviewLessons.Contains(lesson)) Result.reviewLessons.Add(lesson);
        }

        void SetBaby(string state)
        {
            if (!_baby || string.IsNullOrEmpty(state)) return;
            if (Enum.TryParse(state, true, out BabyState s)) _baby.SetState(s);
            else Debug.LogWarning($"[Scenario] Trạng thái bé không hợp lệ: {state}");
        }

        void SetPhase(ScenarioPhase p)
        {
            Phase = p;
            PhaseChanged?.Invoke(p);
        }

        void Say(string text, MessageKind kind)
        {
            if (string.IsNullOrEmpty(text)) return;
            Debug.Log($"[Scenario] ({kind}) {text}");
            Message?.Invoke(text, kind);
        }
    }
}
