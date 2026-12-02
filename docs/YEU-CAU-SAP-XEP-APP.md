# Yêu cầu sắp xếp lại web app (người dùng chốt ý, 01/12/2026)

Giao cho: **[antigravity]**. Phạm vi sửa: `app/`. Trước khi code phải trình bảng chức năng cho người dùng duyệt.

## Vấn đề

App đang rối: nhiều chức năng trùng nhau ở nhiều tab, người dùng không biết vào đâu. Mục tiêu: **mỗi việc chỉ ở một chỗ**, sắp xếp cho logic.

Antigravity tự rà lại **bản app hiện tại** (bạn có bản mới nhất) để tìm chỗ trùng, không dựa vào danh sách cũ của Claude.

## Ý người dùng

### 1. Phần Học tập chia 2 mục lớn

**Mục 1: Luyện tập thao tác** (3D / VR / thao tác / ảnh mô phỏng)
- Chia rõ 2 nhóm: **tình huống thường ngày** và **tình huống nguy cấp**.
- Bấm vào từng bài sẽ có:
  - mô phỏng 3D;
  - luyện tập bằng AI (hand tracking, pose tracking qua camera);
  - một số ảnh hoạt hình minh họa cách làm;
  - kết quả các buổi VR của bài đó.
- Bài nguy cấp có thêm **quiz ngắn**.

**Mục 2: Lý thuyết và quiz**
- Chia theo dạng bài/chủ đề, ví dụ: phân và tã của bé, chăm mẹ, ăn uống…
- Mỗi bài có: **lý thuyết**, **quiz trắc nghiệm**, **hình ảnh** cho sinh động.

### 2. Thẻ minh họa thao tác từng bước chỉ ở SOS

Các thẻ "bước 1, bước 2…" chỉ hiện khi bấm **SOS**, để làm theo nhanh lúc gấp. Không đặt ở phần học.

### 3. Bản mẹ bầu và bản sau sinh

- **Học tập dùng chung một bộ bài** cho cả 2 bản. Mẹ bầu học trước chính là để chăm bé sau sinh. Chỉ khác thứ tự gợi ý; bản bầu có thêm chủ đề lý thuyết về thai kỳ.
- **SOS bản mẹ bầu** phải có hướng dẫn xử lý kịp thời cho từng tình huống, giống SOS bản sau sinh (việc làm ngay, việc không được làm, khi nào gọi 115).

### 4. Hệ thống nội dung

Cần soạn trước 2 danh sách, để sau đó chia người viết lý thuyết và người làm hình:
- **Danh sách bài:** chủ đề → bài → ý chính → câu quiz → nguồn chính thống.
- **Danh sách hình:** hình gì, mô tả để vẽ, dùng ở Luyện tập hay SOS.

Một chủ đề (ví dụ "Sặc") chỉ có **một bộ bước**, dùng chung cho SOS, 3D, VR và quiz. Không để nơi này dạy một kiểu, nơi kia dạy kiểu khác.

## Cần hỏi người dùng khi trình bảng

1. Ấn ngực khi bé dưới 1 tuổi bị hóc: **2 ngón** (đang dùng) hay **gót 1 bàn tay** (AHA/AAP 2025)? Xem `docs/CAN-CHOT.md`. Chốt xong thì dùng chung cho SOS, 3D, VR, quiz.
2. Nội dung học tập tập trung **0–12 tháng** hay **0–3 tuổi**?

## Thế nào là xong

1. Trình **bảng chức năng mới** (tab nào chứa gì, bỏ gì vì trùng) → người dùng duyệt.
2. Sửa giao diện theo bảng đã duyệt. `npm --prefix app run build` không lỗi.
3. Kiểm trên trình duyệt ở độ rộng 390 px, cả bản bầu và bản sau sinh.
4. Gọi Codex review (`codex_review`). Cập nhật `docs/TASKS.md`.
