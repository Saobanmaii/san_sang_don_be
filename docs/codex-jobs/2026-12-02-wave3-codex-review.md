# Wave 3 — [codex] Review độc lập toàn bộ đợt sắp xếp lại App (02/12/2026)

Đọc trước: `AGENTS.md`, `docs/YEU-CAU-SAP-XEP-APP.md`, `docs/KE-HOACH-SAP-XEP-01-12.md`, `docs/CAN-CHOT.md`.

Hãy thực hiện **Review độc lập (chỉ đọc, không sửa file)** toàn bộ các thay đổi vừa thực hiện trong `app/src/`:
- `app/src/data/learningCurriculum.ts`
- `app/src/data/pregnancyData.ts`
- `app/src/pages/StudyHubPage.tsx`
- `app/src/pages/SosQuickPage.tsx`
- `app/src/components/Baby3DViewer.tsx`
- `app/src/components/CameraAiPracticeBox.tsx`
- `app/src/App.tsx`
- `app/src/pages/QaSymptomPage.tsx`
- `app/src/pages/PregnancyFoodPage.tsx`
- `app/src/pages/HomePage.tsx`
- `app/src/pages/PregnancyHomePage.tsx`

## Các tiêu chí bắt buộc phải kiểm tra kỹ:
1. **Không còn trùng lặp chức năng giữa các tab:**
   - SOS có còn bất kỳ mô hình 3D / `Baby3DViewer` nào không? (Phải = 0).
   - 3D (`Baby3DViewer`) có còn chữ kiểu SOS `"Bước 1"`, `"B1:"`, `"Lặp B1"` không? (Phải = 0).
   - `QaSymptomPage` có còn bảng 6 màu phân hay câu hỏi mốc tuổi trùng lặp không? Nút dẫn sang bài `th_stool_colors` có nhảy đúng không?
   - `PregnancyFoodPage` có còn danh sách 18 món tĩnh ở cuối không? Nút dẫn sang bài `th_nutrition_iron_calcium` có nhảy đúng không?
   - `HomePage` và `PregnancyHomePage` đã dọn lưới thẻ lối tắt trùng thanh điều hướng đáy chưa?
2. **Đường dẫn ảnh & hiển thị ảnh:**
   - Kiểm tra MỌI đường dẫn `/images/...` trong `learningCurriculum.ts`, `pregnancyData.ts`, `StudyHubPage.tsx`, `SosQuickPage.tsx` đối chiếu với file thực tế trong `app/public/images/` — có file nào không tồn tại trên đĩa không?
3. **Nhất quán y khoa & nghiệp vụ:**
   - Dị vật đường thở trẻ `< 1 tuổi`: có chỗ nào ghi khác **"2 ngón tay"** không? (Đã chốt phương án A: thống nhất 2 ngón tay trên toàn dự án).
   - Độ tuổi mục tiêu: thống nhất **0–3 tuổi** chưa?
   - Chú thích an toàn dưới ảnh `prac-spitup-side-tilt.png` (chỉ nghiêng khi thức/vừa bú có người lớn quan sát, ngủ nằm ngửa) và `sos-preg-water-break.png` (kê cao hông chỉ khi nghi sa dây rốn / ối vỡ ồ ạt) đã hiển thị đủ ở mọi nơi dùng 2 ảnh này chưa?
4. **Logic UI, State, UX Mobile 390px & Night Mode:**
   - Chuyển tab / mở bài học chi tiết / bấm link `relatedPracticeId` hoặc `relatedSosId` (kể cả khi đang ở `PREGNANCY` bấm sang SOS của bé như hóc dị vật, hoặc ở `POSTPARTUM` gặp cờ đỏ thai kỳ `prf_*`) có lỗi logic hay kẹt state không?
   - Bộ đếm quiz, tự động đánh dấu hoàn thành bài học (`onTogglePracticeDone`, `onMarkTheoryDone`), sổ tay VR 6 số có bug cạnh biên nào không?
   - Có chỗ nào dễ tràn ngang ở màn hình `390px` hoặc chữ bị chìm trong `night-mode` không?

Trả lời theo đúng định dạng Review trong `AGENTS.md` (Nghiêm trọng → Trung bình → Nhỏ, ghi rõ `file:dòng`, lỗi gì, khi nào xảy ra, cách sửa gợi ý).
