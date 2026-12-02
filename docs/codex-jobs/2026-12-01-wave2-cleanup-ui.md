# Wave 2B — [codex] dọn trùng lặp + nối App.tsx (01/12/2026)

Đọc trước: `AGENTS.md`, `docs/HIEN-TRANG-APP.md`, `docs/KE-HOACH-SAP-XEP-01-12.md`, `app/src/data/learningCurriculum.ts`, `app/src/types.ts`.

Claude đang song song viết lại `StudyHubPage.tsx`, `SosQuickPage.tsx`, `Baby3DViewer.tsx`, `CameraAiPracticeBox.tsx`. **Bạn CHỈ được sửa 5 file:** `app/src/App.tsx`, `app/src/pages/QaSymptomPage.tsx`, `app/src/pages/PregnancyFoodPage.tsx`, `app/src/pages/HomePage.tsx`, `app/src/pages/PregnancyHomePage.tsx`. Không commit/push. Không chạy build (Claude đang sửa file khác, build sẽ fail tạm thời) — chỉ rà kỹ kiểu.

## Hợp đồng props StudyHubPage (Claude export từ `pages/StudyHubPage.tsx`)
```ts
export interface StudyHubPageProps {
  journey: BabyStage; ageWeeks: number; pregnancyWeek: number; gender: GenderTheme;
  nightMode: boolean; isActive: boolean;
  initialSubTab?: 'practice' | 'theory' | '3d' | 'drills' | 'age_guide';
  initialPoseId?: string; initialPracticeId?: string; initialTheoryId?: string; studyNonce?: number;
  user: UserProfile | null; onUserChange: (u: UserProfile | null) => void;
  vrSession: VrSessionDetail | null; onVrSessionChange: (session: VrSessionDetail | null) => void;
  completedPracticeIds: string[]; onTogglePracticeDone: (lessonId: string) => void;
  completedTheoryIds: string[]; onMarkTheoryDone: (lessonId: string) => void;
  onJumpToSos?: (scenarioId?: string, highlightZone?: string) => void;
  onScrollToTop: () => void;
}
```

## 1. `App.tsx`
- Load/lưu `completedPracticeIds`, `completedTheoryIds` trong `LocalProfile` (đã có trong types.ts), loại khỏi payload `api.updateProfile` giống `completedPrenatal3dIds`.
- `onTogglePracticeDone` (toggle), `onMarkTheoryDone` (thêm nếu chưa có).
- `studyJump` hỗ trợ `{ studySubTab?, poseId?, practiceId?, theoryId? }` cho cả `handleNavigatePostpartum` và `handleNavigatePregnancy`; truyền đúng hợp đồng trên vào `<StudyHubPage />` ở CẢ 2 hành trình (bỏ props cũ không còn trong hợp đồng).
- `onJumpToSos(id)`: nếu `id` bắt đầu bằng `prf_` và đang PREGNANCY → mở SOS mẹ bầu với `redFlagId: id`; còn lại → SOS với `scenarioId: id` (+ `highlightZone`).
- Hàm mở bài lý thuyết từ trang khác: `openTheoryLesson(theoryId)` → chuyển tab Học tập, subTab `theory`, `theoryId`.
- Nhãn: bottom nav "Học tập" (thay "Học & 3D"); header Hỏi AI bỏ chữ "& 6 màu phân".

## 2. `QaSymptomPage.tsx`
- Bỏ thanh 2 sub-tab và toàn bộ sub-tab 2 (bảng 6 màu phân, câu hỏi theo mốc tuổi, gọi `getNormalityCheck`). Giữ phần AI phân loại triệu chứng.
- Thêm prop `onOpenTheoryLesson?: (theoryId: string) => void`, banner gọn "Phân bé có màu lạ? Mở bảng 6 màu phân & bài học →" mở `'th_2_1'`.
- Xóa import/state thừa.

## 3. `PregnancyFoodPage.tsx`
- Bỏ danh sách 18 món tĩnh `FOOD_SAFETY_ITEMS` + chip danh mục ở cuối. Giữ AI kiểm tra món + thực đơn theo tam cá nguyệt.
- Thêm prop `onOpenTheoryLesson?`, nút gọn "Xem bài Dinh dưỡng thai kỳ & Sắt–Canxi →" mở `'th_4_1'`.
- Không xóa dữ liệu trong file data (chỉ bỏ dùng).

## 4. `HomePage.tsx`
- Bỏ lưới 2×2 bốn thẻ lối tắt trùng bottom nav. Thay bằng 1 thẻ gọn "Tiến độ học tập: Thực hành X/10 · Lý thuyết Y/15 → Học tiếp" (props mới `completedPracticeCount`, `completedTheoryCount`, `onOpenStudy`).

## 5. `PregnancyHomePage.tsx`
- Thay lưới 3 cột lối tắt ở cuối bằng 1 thẻ sẵn sàng "Thực hành X/10 · Lý thuyết Y/15 · Sắm đồ Z/12" (bấm phần nào mở tab đó). Lấy Z từ dữ liệu sắm đồ đang có trong App.

Kiểm tra tên ID bài thật trong `learningCurriculum.ts` trước khi dùng. Giữ phong cách UI hiện tại, mobile 390px.

Báo cáo theo mẫu trong AGENTS.md.
