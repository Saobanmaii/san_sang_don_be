# Batch 1 — [codex] Tạo 4 ảnh minh họa tình huống cho Trang Quiz Lý thuyết (02/12/2026)

Đọc trước: `AGENTS.md` và xem phong cách Baloom trong `assets/images/app/baloom/theory-safe-sleep-compare.png`, `assets/images/app/baloom/theory-no-honey-under1.png`, `assets/images/app/baloom/sos-preg-preeclampsia.png`.

**QUY TẮC QUOTA NGHIÊM NGẶT:** Làm gọn, trực diện, không chạy vòng lặp thừa để tiết kiệm tối đa token. Chỉ tạo đúng **4 file PNG (`800 × 560`)** dưới đây, lưu vào CẢ HAI nơi:
1. `assets/images/app/baloom/<tên-file>.png`
2. `app/public/images/app/baloom/<tên-file>.png`
và ghi thêm 4 dòng vào cuối `assets/PROMPTS.md`. **Không sửa bất kỳ file nào trong `app/src/`.**

## Phong cách bắt buộc (giống hệt 20 ảnh Baloom ngày 01/12)
- Tranh minh họa phẳng pastel Baloom: mảng màu lì sạch, nét viền mảnh mềm màu tím mận `#423846`, da nâu ấm Việt Nam, hồng `#EB8DB5` / `#FFBFC5`, xanh biển dịu `#A8D1E7` / `#74B4D8`, xanh ngọc `#7FD1C7` cho dấu tích tròn `✓`, đỏ san hô `#E86B7E` cho dấu nhân tròn `✕`.
- **Nền kem ấm đồng nhất tuyệt đối `#FCFAF2` phủ kín 4 góc** (kiểm tra bằng Pillow và ép viền nền về đúng `(252, 250, 242)` nếu lệch nhẹ, kích thước đúng `800 × 560`).
- **TUYỆT ĐỐI KHÔNG CÓ BẤT KỲ CHỮ CÁI, CON SỐ, NHÃN CHỮ HAY WATERMARK NÀO TRONG TRANH** (chỉ dùng biểu tượng `✓` và `✕` khi so sánh hai nửa).

## Danh sách 4 ảnh cần tạo

1. `quiz-preg-supine-vs-left.png` (Bài 1.2 — Ngủ nghiêng trái vs nằm ngửa cuối thai kỳ):
   - Bố cục chia 2 nửa trái – phải có đường ngăn dọc mảnh:
   - Nửa trái (có huy hiệu tròn đỏ san hô `✕` góc trên): Mẹ bầu bụng lớn nằm ngửa thẳng lưng trên nệm, tay đặt lên trán vẻ chóng mặt khó thở.
   - Nửa phải (có huy hiệu tròn xanh ngọc `✓` góc trên): Mẹ bầu nằm nghiêng trái thoải mái, một gối xanh dịu kẹp giữa hai đầu gối gập nhẹ, nét mặt thư giãn dễ chịu.

2. `quiz-amniotic-color-check.png` (Bài 1.3 — Nhận biết màu nước ối bình thường vs nước ối xanh đục nguy hiểm):
   - Bố cục chia 2 thẻ so sánh sạch sẽ, lịch sự (y khoa tinh tế, không phản cảm):
   - Nửa trái (huy hiệu xanh ngọc `✓` / bình tĩnh đi viện): Một miếng băng lót y tế trắng sạch có vệt thấm nước trong suốt / vàng rất nhạt kèm chiếc đồng hồ nhỏ chỉ giờ.
   - Nửa phải (huy hiệu đỏ san hô `✕` + biểu tượng tia chớp cảnh báo khẩn): Một miếng băng lót y tế trắng có vệt thấm màu xanh rêu đục / nâu sẫm kèm chiếc điện thoại đang phát sóng gọi cấp cứu.

3. `quiz-diaper-wipe-direction.png` (Bài 2.2 — Chiều lau vệ sinh vùng tã một chiều từ trước ra sau & không rắc phấn rôm):
   - Bố cục 2 nửa trái – phải:
   - Nửa trái (`✓` xanh ngọc): Bàn tay người lớn cầm bông gạc ẩm sạch với mũi tên cong nhẹ một chiều đi từ phía bụng/trước xuống phía dưới theo 1 hướng duy nhất bên cạnh tuýp kem bảo vệ da màu trắng-xanh sạch sẽ (không chữ).
   - Nửa phải (`✕` đỏ san hô): Lọ phấn rôm đang rắc đám bụi trắng bay lơ lửng gần mặt em bé sơ sinh (cấm hít bụi phấn).

4. `quiz-fever-care-compare.png` (Bài 3.2 — Chăm trẻ sốt đúng cách vs ủ chăn dày / chườm đá / lau cồn):
   - Bố cục 2 nửa trái – phải:
   - Nửa trái (`✓` xanh ngọc): Em bé mặc một lớp áo cotton mỏng thoáng màu xanh nhạt, mẹ cho bé bú / uống nước ấm thoải mái.
   - Nửa phải (`✕` đỏ san hô): Em bé bị quấn kín nhiều lớp chăn bông dày nóng bức cạnh bát nước có viên đá lạnh vuông và chai cồn y tế bị gạch chéo.

Trả lời ngắn gọn theo mẫu trong `AGENTS.md`.
