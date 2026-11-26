using System;
using UnityEngine;

namespace PIno.Actions
{
    public enum HandSide { None, Left, Right }

    /// <summary>
    /// Một thao tác người dùng vừa làm. Id là chuỗi để khớp với file kịch bản JSON
    /// (ví dụ "back_blow", "chest_thrust", "turn_prone").
    /// Zone và Pose để trống nghĩa là nguồn không xác định được (kịch bản sẽ không đòi khớp).
    /// </summary>
    public readonly struct ActionEvent
    {
        public readonly string Id;
        public readonly string Source;   // "hand" hoặc "debug"
        public readonly string Zone;     // tên BabyZoneType, ví dụ "Back"; "" nếu không có
        public readonly string Pose;     // ví dụ "open_palm", "two_fingers"; "" nếu không có
        public readonly HandSide Hand;
        public readonly float Time;

        public ActionEvent(string id, string source, string zone = "", string pose = "", HandSide hand = HandSide.None)
        {
            Id = id;
            Source = source;
            Zone = zone ?? "";
            Pose = pose ?? "";
            Hand = hand;
            Time = UnityEngine.Time.time;
        }

        public override string ToString()
        {
            var extra = (Zone.Length > 0 ? $" @{Zone}" : "") + (Pose.Length > 0 ? $" [{Pose}]" : "") + (Hand != HandSide.None ? $" {Hand}" : "");
            return $"{Id}{extra} ({Source}, t={Time:0.0}s)";
        }
    }

    /// <summary>
    /// Kênh chung cho thao tác. Nguồn nào cũng Publish vào đây (tay thật, tay giả lập, phím debug).
    /// Kịch bản chỉ cần nghe ActionBus, không cần biết thao tác đến từ đâu.
    /// </summary>
    public static class ActionBus
    {
        public static event Action<ActionEvent> Performed;

        public static void Publish(ActionEvent e)
        {
            Debug.Log($"[Action] {e}");
            Performed?.Invoke(e);
        }

        public static void Publish(string id, string source, string zone = "", string pose = "", HandSide hand = HandSide.None)
            => Publish(new ActionEvent(id, source, zone, pose, hand));

        // Domain reload có thể bị tắt trong Editor; xóa listener cũ khi vào Play
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
        static void ResetStatics() => Performed = null;
    }

    /// <summary>Tên các thao tác dùng chung giữa code và kịch bản.</summary>
    public static class ActionIds
    {
        // Thao tác đúng (tùy tình huống)
        public const string BackBlow = "back_blow";
        public const string ChestThrust = "chest_thrust";
        public const string TurnProne = "turn_prone";     // úp bé lên cẳng tay, đầu thấp
        public const string TurnSupine = "turn_supine";   // lật ngửa bé
        public const string SupportNeck = "support_neck";
        public const string RemoveBlanket = "remove_blanket";
        public const string LayOnSide = "lay_on_side";    // đặt nằm nghiêng
        public const string CallEmergency = "call_emergency";

        // Thao tác sai thường gặp (mẹo dân gian)
        public const string GiveWater = "give_water";     // cho uống nước
        public const string FingerSweep = "finger_sweep"; // móc họng khi không thấy dị vật
        public const string ShakeBaby = "shake_baby";
        public const string PutInMouth = "put_in_mouth";  // nhét đồ vào miệng khi co giật

        // Lỗi chung, kịch bản nào cũng tính (không cần khai trong JSON)
        public const string DropBaby = "drop_baby";       // làm rơi bé (trượt khỏi tay, rơi xuống sàn)
    }

    /// <summary>Tên tư thế tay dùng chung.</summary>
    public static class HandPoses
    {
        public const string OpenPalm = "open_palm";       // gót bàn tay, vỗ lưng
        public const string TwoFingers = "two_fingers";   // 2 ngón ấn ngực
    }
}
