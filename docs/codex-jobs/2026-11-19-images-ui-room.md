Đọc AGENTS.md trước.

## Việc: tạo bộ hình ảnh cho app VR "Sẵn Sàng Đón Bé" (chế độ được ghi file)

App VR dạy bố mẹ sơ cứu cho em bé (sặc sữa). Người dùng đứng trong một **phòng em bé ảo**, có bảng hướng dẫn nổi. Giao diện hiện tại xấu, cần bộ hình đồng bộ để Claude ghép vào Unity.

### Phong cách chung (bắt buộc giữ đồng bộ cho mọi hình)
- Minh họa phẳng (flat illustration), mềm mại, ấm áp, thân thiện với gia đình, KHÔNG đáng sợ.
- Bảng màu: xanh mint `#7FD1C7`, xanh đậm `#2E6F73`, hồng đào `#F6A89E`, vàng kem `#FFE3A3`, trắng ngà `#FFF8F0`, chữ/đường nét `#3A3A4A`.
- **KHÔNG có chữ** trong bất kỳ hình nào (chữ sẽ do app thêm).
- Bàn tay người lớn: màu da trung tính, nét đơn giản. Em bé: mặc tã/bodysuit, dễ thương.

### Danh sách hình (lưu đúng tên, đúng thư mục `assets/images/`)

**A. Icon thao tác** — PNG nền trong suốt, 512×512, nhân vật/đồ vật nằm giữa, chừa lề ~10%:
1. `icon_turn_prone.png` — em bé nằm úp dọc trên cẳng tay người lớn, đầu bé thấp hơn ngực, tay người lớn đỡ cằm bé.
2. `icon_back_blow.png` — gót bàn tay người lớn vỗ vào lưng em bé (giữa hai bả vai), bé đang nằm úp trên cẳng tay; có vài vạch chuyển động nhỏ.
3. `icon_turn_supine.png` — em bé được lật ngửa nằm trên cẳng tay/đùi, đầu thấp.
4. `icon_chest_press.png` — hai ngón tay (trỏ + giữa) ấn vào giữa ngực em bé đang nằm ngửa, có mũi tên nhỏ chỉ xuống.
5. `icon_warning.png` — tam giác cảnh báo bo tròn, màu hồng đào, dấu chấm than.
6. `icon_success.png` — vòng tròn mint với dấu tích.
7. `icon_timer.png` — đồng hồ bấm giờ tròn, đơn giản.

**B. Cách dùng tay trong kính** — PNG nền trong suốt, 512×512, chỉ vẽ bàn tay (góc nhìn từ người dùng):
8. `hand_poke_button.png` — ngón trỏ duỗi chạm vào một nút tròn phía trước.
9. `hand_grab.png` — bàn tay khép lại nắm (động tác cầm/bế).
10. `hand_open_palm.png` — bàn tay xòe, lòng bàn tay hướng xuống, có vạch chuyển động xuống (vỗ).
11. `hand_two_fingers.png` — trỏ + giữa duỗi, các ngón khác gập, có mũi tên xuống (ấn).

**C. Phòng em bé** — 1024×1024:
12. `tex_floor_wood.png` — sàn gỗ sồi sáng, nhìn từ trên xuống, **lặp liền mạch (seamless tileable)**, không bóng đổ.
13. `tex_wall_pastel.png` — giấy dán tường màu kem/mint rất nhạt, hoa văn nhỏ thưa (sao, mây), **seamless tileable**, độ tương phản thấp.
14. `art_wall_1.png` — tranh treo tường cho phòng em bé: gấu bông và mặt trăng (nền đặc, không trong suốt, tỉ lệ vuông).
15. `art_wall_2.png` — tranh treo tường: khinh khí cầu và mây (cùng phong cách).
16. `rug_round.png` — thảm tròn nhìn từ trên xuống, họa tiết đơn giản, nền trong suốt.

**D. Logo**
17. `logo.png` — 512×512 nền trong suốt: biểu tượng đơn giản gồm vòng tay người lớn ôm em bé hình trái tim, màu mint + hồng đào, không chữ.

### Yêu cầu khác
- Nếu công cụ tạo ảnh không xuất được nền trong suốt cho mục A/B/D/16: dùng nền trắng tinh `#FFFFFF` và ghi rõ trong báo cáo (Claude sẽ tự tách nền).
- Ghi vào `assets/PROMPTS.md` (tạo nếu chưa có) mỗi dòng: tên file | prompt đã dùng | dùng cho việc gì.
- **Chỉ được tạo/sửa trong `assets/images/` và `assets/PROMPTS.md`.** Không đụng thư mục khác.
- Xong khi: đủ 17 file đúng tên. Hình nào không tạo được thì ghi rõ lý do trong báo cáo.
