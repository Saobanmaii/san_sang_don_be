Đọc AGENTS.md trước. Tạo bộ **8 tranh minh họa Baloom pastel trẻ thơ** bổ sung cho bản nâng cấp tách 2 hành trình của Web App PWA "Sẵn Sàng Đón Bé" (chế độ được ghi file).

## Phong cách & Bảng màu BẮT BUỘC (giống hệt 14 ảnh đã tạo trong `assets/images/app/baloom/`)
- Phong cách: Flat vector-like storybook nursery illustration (nét mực bo tròn mềm `#423846`, màu phẳng dịu mắt, ấm áp, trẻ thơ — tham khảo `assets/images/app/baloom/baloom-hero-family.png` và `assets/images/app/baloom/step-food-cut-guide.png`).
- Bảng màu CHÍNH: Hồng Baloom `#EB8DB5`, Hồng phấn `#FFBFC5`, Xanh nước biển dịu `#A8D1E7`, Xanh trời mềm `#74B4D8`, Tím pastel `#D4A3C4`, Nền kem ấm `#FCFAF2`, Viền `#423846`, Da người nâu ấm nhẹ.
- **KHÔNG có chữ, số, watermark, logo hãng, gradient 3D nặng.**
- Lưu toàn bộ vào **`assets/images/app/baloom/`** và copy cùng tên sang **`app/public/images/app/baloom/`**, đồng thời nối thêm đúng 8 dòng vào cuối `assets/PROMPTS.md` (không sửa dòng cũ).

## Danh sách 8 tranh cần tạo

| File | Kích thước | Nền | Nội dung |
|---|---|---|---|
| `item-diaper-nb.png` | 512×512 | đặc kem `#FCFAF2` | Minh họa dễ thương 1 bịch tã sơ sinh màu xanh nước biển dịu `#A8D1E7` có hình ngôi sao hồng nhỏ và 1 miếng tã mềm mở nhẹ đặt cạnh (không chữ, không thương hiệu) |
| `item-swaddle-towel.png` | 512×512 | đặc kem `#FCFAF2` | Chồng khăn xô trắng kem gấp gọn buộc nơ hồng pastel `#EB8DB5` cạnh 1 bộ áo sơ sinh nhỏ màu xanh dịu `#A8D1E7` |
| `item-crib-safe.png` | 512×512 | đặc kem `#FCFAF2` | Chiếc cũi gỗ sáng đơn giản có tấm đệm phẳng bọc ga xanh dịu `#A8D1E7`, hoàn toàn trống trải an toàn (không gối, không thú bông, không quây đệm) |
| `item-thermometer.png` | 512×512 | đặc kem `#FCFAF2` | Nhiệt kế điện tử đầu mềm bo tròn màu trắng-hồng pastel `#EB8DB5` đặt cạnh 1 bông mây xanh nhạt `#A8D1E7` (màn hình trống không chữ số) |
| `item-no-buy-pillow.png` | 512×512 | đặc kem `#FCFAF2` | Minh họa trực quan "Đồ không cần mua": 1 chiếc gối lõm hồng nhạt và miếng quây cũi đệm dày ở giữa, có 1 dấu X tròn màu đỏ hồng dịu phía góc dưới để báo tránh dùng cho trẻ sơ sinh (không chữ) |
| `emg-heimlich-toddler.png` | 800×560 | đặc kem `#FCFAF2` | Minh họa sơ cứu hóc dị vật cho **trẻ 1–3 tuổi (toddler đứng)**: người lớn áo hồng `#EB8DB5` quỳ phía sau trẻ nhỏ áo xanh `#A8D1E7` đang đứng hơi cúi người về trước, vòng hai tay ôm ngang bụng ngay trên rốn (thủ thuật Heimlich / ép bụng trẻ 1–3 tuổi), mũi tên hồng nhỏ hướng vào trong và lên trên. Tuyệt đối KHÔNG vẽ nằm trên cẳng tay như trẻ sơ sinh |
| `emg-burn-cool.png` | 800×560 | đặc kem `#FCFAF2` | Minh họa sơ cứu bỏng nhẹ: vòi nước màu bạc nhạt xả dòng nước mát xanh dịu `#A8D1E7` chảy nhẹ lên bàn tay/cẳng tay nhỏ của em bé, tay người lớn áo hồng `#EB8DB5` đỡ nhẹ cổ tay bé thật bình tĩnh |
| `emg-nosebleed.png` | 800×560 | đặc kem `#FCFAF2` | Minh họa xử trí chảy máu cam: bé nhỏ áo xanh `#A8D1E7` ngồi ngay ngắn đầu hơi cúi về phía trước (KHÔNG ngửa cổ), tay người lớn áo hồng `#EB8DB5` cầm khăn giấy mềm bóp nhẹ hai cánh mũi bé |

Xong khi: đủ 8 file đúng tên trong `assets/images/app/baloom/` và `app/public/images/app/baloom/`, kích thước đúng, `assets/PROMPTS.md` nối thêm 8 dòng mới.
