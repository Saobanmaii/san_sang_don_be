Đọc AGENTS.md trước. Chế độ **chỉ đọc**: không sửa file nào.

## Việc: review khối "bế bé bằng cẳng tay + animation vật lý + phản hồi khi vỗ" (VR Unity, bản v0.1.2)

Bối cảnh: app VR tập sơ cứu bé sặc trên Quest 2 (hand tracking, không tay cầm). Phản hồi của người test bản trước:
- Cầm nắm khó
- Bé lăn đi nhiều
- Vỗ không nhạy, không biết đã vỗ trúng chưa
- Bé thẳng đơ

Claude đã làm các thay đổi sau:

- `vr/Assets/PIno/Scripts/Baby/BabyCarrier.cs` (mới): máy trạng thái Resting / OnArm / Sandwich / Held / Falling / Dropped.
  - Luồn cẳng tay dưới bé là bế được.
  - Kẹp hai cẳng tay để lật.
  - Nghiêng tay dốc thì bé trượt.
  - Rơi xa hoặc rơi xuống sàn thì phát `drop_baby`.
  - Bé không lăn (kinematic + FreezeRotation).
- `vr/Assets/PIno/Scripts/Baby/BabyAnimator.cs` (mới): animation bằng xương kiểu lò xo-giảm chấn, có trọng lực thõng, quán tính, tư thế theo trạng thái, `Impulse()` khi bị vỗ.
- `vr/Assets/PIno/Scripts/Hands/BabyActionRecognizer.cs` (viết lại phần vỗ/ấn):
  - Dò 9 điểm trên tay.
  - Sweep giữa 2 khung hình.
  - Lấy tốc độ đỉnh.
  - Độ sâu ấn và việc nhả tay đo theo điểm neo gắn thân bé (không theo xương).
  - Bỏ qua tay đang đỡ hoặc đang áp tay để kẹp.
- `vr/Assets/PIno/Scripts/Hands/HandTracker.cs`: thêm `wristRotation`, các đầu ngón và `ComputeDerived()` (pháp tuyến lòng tay, khuỷu ước lượng, 9 điểm).
- `vr/Assets/PIno/Scripts/Hands/HandContactClamp.cs` (mới): dời hình bàn tay của Hand Visualizer ra mặt da bé.
- `vr/Assets/PIno/Scripts/Feedback/HitFeedback.cs` (mới): vòng sáng, tiếng "bộp" tạo bằng code, số đếm "2/5", gọi `Impulse`.
- `vr/Assets/PIno/Scripts/Scenario/ScenarioRunner.cs`: thêm lỗi chung `drop_baby`.
- `vr/Assets/PIno/Scripts/Debugging/ScenarioAutoPilot.cs`: tay giả lập 2 tay để tự kiểm tra (chỉ chạy trong Editor).
- `vr/Assets/PIno/Editor/BabyPhysicsSetup.cs` (mới).

Đã kiểm tra bằng tay giả lập: trọn bài đạt, 0 lỗi, vỗ 5/5, ấn 5/5. Bài thử làm rơi ghi đúng lỗi `drop_baby`.

### Cần review
1. **Lỗi logic hoặc crash** trên Quest (Android, IL2CPP): null, chia 0, NaN quaternion, mất tracking giữa chừng, đổi tay đỡ.
2. **Tình huống người thật dễ làm sai mà code xử lý tệ**:
   - Kẹp nhầm khi đang vỗ.
   - Tay đỡ bị tính là vỗ/ấn.
   - Bé dính vào tay khi không muốn.
   - Bé bị giật/nhảy vị trí.
   - Bé rơi oan khi hand tracking chập chờn.
3. **Quy ước trục XR Hands**: có đúng là `wristRotation * Vector3.up` là mu bàn tay và `forward` hướng về đầu ngón không? Nếu sai thì phần nào hỏng?
4. **BabyAnimator**: có nguy cơ khớp xoắn/lật bất thường, rung không tắt, hay nổ số khi khung hình giật (dt lớn) không?
5. **Hiệu năng trên Quest 2**: chỗ nào cấp phát mỗi khung hình (GC) hoặc tốn nhiều (ví dụ `GetComponentsInChildren`, `Physics.RaycastNonAlloc`)?
6. **`HitFeedback`**: material/shader `Universal Render Pipeline/Particles/Unlit` tạo trong Editor có bị strip khi build không? TextMeshPro tạo lúc chạy có vấn đề gì không?

Trả lời theo định dạng trong AGENTS.md. Mỗi vấn đề ghi rõ: file:dòng, mức (cao / vừa / thấp), cách sửa đề xuất. Không cần khen.
