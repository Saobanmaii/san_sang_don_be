using System;
using System.Collections.Generic;

namespace PIno.Scenario
{
    // Cấu trúc file kịch bản JSON (Assets/PIno/Scenarios/*.json). Đọc bằng JsonUtility nên:
    // - trường thiếu trong JSON sẽ nhận giá trị mặc định ở đây
    // - trạng thái bé ghi bằng tên: "Normal", "Crying", "Choking", "Cyanotic", "Seizure", "Recovered"

    [Serializable]
    public class ScenarioData
    {
        public string id;
        public string name;
        public string description;
        public string difficulty = "easy";       // "easy" | "hard"
        public string startState = "Normal";

        public ScenarioTrigger trigger = new ScenarioTrigger();
        public float timeLimitSeconds = 60f;      // tính từ lúc sự cố bắt đầu

        public List<ScenarioStep> steps = new List<ScenarioStep>();
        public List<ScenarioEscalation> escalations = new List<ScenarioEscalation>();
        public List<ScenarioWrongAction> wrongActions = new List<ScenarioWrongAction>();
        public List<ScenarioAdvice> wrongAdvice = new List<ScenarioAdvice>();

        public string onSuccessState = "Recovered";
        public string onFailState = "Cyanotic";
        public string successMessage = "Bạn đã làm đúng!";
        public string failMessage = "Quá thời gian. Hãy xem lại các bước.";
        public List<string> reviewLessons = new List<string>();
    }

    [Serializable]
    public class ScenarioTrigger
    {
        public float afterSeconds = 5f;           // sau bao lâu thì sự cố xảy ra
        public string babyState = "Choking";
        public string message;                    // thông báo khi sự cố bắt đầu
    }

    [Serializable]
    public class ScenarioStep
    {
        public string id;
        public string action;                     // ActionIds, ví dụ "back_blow"
        public string zone;                       // để trống = không bắt buộc vùng
        public string handPose;                   // để trống = không bắt buộc tư thế tay
        public int count = 1;                     // số lần cần làm
        public string instruction;                // hướng dẫn hiện cho người dùng (mức dễ)
        public string reviewLesson;               // bài ôn trên app nếu sai/thiếu bước này
    }

    [Serializable]
    public class ScenarioEscalation
    {
        public float atSecond;                    // giây sau khi sự cố bắt đầu, nếu chưa xong
        public string babyState;
        public string message;
    }

    [Serializable]
    public class ScenarioWrongAction
    {
        public string action;                     // thao tác sai, ví dụ "give_water"
        public string message;                    // giải thích vì sao sai
        public string babyState;                  // bé phản ứng (để trống = không đổi)
        public string reviewLesson;
    }

    [Serializable]
    public class ScenarioAdvice
    {
        public float atSecond;                    // giây sau khi sự cố bắt đầu
        public string text;                       // câu ông bà khuyên sai
        public string audio;                      // tên file âm thanh (sau này)
    }
}
