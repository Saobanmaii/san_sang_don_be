# Kế hoạch Nâng cấp Trang Quiz Kiểm tra Riêng cho Từng Bài Học (02/12/2026)

## 1. Mục tiêu & Luồng trải nghiệm (UX Flow)

Tách hoàn toàn phần câu hỏi ra khỏi trang đọc bài để tạo luồng **"Học xong → Vào phòng thi ngắn → Xem lỗi sai → Luyện lại"**:

1. **Ở Danh sách bài học (`StudyHubPage`):**
   - Mỗi thẻ bài hiện rõ trạng thái kiểm tra: `Chưa kiểm tra (7 câu)` · `Chưa đạt (4/7 · Sai 3 câu)` · `✓ Đạt 7/7`.
2. **Ở cuối Trang Bài học (Lý thuyết hoặc Luyện tập):**
   - Thay danh sách câu hỏi dài bằng **1 Thẻ Kiểm tra Kiến thức gọn nổi bật**:
     - Nút chính: **`▶ Bắt đầu làm Quiz (7 câu)`** (hoặc **`Làm lại từ đầu ↻`** nếu đã từng làm).
     - Nếu lần trước có câu sai: hiện thêm nút phụ **`Ôn nhanh X câu vừa sai`** và **`Xem lại đáp án lần trước`**.
3. **Trang Quiz Riêng (`LessonQuizScreen.tsx`):**
   - **Header gọn:** Nút `← Về bài học`, tiêu đề bài, bộ đếm `Câu 3/7` + thanh tiến trình chạy mượt.
   - **Mỗi màn hình 1 câu hỏi:** Có tag loại câu (*Tình huống thực tế / Nhìn hình bắt lỗi / Tránh mẹo sai*), tranh minh họa Baloom (nếu là câu trực quan), 3–4 lựa chọn chạm rộng `≥ 44px`.
   - **Phản hồi tức thì sau mỗi câu:** Bấm chọn đáp án → khóa lựa chọn, tô xanh đáp án đúng / đỏ đáp án chọn sai, trượt mở giải thích ngắn gọn (`.reveal-rows`), hiện nút **`Câu tiếp theo →`** (câu cuối là **`Xem kết quả bài làm →`**).
4. **Màn Tổng kết & Rà lỗi sai (`Quiz Summary & Mistake Review`):**
   - Vòng điểm to rõ: **Số câu đúng / Tổng số câu** (Ngưỡng đạt mở khóa `✓ Đã hoàn thành bài`: đúng **≥ 80%**, ví dụ `≥ 6/7` hoặc `≥ 5/6`; riêng 4 bài Nguy cấp yêu cầu đúng **100%** khi ôn lại để đảm bảo an toàn sơ cứu).
   - **Danh sách Xem lỗi sai:** Hiển thị trực diện các câu vừa chọn nhầm (*Đáp án bạn chọn* ✕ so với *Đáp án đúng* ✓ + giải thích y khoa), có tab chuyển xem *Chỉ câu sai* hoặc *Tất cả câu*.
   - **3 nút hành động sau kiểm tra:**
     1. **`Ôn lại riêng X câu sai`** (chỉ chạy lại những câu vừa làm sai cho tới khi đúng hết).
     2. **`Làm lại từ đầu (Trộn đáp án) ↻`** (chạy lại trọn bộ câu hỏi từ câu 1, tự động đảo vị trí đáp án A/B/C/D để chống học vẹt).
     3. **`Hoàn tất & Sang bài tiếp theo →`**.

---

## 2. Mở rộng Ngân hàng Câu hỏi (`learningCurriculum.ts` — từ 40 lên ~164 câu)

| Nhóm bài | Số bài | Hiện tại | Nâng cấp mới | Tổng số câu |
|---|---:|---:|---:|---:|
| **Lý thuyết & Quiz** (`1.1` → `5.3`) | 15 bài | 2–3 câu/bài (32 câu) | **7–8 câu/bài** | **~110 câu** |
| **Thực hành Nguy cấp** (Sặc `<1t`, Co giật, Hóc `1–3t`, Bỏng & Ngã) | 4 bài | 2 câu/bài (8 câu) | **6 câu/bài** | **24 câu** |
| **Thực hành Thường ngày** (Bế, Vỗ ợ, Trớ, Đạp xe, Xoa bụng, Tummy Time) | 6 bài | 0 câu | **5 câu/bài** | **30 câu** |
| **Tổng toàn ứng dụng** | **25 bài** | **40 câu** | **5–8 câu/bài** | **~164 câu** |

---

## 3. Bộ 8 tranh minh họa tình huống Quiz mới (giao `[codex]` vẽ theo lô + canh trần quota 30%)

1. `quiz-cut-grape-hotdog.png` — Cắt khoanh tròn (✕ nguy cơ bít khí quản) so với bổ dọc làm tư (✓ an toàn) cho quả nho & xúc xích.
2. `quiz-burn-cool-water.png` — Xả nước mát chảy nhẹ 20 phút lên vết bỏng (✓) so với bôi kem đánh răng / chườm đá (✕).
3. `quiz-seizure-nothing-in-mouth.png` — Bé co giật nằm nghiêng trên nệm thoáng (✓) so với nhét thìa / ngón tay / vắt chanh vào miệng (✕).
4. `quiz-fever-compress-wrong.png` — Mặc thoáng & lau ấm khi trẻ sốt (✓) so với ủ chăn dày / lau cồn / chườm đá (✕).
5. `quiz-toddler-heimlich-pose.png` — Tư thế Heimlich trẻ 1–3 tuổi: quỳ sau lưng vòng tay ấn bụng trên rốn hướng vào trong – lên trên.
6. `quiz-head-fall-redflags.png` — Dấu hiệu cờ đỏ sau ngã va đầu (nôn vọt, lơ mơ khó đánh thức, thóp phồng).
7. `quiz-nosebleed-lean-forward.png` — Chảy máu cam trẻ nhỏ: hơi cúi đầu về trước bóp cánh mũi mềm (✓) so với ngửa cổ ra sau (✕).
8. `quiz-tummy-time-awake.png` — Tập nằm sấp Tummy Time trên thảm phẳng cứng khi thức (✓) so với đặt úp trên gối bông lún mềm (✕).

### Cơ chế bảo vệ Quota 5 giờ của Codex
- Gọi `codex exec --json` theo **2 lô nhỏ (4 ảnh/lô)**, đọc trực tiếp trường `rate_limits.primary.used_percent` trong luồng sự kiện JSON của Codex CLI sau mỗi lô.
- Dừng gọi Codex ngay lập tức khi chạm ngưỡng người dùng đặt ra (phần ảnh còn lại nếu có sẽ chuyển sang `image-generator` nội bộ của Antigravity, tốn 0% token Codex).

---

## 4. Các bước triển khai (Antigravity code 100% + Codex vẽ ảnh)

- **Bước 1:** Codex vẽ Lô 1 & Lô 2 (tối đa 8 ảnh tình huống Quiz, kiểm tra `% quota 5h` sau mỗi lô); song song Antigravity mở rộng kiểu dữ liệu & viết đầy đủ **~164 câu hỏi Quiz** trong `app/src/data/learningCurriculum.ts`.
- **Bước 2:** Antigravity xây dựng `app/src/components/LessonQuizScreen.tsx` (chế độ làm bài từng câu, đảo đáp án khi làm lại, xem lỗi sai, ôn riêng câu sai, lưu điểm cao nhất & câu sai vào `LocalProfile` trong `localStorage`, đồng bộ đầy đủ Animation & Night Mode `.nm-scope`) và nối vào `StudyHubPage.tsx` + `App.tsx`.
- **Bước 3:** Chạy `npm run build` (0 lỗi) + kiểm thử trực tiếp trên `http://127.0.0.1:5173/` (cả Light & Night Mode ở `390px`).
