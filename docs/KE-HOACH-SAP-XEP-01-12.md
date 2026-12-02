# Kế hoạch Sắp xếp lại Web App & Hệ thống Nội dung – Hình ảnh (01/12/2026)

> Tài liệu triển khai theo yêu cầu đã được người dùng duyệt ngày 01/12/2026:
> - **Kỹ thuật ấn ngực trẻ `< 1 tuổi` bị hóc:** Chốt **2 ngón tay** (thống nhất 100% giữa SOS, 3D, VR, Quiz và Ảnh).
> - **Phạm vi độ tuổi:** **Thai kỳ → 0–3 tuổi**.
> - **Nguyên tắc cốt lõi:** Mỗi chức năng chỉ nằm ở **1 nơi duy nhất**; **SOS** chỉ giữ thẻ từng bước + hình + đồng hồ (bỏ 3D); **Học tập** dùng chung 1 kho bài cho cả Mẹ bầu & Sau sinh, chia 2 mục lớn (**1. Luyện tập thao tác** & **2. Lý thuyết + Quiz**).

---

## 1. Phân chia công việc cho Hội đồng 3 AI (Tách rời file 100%, không đụng độ)

| Đợt | AI phụ trách | Phạm vi file / thư mục được phép sửa | Đầu việc cụ thể |
|---|---|---|---|
| **Đợt 1A (Song song)** | **`[claude]`** *(Nội dung y khoa, Lý thuyết, Quiz & Đồng bộ bước SOS)* | • Tạo mới `app/src/data/learningCurriculum.ts`<br>• Sửa `app/src/data/pregnancyData.ts` (bổ sung bước SOS bầu) | 1. Soạn đầy đủ dữ liệu chuẩn y khoa cho **10 bài Luyện tập thao tác** (6 bài thường ngày + 4 bài nguy cấp kèm lỗi sai thường gặp, ảnh đối chiếu và 2 câu quiz phản xạ/bài nguy cấp).<br>2. Soạn đầy đủ **5 Chủ đề × 3 Bài = 15 bài Lý thuyết & Quiz** (mỗi bài gồm tóm tắt dễ nhớ, các mục kiến thức ngắn gọn, hình minh họa, 2–3 câu quiz có giải thích từng đáp án, nguồn Bộ Y tế / WHO / BV Nhi TW / BV Từ Dũ / American Red Cross).<br>3. Chuẩn hóa 5 tình huống `PREGNANCY_RED_FLAGS` để có cấu trúc bước hành động rõ ràng + `doNotDo` + `goNowWhen` đồng bộ với SOS Sau sinh. |
| **Đợt 1B (Song song)** | **`[codex]`** *(Sinh ảnh minh họa hàng loạt)* | • `assets/images/app/baloom/*.png`<br>• `app/public/images/app/baloom/*.png`<br>• `assets/PROMPTS.md` | Đọc job `docs/codex-jobs/2026-12-01-study-sos-images.md`, tạo **16 bức ảnh Baloom pastel mới** (4 ảnh SOS bầu + 4 ảnh đối chiếu Đúng/Sai cho Luyện tập thao tác + 8 ảnh minh họa Lý thuyết & Quiz), kiểm tra kích thước và chép sang `app/public/images/app/baloom/`. |
| **Đợt 2 (Ghép giao diện)** | **`[antigravity]`** *(Toàn bộ UI/UX, 3D Viewer & Điều hướng)* | • `app/src/components/Baby3DViewer.tsx`<br>• `app/src/pages/StudyHubPage.tsx`<br>• `app/src/pages/SosQuickPage.tsx`<br>• `app/src/pages/QaSymptomPage.tsx`<br>• `app/src/pages/PregnancyFoodPage.tsx`<br>• `app/src/pages/HomePage.tsx`<br>• `app/src/pages/PregnancyHomePage.tsx`<br>• `app/src/App.tsx` | 1. Sửa `Baby3DViewer.tsx`: Bỏ kiểu thẻ "Bước 1, Bước 2..." giống SOS; đổi sang thanh chọn **Giai đoạn chuyển động & Điểm chạm giải phẫu**.<br>2. Xây dựng lại `StudyHubPage.tsx` gồm 2 mục lớn dùng chung cho cả Bầu & Sau sinh (**1. Luyện tập thao tác** & **2. Lý thuyết + Quiz**).<br>3. Sửa `SosQuickPage.tsx`: Xóa hẳn mô hình 3D khỏi SOS; nâng cấp SOS Mẹ bầu có thẻ bước trực quan + hình + hộp đỏ `TUYỆT ĐỐI KHÔNG LÀM` y hệt SOS Sau sinh.<br>4. Dọn sạch phần trùng ở `QaSymptomPage` (bỏ sub-tab Màu phân & Câu hỏi tuổi), `PregnancyFoodPage` (gọn tra cứu AI + thực đơn), `HomePage` & `PregnancyHomePage` (bỏ các ô lối tắt cuối trang trùng Bottom Nav). |
| **Đợt 3 (Kiểm định)** | **`[codex]` + `[antigravity]`** | Read-only review + Browser QA 390px | Chạy `npm --prefix app run build` (0 lỗi), kiểm thử giao diện 390px cả bản Bầu & Sau sinh, gọi `codex_review` kiểm chéo toàn bộ logic & nội dung, cập nhật `docs/TASKS.md`. |

---

## 2. Danh sách Bài chuẩn hóa (Dùng chung cho SOS · 3D · VR · Quiz)

### A. Mục 1: Luyện tập thao tác (10 bài thực hành)

#### Nhóm 1 — Tình huống thường ngày (6 bài: 3D + Ảnh Đúng/Sai + Camera AI + Kết quả VR)
| Mã bài | Tên bài | Mã 3D (`sequences3d.ts`) | Ý chính thao tác chuẩn | Ảnh minh họa chính / Đúng-Sai |
|---|---|---|---|---|
| `prac_cradle` | 1. Bế sơ sinh đỡ đầu cổ & Đung đưa êm | `seq_daily_cradle` | Một tay nâng trọn gáy–cổ, tay kia đỡ mông; áp sát ngực đung đưa ngang biên độ nhỏ, không rung lắc | `lesson-be-be.png` |
| `prac_burp_crib` | 2. Vỗ ợ hơi khum tay & Đặt cũi trống | `seq_daily_burp_crib` | Đỡ ngực–cằm, tay khum hình chén vỗ nhẹ lưng từ dưới lên; ngủ nằm ngửa trên đệm phẳng trống hoàn toàn | `prac-burp-cupped-hand.png` *(mới)*, `lesson-ngu-an-toan.png` |
| `prac_spitup` | 3. Nghiêng bé an toàn khi trớ sữa | `seq_spitup_tilt` | Bé còn khóc/ho được là trớ: nghiêng nguyên khối đầu–thân sang 1 bên cho sữa chảy ra, không dựng đứng đột ngột | `prac-spitup-side-tilt.png` *(mới)* |
| `prac_bicycle` | 4. Đạp xe chân giảm đầy hơi, vặn mình | `seq_bicycle_legs` | Tập cách cữ bú ≥ 30 phút; đỡ cổ chân đẩy nhẹ gối luân phiên về phía bụng 6–8 nhịp | `baby-tummy-bicycle.png` |
| `prac_massage` | 5. Xoa bụng theo chiều kim đồng hồ | `seq_belly_massage` | Làm ấm tay, xoa vòng tròn chiều kim đồng hồ quanh rốn (tránh cuống rốn chưa rụng) | `prac-belly-clockwise.png` *(mới)* |
| `prac_tummy` | 6. Tập nằm sấp *Tummy Time* khi thức | `seq_tummy_time` | Chỉ tập khi bé tỉnh và có người nhìn sát; xếp 2 cẳng tay chống trước ngực giúp khỏe cổ và ngừa bẹp đầu | `baby-tummy-bicycle.png` |

#### Nhóm 2 — Tình huống nguy cấp (4 bài: 3D/Mô phỏng + Ảnh Đúng/Sai + Camera AI + VR + 2 câu Quiz)
| Mã bài | Tên bài | Mã 3D / Liên kết SOS | Chuẩn bước thống nhất (Khớp 100% SOS & VR) | Ảnh minh họa |
|---|---|---|---|---|
| `prac_choking_infant` | 7. Sơ cứu Sặc sữa / Hóc dị vật `< 1 tuổi` | `seq_choking` ↔ SOS `sac-sua` | Đỡ xương hàm đặt úp đầu thấp hơn ngực 25° → 5 vỗ lưng giữa 2 bả vai → Kẹp 2 cẳng tay lật ngửa đầu thấp → **5 ấn ngực bằng 2 ngón tay** dưới đường nối 2 núm vú | `step-choking-2-backblow.png`, `step-choking-4-chest.png`, `prac-choking-donts.png` *(mới)* |
| `prac_seizure` | 8. Tư thế an toàn khi Sốt cao co giật | `seq_seizure` ↔ SOS `sot-co-giat` | Đặt nằm nghiêng hẳn 1 bên thông đường thở → Dọn vật cứng, tuyệt đối không nhét đồ/vắt chanh vào miệng → Bấm giờ (quá 5 phút gọi 115) | `step-seizure-recovery.png`, `lesson-co-giat.png` |
| `prac_choking_toddler` | 9. Xử trí Hóc dị vật trẻ `1–3 tuổi` (Heimlich) | SOS `hoc-di-vat` | Còn ho mạnh: khuyến khích bé tự ho. Tắc thở không khóc/nói được: 5 vỗ lưng + 5 ép bụng Heimlich hướng vào trong và lên trên | `emg-heimlich-toddler.png`, `prac-choking-donts.png` *(mới)* |
| `prac_burn_fall` | 10. Xử trí nhanh Bỏng nước sôi & Ngã va đầu | SOS `bong-nuoc-soi`, `nga-va-dau` | Bỏng: xả nước mát sạch chảy nhẹ 20 phút, không bôi kem đánh răng/nước mắm/chườm đá. Ngã: theo dõi nôn vọt, li bì, bỏ bú | `emg-burn-cool.png` |

---

### B. Mục 2: Lý thuyết & Quiz (5 Chủ đề · 15 Bài học)

| Chủ đề | Mã & Tên bài | Nội dung cốt lõi | Ảnh minh họa gắn vào bài | Nguồn chính thống |
|---|---|---|---|---|
| **CĐ 1: Thai kỳ an toàn & Chuyển dạ** *(Ưu tiên đầu cho Mẹ bầu)* | **1.1.** 5 dấu hiệu Cờ đỏ thai kỳ cần đi viện ngay | Ra máu âm đạo đỏ tươi, rỉ/vỡ ối, đau đầu mờ mắt phù mặt (tiền sản giật), sốt cao, đau bụng cứng liên tục | `preg-redflag-drill.png`, `sos-preg-preeclampsia.png` *(mới)* | Bộ Y tế · WHO · BV Từ Dũ |
| | **1.2.** Theo dõi cử động thai & Tư thế ngủ nghiêng trái | Cách đếm 10 cử động trong 2 giờ từ tuần 28; vì sao nằm nghiêng trái giúp máu tới nhau thai tốt nhất | `sos-preg-left-side.png` *(mới)* | ACOG · BV Phụ sản TW |
| | **1.3.** Phân biệt gò giả với chuyển dạ thật (5-1-1) & Vỡ ối | Quy tắc cơn gò 5-1-1, chuẩn bị túi đi sinh, tư thế kê cao mông khi vỡ ối nghi sa dây rốn | `sos-preg-labor-bag.png` *(mới)*, `sos-preg-water-break.png` *(mới)* | Bộ Y tế · BV Phụ sản TW |
| **CĐ 2: Phân, Tã & Tiêu hóa của bé** | **2.1.** Đọc vị 6 màu phân sơ sinh (Nhận biết sớm tắc mật) | 3 màu bình thường (vàng hoa cải, xanh rêu, nâu sệt) vs 3 màu khám sớm (trắng bạc/phấn trắng nghi tắc mật, đỏ tươi, đen sau 5 ngày) | `theory-stool-6colors.png` *(mới)* | Bộ Y tế · BV Nhi TW |
| | **2.2.** Đếm tã ướt biết bé bú đủ & Chăm da vùng tã | Mốc ≥ 6 tã ướt/ngày sau ngày thứ 5, nước tiểu vàng nhạt; lau từ trước ra sau, để khô thoáng ngừa hăm | `theory-wet-diaper-count.png` *(mới)*, `item-diaper-nb.png` | WHO · UNICEF · BV Nhi TW |
| | **2.3.** Trớ sữa sinh lý, Đầy hơi vặn mình & Táo bón | Dấu hiệu trớ sinh lý lành tính (vẫn tăng cân, hồng hào) khác nôn vọt/sặc; phân mềm chậm ngày ở trẻ bú mẹ vs táo bón thật | `sym-spitup.png`, `prac-belly-clockwise.png` *(mới)* | AAP · BV Nhi TW |
| **CĐ 3: Giấc ngủ an toàn, Thân nhiệt & Sốt** | **3.1.** Quy tắc Cũi trống (ABC) phòng đột tử SIDS | *Alone – Back – Crib*: nằm ngửa, nệm phẳng chắc, dùng túi ngủ thay chăn rời; lý do tuyệt đối tránh gối lõm và quây cũi dày | `theory-safe-sleep-compare.png` *(mới)*, `item-no-buy-pillow.png` | AAP · WHO |
| | **3.2.** Cách cặp nhiệt độ & Ngưỡng sốt nguy hiểm `< 3 tháng` | Đo nhiệt kế điện tử hõm nách; trẻ `< 3 tháng` từ `38,0°C` phải đi khám ngay không tự cho thuốc hạ sốt; mặc thoáng không ủ chăn khi sốt | `theory-axillary-temp.png` *(mới)*, `item-thermometer.png` | Bộ Y tế · BV Nhi TW · NICE |
| | **3.3.** Phòng Hội chứng Rung lắc (SBS) khi bé khóc đêm | Cơ cổ yếu & mạch máu não mỏng ở trẻ nhỏ; nguyên tắc đặt bé vào cũi trống an toàn nghỉ 5 phút và nhờ người thân đổi ca | `parent-calm-pause.png`, `baloom-sleeping-baby.png` | AAP · WHO · Tổng đài 111 |
| **CĐ 4: Dinh dưỡng Mẹ & Ăn dặm chống hóc** | **4.1.** Dinh dưỡng thai kỳ & Mẹ sau sinh (Sắt – Canxi đúng cách) | Ăn chín uống sôi (tránh gỏi/tái/trứng lòng đào phòng Listeria), uống Sắt cách Canxi/sữa ≥ 2 giờ, không kiêng khem cực đoan sau sinh | `theory-iron-calcium-gap.png` *(mới)*, `food-preg-plate.png` | Viện Dinh dưỡng · Bộ Y tế |
| | **4.2.** Sữa mẹ 6 tháng đầu & Các món cấm cho trẻ `< 1 tuổi` | Lợi ích bú mẹ hoàn toàn 6 tháng đầu (tuân thủ NĐ 100/2014); cấm mật ong `< 1 tuổi` (ngộ độc Botulinum), không nêm mắm muối `< 1 tuổi` | `theory-no-honey-under1.png` *(mới)*, `baloom-hero-family.png` | WHO · Bộ Y tế · NĐ 100/2014 |
| | **4.3.** Quy tắc cắt dọc thức ăn tròn chống hóc (6 tháng – 3 tuổi) | Bổ dọc làm tư quả nho, cà chua bi, xúc xích; ngồi ghế ăn thẳng lưng; tránh hạt cứng nguyên viên, thạch rau câu, bỏng ngô dưới 4 tuổi | `step-food-cut-guide.png` | AAP · CDC · BV Nhi TW |
| **CĐ 5: Chăm Mẹ sau sinh & Mốc phát triển** | **5.1.** Cờ đỏ hậu sản của Mẹ trong 6 tuần đầu | Băng huyết (ướt đẫm 1 băng trong 1 giờ), đau đầu mờ mắt (tiền sản giật sau sinh), sốt ≥ 38°C dịch hôi, buồn bã kiệt sức kéo dài | `baloom-pregnant-mom.png` | Bộ Y tế · WHO · ACOG |
| | **5.2.** Chăm sóc cuống rốn khô thoáng & Tắm bé an toàn | Gấp mép tã dưới chân rốn, để khô tự nhiên, không rắc bột/đắp lá; kiểm tra nước ấm ~37°C bằng mặt trong cổ tay, luôn giữ 1 tay đỡ bé | `theory-cord-dry-care.png` *(mới)*, `item-swaddle-towel.png` | WHO · Bộ Y tế · BV Từ Dũ |
| | **5.3.** Các mốc vận động 0–3 tuổi & Phòng tai nạn theo tuổi | Mốc ngóc đầu – lẫy – ngồi – bò – đi; cảnh báo rơi ngã giường khi bé biết lẫy, điện/nước sôi/dị vật nhỏ khi bé biết bò và đi | `theory-baby-milestones.png` *(mới)* | WHO · CDC · Bộ Y tế |

---

## 3. Danh sách 16 bức ảnh mới giao cho `[codex]` tạo (`assets/images/app/baloom/`)

Tất cả giữ thống nhất phong cách **Baloom pastel storybook** (`#EB8DB5`, `#FFBFC5`, `#A8D1E7`, `#74B4D8`, `#D4A3C4`, nền kem `#FCFAF2`, nét viền `#423846`, **không chữ, không số, không watermark**):

| STT | Tên file | Kích thước | Dùng ở đâu | Mô tả nội dung cần vẽ |
|---|---|---|---|---|
| 1 | `sos-preg-water-break.png` | 800×560 | SOS Bầu & Bài 1.3 | Mẹ bầu nằm nghiêng/kê gối cao dưới mông trên đệm phẳng an toàn khi vỡ ối, bên cạnh có chiếc điện thoại đang mở loa ngoài. |
| 2 | `sos-preg-left-side.png` | 800×560 | SOS Bầu & Bài 1.2 | Mẹ bầu nằm nghiêng sang bên trái êm ái, ôm gối dài kẹp nhẹ giữa hai đầu gối, bàn tay đặt lên bụng bầu. |
| 3 | `sos-preg-preeclampsia.png` | 800×560 | SOS Bầu & Bài 1.1 | Máy đo huyết áp điện tử quấn bắp tay đặt cạnh mẹ bầu đang ngồi tựa lưng nghỉ ngơi, vài vệt sao nhỏ trên trán biểu thị hoa mắt chóng mặt. |
| 4 | `sos-preg-labor-bag.png` | 800×560 | SOS Bầu & Bài 1.3 | Giỏ đồ đi sinh màu xanh biển dịu xếp gọn khăn bé và hồ sơ khám thai, đặt cạnh đồng hồ bấm giờ tròn màu hồng Baloom. |
| 5 | `prac-burp-cupped-hand.png` | 800×520 | Thực hành Bài 2 | So sánh 2 bên không chữ: Bên trái bàn tay duỗi thẳng phẳng có dấu nhân đỏ nhỏ bên dưới; bên phải bàn tay khum lõm như úp chén vỗ nhẹ lưng bé có dấu tích xanh. |
| 6 | `prac-belly-clockwise.png` | 800×560 | Thực hành Bài 5 & Bài 2.3 | Góc nhìn từ trên xuống: em bé nằm ngửa thoải mái, bàn tay người lớn đặt nhẹ lên bụng với đường mũi tên cong tròn màu hồng theo chiều kim đồng hồ quanh rốn. |
| 7 | `prac-spitup-side-tilt.png` | 800×520 | Thực hành Bài 3 | Em bé sơ sinh được hai tay người lớn đỡ nghiêng nguyên khối cả đầu và thân sang một bên trên đệm phẳng để sữa chảy ra ngoài an toàn, kèm khăn xô mềm. |
| 8 | `prac-choking-donts.png` | 800×520 | Thực hành Bài 7 & 9 | Minh họa 2 hành động sai có dấu nhân đỏ nhỏ: bên trái bàn tay đưa 1 ngón tay định móc miệng bé; bên phải hai tay nắm cổ chân dốc ngược búp bê. |
| 9 | `theory-stool-6colors.png` | 800×520 | Lý thuyết Bài 2.1 | Bố cục 2 hàng × 3 chiếc tã sơ sinh mở ra không có chữ: hàng trên 3 vệt màu lành tính (vàng nghệ, xanh rêu, nâu mềm) kèm tích xanh; hàng dưới 3 vệt màu cảnh báo (trắng phấn, đỏ tươi, đen sẫm) kèm tam giác chấm than cam. |
| 10 | `theory-wet-diaper-count.png` | 800×520 | Lý thuyết Bài 2.2 | Hàng 6 chiếc tã sơ sinh trắng viền xanh da trời xếp ngay ngắn, mỗi chiếc có một giọt nước xanh trong nhỏ phía trên và dấu tích xanh lá ở góc. |
| 11 | `theory-safe-sleep-compare.png` | 800×520 | Lý thuyết Bài 3.1 | So sánh 2 cũi gỗ cạnh nhau: bên trái cũi ngập gối lõm, thú nhồi bông và chăn dày có dấu nhân đỏ; bên phải cũi trống phẳng hoàn toàn, bé nằm ngửa mặc túi ngủ có dấu tích xanh. |
| 12 | `theory-axillary-temp.png` | 800×560 | Lý thuyết Bài 3.2 | Mẹ ôm gọn bé sơ sinh trên lòng, nhẹ nhàng kẹp đầu nhiệt kế điện tử mềm vào sát hõm nách của bé và giữ khép cánh tay bé lại. |
| 13 | `theory-iron-calcium-gap.png` | 800×520 | Lý thuyết Bài 4.1 | Bên trái là vỉ viên nang màu hồng cạnh nửa quả cam tươi; ở giữa là chiếc đồng hồ tròn chỉ khoảng cách thời gian; bên phải là cốc sữa trắng và viên canxi màu xanh nhạt. |
| 14 | `theory-no-honey-under1.png` | 640×640 | Lý thuyết Bài 4.2 | Một hũ mật ong thủy tinh màu vàng ấm kèm que gỗ lấy mật, nằm gọn trong vòng tròn cảnh báo gạch chéo màu đỏ san hô dịu, bên cạnh là hình em bé nhỏ đang bò. |
| 15 | `theory-cord-dry-care.png` | 800×560 | Lý thuyết Bài 5.2 | Cận cảnh bụng em bé sơ sinh với mép tã được gấp thấp xuống dưới chân rốn để cuống rốn lộ ra khô thoáng, bên cạnh là miếng gạc trắng sạch và que tăm bông. |
| 16 | `theory-baby-milestones.png` | 800×520 | Lý thuyết Bài 5.3 | Ba hình em bé nối tiếp nhau từ trái sang phải trên tấm thảm dài màu kem: bé nằm sấp ngóc cao đầu → bé ngồi vững chơi khối gỗ → bé vịn thành ghế đứng chập chững. |
