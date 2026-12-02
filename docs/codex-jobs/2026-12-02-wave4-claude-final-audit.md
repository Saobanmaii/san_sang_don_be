# Wave 4 — [claude] Rà soát chốt cuối (Animation + Nội dung + UX/UI) & Sửa dứt điểm các điểm từ QA/Codex (02/12/2026)

Người dùng yêu cầu đích danh **Claude thực hiện bước rà soát chốt cuối cùng** sau khi Antigravity (kiểm thử trình duyệt mobile `390×844`) và Codex (`docs/codex-log/20261202-145227-result.md`) đã kiểm tra xong, đánh giá kỹ cả **Animation, Nội dung và UX/UI**, đồng thời sửa dứt điểm mọi lỗi phát hiện được.

Bạn được phép sửa bất kỳ file nào trong `app/src/` để hoàn thiện trọn vẹn đợt nâng cấp này (không commit, không push).

---

## Phần 1 — Các vấn đề từ Codex Review & Kiểm thử Trình duyệt 390px cần sửa dứt điểm

### A. Nghiêm trọng (Y khoa & Night Mode)
1. **SOS Hóc dị vật thiếu nút chuyển luồng khi trẻ mất phản ứng (`SosQuickPage.tsx`, `learningCurriculum.ts`, `emergencyTriageData.ts`):**
   - Trong `SosQuickPage.tsx`, ở các kịch bản có `stopAndSwitchToCprWhen` (hóc dị vật `< 1 tuổi` và `1–3 tuổi`), hiển thị nổi bật hộp cảnh báo điều kiện dừng kèm **nút chuyển luồng 1 chạm** sang kịch bản `ngung-tho` (*"Bé lả đi / Bất tỉnh → Chuyển ngay sang Ép tim & Hà hơi (CPR)"*).
   - Đồng bộ câu chữ trong `learningCurriculum.ts` (bài `prac_choking_infant` & `prac_choking_toddler`): ghi rõ chỉ lặp vỗ lưng/ấn ngực hoặc Heimlich **khi trẻ còn tỉnh/phản ứng**; nếu trẻ lả đi bất tỉnh thì dừng ngay để đặt nằm phẳng và ép tim CPR + gọi 115.
2. **SOS Thai đạp ít hẳn / Ngừng đạp (`pregnancyData.ts`, `SosQuickPage.tsx`):**
   - Ở `prf_kick`, Bước 1 hiện đang bảo mẹ nằm đếm 2 tiếng — mâu thuẫn với cảnh báo đi viện ngay khi thai máy ít hẳn/ngừng đạp. Hãy đổi Bước 1 thành **"Đi bệnh viện sản / Gọi cấp cứu ngay nếu thấy thai ngừng đạp hoặc máy yếu, ít hẳn so với mọi ngày (không tự nằm chờ 2 tiếng hay chờ tới sáng)"**.
   - Khung bộ đếm 10 cử động bên dưới ghi tiêu đề phụ rõ: *"Bộ đếm theo dõi cử động hằng ngày (chỉ dùng khi thai vẫn máy bình thường)"*, và sửa điều kiện thời gian `<= 7200` đồng nhất ở nút *"Đủ 10 cú rồi"*.
3. **Khớp 100% lời dẫn và hình vẽ ở bước Sa dây rốn (`pregnancyData.ts`, `learningCurriculum.ts`):**
   - Ảnh `/images/app/baloom/sos-preg-water-break.png` vẽ tư thế **mẹ nằm nghiêng trái, kê gối cao dưới hông (Exaggerated Sims / Left-lateral elevated hip)** — đây cũng là 1 trong 2 tư thế chuẩn RCOG giảm chèn ép dây rốn bên cạnh tư thế quỳ chống gối hạ ngực. Hãy sửa lời dẫn Bước 2 của `prf_water` trong `pregnancyData.ts` và đoạn tương ứng trong `learningCurriculum.ts` để mô tả chính xác **tư thế nằm nghiêng trái kê gối nâng cao hông như hình (hoặc quỳ chống gối áp ngực xuống nệm)** trong lúc chờ xe 115 tới.
4. **Night Mode (`index.css`, `StudyHubPage.tsx`, `SosQuickPage.tsx`, `QaSymptomPage.tsx`, `PregnancyFoodPage.tsx`, `CameraAiPracticeBox.tsx`):**
   - Kiểm thử `390px` phát hiện khi bật Night Mode: nền trang/thẻ nhiều chỗ vẫn trắng/kem sáng lệch tông với một số thẻ xanh đen `#1E2538`, và nhiều tiêu đề/bullet giữ chữ tối hardcoded (`text-[#352F36]`, `text-[#5A505E]`, `text-[#6E6372]`, `text-[#4A414D]`, v.v.) chìm hẳn trên nền `#1E2538` (tương phản ~1.17:1), thanh sub-tab `StudyHubPage` chữ tối khó đọc.
   - Hãy nâng cấp khối `.night-mode` trong `app/src/index.css` (và thêm class `.baloom-surface` hoặc điều chỉnh style inline ở chỗ cần thiết trong `StudyHubPage.tsx` / `SosQuickPage.tsx`) sao cho khi `.night-mode` bật:
     - Toàn bộ nền trang, thẻ bài học, thẻ bước SOS, bảng 6 màu phân, hộp quiz, thanh sub-tab đồng bộ tông đêm dịu mắt (`#141926` / `#1E2538` / `#252E45`), không bị nửa trắng chói nửa đen.
     - Mọi chữ tiêu đề và nội dung đạt độ tương phản rõ nét (`#EDF1FA` / `#CBD5E1`), còn các hộp cảnh báo đỏ/vàng chuyển sang nền đỏ sẫm/vàng sẫm chữ sáng dễ đọc lúc 2h sáng.

### B. Trung bình & Nhỏ (UX, State, Copy)
5. **Chống nháy trống ~300ms khi đổi chip SOS Mẹ bầu (`SosQuickPage.tsx`):**
   - Khi `stage === 'PREGNANCY'` (dùng `PREGNANCY_RED_FLAGS` tĩnh) hoặc khi dữ liệu fallback local đã có sẵn ở `POSTPARTUM`, **không ẩn trắng vùng hướng dẫn khi đang fetch API** (hoặc không gọi `/api/emergency-guides` vô ích khi đang xem `prf_*`), để bấm chuyển giữa `Vỡ ối`, `Ra máu tươi`, `Tiền sản giật`, `Thai đạp ít`, `Chuyển dạ 5-1-1` mượt tức thì 0ms!
6. **Đồng hồ cơn gò 5-1-1 (`SosQuickPage.tsx`):**
   - Chỉ báo *"Đạt ngưỡng 5-1-1 — chuẩn bị đi viện"* khi cả khoảng cách ~5 phút, độ dài ~60 giây **và thời gian theo dõi từ cơn đầu tiên đủ ~45–60 phút**; nếu mới có >=3 cơn đều trong 10–20 phút đầu thì hiện thông báo trung gian *"Cơn gò đang vào nhịp đều (~5 phút/lần) — tiếp tục bấm theo dõi đủ 1 giờ (hoặc đi viện ngay nếu sinh con thứ 2+, vỡ ối, ra máu)"*.
7. **Điều hướng SOS 2 chiều giữa Mẹ bầu & Sau sinh (`App.tsx`, `StudyHubPage.tsx`, `SosQuickPage.tsx`):**
   - Cho phép ở hành trình `POSTPARTUM` khi bấm mở cờ đỏ thai kỳ `prf_*` từ bài lý thuyết thai kỳ thì `App.tsx` mở tab `sos` ở chế độ xem cờ đỏ thai kỳ (tương tự `pregnancySosJump` ở chiều Mẹ bầu xem SOS của bé), và có nút nhỏ quay lại SOS của bé — không ẩn nút cũng không rơi nhầm kịch bản.
8. **Sổ tay VR, Quiz/Tiến độ, Camera AI & Chi tiết nhỏ:**
   - `App.tsx`: Khởi tạo state `vrSession` từ `localStorage.getItem(VR_SESSION_STORAGE_KEY)` để F5 không mất phiên VR khách; cập nhật dòng mô tả onboarding từ *"8 bài 3D tay 2 khúc"* thành *"10 bài thực hành 3D & Camera AI, 15 bài lý thuyết"*; migrate nhẹ `completedPrenatal3dIds` cũ sang `completedPracticeIds` nếu tương ứng; truyền thêm `initialStepIndex` (hoặc giữ `poseId` gốc từ `resolvePose3D`) để link 3D cũ như `choking_chest_thrust` mở đúng nhịp ấn ngực.
   - `StudyHubPage.tsx`: Dùng `requestIdRef` cho tra cứu mã VR 6 số tránh race condition; thêm hàm đánh dấu hoàn thành riêng khi pass Quiz (không bị lệch nếu người dùng bấm làm lại quiz, và thêm nút *"Làm lại câu hỏi"* khi đã hoàn thành); hiển thị tiêu đề nhóm Chủ đề ở danh sách Lý thuyết tự nhiên (không gây hiểu nhầm đánh số nhảy cóc `1, 3, 2`); đảm bảo chú thích an toàn cho `prac-spitup-side-tilt.png` có mặt hoặc dùng ảnh thumbnail phù hợp ở thẻ nhỏ.
   - `learningCurriculum.ts`: Ở bài `th_stool_colors` (Bài 2.1), bỏ `relatedSosId: 'sot-co-giat'` để không dẫn nhầm sang sốt co giật.
   - `CameraAiPracticeBox.tsx`: Dùng `mountedRef` / `activeRequestRef` để nếu người dùng bấm Đóng hoặc rời bài trước khi `getUserMedia` trả về thì `stream.getTracks()` được `.stop()` ngay lập tức, không giữ đèn camera sáng; đổi nhãn nút bật khung căn tư thế rõ nghĩa thực tế.

---

## Phần 2 — Rà soát & Tinh chỉnh Animation + UX/UI + Nội dung của riêng Claude

Hãy tự mình kiểm tra kỹ thêm 3 mảng sau và tinh chỉnh ngay chỗ nào chưa mượt:
1. **Animation & Micro-interactions (`index.css`, `StudyHubPage.tsx`, `SosQuickPage.tsx`, `Baby3DViewer.tsx`):**
   - Khi chuyển qua lại giữa **Danh sách bài ↔ Chi tiết bài học**, giữa **2 sub-tab (`Luyện tập thao tác` ↔ `Lý thuyết & Quiz`)**, khi **bấm chọn đáp án Quiz hiện giải thích**, khi **bấm đổi 6 màu phân**, và khi **đổi tình huống SOS**: đã có chuyển động êm ái (fade + nhẹ nhàng translateY/grid collapse 180–240ms, `cubic-bezier(0.22, 1, 0.36, 1)`, tôn trọng `prefers-reduced-motion`) chưa? Nếu chỗ nào còn nhảy bụp thô cứng, hãy thêm class animation tinh tế trong `index.css` và gắn vào!
2. **Nội dung & Giọng văn:**
   - Kiểm tra câu chữ tiếng Việt tự nhiên, ấm áp, súc tích trên màn hình điện thoại nhỏ, không có thuật ngữ máy móc hay câu quá dài gây ngợp khi bố mẹ đang lo lắng.
3. **UX/UI Mobile 390px:**
   - Kiểm tra khoảng cách chạm (touch target >= 40px cho các nút chính), độ thoáng padding cuối trang trước thanh Bottom Nav, không có thẻ hay badge bị cắt chữ xấu (`min-w-0`, `flex-wrap`).

---

## Định dạng báo cáo cuối (Tiếng Việt, rõ ràng để gửi người dùng)
1. **KẾT QUẢ TỔNG THỂ**
2. **ĐÁNH GIÁ CHỐT CUỐI CỦA CLAUDE (Feedback chi tiết 3 mảng):**
   - **Animation & Chuyển động**
   - **Nội dung & Y khoa**
   - **UX/UI & Night Mode (Mobile 390px)**
3. **DANH SÁCH CÁC ĐIỂM ĐÃ SỬA DỨT ĐIỂM**
4. **DANH SÁCH FILE ĐÃ CHỈNH SỬA**
