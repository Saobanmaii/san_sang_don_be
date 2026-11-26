namespace PIno.Baby
{
    /// <summary>Trạng thái của em bé. Kịch bản đổi trạng thái theo cách người dùng xử lý.</summary>
    public enum BabyState
    {
        Normal,     // bình thường
        Crying,     // khóc
        Choking,    // sặc, ho
        Cyanotic,   // tím tái (nặng, sắp nguy)
        Seizure,    // co giật
        Recovered,  // đã ổn lại sau sự cố
    }

    /// <summary>Các vùng trên người bé, dùng để biết tay chạm vào đâu.</summary>
    public enum BabyZoneType
    {
        Head,
        Neck,
        Back,
        Chest,
        Mouth,
        Face,
    }
}
