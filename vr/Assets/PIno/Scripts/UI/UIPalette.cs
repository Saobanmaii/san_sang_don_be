using UnityEngine;

namespace PIno.UI
{
    /// <summary>Bảng màu chung của giao diện (khớp bộ hình Codex vẽ).</summary>
    public static class UIPalette
    {
        public static readonly Color Mint = Hex("7FD1C7");
        public static readonly Color Teal = Hex("2E6F73");
        public static readonly Color Coral = Hex("F6A89E");
        public static readonly Color CoralStrong = Hex("E8776A");
        public static readonly Color Cream = Hex("FFF8F0");
        public static readonly Color Butter = Hex("FFE3A3");
        public static readonly Color Ink = Hex("3A3A4A");
        public static readonly Color Muted = Hex("8A8F9C");
        public static readonly Color Pending = Hex("DADDE3");
        public static readonly Color Success = Hex("3FA97C");

        public static string HexOf(Color c) => ColorUtility.ToHtmlStringRGB(c);

        static Color Hex(string h) => ColorUtility.TryParseHtmlString("#" + h, out var c) ? c : Color.magenta;
    }
}
