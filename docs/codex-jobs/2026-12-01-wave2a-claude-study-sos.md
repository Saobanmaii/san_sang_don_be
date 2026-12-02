# Wave 2A — [claude] code UI Học tập + SOS (01/12/2026)

Đọc trước: `docs/HIEN-TRANG-APP.md`, `docs/KE-HOACH-SAP-XEP-01-12.md`, `docs/CAN-CHOT.md`, `app/src/data/learningCurriculum.ts`, `app/src/data/pregnancyData.ts`, `app/src/types.ts`.

Codex đã hoàn thành Wave 2B (`App.tsx`, `QaSymptomPage.tsx`, `PregnancyFoodPage.tsx`, `HomePage.tsx`, `PregnancyHomePage.tsx`), trong đó `App.tsx` import `import StudyHubPage, { type StudyHubPageProps } from './pages/StudyHubPage';` (hãy export cả default `StudyHubPage`, named `{ StudyHubPage }` và `StudyHubPageProps`). `Baby3DViewer.tsx` đã được sửa ở lần chạy trước — chỉ cần kiểm nhanh không sót chữ `"Bước"` rồi làm tiếp ngay 3 file còn lại (`CameraAiPracticeBox.tsx`, `StudyHubPage.tsx`, `SosQuickPage.tsx`). **Bạn CHỈ được sửa 4 file dưới đây** (có thể sửa `app/src/data/learningCurriculum.ts` hoặc `app/src/data/pregnancyData.ts` nếu phát hiện đường dẫn ảnh sai hoặc thiếu chú thích y khoa). Không commit, không push.

## Hợp đồng props bắt buộc (Codex truyền đúng y hệt từ App.tsx)

```ts
export interface StudyHubPageProps {
  journey: BabyStage;
  ageWeeks: number;
  pregnancyWeek: number;
  gender: GenderTheme;
  nightMode: boolean;
  isActive: boolean;
  initialSubTab?: 'practice' | 'theory' | '3d' | 'drills' | 'age_guide';
  initialPoseId?: string;
  initialPracticeId?: string;
  initialTheoryId?: string;
  studyNonce?: number;
  user: UserProfile | null;
  onUserChange: (u: UserProfile | null) => void;
  vrSession: VrSessionDetail | null;
  onVrSessionChange: (session: VrSessionDetail | null) => void;
  completedPracticeIds: string[];
  onTogglePracticeDone: (lessonId: string) => void;
  completedTheoryIds: string[];
  onMarkTheoryDone: (lessonId: string) => void;
  onJumpToSos?: (scenarioId?: string, highlightZone?: string) => void;
  onScrollToTop: () => void;
}
```
Export interface này từ `StudyHubPage.tsx`, `export default function StudyHubPage`. Map legacy: `'drills' | '3d'` → `'practice'`, `'age_guide'` → `'theory'`. `initialPoseId` → tìm Practice lesson có `sequence3dId === initialPoseId` và mở detail. `studyNonce` đổi → áp lại initial*.

## 1. `app/src/components/Baby3DViewer.tsx`
- Bỏ mọi chữ kiểu SOS "Bước 1/B1:/Lặp B1/Khóa lặp Bước 1". Strip tiền tố `B1: ` khỏi `shortTitle` khi hiển thị; "Lặp B1" → "Lặp nhịp này"; câu chọn bước → "Chọn nhịp chuyển động để quan sát kỹ góc đặt tay:". Gọi là "nhịp"/"giai đoạn", không gọi "bước".
- KHÔNG đụng logic Three.js/IK/render.

## 2. `app/src/components/CameraAiPracticeBox.tsx`
- `sequence?: PoseSequence3D | null`, `stepIndex?: number`, thêm `fallbackTitle?`, `fallbackMantra?`, `fallbackHotspot?` để 2 bài không có 3D (`prac_choking_toddler`, `prac_burn_fall`) vẫn mở Camera AI được. Không phá hành vi hiện có.

## 3. `app/src/pages/StudyHubPage.tsx` — viết lại
Dùng `learningCurriculum.ts` + `sequences3d.ts` (`POSE_SEQUENCES_3D`, `getVrCourseCurriculumReport`, `findVrLessonReport`), giữ `SmartIllustration`. Dùng chung 100% cho PREGNANCY và POSTPARTUM (chỉ thứ tự theo `journey` qua `getOrderedPracticeLessons` / `getOrderedTheoryTopics`).
- 2 sub-tab trên cùng: `Luyện tập thao tác (x/10)` và `Lý thuyết & Quiz (y/15)`.
- **Practice list:** nhóm "Tình huống thường ngày (6 bài)" + "Tình huống nguy cấp (4 bài · có Quiz)"; cuối trang khối "Sổ tay liên thông kính VR" (giữ đúng hành vi hiện tại: chỉ hiện báo cáo khi đã nhập mã 6 số hợp lệ — xem code cũ trước khi viết lại).
- **Practice detail:** nút Quay lại + toggle Đã luyện; `Baby3DViewer` nếu có `sequence3dId`; keyPoints + commonMistakes; `visualCards` ✓ Làm đúng / ✕ Cần tránh (ảnh hoạt hình); `CameraAiPracticeBox`; kết quả VR của bài này (hoặc ô nhập mã 6 số inline); bài `urgent` có quiz 2 câu (đúng cả 2 → tự đánh dấu xong) + nút "Mở SOS" gọi `onJumpToSos(sosScenarioId)`.
  - Caption bắt buộc: ảnh `prac-spitup-side-tilt.png` ghi rõ "chỉ nghiêng khi bé đang thức/vừa bú, có người lớn đỡ và quan sát; khi ngủ luôn nằm ngửa".
- **Theory list:** chip lọc `Tất cả` + 5 chủ đề; card bài có thumbnail, số bài (vd 2.1), phút đọc, số câu quiz, badge ✓ Đã học.
- **Theory detail:** Quay lại; ảnh hero; `keyTakeaway` callout; `sections` (bullets, callout, ảnh); nếu `stoolColorInteractive` → bộ chọn 6 màu `STOOL_COLOR_CARDS`; quiz 2–3 câu cuối, giải thích từng đáp án, đúng hết → `onMarkTheoryDone`; link `relatedPracticeId` (mở bài practice trong trang) / `relatedSosId` (`onJumpToSos`); nút Bài tiếp theo.
- Mỗi lần mở/đóng detail gọi `onScrollToTop()`.
- UI: tông Baloom hiện có (xem các trang khác, `index.css`), mobile 390px, không có thẻ tràn ra ngoài, chữ không bị cắt, chuyển cảnh mượt (dùng class animation sẵn có trong `index.css`).

## 4. `app/src/pages/SosQuickPage.tsx`
- Xóa hoàn toàn `Baby3DViewer` (import + khối toggle 3D). SOS không còn 3D.
- PREGNANCY: render `currentPreg.stepCards` thành thẻ "Bước 1..N" có ảnh (`SmartIllustration`, fallbackImage), hộp đỏ **TUYỆT ĐỐI KHÔNG LÀM** từ `doNotDo`, giữ `goNowWhen`, gọi 115 + người thân, đếm cử động / đo cơn co 5-1-1. Bố cục ngang hàng bản Sau sinh.
  - Caption ảnh `sos-preg-water-break.png`: tư thế kê cao hông chỉ dùng khi **nghi sa dây rốn / ối vỡ ồ ạt** trong lúc chờ 115.

## Kiểm tra
Đảm bảo TypeScript chặt (`tsc -b`) không lỗi; không để import thừa. Nếu không chạy được lệnh build thì tự rà kỹ kiểu dữ liệu. Y khoa: ép ngực trẻ <1 tuổi dùng **2 ngón tay**; phạm vi **0–3 tuổi**.

## Trả lời cuối (tiếng Việt, ngắn)
KẾT QUẢ / ĐÃ LÀM / FILE ĐÃ SỬA / VẤN ĐỀ CÒN LẠI.
