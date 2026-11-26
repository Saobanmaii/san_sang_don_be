Đọc AGENTS.md trước. Giữ đúng phong cách và bảng màu của bộ hình VR đã có (xem `assets/PROMPTS.md` và các hình trong `assets/images/`, nhất là `logo.png`).

## Việc: vẽ bộ hình cho web app (PWA trên điện thoại) — chế độ được ghi file

Bối cảnh: app "Sẵn Sàng Đón Bé" cho bố mẹ sắp/mới có con: học bài, làm quiz, xem kết quả buổi tập VR sơ cứu. Giao diện kem/mint, ấm áp, phẳng, bo tròn.

Bảng màu: mint #7FD1C7, teal #2E6F73, hồng đào #F6A89E, vàng bơ #FFE3A3, kem #FFF8F0, viền mực #3A3A4A. Da người tông nâu ấm trung tính. **Không có chữ, số, watermark, gradient, bóng đổ, 3D.**

Lưu tất cả vào **`assets/images/app/`** (tạo thư mục). Chỉ được ghi vào thư mục đó và thêm dòng mới vào cuối `assets/PROMPTS.md` (không sửa dòng cũ).

| File | Kích thước | Nền | Nội dung |
|---|---|---|---|
| `pwa-icon-512.png` | 512×512 | **đặc** màu mint #7FD1C7 | Logo hiện có (`assets/images/logo.png`) đặt giữa trên nền mint, logo chiếm ~60% (vùng an toàn maskable 80%). Ghép bằng code từ logo.png là được, không cần vẽ lại |
| `pwa-icon-192.png` | 192×192 | đặc mint | Bản thu nhỏ của file trên |
| `hero-home.png` | 1200×800 | trong suốt | Bố và mẹ trẻ (người Việt, trang phục ở nhà) cùng bế một em bé sơ sinh quấn khăn, vẻ tự tin, mỉm cười. Nửa người trên, bố cục ngang |
| `lesson-so-cuu-sac-sua.png` | 800×600 | đặc kem #FFF8F0 | Bàn tay người lớn vỗ lưng em bé nằm sấp dọc cẳng tay, đầu thấp (giống `icon_back_blow.png` nhưng bố cục ngang, có thêm vài chi tiết phòng: bình sữa nhỏ ở góc) |
| `lesson-ngu-an-toan.png` | 800×600 | đặc kem | Em bé nằm ngửa ngủ trong cũi trống (không gối, không thú bông, không chăn dày), túi ngủ mint |
| `lesson-co-giat.png` | 800×600 | đặc kem | Em bé nằm nghiêng an toàn trên nệm, tay người lớn đặt nhẹ bên cạnh, một nhiệt kế nhỏ cạnh đó. Không hoảng loạn, bình tĩnh |
| `lesson-be-be.png` | 800×600 | đặc kem | Người lớn bế em bé sơ sinh, một tay đỡ đầu và cổ, tay kia đỡ mông |
| `vr-connect.png` | 800×600 | trong suốt | Một kính VR (dạng chung chung, không logo hãng) và một điện thoại; trên màn hình điện thoại có 6 ô vuông trống (không có số), một đường cong mint nối kính với điện thoại |
| `empty-skills.png` | 600×600 | trong suốt | Một quyển sổ mở với vài dấu tích mint và một ngôi sao vàng bơ, bên cạnh có gấu bông nhỏ |

Mỗi hình trong suốt: kênh alpha thật, lề trong suốt ~10%, không cắt mất chi tiết ở mép.

Xong khi: đủ 9 file đúng tên, đúng kích thước, đúng loại nền (kiểm tra bằng code: kích thước + có/không alpha), `assets/PROMPTS.md` có thêm 9 dòng theo đúng định dạng cũ (`tên | prompt | mô tả`).
