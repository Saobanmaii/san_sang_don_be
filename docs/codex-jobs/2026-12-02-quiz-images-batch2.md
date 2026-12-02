# Batch 2 — [codex] Tạo 4 ảnh minh họa tình huống còn lại cho Trang Quiz Lý thuyết (02/12/2026)

Đọc trước: `AGENTS.md` và giữ nguyên y hệt phong cách Baloom của Batch 1 (`quiz-preg-supine-vs-left.png`, `quiz-fever-care-compare.png`).

**QUY TẮC QUOTA NGHIÊM NGẶT:** Làm trực diện, không chạy vòng lặp thừa. Chỉ tạo đúng **4 file PNG (`800 × 560`)** dưới đây, lưu vào CẢ HAI nơi:
1. `assets/images/app/baloom/<tên-file>.png`
2. `app/public/images/app/baloom/<tên-file>.png`
và ghi thêm 4 dòng vào cuối `assets/PROMPTS.md`. **Không sửa bất kỳ file nào trong `app/src/`.**

## Phong cách bắt buộc
- Tranh phẳng lì Baloom: nét viền mảnh màu tím mận `#423846`, da nâu ấm Việt Nam, hồng `#EB8DB5` / `#FFBFC5`, xanh biển `#A8D1E7` / `#74B4D8`, xanh ngọc `#7FD1C7` cho dấu tích tròn `✓`, đỏ san hô `#E86B7E` cho dấu nhân tròn `✕`.
- **Nền kem ấm đồng nhất tuyệt đối `#FCFAF2` `(252, 250, 242)` phủ kín 4 góc, kích thước đúng `800 × 560`.**
- **TUYỆT ĐỐI KHÔNG CÓ BẤT KỲ CHỮ CÁI, CON SỐ, NHÃN CHỮ HAY WATERMARK NÀO TRONG TRANH** (chỉ dùng biểu tượng `✓` và `✕`).

## Danh sách 4 ảnh cần tạo

1. `quiz-preg-edema-danger.png` (Bài 1.1 — Phân biệt phù chân sinh lý nhẹ cuối ngày vs phù mặt/bàn tay đột ngột của tiền sản giật):
   - Bố cục chia 2 nửa trái – phải có vạch ngăn mảnh:
   - Nửa trái (`✓` xanh ngọc — sinh lý lành tính): Đôi bàn chân mẹ bầu gác nghỉ êm ái trên chiếc gối xanh nhạt, nét thư thái.
   - Nửa phải (`✕` đỏ san hô — cờ đỏ tiền sản giật): Mẹ bầu có gương mặt – mí mắt và hai bàn tay sưng tròn rõ rệt, một tay đặt lên trán với mấy ngôi sao nhỏ hoa mắt quanh đầu.

2. `quiz-calm-crib-pause.png` (Bài 3.3 — Nguyên tắc 5 phút phòng Hội chứng Rung lắc khi bé khóc đêm):
   - Bố cục chia 2 nửa trái – phải:
   - Nửa trái (`✓` xanh ngọc): Em bé nằm ngửa an toàn trong chiếc cũi gỗ phẳng trống rỗng, cạnh đó người bố/mẹ bước lùi một bước, đặt tay lên ngực hít thở sâu bình tĩnh (có 2 đường hơi thở cong nhẹ êm dịu).
   - Nửa phải (`✕` đỏ san hô): Đôi bàn tay người lớn giữ hai bên vai em bé với các đường rung giật sắc nhọn hai bên (cấm rung lắc).

3. `quiz-cut-grape-hotdog.png` (Bài 4.3 — Quy tắc bổ dọc quả nho & xúc xích chống hóc cho trẻ 6 tháng – 3 tuổi):
   - Bố cục chia 2 nửa trái – phải trên thớt gỗ sáng màu sạch sẽ:
   - Nửa trái (`✕` đỏ san hô): Quả nho để nguyên tròn trĩnh và miếng xúc xích cắt ngang thành từng khoanh tròn như đồng xu.
   - Nửa phải (`✓` xanh ngọc): Quả nho đã bổ dọc làm tư thành 4 múi thon dài và khúc xúc xích bổ dọc làm tư rồi thái hạt nhỏ an toàn.

4. `quiz-home-toddler-hazards.png` (Bài 5.3 — Phòng bỏng nước sôi & điện giật khi trẻ tập bò / vịn đứng):
   - Bố cục chia 2 nửa trái – phải:
   - Nửa trái (`✕` đỏ san hô): Chiếc nồi trên bếp có cán dài chìa hẳn ra ngoài mép bàn và ổ cắm điện thấp dưới tường để lộ lỗ hở nguy hiểm.
   - Nửa phải (`✓` xanh ngọc): Chiếc nồi trên bếp đã xoay gọn cán vào phía trong tường và ổ cắm điện thấp đã được gắn nắp nhựa tròn an toàn che kín.

Trả lời ngắn gọn theo mẫu trong `AGENTS.md`.
