"""Ghép ảnh hướng dẫn thao tác (khổ điện thoại) để gửi Zalo cho người test.
Dùng hình trong assets/images/ (Codex vẽ) + font Be Vietnam Pro.
Chạy: python scripts/make_guide.py  → assets/guide/huong-dan-thao-tac.png
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "images"
FONT_DIR = ROOT / "vr" / "Assets" / "PIno" / "Fonts"
OUT = ROOT / "assets" / "guide" / "huong-dan-thao-tac.png"

W, H = 1080, 2200
CREAM, TEAL, MINT, CORAL, INK, BUTTER, WHITE = "#FFF8F0", "#2E6F73", "#7FD1C7", "#E8776A", "#3A3A4A", "#FFE3A3", "#FFFFFF"


def font(size, bold=False):
    return ImageFont.truetype(str(FONT_DIR / ("BeVietnamPro-Bold.ttf" if bold else "BeVietnamPro-Regular.ttf")), size)


def wrap(draw, text, f, width):
    lines = []
    for para in text.split("\n"):
        words, cur = para.split(" "), ""
        for w in words:
            test = (cur + " " + w).strip()
            if draw.textlength(test, font=f) <= width:
                cur = test
            else:
                lines.append(cur)
                cur = w
        lines.append(cur)
    return lines


def paste_icon(canvas, name, box):
    p = IMG / f"{name}.png"
    if not p.exists():
        return
    icon = Image.open(p).convert("RGBA")
    x, y, size = box
    icon.thumbnail((size, size), Image.LANCZOS)
    canvas.alpha_composite(icon, (x + (size - icon.width) // 2, y + (size - icon.height) // 2))


CARDS = [
    ("hand_poke_button", "Bấm nút", "Chạm ngón trỏ vào nút. Ở xa: chỉ tay vào nút rồi chụm ngón cái + ngón trỏ."),
    ("hand_grab", "Bế bé", "Đưa tay tới người bé, nắm tay lại để bế. Mở tay ra để đặt xuống."),
    ("icon_turn_prone", "1. Úp bé", "Lật bé úp xuống cẳng tay, đầu bé thấp hơn ngực."),
    ("icon_back_blow", "2. Vỗ lưng 5 cái", "Xòe tay, vỗ dứt khoát vào giữa hai bả vai. Nhấc tay lên rồi vỗ cái tiếp."),
    ("icon_turn_supine", "3. Lật ngửa", "Lật bé nằm ngửa lại, vẫn giữ đầu bé thấp."),
    ("icon_chest_press", "4. Ấn ngực 5 lần", "Dùng 2 ngón (trỏ + giữa) đặt giữa ngực, ấn xuống rồi nhả."),
]


def main():
    canvas = Image.new("RGBA", (W, H), CREAM)
    d = ImageDraw.Draw(canvas)

    # Đầu trang
    d.rounded_rectangle((30, 30, W - 30, 250), 40, fill=TEAL)
    paste_icon(canvas, "logo", (60, 55, 170))
    d.text((250, 70), "Thử app P-Ino trên kính", font=font(56, True), fill=WHITE)
    d.text((250, 150), "Tình huống: em bé sặc sữa", font=font(36), fill=MINT)

    # Bước mở app
    y = 290
    d.rounded_rectangle((30, y, W - 30, y + 210), 30, fill=BUTTER)
    d.text((60, y + 22), "Mở app", font=font(40, True), fill=INK)
    for i, line in enumerate(["Thư viện (Library) > chọn lọc \"Nguồn không xác định\"", "> mở P-Ino > đọc hướng dẫn > bấm Bắt đầu.",
                              "Bé sẽ sặc sau vài giây, hãy xử lý theo 4 bước dưới."]):
        d.text((60, y + 80 + i * 40), line, font=font(30), fill=INK)

    # 6 thẻ, 2 cột x 3 hàng
    top, cw, ch, gap = 530, (W - 90) // 2, 430, 30
    for i, (icon, title, body) in enumerate(CARDS):
        cx = 30 + (i % 2) * (cw + gap)
        cy = top + (i // 2) * (ch + gap)
        d.rounded_rectangle((cx, cy, cx + cw, cy + ch), 30, fill=WHITE)
        paste_icon(canvas, icon, (cx + (cw - 220) // 2, cy + 15, 220))
        d.text((cx + 30, cy + 245), title, font=font(38, True), fill=TEAL)
        for j, line in enumerate(wrap(d, body, font(28), cw - 60)[:4]):
            d.text((cx + 30, cy + 300 + j * 36), line, font=font(28), fill=INK)

    # Lưu ý
    y = top + 3 * (ch + gap) + 10
    d.rounded_rectangle((30, y, W - 30, y + 260), 30, fill="#FDE4E0")
    paste_icon(canvas, "icon_warning", (55, y + 30, 120))
    d.text((200, y + 30), "Lưu ý", font=font(40, True), fill=CORAL)
    for i, line in enumerate(wrap(d, "Có đồng hồ 60 giây. Sẽ có giọng khuyên sai (ví dụ cho bé uống nước): đừng làm theo! "
                                     "Gặp lỗi thì quay video màn hình kính và ghi lại đang làm bước nào.", font(30), W - 260)):
        d.text((200, y + 90 + i * 40), line, font=font(30), fill=INK)

    OUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(OUT, quality=92)
    print("Saved", OUT)


if __name__ == "__main__":
    main()
