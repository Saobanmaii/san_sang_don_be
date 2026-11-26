Đọc AGENTS.md trước.

## Việc: review phần lắp mô hình em bé (chỉ đọc, không sửa file)

Bối cảnh: project Unity `vr/` (6000.0.44f1, URP, XRI 3.7.0, glTFast 6.21.0). Mô hình em bé `vr/Assets/PIno/Models/Baby/source/baby.glb` (rig MakeHuman, đơn vị decimet) được tool editor lắp vào đối tượng `Baby` trong scene `vr/Assets/PIno/Scenes/MainRoom.unity`.

File cần review:
- `vr/Assets/PIno/Editor/BabyModelInstaller.cs`: dò hướng đầu/mặt từ xương, chỉnh cỡ, đặt nằm ngửa, hạ tay, đặt collider, vùng chạm, tã
- `vr/Assets/PIno/Scripts/Baby/BabyController.cs`: đổi màu da theo trạng thái bằng MaterialPropertyBlock (hỗ trợ `_BaseColor` và `baseColorFactor` của glTFast)
- `vr/Assets/PIno/Editor/PreviewCapture.cs`: chụp ảnh xem trước, đổi trạng thái khi Play

Tìm:
1. Lỗi chạy thật: MaterialPropertyBlock theo submesh index với shader glTFast, SRP Batcher có bỏ qua property block không, BakeMesh/scale, Undo.
2. Chạy lại tool nhiều lần có để lại rác hoặc lệch dần không (vùng chạm, collider, tã, vật liệu).
3. Vùng chạm đặt theo vị trí xương lúc dựng nhưng là con của root (không bám xương). Có vấn đề gì khi bé được bế, xoay hoặc khi sau này có animation không.

Không góp ý style. Tối đa 8 vấn đề, theo mẫu AGENTS.md mục 4.
