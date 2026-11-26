Đọc AGENTS.md trước. Tạo bộ tranh minh họa đồng nhất phong cách **Baloom pastel trẻ thơ** cho Web App PWA "Sẵn Sàng Đón Bé" (chế độ được ghi file).

## Phong cách & Bảng màu BẮT BUỘC
- Phong cách: Flat vector-like storybook nursery illustration (giống nét vẽ tay bo tròn ấm áp của `assets/images/app/hero-home.png` và `assets/images/app/lesson-co-giat.png`, NHƯNG đổi sang bảng màu Baloom Hồng + Xanh nước biển dịu!).
- Bảng màu CHÍNH: Hồng Baloom `#EB8DB5`, Hồng phấn `#FFBFC5`, Xanh nước biển dịu `#A8D1E7`, Xanh trời mềm `#74B4D8`, Tím pastel `#D4A3C4`, Nền kem ấm `#FCFAF2`, Viền mực mảnh bo tròn `#423846`, Da người nâu ấm nhẹ dịu dàng.
- **KHÔNG có chữ, số, watermark, logo, gradient 3D nặng hay khung viền đen thô.**
- Lưu toàn bộ vào **`assets/images/app/baloom/`** (tạo thư mục) và copy cùng tên sang **`app/public/images/app/baloom/`**, đồng thời thêm dòng log mới vào cuối `assets/PROMPTS.md` (không sửa dòng cũ).

## Danh sách 14 tranh cần tạo (đủ 14 file, kiểm tra kích thước bằng code sau khi tạo)

| File | Kích thước | Nền | Nội dung |
|---|---|---|---|
| `baloom-hero-family.png` | 800×560 | trong suốt (alpha thật) | Bố và mẹ trẻ người Việt mặc đồ pastel (hồng phấn & xanh nước biển dịu) cười ấm áp cùng ôm em bé sơ sinh quấn khăn hồng nhạt, 2 ngôi sao pastel nhỏ bay quanh. Nửa người trên, lề trong suốt 10% |
| `baloom-pregnant-mom.png` | 800×560 | trong suốt (alpha thật) | Mẹ bầu trẻ người Việt mặc váy hồng pastel, tay đặt dịu dàng lên bụng bầu, cạnh có mây xanh nước biển dịu và 1 ngôi sao nhỏ. Dịu dàng, tươi sáng |
| `baloom-baby-check.png` | 640×640 | trong suốt (alpha thật) | Một em bé sơ sinh mũm mĩm mặc bodysuit xanh nước biển dịu `#A8D1E7`, nằm ngửa mỉm cười dễ thương chính giữa khung (để gắn 4 nút bong bóng kiểm tra quanh bé). Lề rộng 15% |
| `baloom-sleeping-baby.png` | 800×520 | trong suốt (alpha thật) | Em bé ngủ ngon bình yên trên đám mây kem mềm, chăn pastel hồng-xanh, xung quanh có trăng khuyết nhỏ và 3 ngôi sao dịu (dùng cho bộ phát tiếng ru ngủ) |
| `step-choking-1-prone.png` | 800×560 | đặc kem `#FCFAF2` | Sơ cứu sặc sữa Bước 1: Em bé mặc áo xanh `#A8D1E7` nằm sấp dọc cẳng tay người lớn (tay áo hồng `#EB8DB5`), **đầu bé dốc thấp rõ ~25° so với ngực**, các ngón tay đỡ xương hàm không che miệng mũi |
| `step-choking-2-backblow.png` | 800×560 | đặc kem `#FCFAF2` | Sơ cứu sặc sữa Bước 2: Giữ nguyên tư thế bé nằm sấp đầu thấp 25° trên cẳng tay, gót bàn tay còn lại vỗ dứt khoát vào điểm giữa hai bả vai, có 2 vệt chuyển động màu hồng `#EB8DB5` phía trên |
| `step-choking-3-supine.png` | 800×560 | đặc kem `#FCFAF2` | Sơ cứu sặc sữa Bước 3: Kẹp giữ bé chắc bằng 2 cẳng tay rồi lật ngửa dọc cẳng tay, **đầu bé vẫn thấp hơn ngực 25°**, bàn tay đỡ chắc gáy và đầu bé |
| `step-choking-4-chest.png` | 800×560 | đặc kem `#FCFAF2` | Sơ cứu sặc sữa Bước 4: Bé nằm ngửa đầu thấp 25° trên cẳng tay, **đúng 2 ngón tay (trỏ và giữa)** đặt giữa xương ức dưới đường nối 2 núm vú, có mũi tên hồng nhỏ hướng xuống |
| `step-seizure-recovery.png` | 800×560 | đặc kem `#FCFAF2` | Sốt cao co giật: Em bé mặc áo hồng nhạt nằm nghiêng an toàn trên tấm nệm phẳng màu xanh `#A8D1E7`, chân trên hơi co giữ thăng bằng, miệng thoáng hoàn toàn, tay người lớn đặt bình tĩnh cạnh nệm (không đè giữ bé, không nhét gì vào miệng) |
| `step-food-cut-guide.png` | 800×520 | đặc kem `#FCFAF2` | Minh họa so sánh an toàn đồ ăn chống hóc (không chữ): Bên trái là 1 quả nho nguyên tròn & lát xúc xích tròn có dấu X đỏ nhạt bên dưới; bên phải là quả nho chẻ tư dọc & xúc xích thái sợi dọc nhỏ có dấu tích xanh bên dưới |
| `sym-spitup.png` | 320×320 | đặc kem `#FCFAF2` | Biểu tượng tranh trẻ thơ: Bình sữa nghiêng nhẹ với 2 giọt sữa nhỏ trên nền pastel xanh-hồng |
| `sym-fever.png` | 320×320 | đặc kem `#FCFAF2` | Biểu tượng tranh trẻ thơ: Nhiệt kế tròn bo dễ thương vạch hồng ấm kèm đám mây nhỏ |
| `sym-wheeze.png` | 320×320 | đặc kem `#FCFAF2` | Biểu tượng tranh trẻ thơ: Đám mây gió thổi làn hơi nhẹ màu xanh nước biển dịu `#A8D1E7` |
| `sym-rash.png` | 320×320 | đặc kem `#FCFAF2` | Biểu tượng tranh trẻ thơ: Má em bé mũm mĩm có vài chấm hồng phấn nhỏ và bông hoa cúc dịu |

Xong khi: đủ 14 file đúng tên trong `assets/images/app/baloom/` và `app/public/images/app/baloom/`, kích thước chuẩn, `assets/PROMPTS.md` đã ghi thêm 14 dòng.
