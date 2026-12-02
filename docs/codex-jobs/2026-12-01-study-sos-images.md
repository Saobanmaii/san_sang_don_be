Đọc `AGENTS.md` và `assets/PROMPTS.md` (đặc biệt các dòng từ dòng 31 trở đi để giữ đúng 100% phong cách **Baloom pastel storybook** của bộ ảnh `baloom-*.png` hiện có).

## Việc: Tạo 20 ảnh minh họa Baloom mới cho đợt sắp xếp lại Web App (Lý thuyết & Quiz, Luyện tập Đúng/Sai, và SOS Mẹ bầu)

### Quy tắc bắt buộc
1. **Phong cách & Bảng màu thống nhất:**
   - Phong cách tranh truyện thiếu nhi phẳng **Baloom pastel storybook**: mảng màu phẳng mịn, nét viền mực bo tròn mềm màu `#423846`, biểu cảm nhẹ nhàng ấm áp, da người tông nâu ấm Việt Nam.
   - Bảng màu chủ đạo: Hồng Baloom `#EB8DB5`, hồng phấn `#FFBFC5`, xanh biển dịu `#A8D1E7`, xanh trời `#74B4D8`, tím mauve nhạt `#D4A3C4`, xanh mint `#7FD1C7` (cho dấu tích đúng), đỏ san hô dịu `#E86B7E` (cho dấu nhân sai/cảnh báo), nền kem ấm đặc `#FCFAF2` phủ kín tới tận 4 góc.
   - **TUYỆT ĐỐI KHÔNG có chữ cái, con số, nhãn chữ, watermark, logo, đổ bóng 3D hay khung viền đen.**
2. **Đường dẫn lưu file:**
   - Lưu đủ 20 file PNG vào **`assets/images/app/baloom/`** VÀ chép bản sao y hệt sang **`app/public/images/app/baloom/`** để Web App hiển thị ngay lập tức.
   - Ghi nối tiếp 20 dòng mới vào cuối file `assets/PROMPTS.md` theo đúng định dạng `tên-file.png | prompt | mô tả` (không sửa các dòng cũ).
   - Không sửa bất kỳ file code `.ts` / `.tsx` nào trong `app/src/` (phần đó đang do `[claude]` làm song song).

### Danh sách 20 ảnh cần tạo

| # | Tên file | Kích thước | Nền | Mô tả chi tiết hình ảnh (Không chữ/số) |
|---|---|---|---|---|
| 1 | `sos-preg-water-break.png` | 800×560 | Đặc `#FCFAF2` | Mẹ bầu người Việt mặc váy bầu hồng nhạt nằm nghiêng an toàn trên nệm phẳng, có một chiếc gối êm kê nâng cao phần hông/mông hơn lưng (tư thế phòng sa dây rốn khi vỡ ối), cạnh nệm có một chiếc điện thoại thông minh phát sóng loa ngoài màu xanh biển dịu. |
| 2 | `sos-preg-left-side.png` | 800×560 | Đặc `#FCFAF2` | Mẹ bầu người Việt nằm nghiêng hẳn sang bên trái thư giãn trên giường kem, ôm một chiếc gối ôm dài màu xanh biển dịu `#A8D1E7` kẹp giữa hai đầu gối, một tay đặt nhẹ lên bụng bầu tròn. |
| 3 | `sos-preg-preeclampsia.png` | 800×560 | Đặc `#FCFAF2` | Mẹ bầu ngồi tựa lưng nghỉ trên ghế êm, bắp tay quấn vòng đo của máy đo huyết áp điện tử đặt trên bàn nhỏ bên cạnh (màn hình máy để trống không hiện số), quanh trán có hai ngôi sao nhỏ và đường xoáy mảnh biểu thị cảm giác hoa mắt/đau đầu. |
| 4 | `sos-preg-labor-bag.png` | 800×560 | Đặc `#FCFAF2` | Một chiếc giỏ/túi xách đi sinh vải màu xanh `#A8D1E7` mở hé lộ khăn xô hồng và bìa sổ khám màu kem, đặt cạnh một chiếc đồng hồ bấm giờ tròn màu hồng `#EB8DB5` (chỉ có kim, không có số). |
| 5 | `prac-burp-cupped-hand.png` | 800×520 | Đặc `#FCFAF2` | Bố cục so sánh trái – phải tách biệt bằng khoảng trắng (không vạch kẻ, không chữ): Bên trái là bàn tay người lớn duỗi phẳng đét kèm dấu nhân đỏ dịu `✕` phía dưới; Bên phải là bàn tay người lớn khum cong lõm lòng bàn tay như cái chén úp nhẹ vào lưng trên của bé kèm dấu tích xanh mint `✓` phía dưới. |
| 6 | `prac-belly-clockwise.png` | 800×560 | Đặc `#FCFAF2` | Góc nhìn từ trên xuống: em bé sơ sinh mặc tã trắng nằm ngửa vui vẻ trên thảm, một bàn tay người lớn đặt êm lên vùng bụng quanh rốn kèm một mũi tên cong tròn màu hồng `#EB8DB5` chỉ rõ chiều kim đồng hồ. |
| 7 | `prac-spitup-side-tilt.png` | 800×520 | Đặc `#FCFAF2` | Em bé sơ sinh mặc áo xanh biển dịu `#A8D1E7` được hai bàn tay người lớn đỡ nghiêng nguyên khối cả đầu và thân sang một bên trên nệm phẳng để vài giọt sữa trắng chảy ra ngoài an toàn lên chiếc khăn xô mềm đặt sẵn dưới má. |
| 8 | `prac-choking-donts.png` | 800×520 | Đặc `#FCFAF2` | Bố cục 2 cụm cảnh báo tách biệt bằng khoảng trắng, mỗi cụm có một dấu nhân đỏ san hô `✕` bên dưới: Bên trái là bàn tay người lớn thò một ngón trỏ hướng vào miệng em bé (cấm móc họng mù); Bên phải là hai bàn tay nắm hai cổ chân nhấc dốc ngược búp bê em bé (cấm dốc ngược rung lắc). |
| 9 | `theory-stool-6colors.png` | 800×520 | Đặc `#FCFAF2` | Lưới 2 hàng × 3 chiếc tã sơ sinh mở phẳng nhìn từ trên xuống (tuyệt đối không có chữ): Hàng trên 3 chiếc tã có vệt màu lành tính (1: vàng mù tạt `#E6B83A`, 2: xanh rêu `#6C9B5E`, 3: nâu vàng `#9E7347`) kèm chấm tích xanh nhỏ cạnh mỗi tã; Hàng dưới 3 chiếc tã có vệt màu cảnh báo (4: trắng xám nhạt như phấn `#E5E3DC`, 5: đỏ tươi `#D64550`, 6: đen sẫm `#363338`) kèm hình tam giác chấm than cam nhỏ cạnh mỗi tã. |
| 10 | `theory-wet-diaper-count.png` | 800×520 | Đặc `#FCFAF2` | Sáu chiếc tã sơ sinh sạch gấp gọn xếp thành 2 hàng (mỗi hàng 3 chiếc), phía trên mỗi chiếc tã có một giọt nước xanh da trời `#74B4D8` xinh xắn và góc phải có một dấu tích tròn màu xanh mint biểu thị bé bú đủ sữa. |
| 11 | `theory-safe-sleep-compare.png` | 800×520 | Đặc `#FCFAF2` | So sánh 2 chiếc cũi gỗ nhỏ đặt cạnh nhau: Cũi bên trái chất đầy gối lõm, thú bông và chăn bông dày trùm gần mặt bé kèm dấu nhân đỏ `✕` ở dưới; Cũi bên phải hoàn toàn trống trải với nệm phẳng căng ga xanh, bé nằm ngửa mặc túi ngủ không tay kèm dấu tích xanh `✓` ở dưới. |
| 12 | `theory-axillary-temp.png` | 800×560 | Đặc `#FCFAF2` | Mẹ mặc áo hồng phấn ôm gọn em bé sơ sinh trên lòng, một tay nhẹ nhàng đặt đầu chiếc nhiệt kế điện tử nhỏ màu trắng-xanh vào sát hõm nách của bé và tay kia khép nhẹ cánh tay bé ôm sát thân. |
| 13 | `theory-iron-calcium-gap.png` | 800×520 | Đặc `#FCFAF2` | Bố cục 3 phần ngang: Bên trái là vỉ viên nang màu hồng đậm đặt cạnh nửa quả cam tươi mọng nước; Ở giữa là chiếc đồng hồ tròn có hai mũi tên hướng sang hai bên biểu thị khoảng cách thời gian tách rời; Bên phải là ly sữa trắng và hai viên canxi màu xanh nhạt. |
| 14 | `theory-no-honey-under1.png` | 640×640 | Đặc `#FCFAF2` | Chính giữa là một hũ mật ong thủy tinh tròn màu vàng hổ phách kèm que gỗ lấy mật, nằm bên trong một vòng tròn viền đỏ san hô `#E86B7E` có đường gạch chéo cảnh báo (không che khuất hẳn hũ mật), góc ngoài bên dưới có hình bóng nhỏ em bé sơ sinh đang bò. |
| 15 | `theory-cord-dry-care.png` | 800×560 | Đặc `#FCFAF2` | Cận cảnh vùng bụng em bé sơ sinh nằm ngửa: mép trên của chiếc tã được gấp gập xuống thấp bên dưới rốn để phần cuống rốn nhỏ lộ ra khô thoáng hoàn toàn, bên cạnh có một miếng gạc trắng vuông vắn và hai que tăm bông sạch. |
| 16 | `theory-baby-milestones.png` | 800×520 | Đặc `#FCFAF2` | Trên một dải thảm mềm màu xanh nhạt trải ngang, vẽ 3 tư thế phát triển của em bé nối tiếp từ trái sang phải: (1) bé nằm sấp chống hai cẳng tay ngóc cao đầu tươi cười, (2) bé tự ngồi vững chơi hai khối gỗ tròn, (3) bé vịn hai tay vào thành ghế thấp tự đứng chập chững. |
| 17 | `sos-preg-bleed-rest.png` | 800×560 | Đặc `#FCFAF2` | Mẹ bầu người Việt nằm nghiêng bên trái nghỉ yên trên giường nệm phẳng màu kem với chăn mỏng đắp ngang hông, bên cạnh có chiếc điện thoại phát tín hiệu gọi cấp cứu và một chiếc cặp hồ sơ khám thai chuẩn bị đi viện ngay. |
| 18 | `theory-burp-after-feed.png` | 800×560 | Đặc `#FCFAF2` | Mẹ mặc áo xanh biển dịu bế dựng em bé sơ sinh áp ngực vào người mẹ, cằm bé tựa êm trên vai mẹ có lót sẵn một chiếc khăn xô trắng sạch, một tay mẹ đỡ mông bé, tay kia khum nhẹ vỗ lưng trên. |
| 19 | `theory-never-shake-baby.png` | 800×520 | Đặc `#FCFAF2` | Bố cục so sánh trái – phải bằng khoảng trắng: Bên trái là hai bàn tay giữ hai vai búp bê kèm các đường rung lắc gấp khúc và dấu nhân đỏ `✕` ở dưới; Bên phải là em bé được đặt nằm ngửa an toàn trong cũi trống phẳng kèm dấu tích xanh mint `✓` ở dưới. |
| 20 | `theory-mom-postpartum-care.png` | 800×560 | Đặc `#FCFAF2` | Mẹ sau sinh người Việt khoác áo ấm màu hồng phấn ngồi tựa gối êm nghỉ ngơi bình yên, hai tay nâng cốc nước ấm, trên bàn nhỏ cạnh bên có chiếc nhiệt kế điện tử và một bông hoa nhỏ. |

### Điều kiện hoàn thành
- Kiểm tra bằng script Python (PIL) đảm bảo cả 20 file PNG tồn tại ở cả `assets/images/app/baloom/` và `app/public/images/app/baloom/`, đúng kích thước, không lỗi hỏng ảnh, và đã ghi đủ 20 dòng vào cuối `assets/PROMPTS.md`.
