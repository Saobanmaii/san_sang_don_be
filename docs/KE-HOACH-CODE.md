# Kế hoạch code: bộ khung "Sẵn Sàng Đón Bé"

> Mục tiêu: dựng **bộ khung VR + app chạy được ngay** trong lúc hai bạn kia chốt kinh doanh và chức năng.
> Khung được làm sao cho **nội dung (tình huống, luồng, bài học) chỉ là dữ liệu**. Khi có kịch bản thì chỉ cần nạp file vào, không phải viết lại code.
> Hiện chưa có kính: chạy trên laptop bằng **tay ảo giả lập**. Khi có Quest 3 thì build ra kính, dùng tay thật.

---

## 1. Chọn công nghệ

| Phần | Chọn | Lý do |
|---|---|---|
| Engine VR | **Unity 6 LTS** | Sở trường của Kiệt |
| XR | **OpenXR + XR Interaction Toolkit 3.x + XR Hands** | Chuẩn chung. Sau này lên Quest 3 không phải đổi code |
| Tay ảo trên laptop | **XR Interaction Simulator** (đi kèm XRI 3.x, có chế độ giả lập tay) | Điều khiển tay ảo bằng chuột và bàn phím, có sẵn các tư thế tay (nắm, chụm, chỉ, xòe) |
| Lên kính sau | **Unity OpenXR: Meta** + AR Foundation | Bật hand tracking thật và chế độ nhìn xuyên (passthrough) để làm phần búp bê thật |
| App | **Web app React (Vite) dạng PWA** | Mở trên điện thoại như app, không cần lên store, demo nhanh. Sau này nhận diện tay bằng camera dùng MediaPipe chạy ngay trên trình duyệt |
| Backend | **Spring Boot 3 + MySQL** | Sở trường của Kiệt |
| Giao tiếp VR → app | REST API (Unity gửi báo cáo lên backend) | Đơn giản, dễ debug |

**Mẹo chạy không cần kính:** mọi thao tác chấm điểm đều đi qua một lớp trung gian `IActionSource` với 2 cách cài:
- `HandActionSource`: đọc tay thật hoặc tay giả lập, kiểm tra tư thế tay và vùng chạm trên người bé.
- `DebugActionSource`: bấm phím để giả thao tác (ví dụ phím `B` là vỗ lưng, `C` là ấn ngực).

Nhờ vậy có thể test **toàn bộ luồng tình huống trên laptop** kể cả khi tay giả lập khó làm động tác tinh.

---

## 2. Cấu trúc thư mục

```
P-ino/
├── vr/            ← Unity project
├── backend/       ← Spring Boot
├── web/           ← React PWA
├── docs/          ← kế hoạch, phân công, spec tình huống
└── assets/        ← ảnh (Codex tạo), mô hình 3D, âm thanh
```

---

## 3. VR: các khối của bộ khung

Những khối này **không phụ thuộc nội dung**: tình huống nào cũng dùng chung.

| # | Khối | Làm gì |
|---|---|---|
| V1 | **Thiết lập XR** | XR Origin, tay (XR Hands), giả lập tay trên laptop, di chuyển (dịch chuyển tức thời + xoay theo nấc) |
| V2 | **Căn phòng mẫu** | 1 phòng ngủ có cũi, giường, ghế cho bú. Đủ để thử, đổi cảnh sau |
| V3 | **Em bé (`BabyController`)** | Mô hình 3D có xương, bế lên được. **Bộ trạng thái:** Bình thường / Khóc / Sặc / Tím tái / Co giật / Hồi phục. Mỗi trạng thái đi kèm hoạt ảnh, âm thanh và màu da (tím môi, vàng da) |
| V4 | **Vùng trên người bé** | Các vùng va chạm: đầu, cổ, lưng, ngực, miệng. Dùng để biết tay chạm vào đâu |
| V5 | **Nhận diện thao tác** | Mỗi thao tác là một bộ nhận diện riêng: *chạm vùng X với tư thế tay Y*, *đếm số lần vỗ*, *đỡ cổ khi bế*, *xoay bé úp hoặc ngửa*, *bỏ đồ vật khỏi cũi*. Kèm phím debug |
| V6 | **Bộ chạy tình huống (`ScenarioRunner`)** | Đọc file JSON kịch bản rồi chạy: kích hoạt sự cố → chờ thao tác → kiểm tra đúng thứ tự và đúng giờ → đổi trạng thái bé theo cách làm. Có đếm giờ, mức dễ/khó và mẹo sai (giọng ông bà) |
| V7 | **Chấm điểm + báo cáo** | Ghi từng bước: đúng/sai, thời gian phản ứng (giây), lỗi mắc phải. Cuối buổi hiện bảng kết quả trong kính |
| V8 | **Giao diện trong kính** | Bảng hướng dẫn, đồng hồ, cảnh báo đỏ khi làm sai, màn hình kết quả, mã kết nối với app |
| V9 | **Âm thanh** | Tiếng khóc to dần theo thời gian, tiếng chuông, giọng nhắc |
| V10 | **Gửi kết quả** | Gửi báo cáo lên backend, hiện mã 6 số + QR để app lấy về |

### File kịch bản (ví dụ khung, nội dung thật do người chốt chức năng điền)

```json
{
  "id": "choking_01",
  "name": "Bé sặc sữa",
  "room": "bedroom",
  "difficulty": "easy",
  "trigger": { "afterSeconds": 20, "babyState": "Choking" },
  "timeLimitSeconds": 60,
  "steps": [
    { "id": "turn_prone", "action": "TurnBabyProneOnForearm", "headDown": true },
    { "id": "back_blows", "action": "HitZone", "zone": "Back", "handPose": "OpenPalm", "count": 5 },
    { "id": "turn_supine", "action": "TurnBabySupine" },
    { "id": "chest_thrusts", "action": "PressZone", "zone": "Chest", "handPose": "TwoFingers", "count": 5 }
  ],
  "wrongAdvice": [ { "atSecond": 10, "audio": "ba_cho_uong_nuoc", "wrongAction": "GiveWater" } ],
  "onSuccess": "Recovered",
  "onFail": "Cyanotic",
  "reviewLessons": ["so-cuu-sac-sua"]
}
```

> Kịch bản tách khỏi code. Đây cũng là câu trả lời cho câu giám khảo "Ai cập nhật khi hướng dẫn y khoa thay đổi?".

---

## 4. Backend (Spring Boot)

**Bảng dữ liệu:** `users`, `lessons`, `quizzes`, `quiz_attempts`, `vr_sessions`, `vr_step_results`, `assignments` (bài ôn được giao).

| API | Làm gì |
|---|---|
| `POST /api/auth/register`, `/login` | Đăng ký, đăng nhập (JWT) |
| `GET /api/lessons`, `/api/lessons/{id}` | Danh sách và chi tiết bài học |
| `GET /api/lessons/{id}/quiz`, `POST /api/quiz-attempts` | Làm quiz |
| `POST /api/vr/sessions` | Unity gửi báo cáo buổi tập lên, nhận lại mã 6 số |
| `POST /api/vr/sessions/claim` | App nhập mã → gắn buổi tập vào tài khoản |
| `GET /api/me/sessions`, `/api/me/skills`, `/api/me/assignments` | Lịch sử buổi tập, hồ sơ kỹ năng, bài ôn |

**Giao bài ôn (bản đầu):** dùng luật đơn giản *sai bước X → giao bài học gắn với X* (lấy từ `reviewLessons` trong kịch bản). Sau này mới thay bằng AI.

---

## 5. Web app (PWA)

| Màn hình | Ghi chú |
|---|---|
| Đăng nhập / đăng ký | |
| Trang chủ | Tuần thai hoặc tuổi bé, bài nên học, bài ôn được giao |
| Danh sách bài học + chi tiết | Nội dung lấy từ backend (sau này thay bằng bài thật) |
| Quiz | |
| Kết nối VR | Nhập mã 6 số hoặc quét QR |
| Báo cáo buổi VR | Đúng/sai từng bước, số giây phản ứng, lỗi |
| Hồ sơ kỹ năng | Đã tập gì, còn sai gì. Sau này gộp bố và mẹ |

---

## 6. Lịch 7 ngày (khớp hạn MVP khoảng 1 tuần)

| Ngày | VR | Backend + App |
|---|---|---|
| **1** | Tạo project, cài XR, chạy được tay giả lập trên laptop | Khung Spring Boot + MySQL, khung React PWA |
| **2** | V2 căn phòng, V3 em bé + bế lên được, bộ trạng thái | API đăng nhập, bài học |
| **3** | V4 vùng, V5 nhận diện thao tác + phím debug | Màn hình đăng nhập, bài học, quiz |
| **4** | V6 bộ chạy tình huống + V9 âm thanh, chạy thử 1 kịch bản mẫu | API buổi tập VR + mã kết nối |
| **5** | V7 chấm điểm, V8 giao diện, V10 gửi kết quả | Màn hình kết nối VR, báo cáo, hồ sơ kỹ năng, bài ôn |
| **6** | **Nạp kịch bản thật** từ người chốt chức năng (ít nhất tình huống sặc sữa) | Nạp bài học thật, sửa lỗi |
| **7** | Chạy trọn vòng: VR → báo cáo → app giao bài ôn. **Quay video demo** | Dự phòng |

> Lưu ý: file tổng quan ghi còn khoảng **1 tuần cho MVP**, nhưng tài liệu ý tưởng lại ghi lộ trình **12 tuần**. Lịch trên theo mốc 1 tuần. Nếu hạn thật dài hơn thì giãn lịch ra, thứ tự giữ nguyên.

---

## 7. Để giai đoạn sau (khi đã chốt nội dung hoặc có kính)

- Nạp đủ 3 tình huống demo (sặc sữa, lật sấp, co giật), thêm luồng "Một ngày làm bố mẹ" với sự cố ngẫu nhiên.
- **Lên Quest 3:** bật tay thật và nhìn xuyên. Đặt bé ảo trùng lên búp bê thật (bản đầu: người dùng chụm tay để đặt vị trí, chưa cần tự nhận ra búp bê).
- Mô hình AI chấm thao tác, huấn luyện trên dữ liệu nhóm tự quay.
- App: chấm tư thế bế bằng camera điện thoại (MediaPipe).
- Hỏi đáp bằng giọng nói tiếng Việt trong kính, chỉ trả lời từ tài liệu đã duyệt.

---

## 8. Chia việc giữa Claude và Codex

| Claude (~75%) | Codex (~25%) |
|---|---|
| Toàn bộ VR (V1–V10), backend, web app | Ảnh: icon và minh họa cho app, poster và tranh treo tường trong phòng VR, ảnh nền |
| Ghép kịch bản JSON từ spec của người chốt chức năng | Viết test cho backend |
| Cập nhật `docs/TASKS.md` | Review code trước khi merge |
