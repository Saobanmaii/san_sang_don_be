Đọc AGENTS.md trước.

## Việc: review code VR đợt 1 (chỉ đọc, không sửa file)

Project Unity 6000.0.44f1 (URP) ở `vr/`, dùng XR Interaction Toolkit 3.7.0, XR Hands 1.10.0, OpenXR 1.19.0.
Mục tiêu đợt này: bộ khung chạy trên laptop bằng XR Interaction Simulator (chưa có kính). Bối cảnh xem `docs/KE-HOACH-CODE.md` mục 3.

File cần review:
- `vr/Assets/PIno/Scripts/Baby/BabyState.cs`
- `vr/Assets/PIno/Scripts/Baby/BabyController.cs`
- `vr/Assets/PIno/Scripts/Baby/BabyZone.cs`
- `vr/Assets/PIno/Scripts/Actions/ActionBus.cs`
- `vr/Assets/PIno/Scripts/Debugging/DebugInputPanel.cs`
- `vr/Assets/PIno/Scripts/Debugging/EditorOnlyObject.cs`
- `vr/Assets/PIno/Editor/SceneBuilder.cs`
- `vr/Assets/Editor/ProjectSetup.cs`

Tìm:
1. Lỗi chạy thật (null, sai API XRI 3.x / Input System, sự kiện không hủy đăng ký, vật lý: Rigidbody + trigger con + XRGrabInteractable).
2. Chỗ sẽ gây khó khi lên Quest 3 (hand tracking thật, build Android).
3. Thiết kế có cản trở bước sau không: bộ chạy kịch bản đọc JSON, nhận diện thao tác bằng tay (vùng chạm + tư thế tay).

Không cần góp ý về style hay đặt tên. Tối đa 10 vấn đề, theo mẫu trong AGENTS.md mục 4.
