# Việc đang làm

Trạng thái: `todo` / `doing` / `done`. Nhãn: `[claude]`, `[antigravity]`, `[codex]`, `[người dùng]`.
Quy trình (ai giữ file nào, checkpoint, failover khi hết quota): [CLAUDE.md](../CLAUDE.md).

**Đang giữ Unity Editor:** không ai. Ai cần Play, recompile, sửa scene thì ghi tên mình vào đây và vào Ghi chú; xong thì trả lại "không ai".

**Checkpoint:** khi `doing`, cột Ghi chú phải có: file đang sửa · bước đã xong · bước còn lại.
**Bản đồ hiện trạng code mới nhất (01/12/2026):** Mọi AI đọc [docs/HIEN-TRANG-APP.md](HIEN-TRANG-APP.md) trước khi phân tích hoặc sửa `app/` và `backend/`.

## Đang làm

### Người dùng

| Trạng thái | Ai | Việc | Ghi chú |
|---|---|---|---|
| done | [claude] | Danh bạ khẩn cấp: bỏ nút cứng "Chồng / Vợ", "Ông / Bà"; người dùng tự nhập Tên + Mối quan hệ / Vai trò + SĐT | Đã sửa `app/src/App.tsx`, `app/src/pages/SosQuickPage.tsx`, `app/src/utils/contactLabel.ts`, xếp tag xuống dưới tên chống cụt chữ (`805b7eb`), `npm run build` 0 lỗi & đã deploy lên Vercel |
| doing | [người dùng] | Gửi builds/pino-v0.1.3.apk (56,8 MB) cho em test lại: bế cẳng tay, kẹp lật, bé lăn, vỗ/ấn đếm đủ, bé tự nhiên | Build OK 21/11. Có: bế bằng cẳng tay, kẹp lật, đặt bé xuống, bé không lăn, lỗi "làm rơi bé", animation vật lý, vỗ nhạy + vòng sáng/tiếng/số đếm. Tay giả lập: ĐẠT 0 lỗi; bài rơi ghi đúng lỗi. Video: assets/video/demo-vr-so-cuu-sac.mp4 |
| done | [người dùng] | Duyệt bảng chức năng sắp xếp lại Web App (01/12) + chốt 2 câu hỏi (ấn ngực 2 ngón vs gót bàn tay; phạm vi 0–12 tháng vs 0–3 tuổi) | Đã chốt ngày 01/12: (1) Ấn ngực trẻ `< 1 tuổi` giữ **2 ngón tay** thống nhất toàn app/VR; (2) Độ tuổi giữ **0–3 tuổi**; (3) Duyệt kiến trúc 5 Tab + Học tập 2 mục. Chi tiết tại `docs/KE-HOACH-SAP-XEP-01-12.md`. |
| todo | [người dùng] | Chốt: tìm 1 bác sĩ nhi duyệt nội dung, hay không bao giờ ghi "bác sĩ duyệt" | Mục 10 của file phân tích |
| todo | [người dùng] | Chuyển Google Sheet khảo sát sang "Hạn chế" | Đang công khai, có số điện thoại người trả lời |

### [antigravity]: 3D, VR, animation, UI/UX

| Trạng thái | Ai | Việc | Ghi chú |
|---|---|---|---|
| done | [antigravity] | **Sắp xếp lại web app theo ý người dùng (01–02/12):** Học tập 2 mục (10 bài Luyện tập + 15 bài Lý thuyết & Quiz), thẻ từng bước chỉ ở SOS, bỏ sạch chức năng trùng, hoàn thiện Night Mode 9 màn | Đã hoàn tất 4 Wave phối hợp 3 AI (`docs/KE-HOACH-SAP-XEP-01-12.md`): `[claude]` viết `learningCurriculum.ts` + `pregnancyData.ts` + `StudyHubPage.tsx` + `SosQuickPage.tsx` + `nightTone.ts` + `index.css`; `[codex]` tạo bộ 20 ảnh Baloom mới + nối `App.tsx`, `QaSymptomPage`, `PregnancyFoodPage`, `HomePage`, `PregnancyHomePage` + 2 vòng review độc lập; `[antigravity]` nhận bàn giao Wave 4 khi Claude chạm giới hạn 5h, hoàn thiện Night Mode cho 4 màn còn lại (`HomePage`, `PregnancyHomePage`, `CryingPage`, `PregnancyShopPage`), tạo lại ảnh v2 `sos-preg-water-break.png` nâng hông cao hơn ngực, chỉnh nút hóc→CPR nhảy thẳng bước ép ngực, mốc 60 phút `5-1-1`, sinh nhật 1 tuổi theo lịch. `npm run build` 0 lỗi, QA `390×844` Light & Night Mode PASS 100%. |
| done | [antigravity] | **Deploy Cloud (Render + Vercel + Keep-alive) & Sửa 25 góp ý UX/UI thực tế + iPhone Safari + Animation (26–30/11)** | Đã deploy `https://pino-backend-v2u6.onrender.com` + `https://san-sang-don-be.vercel.app` + `.github/workflows/keep-alive.yml`. Tổng hợp 2 file feedback vào `docs/TONG-HOP-FEEDBACK-UX-UI.docx` và sửa toàn bộ: chống tràn date/time iOS, đồng bộ Ghi nhanh Bú/Ngủ/Tã vào Timeline kèm Hoàn tác & animation mượt (`4d469db`), gom bộ lọc Sắm đồ vào nút `Lọc ▾` + đưa NĐ100 xuống cuối trang (`fead4f3`), tách màn Danh sách/Chi tiết ở `StudyHubPage.tsx`, bỏ thẻ cảm xúc bố mẹ ở `CryingPage.tsx`, đổi màu xanh mint mốc khám thai (`eb33ad7`). |
| todo | [antigravity] | AutoPilot giả tay thực tế hơn: khớp ngón tách rời, hai tay, mất tracking giữa chừng | Review Codex V5 mục 7. File: `Debugging/ScenarioAutoPilot.cs`, `Hands/HandTracker.cs`. Xong phải chạy lại 2 auto-run (xem ANTIGRAVITY.md) |
| todo | [antigravity] | Chỉnh cảm giác bế/kẹp lật/animation theo phản hồi test v0.1.3 trên kính | Chờ phản hồi của em người dùng. File: `Baby/BabyCarrier.cs`, `Baby/BabyAnimator.cs`, `Hands/HandContactClamp.cs` |
| todo | [antigravity] | Trang trí không gian 3D phòng VR: tranh treo tường, poster sơ cứu, ánh sáng URP, vật dụng phòng bé | `MainRoom.unity`, `Editor/RoomArtSetup.cs`. Ảnh poster có thể nhờ [codex] hoặc tự sinh |
| todo | [antigravity] | Installer: tính kích thước collider theo hệ tọa độ cục bộ (phòng khi Baby bị scale khác 1) | Review Codex đợt 2 mục 4. `Editor/BabyModelInstaller.cs` |
| todo | [antigravity] | V9 âm thanh: tiếng khóc, ho, giọng bà khuyên sai (tìm/tạo file âm thanh + phát theo trạng thái bé) | Sự kiện lấy từ `ActionBus`/`ScenarioRunner` của [claude]; cần hook mới thì ghi ở đây để [claude] thêm |
| todo | [antigravity] | Kiểm 9 ảnh minh họa app Codex đã tạo trong `assets/images/app/` (đẹp, đúng nội dung, dùng được cho UI) | docs/codex-jobs/2026-11-20-app-images.md |
| done | [antigravity] | **v5 Kiến trúc 5 slot (`4 Tab + SOS giữa`), Tay 3D 2 khúc, 8 bài 3D, Timeline `.ics` & AI Gemini Hybrid (24/11)** | Hoàn thiện toàn bộ góp ý v5 (dừng hẳn Claude CLI ngoài, chuyển sang model nội bộ Antigravity + Codex `gpt-6.2-sol`): (1) Header độ tương phản cao >9:1; (2) Mang bầu: Đếm ngược ngày dự sinh to nhất, bỏ cân nặng bé, sửa mốc khám 30–32, Hỏi AI đồ ăn (`POST /api/ai/food-check`) + tranh mâm cơm, Sắm đồ có tìm kiếm không dấu + lọc nhóm + thẻ giải thích NĐ 100; (3) Đã sinh: Timeline nhắc việc thông minh theo tuổi bé + xuất chuông `.ics` (thay `+1/+1`), Dỗ Bé ít chữ + tranh + kịch bản hỏi thăm cảm xúc nhân văn (`parent-calm-pause.png`), Hỏi AI triệu chứng & 6 màu phân (`POST /api/ai/symptom-check`); (4) Nút SOS đỏ san hô ở giữa Bottom Nav tách bạch hẳn với tab `Học & 3D` (8 bài 3D với cánh tay người lớn 2 khúc giải phẫu + luyện sơ cứu có Quiz mở `✓ Đã luyện` + VR `#482910`); (5) 6 tranh Baloom mới (tổng 28 tranh). Đã kiểm `mvn test` 8/8 PASS, `npm run build` 0 lỗi, review Codex và E2E QA 10/10 màn (0 lỗi Console/WebGL/ảnh/mạng). |
| todo | [antigravity] | Animation + tương tác cho tình huống VR mới: dỗ khóc/ru ngủ, vỗ ợ hơi/trớ sữa | **Chờ duyệt bảng chức năng.** Logic kịch bản do [claude] làm |

### [claude]: kiến trúc, C# lõi, backend, tài liệu

| Trạng thái | Ai | Việc | Ghi chú |
|---|---|---|---|
| done | [antigravity] | **Nhận bàn giao từ [claude] 23/11 (Claude sắp hết quota).** Bảng chức năng chi tiết app + hợp đồng API (DTO, endpoint) | Người dùng đã chốt 7 chức năng (Mang bầu → 3 tuổi, ưu tiên Bé khóc mãi, Mô hình 3D 360°, Sổ tay 3D từ VR, bỏ thẻ ông bà) + Style Baloom (Hồng + Xanh nước biển dịu, chuyển Bé trai/Bé gái, font Mali + Quicksand). Đã viết xong hợp đồng tại `docs/API.md` |
| done | [antigravity] | **Nhận bàn giao từ [claude] 23/11.** Backend Spring Boot: làm tiếp khung trong `backend/` | Hoàn thiện toàn bộ entity (`UserAccount`, `VrSession`, `VrStepRecord`, `VrErrorRecord`), repository, `SecurityConfig` (JWT HS256, public endpoints không ép đăng nhập), `CareContentService` (nguồn Bộ Y tế/BV Nhi TW/WHO/AHA + lọc cờ đỏ 115), `VrSessionService` (khớp `SessionResult.cs` + sinh lời dặn nhẹ nhàng 3D), `DemoDataSeeder` (mã mẫu `482910` & `251126`), 3 REST controllers và `PinoBackendTests` (3/3 PASS). Đang chạy song song cùng `app/` |
| done | [claude] | **v4 PHA 1 (24/11):** sửa 5 lỗi y khoa backend + tầng dữ liệu/logic TypeScript + kiểm định v4 | Đã sửa 5 lỗi y khoa trong `CareContentService.java` và `VrSessionService.java` (Antigravity sửa regex lookbehind Java 17 và chạy `mvn test` → 3/3 PASS, đã khởi động lại server `:8080`), hoàn thiện `types.ts` + `data/*`, và thực hiện review độc lập bản v4 cùng `[codex]`. Mọi lỗi nghiêm trọng/cao từ review đã được sửa và kiểm qua `npm run build` + QA trình duyệt. |
| done | [antigravity] | **Nhận bàn giao từ [claude] 02/12 15:43 (Claude chạm giới hạn 5h).** Wave 4 rà soát chốt cuối & sửa dứt điểm lỗi Codex + QA 390px | Claude đã lưu xong 14 file (`index.css`, `utils/nightTone.ts`, `SmartIllustration.tsx`, `Baby3DViewer.tsx`, `CameraAiPracticeBox.tsx`, `SosQuickPage.tsx`, `StudyHubPage.tsx`, `App.tsx`, `QaSymptomPage.tsx`, `PregnancyFoodPage.tsx`, `pregnancyData.ts`, `learningCurriculum.ts`, `emergencyTriageData.ts`, `types.ts`); `[antigravity]` tiếp quản kiểm tra cùng `[codex]` (`docs/codex-log/20261202-154347-result.md`), bổ sung Night Mode cho `HomePage`/`PregnancyHomePage`/`CryingPage`/`PregnancyShopPage`, nhảy thẳng bước ép ngực CPR khi trẻ hóc mất phản ứng, tách nhánh chờ 115 + vẽ lại `sos-preg-water-break.png`, khóa race `claimVrSession` & nút `Đổi cam`, kiểm `390×844` PASS toàn diện. |
| done | [claude] | **Đợt 1A sắp xếp app (01/12):** dữ liệu Học tập (10 bài Luyện tập + 5 chủ đề × 3 bài Lý thuyết & Quiz) + thẻ bước SOS bầu | Đã sửa `app/src/types.ts` (`completedPracticeIds`, `completedTheoryIds`, `PregnancyRedFlag.shortTitle/stepCards`), `app/src/data/pregnancyData.ts` (5 cờ đỏ có `shortTitle`, 2–3 `stepCards` có ảnh + fallback, 3 dòng `doNotDo` "KHÔNG..."), tạo `app/src/data/learningCurriculum.ts` (10 bài luyện tập, 8 quiz nguy cấp; 5 chủ đề, 15 bài, 32 quiz; `STOOL_COLOR_CARDS` 6 màu; helper `getOrderedPracticeLessons`, `getOrderedTheoryTopics`, `getLessonsByTopic`, `find*`). Ghi chú cho [antigravity]: SOS bỏng dùng id thật `bong-nhe` (không có `bong-nuoc-soi`), bài Bỏng & Ngã có thêm `extraSosScenarioIds: ['nga-giuong']`; `relatedSosId` của chủ đề 1 trỏ `prf_*`; mọi fallback là ảnh đã có. **Chưa chạy được `tsc --noEmit`** (phiên không cấp quyền `npx` và `ask_codex`); đã tự rà kiểu, id, số quiz bằng tìm kiếm. Cần chạy `npx --prefix app tsc --noEmit -p app` trước Đợt 2 |
| done | [claude] | Sổ tay VR tổng hợp 4 bài + khối Camera AI & kết quả VR trong trang chi tiết bài 3D (người dùng giao trực tiếp, 30/11) | Đã hoàn thiện `app/src/data/sequences3d.ts`, `app/src/components/CameraAiPracticeBox.tsx`, `app/src/pages/StudyHubPage.tsx`, chặn hiện kết quả cũ khi nhập mã sai (`977cfbe`), xóa `.tmp-vr-block.txt`, `npm run build` 0 lỗi & đã deploy lên Vercel. |
| todo | [claude] | V10 gửi `SessionResult` lên backend | Sau khi có API |
| todo | [claude] | Chỉnh ngưỡng nhận diện vỗ/ấn (tốc độ, độ sâu, khoảng chạm) theo test trên kính thật | `Hands/BabyActionRecognizer.cs`. Hiện là số ước lượng |
| todo | [claude] | Thay `choking_demo.json` bằng spec chính thức của Huy + kịch bản dỗ khóc, vỗ ợ hơi | Chờ spec của Huy và bảng chức năng |
| todo | [claude] | Review Codex v0.1.2 mục 8, 10 + tối ưu GC | Để sau khi đo trên kính |
| todo | [claude] | Khi có kính: bật OpenXR cho Android, Meta Quest Support, Hand Tracking Subsystem, Meta Hand Tracking Aim, chạy Project Validation | Review Codex mục 1. Module Android Build Support đã có (đã build được APK) |
| todo | [claude] | Tài liệu thi + slide thuyết trình từ docs/PHAN-TICH-KHAO-SAT.docx | |

### [codex]: review, test, ảnh, số liệu

| Trạng thái | Ai | Việc | Ghi chú |
|---|---|---|---|
| done | [codex] | Deploy đúng bản cổng 5173 có trang Quiz riêng và tiêu đề mới | `san-sang-don-be.vercel.app` đang chạy `dpl_F85xXJBEPsd8BkBut7ZEPqXLeQ8e` từ thư mục `app/` phục vụ cổng 5173, gồm các file Quiz chưa commit trên `main`. Đã kiểm trực tiếp ba phụ đề, 15 bài lý thuyết, nộp cùng một bài 7 câu và kiểm điểm lưu trên cả localhost và production. Nội dung 7 câu và 8 ảnh quiz khớp. |
| done | [codex] | Đưa bản chỉnh tiêu đề và ba phụ đề lên Vercel | Đã deploy phần tiêu đề và ba phụ đề từ nền production `fead4f3` lên `https://san-sang-don-be.vercel.app` (deployment `dpl_7VvBVeCXHLULnXPkkaH5MpdLGST3`). Kiểm tra trực tiếp trên Chrome đạt ở 320 và 390 px cho cả ba tab, chế độ sáng và tối. |
| done | [codex] | Thêm phụ đề cho ba màn hình mẹ bầu trong ảnh ngày 02/12 | `app/src/App.tsx` · Dùng kiểu phụ đề Quicksand 12 px có sẵn cho Hôm nay, Ăn uống và Sắm đồ. Đã kiểm trên Chrome ở 320 và 390 px, cả sáng và tối. Cả ba phụ đề vừa một dòng. TypeScript và Vite build đạt. |
| done | [codex] | Làm rõ tiêu đề web app và rút gọn tên tab theo ảnh ngày 02/12 | `app/src/components/BaloomHeader.tsx`, `app/index.html` · Đổi chữ sang xanh đậm hoặc mận trên nền pastel, bỏ bóng chữ, dùng trắng kem ban đêm. Tên tab là “Sẵn Sàng Đón Bé”. Chrome đạt ở 320, 390 và 440 px trên 3 bảng màu × 2 chế độ, kể cả tên dài. Tương phản thấp nhất 5,87:1. TypeScript và Vite build đạt. |
| done | [codex] | Bỏ khung viên thuốc ở tiêu đề web app (giao trực tiếp, 30/11) | `app/src/components/BaloomHeader.tsx` · Chữ nằm trực tiếp trên nền, sóng nằm dưới nội dung. TypeScript và Vite build đạt. Đã kiểm trên Chrome ở độ rộng 320, 390, 440 px với giao diện xanh/hồng và chế độ sáng/tối. |
| done | [codex] | Chỉnh bản trên máy: chữ trắng, nền pastel đậm nhẹ ở thanh tiêu đề | `app/src/components/BaloomHeader.tsx` · TypeScript đạt. Đã kiểm trên Chrome ở 320, 390 và 440 px với nền xanh/hồng. Chờ người dùng chốt màu trước khi deploy. |
| todo | [codex] | PlayMode test cho ScenarioRunner: tách asmdef cho `vr/Assets/PIno/Scripts` + thư mục test `vr/Assets/PIno/Tests/` | Hiện kiểm bằng menu Auto-run. Không điều khiển Unity khi người khác `giữ Unity` |
| todo | [codex] | Review độc lập từng khối khi [claude] hoặc [antigravity] làm xong | Gọi qua `ask_codex`/`codex_review`, review lớn dùng script để có biên bản |
| todo | [codex] | Unit test backend và web khi có logic | Sau backend |
| todo | [codex] | Kiểm số liệu, công thức trong bảng kinh doanh khi bạn làm kinh tế gửi | |

## Đã xong

| Ai | Việc |
|---|---|
| [claude] | Chuyển sang Hội đồng 3 AI (23/11): cập nhật CLAUDE.md, AGENTS.md, tạo ANTIGRAVITY.md, chia lại việc trong TASKS.md, thêm quy tắc checkpoint, giữ Unity, failover |
| [claude] | Phân tích khảo sát 44 người: docs/PHAN-TICH-KHAO-SAT.docx (VR làm gì, app 8 chức năng, mô hình kinh doanh, câu hỏi giám khảo) |
| [claude] | v0.1.2/v0.1.3: bế trên cẳng tay, kẹp 2 tay lật bé, bé không lăn, lỗi "làm rơi bé", animation lò xo theo xương, vỗ nhạy + phản hồi (HitFeedback). Video demo assets/video/demo-vr-so-cuu-sac.mp4 |
| [claude] | Sửa theo review Codex v0.1.2 (docs/codex-log/20261121-003339-result.md) mục 1, 2, 4, 6, một phần 3/5/7/9 |
| [người dùng] | Em test v0.1.1 trên Quest 2: cầm nắm khó, bé lăn, vỗ chưa nhạy, bé thẳng đơ (đã sửa ở v0.1.2) |
| [claude] | Kế hoạch code, phân công nhóm (docs/PHAN-CONG.docx) |
| [claude] | Thiết lập phối hợp Claude ↔ Codex (CLAUDE.md, AGENTS.md, scripts/ask-codex.ps1) |
| [claude] | git init, .gitignore |
| [claude] | Project Unity `vr/` (6000.0.44f1, URP) + XRI 3.7.0, XR Hands 1.10.0, OpenXR 1.19.0, mcp-unity 1.5.0, các sample XR |
| [claude] | V1–V4 bản đầu: scene MainRoom (rig tay, simulator, phòng mẫu, bé tạm có vùng chạm), BabyController (trạng thái, màu da, co giật), ActionBus, bảng phím debug F1–F8 |
| [codex] | Review V1–V4 (docs/codex-log/20261119-143323-result.md). Claude đã sửa: layer teleport, simulator dùng tag EditorOnly, bé dùng VelocityTracking, builder không ghi đè ngầm, chặn cài gói 2 lần |
| [claude] | Mô hình em bé thật (omermedia, CC BY, ghi công ở docs/CREDITS.md): menu P-Ino/Setup/4 tự chỉnh cỡ 68 cm, nằm ngửa, hạ tay, tã, vùng chạm bám xương theo bề mặt da; màu da tím tái chạy đúng |
| [codex] | Review lắp mô hình (docs/codex-log/20261119-170602-result.md). Claude đã sửa: vùng miệng/ngực/lưng dò theo bề mặt da, vùng bám xương, Undo gom nhóm + hoàn tác khi lỗi, chặn chạy khi Play, chụp ảnh dọn tài nguyên trong finally. Bỏ qua mục 6 (ảnh chụp lúc màu đang chuyển: chỉ ảnh hưởng ảnh debug) |
| [claude] | V6 bộ chạy kịch bản (ScenarioRunner) + V7 chấm điểm (SessionResult JSON) + kịch bản nháp choking_demo.json. Đã chạy thử: lượt đúng thành công 0 lỗi; lượt sai bắt đủ wrong_action, wrong_zone, wrong_order, timeout |
| [claude] | ActionEvent mở rộng: vùng, tư thế tay, tay trái/phải. Bảng debug: F9 chạy kịch bản, F10 làm lại, F11 thao tác sai |
| [claude] | V5 nhận diện tay: HandTracker (XR Hands → dáng tay xòe/2 ngón/chỉ/nắm, vận tốc), BabyActionRecognizer (vỗ, ấn, úp/lật + đầu thấp). Kiểm bằng tay giả lập qua menu "Auto-run (synthetic hand)": 12/12 thao tác, 0 lỗi |
| [claude] | V8 bảng hướng dẫn trong kính (TrainingPanel): tên kịch bản, phiên bản, thông báo lớn, đồng hồ, bước, diễn biến, kết quả, nút Bắt đầu/Làm lại; font Be Vietnam Pro (OFL) đủ dấu tiếng Việt. Đã chụp ảnh kiểm tra 3 trạng thái |
| [claude] | SessionLogger: lưu kết quả mỗi lượt ra JSON trong kính (Android/data/vn.ptit.pino/files/sessions) |
| [claude] | QuestBuild: menu P-Ino/Build (cấu hình OpenXR Android + Meta Quest + hand tracking, build APK tự tăng phiên bản vào builds/) |
| [codex] | Bộ 17 hình (icon thao tác, hình tay, logo, sàn, giấy dán tường, 2 tranh, thảm) trong assets/images + assets/PROMPTS.md; vẽ lại hand_grab và icon_warning theo yêu cầu |
| [claude] | Giao diện mới: bảng kem bo góc, thanh tiêu đề teal + logo, icon theo bước, chấm tiến độ, đồng hồ dạng pill, nút Hướng dẫn; màn hướng dẫn 7 thẻ có hình (tự hiện lần đầu); phòng có sàn gỗ, giấy dán tường, tranh, thảm (menu Setup/7, Setup/8) |
| [claude] | Ảnh hướng dẫn gửi Zalo: assets/guide/huong-dan-thao-tac.png (tạo lại bằng `python scripts/make_guide.py`) |
| [codex] | Review V8 + build (docs/codex-log/20261119-214027-result.md). Claude đã sửa cả 8 mục: kiểm tra OpenXR trước khi build, bảng trong tầm tay + dời chỗ đứng, tắt App Bundle khi build, lưu lượt bỏ dở, kết quả tự thu chữ, EventSystem chỉ 1 module XR, giữ atlas font khi build, ghim target API 34 |
| [codex] | Review V5 (docs/codex-log/20261119-205522-result.md). Claude đã sửa mục 1–6, 8: vỗ theo vận tốc vào bề mặt + cửa sổ 80 ms, bỏ qua tay đang bế, khóa điểm đo, dáng tay chống chập chờn + khớp thiếu = chưa rõ, đo ấn theo bề mặt vùng, nhấc tay giữa cú ấn vẫn tính, úp/lật phải ổn định 0,2 s + bắt buộc đầu thấp, cache collider. Mục 7 để sau |

## Bỏ

| Việc | Lý do |
|---|---|
| [người dùng] Thử V5 bằng tay giả lập trong Editor (Tab chuyển bàn tay) | Thay bằng test v0.1.3 trên kính thật |
