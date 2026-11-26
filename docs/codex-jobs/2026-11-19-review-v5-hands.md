Đọc AGENTS.md trước.

## Việc: review V5 nhận diện thao tác bằng tay (chỉ đọc, không sửa file)

Bối cảnh: project Unity `vr/` (6000.0.44f1, XRI 3.7.0, XR Hands 1.10.0). Em bé nằm ngửa, mặt/ngực hướng +Y của root `Baby`; các vùng chạm (`BabyZone`, BoxCollider trigger) gắn vào xương. Thao tác được gửi vào `ActionBus`, `ScenarioRunner` chấm theo file `vr/Assets/PIno/Scenarios/choking_demo.json`.

File cần review:
- `vr/Assets/PIno/Scripts/Hands/HandTracker.cs`: đọc XRHandSubsystem, đổi tọa độ qua `XROrigin.CameraFloorOffsetObject`, phân loại dáng tay (độ thẳng ngón), vận tốc
- `vr/Assets/PIno/Scripts/Hands/BabyActionRecognizer.cs`: vỗ = chạm nhanh, ấn = lún ≥ 1 cm rồi nhả, úp/lật theo hướng `transform.up` của bé
- `vr/Assets/PIno/Scripts/Debugging/ScenarioAutoPilot.cs`: giả tay để kiểm thử

Tìm:
1. Sai về XR Hands: không gian tọa độ của joint pose (có đúng là tương đối với CameraFloorOffsetObject không), cách lấy subsystem, khi tay mất tracking.
2. Trường hợp nhận nhầm hoặc bỏ sót trên tay thật Quest 3: rung tay, tay đang bế bé (vùng chạm do tay bế), hai tay cùng chạm, vỗ nhẹ, ấn khi bé đang được bế trên cẳng tay (trục lên của bé không còn hướng lên).
3. Úp/lật bé: dùng `transform.up` của root có đúng với cách mô hình được lắp không; dao động quanh ngưỡng.
4. Hiệu năng: vòng lặp mỗi frame (ClosestPoint × vùng × điểm tay, cấp phát mảng).

Không góp ý style. Tối đa 8 vấn đề, theo mẫu AGENTS.md mục 4.
