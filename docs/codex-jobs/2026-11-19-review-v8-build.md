Đọc AGENTS.md trước.

## Việc: review giao diện trong kính (V8), ghi log, script build Quest (chỉ đọc, không sửa file)

Bối cảnh: Unity 6000.0.44f1, URP, XRI 3.7.0, XR Hands 1.10.0, OpenXR 1.19.0, TextMesh Pro (ugui 2.0). Sẽ build APK cho Quest 2, người test cài bằng SideQuest, không có bàn phím hay bảng debug trong kính.

File cần review:
- `vr/Assets/PIno/Scripts/UI/TrainingPanel.cs`: bảng world-space, nghe event của ScenarioRunner, nút Bắt đầu / Làm lại
- `vr/Assets/PIno/Editor/TrainingPanelSetup.cs`: tạo canvas + TrackedDeviceGraphicRaycaster + EventSystem/XRUIInputModule + TMP font asset động (Be Vietnam Pro)
- `vr/Assets/PIno/Scripts/Scenario/SessionLogger.cs`: lưu JSON vào persistentDataPath/sessions
- `vr/Assets/PIno/Editor/QuestBuild.cs`: cấu hình OpenXR Android + Player settings + build APK tăng phiên bản

Tìm:
1. Những gì sẽ hỏng khi chạy trên Quest 2 thật mà Editor không lộ ra: font TMP động trong bản build (source font có được đóng gói không), nút uGUI bấm được bằng poke/ray của tay không, XRUIInputModule, Vulkan/IL2CPP/minSdk, quyền ghi file.
2. QuestBuild: API XR Management/OpenXR dùng đúng chưa (tạo settings Android, AssignLoader, RefreshFeatures, bật feature), thiếu thiết lập gì Meta yêu cầu cho Quest (ví dụ target device, render mode, permissions).
3. TrainingPanel: thứ tự đăng ký event (OnEnable trước khi runner sẵn sàng?), rò rỉ listener nút khi chạy setup lại.

Không góp ý style. Tối đa 8 vấn đề, theo mẫu AGENTS.md mục 4.
