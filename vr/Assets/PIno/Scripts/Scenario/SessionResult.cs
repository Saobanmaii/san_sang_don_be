using System;
using System.Collections.Generic;

namespace PIno.Scenario
{
    /// <summary>Kết quả một lượt tập. Serialize ra JSON để gửi lên backend (V10).</summary>
    [Serializable]
    public class SessionResult
    {
        public string scenarioId;
        public string scenarioName;
        public string difficulty;
        public string startedAtUtc;
        public bool success;
        public bool aborted;                  // bấm Làm lại giữa chừng
        public float reactionSeconds = -1f;   // từ lúc sự cố đến thao tác đúng đầu tiên; -1 = không phản ứng
        public float totalSeconds;            // từ lúc sự cố đến khi kết thúc
        public List<StepResult> steps = new List<StepResult>();
        public List<SessionError> errors = new List<SessionError>();
        public List<string> reviewLessons = new List<string>();  // bài ôn app nên giao
    }

    [Serializable]
    public class StepResult
    {
        public string id;
        public string action;
        public int required;
        public int done;
        public bool completed;
        public float completedAtSecond = -1f;
    }

    [Serializable]
    public class SessionError
    {
        public string type;        // "wrong_action" | "wrong_order" | "wrong_zone" | "wrong_pose" | "timeout" | "advice_followed" | "drop_baby"
        public string action;
        public string stepId;
        public float atSecond;
        public string message;
    }
}
