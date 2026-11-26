# Hợp đồng API: "Sẵn Sàng Đón Bé" (P-Ino 2027)

Base URL (dev): `http://localhost:8080/api`  
Content-Type: `application/json; charset=utf-8`

> **Nguyên tắc đăng nhập (đã chốt với người dùng):**  
> Tất cả chức năng cứu trợ & tra cứu (**Bé khóc mãi, Hỏi đáp nửa đêm, Có bình thường không, Lộ trình Mang bầu → 3 tuổi, Thư viện 3D, Cẩm nang cấp cứu, Xem nhanh mã VR 6 số**) dùng được **ngay lập tức không cần đăng nhập**.  
> Tài khoản JWT (`Authorization: Bearer <token>`) chỉ dùng khi bố mẹ muốn **lưu cố định Sổ tay 3D / lịch sử buổi tập VR và hồ sơ của bé** giữa nhiều thiết bị.

---

## 1. Tài khoản & Hồ sơ Giai đoạn (Mang bầu ↔ Đã sinh 0–3 tuổi)

### `POST /api/auth/register`
- **Auth:** Public
- **Request:**
```json
{
  "email": "me.may@example.com",
  "password": "password123",
  "fullName": "Mẹ Bé Mây",
  "role": "MOTHER"
}
```
- **Response (`201`):**
```json
{
  "token": "<jwt>",
  "user": {
    "id": 1,
    "email": "me.may@example.com",
    "fullName": "Mẹ Bé Mây",
    "role": "MOTHER",
    "stage": "POSTPARTUM",
    "babyGender": "MIX",
    "babyName": "Bé Mây",
    "pregnancyWeek": 34,
    "babyBirthDate": "2026-10-12",
    "vitaminDEnabled": true,
    "vitaminDTime": "08:00",
    "vitaminDTakenDate": null
  }
}
```

### `POST /api/auth/login`
- **Auth:** Public
- **Request:** `{ "email": "...", "password": "..." }`
- **Response (`200`):** Giống `/register`.

### `GET /api/auth/me`
- **Auth:** Bearer JWT
- **Response (`200`):** Object `user`.

### `PUT /api/me/profile`
- **Auth:** Bearer JWT
- **Mục đích:** Chuyển chế độ `PREGNANCY` ↔ `POSTPARTUM` (nhập ngày sinh để đổi giao diện), đổi giới tính theme `GIRL` / `BOY` / `MIX`, cập nhật tên bé, tuần thai, giờ nhắc Vitamin D.
- **Request:**
```json
{
  "stage": "POSTPARTUM",
  "babyGender": "BOY",
  "babyName": "Bé Mây",
  "pregnancyWeek": 34,
  "babyBirthDate": "2026-10-12",
  "vitaminDEnabled": true,
  "vitaminDTime": "08:30",
  "vitaminDTakenDate": "2026-11-23"
}
```
- **Response (`200`):** Object `user` đã cập nhật.

---

## 2. Chức năng 1 — "Bé khóc mãi, phải làm sao?" (Ưu tiên số 1)

### `GET /api/crying-guide?ageWeeks=6`
- **Auth:** Public
- **Response (`200`):** Trả về hướng dẫn theo tuần tuổi gồm `quickChecks[]`, `soothingSteps[]` (kèm `pose3dId`, `rhythmBpm`), `redFlags[]`, `parentSelfCareTip`, `source`.

---

## 3. Chức năng 2 — Hỏi đáp nửa đêm (Có nguồn chuẩn + Lọc cờ đỏ)

### `GET /api/qa/suggestions?stage=POSTPARTUM&ageWeeks=6`
- **Auth:** Public
- **Response (`200`):** Danh sách câu hỏi gợi ý theo giai đoạn (`[{ "id", "question", "category" }]`).

### `POST /api/qa/ask`
- **Auth:** Public
- **Request:** `{ "question": "...", "stage": "POSTPARTUM", "ageWeeks": 8 }`
- **Response (`200`):** Trả về `{ "isEmergency", "emergencyBanner", "title", "answer", "steps", "whenToSeeDoctor", "sources", "relatedPose3dId" }`.

---

## 4. Chức năng 3 — "Bé thế này có bình thường không?"

### `GET /api/normality-check?ageWeeks=6`
- **Auth:** Public
- **Response (`200`):** 5 nhóm (`feeding`, `sleep`, `diaper`, `motor_crying`, `skin_temp`), mỗi mục gồm `normalSigns[]`, `warningSigns[]`, `source`.

---

## 5. Chức năng 4 — Lộ trình Mang bầu → 3 tuổi & Tình huống bỏ túi 5 giây

### `GET /api/milestones?stage=POSTPARTUM&ageWeeks=6`
- **Auth:** Public
- **Response (`200`):** Danh sách các giai đoạn từ mang thai (3 tam cá nguyệt) đến sau sinh 0–36 tháng, kèm `upcomingChanges[]`, `routineAdjustments[]`, `chokingHazards[]`, `recommendedVrScenario`, `pocketTip`, `source`.

---

## 6. Chức năng 5 & 6 — Mô hình 3D Toàn cảnh & Kết nối Kính VR (Sổ tay 3D dặn riêng)

### `GET /api/poses-3d`
- **Auth:** Public
- **Response (`200`):** Danh sách tư thế 3D (`cradle_hold`, `burp_spitup`, `choking_back_blow`, `choking_chest_thrust`, `safe_sleep_crib`, `fever_recovery`), kèm góc nghiêng 3D (`tiltDeg`, `supine`), vùng sáng điểm chạm (`hotspotZone`), khẩu quyết (`mantra`), nhịp đếm (`rhythmCount`, `rhythmBpm`), các bước thao tác.

### `POST /api/vr/sessions` (Unity V10 gọi lên)
- **Auth:** Header `X-Device-Key: <pino.vr.device-key>`
- **Request:** Khớp 100% với `SessionResult.cs` của Unity (`vr/Assets/PIno/Scripts/Scenario/SessionResult.cs`):
```json
{
  "scenarioId": "choking_01",
  "scenarioName": "Sơ cứu bé sặc sữa",
  "difficulty": "easy",
  "startedAtUtc": "2026-11-23T10:15:00Z",
  "success": true,
  "aborted": false,
  "reactionSeconds": 3.4,
  "totalSeconds": 28.5,
  "steps": [
    { "id": "turn_prone", "action": "turn_prone", "required": 1, "done": 1, "completed": true, "completedAtSecond": 4.2 }
  ],
  "errors": [
    { "type": "wrong_pose", "action": "turn_prone", "stepId": "turn_prone", "atSecond": 3.8, "message": "Đầu bé chưa thấp hơn ngực" }
  ],
  "reviewLessons": ["so-cuu-sac-sua"]
}
```
- **Response (`201`):** `{ "sessionId": 101, "claimCode": "482910", "expiresAt": "..." }`.

### `GET /api/vr/sessions/code/{claimCode}` (Xem nhanh không cần đăng nhập)
- **Auth:** Public
- **Response (`200`):** Chi tiết buổi tập VR + mảng `gentleNotes[]` (dặn nhẹ + `hotspotZone` để tô sáng trên mô hình 3D) + `recommendedPose3dId`. *(Có sẵn mã demo `482910` và `251126` để thử ngay).*

### `POST /api/vr/sessions/claim` (Lưu vào Sổ tay 3D của tài khoản)
- **Auth:** Public hoặc Bearer JWT (nếu có JWT thì gắn `userId` vào buổi tập).
- **Request:** `{ "claimCode": "482910" }`
- **Response (`200`):** Chi tiết buổi tập kèm `claimed: true`.

### `GET /api/me/sessions`
- **Auth:** Bearer JWT
- **Response (`200`):** Danh sách tất cả các buổi tập VR & Ghi chú 3D đã lưu.

---

## 7. Chức năng 7 — Cẩm nang Cấp cứu Offline & Nhắc Vitamin D

### `GET /api/emergency-guides`
- **Auth:** Public (App cache toàn bộ vào `localStorage` + Service Worker để mất mạng vẫn mở ngay).
- **Response (`200`):** 4 tình huống cấp cứu (*Sặc sữa, Hóc dị vật, Bé ngã, Sốt cao co giật*), mỗi tình huống có `id`, `title`, `mantra`, `call115When[]`, `doNotDo[]`, `steps[]`, `source`.
