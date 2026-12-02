# Hiện trạng kỹ thuật & tính năng Web App + Backend (Cập nhật 02/12/2026)

> **Dành cho cả 3 AI (`[claude]`, `[antigravity]`, `[codex]`):** Đọc file này trước khi phân tích hoặc sửa `app/` và `backend/` để nắm đúng kiến trúc mới nhất sau đợt sắp xếp lại toàn diện ngày 01–02/12/2026.

---

## 1. Hạ tầng triển khai thực tế (Live Cloud)

- **Frontend Web App (React 19 + Vite 6 + Tailwind v4 + Three.js PWA):**
  - URL live: `https://san-sang-don-be.vercel.app` (tự động build từ nhánh `main` thư mục `app/`, cấu hình rewrite `/api/*` sang Render trong `app/vercel.json`).
- **Backend API (Spring Boot 4.1.2 + Java 17 + H2/MySQL + Gemini Guardrail):**
  - URL live: `https://pino-backend-v2u6.onrender.com` (`backend/Dockerfile`, `render.yaml`, healthcheck `GET /api/health`).
  - Chống ngủ Render Free: `.github/workflows/keep-alive.yml` (GitHub Actions ping 10 phút/lần).
- **GitHub Repository:** `https://github.com/Saobanmaii/san_sang_don_be.git` (nhánh `main`).

---

## 2. Nguyên tắc kiến trúc đã chốt (Không trùng lặp chức năng)

1. **Mỗi chức năng chỉ nằm đúng 1 nơi:**
   - **Thẻ hành động từng bước (`Bước 1..N`)** chỉ nằm ở **`SOS`** (`SosQuickPage.tsx`), tuyệt đối không có mô hình 3D trong SOS.
   - **Mô hình 3D xoay 360° (`Baby3DViewer.tsx`)** chỉ nằm ở **`Học tập → Luyện tập thao tác`**, gọi là *"Nhịp chuyển động"* (không dùng chữ *"Bước 1 / B1:"*).
   - **Kho bài Học tập (`StudyHubPage.tsx` + `data/learningCurriculum.ts`)** dùng chung 100% giữa hành trình `PREGNANCY` và `POSTPARTUM` (chỉ đổi thứ tự ưu tiên theo giai đoạn):
     - **Mục 1 — Luyện tập thao tác (10 bài):** 6 bài *Tình huống thường ngày* + 4 bài *Tình huống nguy cấp* (có 3D / ảnh lớn, nguyên tắc, lỗi hay gặp, thẻ tranh *✓ Làm đúng / ✕ Cần tránh*, Camera AI căn tư thế, kết quả kính VR theo bài, và Quiz 2 câu + nút mở SOS cho 4 bài nguy cấp; cuối danh sách có *Sổ tay liên thông Kính VR* nhập mã 6 số, lưu bền qua `localStorage`).
     - **Mục 2 — Lý thuyết & Quiz (5 Chủ đề × 3 Bài = 15 bài, 32 câu Quiz):** Bài `th_stool_colors` (2.1) tích hợp bộ chọn tương tác **6 màu phân**; mọi bài đều có ô *Nhớ nhanh*, tranh minh họa Baloom, Quiz giải thích từng đáp án, nút *Làm lại câu hỏi*, và nút liên thông sang bài thực hành / SOS.
2. **Nhất quán y khoa toàn dự án (`docs/CAN-CHOT.md`):**
   - Ấn ngực dị vật đường thở trẻ `< 1 tuổi` (còn phản ứng): thống nhất **2 ngón tay** trên SOS, 3D, VR, Quiz, Backend và tranh minh họa. Khi trẻ mất phản ứng: nút đỏ 1 chạm trong SOS chuyển thẳng vào bước **Ép tim giữa ngực (CPR)** và nhắc nhìn miệng trước khi hà hơi.
   - Độ tuổi mục tiêu: **0–3 tuổi** (xét sinh nhật tròn 1 tuổi theo lịch `computeHasReachedOneYear`).
   - Vỡ ối / nghi sa dây rốn (`prf_water`): tách rõ bước 1 (ghi giờ, lót băng sạch), bước 2 (nghi sa dây rốn / ối vỡ ồ ạt → gọi 115, nằm nghiêng trái kê 2 gối nâng hông cao hẳn hơn ngực như `sos-preg-water-break.png` chờ xe 115) và bước 3 (chỉ tự đi viện nằm ngả ghế khi không sa dây rốn).
3. **Hệ thống Night Mode 2h sáng & Animation mượt (`index.css` + `utils/nightTone.ts`):**
   - Cả **9/9 màn hình** đều bọc `.nm-scope` kết hợp helper `utils/nightTone.ts` (`pickNight`, `toneFor`, `idleChip`), tự động đổi nền trang `#141926`, thẻ `#1E2538`, khối nổi `#252E45`, chữ sáng tương phản cao và giảm chói ảnh minh họa.
   - Hệ thống chuyển động tôn trọng `prefers-reduced-motion`: View Transitions đổi tab ngang, `.detail-enter` / `.list-return` khi vào/ra bài học, `.sos-swap` (không chớp trắng khi đổi chip/bước SOS + `SmartIllustration priority`), `.reveal-rows` mở giải thích Quiz bằng CSS grid `0fr → 1fr`, và hiệu ứng thu gọn Timeline mượt.

---

## 3. Bản đồ 9 màn hình hiện tại trong `app/src/pages/`

- **Hành trình Mẹ bầu (`PREGNANCY`):**
  1. `PregnancyHomePage.tsx` (`Hôm nay`): Đếm ngược ngày dự sinh, `TimelineCard`, Lịch khám thai 3 nhóm, thẻ *Sẵn sàng đón bé* (`Thực hành X/10 · Lý thuyết Y/15 · Sắm đồ Z/12`).
  2. `PregnancyFoodPage.tsx` (`Ăn uống`): AI kiểm tra món ăn (`/api/ai/food-check` + fallback offline, tuân thủ NĐ 100) + Thực đơn theo Tam cá nguyệt + nút dẫn thẳng sang bài Lý thuyết `th_nutrition_iron_calcium` (đã gỡ 18 món tĩnh trùng lặp).
  3. `SosQuickPage.tsx` (`SOS` — `stage="PREGNANCY"`): Gọi 115 + Người thân, 5 cờ đỏ thai kỳ có hộp *Gọi 115 / đi viện ngay nếu*, thẻ `Bước 1..N` có tranh Baloom, hộp đỏ *✕ TUYỆT ĐỐI KHÔNG LÀM*, bộ đếm 10 cử động thai (2h) và đồng hồ cơn gò `5-1-1` (theo dõi đủ 60 phút, có trạng thái trung gian). Hỗ trợ xem chéo SOS của bé và quay lại.
  4. `StudyHubPage.tsx` (`Học tập`): Dùng chung 10 bài Luyện tập + 15 bài Lý thuyết & Quiz.
  5. `PregnancyShopPage.tsx` (`Sắm đồ`): Dự toán theo 3 mức ngân sách, hộp `5 món KHÔNG cần mua`, tìm kiếm + nút `Lọc ▾`, 12 món thiết yếu và ghi chú Nghị định 100 ở cuối trang.
- **Hành trình Sau sinh (`POSTPARTUM`):**
  1. `HomePage.tsx` (`Hôm nay`): Ghi nhanh 1 chạm Bú/Ngủ/Tã (kèm Hoàn tác), `TimelineCard`, thẻ gọn *Tiến độ học tập* cuối trang (đã gỡ lưới 4 thẻ trùng Bottom Nav).
  2. `CryingPage.tsx` (`Dỗ Bé`): Chip cờ đỏ đầu trang, máy phát 4 âm thanh trắng + hẹn giờ, 6 thẻ nguyên nhân khóc + thanh kéo nhiệt độ kẹp nách + soi kỹ đầu đến chân.
  3. `SosQuickPage.tsx` (`SOS` — `stage="POSTPARTUM"`): 8 kịch bản cấp cứu bé + cấp cứu mẹ sau sinh, thẻ `Bước 1..N` có hình, nút chuyển thẳng sang bước ép tim CPR khi trẻ hóc lả đi, máy đếm nhịp vỗ/ấn, đồng hồ co giật 5 phút, hộp đỏ *✕ TUYỆT ĐỐI KHÔNG LÀM*. Hỗ trợ xem chéo cờ đỏ thai kỳ.
  4. `QaSymptomPage.tsx` (`Hỏi AI`): Phân loại triệu chứng AI 3 tầng nguy cơ + banner dẫn thẳng sang bài `th_stool_colors` (đã gỡ sub-tab trùng lặp bảng 6 màu phân & câu hỏi mốc tuổi).
  5. `StudyHubPage.tsx` (`Học tập`): Dùng chung 10 bài Luyện tập + 15 bài Lý thuyết & Quiz.
