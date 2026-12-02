export type BabyStage = 'PREGNANCY' | 'POSTPARTUM';
export type GenderTheme = 'MIX' | 'GIRL' | 'BOY';
export type NavTab = 'home' | 'crying' | 'sos' | 'qa_check' | 'study';
export type PregnancyTab = 'p_home' | 'p_food' | 'p_sos' | 'p_study' | 'p_shop';

export interface EmergencyContact {
  id: string;
  relation: string;
  name: string;
  phone: string;
}

export interface TheoryQuizRecord {
  /** Số câu đúng cao nhất từng đạt ở lượt làm đủ bộ câu hỏi */
  bestScore: number;
  /** Tổng số câu của bài */
  total: number;
  /** Điểm của lượt làm đủ bộ gần nhất */
  lastScore: number;
  /** Tổng số lượt đã nộp bài */
  attempts: number;
  /** Danh sách id các câu đang còn sai (để ôn riêng câu sai & xem lại lỗi sai) */
  wrongQuestionIds: string[];
  /** Lưu lựa chọn gần nhất theo questionId -> label đáp án đã chọn để xem lại chi tiết bất cứ lúc nào */
  lastChosenLabels?: Record<string, string>;
  updatedAt: string;
}

export interface LocalProfile {
  onboarded?: boolean;
  stage: BabyStage;
  babyGender: GenderTheme;
  babyName: string;
  pregnancyWeek: number;
  babyBirthDate: string; // YYYY-MM-DD
  babyWeightKg?: number;
  vitaminDEnabled: boolean;
  vitaminDTime: string;
  vitaminDTakenDate: string | null;
  /** Ngày dự sinh YYYY-MM-DD: tính tuần thai và tuổi hiệu chỉnh cho bé non tháng */
  dueDate?: string;
  completedPrenatal3dIds?: string[];
  checkedShopItemIds?: string[];
  completedDrillIds?: string[];
  checkedCheckupIds?: string[];
  /** Id bài Luyện tập thao tác đã hoàn thành (PRACTICE_LESSONS trong learningCurriculum.ts) */
  completedPracticeIds?: string[];
  /** Id bài Lý thuyết đã làm đạt bài kiểm tra quiz (THEORY_LESSONS trong learningCurriculum.ts) */
  completedTheoryIds?: string[];
  /** Lịch sử điểm & câu sai của từng bài kiểm tra Lý thuyết (chỉ lưu trên máy) */
  theoryQuizProgress?: Record<string, TheoryQuizRecord>;
  /** Chỉ lưu trên máy. Nơi gọi api.updateProfile phải bỏ field này trước khi gửi (số điện thoại người khác). */
  emergencyContacts?: EmergencyContact[];
}

export type ActivityType = 'feed' | 'sleep' | 'diaper' | 'solid';

export interface ActivityLogEntry {
  id: string;
  babyKey: string;
  type: ActivityType;
  timestampIso: string;
  note?: string;
}

export type SoothingTrackId = 'shhh' | 'rain' | 'heartbeat' | 'fan';

export type Pose3DMode =
  | 'prone_hold'
  | 'back_blow'
  | 'flip_supine'
  | 'chest_thrust'
  | 'cradle_hold'
  | 'burp_shoulder'
  | 'safe_crib'
  | 'side_recovery'
  | 'seizure_watch'
  | 'bicycle_legs'
  | 'tummy_time'
  | 'belly_massage'
  | 'spitup_tilt';

export interface SequenceStep3D {
  id: string;
  stepNumber: number;
  shortTitle: string;
  title: string;
  mantra: string;
  poseMode: Pose3DMode;
  supine: boolean;
  tiltDeg: number;
  hotspotZone: string;
  hotspotLabel: string;
  durationSec: number;
  rhythmCount: number;
  rhythmBpm: number;
  cameraPreset: 'side' | 'top' | 'under' | 'iso';
  tip: string;
}

export interface PoseSequence3D {
  id: string;
  title: string;
  shortLabel: string;
  badge: string;
  category: 'first_aid' | 'daily';
  source: string;
  steps: SequenceStep3D[];
}

export interface UserProfile extends LocalProfile {
  id: number;
  email: string;
  fullName: string;
  role: 'MOTHER' | 'FATHER';
}

export interface QuickCheckItem {
  id: string;
  title: string;
  hint: string;
  action: string;
}

export interface SoothingStep {
  step: number;
  title: string;
  detail: string;
  pose3dId: string;
  rhythmBpm: number;
}

export interface CryingGuideResponse {
  ageWeeks: number;
  summary: string;
  quickChecks: QuickCheckItem[];
  soothingSteps: SoothingStep[];
  redFlags: string[];
  parentSelfCareTip: string;
  source: string;
}

export interface QaSuggestion {
  id: string;
  question: string;
  category: string;
}

export interface SourceCitation {
  name: string;
  url: string;
}

export interface QaAskResponse {
  isEmergency: boolean;
  emergencyBanner: string | null;
  title: string;
  answer: string;
  steps: string[];
  whenToSeeDoctor: string[];
  sources: SourceCitation[];
  relatedPose3dId: string;
}

export interface NormalityCategory {
  id: string;
  title: string;
  normalSigns: string[];
  warningSigns: string[];
  source: string;
}

export interface NormalityCheckResponse {
  ageWeeks: number;
  ageRangeLabel: string;
  categories: NormalityCategory[];
}

export interface PocketTip {
  question: string;
  shortAnswer: string;
  pose3dId: string;
}

export interface Milestone {
  id: string;
  stage: BabyStage;
  label: string;
  title: string;
  wonderWeekNote: string;
  upcomingChanges: string[];
  routineAdjustments: string[];
  chokingHazards: string[];
  recommendedVrScenario: string;
  pocketTip: PocketTip;
  image: string;
  source: string;
}

export interface Pose3D {
  id: string;
  title: string;
  subtitle: string;
  category: 'daily' | 'first_aid';
  mantra: string;
  tiltDeg: number;
  supine: boolean;
  hotspotZone: string;
  hotspotLabel: string;
  rhythmCount: number;
  rhythmBpm: number;
  steps: string[];
  gentleReminder: string;
  source: string;
}

export interface GentleNote {
  kind: 'praise' | 'remember';
  title: string;
  detail: string;
  hotspotZone: string;
  pose3dId: string;
}

export interface VrStepResult {
  id: string;
  action: string;
  required: number;
  done: number;
  completed: boolean;
  completedAtSecond: number;
}

export interface VrSessionError {
  type: string;
  action: string;
  stepId: string;
  atSecond: number;
  message: string;
}

export interface VrSessionDetail {
  sessionId: number;
  claimCode: string;
  claimed: boolean;
  scenarioId: string;
  scenarioName: string;
  difficulty: string;
  startedAtUtc: string;
  success: boolean;
  aborted: boolean;
  reactionSeconds: number;
  totalSeconds: number;
  steps: VrStepResult[];
  errors: VrSessionError[];
  gentleNotes: GentleNote[];
  recommendedPose3dId: string;
  createdAt: string;
}

export interface EmergencyStep {
  step: number;
  title: string;
  detail: string;
  image: string;
  pose3dId: string;
  rhythmCount: number;
}

export interface EmergencyGuide {
  id: string;
  title: string;
  ageGroup: string;
  mantra: string;
  call115When: string[];
  doNotDo: string[];
  steps: EmergencyStep[];
  source: string;
}

// =============================================================================
// v4: HÀNH TRÌNH 1 (ĐANG MANG BẦU)
// =============================================================================

export type Trimester = 1 | 2 | 3;

export interface PrenatalCheckup {
  id: string;
  minWeek: number;
  maxWeek: number;
  weekLabel: string;
  title: string;
  detail: string;
  source: string;
}

export interface NextCheckupResult {
  checkup: PrenatalCheckup;
  /** now: đang trong khung tuần · upcoming: sắp tới */
  status: 'now' | 'upcoming';
  weeksLeft: number; // 0 nếu đang trong khung
  message: string;
}

export interface DailyMenu {
  id: string;
  trimester: Trimester;
  focusBadge: string; // trọng tâm dưỡng chất
  breakfast: string;
  lunch: string;
  snack: string;
  dinner: string;
  note: string;
}

export type FoodCategory = 'fruit' | 'protein' | 'drink' | 'veggie' | 'medicine';
export type FoodSafetyLevel = 'safe' | 'caution' | 'avoid';

export interface FoodSafetyItem {
  id: string;
  name: string;
  category: FoodCategory;
  level: FoodSafetyLevel;
  shortVerdict: string;
  reason: string;
  /** precaution: thận trọng theo kinh nghiệm, bằng chứng còn hạn chế · bỏ trống: có khuyến nghị y khoa */
  evidence?: 'precaution';
  source: string;
}

export type BudgetTier = 'saving' | 'standard' | 'full';
export type ShopCategory = 'baby_care' | 'sleep_safety' | 'hospital_bag';

export interface PartnerOffer {
  tier: BudgetTier;
  /** Nhãn minh bạch quảng cáo, luôn hiện cạnh gợi ý: "Hợp tác (minh họa)" */
  partnerName: string;
  productName: string;
  priceRange: string;
  /** Trỏ thẳng trang tìm/sản phẩm cụ thể, KHÔNG trỏ trang chủ shop có bán sữa công thức */
  productUrl: string;
}

export interface ShopEssentialItem {
  id: string;
  group: ShopCategory;
  title: string;
  quantity: string;
  tip: string;
  image: string;
  fallbackImage: string;
  estimatedVnd: Record<BudgetTier, number>; // 0 cho mục không phải mua
  partnerOffers?: PartnerOffer[];
}

export type PartnerShopItem = ShopEssentialItem;

export interface NoBuyItem {
  id: string;
  title: string;
  whyAvoid: string;
  saveAmount: string;
  insteadDo?: string;
  image?: string;
  fallbackImage?: string;
  source?: string;
}

export interface PregnancyRedFlagStepCard {
  step: number;
  title: string;
  detail: string;
  image: string;
  fallbackImage: string;
}

export interface PregnancyRedFlag {
  id: string;
  title: string;
  /** Nhãn ngắn cho ô bấm trên trang SOS */
  shortTitle?: string;
  urgency: 'call_115' | 'go_hospital';
  summary: string;
  /** Bản chữ cũ, giữ để tương thích. UI mới đọc stepCards. */
  steps: string[];
  /** Thẻ hành động từng bước có hình (giống SOS Sau sinh), đọc trong 3 giây */
  stepCards?: PregnancyRedFlagStepCard[];
  doNotDo: string[];
  /** Có một trong các điều này thì gọi 115 / đi ngay, KHÔNG dùng bộ đếm nữa */
  goNowWhen?: string[];
  hasKickCounter?: boolean;
  hasContractionTimer?: boolean;
  source: string;
}

// =============================================================================
// v4: HÀNH TRÌNH 2 (ĐÃ SINH 0–3 TUỔI)
// =============================================================================

/** red: gọi 115 ngay, làm trong lúc chờ · orange: đi viện ngay hôm nay · yellow: xử lý tại nhà và theo dõi */
export type TriageTier = 'red' | 'orange' | 'yellow';

export interface TriageOption {
  id: string;
  /** danger: có dấu hiệu nguy hiểm · watch: nhẹ hơn · unsure: không rõ (luôn đi theo hướng an toàn) */
  kind: 'danger' | 'watch' | 'unsure';
  label: string;
  resultTier: TriageTier;
  headline: string; // 1 câu nói ngay phải làm gì
  actions: string[];
  /** true: hiện các bước sơ cứu (steps) · false: chỉ hiện actions */
  showSteps: boolean;
}

export interface EmergencyTriageStep {
  step: number;
  title: string;
  detail: string;
  image: string;
  fallbackImage: string;
  /** Rỗng = KHÔNG hiện nút 3D */
  pose3dId: string;
  rhythmCount: number;
  rhythmBpm: number;
}

export interface EmergencyTriageScenario {
  id: string;
  tier: TriageTier;
  title: string;
  shortTitle: string;
  ageGroup: string;
  minAgeWeeks: number;
  maxAgeWeeks: number;
  mantra: string;
  triageQuestion: string;
  options: [TriageOption, TriageOption, TriageOption];
  steps: EmergencyTriageStep[];
  /** Hộp "Chuyển đỏ, gọi 115 ngay nếu..." */
  escalateToRedWhen: string[];
  /**
   * Điều kiện phải DỪNG thao tác hiện tại và chuyển sang ép tim CPR (kịch bản 'bat-tinh').
   * Có giá trị thì trang SOS hiện hộp cảnh báo + nút chuyển luồng 1 chạm ngay trên thẻ bước.
   */
  stopAndSwitchToCprWhen?: string;
  doNotDo: string[];
  /** Rỗng = không có 3D. Chỉ sặc < 1 tuổi và co giật có giá trị. */
  pose3dId: string;
  hasSeizureTimer: boolean;
  source: string;
}

export interface CryingRedFlag {
  id: string;
  label: string;
  detail: string;
  tier: TriageTier;
  emergencyScenarioId: string; // id trong EMERGENCY_SCENARIOS (Tab 5)
  maxAgeWeeks?: number; // chỉ hiện khi tuổi bé (tuần) nhỏ hơn mốc này
}

export interface CryingCauseItem {
  id: 'hungry' | 'diaper' | 'temp' | 'burp' | 'sleepy' | 'cuddle';
  title: string;
  checkQuestion: string;
  /** Đúng 2 bước xử lý ngắn, hiện khi bấm "Có" */
  actions: string[];
  opensFeverSlider?: boolean;
  pose3dId?: string;
}

export interface HeadToToeCheck {
  id: string;
  part: string;
  detail: string; // cần nhìn gì
  ifFound: string; // thấy thì làm gì
  seeDoctor: boolean;
  minAgeWeeks?: number; // chỉ hiện khi bé đủ tuổi
}

export interface UnresolvedCryingStep {
  step: number;
  title: string;
  detail: string;
  tone: 'calm' | 'safety' | 'doctor';
  /** true = luôn hiện, không cho gập/ẩn */
  mandatory: boolean;
}

export interface UnresolvedCryingPlan {
  intro: string;
  steps: UnresolvedCryingStep[];
  neverDo: string;
  source: string;
}

export interface Prenatal3DModule {
  id: string;
  sequenceId: string; // tra bằng findSequence3D
  weekHint: string;
  title: string;
  subtitle: string;
}
