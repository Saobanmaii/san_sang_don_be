# CHI TIẾT TÍNH NĂNG: "SẴN SÀNG ĐÓN BÉ"

Tài liệu dành cho bạn làm kinh tế và thuyết trình. Viết theo đúng những gì **đã có trong bản demo** (đối chiếu với mã nguồn ngày 25/11/2026). Phần 6 là bảng ranh giới "đã chạy thật" và "chưa làm", hãy đọc kỹ trước khi nói với giám khảo.

**Cách đọc nhanh:** Phần 1 để nắm tổng thể. Phần 2 và 3 là từng màn hình của app. Phần 4 là kính VR. Phần 5 giải thích AI. Phần 6 là danh sách "được nói" và "không được nói quá".

---

## Phần 1. Tổng quan sản phẩm và trải nghiệm dùng chung

### 1.1 Sản phẩm gồm những gì

| Thành phần | Là gì | Ai dùng, dùng ở đâu |
|---|---|---|
| **Ứng dụng (PWA)** | Trang web cài lên điện thoại như một app (không cần lên App Store hay Google Play). Mở bằng trình duyệt, bấm "Thêm vào màn hình chính" là có biểu tượng như app thường. | Bố mẹ, dùng ở nhà, hằng ngày |
| **Bài luyện trên kính VR** | Chạy trên kính Meta Quest. Phụ huynh dùng chính đôi tay (kính tự nhận bàn tay, không cần tay cầm) để xử lý tình huống với em bé trong phòng ảo. | Bố mẹ, dùng tại điểm trải nghiệm (cửa hàng mẹ và bé, trung tâm tiêm chủng) |
| **Máy chủ phía sau (backend)** | Nơi lưu buổi tập VR, tài khoản, và chạy AI trả lời. Bố mẹ không nhìn thấy, nhưng app cần nó cho phần AI và phần liên thông VR. | Không ai dùng trực tiếp |

### 1.2 Hai giai đoạn trong một app

App có **hai giao diện**: **Đang mang thai** và **Bé đã sinh (0–3 tuổi)**. Cả hai đều có thanh điều hướng dưới cùng gồm **4 tab và một nút SOS đỏ ở chính giữa**.

- **Lần đầu mở app:** bố mẹ chọn "Đang mang bầu" (nhập ngày dự sinh hoặc tuần thai) hoặc "Bé đã chào đời" (nhập tên bé, ngày sinh, cân nặng).
- **Chuyển giai đoạn liền mạch:** khi bé chào đời, mẹ bấm **"Bé đã chào đời rồi!"**, nhập tên, ngày sinh, cân nặng, rồi app chuyển sang giao diện chăm bé kèm màn chúc mừng. **Tên bé, danh bạ khẩn cấp và sổ tay VR được giữ nguyên.**
- Có nút chuyển nhanh qua lại hai chế độ để **trình diễn demo** (ghi "Chế độ Đã sinh (Demo)").
- Có hai nút "Xem nhanh" ở màn đầu để vào ngay demo (bầu tuần 34, hoặc bé 6 tuần tuổi) mà không phải nhập gì.

### 1.3 Những tiện ích dùng chung

| Tiện ích | Bố mẹ thấy gì | Lợi ích thực tế |
|---|---|---|
| **Chế độ ban đêm (Night Mode)** | Nút trên đầu màn hình, đổi giao diện sang nền tối dịu | Dùng lúc nửa đêm dỗ bé mà không chói mắt, không làm bé tỉnh |
| **Đổi tông màu theo bé** | Chọn Bé trai (xanh), Bé gái (hồng), hoặc Hồng + Xanh | Cá nhân hóa, thân thiện |
| **Danh bạ khẩn cấp** | Lưu số chồng/vợ, ông bà, bác sĩ nhi... để gọi 1 chạm ở màn SOS | Lúc hoảng không phải lục danh bạ |
| **Dùng được khi mất mạng ở phần khẩn cấp** | Nội dung SOS, các bước sơ cứu và hình minh họa đã nằm sẵn trong app, tải một lần là dùng được sau đó | Nhà yếu sóng vẫn xem được hướng dẫn cấp cứu |
| **Lưu dữ liệu ngay trên điện thoại** | Hồ sơ, tick việc, lịch khám đã đánh dấu được lưu trong máy | Không bắt buộc đăng ký tài khoản để dùng |
| **Tài khoản (tùy chọn)** | Chỉ cần nếu muốn lưu sổ tay VR vĩnh viễn | Không ép đăng ký ngay từ đầu |
| **Giao diện tiếng Việt, ít chữ, nhiều hình** | Thẻ hình to, câu ngắn | Dễ đọc khi đang bế bé, đang căng thẳng |

**Nhắc nhở an toàn xuyên suốt:** mọi nội dung y khoa đều ghi là "tham khảo, không thay thế bác sĩ". App **không tính liều thuốc** ở bất kỳ đâu.

---

## Phần 2. Giai đoạn 1: Đang mang thai

Thanh điều hướng: **Hôm nay · Ăn uống · SOS (giữa) · Học & 3D · Sắm đồ**.

### 2.1 Tab "Hôm nay"

| Tính năng | Chi tiết |
|---|---|
| **Đếm ngược ngày dự sinh** | Con số to nhất màn hình: "Còn X ngày" (hoặc "Đúng ngày dự sinh", "Quá dự sinh X ngày"). Mẹ chọn ngày dự sinh trên phiếu siêu âm thì app tự tính tuần thai. |
| **Tuần thai và tam cá nguyệt** | Hiện "Tuần X/40 · Tam cá nguyệt 1, 2 hoặc 3" kèm thanh tiến độ 40 tuần. Có một câu ngắn nói bé tuần này đang phát triển thế nào. |
| **Lịch việc hôm nay** | Các việc tự sinh theo tuần thai: uống bổ sung theo đơn bác sĩ (nhắc sắt và canxi cách nhau ít nhất 2 giờ), uống đủ nước ấm, tập 1 bài 3D tiền sản 5 phút, đếm 10 cử động thai buổi tối (từ tuần 28 trở đi), xem mốc khám thai của tuần. Chạm tick là xong việc. |
| **Tự đặt thêm nhắc việc** | Mẹ thêm việc riêng (tên, giờ, ghi chú của bác sĩ), lặp mỗi ngày. |
| **Xuất chuông nhắc (file .ics)** | Mỗi việc có nút tải file lịch `.ics`, mở lên là điện thoại tự thêm vào lịch và **báo chuông đúng giờ**, kể cả khi không mở app. |
| **Lịch khám và xét nghiệm theo tuần** | 8 mốc: đo độ mờ da gáy và sàng lọc quý 1, sàng lọc quý 2, siêu âm hình thái 4D, nghiệm pháp dung nạp đường (tiểu đường thai kỳ), tiêm uốn ván/ho gà, siêu âm tăng trưởng và ngôi thai, xét nghiệm liên cầu khuẩn nhóm B (GBS), khám thai hằng tuần cuối thai kỳ. App chia 3 nhóm: **đang trong khung tuần**, **sắp tới**, **đã qua** (gập gọn, ghi rõ "Đã qua" để không bao giờ nhắc nhầm mốc đã qua). Có nút "Đánh dấu xong". |
| **Bảng tiến độ "sẵn sàng đón bé"** | Ba ô đếm: số bài 3D đã học (x/4), số tình huống cờ đỏ đã luyện (x/6), số món đồ đã sắm (x/12). Bấm vào để sang đúng tab. |
| **Nút SOS nhanh** | Ngay trên đầu trang, đi thẳng tới đếm cơn gò và các cờ đỏ. |

### 2.2 Tab "Ăn uống" (hai chế độ)

**Chế độ 1: "Hỏi AI: Ăn được không?"**
- Mẹ gõ tên món bất kỳ (ví dụ "lẩu cay", "ốc luộc", "sầu riêng", "trà hoa cúc") hoặc bấm câu gợi ý có sẵn.
- App trả lời ngay một trong ba mức: **Ăn tốt (xanh) · Ăn ít/lưu ý (vàng) · Nên tránh (đỏ)**, kèm lý do ngắn và mẹo chế biến, có ghi nguồn (WHO, FDA, ACOG, Bộ Y tế, Viện Dinh dưỡng...).
- **Kho tra cứu món Việt** có sẵn hơn 45 mục: cá (hồi, ngừ, thu, cá kiếm...), rau ngót, đu đủ xanh/chín, dứa, nhãn vải, mướp đắng, ngải cứu, cà phê, trà sữa, rượu bia, sashimi, hải sản, trứng lòng đào, trứng vịt lộn, gan, ốc, phô mai, sữa tươi chưa tiệt trùng, tổ yến, dưa muối, mì gói, thịt tái, nem chua, tiết canh, pate, rau sống, mật ong, thuốc tự mua... và cả nhóm nên ăn (thịt nạc chín, đậu phụ, trái cây, khoai lang, bơ, các loại hạt).
- Có **bộ lọc nhanh 18 món phổ biến** theo nhóm (trái cây, đạm, đồ uống, rau, thuốc).
- Câu trả lời đi qua cơ chế **AI 3 lớp** (xem Phần 5).

**Chế độ 2: "Thực đơn Tuần X"**
- Gợi ý **thực đơn một ngày kiểu Việt**: bữa sáng, trưa, phụ chiều, tối, kèm lưu ý. Có 15 thực đơn chia theo 3 tam cá nguyệt (TCN 1: chống nghén và acid folic; TCN 2 và 3 có trọng tâm riêng). Bấm "Đổi thực đơn khác" để xem mẫu khác. Có tranh mâm cơm minh họa.

### 2.3 Nút SOS (giữa) cho mẹ bầu

- **Khối gọi 115 to trên cùng** và **hàng nút gọi người thân 1 chạm** (chồng/vợ, ông/bà, hoặc số đã lưu trong danh bạ). Trên điện thoại, bấm là quay số thật.
- **5 cờ đỏ thai kỳ**, mỗi cờ có "đi viện/gọi 115 ngay nếu..." và "việc làm ngay lúc này" (3 bước ngắn):
  1. Vỡ ối / rỉ ối (đi viện)
  2. Ra máu âm đạo đỏ tươi (gọi 115)
  3. Dấu hiệu tiền sản giật (gọi 115)
  4. Thai đạp ít hẳn / ngừng đạp từ tuần 28 (đi viện)
  5. Sắp chuyển dạ (đi viện)
- **Công cụ đếm thai máy (2 chạm):** nằm nghiêng trái, bấm bắt đầu, đồng hồ chạy; bấm "Đủ 10 cú rồi" hoặc "Ít đạp / Đi khám". Quá 2 giờ chưa đủ 10 cử động thì app báo **đi viện đo tim thai ngay**.
- **Đồng hồ cơn gò 5-1-1:** bấm bắt đầu và kết thúc mỗi cơn. Khi cơn gò vào nhịp 5-1-1 (cách nhau 5 phút, kéo dài 1 phút, liên tục 1 giờ) app báo **"xách giỏ đi sinh"**. **Nếu thai dưới 37 tuần mà có cơn gò đều thì báo đi viện ngay, không chờ 5-1-1.**

### 2.4 Tab "Học & 3D"

| Phần | Chi tiết |
|---|---|
| **4 bài tiền sản 3D** | Học trước khi bé ra đời, mỗi bài có gợi ý tuần nên học: (1) Bế sơ sinh đỡ cổ và đung đưa êm (từ tuần 20); (2) Vỗ ợ hơi khum tay và đặt cũi trống (từ tuần 26); (3) Nghiêng bé khi trớ sữa, phân biệt với sặc (từ tuần 32); (4) Sơ cứu sặc sữa 4 bước (**bắt buộc học trước tuần 36**, khớp với bài trên kính VR). Cách xem mô hình 3D xem mục 3.5. |
| **Luyện cờ đỏ có quiz** | 6 thẻ tình huống (ra máu tươi, vỡ ối/sa dây rốn, tiền sản giật, thai đạp ít, chuyển dạ 5-1-1, ngất/choáng). Mỗi thẻ có **3 ý chính** và **1 câu hỏi trắc nghiệm** với giải thích đáp án đúng/sai. Làm xong được đánh dấu "Đã luyện". |
| **Kết nối kính VR** | Ô nhập mã 6 số (xem Phần 4). |

### 2.5 Tab "Sắm đồ"

- **12 món thiết yếu đón bé**, chia nhóm (chăm bé, túi đi sinh...): tã sơ sinh, khăn xô và quần áo cài chéo, cũi phẳng và đệm cứng, nhiệt kế điện tử và nước muối sinh lý, giấy tờ đi sinh và hotline bệnh viện, chậu và khăn tắm, túi ngủ hoặc khăn quấn, kem chống hăm và gạc rốn, khăn khô/ướt không mùi, nhiệt ẩm kế, đồ cho mẹ sau sinh, áo mở cúc và miếng lót thấm sữa.
- **3 mức ngân sách:** Tiết kiệm · Vừa phải · Đầy đủ. Mỗi mức có sản phẩm gợi ý, khoảng giá, và đường dẫn sang sàn thương mại điện tử.
- **Tổng dự toán**: "Đã có x/12 món, còn cần ~... đồng". Mẹ tick món đã có.
- **Tìm kiếm không cần gõ dấu** và **lọc theo nhóm**.
- **Mục "Không cần mua":** 5 món hay bị bán nhầm cho bố mẹ (gối chống bẹp đầu, quây cũi đệm mút, xe tập đi tròn, giày sơ sinh đế cứng, máy hâm sữa khi bú mẹ trực tiếp), có lý do (nguồn AAP, WHO) và số tiền tiết kiệm được. Đây là điểm cộng "app đứng về phía bố mẹ".
- **Lọc theo Nghị định 100/2014:** app **chặn bằng code** bốn nhóm bị cấm quảng cáo (sữa công thức dưới 24 tháng, thức ăn bổ sung dưới 6 tháng, bình bú, ti giả). Nếu mẹ gõ tìm những món đó, app hiện thẻ giải thích vì sao không hiện link, kèm thông điệp "sữa mẹ là tốt nhất".
- **Minh bạch về đối tác:** các gợi ý gắn nhãn **"Hợp tác (minh họa)"**, nghĩa là **mô phỏng luồng liên kết, nhóm chưa ký hợp tác với cửa hàng nào**. Giá là "giá tham khảo do nhóm ước tính (11/2026)". **App không bán hàng.**

---

## Phần 3. Giai đoạn 2: Bé đã sinh (0–3 tuổi)

Thanh điều hướng: **Hôm nay · Dỗ Bé · SOS (giữa) · Hỏi AI · Học & 3D**.

### 3.1 Tab "Hôm nay" (lịch nhắc thông minh theo tuổi bé)

| Tính năng | Chi tiết |
|---|---|
| **Tự sinh lịch theo tuổi bé** | Lịch việc đổi theo số tuần tuổi: cữ bú kế tiếp, giấc ngủ, thay tã, vitamin D theo chỉ định (app không gợi ý liều), bữa ăn dặm (chỉ xuất hiện **từ đủ 6 tháng**). Bé từ 1 tuổi chuyển sang 3 bữa chính, 2 bữa phụ, 1 giấc trưa. |
| **Việc "nổi bật bây giờ"** | Một thẻ lớn cho việc cần làm gần nhất, ưu tiên cữ bú, thuốc/vitamin, ngủ, thay tã. |
| **Chạm tick, hoàn tác** | Chạm để đánh dấu xong, có nút hoàn tác. Tick "đã cho bú" sẽ ghi lại giờ bú gần nhất. |
| **Tự đặt nhắc việc** | Thêm việc riêng (tên, giờ, ghi chú của bác sĩ), lặp mỗi ngày. |
| **Xuất chuông .ics** | Tải file lịch để điện thoại tự báo chuông (giống mục 2.1). |
| **Nhịp sinh hoạt mục tiêu theo tuổi** | 5 mốc: 0–6 tuần, 7–15 tuần, 16–25 tuần, 26–51 tuần (6–12 tháng), 1–3 tuổi. Mỗi mốc ghi nhịp bú/ăn, thời gian thức mỗi cữ, tổng giấc ngủ, mẫu một ngày. Với bé sơ sinh app nhấn mạnh **"không ép lịch cứng, theo dấu hiệu đói và buồn ngủ của bé"**. |
| **Lối tắt** | Các ô vào nhanh: Bé đang khóc, Hỏi AI và Màu phân, 8 bài 3D và kính VR, Học sơ cứu (x/6 đã luyện). |
| **Nút "Bật tiếng Shhh dỗ bé"** | Phát ngay âm dỗ bé từ màn hình chính. |

### 3.2 Tab "Dỗ Bé"

Thiết kế ít chữ, nhiều hình để dùng được lúc đêm khuya.

| Tính năng | Chi tiết |
|---|---|
| **4 âm ru** | **Shhh** (cắt khóc nhanh), **Mưa rơi nhẹ** (giữ ngủ sâu), **Nhịp tim mẹ** (bé 0–2 tháng), **Quạt êm dịu** (át tiếng ồn). Phát được cả khi không có mạng. |
| **Hẹn giờ nhỏ dần rồi tắt** | Âm thanh tự nhỏ dần rồi tắt (theo khuyến cáo an toàn thính lực của AAP). Nhắc đặt loa cách bé từ 2 mét. |
| **Loại trừ cờ đỏ trước** | Khó thở/tím môi/thở rít, lờ đờ khó đánh thức, bé dưới 3 tháng sốt từ 38°C, bỏ bú liên tiếp, nôn vọt hoặc nôn dịch xanh vàng, khóc thét khác thường, mới ngã/va đầu. Có dấu hiệu nào thì đi thẳng sang xử lý cấp cứu. |
| **6 thẻ hình kiểm tra nguyên nhân** | Bụng đói · Tã ướt/hăm · Nóng/lạnh/nghi sốt · Đầy hơi/cần ợ · Buồn ngủ/quá kích thích · Cần được ôm. Bố mẹ chọn "Có/Không" từng thẻ, chọn "Có" thì ra ngay 2 bước xử lý. **Nếu cữ bú trước đã lâu (hơn 150 phút), app tự đưa "Bụng đói" lên đầu.** Chọn "Nóng/nghi sốt" thì hiện thanh kéo nhập nhiệt độ (không tính liều thuốc). |
| **Soi từ đầu đến chân** | Khi cả 6 thẻ đều "Không": kiểm tra tóc/da đầu, mũi, tưa lưỡi, mọc răng, tai, vùng bẹn/ngón, quần áo (tóc hoặc chỉ quấn vào ngón, nhãn mác cọ da...). |
| **Khi vẫn không dỗ được** | Ôm da kề da và đung đưa chậm; nếu bố mẹ **quá kiệt sức thì đặt bé nằm ngửa trong cũi trống, ra phòng bên nghỉ 5–10 phút, gọi người thân, tuyệt đối không rung lắc bé** (phòng hội chứng rung lắc, bước này luôn hiện, không cho ẩn); khóc liên tục khoảng 2 giờ thì đưa đi khám. |
| **Hỏi thăm cảm xúc bố mẹ** | Hỏi "Bố mẹ đang thấy thế nào?" với 3 lựa chọn: ổn / hơi mệt / sắp quá sức. Mỗi lựa chọn có lời động viên và các bước cụ thể; chọn "quá sức" có **đồng hồ 5 phút "đứng cạnh cửa thở chậm"**; có nút gọi người thân đổi ca; ghi tổng đài bảo vệ trẻ em **111** và 115 khi khẩn cấp. |

### 3.3 Tab "Hỏi AI" (hỏi đáp triệu chứng)

- **Ô hỏi tự do** bằng tiếng Việt (ví dụ "bé 2 tháng mấy ngày chưa đi ngoài") và **6 thẻ hình triệu chứng hay gặp**: trớ sữa, sốt, khò khè/nghẹt mũi, mẩn đỏ/chàm sữa, táo bón, vàng da/rốn ướt.
- **Kết quả hiện tức thì** nhờ kho tra cứu tiếng Việt có sẵn trong app (có cả khi mất mạng), sau đó nếu có mạng thì lấy thêm từ máy chủ. Kết quả luôn xếp vào 1 trong 3 mức: **Cấp cứu · Đi khám · Chăm sóc tại nhà**, kèm việc nên làm và dấu hiệu đi viện.
- **Bảng 6 màu phân:** vàng mù tạt (hoa cải), xanh rêu, nâu vàng sệt, **trắng bạc/phấn trắng (cờ đỏ)**, **đỏ tươi/lẫn tia máu (cờ đỏ)**, **đen hắc ín sau tuần đầu (cờ đỏ)**. Bấm màu nào ra ngay nhận định.
- **"Có bình thường không?" theo tuổi bé:** các biểu hiện thường gặp ở mốc tuổi hiện tại (ví dụ ngủ, bú, đi tiêu), mỗi mục có "dấu hiệu bình thường" và "đi khám ngay nếu...".
- Cơ chế an toàn: xem Phần 5.

### 3.4 Nút SOS (giữa) cho bé và mẹ sau sinh

- **Gọi 115 trước, gọi người thân sau.** Hướng dẫn: có 2 người thì một người gọi, một người sơ cứu; một mình thì gọi 115 bật loa ngoài rồi sơ cứu ngay. Nhắc các thông tin cần nói với tổng đài (địa chỉ, tuổi bé, bé còn thở không).
- **8 tình huống**, chia theo **3 tuyến theo dấu hiệu** (không theo tên bệnh): **Gọi 115 ngay (đỏ) · Đi viện ngay hôm nay (cam) · Xử lý tại nhà và theo dõi (vàng)**:
  - **Đỏ:** Sặc sữa/hóc dị vật bé dưới 1 tuổi · Hóc dị vật bé 1–3 tuổi · Sốt cao co giật · Bất tỉnh/ngừng thở/phản vệ
  - **Cam:** Sốt ở bé dưới 3 tháng, hạ thân nhiệt, phân trắng bạc
  - **Vàng:** Ngã giường/va đầu nhẹ · Bỏng nhẹ diện tích nhỏ · Chảy máu cam
- Thêm một ô **"Mẹ sau sinh cấp cứu"**: băng huyết, đau đầu dữ dội/mờ mắt (tiền sản giật sau sinh), sốt hoặc sản dịch hôi hoặc đau ngực khó thở; việc làm ngay: nằm kê cao chân, nhờ người nhà bế bé, gọi 115.
- **Câu phân loại nhanh bằng nút lớn** trước khi hướng dẫn (ví dụ bé còn ho mạnh thì **không vỗ lưng**, chỉ theo dõi), tránh làm sai khi bé chưa thật sự bị tắc.
- **Thẻ hành động từng bước: 1 hình to + 1 câu ngắn**, có **nhịp đếm 1-2-3-4-5** cho bước vỗ lưng, ấn ngực và **đồng hồ cơn co giật 5 phút** (quá 5 phút gọi 115).
- **Hộp "Chuyển đỏ khi nào" và "Tuyệt đối KHÔNG làm"** luôn hiện rõ.
- Với sặc sữa dưới 1 tuổi và co giật có nút **mở mô hình 3D** để xem lại động tác ngay tại chỗ.
- Nội dung ghi rõ là tổng hợp từ nguồn y khoa công khai, không thay thế bác sĩ. Bước ấn ngực bằng 2 ngón ở bé dưới 1 tuổi ghi nguồn Hội Chữ thập đỏ Hoa Kỳ và Bộ Y tế.

### 3.5 Tab "Học & 3D" (ba mục con)

**Mục 1: 8 bài 3D từng bước.** Mô hình em bé và **hai cánh tay người lớn (mỗi tay có 2 khúc: cẳng tay và cánh tay)** làm mẫu động tác. Mỗi bước có tên, mẹo kèm theo, nhịp tay (nếu có vỗ/ấn).

| # | Bài | Các bước |
|---|---|---|
| 1 | **Bế nôi nâng đỡ đầu cổ và dỗ khóc** | (1) Hai tay nâng trọn gáy–cổ và mông bé trên cẳng tay; (2) Ôm sát ngực và đung đưa ngang thật chậm |
| 2 | **Vỗ ợ hơi sau bú và đặt cũi trống an toàn** | (1) Bế cao đầu sau bú, khum bàn tay vỗ lưng nhẹ; (2) Đặt nằm ngửa trên nệm phẳng trong cũi trống hoàn toàn |
| 3 | **Đạp xe chân giảm đầy hơi** | (1) Đặt bé nằm ngửa, hai tay đỡ nhẹ cổ chân và bắp chân; (2) Đẩy nhẹ từng đầu gối về phía bụng luân phiên như đạp xe |
| 4 | **Xoa bụng theo chiều kim đồng hồ** | (1) Làm ấm lòng bàn tay, xoa nhẹ quanh rốn; (2) Vuốt nhẹ từ dưới sườn xuống bụng dưới 5–6 lần |
| 5 | **Tập nằm sấp Tummy Time** (khi thức, có người trông) | (1) Đặt bé nằm sấp trên thảm phẳng chắc, xếp hai cẳng tay chống phía trước; (2) Gọi tên hoặc đưa đồ chơi ngang tầm mắt để bé ngóc đầu |
| 6 | **Nghiêng bé khi trớ sữa** (còn ho/khóc được) | (1) Nghiêng cả đầu và thân bé sang một bên; (2) Lau sạch miệng mũi bằng khăn xô mềm, theo dõi nhịp thở và môi hồng |
| 7 | **Sơ cứu sặc sữa/hóc dị vật (dưới 1 tuổi)** | (1) Đỡ xương hàm, úp dọc cẳng tay, đầu thấp hơn ngực; (2) 5 cái vỗ lưng giữa hai bả vai bằng gót bàn tay; (3) Hai cẳng tay kẹp chắc rồi lật ngửa, đầu thấp hơn ngực; (4) 5 cái ấn ngực bằng 2 ngón tay giữa xương ức |
| 8 | **Tư thế an toàn khi sốt cao co giật** | (1) Đặt bé nằm nghiêng trên mặt phẳng thấp an toàn; (2) Tuyệt đối không nhét đồ vào miệng, không ghì giữ tay chân; (3) Bấm đồng hồ theo dõi cơn, **quá 5 phút gọi 115** |

**Điều khiển khi xem 3D (nói được với giám khảo):**
- **Xoay 360° bằng ngón tay** (kéo để xoay mô hình), có tự xoay.
- **4 góc nhìn có sẵn:** nhìn ngang, nhìn từ trên, nhìn từ dưới, nhìn chéo. Mỗi bước tự chuyển góc phù hợp.
- **Chạy trọn bộ các bước** hoặc **lặp riêng một bước** (nút "Lặp B2"...).
- **Tốc độ 0.5x chậm** để nhìn kỹ động tác.
- Có nhịp tay minh họa (ví dụ nhịp vỗ lưng, ấn ngực) và **nhãn "Đầu thấp hơn ngực"** ở bước cần nhấn mạnh.
- Có thanh nhắc "Nhớ giữ đầu bé thấp hơn ngực" và hiển thị tiến độ.

**Mục 2: Luyện tình huống khẩn cấp có quiz.** 6 thẻ cho giai đoạn bé đã sinh (sặc/hóc dưới 1 tuổi, hóc 1–3 tuổi, sốt cao co giật, sốt dưới 3 tháng, ngã va đầu/bỏng, cờ đỏ mẹ băng huyết). Mỗi thẻ có 3 ý chính, 1 câu quiz có giải thích, làm xong được đánh dấu "Đã luyện".

**Mục 3: Kiến thức theo tuổi bé.** Các mốc theo tháng tuổi: bé đang học gì, giai đoạn bé hay quấy bám mẹ, **lưu ý an toàn chống hóc**; kèm tranh hướng dẫn **cắt đồ ăn chống hóc từ 6 tháng đến 3 tuổi** (nho, cà chua bi bổ dọc làm tư; tránh hạt cứng, thạch, bỏng ngô dưới 4 tuổi).

**Ô "Sổ tay liên thông kính VR":** nhập mã 6 số, xem Phần 4.

---

## Phần 4. Kính thực tế ảo VR và liên thông mã 6 số với app

### 4.1 Trải nghiệm trên kính

| Yếu tố | Thực tế đang có |
|---|---|
| **Thiết bị** | Meta Quest (đã dựng bản cài và thử trên kính Quest). |
| **Không dùng tay cầm** | Kính **nhận diện bàn tay trần** (công nghệ XR Hands: kính nhìn bàn tay thật của bạn và đưa vào thế giới ảo). Nhận diện được dáng bàn tay xòe, hai ngón, chỉ ngón, nắm. |
| **Không gian** | Một **phòng bé ảo** (sàn gỗ, tường, tranh treo tường, thảm) có em bé ảo ở giữa. Bé là mô hình 3D có xương, nên biết nằm, bị nâng, bị lật, chuyển màu da. |
| **Bảng hướng dẫn trong kính** | Hiện tên tình huống, thông báo lớn, **đồng hồ đếm giờ**, bước hiện tại, diễn biến và kết quả, nút **Bắt đầu / Làm lại**; màn hướng dẫn thao tác bằng 7 thẻ hình tự hiện lần đầu. |
| **Bế bé thật tay** | Bế bằng cẳng tay, **kẹp hai tay để lật bé**, đặt bé xuống. Nếu làm rơi bé thì ghi nhận lỗi **"làm rơi bé"**. |
| **Phản hồi khi vỗ/ấn** | Vòng sáng, tiếng và số đếm hiện ra khi kính nhận được một cú vỗ hoặc ấn. |

### 4.2 Bài VR hiện có: sơ cứu bé sặc sữa (dưới 1 tuổi)

Đây là **bài VR duy nhất** có trong bản hiện tại. Diễn biến:

1. Khoảng giây thứ 5, bé đang bú thì **sặc, ho, khó thở**; hệ thống bắt đầu bấm giờ.
2. Giây thứ 8 xuất hiện **"lời khuyên sai của người nhà"** (ví dụ bà nói "cho nó uống tí nước là hết sặc") để tập chống lại áp lực thực tế. *(Hiện hiện bằng chữ trong bảng; âm thanh giọng nói chưa làm.)*
3. Bố mẹ làm đúng **4 bước**:
   - **Bước 1:** úp bé lên cẳng tay, đỡ cằm, đầu thấp hơn ngực
   - **Bước 2:** vỗ 5 cái vào giữa hai bả vai bằng gót bàn tay
   - **Bước 3:** lật ngửa bé, giữ đầu thấp
   - **Bước 4:** ấn 5 lần bằng 2 ngón tay vào giữa ngực
4. **Giây thứ 20 nếu chưa xử lý xong, môi bé chuyển tím ("Môi bé bắt đầu tím!")**, tạo áp lực thời gian như thật. Màu da bé thực sự đổi sang tím tái.
5. Giới hạn **60 giây**. Làm đúng: bé thở lại bình thường ("Bạn đã làm đúng!"). Quá giờ: báo thất bại và nhắc "ngoài đời hãy gọi 115 và tiếp tục sơ cứu".

**Phát hiện lỗi nguy hiểm:** kính nhận ra và nhắc ngay các việc hay làm sai: **cho bé uống nước, móc họng, lắc bé**, cùng các lỗi làm sai thứ tự bước, sai vùng chạm, sai tư thế tay, làm rơi bé, hoặc làm theo lời khuyên sai.

### 4.3 Kết quả buổi tập và mã 6 số

- Mỗi buổi tập tạo ra một bản kết quả gồm: đạt hay chưa đạt, **thời gian phản xạ** (từ lúc sự cố đến thao tác đúng đầu tiên), tổng thời gian, **từng bước làm được mấy lần/cần mấy lần**, **danh sách lỗi** và **bài nên ôn lại**.
- **Mã 6 số** gắn với buổi tập, bố mẹ nhập vào app (tab Học & 3D, ô "Sổ tay liên thông kính VR"). Đây là **mã nhập tay**, không phải quét mã.
- Sau khi nhập mã, app hiện: "Buổi tập VR #mã · tổng thời gian · phản xạ", cùng các **lời dặn nhẹ nhàng** cho từng bước còn vướng. Mỗi lời dặn đánh dấu **"Mắc ở VR"** trên đúng bước tương ứng của bài 3D.
- Hai nút trên mỗi lời dặn: **"Lặp bước này trên 3D"** (mở đúng bước, chạy lặp) và **"Mở trong SOS"** (xem hướng dẫn cấp cứu) để ôn lại tại nhà.
- Có thể **tạo tài khoản (tùy chọn)** để lưu sổ tay VR vĩnh viễn.
- Để demo ngay, app có **hai mã mẫu: #482910 và #251126** (bấm là hiện, kể cả khi chưa nối máy chủ).

**Lợi ích kinh doanh của mã 6 số:** biến một lần trải nghiệm tại điểm bán thành quan hệ lâu dài, phụ huynh về nhà vẫn tiếp tục ôn đúng chỗ mình làm chưa tốt.

---

## Phần 5. AI có rào chắn y khoa (3 lớp)

### 5.1 Vì sao cần rào chắn

AI trả lời tự do có thể "bịa" lời khuyên sai, thậm chí nguy hiểm (ví dụ gợi ý liều thuốc, bảo bé sốt cao cứ ở nhà). Với trẻ sơ sinh và mẹ bầu, sai một lần là hậu quả lớn. Vì vậy AI của dự án **không phải người trả lời đầu tiên**, mà là **lớp cuối cùng**, bị kiểm soát chặt.

### 5.2 Ba lớp, theo đúng thứ tự

| Lớp | Làm gì | Ví dụ |
|---|---|---|
| **Lớp 1. Luật cứng** | Bắt các dấu hiệu nguy hiểm và các vùng cấm, **trả lời ngay bằng nội dung viết sẵn, không qua AI**. | Câu hỏi có dấu hiệu tím tái, khó thở, co giật, lờ đờ, bé dưới 3 tháng sốt từ 38°C, thì app báo **cờ đỏ, gọi 115/đi viện**. Hỏi về sữa công thức, bình bú, ti giả (Nghị định 100) thì trả lời bằng thông điệp pháp lý và sữa mẹ, không giới thiệu sản phẩm. Hỏi xin liều thuốc thì không đưa liều. |
| **Lớp 2. Kho tra cứu tiếng Việt do đội biên soạn** | Khớp câu hỏi với kho kiến thức có nguồn (Bộ Y tế, WHO, BV Nhi...). Hơn 45 mục thực phẩm thai kỳ, hàng chục triệu chứng của bé và mẹ sau sinh (trớ sữa, sốt, khò khè, rôm sảy, chàm sữa, vàng da, tưa lưỡi, táo bón, tiêu chảy, hăm tã, rốn ướt, nấc cụt, ít sữa/tắc tia, sản dịch, buồn bã sau sinh...). | Tra "rau ngót", "bé hay trớ sữa" ra ngay nhận định có sẵn, **kiểm chứng được**. |
| **Lớp 3. AI (Gemini) có hậu kiểm** | Chỉ khi hai lớp trên **không có đáp án**, mới hỏi AI. AI bị ép trả về **đúng khuôn**: chỉ chọn 1 trong 3 mức (ăn tốt/lưu ý/tránh, hoặc tại nhà/đi khám/cấp cứu), câu ngắn. Câu hỏi của người dùng được coi là **dữ liệu, không phải mệnh lệnh** (chống bị lừa đổi vai). | Món lạ như "trà hoa cúc". |

**Hậu kiểm trên đầu ra của AI:** tự **xóa liều thuốc** nếu AI lỡ nêu; từ chối nội dung nhắc sữa công thức, bình bú, nhãn hàng; nếu AI không chắc hoặc trả sai khuôn thì **app tự chọn mức an toàn hơn**; **bé còn nhỏ mà AI nói "tại nhà" thì app tự nâng lên "nên đi khám"**; hết thời gian chờ (6 giây) hoặc mất mạng thì dùng kết quả của kho tra cứu hoặc câu trả lời an toàn mặc định ("hãy hỏi bác sĩ").

### 5.3 Điều có thể nói với giám khảo

- AI **không chẩn đoán, không kê thuốc, không tính liều**.
- Mọi câu trả lời hiện **nhãn nguồn**: luật an toàn, kho tra cứu, hay "AI Gemini có hậu kiểm (tham khảo, không thay thế bác sĩ)".
- **Kết quả đầu tiên luôn hiện tức thì từ kho trong máy**, không phụ thuộc mạng; AI chỉ là lớp bổ sung.
- Tính năng AI **cần chìa khóa dịch vụ (API key) và có mạng** để lớp 3 hoạt động; thiếu thì app vẫn trả lời bằng hai lớp đầu.

---

## Phần 6. Bảng ranh giới: ĐÃ CHẠY THẬT và ĐANG HOÀN THIỆN / HƯỚNG MỞ RỘNG

### 6.1 ĐÃ CHẠY THẬT (được phép nói là "đã có")

| Hạng mục | Mức độ |
|---|---|
| Ứng dụng **hai giai đoạn** (mang thai, bé đã sinh) với đầy đủ các tab mô tả ở Phần 2 và 3 | Chạy được, đã kiểm trên trình duyệt |
| Đếm ngược ngày dự sinh, lịch khám 8 mốc, lịch việc hằng ngày, **xuất chuông .ics** | Chạy được |
| Đếm thai máy, **đồng hồ cơn gò 5-1-1**, 5 cờ đỏ thai kỳ | Chạy được |
| Hỏi AI món ăn (kho 45+ mục) và thực đơn 15 mẫu theo 3 tam cá nguyệt | Chạy được |
| Sắm đồ: 12 món, 3 mức ngân sách, mục không cần mua, **lọc Nghị định 100** | Chạy được (đối tác là minh họa, xem 6.2) |
| Dỗ bé: 4 âm ru, hẹn giờ tắt dần, 6 thẻ hình, hỏi thăm cảm xúc bố mẹ | Chạy được |
| Hỏi AI triệu chứng, bảng 6 màu phân, "có bình thường không" theo tuổi | Chạy được |
| SOS 8 tình huống, 3 tuyến màu, thẻ từng bước, đồng hồ co giật, gọi 115 và người thân | Chạy được |
| **8 bài 3D** với tay 2 khúc, xoay 360°, 4 góc, lặp bước, 0.5x chậm, 4 bài tiền sản, quiz luyện sơ cứu | Chạy được |
| **Chế độ ban đêm, PWA cài lên điện thoại, phần SOS dùng được khi mất mạng** | Chạy được |
| **Máy chủ phía sau**: đăng ký/đăng nhập, nhận và đọc buổi tập VR theo mã 6 số, AI 3 lớp | Chạy được (chạy trên máy phát triển, đã có bộ kiểm thử tự động) |
| **Bài VR sơ cứu sặc sữa** trên kính: nhận diện bàn tay, 4 bước, tím môi sau giây thứ 20, phát hiện lỗi sai, bé bị rơi, kết quả buổi tập | Đã dựng bản cài cho kính Quest và có video demo; **người dùng đang thử bản mới nhất trên kính** |
| Nhập mã 6 số trong app, "Mắc ở VR", lặp bước trên 3D | Chạy được với **2 mã mẫu** |

### 6.2 ĐANG HOÀN THIỆN (nói là "đang làm", không nói là "đã có")

| Hạng mục | Thực trạng |
|---|---|
| **Kính tự gửi kết quả lên máy chủ và hiện mã 6 số** | **Chưa nối.** Hiện kính chỉ lưu kết quả thành file trong máy kính. Máy chủ và app đã sẵn sàng nhận, nhưng bước gửi từ kính sang máy chủ và hiển thị mã trên kính **chưa làm**. Mã #482910 và #251126 là **dữ liệu mẫu**. |
| **Độ nhạy nhận diện vỗ/ấn bằng tay thật** | Các ngưỡng đang là số ước lượng, **đang chỉnh theo kết quả thử trên kính thật**. Lần thử đầu trên kính từng khó cầm nắm, bé bị lăn, vỗ chưa nhạy; đã sửa ở các bản sau và đang thử lại. |
| **Âm thanh trong kính** | Tiếng bé khóc, ho, giọng bà khuyên sai: **chưa làm**. |
| **Kịch bản VR chính thức** | Kịch bản hiện là **bản nháp**, đang chờ nội dung chính thức. |
| **Hỗ trợ "gợi ý sai của người nhà"** | Có dòng chữ trong kính, chưa có giọng nói. |
| **Duyệt nội dung y khoa** | **Chưa có bác sĩ nhi nào duyệt.** Nội dung tổng hợp từ nguồn công khai (Bộ Y tế, WHO, AAP...). **Không được ghi "bác sĩ duyệt"** cho đến khi có người duyệt thật. |
| **Đối tác bán hàng** | Nhãn "Hợp tác (minh họa)" chỉ mô phỏng. **Chưa ký hợp tác với cửa hàng nào.** Giá là ước tính của nhóm. Link dẫn tới trang tìm kiếm của sàn, không phải thỏa thuận hoa hồng thật. |
| **Triển khai công khai** | App và máy chủ mới chạy ở môi trường phát triển, **chưa đưa lên máy chủ công khai**. |

### 6.3 HƯỚNG MỞ RỘNG (chỉ nói là "kế hoạch")

| Hạng mục | Ghi chú |
|---|---|
| **Búp bê thật + kính** | Dùng chế độ nhìn xuyên (nhìn thấy tay và đồ thật) để đặt bé ảo lên búp bê thật. **Demo hiện tại là phòng ảo hoàn toàn, không có búp bê thật.** |
| **Thêm bài VR** | Dỗ khóc/ru ngủ, vỗ ợ hơi, trớ sữa (hiện vỗ ợ hơi chỉ có ở bài 3D trong app). |
| **Sắm đồ cho giai đoạn bé đã sinh** | Hiện chỉ có ở giai đoạn mang thai. |
| **Nội dung đầy đủ đến 3 tuổi** | Lịch sinh hoạt và cấp cứu đã có mốc 1–3 tuổi, nhưng demo tập trung **thai kỳ và năm đầu**. |
| **Mô hình thu tiền** | Hoa hồng, phí thuê kính, gói nâng cao: **là mô hình đề xuất**, app hiện chưa có thanh toán hay gói trả phí. |
| **Thử nghiệm với người dùng** | Phỏng vấn 8 phụ huynh, đặt thử 5–10 điểm đối tác trong 3 tháng: là **kế hoạch tiếp theo**. |

### 6.4 Câu trả lời mẫu khi giám khảo hỏi

| Câu hỏi | Nên trả lời |
|---|---|
| "VR đã dùng được chưa?" | "Bài sơ cứu sặc sữa đã chạy trên kính Quest bằng bàn tay trần, có 4 bước, phát hiện lỗi sai và chấm kết quả. Chúng em đang tinh chỉnh độ nhạy sau những lần thử trên kính thật." |
| "Mã 6 số hoạt động thế nào?" | "Buổi tập tạo ra mã 6 số, phụ huynh nhập vào app để xem lại đúng bước còn vướng và ôn trên 3D. Phía app và máy chủ đã chạy; khâu kính tự gửi kết quả lên máy chủ là việc đang hoàn thiện, hiện demo bằng mã mẫu." |
| "Có búp bê thật không?" | "Hiện là phòng ảo dùng bàn tay thật. Kết hợp búp bê thật bằng chế độ nhìn xuyên là hướng phát triển." |
| "AI có tư vấn sai không?" | "AI chỉ là lớp cuối. Trước đó là luật cứng và kho tra cứu có nguồn. Đầu ra của AI bị ép chọn mức và xóa liều thuốc; nếu không chắc, hệ thống chọn mức an toàn hơn và khuyên hỏi bác sĩ." |
| "Bác sĩ có duyệt nội dung không?" | "Nội dung tổng hợp từ nguồn công khai và có ghi nguồn. Chúng em đang tìm bác sĩ nhi để duyệt." |
| "Đối tác là ai?" | "Hiện là mô phỏng luồng liên kết. Chúng em chưa ký hợp tác, đó là bước kiểm chứng sắp tới." |
| "App có bán hàng không?" | "Không. App chỉ dẫn sang sàn; mua bán diễn ra trên kênh của đối tác. Chúng em tuân thủ Nghị định 100, không giới thiệu sữa công thức dưới 24 tháng, bình bú, ti giả." |

---

*Số liệu đếm (8 bài 3D, 4 bài tiền sản, 12 món sắm đồ, 15 thực đơn, 8 tình huống SOS, 5 cờ đỏ thai kỳ, 6 thẻ luyện mỗi giai đoạn) lấy trực tiếp từ dữ liệu trong mã nguồn. Nếu đội sửa mã sau này, hãy đếm lại trước khi in số lên slide.*
