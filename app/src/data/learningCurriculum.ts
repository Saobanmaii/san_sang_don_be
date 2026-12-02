import type { BabyStage } from '../types';

/**
 * KHO BÀI HỌC DÙNG CHUNG cho Tab Học tập (cả Mẹ bầu và Sau sinh).
 * Mục 1: Luyện tập thao tác (PRACTICE_LESSONS: 6 thường ngày + 4 nguy cấp).
 * Mục 2: Lý thuyết & Quiz (THEORY_TOPICS: 5 chủ đề, THEORY_LESSONS: 15 bài).
 *
 * Nguyên tắc (docs/KE-HOACH-SAP-XEP-01-12.md):
 * - Thẻ "Bước 1, Bước 2..." chỉ nằm ở SOS. Ở đây keyPoints là nguyên tắc tư thế và lực tay.
 * - Ấn ngực trẻ < 1 tuổi bị hóc: 2 ngón tay, giữa xương ức, ngay dưới đường nối hai núm vú
 *   (thống nhất SOS · 3D · VR · Quiz, người dùng chốt 01/12).
 * - Ảnh mới của [codex] có thể chưa có: UI luôn dùng fallback khi ảnh lỗi.
 */

const IMG = '/images/app/baloom';
const APP_IMG = '/images/app';

// Ảnh đã có sẵn (dùng làm fallback)
const FB = {
  heroFamily: `${IMG}/baloom-hero-family.png`,
  pregnantMom: `${IMG}/baloom-pregnant-mom.png`,
  babyCheck: `${IMG}/baloom-baby-check.png`,
  sleepingBaby: `${IMG}/baloom-sleeping-baby.png`,
  redflagDrill: `${IMG}/preg-redflag-drill.png`,
  cribSafe: `${IMG}/item-crib-safe.png`,
  diaper: `${IMG}/item-diaper-nb.png`,
  swaddleTowel: `${IMG}/item-swaddle-towel.png`,
  thermometer: `${IMG}/item-thermometer.png`,
  noBuyPillow: `${IMG}/item-no-buy-pillow.png`,
  symSpitup: `${IMG}/sym-spitup.png`,
  symFever: `${IMG}/sym-fever.png`,
  foodCut: `${IMG}/step-food-cut-guide.png`,
  foodPlate: `${IMG}/food-preg-plate.png`,
  foodSafety: `${IMG}/food-preg-safety.png`,
  parentCalm: `${IMG}/parent-calm-pause.png`,
  tummyBicycle: `${IMG}/baby-tummy-bicycle.png`,
  heimlich: `${IMG}/emg-heimlich-toddler.png`,
  burnCool: `${IMG}/emg-burn-cool.png`,
  chokingBackblow: `${IMG}/step-choking-2-backblow.png`,
  chokingChest: `${IMG}/step-choking-4-chest.png`,
  seizureRecovery: `${IMG}/step-seizure-recovery.png`,
  lessonBeBe: `${APP_IMG}/lesson-be-be.png`,
  lessonSleep: `${APP_IMG}/lesson-ngu-an-toan.png`,
  lessonSeizure: `${APP_IMG}/lesson-co-giat.png`,
  lessonChoking: `${APP_IMG}/lesson-so-cuu-sac-sua.png`,
  heroHome: `${APP_IMG}/hero-home.png`,
  warning: '/images/icon_warning.png',
} as const;

// Ảnh mới do [codex] tạo đợt 01/12 & 02/12
const NEW = {
  pregWaterBreak: `${IMG}/sos-preg-water-break.png`,
  pregBleedRest: `${IMG}/sos-preg-bleed-rest.png`,
  pregLeftSide: `${IMG}/sos-preg-left-side.png`,
  pregPreeclampsia: `${IMG}/sos-preg-preeclampsia.png`,
  pregLaborBag: `${IMG}/sos-preg-labor-bag.png`,
  burpCuppedHand: `${IMG}/prac-burp-cupped-hand.png`,
  bellyClockwise: `${IMG}/prac-belly-clockwise.png`,
  spitupSideTilt: `${IMG}/prac-spitup-side-tilt.png`,
  chokingDonts: `${IMG}/prac-choking-donts.png`,
  stool6Colors: `${IMG}/theory-stool-6colors.png`,
  wetDiaperCount: `${IMG}/theory-wet-diaper-count.png`,
  safeSleepCompare: `${IMG}/theory-safe-sleep-compare.png`,
  axillaryTemp: `${IMG}/theory-axillary-temp.png`,
  ironCalciumGap: `${IMG}/theory-iron-calcium-gap.png`,
  noHoneyUnder1: `${IMG}/theory-no-honey-under1.png`,
  cordDryCare: `${IMG}/theory-cord-dry-care.png`,
  babyMilestones: `${IMG}/theory-baby-milestones.png`,
  burpAfterFeed: `${IMG}/theory-burp-after-feed.png`,
  neverShakeBaby: `${IMG}/theory-never-shake-baby.png`,
  momPostpartumCare: `${IMG}/theory-mom-postpartum-care.png`,
  // Bộ tranh tình huống Quiz Lý thuyết mới (02/12)
  quizPregSupineVsLeft: `${IMG}/quiz-preg-supine-vs-left.png`,
  quizAmnioticColor: `${IMG}/quiz-amniotic-color-check.png`,
  quizDiaperWipe: `${IMG}/quiz-diaper-wipe-direction.png`,
  quizFeverCare: `${IMG}/quiz-fever-care-compare.png`,
  quizPregEdema: `${IMG}/quiz-preg-edema-danger.png`,
  quizCalmCribPause: `${IMG}/quiz-calm-crib-pause.png`,
  quizCutGrapeHotdog: `${IMG}/quiz-cut-grape-hotdog.png`,
  quizHomeToddlerHazards: `${IMG}/quiz-home-toddler-hazards.png`,
} as const;

/**
 * Chú thích an toàn bắt buộc đi kèm một số ảnh tư thế, hiện ngay dưới ảnh ở mọi nơi (Học tập, SOS).
 * Khóa là tên file ảnh, để dùng chung cho cả ảnh chính lẫn ảnh fallback.
 */
const IMAGE_SAFETY_NOTES: Record<string, string> = {
  'prac-spitup-side-tilt.png':
    'Chỉ nghiêng khi bé đang thức/vừa bú, có người lớn đỡ và quan sát; khi ngủ luôn đặt bé nằm ngửa.',
  'sos-preg-water-break.png':
    'Tư thế kê cao hông chỉ dùng khi nghi sa dây rốn hoặc ối vỡ ồ ạt, trong lúc chờ 115.',
};

/** Trả về chú thích an toàn của ảnh (nếu có), dựa vào tên file. */
export function getImageSafetyNote(src: string | undefined | null): string | null {
  if (!src) return null;
  const file = src.split('/').pop() ?? '';
  return IMAGE_SAFETY_NOTES[file] ?? null;
}

/** Nguồn bước ấn ngực 2 ngón, giống emergencyTriageData.ts (xem docs/CAN-CHOT.md). */
const CHOKING_TWO_FINGER_SOURCE = 'Hội Chữ thập đỏ Hoa Kỳ (American Red Cross) · Bộ Y tế';

// =============================================================================
// KIỂU DỮ LIỆU
// =============================================================================

export interface QuizOption {
  label: string;
  isCorrect: boolean;
  /** Giải thích vì sao đúng/sai, hiện sau khi chọn */
  explain: string;
}

export type QuizKindTag = 'Tình huống thực tế' | 'Nhìn hình bắt lỗi' | 'Tránh mẹo sai' | 'Mốc cần nhớ';

export interface QuizQuestionItem {
  id: string;
  question: string;
  /** Nhãn phân loại câu hỏi hiện trên đầu thẻ kiểm tra */
  kindTag?: QuizKindTag;
  /** Tranh minh họa trực quan đi kèm câu hỏi (có fallback an toàn) */
  image?: string;
  imageFallback?: string;
  imageCaption?: string;
  options: QuizOption[];
}

/** Ngưỡng câu đúng tối thiểu để đạt bài kiểm tra Lý thuyết (≥ 80%, ví dụ 6/7 hoặc 7/8). */
export function getTheoryPassTarget(totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  return Math.max(1, Math.ceil(totalQuestions * 0.8));
}

export interface PracticeVisualCard {
  image: string;
  fallbackImage: string;
  caption: string;
  /** correct: cách làm đúng · avoid: điều cấm kỵ · guide: minh họa thêm */
  kind: 'correct' | 'avoid' | 'guide';
}

export type PracticeGroup = 'daily' | 'urgent';

export interface PracticeLesson {
  id: string;
  group: PracticeGroup;
  /** Thứ tự gợi ý cho Mẹ bầu (1 = đầu tiên) */
  orderPregnancy: number;
  /** Thứ tự gợi ý cho Sau sinh (1 = đầu tiên) */
  orderPostpartum: number;
  title: string;
  shortLabel: string;
  badge: string;
  ageRange: string;
  thumbnail: string;
  thumbnailFallback: string;
  /** Id trong sequences3d.ts. null = không có chuỗi 3D riêng */
  sequence3dId: string | null;
  /** Id trong EMERGENCY_SCENARIOS (emergencyTriageData.ts). null = không có SOS liên quan */
  sosScenarioId: string | null;
  /** Thêm kịch bản SOS liên quan (vd bài Bỏng & Ngã có 2 kịch bản) */
  extraSosScenarioIds?: string[];
  goalSummary: string;
  /** Nguyên tắc tư thế & lực tay. KHÔNG viết "Bước 1, Bước 2" (thẻ bước chỉ ở SOS) */
  keyPoints: string[];
  commonMistakes: string[];
  visualCards: PracticeVisualCard[];
  /** Bắt buộc 2 câu cho group 'urgent' */
  quizzes?: QuizQuestionItem[];
  source: string;
}

export interface TheoryTopic {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  iconImage: string;
  iconFallback: string;
  orderPregnancy: number;
  orderPostpartum: number;
}

export interface TheorySection {
  heading: string;
  bullets: string[];
  callout?: { kind: 'tip' | 'warning' | 'danger'; text: string };
  image?: string;
  imageFallback?: string;
  imageCaption?: string;
}

export interface TheoryLesson {
  id: string;
  topicId: string;
  /** Số bài hiển thị, vd "1.1" */
  lessonNo: string;
  title: string;
  summary: string;
  readMinutes: number;
  heroImage: string;
  heroFallback: string;
  /** 1 câu chốt dễ nhớ nhất, đóng khung đầu bài */
  keyTakeaway: string;
  sections: TheorySection[];
  /** true: UI gắn bảng bấm chọn 6 màu phân (STOOL_COLOR_CARDS) ngay trong bài */
  stoolColorInteractive?: boolean;
  quizzes: QuizQuestionItem[];
  /** Id trong PRACTICE_LESSONS */
  relatedPracticeId?: string;
  /** Id trong EMERGENCY_SCENARIOS (sau sinh) hoặc PREGNANCY_RED_FLAGS (bầu, tiền tố prf_) */
  relatedSosId?: string;
  source: string;
}

export type StoolColorId = 'mustard' | 'green' | 'brown' | 'white' | 'red' | 'black';

export interface StoolColorCard {
  id: StoolColorId;
  name: string;
  hex: string;
  /** true: cần đưa bé đi khám sớm */
  urgent: boolean;
  shortVerdict: string;
  action: string;
  /** Câu gửi kèm khi hỏi AI triệu chứng */
  query: string;
}

const ok = (label: string, explain: string): QuizOption => ({ label, isCorrect: true, explain });
const no = (label: string, explain: string): QuizOption => ({ label, isCorrect: false, explain });

// =============================================================================
// MỤC 1: LUYỆN TẬP THAO TÁC (10 bài)
// =============================================================================

export const PRACTICE_LESSONS: PracticeLesson[] = [
  // ------------------------------ THƯỜNG NGÀY ------------------------------
  {
    id: 'prac_cradle',
    group: 'daily',
    orderPregnancy: 1,
    orderPostpartum: 2,
    title: 'Bế sơ sinh đỡ đầu cổ & Đung đưa êm',
    shortLabel: 'Bế đỡ cổ & Dỗ bé',
    badge: 'Cơ bản 0–6 tháng',
    ageRange: '0 – 6 tháng',
    thumbnail: FB.lessonBeBe,
    thumbnailFallback: FB.heroFamily,
    sequence3dId: 'seq_daily_cradle',
    sosScenarioId: null,
    goalSummary:
      'Bế bé chắc tay, luôn đỡ trọn đầu – cổ khi cơ cổ còn yếu, và dỗ bé bằng nhịp đung đưa nhỏ, êm.',
    keyPoints: [
      'Một bàn tay (hoặc khuỷu tay) nâng trọn gáy – cổ, tay kia đỡ mông; đầu bé không bao giờ ngả tự do ra sau.',
      'Áp bé sát ngực người bế, mặt bé hướng lên, mũi miệng thông thoáng không bị áo che.',
      'Đung đưa ngang biên độ nhỏ, chậm như nhịp bước đi; lực nhẹ và đều.',
      'Bế lên, đặt xuống đều chậm: đỡ đầu chạm nệm trước rồi mới rút tay.',
    ],
    commonMistakes: [
      'Nhấc bé bằng hai nách hoặc cổ tay, để đầu bé ngả ra sau.',
      'Tung bé lên cao hoặc lắc mạnh khi dỗ: có thể gây chấn thương não (hội chứng rung lắc).',
      'Vừa bế bé vừa cầm đồ nóng, nấu ăn hoặc xem điện thoại khi đi cầu thang.',
    ],
    visualCards: [
      { image: FB.lessonBeBe, fallbackImage: FB.heroFamily, caption: 'Đúng: tay đỡ trọn gáy – cổ, bé áp sát ngực.', kind: 'correct' },
      { image: NEW.neverShakeBaby, fallbackImage: FB.parentCalm, caption: 'Tránh: rung lắc, tung bé lên cao.', kind: 'avoid' },
    ],
    source: 'Bệnh viện Nhi Trung ương · AAP (HealthyChildren.org)',
  },
  {
    id: 'prac_burp_crib',
    group: 'daily',
    orderPregnancy: 2,
    orderPostpartum: 1,
    title: 'Vỗ ợ hơi khum tay & Đặt cũi trống',
    shortLabel: 'Vỗ ợ hơi & Cũi trống',
    badge: 'Sau mỗi cữ bú',
    ageRange: '0 – 12 tháng',
    thumbnail: NEW.burpCuppedHand,
    thumbnailFallback: FB.lessonSleep,
    sequence3dId: 'seq_daily_burp_crib',
    sosScenarioId: null,
    goalSummary:
      'Giúp bé ợ hết hơi nuốt vào khi bú, rồi đặt bé ngủ đúng chuẩn an toàn: nằm ngửa, một mình, trong cũi trống.',
    keyPoints: [
      'Bế dựng bé tựa vai (hoặc ngồi trên đùi), một tay đỡ ngực – cằm, giữ cổ bé thẳng để đường thở thông.',
      'Khum bàn tay như cái chén úp, vỗ nhẹ hoặc xoa lưng từ thắt lưng lên giữa hai bả vai trong 1–2 phút.',
      'Vỗ vài phút chưa ợ cũng không sao; bé hay trớ thì bế dựng thêm 15–30 phút rồi mới đặt nằm.',
      'Đặt ngủ nằm ngửa trên nệm phẳng, chắc; cũi không gối, không chăn rời, không thú bông.',
    ],
    commonMistakes: [
      'Vỗ bằng lòng bàn tay duỗi phẳng, lực mạnh như đánh.',
      'Đặt bé nằm sấp hoặc nằm nghiêng ngủ cho "đỡ trớ": tăng nguy cơ đột tử (SIDS).',
      'Kê gối chống trào ngược, gối chặn hai bên hoặc dùng quây cũi đệm mút.',
    ],
    visualCards: [
      { image: NEW.burpCuppedHand, fallbackImage: FB.heroFamily, caption: 'Đúng: khum tay như úp chén. Tránh: bàn tay duỗi phẳng.', kind: 'correct' },
      { image: NEW.burpAfterFeed, fallbackImage: FB.heroFamily, caption: 'Bế dựng tựa vai, lót khăn xô, vỗ từ dưới lên.', kind: 'guide' },
      { image: NEW.safeSleepCompare, fallbackImage: FB.cribSafe, caption: 'Cũi trống, nằm ngửa, túi ngủ thay chăn rời.', kind: 'correct' },
    ],
    source: 'AAP (HealthyChildren.org) · WHO · Bệnh viện Nhi Trung ương',
  },
  {
    id: 'prac_spitup',
    group: 'daily',
    orderPregnancy: 3,
    orderPostpartum: 3,
    title: 'Nghiêng bé an toàn khi trớ sữa',
    shortLabel: 'Nghiêng khi trớ sữa',
    badge: 'Phân biệt với sặc tím',
    ageRange: '0 – 12 tháng',
    // Thẻ nhỏ dùng ảnh trớ sinh lý; ảnh tư thế nghiêng chỉ hiện trong bài, kèm chú thích an toàn
    thumbnail: FB.symSpitup,
    thumbnailFallback: FB.babyCheck,
    sequence3dId: 'seq_spitup_tilt',
    sosScenarioId: 'sac-sua',
    goalSummary:
      'Bé trớ sữa mà vẫn khóc, ho ra tiếng là phản xạ bình thường: chỉ cần nghiêng bé nguyên khối cho sữa chảy ra, rồi nhìn môi và nhịp thở.',
    keyPoints: [
      'Bé còn khóc hoặc ho ra tiếng là đường thở còn thông: để bé tự ho, không vỗ lưng, không ấn ngực.',
      'Nghiêng cả đầu và thân bé sang một bên cùng lúc như một khối, đầu ngang hoặc hơi thấp hơn thân để sữa chảy ra.',
      'Lau sạch miệng, mũi bằng khăn xô mềm; chờ môi hồng, nhịp thở đều trở lại rồi mới cho bú tiếp.',
      'Không ra tiếng, tím môi hoặc lả người là SẶC: mở ngay SOS Sặc sữa và gọi 115.',
    ],
    commonMistakes: [
      'Bế dựng đứng bé lên đột ngột ngay lúc sữa đang trào ra.',
      'Vỗ lưng mạnh hoặc móc họng khi bé vẫn đang ho, khóc được.',
      'Cho bú lại ngay khi bé còn ho sặc sụa.',
    ],
    visualCards: [
      { image: NEW.spitupSideTilt, fallbackImage: FB.symSpitup, caption: 'Đúng: nghiêng nguyên khối đầu – thân, khăn xô dưới má.', kind: 'correct' },
      { image: FB.symSpitup, fallbackImage: FB.babyCheck, caption: 'Trớ sinh lý: bé vẫn hồng hào, khóc và ho được.', kind: 'guide' },
    ],
    source: 'Bệnh viện Nhi Trung ương · AAP',
  },
  {
    id: 'prac_bicycle',
    group: 'daily',
    orderPregnancy: 4,
    orderPostpartum: 4,
    title: 'Đạp xe chân giảm đầy hơi, vặn mình',
    shortLabel: 'Đạp xe giảm đầy hơi',
    badge: 'Giảm chướng bụng',
    ageRange: '0 – 6 tháng',
    thumbnail: FB.tummyBicycle,
    thumbnailFallback: FB.babyCheck,
    sequence3dId: 'seq_bicycle_legs',
    sosScenarioId: null,
    goalSummary:
      'Giúp bé đẩy hơi thừa trong ruột ra ngoài và dịu cơn vặn mình bằng động tác đạp xe chân nhẹ nhàng lúc bé đang vui.',
    keyPoints: [
      'Chỉ tập khi bé tỉnh, vui và cách cữ bú ít nhất 30 phút để tránh trớ.',
      'Bé nằm ngửa trên mặt phẳng chắc; tay người lớn đỡ nhẹ cổ chân – bắp chân.',
      'Đẩy từng đầu gối về phía bụng luân phiên như đạp xe, 6–8 nhịp chậm rồi nghỉ.',
      'Có thể gập cả hai gối giữ 3–5 giây rồi duỗi ra; dừng ngay khi bé khóc hoặc gồng người.',
    ],
    commonMistakes: [
      'Tập ngay sau khi bú no: dễ làm bé trớ.',
      'Ép gối quá mạnh, quá nhanh hoặc kéo duỗi chân bé thẳng đơ.',
      'Cố tập khi bé khóc thét, bụng chướng căng cứng hoặc nôn: lúc này cần đi khám.',
    ],
    visualCards: [
      { image: FB.tummyBicycle, fallbackImage: FB.babyCheck, caption: 'Đỡ cổ chân, đẩy gối luân phiên về phía bụng.', kind: 'guide' },
      { image: NEW.bellyClockwise, fallbackImage: FB.babyCheck, caption: 'Có thể xoa bụng chiều kim đồng hồ sau khi đạp xe.', kind: 'guide' },
    ],
    source: 'AAP · Bệnh viện Nhi Trung ương',
  },
  {
    id: 'prac_massage',
    group: 'daily',
    orderPregnancy: 5,
    orderPostpartum: 5,
    title: 'Xoa bụng theo chiều kim đồng hồ',
    shortLabel: 'Xoa bụng tiêu hóa',
    badge: 'Êm bụng & dễ đi tiêu',
    ageRange: '0 – 12 tháng',
    thumbnail: NEW.bellyClockwise,
    thumbnailFallback: FB.babyCheck,
    sequence3dId: 'seq_belly_massage',
    sosScenarioId: null,
    goalSummary:
      'Xoa bụng đúng chiều giúp bé dễ xì hơi, đi tiêu và thư giãn; cũng là lúc bố mẹ để ý bụng bé có mềm, không chướng.',
    keyPoints: [
      'Làm ấm bàn tay, phòng ấm và kín gió; không cần dầu, nếu dùng chỉ chọn loại không mùi dành cho trẻ sơ sinh.',
      'Dùng các đầu ngón tay xoa vòng tròn quanh rốn theo chiều kim đồng hồ (theo chiều đi của ruột già).',
      'Lực nhẹ như vuốt ve, 5–6 vòng rồi vuốt từ dưới sườn xuống bụng dưới; làm khi bé thức, cách cữ bú ít nhất 30 phút.',
      'Rốn chưa rụng hoặc còn ướt: chỉ xoa vùng bụng xa rốn, không chạm vào cuống rốn.',
    ],
    commonMistakes: [
      'Xoa ngược chiều kim đồng hồ hoặc ấn sâu vào bụng.',
      'Bôi dầu gió, dầu nóng, rượu gừng lên bụng bé: dễ bỏng rát da.',
      'Xoa khi bụng chướng căng, bé nôn dịch xanh hoặc khóc thét không dỗ được: cần đi khám ngay.',
    ],
    visualCards: [
      { image: NEW.bellyClockwise, fallbackImage: FB.babyCheck, caption: 'Đúng: xoa vòng quanh rốn theo chiều kim đồng hồ.', kind: 'correct' },
      { image: NEW.cordDryCare, fallbackImage: FB.diaper, caption: 'Rốn chưa rụng: tránh cuống rốn, để khô thoáng.', kind: 'guide' },
    ],
    source: 'BV Từ Dũ · AAP',
  },
  {
    id: 'prac_tummy',
    group: 'daily',
    orderPregnancy: 6,
    orderPostpartum: 6,
    title: 'Tập nằm sấp Tummy Time khi thức',
    shortLabel: 'Nằm sấp Tummy Time',
    badge: 'Khỏe cổ – vai, ngừa bẹp đầu',
    ageRange: '0 – 6 tháng',
    thumbnail: FB.tummyBicycle,
    thumbnailFallback: FB.babyCheck,
    sequence3dId: 'seq_tummy_time',
    sosScenarioId: null,
    goalSummary:
      'Cho bé nằm sấp chơi lúc thức và có người trông giúp cổ – vai – lưng khỏe dần, ngừa bẹp đầu do nằm ngửa ngủ suốt.',
    keyPoints: [
      'Chỉ tập khi bé tỉnh táo và có người lớn nhìn sát; bé buồn ngủ thì lật ngửa và đặt vào cũi.',
      'Bắt đầu từ những ngày đầu: 2–3 lần mỗi ngày, mỗi lần 3–5 phút; tăng dần tới tổng 15–30 phút mỗi ngày khi bé khoảng 2 tháng.',
      'Xếp hai cẳng tay bé chống trước ngực trên thảm phẳng, chắc; gọi tên hoặc đưa đồ chơi ngang tầm mắt để bé ngóc đầu.',
      'Cho bé nằm sấp trên ngực bố mẹ đang ngả lưng cũng là một cách tập.',
    ],
    commonMistakes: [
      'Để bé nằm sấp ngủ, hoặc rời mắt khỏi bé khi đang tập.',
      'Tập trên đệm mềm, gối, sofa: mặt bé dễ úp sâu gây ngạt.',
      'Tập ngay sau bú no khiến bé trớ và sợ tư thế sấp.',
    ],
    visualCards: [
      { image: FB.tummyBicycle, fallbackImage: FB.babyCheck, caption: 'Đúng: bé tỉnh, chống cẳng tay trên thảm phẳng, có người trông.', kind: 'correct' },
      { image: NEW.babyMilestones, fallbackImage: FB.heroFamily, caption: 'Ngóc đầu khi nằm sấp là bước đầu của lẫy, ngồi, đi.', kind: 'guide' },
      { image: NEW.safeSleepCompare, fallbackImage: FB.cribSafe, caption: 'Bé buồn ngủ: lật ngửa, đặt vào cũi trống.', kind: 'guide' },
    ],
    source: 'AAP · WHO',
  },

  // ------------------------------ NGUY CẤP ------------------------------
  {
    id: 'prac_choking_infant',
    group: 'urgent',
    orderPregnancy: 1,
    orderPostpartum: 1,
    title: 'Sơ cứu Sặc sữa / Hóc dị vật < 1 tuổi',
    shortLabel: 'Sặc, hóc < 1 tuổi',
    badge: 'Khẩn cấp < 1 tuổi',
    ageRange: '0 – 12 tháng',
    thumbnail: FB.chokingBackblow,
    thumbnailFallback: FB.lessonChoking,
    sequence3dId: 'seq_choking',
    sosScenarioId: 'sac-sua',
    extraSosScenarioIds: ['bat-tinh'],
    goalSummary:
      'Bé dưới 1 tuổi không khóc, không ho ra tiếng, tím môi: luân phiên 5 vỗ lưng và 5 ấn ngực bằng 2 ngón tay, lặp lại khi bé còn tỉnh. Bé lả đi, bất tỉnh: dừng ngay, chuyển sang ép tim và gọi 115.',
    keyPoints: [
      'Chỉ sơ cứu khi bé KHÔNG khóc, không ho ra tiếng, tím môi; bé còn ho mạnh thì để bé tự ho.',
      'Đầu luôn thấp hơn ngực: úp bé dọc cẳng tay tựa lên đùi, ngón tay đỡ hai bên xương hàm, không bóp cổ.',
      'Vỗ lưng bằng gót bàn tay, dứt khoát giữa hai bả vai; lật ngửa bằng cách kẹp bé giữa hai cẳng tay, đỡ chắc gáy.',
      'Ấn ngực bằng 2 ngón tay ở giữa xương ức, ngay dưới đường nối hai núm vú, sâu khoảng 1/3 bề dày ngực; nhả hết sau mỗi lần ấn.',
      'Chỉ lặp 5 vỗ – 5 ấn khi bé còn tỉnh. Bé lả đi, mềm người, không phản ứng: dừng ngay, đặt nằm ngửa trên mặt phẳng cứng, ép tim (CPR) và gọi 115.',
    ],
    commonMistakes: [
      'Móc ngón tay vào họng khi không nhìn thấy dị vật: đẩy dị vật vào sâu hơn.',
      'Dốc ngược hai chân, rung lắc bé, hoặc ép bụng (Heimlich) ở trẻ dưới 1 tuổi.',
      'Cho bé uống nước hoặc bú tiếp để "trôi" dị vật.',
    ],
    visualCards: [
      { image: FB.chokingBackblow, fallbackImage: FB.lessonChoking, caption: 'Đúng: đầu thấp hơn ngực, vỗ lưng giữa hai bả vai.', kind: 'correct' },
      { image: FB.chokingChest, fallbackImage: FB.lessonChoking, caption: 'Đúng: 2 ngón tay giữa xương ức, dưới đường nối hai núm vú.', kind: 'correct' },
      { image: NEW.chokingDonts, fallbackImage: FB.warning, caption: 'Tránh: móc họng khi không thấy dị vật, dốc ngược chân.', kind: 'avoid' },
    ],
    quizzes: [
      {
        id: 'q_choke_inf_1',
        question: 'Bé 5 tháng đang bú thì sặc, vẫn khóc to và ho liên tục. Bạn làm gì?',
        options: [
          no(
            'Úp bé xuống vỗ lưng 5 cái ngay',
            'Chưa cần. Bé còn khóc, ho ra tiếng là đường thở vẫn thông; phản xạ ho lúc này hiệu quả hơn mọi can thiệp.',
          ),
          ok(
            'Nghiêng bé sang một bên, để bé tự ho, nhìn sát môi và nhịp thở',
            'Đúng. Chỉ sơ cứu khi tiếng ho yếu dần, bé im lặng hoặc tím môi.',
          ),
          no(
            'Cho bé bú tiếp vài ngụm cho trôi sữa',
            'Sai. Bú thêm khi đang sặc làm tắc nặng hơn. Chờ bé thở êm rồi mới cho bú lại.',
          ),
        ],
      },
      {
        id: 'q_choke_inf_2',
        question: 'Khi ấn ngực cho bé dưới 1 tuổi bị hóc, đặt tay ở đâu và ấn thế nào?',
        options: [
          no(
            'Nắm tay đặt trên rốn, giật vào trong và lên trên',
            'Sai. Ép bụng (Heimlich) chỉ dùng cho trẻ từ 1 tuổi; ở trẻ dưới 1 tuổi dễ làm tổn thương gan, lách.',
          ),
          no(
            '1 ngón tay ấn nhẹ ngay trên rốn',
            'Sai vị trí và quá nhẹ, không đủ lực đẩy dị vật ra.',
          ),
          ok(
            '2 ngón tay giữa xương ức, ngay dưới đường nối hai núm vú, ấn 5 lần sâu khoảng 1/3 ngực',
            'Đúng. App, mô hình 3D và bài VR đều dùng kỹ thuật này: 5 lần dứt khoát, nhả hết sau mỗi lần.',
          ),
        ],
      },
    ],
    source: CHOKING_TWO_FINGER_SOURCE,
  },
  {
    id: 'prac_seizure',
    group: 'urgent',
    orderPregnancy: 2,
    orderPostpartum: 2,
    title: 'Tư thế an toàn khi Sốt cao co giật',
    shortLabel: 'Sốt cao co giật',
    badge: 'Khẩn cấp 6 tháng – 3 tuổi',
    ageRange: '0 – 3 tuổi (hay gặp từ 6 tháng)',
    thumbnail: FB.seizureRecovery,
    thumbnailFallback: FB.lessonSeizure,
    sequence3dId: 'seq_seizure',
    sosScenarioId: 'sot-co-giat',
    goalSummary:
      'Giữ bé an toàn và thông đường thở trong lúc co giật: nằm nghiêng, dọn vật cứng, không nhét gì vào miệng, bấm giờ để biết khi nào phải gọi 115.',
    keyPoints: [
      'Đặt bé nằm nghiêng hẳn một bên trên mặt phẳng thấp (sàn, giường thấp) để nước bọt, chất nôn chảy ra ngoài.',
      'Dọn đồ cứng, sắc quanh bé, nới lỏng quần áo; để bé giật tự do, không ghì chặt tay chân.',
      'Bấm giờ ngay khi cơn bắt đầu: quá 5 phút, tím tái, khó thở hoặc lần đầu co giật thì gọi 115.',
      'Hết cơn vẫn giữ nằm nghiêng tới khi tỉnh hẳn; chỉ cho thuốc hạ sốt khi bé tỉnh và nuốt được.',
    ],
    commonMistakes: [
      'Nhét thìa, đũa, khăn hay ngón tay vào miệng vì sợ cắn lưỡi: dễ gãy răng, tắc thở.',
      'Vắt chanh, đổ nước, đổ thuốc vào miệng khi bé đang giật: dễ sặc vào phổi.',
      'Ghì chặt tay chân, cạo gió, chườm đá hoặc ngâm nước lạnh.',
    ],
    visualCards: [
      { image: FB.seizureRecovery, fallbackImage: FB.lessonSeizure, caption: 'Đúng: nằm nghiêng hẳn một bên, miệng để trống.', kind: 'correct' },
      { image: FB.lessonSeizure, fallbackImage: FB.seizureRecovery, caption: 'Bấm giờ cơn giật, dọn đồ cứng xung quanh.', kind: 'guide' },
    ],
    quizzes: [
      {
        id: 'q_seizure_1',
        question: 'Bé 14 tháng sốt 39,5°C rồi đột ngột co giật, mắt trợn. Việc đầu tiên nên làm là gì?',
        options: [
          no(
            'Nhét khăn vào miệng để bé không cắn lưỡi',
            'Sai. Vật nhét vào miệng có thể làm gãy răng, rách miệng hoặc chặn đường thở.',
          ),
          ok(
            'Đặt bé nằm nghiêng trên mặt phẳng thấp, dọn đồ cứng và bấm giờ',
            'Đúng. Nằm nghiêng giữ đường thở thông; bấm giờ để biết khi nào phải gọi 115 (quá 5 phút).',
          ),
          no(
            'Bế bé lên lắc mạnh, gọi tên cho tỉnh',
            'Sai. Rung lắc không làm cơn giật dừng mà còn gây chấn thương não, cổ.',
          ),
        ],
      },
      {
        id: 'q_seizure_2',
        question: 'Trường hợp nào bắt buộc gọi 115 khi bé co giật?',
        options: [
          no(
            'Chỉ gọi khi bé đã giật tới lần thứ ba',
            'Sai. Giật lại lần 2 trong 24 giờ đã cần cấp cứu; chờ thêm là mất thời gian vàng.',
          ),
          ok(
            'Cơn giật quá 5 phút, hoặc bé tím tái, khó thở',
            'Đúng. Cũng gọi 115 nếu lần đầu co giật, bé dưới 6 tháng, giật một bên người hoặc hết cơn mà không tỉnh.',
          ),
          no(
            'Không cần gọi, vắt chanh vào miệng là bé tỉnh',
            'Sai. Vắt chanh, đổ nước hay thuốc vào miệng khi đang giật dễ gây sặc vào phổi.',
          ),
        ],
      },
    ],
    source: 'Bệnh viện Nhi Trung ương · WHO',
  },
  {
    id: 'prac_choking_toddler',
    group: 'urgent',
    orderPregnancy: 4,
    orderPostpartum: 3,
    title: 'Xử trí Hóc dị vật trẻ 1–3 tuổi (Heimlich)',
    shortLabel: 'Hóc 1–3 tuổi',
    badge: 'Khẩn cấp 1–3 tuổi',
    ageRange: '1 – 3 tuổi',
    thumbnail: FB.heimlich,
    thumbnailFallback: FB.lessonChoking,
    sequence3dId: null,
    sosScenarioId: 'hoc-di-vat',
    extraSosScenarioIds: ['bat-tinh'],
    goalSummary:
      'Phân biệt bé còn tự ho được hay đã tắc thở, làm đúng 5 vỗ lưng + 5 ép bụng (Heimlich) cho trẻ từ 1 tuổi, và biết dừng để ép tim khi bé lả đi.',
    keyPoints: [
      'Bé còn ho mạnh, nói hoặc khóc được: đứng sát, khuyến khích bé ho, không vỗ lưng, không ép bụng.',
      'Bé ôm cổ, không ra tiếng, tím môi: gọi 115 bật loa ngoài và sơ cứu ngay.',
      'Vỗ lưng: cho bé cúi người ra trước, một tay đỡ ngực, gót bàn tay kia vỗ dứt khoát giữa hai bả vai.',
      'Ép bụng: quỳ sau bé, nắm tay đặt trên rốn, dưới mũi ức; tay kia ôm lấy, giật mạnh vào trong và lên trên. Luân phiên 5 vỗ – 5 ép khi bé còn tỉnh.',
      'Bé lả đi, ngã quỵ, không phản ứng: dừng ép bụng, đặt nằm ngửa trên mặt phẳng cứng, ép tim (CPR) và gọi 115.',
    ],
    commonMistakes: [
      'Móc tay vào họng khi không nhìn thấy dị vật.',
      'Cho bé uống nước, nuốt cơm để "trôi" dị vật.',
      'Không đi khám sau khi đã ép bụng: ép bụng có thể gây tổn thương bên trong dù bé đã thở lại.',
    ],
    visualCards: [
      { image: FB.heimlich, fallbackImage: FB.lessonChoking, caption: 'Đúng: quỳ sau bé, nắm tay trên rốn, giật vào trong và lên trên.', kind: 'correct' },
      { image: NEW.chokingDonts, fallbackImage: FB.warning, caption: 'Tránh: móc họng khi không thấy dị vật, dốc ngược bé.', kind: 'avoid' },
      { image: FB.foodCut, fallbackImage: FB.babyCheck, caption: 'Phòng hóc: bổ dọc thức ăn tròn, ngồi thẳng khi ăn.', kind: 'guide' },
    ],
    quizzes: [
      {
        id: 'q_choke_tod_1',
        question: 'Bé 2 tuổi ăn nho bị hóc, vẫn ho sặc sụa và khóc to. Bạn làm gì?',
        options: [
          ok(
            'Đứng sát bé, khuyến khích bé ho mạnh, không cho ăn uống thêm',
            'Đúng. Ho yếu dần, im lặng hoặc tím môi thì gọi 115 và bắt đầu 5 vỗ lưng – 5 ép bụng.',
          ),
          no(
            'Ép bụng Heimlich ngay lập tức',
            'Chưa nên. Bé còn ho, khóc được là đường thở chưa tắc hoàn toàn; ép bụng lúc này có thể gây tổn thương không cần thiết.',
          ),
          no(
            'Cho bé uống ngụm nước cho trôi',
            'Sai. Nước có thể đẩy dị vật vào sâu hơn hoặc gây sặc thêm.',
          ),
        ],
      },
      {
        id: 'q_choke_tod_2',
        question: 'Khi ép bụng (Heimlich) cho trẻ 1–3 tuổi, đặt nắm tay ở đâu?',
        options: [
          no(
            'Lên mũi ức giữa ngực, ấn thẳng xuống',
            'Sai. Ấn lên mũi ức dễ gãy mũi ức, tổn thương gan; nắm tay phải ở dưới mũi ức.',
          ),
          ok(
            'Trên rốn, dưới mũi ức, giật vào trong và lên trên',
            'Đúng. Lực hướng lên đẩy hơi trong phổi tống dị vật ra ngoài.',
          ),
          no(
            'Dưới rốn, ép sang hai bên',
            'Sai. Vị trí quá thấp và sai hướng lực, không đẩy được hơi lên đường thở.',
          ),
        ],
      },
    ],
    source: 'AHA 2025 · Hội Chữ thập đỏ Hoa Kỳ',
  },
  {
    id: 'prac_burn_fall',
    group: 'urgent',
    orderPregnancy: 3,
    orderPostpartum: 4,
    title: 'Xử trí nhanh Bỏng nước sôi & Ngã va đầu',
    shortLabel: 'Bỏng & Ngã va đầu',
    badge: 'Khẩn cấp 0–3 tuổi',
    ageRange: '0 – 3 tuổi',
    thumbnail: FB.burnCool,
    thumbnailFallback: FB.babyCheck,
    sequence3dId: null,
    sosScenarioId: 'bong-nhe',
    extraSosScenarioIds: ['nga-giuong'],
    goalSummary:
      'Làm mát vết bỏng đúng cách trong 20 phút đầu, và biết các dấu hiệu nguy hiểm sau khi bé ngã va đầu để không bỏ sót chấn thương sọ não.',
    keyPoints: [
      'Bỏng: xả nước máy mát, sạch chảy nhẹ lên vết bỏng đủ 20 phút; cởi đồ, vòng quanh vùng bỏng nếu không dính da.',
      'Sau khi làm mát: che lỏng bằng gạc sạch không dính, giữ ấm phần người còn lại; bé dưới 1 tuổi hoặc có bóng nước thì đi khám.',
      'Ngã: xem ngay bé có khóc liền, nhận ra bố mẹ, cử động đều hai bên không; chườm mát chỗ sưng 10–15 phút bằng đá bọc khăn.',
      'Theo dõi 48 giờ: nôn từ 2 lần, li bì khó đánh thức, bỏ bú, co giật, chảy dịch tai mũi thì gọi 115.',
    ],
    commonMistakes: [
      'Bôi kem đánh răng, nước mắm, mỡ trăn, lòng trắng trứng lên vết bỏng.',
      'Chườm đá trực tiếp hoặc ngâm nước đá: tổn thương da sâu thêm, dễ hạ thân nhiệt.',
      'Xoa dầu nóng, day mạnh chỗ sưng hoặc rung lắc cho bé tỉnh sau khi ngã.',
    ],
    visualCards: [
      { image: FB.burnCool, fallbackImage: FB.babyCheck, caption: 'Đúng: nước mát chảy nhẹ đủ 20 phút.', kind: 'correct' },
      { image: FB.babyCheck, fallbackImage: FB.lessonBeBe, caption: 'Sau khi ngã: nhìn tri giác, theo dõi 48 giờ.', kind: 'guide' },
      { image: NEW.babyMilestones, fallbackImage: FB.heroFamily, caption: 'Bé biết lẫy, bò: không để một mình trên giường, sofa.', kind: 'guide' },
    ],
    quizzes: [
      {
        id: 'q_burn_fall_1',
        question: 'Bé 18 tháng bị đổ nước sôi vào mu bàn tay. Việc nên làm ngay là gì?',
        options: [
          no(
            'Bôi kem đánh răng cho mát rồi theo dõi',
            'Sai. Kem đánh răng, nước mắm giữ nhiệt, dễ nhiễm trùng và che mất vết bỏng khi bác sĩ khám.',
          ),
          no(
            'Chườm đá lạnh trực tiếp lên vết bỏng',
            'Sai. Đá làm co mạch, tổn thương da sâu thêm và có thể gây hạ thân nhiệt ở trẻ nhỏ.',
          ),
          ok(
            'Xả nước máy mát chảy nhẹ 20 phút, rồi đưa bé đi khám vì bỏng ở bàn tay',
            'Đúng. Làm mát 20 phút giảm độ sâu bỏng; bỏng ở mặt, bàn tay, khớp, vùng kín luôn cần khám.',
          ),
        ],
      },
      {
        id: 'q_burn_fall_2',
        question: 'Bé 8 tháng ngã từ giường, khóc ngay rồi nín. 3 giờ sau bé nôn 2 lần và lờ đờ. Bạn làm gì?',
        options: [
          no(
            'Cho bé ngủ một giấc, sáng mai xem lại',
            'Sai. Nôn từ 2 lần và lờ đờ sau ngã là dấu hiệu nghi chấn thương sọ não, không được chờ.',
          ),
          ok(
            'Gọi 115 hoặc đưa bé đi cấp cứu ngay',
            'Đúng. Đây là dấu hiệu chuyển đỏ; giữ bé nằm yên, hạn chế cử động cổ trong lúc chờ.',
          ),
          no(
            'Xoa dầu nóng lên chỗ sưng cho bé dễ chịu',
            'Sai. Dầu nóng không giúp gì cho chấn thương bên trong và dễ bỏng da bé.',
          ),
        ],
      },
    ],
    source: 'WHO · Hội Chữ thập đỏ · Bệnh viện Nhi Trung ương · AAP',
  },
];

// =============================================================================
// MỤC 2: LÝ THUYẾT & QUIZ (5 chủ đề · 15 bài)
// =============================================================================

export const THEORY_TOPICS: TheoryTopic[] = [
  {
    id: 'topic_pregnancy',
    title: 'Thai kỳ an toàn & Chuyển dạ',
    shortTitle: 'Thai kỳ & Chuyển dạ',
    description: 'Nhận biết cờ đỏ thai kỳ, đếm cử động thai, phân biệt gò giả với chuyển dạ thật.',
    iconImage: NEW.pregLeftSide,
    iconFallback: FB.pregnantMom,
    orderPregnancy: 1,
    orderPostpartum: 5,
  },
  {
    id: 'topic_stool_diaper',
    title: 'Phân, Tã & Tiêu hóa của bé',
    shortTitle: 'Phân, Tã & Tiêu hóa',
    description: 'Đọc màu phân, đếm tã ướt để biết bé bú đủ, phân biệt trớ sinh lý với dấu hiệu cần khám.',
    iconImage: NEW.stool6Colors,
    iconFallback: FB.diaper,
    orderPregnancy: 3,
    orderPostpartum: 1,
  },
  {
    id: 'topic_sleep_fever',
    title: 'Giấc ngủ an toàn, Thân nhiệt & Sốt',
    shortTitle: 'Ngủ an toàn & Sốt',
    description: 'Quy tắc cũi trống phòng đột tử, cặp nhiệt độ đúng cách, giữ bình tĩnh khi bé khóc đêm.',
    iconImage: NEW.safeSleepCompare,
    iconFallback: FB.sleepingBaby,
    orderPregnancy: 2,
    orderPostpartum: 2,
  },
  {
    id: 'topic_nutrition',
    title: 'Dinh dưỡng Mẹ & Ăn dặm chống hóc 0–3 tuổi',
    shortTitle: 'Dinh dưỡng & Ăn dặm',
    description: 'Ăn chín uống sôi khi mang thai, uống sắt – canxi đúng giờ, sữa mẹ 6 tháng đầu và cắt thức ăn chống hóc.',
    iconImage: NEW.ironCalciumGap,
    iconFallback: FB.foodPlate,
    orderPregnancy: 4,
    orderPostpartum: 3,
  },
  {
    id: 'topic_postpartum_milestones',
    title: 'Chăm Mẹ sau sinh & Mốc phát triển 0–3 tuổi',
    shortTitle: 'Mẹ sau sinh & Mốc phát triển',
    description: 'Cờ đỏ hậu sản 6 tuần đầu, chăm rốn và tắm bé, mốc vận động và phòng tai nạn theo tuổi.',
    iconImage: NEW.momPostpartumCare,
    iconFallback: FB.heroFamily,
    orderPregnancy: 5,
    orderPostpartum: 4,
  },
];

/** 6 màu phân chuẩn, dùng chung cho bài 2.1 và mọi nơi cần bảng màu phân. */
export const STOOL_COLOR_CARDS: StoolColorCard[] = [
  {
    id: 'mustard',
    name: 'Vàng hoa cải',
    hex: '#E6B83A',
    urgent: false,
    shortVerdict: 'Bình thường, điển hình ở bé bú mẹ (lợn cợn hạt nhỏ, có thể đi nhiều lần trong ngày).',
    action: 'Không cần làm gì, tiếp tục cho bú theo nhu cầu.',
    query: 'bé đi phân vàng hoa cải mù tạt',
  },
  {
    id: 'green',
    name: 'Xanh rêu / xanh lá',
    hex: '#6C9B5E',
    urgent: false,
    shortVerdict: 'Thường lành tính: bú nhiều sữa đầu cữ, đang uống sắt hoặc đã ăn rau xanh.',
    action: 'Theo dõi. Đi khám nếu kèm sốt, tiêu chảy nhiều lần hoặc lẫn nhầy máu.',
    query: 'bé đi phân xanh rêu',
  },
  {
    id: 'brown',
    name: 'Nâu vàng sệt',
    hex: '#9E7347',
    urgent: false,
    shortVerdict: 'Bình thường ở bé bú sữa công thức hoặc đã ăn dặm.',
    action: 'Không cần làm gì. Phân cứng thành viên, bé rặn đau: xem bài 2.3 về táo bón.',
    query: 'bé đi phân nâu vàng sệt',
  },
  {
    id: 'white',
    name: 'Trắng bạc / phấn trắng',
    hex: '#ECEAE4',
    urgent: true,
    shortVerdict: 'Nghi tắc đường mật bẩm sinh, nhất là khi bé còn vàng da sau 2 tuần tuổi.',
    action: 'Chụp ảnh tã, đưa bé đi khám nhi ngay trong ngày. Phát hiện trước 60 ngày tuổi giúp bé được mổ kịp.',
    query: 'bé đi phân trắng bạc nhạt màu',
  },
  {
    id: 'red',
    name: 'Đỏ tươi / lẫn máu',
    hex: '#D64550',
    urgent: true,
    shortVerdict:
      'Có thể do nứt hậu môn, dị ứng đạm sữa bò, nhiễm khuẩn hoặc lồng ruột. Bé ăn dặm: thanh long ruột đỏ, củ dền cũng làm phân đỏ.',
    action: 'Đi khám trong ngày. Kèm khóc thét từng cơn, nôn, bụng chướng: đi cấp cứu ngay.',
    query: 'bé đi phân có máu đỏ tươi',
  },
  {
    id: 'black',
    name: 'Đen hắc ín (sau ngày thứ 5)',
    hex: '#363338',
    urgent: true,
    shortVerdict: '3–5 ngày đầu là phân su, bình thường. Sau đó phân đen có thể do chảy máu đường tiêu hóa trên.',
    action: 'Đi khám trong ngày. Bé đang uống sắt theo đơn: vẫn báo bác sĩ để kiểm tra.',
    query: 'bé đi phân đen sau tuần đầu',
  },
];

export const THEORY_LESSONS: TheoryLesson[] = [
  // ======================= CĐ 1: THAI KỲ AN TOÀN & CHUYỂN DẠ =======================
  {
    id: 'th_preg_redflags',
    topicId: 'topic_pregnancy',
    lessonNo: '1.1',
    title: '5 dấu hiệu Cờ đỏ thai kỳ cần đi viện ngay',
    summary:
      'Năm dấu hiệu không được chờ tới lịch khám: ra máu, rỉ hoặc vỡ ối, dấu hiệu tiền sản giật, sốt cao, đau bụng cứng liên tục.',
    readMinutes: 3,
    heroImage: FB.redflagDrill,
    heroFallback: FB.pregnantMom,
    keyTakeaway: 'Có cờ đỏ thì đi viện ngay, kể cả nửa đêm: không chờ lịch khám, không tự uống thuốc rồi theo dõi.',
    sections: [
      {
        heading: 'Năm cờ đỏ cần đi viện ngay',
        bullets: [
          'Ra máu âm đạo, nhất là máu đỏ tươi hoặc kèm đau bụng.',
          'Nước chảy ra từ âm đạo, ồ ạt hoặc rỉ rả liên tục (nghi vỡ ối).',
          'Đau đầu dữ dội, nhìn mờ, đau vùng trên rốn, phù mặt – tay đột ngột (nghi tiền sản giật).',
          'Sốt từ 38°C, hoặc đau bụng cứng liên tục không giảm khi nghỉ.',
        ],
        callout: { kind: 'danger', text: 'Ra máu ướt đẫm 1 băng trong 1 giờ, co giật, khó thở hoặc ngất: gọi 115.' },
        image: NEW.pregPreeclampsia,
        imageFallback: FB.redflagDrill,
        imageCaption: 'Đau đầu, hoa mắt: ngồi nghỉ và đo huyết áp.',
      },
      {
        heading: 'Vì sao tiền sản giật nguy hiểm',
        bullets: [
          'Huyết áp cao làm giảm máu nuôi nhau thai, có thể gây co giật (sản giật), tổn thương gan, thận của mẹ.',
          'Có thể xuất hiện từ tuần 20 cho tới 6 tuần sau sinh, đôi khi không có triệu chứng rõ.',
          'Đo huyết áp mỗi lần khám thai; có máy ở nhà thì đo sau khi ngồi nghỉ 5 phút.',
        ],
        callout: { kind: 'warning', text: 'Đo lại vẫn từ 140/90: đi khám sản ngay trong ngày.' },
      },
      {
        heading: 'Chuẩn bị sẵn từ hôm nay',
        bullets: [
          'Lưu số 115 và số cấp cứu sản của bệnh viện dự sinh vào danh bạ khẩn cấp.',
          'Từ tuần 36, để sẵn túi giấy tờ (CCCD, BHYT, sổ khám) ở đầu giường.',
          'Thống nhất trước ai sẽ chở mẹ đi viện nếu có chuyện ban đêm.',
        ],
        callout: { kind: 'tip', text: 'Tab SOS có thẻ hành động riêng cho từng cờ đỏ thai kỳ.' },
        image: NEW.pregLaborBag,
        imageFallback: FB.pregnantMom,
        imageCaption: 'Giỏ đồ và giấy tờ để sẵn ở đầu giường.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_1_1_a',
        kindTag: 'Tình huống thực tế',
        image: NEW.pregPreeclampsia,
        imageFallback: FB.redflagDrill,
        imageCaption: 'Đau đầu dữ dội kèm hoa mắt ở tam cá nguyệt 3',
        question: 'Mẹ bầu 30 tuần đau đầu dữ dội từ chiều, nằm nghỉ không đỡ và thấy hoa mắt đom đóm. Xử trí nào đúng?',
        options: [
          no(
            'Uống thuốc giảm đau rồi đi ngủ, sáng mai khám sau',
            'Sai. Đau đầu kèm hoa mắt ở tuần 30 là cờ đỏ tiền sản giật; thuốc giảm đau che lấp triệu chứng và làm chậm cấp cứu.',
          ),
          ok(
            'Đo huyết áp ngay (nếu có máy) và tới cấp cứu sản khoa ngay trong đêm',
            'Đúng. Tiền sản giật có thể chuyển nhanh sang co giật sản giật; có co giật hoặc khó thở phải gọi 115 ngay.',
          ),
          no('Chờ tới lịch khám thai định kỳ tuần sau', 'Sai. Mọi dấu hiệu cờ đỏ đều không được chờ lịch khám định kỳ.'),
        ],
      },
      {
        id: 'q_th_1_1_b',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizPregEdema,
        imageFallback: NEW.pregPreeclampsia,
        imageCaption: 'Phân biệt phù chân sinh lý nhẹ với phù mặt – bàn tay đột ngột',
        question: 'Kiểu phù nào dưới đây ở mẹ bầu là dấu hiệu CỜ ĐỎ nghi tiền sản giật cần đi khám ngay?',
        options: [
          no(
            'Hơi nặng mắt cá chân vào cuối buổi chiều, kê cao chân ngủ qua đêm thì xẹp',
            'Đây thường là phù sinh lý do tử cung lớn chèn ép tĩnh mạch chân cuối ngày.',
          ),
          ok(
            'Sưng phù đột ngột ở mặt, mí mắt và hai bàn tay kèm đau vùng thượng vị (trên rốn)',
            'Đúng. Phù mặt – tay nhanh kèm đau thượng vị hoặc mờ mắt là dấu hiệu điển hình của tiền sản giật nặng.',
          ),
          no('Ngón chân hơi chật giày khi đứng lâu nhưng huyết áp bình thường', 'Phù nhẹ bàn chân khi đứng lâu không kèm tăng huyết áp thường lành tính.'),
        ],
      },
      {
        id: 'q_th_1_1_c',
        kindTag: 'Tình huống thực tế',
        image: NEW.pregBleedRest,
        imageFallback: FB.pregnantMom,
        imageCaption: 'Ra máu đỏ tươi trong thai kỳ: nằm nghiêng nghỉ và gọi cấp cứu sản',
        question: 'Mẹ bầu 32 tuần thấy ra máu âm đạo đỏ tươi dù bụng KHÔNG hề đau. Mẹ nên làm gì?',
        options: [
          no(
            'Không đau bụng thì chưa sao, đóng băng vệ sinh theo dõi ở nhà',
            'Sai. Nhau tiền đạo thường gây chảy máu đỏ tươi KHÔNG kèm đau bụng nhưng có thể mất máu ồ ạt rất nguy hiểm.',
          ),
          ok(
            'Nằm nghiêng nghỉ yên, giữ lại băng vệ sinh để bác sĩ ước lượng máu và đi cấp cứu sản ngay',
            'Đúng. Mọi trường hợp ra máu đỏ tươi trong nửa sau thai kỳ đều cần siêu âm và theo dõi tại bệnh viện ngay.',
          ),
          no('Ngâm nước lá ấm cho cầm máu rồi đi ngủ', 'Sai. Ngâm rửa làm tăng nguy cơ nhiễm trùng và trì hoãn cấp cứu.'),
        ],
      },
      {
        id: 'q_th_1_1_d',
        kindTag: 'Mốc cần nhớ',
        question: 'Chỉ số huyết áp nào của mẹ bầu (đo sau khi ngồi nghỉ 5 phút) được coi là ngưỡng tăng huyết áp cần đi khám sản ngay trong ngày?',
        options: [
          no('Từ 110/70 mmHg trở lên', '110/70 mmHg là mức huyết áp bình thường tốt ở phụ nữ mang thai.'),
          ok(
            'Từ 140/90 mmHg trở lên',
            'Đúng. Huyết áp tâm thu ≥ 140 hoặc tâm trương ≥ 90 mmHg từ tuần 20 trở đi cần bác sĩ sản khoa đánh giá tiền sản giật ngay.',
          ),
          no('Chỉ khi vượt quá 180/120 mmHg mới cần đi khám', 'Sai. Đợi tới 180/120 mmHg là cơn tăng huyết áp cấp cứu cực kỳ nguy hiểm cho mẹ và thai.'),
        ],
      },
      {
        id: 'q_th_1_1_e',
        kindTag: 'Tình huống thực tế',
        question: 'Dấu hiệu nào dưới đây KHÔNG phải cờ đỏ cần đi bệnh viện ngay lập tức?',
        options: [
          no('Nước rỉ ra liên tục từ âm đạo làm ướt quần lót, không nín lại được', 'Đây là cờ đỏ nghi rỉ ối — cần đi viện kiểm tra ngay.'),
          ok(
            'Thỉnh thoảng bụng căng cứng nhẹ 15–20 giây rồi tự mềm, không đều, nằm nghỉ là hết',
            'Đúng. Đó là cơn gò sinh lý Braxton Hicks. Chỉ khi gò đều, đau tăng dần hoặc trước tuần 37 mới là cờ đỏ.',
          ),
          no('Mẹ sốt 38,5°C kèm ớn lạnh và đau lưng bụng', 'Đây là cờ đỏ nhiễm trùng thai kỳ, phải đi viện ngay.'),
        ],
      },
      {
        id: 'q_th_1_1_f',
        kindTag: 'Tránh mẹo sai',
        question: 'Khi nào nguy cơ tiền sản giật của người mẹ hoàn toàn kết thúc?',
        options: [
          no('Ngay khoảnh khắc em bé vừa chào đời', 'Sai. Tiền sản giật hậu sản vẫn có thể khởi phát sau khi sinh.'),
          no('Sau 24 giờ đầu ở phòng hậu sản', 'Chưa đủ. Nhiều ca tiền sản giật muộn xuất hiện ở tuần thứ 1–2 sau sinh khi mẹ đã về nhà.'),
          ok(
            'Cần cảnh giác từ tuần thai 20 cho tới hết 6 tuần sau sinh',
            'Đúng. Trong 6 tuần đầu sau sinh, nếu mẹ đau đầu dữ dội, nhìn mờ hoặc huyết áp ≥ 140/90 vẫn phải đi cấp cứu ngay.',
          ),
        ],
      },
      {
        id: 'q_th_1_1_g',
        kindTag: 'Tình huống thực tế',
        image: NEW.pregLaborBag,
        imageFallback: FB.pregnantMom,
        question: 'Từ tuần thai thứ 36, giấy tờ nào quan trọng nhất cần để sẵn chung một túi ở đầu giường để đi viện ban đêm không bị quên?',
        options: [
          no('Chỉ cần mang theo điện thoại chụp ảnh siêu âm lần đầu', 'Thiếu kết quả xét nghiệm cuối thai kỳ sẽ làm chậm thủ tục xử trí lúc nhập viện.'),
          ok(
            'CCCD, thẻ BHYT, sổ khám thai và bản gốc các xét nghiệm gần nhất (máu, nước tiểu, liên cầu khuẩn GBS)',
            'Đúng. Kết quả GBS và xét nghiệm máu giúp bác sĩ kịp thời tiêm kháng sinh dự phòng truyền sang bé trong chuyển dạ.',
          ),
          no('Giấy khai sinh bản chính của bố mẹ', 'Không cần thiết cho thủ tục cấp cứu sản khoa.'),
        ],
      },
    ],
    relatedSosId: 'prf_preeclampsia',
    source: 'Bộ Y tế · WHO · BV Từ Dũ',
  },
  {
    id: 'th_preg_kick_left_side',
    topicId: 'topic_pregnancy',
    lessonNo: '1.2',
    title: 'Theo dõi cử động thai & Tư thế ngủ nghiêng trái',
    summary:
      'Từ tuần 28, cử động thai mỗi ngày là cách mẹ biết bé có khỏe không; ngủ nghiêng giúp máu tới nhau thai tốt hơn.',
    readMinutes: 3,
    heroImage: NEW.pregLeftSide,
    heroFallback: FB.pregnantMom,
    keyTakeaway:
      'Mỗi ngày đếm đủ 10 cử động trong 2 giờ; bé máy ít hẳn so với mọi ngày thì đi viện ngay, không chờ sáng.',
    sections: [
      {
        heading: 'Đếm cử động thai từ tuần 28',
        bullets: [
          'Chọn một lúc cố định bé hay máy (thường sau bữa tối), nằm nghiêng trái và tập trung đếm.',
          'Đạp, trườn, xoay, huých đều tính; nấc cụt thì không tính.',
          'Đủ 10 cử động trong vòng 2 giờ là ổn; nhiều mẹ đếm đủ chỉ trong khoảng 30 phút.',
          'Quan trọng hơn con số: nhớ "kiểu máy" quen thuộc của bé để nhận ra khi bé máy ít đi.',
        ],
        callout: {
          kind: 'danger',
          text: 'Quá 2 giờ chưa đủ 10 lần, hoặc bé im hẳn: đi viện đo tim thai ngay, kể cả ban đêm.',
        },
      },
      {
        heading: 'Vì sao nên ngủ nghiêng, ưu tiên bên trái',
        bullets: [
          'Từ tuần 28, nằm ngửa lâu khiến tử cung đè lên tĩnh mạch chủ dưới, giảm máu về tim mẹ và tới nhau thai.',
          'Nghiên cứu cho thấy bắt đầu giấc ngủ ở tư thế nằm ngửa từ tuần 28 làm tăng nguy cơ thai lưu; nằm nghiêng bên nào cũng an toàn hơn.',
          'Kẹp gối giữa hai đầu gối, kê gối sau lưng để không lăn ngửa.',
          'Tỉnh dậy thấy mình nằm ngửa thì không sao, chỉ cần nghiêng lại.',
        ],
        callout: { kind: 'tip', text: 'Quan trọng nhất là tư thế lúc bắt đầu ngủ, kể cả giấc ngủ trưa.' },
        image: FB.pregnantMom,
        imageFallback: FB.heroFamily,
        imageCaption: 'Nằm nghiêng, kẹp gối giữa hai đầu gối.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_1_2_a',
        kindTag: 'Tình huống thực tế',
        image: NEW.pregLeftSide,
        imageFallback: FB.pregnantMom,
        question: 'Tuần 33, tối nay mẹ thấy bé máy yếu và thưa hẳn so với mọi ngày (2 tiếng chỉ thấy 4 cử động nhẹ). Mẹ nên làm gì ngay?',
        options: [
          no(
            'Ăn đồ ngọt, uống nước đá lạnh để "đánh thức" bé rồi nằm đếm tiếp',
            'Sai. Nước đá hay đồ ngọt không loại trừ được suy thai và làm mất thời gian vàng cấp cứu.',
          ),
          no('Đi ngủ sớm cho khỏe, sáng mai dậy đếm lại', 'Sai. Tuyệt đối không chờ tới sáng khi thai máy giảm hoặc ngừng máy.'),
          ok(
            'Đi bệnh viện sản đo tim thai (monitoring) ngay trong đêm',
            'Đúng. Thai máy giảm rõ rệt là tín hiệu cầu cứu sớm của em bé, kiểm tra ngay trong đêm có thể cứu sống bé.',
          ),
        ],
      },
      {
        id: 'q_th_1_2_b',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizPregSupineVsLeft,
        imageFallback: NEW.pregLeftSide,
        imageCaption: 'So sánh nằm ngửa thẳng lưng (✕) và nằm nghiêng kẹp gối (✓)',
        question: 'Từ tuần thai thứ 28 trở đi, vì sao mẹ bầu được khuyên bắt đầu giấc ngủ ở tư thế nằm nghiêng (ưu tiên bên trái) thay vì nằm ngửa phẳng?',
        options: [
          no('Vì nằm ngửa làm dây rốn bị quấn cổ bé', 'Sai. Tư thế ngủ của mẹ không gây dây rốn quấn cổ.'),
          ok(
            'Nằm ngửa lâu khiến tử cung nặng đè lên tĩnh mạch chủ dưới, làm giảm máu về tim mẹ và giảm tưới máu nhau thai',
            'Đúng. Nằm nghiêng (nhất là nghiêng trái, kẹp gối giữa hai đầu gối) giải phóng tĩnh mạch chủ, giúp máu nuôi thai tối ưu.',
          ),
          no('Vì nằm nghiêng mới nghe được nhịp tim của bé', 'Không phải lý do y khoa.',),
        ],
      },
      {
        id: 'q_th_1_2_c',
        kindTag: 'Mốc cần nhớ',
        question: 'Khi đếm cử động thai hằng ngày từ tuần 28, hiện tượng nào dưới đây KHÔNG được tính là một lần thai máy?',
        options: [
          no('Bé trườn dài hoặc xoay người trong bụng', 'Có tính. Đạp, trườn, cuộn, xoay, huých tay đều là cử động thai tốt.'),
          ok(
            'Những nhịp giật nhẹ đều đặn vài giây một lần do bé nấc cụt',
            'Đúng. Nấc cụt là phản xạ cơ hoành tự nhiên, không tính vào 10 cử động chủ động của thai.',
          ),
          no('Bé huých nhẹ vào thành bụng sau bữa tối', 'Có tính là một cử động thai.'),
        ],
      },
      {
        id: 'q_th_1_2_d',
        kindTag: 'Tình huống thực tế',
        question: 'Nửa đêm mẹ bầu tuần 35 giật mình tỉnh giấc và phát hiện mình đang nằm ngửa. Mẹ nên xử lý thế nào?',
        options: [
          no('Hoảng hốt đi bệnh viện cấp cứu ngay dù thai vẫn đạp tốt', 'Không cần hoảng sợ nếu mẹ khỏe và bé vẫn cử động bình thường.'),
          ok(
            'Bình tĩnh xoay người lại sang tư thế nằm nghiêng, kê thêm gối sau lưng để đỡ lăn ngửa rồi ngủ tiếp',
            'Đúng. Các nghiên cứu RCOG cho thấy tư thế lúc BẮT ĐẦU chìm vào giấc ngủ là quan trọng nhất; thức giấc thấy ngửa chỉ cần nghiêng lại.',
          ),
          no('Phải thức trắng luôn tới sáng để giữ tư thế', 'Sai. Mẹ mất ngủ sẽ kiệt sức không cần thiết.'),
        ],
      },
      {
        id: 'q_th_1_2_e',
        kindTag: 'Tránh mẹo sai',
        question: 'Nhận định nào dưới đây là SAI LẦM phổ biến về cử động thai cuối thai kỳ (tuần 37–40)?',
        options: [
          ok(
            '"Gần sinh chật bụng nên bé đạp ít hẳn đi là chuyện bình thường"',
            'Đúng đây là quan niệm SAI nguy hiểm! Cuối thai kỳ kiểu cử động có thể chuyển từ đạp mạnh sang trườn/cuộn, nhưng TẦN SUẤT cử động KHÔNG ĐƯỢC GIẢM.',
          ),
          no('"Mỗi em bé có khung giờ thức – ngủ riêng trong bụng mẹ"', 'Đây là nhận định đúng; chu kỳ ngủ của thai thường kéo dài 20–40 phút.'),
          no('"Sau bữa tối thường là lúc dễ đếm cử động thai nhất"', 'Đây là nhận định đúng và thuận tiện cho mẹ.'),
        ],
      },
      {
        id: 'q_th_1_2_f',
        kindTag: 'Mốc cần nhớ',
        question: 'Mốc chuẩn khi mẹ nằm yên theo dõi cử động thai hằng ngày là bao nhiêu?',
        options: [
          no('Ít nhất 2 cử động trong cả một ngày', 'Quá ít — chỉ 2 lần/ngày là dấu hiệu giảm cử động thai nghiêm trọng.'),
          ok(
            'Đạt tối thiểu 10 cử động trong vòng dưới 2 giờ (thực tế nhiều bé đạt chỉ sau 15–30 phút)',
            'Đúng. Nếu quá 2 giờ chưa đủ 10 cử động, hoặc thấy bé yếu hẳn so với mọi ngày dù đủ số lần, cần đi viện đo tim thai ngay.',
          ),
          no('Phải đếm liên tục suốt 12 giờ không nghỉ mỗi ngày', 'Không cần thiết và gây căng thẳng cho mẹ.'),
        ],
      },
      {
        id: 'q_th_1_2_g',
        kindTag: 'Tránh mẹo sai',
        question: 'Mẹ bầu mua máy nghe tim thai cầm tay tại nhà. Khi thấy bé im ắng ít đạp hẳn, mẹ tự dò thấy có tiếng đập nên yên tâm ở nhà. Đúng hay sai?',
        options: [
          no('Đúng, còn nghe tiếng đập nghĩa là bé hoàn toàn khỏe mạnh', 'Sai nghiêm trọng! Máy cầm tay dễ bắt nhầm mạch máu của mẹ với tim thai và không đánh giá được suy thai.'),
          ok(
            'Sai — tuyệt đối không dùng máy nghe tim thai tại nhà để tự trấn an khi thai máy ít; phải tới viện đo CTG chuyên dụng',
            'Đúng. NHS và RCOG cảnh báo nhiều ca lỡ thời gian vàng vì nghe nhầm mạch động mạch chậu của mẹ.',
          ),
          no('Đúng nếu đo đủ 3 lần cách nhau 10 phút', 'Vẫn sai. Chỉ biểu đồ tim thai – cơn gò (CTG) tại bệnh viện mới đánh giá được sức khỏe thai.'),
        ],
      },
    ],
    relatedSosId: 'prf_kick',
    source: 'ACOG · RCOG · BV Phụ sản Trung ương',
  },
  {
    id: 'th_preg_labor_511',
    topicId: 'topic_pregnancy',
    lessonNo: '1.3',
    title: 'Phân biệt gò giả với chuyển dạ thật (5-1-1) & Vỡ ối',
    summary: 'Biết khi nào ở nhà nghỉ, khi nào xách giỏ đi sinh, và phải làm gì ngay khi vỡ ối.',
    readMinutes: 4,
    heroImage: NEW.pregLaborBag,
    heroFallback: FB.pregnantMom,
    keyTakeaway:
      'Cơn gò cách nhau ≤ 5 phút, mỗi cơn khoảng 1 phút, đều như vậy suốt 1 giờ (5-1-1): xách giỏ đi sinh. Vỡ ối thì đi viện ngay, không chờ đau.',
    sections: [
      {
        heading: 'Gò giả hay chuyển dạ thật?',
        bullets: [
          'Gò giả: không đều, không mạnh dần, đỡ khi đổi tư thế, đi lại hoặc nghỉ.',
          'Chuyển dạ thật: cơn gò đều, ngày càng dày, dài và đau hơn, không đỡ khi nghỉ; đau lan từ lưng ra trước bụng.',
          'Bấm giờ từ lúc bắt đầu cơn này tới lúc bắt đầu cơn sau; người đi cùng bấm hộ mẹ.',
        ],
        callout: {
          kind: 'warning',
          text: 'Con thứ 2 trở lên, từng mổ lấy thai hoặc nhà xa viện: đi sớm hơn mốc 5-1-1. Gò đều trước tuần 37: đi viện ngay.',
        },
      },
      {
        heading: 'Khi vỡ ối',
        bullets: [
          'Ghi giờ vỡ ối và màu nước ối; đệm băng vệ sinh sạch, không thụt rửa, không ngâm bồn.',
          'Ối vỡ ồ ạt: nằm xuống, kê gối cho mông cao hơn vai, nhờ người đưa đi viện.',
          'Thấy dây rốn sa ra: gọi 115, nằm nghiêng trái và kê gối cao dưới hông như hình (hoặc quỳ chống gối, áp ngực xuống nệm) suốt lúc chờ xe; không chạm, không đẩy dây rốn vào.',
          'Nước ối xanh, nâu, có mùi hôi hoặc lẫn máu, hay vỡ ối trước tuần 37: đi viện ngay.',
        ],
        callout: {
          kind: 'danger',
          text: 'Sa dây rốn là cấp cứu tính bằng phút: gọi 115 và giữ hông cao hơn ngực suốt lúc chờ.',
        },
        image: NEW.pregWaterBreak,
        imageFallback: FB.redflagDrill,
        imageCaption: 'Nằm nghiêng trái, kê gối cao dưới hông, bật loa ngoài gọi 115.',
      },
      {
        heading: 'Giỏ đồ đi sinh để sẵn từ tuần 36',
        bullets: [
          'Giấy tờ: CCCD của hai vợ chồng, thẻ BHYT, sổ khám, kết quả xét nghiệm (nhất là GBS).',
          'Đồ mẹ: băng vệ sinh sau sinh, quần lót giấy, áo mở cúc trước.',
          'Đồ bé: tã sơ sinh, khăn xô, 2–3 bộ quần áo, mũ, bao tay, bao chân.',
        ],
        image: FB.swaddleTowel,
        imageFallback: FB.lessonBeBe,
        imageCaption: 'Khăn xô, quần áo sơ sinh giặt sạch sẵn.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_1_3_a',
        kindTag: 'Mốc cần nhớ',
        image: NEW.pregLaborBag,
        imageFallback: FB.pregnantMom,
        question: 'Mẹ mang thai con đầu lòng tuần 39: cơn gò xuất hiện cách nhau ~5 phút, mỗi cơn kéo dài gần 1 phút, đều đặn suốt 1 giờ qua. Đây là dấu hiệu gì?',
        options: [
          no('Gò giả Braxton Hicks, uống nước ấm nằm nghỉ sẽ hết', 'Sai. Gò giả thưa, không đều và giảm khi nghỉ; gò đều 5-1-1 là chuyển dạ thật.'),
          ok('Đạt quy tắc 5-1-1 của chuyển dạ thật: xách giỏ giấy tờ nhờ người thân đưa tới viện sinh', 'Đúng. Mẹ không tự lái xe khi đang có cơn gò chuyển dạ.'),
          no('Phải đợi tới khi 1 phút gò 1 lần mới đi viện', 'Sai. Đợi tới 1 phút/cơn rất dễ đẻ rơi nguy hiểm trên đường đi.'),
        ],
      },
      {
        id: 'q_th_1_3_b',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.pregWaterBreak,
        imageFallback: FB.redflagDrill,
        imageCaption: 'Tư thế kê cao hông hơn ngực chờ xe 115 khi nghi sa dây rốn',
        question: 'Ngay sau khi nước ối vỡ ồ ạt, mẹ cảm giác hoặc nhìn thấy có đoạn dây rốn sa ra ngoài. Phải làm gì ngay lập tức?',
        options: [
          no(
            'Rửa tay sạch rồi nhẹ nhàng nhét dây rốn trở lại âm đạo trước khi đi',
            'Tuyệt đối cấm! Chạm hoặc đẩy dây rốn làm mạch máu dây rốn co thắt đột ngột, cắt nguồn oxy của bé.',
          ),
          ok(
            'Gọi 115 ngay, nằm nghiêng trái kê 2 gối dày nâng hông cao hẳn hơn ngực (hoặc quỳ chống gối áp ngực xuống nệm) giữ nguyên chờ xe 115',
            'Đúng. Nâng cao hông giúp trọng lực kéo đầu thai lùi khỏi cổ tử cung, tránh đè bẹp dây rốn trong lúc chờ xe cấp cứu.',
          ),
          no(
            'Ngồi sau xe máy nhờ chồng chở phóng nhanh tới bệnh viện',
            'Sai. Tư thế ngồi thẳng làm đầu thai tì đè trực tiếp làm nghẹt hoàn toàn dây rốn chỉ trong vài phút.',
          ),
        ],
      },
      {
        id: 'q_th_1_3_c',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizAmnioticColor,
        imageFallback: NEW.pregWaterBreak,
        imageCaption: 'So sánh màu dịch ối bình thường và dịch ối xanh rêu/nâu đục',
        question: 'Tuần 38, mẹ thấy nước rỉ ra ướt băng lót có màu XANH RÊU ĐỤC hoặc NÂU SẪM nhưng bụng chưa đau. Mẹ cần làm gì?',
        options: [
          no('Ở nhà tắm gội sạch sẽ, chờ khi nào đau bụng đều 5-1-1 mới đi', 'Sai nguy hiểm! Vỡ ối (nhất là ối xanh/nâu) không bao giờ được chờ cơn đau bụng.'),
          no('Thụt rửa âm đạo cho sạch màu xanh rồi theo dõi tiếp', 'Sai. Thụt rửa khi đã vỡ màng ối đưa thẳng vi khuẩn lên buồng ối gây nhiễm trùng sơ sinh.'),
          ok(
            'Lót băng sạch, ghi giờ vỡ ối và đi bệnh viện sản NGAY LẬP TỨC vì nước ối xanh báo hiệu thai có thể suy và đi phân su trong bụng',
            'Đúng. Bác sĩ cần nghe tim thai cấp cứu và xử trí tránh hội chứng hít phân su cho bé.',
          ),
        ],
      },
      {
        id: 'q_th_1_3_d',
        kindTag: 'Tình huống thực tế',
        question: 'Trường hợp nào dưới đây mẹ bầu phải đi viện NGAY khi thấy cơn gò đều mà KHÔNG ĐƯỢC CHỜ đủ mốc 5-1-1?',
        options: [
          no('Thai 39 tuần con đầu lòng, nhà cách bệnh viện 10 phút, thai máy tốt, chưa vỡ ối', 'Trường hợp này có thể theo dõi quy tắc 5-1-1 tại nhà nếu không có cờ đỏ.'),
          ok(
            'Thai mới 34 tuần (dưới 37 tuần), hoặc mẹ sinh con thứ 2 trở lên / từng mổ đẻ cũ / nhà xa viện',
            'Đúng. Gò đều trước 37 tuần là dọa sinh non cần cắt cơn gò sớm; còn sinh lần 2+ cổ tử cung mở nhanh hơn rất nhiều.',
          ),
          no('Mẹ mới thấy căng bụng nhẹ 1 lần duy nhất sau khi leo cầu thang', 'Đó chỉ là gò sinh lý thoáng qua, nằm nghỉ sẽ hết.'),
        ],
      },
      {
        id: 'q_th_1_3_e',
        kindTag: 'Mốc cần nhớ',
        question: 'Cách bấm đồng hồ tính "khoảng cách 5 phút" giữa các cơn gò chuyển dạ được tính từ thời điểm nào tới thời điểm nào?',
        options: [
          no('Từ lúc HẾT cơn gò trước tới lúc BẮT ĐẦU cơn gò sau', 'Sai cách tính chuẩn sản khoa — dễ làm mẹ tưởng cơn gò còn thưa hơn thực tế.'),
          ok(
            'Từ lúc BẮT ĐẦU cơn gò trước tới lúc BẮT ĐẦU cơn gò kế tiếp',
            'Đúng. Ví dụ cơn 1 bắt đầu lúc 20:00, kéo dài 1 phút (hết lúc 20:01), cơn 2 bắt đầu lúc 20:05 → khoảng cách là đúng 5 phút.',
          ),
          no('Từ đỉnh đau nhất của cơn 1 tới lúc hết cơn 2', 'Sai cách đo.'),
        ],
      },
      {
        id: 'q_th_1_3_f',
        kindTag: 'Tránh mẹo sai',
        question: 'Khi nghi ngờ rỉ ối hoặc vỡ ối tại nhà, hành động nào dưới đây bị NGHIÊM CẤM?',
        options: [
          no('Đóng băng vệ sinh sạch để theo dõi màu và lượng nước chảy ra', 'Đây là việc làm đúng và giúp bác sĩ đánh giá chính xác.'),
          ok(
            'Ngâm mình trong bồn tắm nước ấm hoặc nhét tampon vào âm đạo để cầm nước ối',
            'Đúng — hai việc này bị cấm tuyệt đối vì màng ối đã rách không còn hàng rào chắn khuẩn, ngâm bồn hay nhét tampon gây nhiễm trùng ối.',
          ),
          no('Ghi lại chính xác giờ bắt đầu thấy nước chảy ra', 'Đây là thông tin rất quan trọng bác sĩ sẽ hỏi đầu tiên khi nhập viện.'),
        ],
      },
      {
        id: 'q_th_1_3_g',
        kindTag: 'Tình huống thực tế',
        question: 'Làm sao phân biệt nhanh rỉ nước ối với són tiểu sinh lý ở tháng cuối thai kỳ?',
        options: [
          no('Nước ối luôn có màu đỏ tươi còn nước tiểu màu vàng', 'Sai. Nước ối bình thường trong suốt hoặc hơi trắng đục lợn cợn chất gây.'),
          ok(
            'Nước ối rỉ ra tự nhiên không kìm/nín lại được, không mùi khai như nước tiểu — nhưng nếu phân vân không chắc chắn vẫn phải đi viện thử giấy quỳ/khám ngay',
            'Đúng. Tuyệt đối không tự đoán mò ở nhà vì rỉ ối kéo dài quá 12–18 giờ làm tăng mạnh nguy cơ nhiễm khuẩn sơ sinh.',
          ),
          no('Chỉ vỡ ối mới ướt sũng còn rỉ ối không làm ẩm quần lót', 'Sai. Rỉ ối rỉ rả từng ít một vẫn làm ẩm ướt liên tục đáy quần.'),
        ],
      },
      {
        id: 'q_th_1_3_h',
        kindTag: 'Mốc cần nhớ',
        question: 'Xét nghiệm GBS (liên cầu khuẩn nhóm B) làm ở tuần 36–37 có ý nghĩa gì khi mẹ nhập viện chuyển dạ hoặc vỡ ối?',
        options: [
          no('Để quyết định bắt buộc phải mổ lấy thai', 'Sai. Dương tính GBS vẫn sinh thường được bình thường.'),
          ok(
            'Nếu GBS dương tính, bác sĩ sẽ truyền kháng sinh dự phòng cho mẹ ngay khi chuyển dạ/vỡ ối để bảo vệ bé khỏi nhiễm trùng huyết và viêm màng não sơ sinh',
            'Đúng. Vì vậy mẹ dương tính GBS khi vỡ ối hoặc bắt đầu đau đẻ cần tới viện sớm để kịp truyền kháng sinh đủ giờ.',
          ),
          no('Chỉ để chọn loại sữa cho bé sau sinh', 'Không liên quan tới xét nghiệm GBS.'),
        ],
      },
    ],
    relatedSosId: 'prf_labor',
    source: 'Bộ Y tế · BV Phụ sản Trung ương · ACOG',
  },

  // ======================= CĐ 2: PHÂN, TÃ & TIÊU HÓA =======================
  {
    id: 'th_stool_colors',
    topicId: 'topic_stool_diaper',
    lessonNo: '2.1',
    title: 'Đọc vị 6 màu phân sơ sinh (Nhận biết sớm tắc mật)',
    summary:
      '3 màu bình thường và 3 màu cần đưa bé đi khám sớm. Phân trắng bạc là dấu hiệu tắc mật bẩm sinh, phát hiện trước 60 ngày tuổi giúp bé được mổ kịp.',
    readMinutes: 3,
    heroImage: NEW.stool6Colors,
    heroFallback: FB.diaper,
    keyTakeaway:
      'Phân trắng bạc, nhạt màu như phấn: chụp ảnh tã và đưa bé đi khám nhi ngay trong ngày, không chờ phân tự đổi màu.',
    stoolColorInteractive: true,
    sections: [
      {
        heading: '3 màu bình thường',
        bullets: [
          'Vàng hoa cải, lợn cợn hạt nhỏ: điển hình ở bé bú mẹ.',
          'Xanh rêu, xanh lá: thường lành tính, gặp khi bé bú nhiều sữa đầu cữ hoặc uống sắt.',
          'Nâu vàng sệt: hay gặp ở bé bú sữa công thức hoặc đã ăn dặm.',
          '3–5 ngày đầu bé đi phân su đen xanh, dính: bình thường, sau đó chuyển dần sang vàng.',
        ],
        callout: { kind: 'tip', text: 'Bấm vào từng ô màu để xem ý nghĩa và việc cần làm.' },
      },
      {
        heading: '3 màu cần đi khám sớm',
        bullets: [
          'Trắng bạc, xám nhạt như phấn hoặc vàng rất nhạt: nghi tắc đường mật bẩm sinh, nhất là khi bé còn vàng da sau 2 tuần tuổi.',
          'Đỏ tươi, lẫn tia máu hoặc nhầy máu: có thể do nứt hậu môn, dị ứng đạm sữa bò, nhiễm khuẩn hoặc lồng ruột.',
          'Đen như hắc ín sau ngày thứ 5: nghi chảy máu đường tiêu hóa trên.',
        ],
        callout: {
          kind: 'danger',
          text: 'Phân máu kèm khóc thét từng cơn, nôn, bụng chướng: nghi lồng ruột, đi cấp cứu ngay.',
        },
      },
      {
        heading: 'Chụp ảnh tã gửi bác sĩ',
        bullets: [
          'Chụp dưới ánh sáng ban ngày, không bật đèn vàng, không dùng bộ lọc màu.',
          'Đặt tã cạnh tờ giấy trắng để bác sĩ so màu chính xác.',
          'Mang theo ảnh vài lần đi tiêu gần nhất khi đi khám.',
        ],
        image: FB.diaper,
        imageFallback: FB.babyCheck,
        imageCaption: 'Thấy màu lạ: giữ lại tã hoặc chụp ảnh ngay.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_2_1_a',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.stool6Colors,
        imageFallback: FB.diaper,
        imageCaption: 'Đối chiếu màu phân trong tã dưới ánh sáng tự nhiên',
        question: 'Bé 3 tuần tuổi còn vàng da, mấy hôm nay đi phân nhạt màu trắng xám như phấn hoặc đất sét. Bố mẹ cần làm gì ngay?',
        options: [
          no(
            'Bế bé ra phơi nắng sáng thêm vài tuần cho tan vàng da',
            'Sai nguy hiểm! Vàng da kéo dài sau 2 tuần kèm phân bạc màu là dấu hiệu đặc trưng của teo/tắc đường mật bẩm sinh; phơi nắng không chữa được.',
          ),
          ok(
            'Chụp ảnh tã dưới ánh sáng ban ngày và đưa bé đi khám chuyên khoa Nhi ngay trong ngày',
            'Đúng. Tắc mật bẩm sinh cần phẫu thuật Kasai càng sớm càng tốt (thời gian vàng trước 60 ngày tuổi) để cứu lá gan của bé.',
          ),
          no('Tự đổi sang loại sữa khác cho phân vàng trở lại', 'Sai. Đổi sữa không giải quyết được tắc mật và làm trễ chẩn đoán.'),
        ],
      },
      {
        id: 'q_th_2_1_b',
        kindTag: 'Tình huống thực tế',
        question: 'Màu và tính chất phân nào dưới đây là HOÀN TOÀN BÌNH THƯỜNG ở bé 1 tháng tuổi bú mẹ hoàn toàn?',
        options: [
          no('Đen sệt dính như nhựa đường (hắc ín)', 'Không bình thường ở trẻ 1 tháng! Phân su đen chỉ bình thường trong 3–5 ngày đầu sau sinh; sau đó phân đen là nghi xuất huyết tiêu hóa.'),
          no('Trắng bệch như vôi hoặc vàng cực nhạt', 'Không bình thường — cần khám loại trừ tắc mật ngay.'),
          ok('Vàng tươi như hoa cải, hơi sệt lỏng và lợn cợn hạt nhỏ', 'Đúng. Đây là phân chuẩn của trẻ bú sữa mẹ hoàn toàn.'),
        ],
      },
      {
        id: 'q_th_2_1_c',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 6 tháng tuổi đột ngột khóc thét từng cơn ưỡn người, nôn ói, sau đó đi tiêu ra phân NHẦY HỒNG / ĐỎ NHƯ MÁU CÁ. Bố mẹ phải xử trí thế nào?',
        options: [
          no('Cho uống men tiêu hóa tại nhà theo dõi tới hôm sau', 'Sai nguy hiểm! Để trễ vài giờ có thể gây hoại tử đoạn ruột bị lồng.'),
          ok(
            'Đưa bé đi cấp cứu bệnh viện ngay lập tức vì đây là tam chứng điển hình của LỒNG RUỘT CẤP',
            'Đúng. Siêu âm bụng sớm giúp tháo lồng bằng hơi nhẹ nhàng, tránh phải phẫu thuật cắt ruột.',
          ),
          no('Xoa dầu nóng lên bụng cho bé đỡ đau', 'Sai. Không bôi dầu nóng hay đè ấn mạnh lên bụng trẻ nghi lồng ruột.'),
        ],
      },
      {
        id: 'q_th_2_1_d',
        kindTag: 'Mốc cần nhớ',
        question: 'Phân su màu đen ánh xanh sẫm của trẻ mới sinh thường chuyển dần sang màu vàng sau mấy ngày đầu?',
        options: [
          no('Chỉ xuất hiện đúng 1 lần duy nhất lúc lọt lòng', 'Chưa đúng; bé thường đi phân su trong 2–3 ngày đầu.'),
          ok(
            'Trong khoảng 3–5 ngày đầu sau sinh khi sữa mẹ về nhiều hơn',
            'Đúng. Từ ngày thứ 5 trở đi phân chuyển vàng; nếu quá ngày 5 vẫn đen hắc ín thì cần đi khám ngay.',
          ),
          no('Kéo dài suốt hết 2 tháng đầu đời', 'Sai. Sau tuần đầu mà phân đen như hắc ín là bất thường.'),
        ],
      },
      {
        id: 'q_th_2_1_e',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 2 tháng tuổi bú mẹ hoàn toàn, không sốt, vẫn bú khỏe và cười tươi nhưng hôm nay tã có phân màu XANH RÊU. Điều này thường do đâu?',
        options: [
          no('Chắc chắn bé bị nhiễm trùng đường ruột nặng phải uống kháng sinh ngay', 'Sai. Tuyệt đối không tự dùng kháng sinh khi bé vẫn khỏe mạnh, không sốt, không nhầy máu.'),
          ok(
            'Thường lành tính (ví dụ bé bú nhiều sữa đầu giàu lactose hơn sữa cuối béo, hoặc mẹ ăn nhiều rau xanh / uống sắt)',
            'Đúng. Mẹ chỉ cần cho bé bú cạn hết một bên ngực rồi mới đổi bên để bé nhận đủ sữa cuối giàu chất béo.',
          ),
          no('Do bé bị tắc đường mật bẩm sinh', 'Sai. Tắc mật làm phân mất sắc tố mật nên có màu trắng bạc/xám nhạt chứ không phải xanh rêu.'),
        ],
      },
      {
        id: 'q_th_2_1_f',
        kindTag: 'Tránh mẹo sai',
        image: FB.diaper,
        imageFallback: FB.babyCheck,
        question: 'Khi muốn chụp ảnh tã phân của bé để cho bác sĩ xem, cách chụp nào dưới đây giúp bác sĩ nhìn đúng màu nhất?',
        options: [
          no('Chụp dưới bóng đèn ngủ màu vàng cam ban đêm hoặc bật filter làm nét ảnh', 'Sai. Đèn vàng biến phân trắng bạc thành màu vàng giả, rất dễ làm sai lệch chẩn đoán tắc mật!'),
          ok(
            'Chụp dưới ánh sáng trắng tự nhiên ban ngày, tắt filter, đặt cạnh một tờ giấy trắng hoặc viền tã trắng để cân bằng màu',
            'Đúng. Viền giấy trắng giúp bác sĩ đối chiếu độ nhạt màu của phân chính xác ngay trên ảnh.',
          ),
          no('Đợi 5–6 tiếng cho tã khô hẳn rồi mới chụp', 'Sai. Phân để lâu ngoài không khí bị oxy hóa đổi sang màu xanh/sẫm khác lúc mới đi.'),
        ],
      },
      {
        id: 'q_th_2_1_g',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 8 tháng đang uống siro bổ sung sắt theo đơn bác sĩ, đi phân màu xanh đen sẫm nhưng bé vẫn ăn ngủ ngoan, không nôn, không quấy. Bố mẹ nên làm gì?',
        options: [
          no('Hoảng hốt gọi xe cấp cứu 115 ngay vì xuất huyết dạ dày', 'Khi đang uống sắt, sắt không hấp thu hết làm phân sẫm xanh đen là hiện tượng sinh lý quen thuộc.'),
          ok(
            'Bình tĩnh tiếp tục theo dõi và hỏi lại bác sĩ trong lần khám nếu băn khoăn (chỉ đi khám gấp nếu bé nôn máu, mệt lả, phân đen lỏng khẳn mùi tanh)',
            'Đúng. Phân sẫm màu do uống sắt khác với phân đen hắc ín tanh khẳn của xuất huyết tiêu hóa.',
          ),
          no('Tự ý vứt bỏ thuốc sắt bác sĩ kê', 'Sai. Không tự ý ngưng phác đồ điều trị thiếu máu thiếu sắt khi chưa hỏi bác sĩ.'),
        ],
      },
    ],
    source: 'Bộ Y tế · Bệnh viện Nhi Trung ương · AAP',
  },
  {
    id: 'th_wet_diaper_skin',
    topicId: 'topic_stool_diaper',
    lessonNo: '2.2',
    title: 'Đếm tã ướt biết bé bú đủ & Chăm da vùng tã',
    summary: 'Số tã ướt là cách đơn giản nhất để biết bé bú đủ sữa mẹ; lau đúng chiều và để da khô thoáng giúp ngừa hăm.',
    readMinutes: 3,
    heroImage: NEW.wetDiaperCount,
    heroFallback: FB.diaper,
    keyTakeaway:
      'Từ ngày thứ 5 sau sinh, bé cần ít nhất 6 tã ướt mỗi ngày, nước tiểu trong hoặc vàng nhạt. Ít hơn là dấu hiệu bé bú chưa đủ.',
    sections: [
      {
        heading: 'Mốc tã ướt theo ngày tuổi',
        bullets: [
          'Ngày 1–2: khoảng 1–2 tã ướt; mỗi ngày sau tăng thêm khoảng 1 tã.',
          'Từ ngày 5: ít nhất 6 tã ướt nặng mỗi ngày, nước tiểu trong hoặc vàng nhạt.',
          'Bé bú mẹ: phân chuyển từ su đen sang vàng vào khoảng ngày 4–5.',
          'Bé thường lấy lại cân nặng lúc sinh trong khoảng 10–14 ngày.',
        ],
        callout: {
          kind: 'warning',
          text: 'Sau ngày 5 mà ít hơn 6 tã ướt, nước tiểu vàng sẫm, môi khô, thóp lõm hoặc bé li bì: đi khám trong ngày.',
        },
      },
      {
        heading: 'Chăm da vùng tã ngừa hăm',
        bullets: [
          'Thay tã ngay khi ướt hoặc có phân; trẻ sơ sinh thường cần 8–10 tã mỗi ngày.',
          'Bé gái lau từ trước ra sau; dùng nước ấm, khăn mềm, thấm khô rồi mới mặc tã.',
          'Để mông bé thoáng vài phút mỗi lần thay; da đỏ thì bôi lớp kem có kẽm oxit.',
          'Cài tã vừa vặn, không quá chặt; rốn chưa rụng thì gấp mép tã xuống dưới rốn.',
        ],
        callout: { kind: 'tip', text: 'Hăm có mụn mủ, loét, hoặc không đỡ sau 3 ngày: đi khám (có thể nhiễm nấm).' },
        image: FB.diaper,
        imageFallback: FB.babyCheck,
        imageCaption: 'Chọn tã sơ sinh có rãnh rốn.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_2_2_a',
        kindTag: 'Tình huống thực tế',
        image: NEW.wetDiaperCount,
        imageFallback: FB.diaper,
        imageCaption: 'Theo dõi số lượng tã ướt nặng mỗi 24 giờ',
        question: 'Bé 7 ngày tuổi bú mẹ, suốt 24 giờ hôm nay chỉ thay được 3 tã ướt nhẹ, nước tiểu vàng sẫm và môi hơi khô. Nhận định nào đúng?',
        options: [
          no(
            'Bình thường vì trẻ sơ sinh ngủ nhiều nên ít đi tiểu',
            'Sai. Từ ngày thứ 5 sau sinh bé cần tối thiểu 6 tã ướt nặng/ngày; chỉ 3 tã vàng sẫm là dấu hiệu thiếu nước/bú chưa đủ.',
          ),
          ok(
            'Bé đang bú chưa đủ lượng sữa: cần cho bú tích cực hơn, kiểm tra khớp ngậm và đưa bé đi khám ngay trong ngày',
            'Đúng. Đếm tã ướt là thước đo khách quan nhất để phát hiện sớm mất nước và vàng da tăng nặng ở trẻ sơ sinh.',
          ),
          no(
            'Pha thêm 50 ml nước lọc ấm cho bé uống bù',
            'Sai. Trẻ dưới 6 tháng bú mẹ hoàn toàn không uống nước lọc (dễ làm loãng natri máu và làm bé no giả bỏ bú sữa).',
          ),
        ],
      },
      {
        id: 'q_th_2_2_b',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizDiaperWipe,
        imageFallback: FB.diaper,
        imageCaption: 'Lau một chiều từ trước ra sau và tránh bụi phấn rôm',
        question: 'Thao tác vệ sinh vùng mặc tã nào dưới đây là ĐÚNG CHUẨN Y KHOA cho bé (đặc biệt là bé gái)?',
        options: [
          ok(
            'Lau nhẹ bằng bông/khăn ẩm ấm một chiều từ trước ra sau, thấm khô thoáng vài phút rồi bôi lớp mỏng kem kẽm oxit',
            'Đúng. Lau từ trước ra sau ngăn vi khuẩn E. coli từ hậu môn xâm nhập gây nhiễm trùng đường tiểu.',
          ),
          no(
            'Lau ngược từ hậu môn kéo lên phía trước cho tiện tay',
            'Sai. Đây là nguyên nhân hàng đầu gây viêm đường tiết niệu ở bé gái nhỏ.',
          ),
          no(
            'Rắc thật nhiều phấn rôm bột lên vùng bẹn đang ướt',
            'Sai. Bột phấn bay vào phổi gây hại đường hô hấp của bé và vón cục ẩm ở nếp gấp làm hăm nặng hơn.',
          ),
        ],
      },
      {
        id: 'q_th_2_2_c',
        kindTag: 'Mốc cần nhớ',
        question: 'Từ ngày thứ 5 sau sinh trở đi, một em bé bú đủ sữa cần đạt tối thiểu bao nhiêu tã ướt nặng trong 24 giờ?',
        options: [
          no('Chỉ cần 1–2 tã ướt mỗi ngày', '1–2 tã chỉ phù hợp trong 1–2 ngày đầu tiên mới sinh khi sữa non còn ít.'),
          ok(
            'Ít nhất 6 tã ướt nặng mỗi ngày, nước tiểu trong hoặc vàng nhạt',
            'Đúng. Đây là con số vàng đơn giản nhất để bố mẹ yên tâm bé nhận đủ sữa dù không nhìn thấy ml sữa mẹ.',
          ),
          no('Bắt buộc trên 20 tã ướt mỗi ngày', 'Không cần thiết — trung bình trẻ sơ sinh thay khoảng 8–10 tã/ngày.'),
        ],
      },
      {
        id: 'q_th_2_2_d',
        kindTag: 'Tình huống thực tế',
        question: 'Trong 2–3 ngày đầu mới sinh, mẹ thấy trên tã bé có một vệt màu hồng cam giống bụi gạch non (tinh thể urat). Khi nào dấu hiệu này trở thành bất thường cần đi khám?',
        options: [
          no('Luôn là chảy máu thận nguy hiểm ở mọi ngày tuổi', 'Trong 2–3 ngày đầu sữa chưa về nhiều, tinh thể urat hồng gạch có thể gặp thoáng qua.'),
          ok(
            'Nếu xuất hiện kéo dài từ sau ngày thứ 4–5 trở đi hoặc kèm ít hơn 6 tã ướt/ngày — báo hiệu bé đang thiếu nước và bú thiếu sữa',
            'Đúng. Sau ngày 4–5 nước tiểu phải nhiều và trong nhạt; còn cặn hồng gạch nghĩa là nước tiểu đang quá cô đặc.',
          ),
          no('Bình thường cho tới tận lúc bé 6 tháng tuổi', 'Sai. Ở trẻ trên 5 ngày tuổi, vệt hồng cam là dấu hiệu thiếu dịch cần kiểm tra ngay.'),
        ],
      },
      {
        id: 'q_th_2_2_e',
        kindTag: 'Mốc cần nhớ',
        question: 'Trẻ sơ sinh sụt cân sinh lý nhẹ trong tuần đầu và thường lấy lại bằng mức cân nặng lúc sinh vào thời điểm nào?',
        options: [
          no('Ngay ngày thứ 2 sau sinh', 'Ngày 2–4 là lúc bé đang giảm nhẹ sinh lý (không quá 7–10% cân nặng sinh).'),
          ok(
            'Trong khoảng 10–14 ngày tuổi sau sinh',
            'Đúng. Nếu sau 2 tuần bé chưa lấy lại cân lúc sinh hoặc sụt quá 10% cân nặng sinh, cần bác sĩ dinh dưỡng/nhi đánh giá ngay.',
          ),
          no('Sau 3 tháng tuổi mới về lại cân lúc sinh', 'Sai. Để 3 tháng không tăng cân là suy dinh dưỡng nặng.'),
        ],
      },
      {
        id: 'q_th_2_2_f',
        kindTag: 'Tránh mẹo sai',
        question: 'Khi cuống rốn của bé sơ sinh chưa rụng, cách đóng tã nào dưới đây là ĐÚNG?',
        options: [
          no('Kéo cạp tã cao trùm kín qua cuống rốn để giữ ấm bụng', 'Sai. Trùm kín làm rốn bí hơi và dễ ngấm ngược nước tiểu gây nhiễm trùng rốn.'),
          ok(
            'Dùng tã có rãnh khuyết rốn hoặc gấp mép trước của tã xuống thấp dưới chân rốn để cuống rốn luôn khô thoáng',
            'Đúng. Giữ rốn hở khô thoáng ngoài mép tã giúp rốn mau khô và rụng an toàn.',
          ),
          no('Quấn băng gạc nilon kín dưới lớp tã', 'Sai. Băng kín giữ ẩm làm vi khuẩn kỵ khí sinh sôi.'),
        ],
      },
      {
        id: 'q_th_2_2_g',
        kindTag: 'Tình huống thực tế',
        question: 'Vùng da mặc tã của bé bị đỏ rực, nổi các chấm mụn mủ vệ tinh quanh rìa, bôi kem kẽm oxit 3 ngày không giảm mà lan rộng. Bố mẹ nên làm gì?',
        options: [
          no('Ra hiệu thuốc tự mua tuýp kem có corticoid mạnh bôi dày lên vùng tã', 'Sai nguy hiểm! Da vùng tã mỏng và kín, tự bôi corticoid làm nấm bùng phát dữ dội và gây hại tuyến thượng thận.'),
          ok(
            'Đưa bé đi khám bác sĩ Nhi / Da liễu vì hăm kéo dài có mụn vệ tinh thường đã bội nhiễm nấm Candida hoặc vi khuẩn, cần thuốc đặc hiệu theo đơn',
            'Đúng. Hăm không đỡ sau 3 ngày hoặc có mụn mủ/loét/sốt phải được bác sĩ khám trực tiếp.',
          ),
          no('Đắp nước lá chè đặc nóng lên vết loét', 'Sai. Nước lá không vô khuẩn dễ gây nhiễm trùng da vùng loét.'),
        ],
      },
    ],
    source: 'WHO · UNICEF · Bệnh viện Nhi Trung ương',
  },
  {
    id: 'th_spitup_gas_constipation',
    topicId: 'topic_stool_diaper',
    lessonNo: '2.3',
    title: 'Trớ sữa sinh lý, Đầy hơi vặn mình & Táo bón',
    summary:
      'Rất nhiều trẻ dưới 6 tháng hay trớ, vặn mình, rặn đỏ mặt và phần lớn là sinh lý. Bài này giúp phân biệt với dấu hiệu cần đi khám.',
    readMinutes: 4,
    heroImage: FB.symSpitup,
    heroFallback: FB.babyCheck,
    keyTakeaway:
      'Bé vẫn tăng cân, hồng hào, chơi vui thì trớ và vặn mình là bình thường; nôn vọt, nôn xanh hoặc bỏ bú thì phải đi khám.',
    sections: [
      {
        heading: 'Trớ sinh lý khác nôn bệnh lý',
        bullets: [
          'Trớ: sữa trào nhẹ ra miệng sau bú, bé không khó chịu, vẫn tăng cân; thường hết trước 12 tháng.',
          'Giảm trớ: cho bú lượng vừa, vỗ ợ hơi giữa và sau cữ bú, giữ bé dựng đứng 15–30 phút sau bú.',
          'Đi khám khi: nôn vọt thành tia, nôn dịch xanh hoặc lẫn máu, bỏ bú, sút cân, ho sặc tím tái.',
        ],
        callout: { kind: 'danger', text: 'Trẻ sơ sinh nôn dịch xanh lá: đi cấp cứu ngay (nghi tắc ruột).' },
        image: NEW.burpAfterFeed,
        imageFallback: FB.heroFamily,
        imageCaption: 'Bế dựng, vỗ ợ hơi sau bú để giảm trớ.',
      },
      {
        heading: 'Đầy hơi, vặn mình',
        bullets: [
          'Bé dưới 3 tháng hay vặn mình, rặn đỏ mặt khi ngủ vì hệ tiêu hóa đang tập làm việc.',
          'Giúp bé: vỗ ợ hơi, đạp xe chân, xoa bụng chiều kim đồng hồ lúc bé thức.',
          'Khóc dữ dội từng cơn kèm co chân, bụng chướng cứng hoặc nôn: đi khám.',
        ],
        image: NEW.bellyClockwise,
        imageFallback: FB.babyCheck,
        imageCaption: 'Xoa vòng quanh rốn theo chiều kim đồng hồ.',
      },
      {
        heading: 'Táo bón thật hay chỉ đi tiêu thưa?',
        bullets: [
          'Bé bú mẹ trên 6 tuần có thể vài ngày, thậm chí hơn 1 tuần mới đi một lần, nhưng phân vẫn mềm: bình thường.',
          'Táo bón thật: phân cứng thành viên, khô, bé rặn đau, khóc, có thể dính tia máu.',
          'Không tự thụt hậu môn, không dùng que kích thích, mật ong hay thuốc nhuận tràng khi chưa hỏi bác sĩ.',
        ],
        callout: { kind: 'warning', text: 'Bé dưới 1 tháng chậm đi tiêu kèm bụng chướng, nôn, bú kém: đi khám ngay.' },
      },
    ],
    quizzes: [
      {
        id: 'q_th_2_3_a',
        kindTag: 'Tình huống thực tế',
        image: NEW.burpAfterFeed,
        imageFallback: FB.symSpitup,
        imageCaption: 'Bế dựng và vỗ ợ hơi nhẹ nhàng sau cữ bú',
        question: 'Bé 2 tháng tuổi bú mẹ, ngày trớ nhẹ 2–3 lần một ít sữa ra khóe miệng sau bú nhưng vẫn tăng cân tốt, hồng hào, hóng chuyện vui vẻ. Đây là gì?',
        options: [
          no('Bệnh hẹp môn vị nặng cần mổ cấp cứu', 'Hẹp môn vị gây nôn vọt mạnh thành tia sau mọi cữ bú khiến bé đói lả và sụt cân.'),
          ok(
            'Trào ngược (trớ) sinh lý ở nhũ nhi — chỉ cần chia cữ vừa phải, vỗ ợ hơi và bế cao đầu 15–30 phút sau bú',
            'Đúng. Trẻ "happy spitter" (trớ nhưng vẫn vui khỏe, tăng cân đều) không cần dùng thuốc và thường tự hết trước 12 tháng.',
          ),
          no('Dị ứng sữa mẹ nên phải cai sữa mẹ ngay', 'Sai. Sữa mẹ dễ tiêu nhất và bảo vệ niêm mạc ruột của bé.'),
        ],
      },
      {
        id: 'q_th_2_3_b',
        kindTag: 'Tình huống thực tế',
        question: 'Dấu hiệu nôn trớ nào dưới đây là CỜ ĐỎ CẤP CỨU cần đưa trẻ sơ sinh tới bệnh viện ngay lập tức?',
        options: [
          no('Trớ vài thìa sữa trắng lợn cợn ngay khi vừa ợ hơi to', 'Đây là trớ sinh lý kèm ợ hơi bình thường.'),
          ok(
            'Nôn ra dịch màu XANH LÁ ĐẬM (dịch mật), hoặc nôn vọt thành vòi liên tục kèm bụng chướng / lừ đừ bỏ bú',
            'Đúng. Nôn dịch xanh mật ở trẻ sơ sinh là dấu hiệu nghi xoắn ruột / tắc ruột bẩm sinh — cấp cứu ngoại khoa tính bằng giờ!',
          ),
          no('Chảy một chút sữa ở mép khi bé vặn mình lúc thức', 'Đây là trớ nhẹ sinh lý.'),
        ],
      },
      {
        id: 'q_th_2_3_c',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.spitupSideTilt,
        imageFallback: FB.symSpitup,
        question: 'Khi thấy bé vừa bú xong đang thức mà trào sữa ra miệng mũi, thao tác xử trí tức thời nào đúng và an toàn?',
        options: [
          no('Nhấc bổng dựng đứng bé giật ngược lên ngay lập tức', 'Sai! Giật dựng đứng đột ngột dễ làm sữa đang ở họng sặc ngược sâu vào khí quản.'),
          ok(
            'Đỡ đầu – cổ và nghiêng nhẹ cả người bé sang một bên để sữa tự chảy ra ngoài má, lau sạch miệng mũi rồi mới bế dựng áp vai khi bé đã thở êm',
            'Đúng. Lưu ý chỉ nghiêng khi bé đang thức có người lớn đỡ quan sát; khi đặt bé ngủ say vẫn luôn đặt nằm ngửa trong cũi trống.',
          ),
          no('Dùng miệng người lớn hút mạnh thẳng vào cả mũi và miệng bé', 'Sai. Miệng người lớn nhiều vi khuẩn và lực hút mạnh gây tổn thương niêm mạc hô hấp bé.'),
        ],
      },
      {
        id: 'q_th_2_3_d',
        kindTag: 'Tránh mẹo sai',
        question: 'Bé 2,5 tháng tuổi bú mẹ hoàn toàn, 5 ngày chưa đi tiêu, bụng vẫn mềm, xì hơi tốt, khi đi được thì phân vàng mềm sệt. Bố mẹ nên làm gì?',
        options: [
          no('Mua ống thụt hậu môn thụt mỗi ngày cho bé quen giờ', 'Sai! Phân vẫn mềm thì KHÔNG phải táo bón; lạm dụng thụt làm bé mất phản xạ rặn tự nhiên và trầy hậu môn.'),
          no(
            'Dùng cọng hành hoặc tăm bông tẩm mật ong ngoáy hậu môn bé',
            'Tuyệt đối cấm! Vừa gây tổn thương trực tràng, vừa có nguy cơ ngộ độc Botulinum chết người từ mật ong ở trẻ < 1 tuổi.',
          ),
          ok(
            'Yên tâm theo dõi (giãn ruột sinh lý ở trẻ bú mẹ), kết hợp xoa bụng chiều kim đồng hồ và đạp xe hai chân khi bé thức',
            'Đúng. Sữa mẹ hấp thu rất trọn vẹn nên trẻ trên 6 tuần có thể vài ngày mới đi một lần miễn phân mềm và bé bú tốt.',
          ),
        ],
      },
      {
        id: 'q_th_2_3_e',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.bellyClockwise,
        imageFallback: FB.tummyBicycle,
        imageCaption: 'Chiều xoa bụng nhẹ nhàng quanh rốn cho bé',
        question: 'Khi massage bụng giúp bé đẩy hơi giảm đầy chướng, cần tuân thủ nguyên tắc nào?',
        options: [
          no('Xoa ngay lập tức lúc bé vừa bú no căng bụng và xoa ngược chiều kim đồng hồ', 'Sai cả hai! Xoa ngay sau bú làm bé ọc sữa, và ngược chiều kim đồng hồ là ngược chiều đại tràng.'),
          ok(
            'Đợi sau cữ bú ít nhất 30–45 phút lúc bé thức vui vẻ, xoa nhẹ nhàng quanh rốn ĐÚNG CHIỀU KIM ĐỒNG HỒ',
            'Đúng. Chiều kim đồng hồ trên bụng bé thuận theo đường đi của khung đại tràng từ phải sang trái xuống trực tràng.',
          ),
          no('Ấn thật sâu vào giữa rốn đang chưa rụng', 'Sai. Không ấn sâu và tuyệt đối tránh vùng cuống rốn chưa lành.'),
        ],
      },
      {
        id: 'q_th_2_3_f',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 3 tuần tuổi hay vặn mình đỏ mặt vài giây khi ngủ nông, không sốt, không nôn vọt, tháng đầu vẫn tăng 900g. Có phải bé thiếu canxi nặng cần tự mua canxi ống uống không?',
        options: [
          no('Đúng, vặn mình chắc chắn là còi xương thiếu canxi nên phải mua canxi uống ngay', 'Sai lầm rất phổ biến! Tự cho trẻ sơ sinh uống canxi gây táo bón, lắng đọng thận nguy hiểm.'),
          ok(
            'Không tự uống canxi — đây là phản xạ vặn mình sinh lý của hệ thần kinh chưa trưởng thành, chỉ cần bổ sung Vitamin D3 liều chuẩn theo hướng dẫn bác sĩ',
            'Đúng. Vặn mình sinh lý tự giảm sau 3–4 tháng; chỉ đi khám khi bé vặn kèm khóc thét lả người, co giật, nôn vọt hoặc chậm tăng cân.',
          ),
          no('Quấn dây vải bó cứng chặt tay chân bé cả ngày để hết vặn', 'Sai. Bó chặt hai chân duỗi thẳng làm tăng nguy cơ trật khớp háng phát triển.'),
        ],
      },
      {
        id: 'q_th_2_3_g',
        kindTag: 'Mốc cần nhớ',
        question: 'Đặc điểm nào giúp khẳng định bé bị TÁO BÓN THẬT chứ không phải giãn ruột sinh lý?',
        options: [
          no('2 ngày bé mới đi tiêu 1 lần nhưng phân mềm như kem đánh răng', 'Phân mềm thì không phải táo bón dù 2–4 ngày mới đi.'),
          ok(
            'Phân khô cứng lổn nhổn như phân dê hoặc khuôn to rắn làm bé rặn đau đớn, quấy khóc, có thể rớm tia máu đỏ ngoài mặt phân',
            'Đúng. Táo bón được định nghĩa bằng ĐỘ CỨNG KHÔ của phân và sự khó khăn đau đớn khi đi tiêu chứ không chỉ đếm số ngày.',
          ),
          no('Bé đỏ mặt rặn è è vài phút rồi đi ra phân vàng hoa cải lỏng', 'Đó là hiện tượng bất đồng vận cơ sàn chậu sinh lý (infant dyschezia) ở trẻ nhỏ, sẽ tự hết.'),
        ],
      },
    ],
    relatedPracticeId: 'prac_spitup',
    relatedSosId: 'sac-sua',
    source: 'AAP · Bệnh viện Nhi Trung ương',
  },

  // ======================= CĐ 3: GIẤC NGỦ AN TOÀN, THÂN NHIỆT & SỐT =======================
  {
    id: 'th_safe_sleep_abc',
    topicId: 'topic_sleep_fever',
    lessonNo: '3.1',
    title: 'Quy tắc Cũi trống (ABC) phòng đột tử SIDS',
    summary:
      'Đột tử trẻ sơ sinh (SIDS) hay gặp nhất ở trẻ 1–4 tháng, lúc bé đang ngủ. Ba chữ A – B – C giúp giảm nguy cơ rõ rệt.',
    readMinutes: 3,
    heroImage: NEW.safeSleepCompare,
    heroFallback: FB.cribSafe,
    keyTakeaway: 'Mỗi giấc ngủ, kể cả giấc trưa: bé nằm NGỬA, MỘT MÌNH, trong CŨI TRỐNG có nệm phẳng chắc.',
    sections: [
      {
        heading: 'A – B – C là gì',
        bullets: [
          'A – Alone (một mình): bé ngủ trong cũi riêng đặt cạnh giường bố mẹ, chung phòng ít nhất 6 tháng đầu.',
          'B – Back (nằm ngửa): mọi giấc ngủ đều đặt nằm ngửa; khi bé tự lật được hai chiều thì để bé tự chọn tư thế.',
          'C – Crib (cũi trống): nệm phẳng, chắc, ga bọc ôm sát; không gối, chăn rời, thú bông, quây cũi.',
        ],
        callout: { kind: 'tip', text: 'Dùng túi ngủ không tay thay chăn rời để bé không bị trùm kín mặt.' },
      },
      {
        heading: 'Vì sao tránh gối lõm, quây cũi, ngủ chung giường',
        bullets: [
          'Gối lõm, gối chặn, đệm mềm có thể làm mũi miệng bé úp vào, gây ngạt.',
          'Quây cũi đệm mút khiến bé mắc kẹt, hít lại khí thở ra; Mỹ đã cấm bán từ năm 2022.',
          'Không ngủ chung giường, sofa với bé, nhất là khi bố mẹ quá mệt, hút thuốc, uống rượu hoặc dùng thuốc gây ngủ.',
          'Không để bé ngủ lâu trên ghế ô tô, xe đẩy, võng hay địu: tư thế gập cổ dễ cản trở thở.',
        ],
        callout: { kind: 'danger', text: 'Võng đưa, nôi rung tự động không thay được cũi phẳng khi bé đã ngủ say.' },
        image: FB.noBuyPillow,
        imageFallback: FB.warning,
        imageCaption: 'Không cần mua gối chống bẹp đầu, gối chặn.',
      },
      {
        heading: 'Thêm 3 thói quen bảo vệ bé',
        bullets: [
          'Cho bú mẹ giúp giảm nguy cơ đột tử.',
          'Phòng thoáng, không quá nóng (khoảng 26–28°C); không ủ bé quá nhiều lớp.',
          'Không hút thuốc trong nhà và quanh bé.',
        ],
        image: FB.sleepingBaby,
        imageFallback: FB.lessonSleep,
        imageCaption: 'Túi ngủ không tay trong cũi trống.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_3_1_a',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.safeSleepCompare,
        imageFallback: FB.cribSafe,
        imageCaption: 'So sánh cũi nhiều gối chăn (✕) và cũi trống chuẩn ABC (✓)',
        question: 'Bé 2 tháng tuổi hay giật mình và trớ nhẹ, người nhà khuyên kê gối lõm chống bẹp đầu và chèn 2 gối ôm sát hai bên sườn khi ngủ. Theo AAP/WHO, cách nào đúng?',
        options: [
          no('Làm theo vì gối chặn giúp bé ngủ đằm và đỡ sặc', 'Sai! Gối lõm và gối chặn làm tăng mạnh nguy cơ bé xoay mặt úp vào gối gây ngạt thở và đột tử SIDS.'),
          no('Đặt bé nằm sấp luôn để sữa chảy ra nệm', 'Sai! Nằm sấp khi ngủ là yếu tố nguy cơ số 1 gây đột tử nhũ nhi SIDS.'),
          ok(
            'Vẫn đặt bé nằm NGỬA hoàn toàn trên nệm phẳng chắc trong CŨI TRỐNG (không gối, không gối chặn, mặc túi ngủ thay chăn rời)',
            'Đúng. Về giải phẫu, khi nằm ngửa khí quản nằm TRÊN thực quản nên trẻ khỏe mạnh nằm ngửa thực chất ít bị sặc vào phổi hơn nằm sấp!',
          ),
        ],
      },
      {
        id: 'q_th_3_1_b',
        kindTag: 'Mốc cần nhớ',
        question: 'Ba chữ cái vàng A – B – C của giấc ngủ an toàn phòng đột tử SIDS cho trẻ dưới 1 tuổi gồm những gì?',
        options: [
          no('Ấm áp – Bọc nhiều chăn – Chung giường bố mẹ', 'Sai cả 3! Ủ nóng quá mức, chăn rời và ngủ chung giường đều làm tăng nguy cơ ngạt.'),
          ok(
            'Alone (Ngủ một mình không chung giường, nhưng chung phòng bố mẹ) – Back (Luôn đặt nằm ngửa) – Crib (Cũi trống nệm phẳng chắc)',
            'Đúng. Ngủ chung phòng nhưng khác bề mặt (cũi đặt sát giường bố mẹ ít nhất 6 tháng đầu) giảm tới 50% nguy cơ SIDS.',
          ),
          no('Ăn thật no – Bật đèn sáng – Cho nằm võng', 'Sai.'),
        ],
      },
      {
        id: 'q_th_3_1_c',
        kindTag: 'Tránh mẹo sai',
        image: FB.noBuyPillow,
        imageFallback: FB.cribSafe,
        question: 'Vì sao tấm quây cũi bằng bông mút (crib bumper) bị Hiệp hội Nhi khoa Hoa Kỳ (AAP) khuyến cáo TUYỆT ĐỐI KHÔNG DÙNG?',
        options: [
          no('Chỉ vì tốn tiền giặt giũ', 'Không phải lý do chính.'),
          ok(
            'Mũi miệng bé có thể áp sát vào lớp mút gây ngạt thở, hít lại khí CO2 hoặc kẹt cổ giữa quây và thành cũi',
            'Đúng. Khe thoáng của thanh cũi chuẩn vốn được thiết kế an toàn để không khí lưu thông hoàn toàn quanh mặt bé.',
          ),
          no('Vì màu sắc làm bé khó ngủ', 'Sai.'),
        ],
      },
      {
        id: 'q_th_3_1_d',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 5,5 tháng tuổi được đặt nằm ngửa vào cũi trống, nhưng giữa đêm bé TỰ LẬT thuần thục cả hai chiều (ngửa ↔ sấp) và nằm ngủ sấp. Bố mẹ cần làm gì?',
        options: [
          no('Phải thức canh suốt đêm để lật ngửa bé lại mỗi 5 phút', 'Không cần thiết một khi bé đã tự lật thành thạo cả hai chiều.'),
          ok(
            'Lúc đầu giấc vẫn luôn đặt nằm ngửa, đảm bảo cũi hoàn toàn trống phẳng và NGỪNG quấn khăn bó hai tay để bé tự xoay đầu/chống tay thoải mái',
            'Đúng. Theo AAP, khi bé đã tự lật 2 chiều vững vàng, giữ cũi trống tuyệt đối và để hai tay tự do là an toàn.',
          ),
          no('Quấn chặt hai tay bé lại để bé không lật được nữa', 'Rất nguy hiểm! Quấn tay khi bé đã biết lật khiến bé lật úp sang sấp mà không có tay chống nâng đầu lên được.'),
        ],
      },
      {
        id: 'q_th_3_1_e',
        kindTag: 'Tình huống thực tế',
        question: 'Bé ngủ quên trên ghế ngồi ô tô (car seat), xe đẩy hoặc võng lưới với tư thế đầu gập cằm chạm ngực. Bố mẹ nên xử lý thế nào?',
        options: [
          no('Cứ để nguyên trên ghế/võng ngủ tiếp vài tiếng cho khỏi tỉnh giấc', 'Sai! Tư thế dốc nghiêng làm đầu bé gập về trước gây chèn ép đường thở âm thầm (positional asphyxia).'),
          ok(
            'Nhẹ nhàng bế bé chuyển sang nằm phẳng ngửa trên nệm chắc trong cũi ngay khi có thể',
            'Đúng. Ghế ô tô chỉ an toàn khi xe đang di chuyển đúng góc lắp đặt; về nhà phải đặt bé ra mặt phẳng nằm ngang.',
          ),
          no('Chèn thêm khăn bông quanh cổ bé trên võng', 'Sai. Khăn chèn quanh cổ càng dễ trượt che kín mũi miệng bé.'),
        ],
      },
      {
        id: 'q_th_3_1_f',
        kindTag: 'Mốc cần nhớ',
        question: 'Nhiệt độ phòng ngủ và cách mặc đồ như thế nào giúp giảm nguy cơ quá nhiệt (overheating) gây SIDS?',
        options: [
          no('Tắt hết điều hòa quạt, đóng kín phòng, mặc 3 lớp áo bông + đội mũ len khi ngủ trong nhà', 'Sai! Ủ quá nóng và đội mũ khi ngủ trong nhà làm trẻ sơ sinh không thoát nhiệt qua đầu được, tăng nguy cơ SIDS.'),
          ok(
            'Phòng thoáng mát dịu (~26–28°C), bé chỉ mặc bằng hoặc hơn người lớn tối đa 1 lớp mỏng (dùng túi ngủ không tay), sờ gáy/ngực ấm khô không đổ mồ hôi',
            'Đúng. Kiểm tra thân nhiệt bằng cách sờ gáy hoặc ngực (tay chân trẻ sơ sinh hơi mát là bình thường).',
          ),
          no('Hướng thẳng luồng gió lạnh 18°C vào đầu cũi', 'Sai. Gió lạnh thổi trực tiếp dễ làm hạ thân nhiệt.'),
        ],
      },
      {
        id: 'q_th_3_1_g',
        kindTag: 'Tình huống thực tế',
        question: 'Tình huống nào dưới đây có nguy cơ gây ngạt thở/đè ép trẻ sơ sinh CAO NHẤT cần tránh tuyệt đối?',
        options: [
          no('Đặt cũi riêng của bé ngay sát cạnh giường bố mẹ', 'Đây là cách ngủ chung phòng (room-sharing) an toàn nhất được khuyến nghị.'),
          ok(
            'Bố hoặc mẹ quá mệt buồn ngủ nằm ôm bé ngủ quên trên ghế sofa / ghế bành êm, hoặc người lớn uống rượu bia / thuốc gây buồn ngủ nằm chung giường với bé',
            'Đúng. Ngủ chung trên sofa làm tăng nguy cơ tử vong do kẹt ngạt lên gấp hàng chục lần!',
          ),
          no('Cho bé mặc túi ngủ cotton vừa vặn không tay', 'Đây là thói quen ngủ an toàn.'),
        ],
      },
    ],
    relatedPracticeId: 'prac_burp_crib',
    source: 'AAP (Safe Sleep 2022) · WHO',
  },
  {
    id: 'th_temp_fever_under3m',
    topicId: 'topic_sleep_fever',
    lessonNo: '3.2',
    title: 'Cách cặp nhiệt độ & Ngưỡng sốt nguy hiểm < 3 tháng',
    summary: 'Đo đúng cách mới biết bé có sốt thật không. Với bé dưới 3 tháng, sốt là lý do phải đi khám ngay.',
    readMinutes: 3,
    heroImage: NEW.axillaryTemp,
    heroFallback: FB.thermometer,
    keyTakeaway: 'Bé dưới 3 tháng sốt từ 38°C: đưa đi viện ngay, kể cả ban đêm, không tự cho thuốc hạ sốt ở nhà.',
    sections: [
      {
        heading: 'Đo nhiệt độ ở nách đúng cách',
        bullets: [
          'Dùng nhiệt kế điện tử; không dùng nhiệt kế thủy ngân (vỡ ra gây độc).',
          'Lau khô nách, đặt đầu nhiệt kế sát hõm nách, khép cánh tay bé ôm sát thân tới khi có tiếng bíp.',
          'Đo khi bé nằm yên; không đo ngay sau khi tắm, ủ chăn hoặc khóc thét lâu.',
          'Sờ trán chỉ để nghi ngờ, luôn đo lại bằng nhiệt kế.',
        ],
        callout: { kind: 'tip', text: 'Ghi lại giờ đo và con số để báo bác sĩ.' },
      },
      {
        heading: 'Ngưỡng cần đi khám theo tuổi',
        bullets: [
          'Dưới 3 tháng: từ 38°C, hoặc thân nhiệt dưới 36°C: đi viện ngay. Nách từ 37,5°C cũng nên đi khám.',
          '3–6 tháng: từ 39°C, hoặc sốt kèm bú kém, li bì: đi khám trong ngày.',
          'Mọi tuổi: sốt kèm co giật, khó thở, li bì, ban đỏ không mất khi ấn, hoặc sốt quá 2–3 ngày: đi khám ngay.',
        ],
        callout: {
          kind: 'danger',
          text: 'Bé dưới 3 tháng: không tự cho hạ sốt rồi chờ ở nhà, vì thuốc có thể che dấu hiệu nhiễm khuẩn nặng.',
        },
        image: FB.thermometer,
        imageFallback: FB.symFever,
        imageCaption: 'Nhiệt kế điện tử đầu mềm.',
      },
      {
        heading: 'Chăm bé đang sốt',
        bullets: [
          'Mặc quần áo mỏng, phòng thoáng; không ủ chăn, không trùm kín.',
          'Cho bú nhiều hơn để bù nước.',
          'Thuốc hạ sốt chỉ dùng theo liều bác sĩ hoặc dược sĩ hướng dẫn theo cân nặng; không tự tính liều.',
          'Không chườm đá, không lau cồn, không cạo gió.',
        ],
        image: FB.symFever,
        imageFallback: FB.thermometer,
        imageCaption: 'Mặc thoáng, cho bú nhiều hơn.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_3_2_a',
        kindTag: 'Tình huống thực tế',
        image: NEW.axillaryTemp,
        imageFallback: FB.thermometer,
        imageCaption: 'Trẻ dưới 3 tháng sốt ≥ 38°C là cờ đỏ cần đi khám ngay',
        question: 'Bé 6 tuần tuổi (dưới 3 tháng) đo nhiệt kế điện tử ở hõm nách được 38,2°C lúc 23 giờ đêm, bé vẫn tỉnh và bú được. Bố mẹ cần làm gì?',
        options: [
          no(
            'Tự chia gói thuốc hạ sốt cho uống rồi theo dõi tới sáng mai',
            'Sai! Ở trẻ dưới 3 tháng, hệ miễn dịch còn non nên sốt ≥ 38°C có thể là dấu hiệu duy nhất của nhiễm khuẩn huyết hoặc viêm màng não; tự uống hạ sốt sẽ che mờ bệnh cảnh.',
          ),
          ok(
            'Mặc thoáng bớt 1 lớp đồ và đưa bé tới bệnh viện khám Nhi ngay trong đêm',
            'Đúng. Mọi trẻ dưới 3 tháng sốt từ 38,0°C trở lên đều cần bác sĩ thăm khám trực tiếp ngay lập tức.',
          ),
          no('Đắp thêm 2 lớp chăn cho vã mồ hôi hạ sốt', 'Sai nguy hiểm! Ủ kín làm thân nhiệt vọt cao gây co giật do sốt.'),
        ],
      },
      {
        id: 'q_th_3_2_b',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.axillaryTemp,
        imageFallback: FB.thermometer,
        question: 'Thao tác đo nhiệt độ kẹp nách cho trẻ nhỏ như thế nào mới cho kết quả chính xác?',
        options: [
          no('Kẹp nhiệt kế bên ngoài lớp áo mỏng khoảng 15 giây rồi rút ra cộng thêm 0,5 độ', 'Sai! Đo qua lớp vải và rút sớm hoàn toàn sai lệch; cũng không tự cộng thêm 0,5°C.'),
          no('Dùng nhiệt kế thủy ngân kẹp nách khi bé đang giãy khóc mạnh', 'Nguy hiểm! Nhiệt kế thủy ngân vỡ gây đứt da và ngộ độc hơi thủy ngân — đã bị khuyến cáo ngừng dùng cho trẻ em.'),
          ok(
            'Lau khô mồ hôi hõm nách, đặt đầu nhiệt kế điện tử tiếp xúc sát da giữa hõm nách, khép cánh tay bé ôm sát ngực giữ yên tới khi kêu bíp',
            'Đúng. Không đo ngay lúc bé vừa tắm nước ấm, vừa khóc thét lâu hay vừa ủ kín chăn (chờ 15 phút thoáng mát rồi đo lại).',
          ),
        ],
      },
      {
        id: 'q_th_3_2_c',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizFeverCare,
        imageFallback: FB.symFever,
        imageCaption: 'So sánh mặc thoáng bù dịch (✓) và ủ kín / lau cồn / chườm đá (✕)',
        question: 'Khi chăm sóc trẻ đang sốt tại nhà (trẻ trên 3 tháng chờ khám hoặc theo đơn bác sĩ), việc nào bị NGHIÊM CẤM?',
        options: [
          no('Mặc quần áo cotton mỏng thoáng và cho bú / uống thêm nước, oresol từng ngụm nhỏ', 'Đây là cách chăm sóc chuẩn nhất giúp bé tỏa nhiệt và không mất nước.'),
          ok(
            'Lau người bằng CỒN / RƯỢU, chườm ĐÁ LẠNH hoặc vắt chanh / cạo gió',
            'Đúng — tuyệt đối cấm! Cồn ngấm qua da gây ngộ độc rượu cấp tính; đá lạnh làm mạch ngoài da co rút đột ngột khiến nhiệt nội tạng càng tăng cao hơn.',
          ),
          no('Cho phòng thông thoáng gió nhẹ dễ chịu (~27°C)', 'Đây là việc làm đúng.'),
        ],
      },
      {
        id: 'q_th_3_2_d',
        kindTag: 'Mốc cần nhớ',
        question: 'Ngoài sốt cao ≥ 38°C, mức thân nhiệt nào ở trẻ sơ sinh CŨNG LÀ DẤU HIỆU NGUY HIỂM cần ủ ấm da kề da và đi viện ngay?',
        options: [
          no('36,8°C', '36,5°C – 37,4°C là khoảng thân nhiệt bình thường khỏe mạnh.'),
          ok(
            'Hạ thân nhiệt dưới 36,0°C (bé lạnh toát, bú yếu, lừ đừ)',
            'Đúng! Ở trẻ sơ sinh, nhiễm trùng nặng không phải lúc nào cũng gây sốt mà có thể biểu hiện bằng HẠ THÂN NHIỆT < 36,0°C.',
          ),
          no('37,0°C sau khi bú mẹ', 'Hoàn toàn bình thường.'),
        ],
      },
      {
        id: 'q_th_3_2_e',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 14 tháng sốt 38,8°C kèm phát ban xuất huyết (ấn kính hoặc căng da vết đỏ tía KHÔNG MẤT ĐI) và ngủ li bì khó đánh thức. Bố mẹ cần làm gì?',
        options: [
          no('Đợi sốt đủ 3 ngày xem có phải sốt phát ban thông thường không', 'Sai nguy hiểm! Ban xuất huyết không mất khi căng da kèm li bì là cờ đỏ nhiễm khuẩn não mô cầu / sốt xuất huyết nặng.'),
          ok(
            'Đưa bé đi cấp cứu bệnh viện NGAY LẬP TỨC, không trì hoãn',
            'Đúng. Sốt kèm li bì, co giật, thở rút lõm lồng ngực, nôn mọi thứ hoặc ban không mất khi ấn đều là chỉ định cấp cứu ở mọi lứa tuổi.',
          ),
          no('Tắm nước lá khế cho bay ban đỏ', 'Sai.'),
        ],
      },
      {
        id: 'q_th_3_2_f',
        kindTag: 'Tránh mẹo sai',
        question: 'Nguyên tắc an toàn bắt buộc khi dùng thuốc hạ sốt Paracetamol cho trẻ trên 3 tháng là gì?',
        options: [
          no('Tính liều theo TUỔI ghi chung chung ngoài vỏ hộp, nếu chưa hạ thì 1 tiếng sau nhét thêm viên đạn hậu môn', 'Cực kỳ nguy hiểm! Vừa uống vừa nhét hậu môn dồn dập gây quá liều ngộ độc gan cấp tính.'),
          ok(
            'Chỉ tính liều theo CÂN NẶNG thực tế của bé theo đúng chỉ dẫn bác sĩ/dược sĩ, các lần dùng cách nhau ít nhất 4–6 giờ và KHÔNG kết hợp đồng thời đường uống + đường đặt hậu môn cùng hoạt chất',
            'Đúng. Cũng tuyệt đối không tự dùng Aspirin hay Ibuprofen cho trẻ nhỏ khi chưa loại trừ sốt xuất huyết / mất nước.',
          ),
          no('Lấy viên sủi 500mg của người lớn bẻ ước chừng 1 góc cho bé uống', 'Sai. Bẻ ước chừng viên người lớn rất dễ quá liều nghiêm trọng.'),
        ],
      },
      {
        id: 'q_th_3_2_g',
        kindTag: 'Tình huống thực tế',
        question: 'Mẹ đặt tay sờ trán thấy bé không nóng lắm, nhưng bé thở nhanh, quấy mệt và bú kém. Có loại trừ được sốt không?',
        options: [
          no('Có, tay mẹ cảm nhận là chuẩn nhất không cần cặp nhiệt kế', 'Sai. Bàn tay sờ trán bỏ sót tới 30–40% trường hợp sốt thật hoặc hạ thân nhiệt.'),
          ok(
            'Không — luôn phải đo bằng nhiệt kế điện tử ở nách, và dù không sốt mà bé thở nhanh / bỏ bú / li bì vẫn phải đi khám ngay',
            'Đúng. Trạng thái toàn thân của bé (tỉnh táo, nhịp thở, khả năng bú) còn quan trọng hơn cả con số trên nhiệt kế.',
          ),
          no('Chỉ cần nhìn má bé không đỏ là yên tâm', 'Sai.'),
        ],
      },
    ],
    relatedSosId: 'sot-so-sinh',
    source: 'Bộ Y tế · Bệnh viện Nhi Trung ương · NICE',
  },
  {
    id: 'th_shaken_baby',
    topicId: 'topic_sleep_fever',
    lessonNo: '3.3',
    title: 'Phòng Hội chứng Rung lắc (SBS) khi bé khóc đêm',
    summary:
      'Khóc là cách bé giao tiếp, và có những đêm bé khóc mãi không nín. Bài này giúp bố mẹ giữ bé an toàn và giữ mình bình tĩnh.',
    readMinutes: 3,
    heroImage: NEW.neverShakeBaby,
    heroFallback: FB.parentCalm,
    keyTakeaway:
      'Không bao giờ rung lắc bé. Thấy mình sắp mất bình tĩnh: đặt bé nằm ngửa trong cũi trống, ra ngoài thở 5 phút, gọi người thân thay ca.',
    sections: [
      {
        heading: 'Vì sao rung lắc nguy hiểm',
        bullets: [
          'Đầu bé to và nặng so với cơ cổ còn yếu; não chưa được giữ chắc trong hộp sọ.',
          'Chỉ vài giây lắc mạnh có thể làm đứt các mạch máu nhỏ quanh não, gây chảy máu não, mù, động kinh, chậm phát triển hoặc tử vong.',
          'Nguy cơ cao nhất khi bé 2–4 tháng, đúng giai đoạn bé khóc nhiều nhất.',
        ],
        callout: { kind: 'danger', text: 'Tung bé lên cao, lắc mạnh để dỗ hoặc để "gọi bé tỉnh" đều là rung lắc nguy hiểm.' },
      },
      {
        heading: 'Khi bé khóc mãi không nín',
        bullets: [
          'Kiểm tra lần lượt: đói, tã bẩn, nóng hay lạnh, cần ợ hơi, buồn ngủ, muốn được bế.',
          'Thử quấn khăn (khi bé chưa biết lật), tiếng "shhh" đều, bế đung đưa nhỏ, đi dạo nhẹ.',
          'Khóc thét bất thường kèm sốt, nôn, bỏ bú, li bì: đi khám.',
        ],
        image: FB.parentCalm,
        imageFallback: FB.sleepingBaby,
        imageCaption: 'Bố mẹ cũng cần nghỉ một chút.',
      },
      {
        heading: 'Nguyên tắc 5 phút của bố mẹ',
        bullets: [
          'Đặt bé nằm ngửa trong cũi trống: đây là chỗ an toàn nhất, bé khóc vài phút không sao.',
          'Sang phòng khác, hít thở chậm, uống nước 5–10 phút rồi quay lại.',
          'Gọi người thân thay ca; dặn trước mọi người trông bé (ông bà, người giúp việc) về nguy hiểm của rung lắc.',
          'Sợ mình có thể làm đau bé: gọi người thân ngay hoặc Tổng đài Bảo vệ trẻ em 111.',
        ],
        callout: {
          kind: 'tip',
          text: 'Dỗ không nín không có nghĩa là bố mẹ chăm sai. Giai đoạn khóc nhiều thường giảm dần sau 3–4 tháng.',
        },
        image: FB.sleepingBaby,
        imageFallback: FB.lessonSleep,
        imageCaption: 'Đặt bé vào cũi trống rồi nghỉ 5 phút.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_3_3_a',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizCalmCribPause,
        imageFallback: NEW.neverShakeBaby,
        imageCaption: 'Đặt bé an toàn vào cũi trống và bước ra hít thở 5 phút khi quá căng thẳng',
        question: '2 giờ sáng, bé 7 tuần tuổi khóc ngằn ngặt suốt 1 tiếng dù đã thay tã và cho bú. Bạn thấy kiệt sức, tim đập nhanh và sắp mất bình tĩnh. Hành động AN TOÀN NHẤT ngay lúc đó là gì?',
        options: [
          no('Ôm chặt bé lắc qua lắc lại thật nhanh để cắt cơn khóc', 'Tuyệt đối không! Chỉ 3–5 giây rung lắc trong cơn nóng giận/mệt mỏi có thể gây xuất huyết não vĩnh viễn cho bé.'),
          ok(
            'Đặt bé nằm ngửa an toàn trong cũi trống, khép hờ cửa bước sang phòng bên hít thở sâu uống nước 5 phút và gọi người thân vào thay ca',
            'Đúng. Chưa có em bé nào tử vong vì khóc vài phút trong cũi an toàn, nhưng rung lắc vài giây có thể cướp đi mạng sống hoặc để lại di chứng suốt đời.',
          ),
          no('Đặt bé nằm úp mặt xuống gối bông mềm để bé tự nín', 'Sai nguy hiểm vì gây ngạt thở đột tử.'),
        ],
      },
      {
        id: 'q_th_3_3_b',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.neverShakeBaby,
        imageFallback: FB.parentCalm,
        question: 'Vì sao não bộ của trẻ sơ sinh và trẻ dưới 2 tuổi cực kỳ dễ bị đứt mạch máu khi bị rung lắc?',
        options: [
          ok(
            'Đầu bé chiếm tỷ trọng lớn (~1/4 cơ thể), cơ cổ còn rất yếu chưa giữ nổi đầu, nhu mô não mềm và các tĩnh mạch cầu nối quanh não rất mỏng',
            'Đúng. Khi bị lắc, đầu bé quật mạnh theo quán tính làm não va đập vào hộp sọ, gây xuất huyết dưới màng cứng và xuất huyết võng mạc (mù lòa).',
          ),
          no('Chỉ vì hộp sọ bé chưa liền thóp trước', 'Không phải nguyên nhân chính — lực giật quán tính mới là thủ phạm làm đứt mạch máu não.'),
          no('Chỉ khi đầu bé va đập trực tiếp vào tường cứng mới gây chảy máu não', 'Sai! Hội chứng Rung lắc (SBS) gây xuất huyết não nặng ngay cả khi đầu bé KHÔNG HỀ va chạm vào vật cứng nào.'),
        ],
      },
      {
        id: 'q_th_3_3_c',
        kindTag: 'Tránh mẹo sai',
        question: 'Thói quen chơi đùa hoặc dỗ dành nào hằng ngày trong gia đình CŨNG CÓ NGUY CƠ gây chấn thương rung lắc cho trẻ dưới 1 tuổi?',
        options: [
          no('Bế bé áp ngực đung đưa nhịp chậm nhẹ nhàng như nhịp đi bộ', 'Đung đưa êm, đỡ trọn đầu – cổ hoàn toàn an toàn.'),
          ok(
            'Tung hứng bé bổng lên không trung rồi bắt lại, hoặc giật đưa võng / nôi lắc thật mạnh liên hồi để ép bé ngủ',
            'Đúng. Tung bé lên cao hay giật võng mạnh tạo lực tăng – giảm tốc đột ngột lên cổ và não bé không kém gì rung lắc.',
          ),
          no('Bật tiếng ồn trắng (Shhh / mưa rơi) cách xa tai bé hơn 2 mét với âm lượng nhỏ', 'Đây là cách dỗ êm an toàn theo AAP.'),
        ],
      },
      {
        id: 'q_th_3_3_d',
        kindTag: 'Mốc cần nhớ',
        question: 'Giai đoạn "Đỉnh khóc sinh lý" (Period of PURPLE Crying) ở trẻ nhũ nhi khỏe mạnh thường rơi vào khoảng tuần/tháng tuổi nào?',
        options: [
          no('Chỉ xảy ra ở trẻ trên 2 tuổi', 'Sai.'),
          ok(
            'Bắt đầu tăng từ khoảng 2 tuần tuổi, đạt đỉnh nhiều nhất lúc 6–8 tuần (2 tháng) rồi giảm dần khi bé sang 3–4 tháng tuổi',
            'Đúng. Hiểu trước rằng giai đoạn 1–3 tháng bé có thể khóc chiều tối không rõ lý do giúp bố mẹ không tự trách mình và giữ được bình tĩnh.',
          ),
          no('Kéo dài y nguyên không giảm suốt từ lúc sinh tới 18 tháng', 'Sai.'),
        ],
      },
      {
        id: 'q_th_3_3_e',
        kindTag: 'Tình huống thực tế',
        question: 'Khi bé lả đi hoặc sặc sữa tím tái, một số người hoảng hốt cầm hai vai bé LẮC MẠNH để "gọi bé tỉnh dậy". Điều này đúng hay sai?',
        options: [
          no('Đúng vì lúc cấp cứu phải lắc mạnh bé mới thở lại', 'Sai nghiêm trọng! Đã có những ca bé bị chấn thương sọ não do người lớn lắc mạnh lúc hoảng loạn gọi tỉnh.'),
          ok(
            'Tuyệt đối SAI — để kiểm tra phản ứng của trẻ nhỏ, chỉ được vỗ/búng nhẹ vào LÒNG BÀN CHÂN bé và gọi to, không bao giờ lắc người hay đầu cổ bé',
            'Đúng chuẩn cấp cứu nhi khoa AHA/AAP: kiểm tra phản ứng nhũ nhi bằng kích thích lòng bàn chân, luôn giữ vững trục đầu – cổ.',
          ),
          no('Lắc nhẹ đầu qua lại 5 cái là được', 'Sai. Không lắc đầu cổ trẻ dưới bất kỳ hình thức nào.'),
        ],
      },
      {
        id: 'q_th_3_3_f',
        kindTag: 'Tình huống thực tế',
        question: 'Trước khi kết luận bé khóc sinh lý (khóc dạ đề), bố mẹ cần rà soát loại trừ các dấu hiệu bệnh lý nào để đưa bé đi khám kịp thời?',
        options: [
          no('Bé khóc xong đánh rắm một cái rồi nín ngủ ngon', 'Đây là đầy hơi thông thường.'),
          ok(
            'Sốt ≥ 38°C (hoặc hạ nhiệt < 36°C), nôn vọt / nôn dịch xanh, bỏ bú liên tiếp, khóc thét từng cơn co chân kèm phân máu, hoặc thóp phồng / lừ đừ',
            'Đúng. Ngoài ra nếu cả 6 nhu cầu cơ bản (đói, tã, nóng/lạnh, ợ hơi, buồn ngủ, ôm ấp) đều ổn, nhớ cởi đồ kiểm tra tóc quấn ngón tay/ngón chân (hair tourniquet)!',
          ),
          no('Bé chép miệng đòi bú khi cách cữ trước 2,5 tiếng', 'Đó chỉ là dấu hiệu đói sớm.'),
        ],
      },
      {
        id: 'q_th_3_3_g',
        kindTag: 'Tình huống thực tế',
        question: 'Ai trong gia đình cần được chia sẻ trước về quy tắc "Không bao giờ rung lắc bé & Đặt bé vào cũi nghỉ 5 phút khi quá mệt"?',
        options: [
          no('Chỉ riêng người mẹ là đủ', 'Chưa đủ — bất kỳ ai trực tiếp bế ẵm bé lúc khóc kéo dài đều có thể rơi vào trạng thái quá tải.'),
          ok(
            'Tất cả mọi người cùng chăm bé: bố, mẹ, ông bà nội ngoại và người trông trẻ — đồng thời thống nhất sẵn người thay ca ban đêm',
            'Đúng. Chia sẻ trước khi đón bé về nhà giúp cả gia đình bảo vệ bé và nâng đỡ tinh thần cho nhau.',
          ),
          no('Không nên nói trước vì sợ mọi người lo lắng', 'Sai. Phòng ngừa trước luôn là biện pháp bảo vệ hiệu quả nhất.'),
        ],
      },
    ],
    relatedPracticeId: 'prac_cradle',
    source: 'AAP · CDC · WHO',
  },

  // ======================= CĐ 4: DINH DƯỠNG MẸ & ĂN DẶM CHỐNG HÓC =======================
  {
    id: 'th_nutrition_iron_calcium',
    topicId: 'topic_nutrition',
    lessonNo: '4.1',
    title: 'Dinh dưỡng thai kỳ & Mẹ sau sinh (Sắt – Canxi đúng cách)',
    summary: 'Ăn chín uống sôi, uống viên sắt – canxi đúng giờ và ăn đủ chất sau sinh để mẹ khỏe, đủ sữa.',
    readMinutes: 4,
    heroImage: NEW.ironCalciumGap,
    heroFallback: FB.foodPlate,
    keyTakeaway: 'Uống viên sắt cách viên canxi hoặc sữa ít nhất 2 giờ; suốt thai kỳ luôn ăn chín uống sôi.',
    sections: [
      {
        heading: 'Ăn chín uống sôi khi mang thai',
        bullets: [
          'Tránh gỏi, sashimi, hàu sống, bò tái, trứng lòng đào: nguy cơ Listeria, Salmonella, Toxoplasma.',
          'Chỉ dùng sữa, phô mai đã tiệt trùng; hâm nóng kỹ đồ nguội, xúc xích trước khi ăn.',
          'Hạn chế cá lớn nhiều thủy ngân (cá kiếm, cá thu đại dương); ưu tiên cá hồi, cá chép, cá rô 2–3 bữa mỗi tuần.',
          'Không rượu bia; cà phê, trà sữa tối đa khoảng 200 mg caffeine mỗi ngày (cỡ 1 ly nhỏ).',
        ],
        image: FB.foodPlate,
        imageFallback: FB.foodSafety,
        imageCaption: 'Mâm cơm đủ chất, nấu chín kỹ.',
      },
      {
        heading: 'Sắt và canxi uống thế nào',
        bullets: [
          'Uống sắt – acid folic đều đặn theo đơn bác sĩ, kể cả sau sinh nếu được dặn.',
          'Sắt hấp thu tốt khi bụng đói hoặc uống cùng nước cam; uống cách canxi, sữa, trà, cà phê ít nhất 2 giờ.',
          'Canxi uống sau bữa ăn và không uống cùng lúc với sắt.',
          'Sắt có thể làm phân đen, táo bón nhẹ: ăn nhiều rau, uống đủ nước.',
        ],
        callout: { kind: 'tip', text: 'Ví dụ: sắt trước bữa sáng 30 phút với nước cam, canxi sau bữa trưa.' },
      },
      {
        heading: 'Mẹ sau sinh: ăn đủ, không kiêng cực đoan',
        bullets: [
          'Ăn đủ cơm, thịt cá, trứng, rau xanh, trái cây; uống đủ nước, nhất là khi cho con bú.',
          'Không cần kiêng rau, trái cây hay ăn mặn quá mức theo quan niệm cũ: dễ thiếu chất, táo bón.',
          'Hạn chế rượu bia, cà phê khi đang cho bú.',
        ],
        callout: { kind: 'warning', text: 'Không tự uống thuốc lợi sữa, thuốc nam khi chưa hỏi bác sĩ.' },
        image: NEW.momPostpartumCare,
        imageFallback: FB.heroFamily,
        imageCaption: 'Mẹ nghỉ ngơi, uống đủ nước ấm.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_4_1_a',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.ironCalciumGap,
        imageFallback: FB.foodPlate,
        imageCaption: 'Uống viên Sắt và viên Canxi cách nhau ít nhất 2 giờ',
        question: 'Bác sĩ kê cho mẹ bầu uống mỗi ngày 1 viên Sắt – Acid folic và 1 viên Canxi. Cách uống nào giúp hấp thu tối ưu nhất?',
        options: [
          no('Gộp cả 2 viên uống chung một lần cùng ly sữa tươi buổi sáng cho khỏi quên', 'Sai! Canxi trong viên thuốc và trong sữa cạnh tranh trực tiếp làm giảm mạnh khả năng hấp thu sắt tại ruột.'),
          ok(
            'Uống Sắt cách Canxi và sữa ít nhất 2 giờ (ví dụ Canxi uống sau bữa sáng, Sắt uống buổi trưa/chiều cùng nước lọc hoặc nước cam giàu Vitamin C)',
            'Đúng. Vitamin C giúp chuyển sắt sang dạng dễ hấp thu gấp nhiều lần, còn khoảng cách ≥ 2 giờ tránh tương tác cản trở với Canxi.',
          ),
          no('Uống viên sắt cùng ly trà xanh đặc cho đỡ tanh', 'Sai. Tanin (chất chát) trong trà và cà phê kết tủa sắt làm thuốc mất tác dụng.'),
        ],
      },
      {
        id: 'q_th_4_1_b',
        kindTag: 'Tình huống thực tế',
        image: FB.foodPlate,
        imageFallback: FB.foodSafety,
        question: 'Nhóm thực phẩm nào mẹ bầu cần TRÁNH trong suốt thai kỳ để phòng nhiễm khuẩn Listeria, Salmonella và ký sinh trùng Toxoplasma?',
        options: [
          no('Cá hồi áp chảo chín kỹ và trứng gà luộc chín hoàn toàn', 'Hai món chín kỹ này rất giàu DHA, Choline và đạm tốt cho não bộ thai nhi.'),
          ok(
            'Sashimi/gỏi cá sống, hàu sống, bò bít-tết tái đỏ, trứng lòng đào sống, nem chua và sữa/phô mai chưa tiệt trùng',
            'Đúng. Vi khuẩn Listeria trong đồ sống/nguội chưa tiệt trùng có thể xuyên qua hàng rào nhau thai gây sẩy thai, thai lưu hoặc nhiễm trùng sơ sinh nặng.',
          ),
          no('Rau cải luộc chín và cam tươi rửa sạch gọt vỏ', 'Hoàn toàn an toàn và tốt cho mẹ bầu.'),
        ],
      },
      {
        id: 'q_th_4_1_c',
        kindTag: 'Mốc cần nhớ',
        question: 'Loại cá biển nào mẹ bầu nên HẠN CHẾ/TRÁNH ăn nhiều vì tích tụ hàm lượng thủy ngân (methylmercury) cao gây hại hệ thần kinh thai nhi?',
        options: [
          no('Cá chép, cá rô đồng, cá cơm nhỏ nấu chín', 'Các loại cá nhỏ/cá nước ngọt này rất ít thủy ngân và giàu dinh dưỡng.'),
          ok(
            'Các loài cá săn mồi cỡ lớn sống lâu năm ở đại dương như cá kiếm, cá mập, cá thu vua (king mackerel), cá ngừ mắt to',
            'Đúng. Thay vào đó mẹ nên ăn 2–3 bữa/tuần các loại cá ít thủy ngân giàu Omega-3 như cá hồi, cá trích, cá thu nhỏ, cá chép nấu chín.',
          ),
          no('Tôm đồng và mực tươi hấp chín', 'Tôm và mực nấu chín có hàm lượng thủy ngân thấp, ăn lượng vừa phải rất tốt.'),
        ],
      },
      {
        id: 'q_th_4_1_d',
        kindTag: 'Mốc cần nhớ',
        question: 'Về đồ uống trong thai kỳ, khuyến cáo của WHO và ACOG về Rượu bia và Caffeine như thế nào?',
        options: [
          no('Uống mỗi ngày 1 lon bia cho con trắng trẻo dễ đẻ', 'Sai hoàn toàn! Rượu bia đi thẳng qua nhau thai gây Hội chứng rượu bào thai (dị tật và chậm phát triển trí tuệ).'),
          ok(
            'KHÔNG có ngưỡng an toàn nào cho rượu bia (kiêng tuyệt đối); còn caffeine (cà phê, trà đặc, trà sữa) giới hạn dưới 200 mg/ngày (tương đương tối đa 1 ly nhỏ)',
            'Đúng. Quá nhiều caffeine làm tăng nguy cơ thai nhẹ cân và mất ngủ, hồi hộp cho mẹ.',
          ),
          no('Được uống thoải mái 4–5 ly cà phê phin đậm đặc mỗi ngày', 'Sai — vượt xa ngưỡng 200 mg caffeine/ngày.'),
        ],
      },
      {
        id: 'q_th_4_1_e',
        kindTag: 'Tránh mẹo sai',
        image: NEW.momPostpartumCare,
        imageFallback: FB.heroFamily,
        question: 'Sau sinh, người nhà khuyên mẹ chỉ ăn cơm trắng với thịt kho thật mặn khô, kiêng tuyệt đối rau xanh, trái cây và canh cá suốt 3 tháng ở cữ. Quan niệm này dẫn tới hậu quả gì?',
        options: [
          no('Giúp đường ruột mẹ và bé săn chắc suốt đời', 'Quan niệm dân gian cũ không có cơ sở khoa học.'),
          ok(
            'Làm mẹ thiếu vitamin – khoáng chất, ít sữa, táo bón nặng nứt hậu môn và tăng huyết áp hậu sản do ăn quá mặn',
            'Đúng. Mẹ sau sinh cần ăn đa dạng đủ 4 nhóm chất, nấu chín ấm, nhiều rau xanh trái cây chín và uống 2,5–3 lít nước ấm/sữa mỗi ngày để tạo sữa.',
          ),
          no('Làm sữa mẹ đặc gấp đôi', 'Sai.'),
        ],
      },
      {
        id: 'q_th_4_1_f',
        kindTag: 'Tình huống thực tế',
        question: 'Khi uống viên sắt trong thai kỳ, mẹ thấy hơi táo bón và phân sẫm màu. Cách khắc phục nào đúng?',
        options: [
          no('Bỏ hẳn không uống sắt nữa từ tháng thứ 5 tới lúc sinh', 'Sai! Nửa sau thai kỳ nhu cầu sắt tăng vọt; bỏ sắt gây thiếu máu cho mẹ và tăng nguy cơ băng huyết sau sinh.'),
          ok(
            'Uống nhiều nước lọc trong ngày, ăn tăng rau xanh/trái cây (đu đủ chín, chuối, thanh long), vận động nhẹ và báo bác sĩ đổi sang dạng sắt hữu cơ dễ dung nạp hơn nếu vẫn khó chịu',
            'Đúng. Không tự ý ngưng sắt và cũng không tự mua thuốc xổ mạnh.',
          ),
          no('Nhịn uống nước để đỡ đi vệ sinh', 'Càng nhịn nước táo bón càng nặng hơn.'),
        ],
      },
      {
        id: 'q_th_4_1_g',
        kindTag: 'Mốc cần nhớ',
        question: 'Vi chất Acid Folic (Vitamin B9) có vai trò đặc biệt quan trọng nhất vào giai đoạn nào để phòng dị tật ống thần kinh cho thai nhi?',
        options: [
          no('Chỉ cần uống trong tuần cuối cùng trước khi đi đẻ', 'Quá muộn đối với việc đóng ống thần kinh (ống thần kinh của phôi đóng hoàn tất ngay từ ngày thứ 28 của thai kỳ!).'),
          ok(
            'Tốt nhất uống dự phòng từ trước khi mang thai 1–3 tháng và duy trì đều đặn suốt 3 tháng đầu cũng như cả thai kỳ theo chỉ định bác sĩ',
            'Đúng. Bổ sung sớm 400–600 mcg Acid Folic/ngày giảm tới 50–70% dị tật ống thần kinh.',
          ),
          no('Chỉ dành cho mẹ sinh mổ', 'Sai — mọi phụ nữ mang thai đều cần Acid Folic.'),
        ],
      },
    ],
    source: 'Viện Dinh dưỡng Quốc gia · Bộ Y tế · WHO',
  },
  {
    id: 'th_breastmilk_no_honey',
    topicId: 'topic_nutrition',
    lessonNo: '4.2',
    title: 'Sữa mẹ 6 tháng đầu & Các món cấm cho trẻ < 1 tuổi',
    summary:
      'Sữa mẹ là thức ăn tốt nhất cho bé. Bài này nhắc các mốc bú mẹ và những thứ tuyệt đối không cho trẻ dưới 1 tuổi.',
    readMinutes: 3,
    heroImage: NEW.noHoneyUnder1,
    heroFallback: FB.heroFamily,
    keyTakeaway: 'Bú mẹ hoàn toàn 6 tháng đầu, không cần nước lọc; tuyệt đối không cho trẻ dưới 1 tuổi ăn mật ong.',
    sections: [
      {
        heading: 'Bú mẹ: các mốc quan trọng',
        bullets: [
          'Cho bú sớm trong 1 giờ đầu sau sinh, da kề da với mẹ.',
          'Bú mẹ hoàn toàn 6 tháng đầu: không cần nước lọc, nước cam thảo, nước đường, kể cả khi trời nóng.',
          'Từ 6 tháng: bắt đầu ăn dặm và tiếp tục bú mẹ tới 24 tháng hoặc lâu hơn.',
          'Gặp khó khăn khi cho bú: hỏi nữ hộ sinh, bác sĩ hoặc chuyên viên tư vấn sữa mẹ.',
        ],
        callout: {
          kind: 'tip',
          text: 'Theo Nghị định 100/2014/NĐ-CP, app không quảng cáo sữa thay thế sữa mẹ cho trẻ dưới 24 tháng, bình bú và vú ngậm nhân tạo.',
        },
        image: FB.heroFamily,
        imageFallback: FB.heroHome,
        imageCaption: 'Da kề da, bú sớm trong giờ đầu.',
      },
      {
        heading: 'Món cấm cho trẻ dưới 1 tuổi',
        bullets: [
          'Mật ong dưới mọi hình thức (pha nước, bôi miệng, trộn bột): có thể chứa bào tử Clostridium botulinum gây ngộ độc, liệt cơ.',
          'Muối, nước mắm, hạt nêm, đường trong đồ ăn dặm: thận bé chưa xử lý được, bé dễ quen vị mặn ngọt.',
          'Sữa bò tươi thay cho bữa bú chính: thiếu sắt, khó tiêu (dùng ít để nấu bột thì được).',
          'Nước trái cây, trà, cà phê, nước ngọt có ga.',
        ],
        callout: {
          kind: 'danger',
          text: 'Bé dưới 1 tuổi bị táo bón, yếu cơ, khóc yếu, bú kém sau khi ăn mật ong: đi viện ngay.',
        },
      },
    ],
    quizzes: [
      {
        id: 'q_th_4_2_a',
        kindTag: 'Tình huống thực tế',
        question: 'Mùa hè nắng nóng 37°C, bé 4 tháng tuổi bú mẹ hoàn toàn. Ông bà lo bé khát cổ nên muốn đút thêm 30 ml nước lọc sau mỗi cữ bú. Bạn nên giải thích thế nào?',
        options: [
          no('Đồng ý cho uống nước lọc vì trời nóng sữa mẹ đặc không đủ nước', 'Sai! Kể cả ở khí hậu nóng, sữa mẹ có tới ~88% là nước tinh khiết đúng thẩm thấu cho bé.'),
          ok(
            'Không cần thêm nước lọc cho trẻ dưới 6 tháng bú mẹ hoàn toàn — chỉ cần cho bé bú mẹ thường xuyên hơn theo nhu cầu',
            'Đúng theo WHO/UNICEF: cho trẻ nhỏ uống nước lọc làm đầy dạ dày nhỏ xíu khiến bé bú ít sữa đi, tăng nguy cơ sụt cân và hạ natri máu.',
          ),
          no('Thay nước lọc bằng nước cam thảo hoặc nước rau má loãng cho mát', 'Sai! Tuyệt đối không cho trẻ < 6 tháng uống nước lá hay thảo dược.'),
        ],
      },
      {
        id: 'q_th_4_2_b',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.noHoneyUnder1,
        imageFallback: FB.heroFamily,
        imageCaption: 'Tuyệt đối không dùng mật ong cho trẻ dưới 12 tháng tuổi',
        question: 'Vì sao MẬT ONG bị cấm tuyệt đối dưới mọi hình thức (rơ lưỡi, pha nước ấm, hấp quất trị ho, nướng bánh) cho trẻ dưới 1 tuổi?',
        options: [
          no('Chỉ vì mật ong ngọt làm sâu răng sữa chưa mọc', 'Không phải lý do nguy hiểm tính mạng.'),
          ok(
            'Mật ong có thể chứa bào tử vi khuẩn Clostridium botulinum chịu nhiệt cao; ruột trẻ < 1 tuổi chưa đủ lợi khuẩn ức chế nên bào tử nảy mầm tiết độc tố gây liệt cơ, suy hô hấp tử vong',
            'Đúng. Đun sôi nước hay hấp cách thủy thông thường tại nhà KHÔNG tiêu diệt được bào tử Botulinum!',
          ),
          no('Chỉ mật ong rừng mới độc còn mật ong siêu thị tiệt trùng thì rơ lưỡi thoải mái', 'Sai! Mọi loại mật ong thương mại hay tự nhiên đều chống chỉ định cho trẻ < 12 tháng.'),
        ],
      },
      {
        id: 'q_th_4_2_c',
        kindTag: 'Tránh mẹo sai',
        question: 'Bé 7 tháng bắt đầu ăn cháo/bột ăn dặm. Nguyên tắc nêm gia vị nào đúng chuẩn Viện Dinh dưỡng & WHO cho trẻ dưới 1 tuổi?',
        options: [
          ok(
            'KHÔNG nêm muối, nước mắm, hạt nêm hay đường vào đồ ăn dặm của trẻ dưới 1 tuổi',
            'Đúng. Lượng natri tự nhiên có sẵn trong sữa, thịt, cá, rau củ đã vừa đủ cho thận non nớt của bé.',
          ),
          no('Phải nêm nước mắm mặn đậm đà thì bé mới cứng xương và chịu ăn', 'Sai! Ăn mặn sớm tạo gánh nặng lớn cho thận của trẻ và hình thành thói quen ăn mặn gây tăng huyết áp về già.'),
          no('Không nêm muối nhưng nêm bột canh / hạt nêm hầm xương thì được', 'Sai vì hạt nêm và bột canh thực chất chứa tỷ lệ muối natri rất cao.'),
        ],
      },
      {
        id: 'q_th_4_2_d',
        kindTag: 'Mốc cần nhớ',
        image: FB.heroFamily,
        imageFallback: FB.heroHome,
        question: 'Thời điểm vàng cho bé da kề da với mẹ và tập bú cữ sữa non đầu tiên sau sinh là khi nào?',
        options: [
          no('Chờ sau 24 giờ cho mẹ hết mệt và tráng ruột cho bé bằng nước đường trước', 'Sai! Không tráng ruột bằng nước đường hay sữa khác khi mẹ có thể cho bú; những giọt sữa non vàng sánh đầu tiên là "liều vắc-xin sống" quý giá nhất.'),
          ok(
            'Càng sớm càng tốt ngay trong 1 GIỜ ĐẦU sau sinh (khi mẹ và bé ổn định)',
            'Đúng. Da kề da và bú sớm trong giờ đầu giúp ổn định thân nhiệt, đường huyết của bé và kích thích tử cung mẹ co hồi chống băng huyết.',
          ),
          no('Đợi ngày thứ 3 ngực căng cứng mới cho bé ngậm bắt vú lần đầu', 'Sai. Chính phản xạ mút vú sớm của bé mới gọi sữa về nhanh và tránh tắc tia sữa.'),
        ],
      },
      {
        id: 'q_th_4_2_e',
        kindTag: 'Tình huống thực tế',
        question: 'Có nên dùng sữa bò tươi thanh trùng/tiệt trùng đóng hộp thay thế cho sữa mẹ làm nguồn sữa chính của trẻ dưới 12 tháng tuổi không?',
        options: [
          no('Được từ 6 tháng tuổi vì sữa tươi mát và tiện', 'Sai! Trẻ dưới 12 tháng uống sữa bò tươi làm bữa chính dễ bị thiếu máu thiếu sắt, quá tải đạm – khoáng cho thận và vi xuất huyết đường ruột.'),
          ok(
            'Không — dưới 12 tháng tuổi không dùng sữa bò tươi làm đồ uống chính; tiếp tục duy trì sữa mẹ kết hợp ăn dặm từ tròn 6 tháng',
            'Đúng theo khuyến cáo của WHO, AAP và Bộ Y tế.',
          ),
          no('Được nếu pha loãng sữa tươi với nước cơm 1:1', 'Sai — pha loãng càng làm thiếu hụt vi chất và năng lượng.'),
        ],
      },
      {
        id: 'q_th_4_2_f',
        kindTag: 'Mốc cần nhớ',
        question: 'Độ tuổi chuẩn được WHO và Bộ Y tế khuyến nghị để bắt đầu cho trẻ ăn bổ sung (ăn dặm) là khi nào?',
        options: [
          no('Từ 3 tháng tuổi để bé cứng cáp nhanh biết lẫy', 'Ăn dặm quá sớm trước 4 tháng khi men tiêu hóa tinh bột chưa đủ dễ gây rối loạn tiêu hóa, dị ứng và giảm lượng sữa mẹ.'),
          ok(
            'Khi trẻ tròn 6 tháng tuổi (180 ngày) đồng thời có dấu hiệu sẵn sàng: giữ vững đầu cổ, biết ngồi có tựa và hào hứng với thức ăn',
            'Đúng. Bắt đầu từ lỏng đến đặc, từ ít đến nhiều, và tiếp tục bú mẹ tới 24 tháng hoặc lâu hơn.',
          ),
          no('Để qua 10 tháng mới tập ăn dặm cho nhàn', 'Quá muộn! Sau 6 tháng riêng sữa không còn đáp ứng đủ sắt, kẽm và năng lượng cho đà lớn nhanh của bé.'),
        ],
      },
      {
        id: 'q_th_4_2_g',
        kindTag: 'Tránh mẹo sai',
        question: 'Về nước ép trái cây đóng hộp hoặc vắt nguyên chất cho trẻ dưới 1 tuổi, khuyến cáo của Viện Hàn lâm Nhi khoa Hoa Kỳ (AAP) là gì?',
        options: [
          no('Uống 2 bình nước ép ngọt mỗi ngày thay rau củ', 'Sai! Nước ép mất hết chất xơ, chứa nhiều đường tự do gây đầy bụng, tiêu chảy thẩm thấu và sâu răng sớm.'),
          ok(
            'Không khuyến khích cho trẻ dưới 1 tuổi uống nước ép trái cây; từ 6 tháng tuổi nên cho bé ăn trực tiếp trái cây tươi nghiền/cắt mềm an toàn để giữ trọn chất xơ',
            'Đúng. Trái cây nguyên phần nghiền/bào mềm vừa giàu chất xơ chống táo bón vừa tập kỹ năng nhai nuốt.',
          ),
          no('Pha nước ép với mật ong cho bé dễ uống', 'Sai kép: vừa dư đường vừa phạm điều cấm mật ong < 1 tuổi.'),
        ],
      },
    ],
    source: 'WHO · Bộ Y tế · Nghị định 100/2014/NĐ-CP · AAP',
  },
  {
    id: 'th_food_cut_choking',
    topicId: 'topic_nutrition',
    lessonNo: '4.3',
    title: 'Quy tắc cắt dọc thức ăn tròn chống hóc (6 tháng – 3 tuổi)',
    summary:
      'Đường thở của trẻ nhỏ chỉ to cỡ ống hút. Thức ăn tròn, trơn, cứng là nguyên nhân gây hóc hay gặp nhất.',
    readMinutes: 3,
    heroImage: FB.foodCut,
    heroFallback: FB.babyCheck,
    keyTakeaway:
      'Nho, cà chua bi bổ dọc làm tư; xúc xích bổ dọc rồi thái nhỏ; bé luôn ngồi thẳng khi ăn và có người lớn ngồi cạnh.',
    sections: [
      {
        heading: 'Cắt thế nào cho an toàn',
        bullets: [
          'Nho, cà chua bi, việt quất to: bổ dọc làm tư, không cắt lát tròn.',
          'Xúc xích, chả: bổ dọc làm tư theo chiều dài rồi thái miếng nhỏ.',
          'Thịt, rau củ cứng: nấu mềm, thái sợi nhỏ hoặc nghiền; táo sống thì bào mỏng.',
          'Bỏ hạt, xương, vỏ cứng trước khi đưa cho bé.',
        ],
      },
      {
        heading: 'Món nên tránh với trẻ dưới 4 tuổi',
        bullets: [
          'Hạt nguyên viên: lạc, hạt điều, hạt dưa, bỏng ngô.',
          'Kẹo cứng, kẹo dẻo, kẹo cao su, thạch rau câu dạng cốc nhỏ.',
          'Thịt dai miếng lớn, cá còn xương.',
          'Đồ chơi nhỏ, pin cúc áo, nam châm cũng phải để xa tầm tay bé.',
        ],
        callout: { kind: 'danger', text: 'Bé hóc không ho ra tiếng, tím môi: mở ngay SOS Hóc dị vật và gọi 115.' },
      },
      {
        heading: 'Thói quen bàn ăn an toàn',
        bullets: [
          'Bé ngồi ghế ăn thẳng lưng; không vừa ăn vừa chạy, cười đùa, nằm hay xem điện thoại.',
          'Người lớn luôn ngồi cạnh, không ép ăn, không đút khi bé đang khóc.',
          'Ọe là phản xạ bảo vệ (bé đỏ mặt, ho ra được); hóc thì bé im lặng, không thở được.',
        ],
        image: FB.heimlich,
        imageFallback: FB.babyCheck,
        imageCaption: 'Học sơ cứu hóc trước khi cho bé ăn dặm.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_4_3_a',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizCutGrapeHotdog,
        imageFallback: FB.foodCut,
        imageCaption: 'Cắt khoanh tròn dễ bít khí quản (✕) — Phải bổ dọc làm tư (✓)',
        question: 'Khi chuẩn bị quả nho, cà chua bi hoặc khúc xúc xích cho bé 18 tháng tuổi ăn, cách cắt nào AN TOÀN chống hóc?',
        options: [
          no('Để nguyên quả nho tròn cho bé tự cắn đôi', 'Rất nguy hiểm! Quả nho tròn trơn có đường kính đúng bằng khí quản trẻ nhỏ, trượt vào là bít kín như nút chai.'),
          ok(
            'Bóc bỏ hạt (nếu có) và BỔ DỌC LÀM TƯ theo chiều dài thành từng thanh/mảnh hẹp nhỏ',
            'Đúng. Hình dáng mảnh dẹt bổ dọc không thể tạo thành "nút tròn" bít kín toàn bộ khẩu kính đường thở của bé.',
          ),
          no('Cắt ngang thành từng khoanh tròn mỏng như đồng xu', 'Sai! Khoanh tròn xúc xích hay cà rốt vẫn úp khít chặn ngang đường thở của trẻ 1–3 tuổi.'),
        ],
      },
      {
        id: 'q_th_4_3_b',
        kindTag: 'Tình huống thực tế',
        question: 'Nhóm món ăn vặt nào là thủ phạm gây hóc dị vật đường thở nguy hiểm hàng đầu, cần TRÁNH cho trẻ dưới 4 tuổi?',
        options: [
          no('Đậu phụ non hấp mềm và chuối chín dằm nhỏ', 'Đây là các món mềm dễ tan, phù hợp cho trẻ ăn dặm.'),
          ok(
            'Thạch rau câu dạng cốc nhỏ mút mạnh, trân châu dai to, các loại hạt cứng nguyên viên (lạc, hạt điều, hạt dưa), bỏng ngô và kẹo cứng/kẹo dẻo tròn',
            'Đúng! Đặc biệt thạch cốc nhỏ và trân châu trơn dai khi hút mạnh sẽ lao thẳng vào thanh – khí quản và biến dạng bít chặt rất khó lấy ra.',
          ),
          no('Bí đỏ hấp chín nghiền mịn', 'Hoàn toàn an toàn.'),
        ],
      },
      {
        id: 'q_th_4_3_c',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 9 tháng đang tập ăn dặm bỗng nhiên ỌE (gagging): mặt hơi đỏ, lưỡi đẩy thức ăn ra trước, ho khạc ra tiếng rồi nhè miếng thức ăn ra. Bố mẹ nên làm gì?',
        options: [
          no('Hoảng loạn móc sâu ngón tay vào cổ họng bé ngay', 'Sai! Móc họng mù khi bé đang tự ọe đẩy ra sẽ ấn ngược miếng thức ăn tụt sâu vào thanh quản gây hóc thật!'),
          ok(
            'Giữ bình tĩnh ngồi đối diện quan sát, động viên bé tự ho/nhè ra — đây là phản xạ ỌE bảo vệ tự nhiên khác với HÓC TẮC NGHẼN (im lặng không khóc/ho được, tím môi)',
            'Đúng. Chỉ can thiệp sơ cứu vỗ lưng – ấn ngực / Heimlich ngay lập tức khi trẻ bị HÓC TẮC NGHẼN HOÀN TOÀN (không ho ra tiếng, không khóc được, khó thở, tím tái).',
          ),
          no('Cho bé uống ngay một ngụm nước lớn trôi miếng ăn xuống', 'Sai. Đang ọe/sặc mà đổ nước vào càng dễ sặc nước vào phổi.'),
        ],
      },
      {
        id: 'q_th_4_3_d',
        kindTag: 'Tránh mẹo sai',
        question: 'Thói quen cho ăn nào dưới đây làm TĂNG VỌT nguy cơ sặc và hóc dị vật đường thở ở trẻ 0–3 tuổi?',
        options: [
          no('Cho bé ngồi thẳng lưng trong ghế ăn dặm cố định, cả nhà ngồi ăn tập trung không bật tivi', 'Đây là nguyên tắc bàn ăn an toàn chuẩn nhất.'),
          ok(
            'Bế rong chạy theo đút cháo khi bé đang khóc giãy, vừa ăn vừa nô đùa chạy nhảy, hoặc cho bé nằm ngửa bú bình / ngậm thức ăn',
            'Đúng! Khi trẻ khóc thét hoặc cười sặc sụa lúc chạy nhảy, nắp thanh môn mở toang làm thức ăn bị hít thẳng vào khí – phế quản.',
          ),
          no('Gỡ kỹ sạch xương cá và hạt trái cây trước khi đưa lên khay ăn của bé', 'Đây là việc làm an toàn bắt buộc.'),
        ],
      },
      {
        id: 'q_th_4_3_e',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.chokingDonts,
        imageFallback: FB.chokingBackblow,
        imageCaption: 'Không móc họng mù khi không nhìn thấy dị vật lộ rõ',
        question: 'Nếu trẻ 8 tháng (< 1 tuổi) bị hóc dị vật tắc nghẽn hoàn toàn (không khóc, không ho được, tím môi) và VẪN CÒN TỈNH, thao tác sơ cứu chuẩn là gì?',
        options: [
          no('Dốc ngược hai chân bé lên trời lắc mạnh hoặc thọc ngón tay móc họng mù', 'Cấm tuyệt đối! Dốc ngược gây chấn thương cổ – xuất huyết não; móc mù đẩy dị vật lọt sâu hơn.'),
          ok(
            'Gọi 115 bật loa ngoài, thực hiện luân phiên 5 lần VỖ LƯNG (giữa hai bả vai, đầu thấp hơn ngực) + 5 lần ẤN NGỰC bằng 2 NGÓN TAY giữa xương ức ngay dưới đường nối hai núm vú',
            'Đúng thống nhất chuẩn sơ cứu nhũ nhi! Và nếu bé lả đi mất phản ứng thì dừng ngay để đặt nằm ngửa trên mặt phẳng cứng ép tim CPR.',
          ),
          no('Đứng sau lưng ép bụng Heimlich mạnh như người lớn', 'Sai! Không làm nghiệm pháp ép bụng Heimlich cho trẻ dưới 1 tuổi vì dễ gây vỡ gan, lách.'),
        ],
      },
      {
        id: 'q_th_4_3_f',
        kindTag: 'Tình huống thực tế',
        image: FB.heimlich,
        imageFallback: FB.babyCheck,
        question: 'Với trẻ lớn hơn từ 1 đến 3 tuổi bị hóc dị vật tắc nghẽn hoàn toàn (ôm cổ, không nói/ho được) và còn tỉnh táo, kỹ thuật sơ cứu nào được áp dụng?',
        options: [
          no('Cho ăn ngay một nắm cơm to nuốt nghẹn xuống', 'Mẹo dân gian cực kỳ nguy hiểm — làm tắc nghẽn hoàn toàn không còn khe thở!'),
          ok(
            'Quỳ sau lưng trẻ, vòng hai tay qua eo và thực hiện ấn bụng Heimlich (nắm đấm đặt trên rốn, dưới mũi ức, giật dứt khoát hướng vào trong và lên trên) cho tới khi dị vật bật ra',
            'Đúng. Nếu trẻ lả đi bất tỉnh thì nhẹ nhàng đỡ trẻ nằm ngửa xuống sàn phẳng cứng và chuyển ngay sang ép tim CPR + gọi 115.',
          ),
          no('Vỗ nhẹ lên đỉnh đầu bé', 'Hoàn toàn không có tác dụng tống dị vật.'),
        ],
      },
      {
        id: 'q_th_4_3_g',
        kindTag: 'Mốc cần nhớ',
        question: 'Cách chế biến cà rốt, táo sống cho bé 8–12 tháng tuổi tập cầm bốc (BLW / ăn dặm tự chỉ huy) như thế nào để không bị hóc?',
        options: [
          no('Cắt thanh cà rốt sống và miếng táo sống cứng giòn đưa bé gặm', 'Sai! Táo sống và cà rốt sống giòn cứng rất dễ gãy thành mảnh sắc nhọn gây hóc cho trẻ chưa có răng hàm.'),
          ok(
            'Hấp chín mềm cà rốt/táo tới mức bố mẹ dùng 2 ngón tay cái và trỏ bóp nhẹ là nát được (hoặc bào sợi thật mỏng với táo tươi)',
            'Đúng. "Test bóp nhẹ bằng đầu ngón tay" mô phỏng đúng lực nhai của lợi trẻ nhỏ — bóp nát dễ dàng mới an toàn cho bé.',
          ),
          no('Cắt hạt lựu cứng nhỏ cỡ viên lạc sống', 'Viên cứng cỡ hạt lạc lại càng dễ lọt thẳng vào phế quản!'),
        ],
      },
    ],
    relatedPracticeId: 'prac_choking_toddler',
    relatedSosId: 'hoc-di-vat',
    source: 'AAP · CDC · Bệnh viện Nhi Trung ương',
  },

  // ======================= CĐ 5: CHĂM MẸ SAU SINH & MỐC PHÁT TRIỂN =======================
  {
    id: 'th_mom_postpartum_redflags',
    topicId: 'topic_postpartum_milestones',
    lessonNo: '5.1',
    title: 'Cờ đỏ hậu sản của Mẹ trong 6 tuần đầu',
    summary:
      'Sau sinh cả nhà dồn sự chú ý vào bé, nhưng 6 tuần đầu cũng là lúc mẹ dễ gặp biến chứng nguy hiểm nhất.',
    readMinutes: 3,
    heroImage: NEW.momPostpartumCare,
    heroFallback: FB.pregnantMom,
    keyTakeaway:
      'Ướt đẫm 1 băng vệ sinh trong 1 giờ, đau đầu mờ mắt, đau ngực khó thở: mẹ phải đi cấp cứu ngay, không cố chịu.',
    sections: [
      {
        heading: 'Cờ đỏ cần gọi 115 hoặc đi cấp cứu',
        bullets: [
          'Ra máu ướt đẫm 1 băng vệ sinh trong 1 giờ, hoặc ra cục máu đông to cỡ quả trứng: nghi băng huyết.',
          'Đau đầu dữ dội, nhìn mờ, đau vùng trên rốn, phù mặt tay: tiền sản giật sau sinh.',
          'Đau ngực, khó thở đột ngột, ho ra máu: nghi tắc mạch phổi.',
          'Co giật, ngất, có ý nghĩ làm hại bản thân hoặc con.',
        ],
        callout: { kind: 'danger', text: 'Có một trong các dấu hiệu trên: gọi 115 ngay, kể cả khi đã xuất viện.' },
      },
      {
        heading: 'Cần đi khám trong ngày',
        bullets: [
          'Sốt từ 38°C, sản dịch có mùi hôi, đau bụng dưới tăng dần.',
          'Vết mổ hoặc vết khâu tầng sinh môn sưng đỏ, chảy mủ, toác ra.',
          'Bắp chân một bên sưng, nóng, đau (nghi huyết khối).',
          'Một vùng vú sưng đỏ, đau, kèm sốt (nghi viêm tắc tia sữa).',
        ],
      },
      {
        heading: 'Sức khỏe tinh thần của mẹ',
        bullets: [
          'Buồn, hay khóc trong 2 tuần đầu là thường gặp và tự giảm dần.',
          'Buồn bã, mất hứng thú, kiệt sức, mất ngủ kéo dài quá 2 tuần: có thể là trầm cảm sau sinh, cần gặp bác sĩ.',
          'Người thân thay ca cho mẹ ngủ, chia việc nhà; mẹ hoàn toàn được phép nhờ giúp đỡ.',
        ],
        callout: {
          kind: 'warning',
          text: 'Mẹ có ý nghĩ làm hại bản thân hoặc con: gọi 115 hoặc đưa mẹ tới viện ngay, không để mẹ ở một mình.',
        },
        image: FB.parentCalm,
        imageFallback: FB.heroFamily,
        imageCaption: 'Bố mẹ thay ca để mẹ được nghỉ.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_5_1_a',
        kindTag: 'Tình huống thực tế',
        image: NEW.momPostpartumCare,
        imageFallback: FB.pregnantMom,
        question: 'Ngày thứ 4 sau sinh về nhà, mẹ thấy máu đỏ tươi chảy ra ướt đẫm cả miếng băng vệ sinh dày chỉ trong vòng chưa đầy 1 giờ kèm hoa mắt chóng mặt. Cần làm gì ngay?',
        options: [
          no('Uống trà gừng nóng đắp chăn nằm nghỉ xem có tự cầm không', 'Sai nguy hiểm! Đây là dấu hiệu BĂNG HUYẾT HẬU SẢN thứ phát, có thể sốc mất máu rất nhanh.'),
          ok(
            'Gọi 115 hoặc đưa mẹ tới cấp cứu sản khoa NGAY LẬP TỨC, cho mẹ nằm đầu thấp giữ ấm và mang theo băng đã thấm máu',
            'Đúng. Ướt đẫm ≥ 1 băng vệ sinh lớn trong 1 giờ hoặc ra cục máu đông to cỡ quả trứng/quả chanh là cấp cứu đỏ của mẹ sau sinh.',
          ),
          no('Đợi tới lịch tái khám hậu sản sau 4 tuần', 'Sai. Băng huyết phải cấp cứu tính bằng phút.'),
        ],
      },
      {
        id: 'q_th_5_1_b',
        kindTag: 'Tình huống thực tế',
        image: FB.parentCalm,
        imageFallback: FB.heroFamily,
        question: 'Sau sinh 3 tuần, mẹ vẫn liên tục khóc lóc, tự trách mình vô dụng, mất ngủ trắng đêm ngay cả khi có người bế bé giúp và không còn chút hứng thú nào. Gia đình nên hiểu và làm gì?',
        options: [
          no('Trách mẹ "sướng quá hóa rồ, ai đẻ xong chẳng thế, cố lên là hết"', 'Sai! Lời phán xét làm người mẹ thu mình giấu bệnh, khiến trầm cảm sau sinh chuyển nặng rất nguy hiểm.'),
          no('Cứ để tự nhiên vài tháng sau sẽ tự khỏi', 'Sai. Hội chứng buồn thoáng qua (Baby Blues) thường tự giảm trong 2 tuần đầu; kéo dài quá 2 tuần là dấu hiệu Trầm cảm sau sinh.'),
          ok(
            'Thấu hiểu đây là bệnh lý Trầm cảm sau sinh (do biến đổi nội tiết + kiệt sức), san sẻ ca đêm cho mẹ ngủ và đưa mẹ đi khám bác sĩ tâm lý/tâm thần sớm',
            'Đúng. Đặc biệt nếu mẹ xuất hiện ý nghĩ muốn làm hại bản thân hoặc em bé, tuyệt đối không để mẹ ở một mình và đưa đi hỗ trợ y tế ngay.',
          ),
        ],
      },
      {
        id: 'q_th_5_1_c',
        kindTag: 'Mốc cần nhớ',
        question: 'Dấu hiệu nào ở chân hoặc ngực của sản phụ sau sinh (đặc biệt sau mổ lấy thai hoặc nằm bất động lâu) cảnh báo nguy cơ HUYẾT KHỐI TẮC MẠCH cần cấp cứu ngay?',
        options: [
          no('Hai bàn chân hơi mỏi đều nhau sau khi bế bé đi lại', 'Đây là mỏi cơ thông thường.'),
          ok(
            'Một bên bắp chân sưng to, nóng đỏ, đau tức bất thường; HOẶC đột ngột đau ngực, khó thở, tim đập nhanh',
            'Đúng! Giai đoạn hậu sản máu có xu hướng tăng đông; cục máu đông ở tĩnh mạch sâu chân có thể trôi lên gây tắc mạch phổi đe dọa tính mạng.',
          ),
          no('Ngón tay hơi tê nhẹ buổi sáng', 'Ít liên quan tới tắc mạch sâu.'),
        ],
      },
      {
        id: 'q_th_5_1_d',
        kindTag: 'Tình huống thực tế',
        question: 'Mẹ sau sinh 10 ngày sốt 38,6°C kèm rét run, sản dịch chuyển sang mùi hôi khẳn và đau tức vùng bụng dưới. Đây là dấu hiệu gì?',
        options: [
          no('Cảm gió thông thường, chỉ cần xông lá sả trùm chăn kín', 'Sai! Xông hơi mất nước và làm nhiễm trùng tử cung tiến triển thành nhiễm trùng huyết.'),
          ok(
            'Nghi nhiễm khuẩn hậu sản (viêm nội mạc tử cung / sót nhau) — cần đi khám chuyên khoa Sản ngay trong ngày để điều trị kháng sinh kịp thời',
            'Đúng. Sản dịch bình thường chỉ có mùi tanh nhẹ như kinh nguyệt và nhạt màu dần; sản dịch hôi kèm sốt là cờ đỏ nhiễm trùng.',
          ),
          no('Do sữa mới về nên sản dịch đổi mùi', 'Sai hoàn toàn. Căng sữa sinh lý không bao giờ làm sản dịch có mùi hôi thối.'),
        ],
      },
      {
        id: 'q_th_5_1_e',
        kindTag: 'Tránh mẹo sai',
        question: 'Để phòng ngừa huyết khối tĩnh mạch và giúp sản dịch thoát tốt, tử cung co hồi nhanh sau sinh, mẹ nên vận động như thế nào?',
        options: [
          no('Nằm bất động tuyệt đối trên giường suốt 30 ngày đầu kiêng bước chân xuống đất', 'Sai lầm cực kỳ hại! Nằm bất động lâu làm ứ đọng sản dịch và tăng vọt nguy cơ cục máu đông tắc mạch.'),
          ok(
            'Xoay trở nhẹ trên giường sớm và tập ngồi dậy, đi lại nhẹ nhàng trong phòng ngay khi bác sĩ/hộ sinh cho phép (thường sau 6–24 giờ tùy sinh thường hay sinh mổ)',
            'Đúng. Vận động nhẹ sớm giúp nhu động ruột hồi phục nhanh, ngừa dính ruột, ngừa tắc mạch và thoát sản dịch tốt.',
          ),
          no('Tập gập bụng nặng và chạy bộ ngay tuần đầu sau sinh', 'Sai. Tập nặng quá sớm gây tổn thương sàn chậu và vết mổ/vết khâu.'),
        ],
      },
      {
        id: 'q_th_5_1_f',
        kindTag: 'Tình huống thực tế',
        question: 'Một bên bầu ngực của mẹ đang cho con bú xuất hiện mảng sưng cứng, nóng đỏ rực, đau nhức kèm mẹ sốt 38,5°C và ớn lạnh. Mẹ nên làm gì?',
        options: [
          no('Lấy lược chải mạnh hoặc nhờ người bóp nặn thật thô bạo vào cục cứng đang đỏ nóng, đồng thời cai sữa bên đó luôn', 'Sai! Nhồi bóp mạnh làm dập mô tuyến vú gây áp-xe vú nặng hơn; ngưng thoát sữa càng làm ứ tắc.'),
          ok(
            'Vẫn tiếp tục cho bé bú/hút thoát sữa nhẹ nhàng, chườm mát giảm sưng giữa các cữ và đi khám bác sĩ Sản ngay trong ngày để điều trị viêm tuyến vú (kê kháng sinh an toàn cho mẹ cho con bú nếu cần)',
            'Đúng. Phác đồ mới về viêm tắc tia sữa ưu tiên thoát sữa êm ái, giảm phù nề (chườm mát nhẹ) thay vì chườm bỏng và nhồi nặn thô bạo.',
          ),
          no('Đắp cao dán nóng hoặc lá dại giã sống lên đầu ti trước khi cho bé bú', 'Sai — gây bỏng da vú và nhiễm khuẩn miệng bé.'),
        ],
      },
      {
        id: 'q_th_5_1_g',
        kindTag: 'Tình huống thực tế',
        question: 'Mẹ sau sinh 5 ngày đo huyết áp thấy 155/100 mmHg kèm đau đầu âm ỉ vùng gáy và nhìn lóa. Lúc mang thai huyết áp mẹ hoàn toàn bình thường. Có nguy hiểm không?',
        options: [
          no('Không sao vì đẻ xong rồi thì không thể bị tiền sản giật nữa', 'Sai! Khoảng 1/3 số ca sản giật xảy ra SAU KHI SINH, kể cả ở mẹ không tăng huyết áp lúc mang bầu.'),
          ok(
            'Rất nguy hiểm — đây là Tiền sản giật hậu sản, cần đưa mẹ tới bệnh viện kiểm soát huyết áp và ngừa co giật ngay lập tức',
            'Đúng. Bất kỳ cơn đau đầu dữ dội, nhìn mờ hay huyết áp ≥ 140/90 nào trong 6 tuần hậu sản đều phải đi viện ngay.',
          ),
          no('Chỉ do thiếu máu nên uống viên bổ máu là khỏi', 'Sai — huyết áp 155/100 mmHg là tăng huyết áp cần can thiệp y tế khẩn.'),
        ],
      },
    ],
    source: 'Bộ Y tế · WHO · ACOG',
  },
  {
    id: 'th_cord_bath',
    topicId: 'topic_postpartum_milestones',
    lessonNo: '5.2',
    title: 'Chăm sóc cuống rốn khô thoáng & Tắm bé an toàn',
    summary: 'Rốn sạch và khô sẽ tự rụng sau khoảng 1–2 tuần. Tắm đúng cách giúp bé sạch, ấm và an toàn.',
    readMinutes: 3,
    heroImage: NEW.cordDryCare,
    heroFallback: FB.swaddleTowel,
    keyTakeaway:
      'Giữ rốn sạch – khô – thoáng, không bôi đắp gì; khi tắm luôn giữ một tay đỡ bé, không rời mắt dù chỉ vài giây.',
    sections: [
      {
        heading: 'Chăm cuống rốn',
        bullets: [
          'Rửa tay sạch trước khi chạm vào vùng rốn.',
          'Gấp mép tã xuống dưới chân rốn để rốn khô thoáng, không thấm nước tiểu.',
          'Rốn bẩn: lau bằng nước sạch hoặc nước muối sinh lý, thấm khô bằng gạc sạch.',
          'Không rắc bột, không đắp lá, không bôi nghệ, không băng kín rốn.',
        ],
        callout: {
          kind: 'warning',
          text: 'Chân rốn đỏ lan ra da bụng, chảy mủ, có mùi hôi, rỉ máu nhiều hoặc bé sốt: đi khám ngay.',
        },
      },
      {
        heading: 'Tắm bé an toàn',
        bullets: [
          'Chuẩn bị sẵn khăn, tã, quần áo; phòng kín gió và ấm.',
          'Nước ấm khoảng 37°C: thử bằng mặt trong cổ tay hoặc khuỷu tay thấy ấm dịu.',
          'Luôn giữ một tay đỡ đầu – vai bé; tắm nhanh 5–10 phút rồi lau khô, mặc ấm ngay.',
          'Rốn chưa rụng vẫn tắm được; tắm xong thấm khô kỹ vùng rốn.',
        ],
        callout: {
          kind: 'danger',
          text: 'Không bao giờ để bé một mình trong chậu tắm, dù chỉ vài giây đi lấy khăn: trẻ có thể đuối nước trong vài phân nước.',
        },
        image: FB.swaddleTowel,
        imageFallback: FB.lessonBeBe,
        imageCaption: 'Chuẩn bị khăn và đồ trước khi tắm.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_5_2_a',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.cordDryCare,
        imageFallback: FB.swaddleTowel,
        imageCaption: 'Giữ cuống rốn sạch – khô – thoáng, không đắp bột/lá hay băng kín',
        question: 'Cuống rốn của bé 5 ngày tuổi hơi se khô ở đầu nhưng chân rốn hơi ẩm nhẹ (không đỏ, không hôi). Bà muốn rắc bột kháng sinh và quấn băng gạc kín bụng. Cách đúng chuẩn WHO là gì?',
        options: [
          no('Rắc bột kháng sinh và quấn băng thun kín quanh bụng để vi khuẩn không bay vào', 'Sai! Băng kín giữ mồ hôi và hơi ẩm bên trong làm cuống rốn lâu rụng, tạo môi trường cho vi khuẩn sinh sôi.'),
          no('Đắp lá trầu không hơ nóng hoặc bôi nghệ tươi quanh rốn', 'Tuyệt đối cấm! Đắp lá, tiêu, nghệ hay thuốc nam lên rốn hở là nguyên nhân trực tiếp gây nhiễm trùng rốn và uốn ván sơ sinh.'),
          ok(
            'Rửa sạch tay bằng xà phòng, vệ sinh nhẹ chân rốn bằng nước sạch/nước muối sinh lý với gạc vô khuẩn, thấm khô và ĐỂ HỞ KHÔ THOÁNG (gấp mép tã xuống dưới rốn)',
            'Đúng. Chăm sóc rốn khô sạch tự nhiên giúp cuống rốn tự khô và rụng an toàn sau khoảng 7–15 ngày.',
          ),
        ],
      },
      {
        id: 'q_th_5_2_b',
        kindTag: 'Tình huống thực tế',
        image: FB.swaddleTowel,
        imageFallback: FB.lessonBeBe,
        question: 'Bạn đang đỡ bé trong chậu nước tắm thì chuông điện thoại hoặc shipper gọi ngoài cổng. Xử trí duy nhất đúng là gì?',
        options: [
          no(
            'Mực nước trong chậu chỉ nông 5 cm nên đặt bé nằm đó chạy ra mở cửa 20 giây rồi vào ngay',
            'Cấm tuyệt đối! Trẻ sơ sinh và trẻ nhỏ có thể trượt úp mặt ĐUỐI NƯỚC tử vong hoàn toàn trong im lặng chỉ với 3–5 cm nước trong vòng chưa tới 30 giây!',
          ),
          ok(
            'Bỏ qua cuộc gọi/chuông cửa; nếu bắt buộc phải rời chỗ thì nhấc bé ra khỏi chậu ngay, quấn khăn ấm và BẾ BÉ ĐI CÙNG trên tay',
            'Đúng. Quy tắc bất di bất dịch khi tắm bé: chuẩn bị đủ 100% khăn áo trước khi mở nước và một bàn tay luôn giữ bé không rời dù 1 giây.',
          ),
          no('Gọi bé lớn 5 tuổi vào giữ đầu em hộ 1 phút', 'Sai. Trẻ nhỏ không đủ sức và kỹ năng xử lý khi em trượt trong nước.'),
        ],
      },
      {
        id: 'q_th_5_2_c',
        kindTag: 'Tình huống thực tế',
        question: 'Dấu hiệu nào ở vùng rốn của trẻ sơ sinh là CỜ ĐỎ NHIỄM TRÙNG RỐN (viêm rốn) cần đưa bé đi bệnh viện khám ngay?',
        options: [
          no('Cuống rốn đổi từ màu trắng ngà sang nâu đen khô quắt lại ở ngày thứ 6', 'Đây là quá trình khô sinh lý bình thường trước khi rốn rụng.'),
          ok(
            'Vùng da quanh chân rốn sưng TẤY ĐỎ lan rộng ra da bụng, chảy dịch vàng mủ có mùi hôi, chảy máu rỉ rả không cầm hoặc kèm bé sốt / bú kém',
            'Đúng. Mạch máu rốn thông gần vào tuần hoàn gan và ổ bụng nên viêm rốn ở trẻ sơ sinh có thể lan thành nhiễm trùng huyết rất nhanh.',
          ),
          no('Có đúng 1–2 chấm máu khô bằng đầu tăm trên tã ngay lúc cuống rốn vừa tự rụng rời ra', 'Một chấm nhỏ xíu ngay lúc rụng rốn rồi khô sạch ngay là bình thường; chỉ khi máu chảy tiếp tục thành giọt mới bất thường.'),
        ],
      },
      {
        id: 'q_th_5_2_d',
        kindTag: 'Mốc cần nhớ',
        question: 'Nhiệt độ nước tắm lý tưởng cho trẻ sơ sinh và cách kiểm tra an toàn trước khi đặt bé xuống nước là gì?',
        options: [
          no('Pha nước nóng già 45°C để bé không bị cảm lạnh', '45°C gây BỎNG DA nghiêm trọng vì da trẻ sơ sinh mỏng hơn da người lớn gấp nhiều lần!'),
          ok(
            'Nước ấm dịu khoảng 37–38°C; luôn đổ nước lạnh trước rồi pha nước nóng sau khuấy đều, kiểm tra bằng nhiệt kế tắm hoặc nhúng mặt trong khuỷu tay/cổ tay người lớn',
            'Đúng. Khuấy đều toàn bộ chậu nước để tránh "điểm nước nóng cục bộ" làm bỏng mông chân bé, và tắm gọn trong 5–7 phút ở phòng kín gió.',
          ),
          no('Tắm bằng nước lã lạnh để rèn sức đề kháng từ tháng đầu', 'Sai nguy hiểm — gây hạ thân nhiệt cấp ở trẻ sơ sinh.'),
        ],
      },
      {
        id: 'q_th_5_2_e',
        kindTag: 'Tránh mẹo sai',
        question: 'Khi thấy cuống rốn của bé 10 ngày tuổi chỉ còn dính một sợi mảnh sắp rụng, bố mẹ có nên dùng tay giật đứt nốt cho gọn không?',
        options: [
          no('Nên dứt nhẹ một cái lúc tắm cho sạch hẳn', 'Sai! Giật cuống rốn khi mạch bên dưới chưa khép kín hoàn toàn dễ gây chảy máu chân rốn và mở đường cho vi khuẩn xâm nhập.'),
          ok(
            'Tuyệt đối không kéo, giật hay xoắn — cứ để cuống rốn tự bong rụng tự nhiên 100%',
            'Đúng. Dù chỉ còn dính 1 sợi nhỏ cũng để tự rụng; nếu quá 3–4 tuần rốn vẫn chưa rụng thì đưa bé đi khám bác sĩ Nhi kiểm tra.',
          ),
          no('Lấy chỉ buộc thắt chặt gốc sợi rốn lại', 'Sai — dụng cụ không vô trùng gây nhiễm trùng rất nguy hiểm.'),
        ],
      },
      {
        id: 'q_th_5_2_f',
        kindTag: 'Tránh mẹo sai',
        question: 'Bé chưa rụng rốn có được tắm nước bình thường không hay bắt buộc chỉ được lau khô suốt 2 tuần?',
        options: [
          no('Cấm dính một giọt nước nào vào người bé suốt 2 tuần đầu, nếu ướt rốn chắc chắn thối rốn', 'Quan niệm quá khắt khe không cần thiết nếu nước tắm sạch.'),
          ok(
            'Vẫn tắm nhanh bằng nước ấm sạch được bình thường (hoặc tắm từng phần), miễn là ngay sau tắm dùng gạc sạch thấm KHÔ KỸ chân rốn và để thoáng ngoài mép tã',
            'Đúng theo hướng dẫn của Bộ Y tế & BV Từ Dũ: điều quan trọng là nước sạch, không ngâm lâu và thấm khô thoáng ngay sau khi tắm.',
          ),
          no('Ngâm ngập bụng bé trong chậu nước lá đun đặc 20 phút', 'Sai! Không ngâm lâu làm bở cuống rốn và không tắm các loại lá cây dễ nhiễm khuẩn/viêm da.'),
        ],
      },
      {
        id: 'q_th_5_2_g',
        kindTag: 'Tình huống thực tế',
        question: 'Sau khi tắm xong cho bé sơ sinh, trình tự giữ ấm nào giúp bé không bị nhiễm lạnh hạ thân nhiệt?',
        options: [
          no('Bật quạt thổi thẳng vào người bé cho da mau khô nước rồi mới mặc áo', 'Sai! Nước bốc hơi gặp gió quạt rút nhiệt cực nhanh làm bé tím tái hạ thân nhiệt.'),
          ok(
            'Đặt bé ngay lên khăn xô lớn khô ấm trải sẵn, thấm khô ưu tiên vùng ĐẦU – TÓC trước tiên rồi tới cổ, nách, bẹn, chân rốn và mặc tã áo ấm ngay trong phòng kín gió',
            'Đúng. Đầu trẻ sơ sinh có diện tích bề mặt lớn và tỏa mất nhiệt nhanh nhất cơ thể nên phải lau khô đầu trước tiên!',
          ),
          no('Bôi dầu tràm khắp ngực, lưng, mũi và thóp bé thật đẫm thay cho lau khô', 'Sai! Tinh dầu bôi nhiều hoặc gần mũi dễ gây kích ứng da và ức chế hô hấp ở trẻ sơ sinh.'),
        ],
      },
    ],
    source: 'WHO · Bộ Y tế · BV Từ Dũ · AAP',
  },
  {
    id: 'th_milestones_safety',
    topicId: 'topic_postpartum_milestones',
    lessonNo: '5.3',
    title: 'Các mốc vận động 0–3 tuổi & Phòng tai nạn theo tuổi',
    summary:
      'Mỗi kỹ năng mới của bé mở ra một nguy cơ mới. Biết trước mốc phát triển giúp cả nhà chuẩn bị an toàn kịp thời.',
    readMinutes: 4,
    heroImage: NEW.babyMilestones,
    heroFallback: FB.heroFamily,
    keyTakeaway:
      'Bé luôn làm được điều mới sớm hơn bố mẹ nghĩ: chuẩn bị an toàn cho mốc tiếp theo trước khi bé đạt tới.',
    sections: [
      {
        heading: 'Mốc vận động thường gặp',
        bullets: [
          'Khoảng 2–4 tháng: nằm sấp ngóc đầu, chống cẳng tay; khoảng 4–6 tháng: lẫy (lật).',
          'Khoảng 6–9 tháng: ngồi vững không cần đỡ; khoảng 7–10 tháng: bò.',
          'Khoảng 9–12 tháng: vịn đứng, vịn đi; khoảng 12–18 tháng: tự đi vững.',
          '2–3 tuổi: chạy, leo trèo, mở được cửa và nắp chai.',
        ],
        callout: {
          kind: 'warning',
          text: 'Mỗi bé một nhịp riêng. Đi khám nếu 4 tháng chưa giữ vững đầu, 9 tháng chưa ngồi vững, 18 tháng chưa tự đi, hoặc bé mất kỹ năng đã có.',
        },
      },
      {
        heading: 'Phòng tai nạn theo mốc',
        bullets: [
          'Biết lẫy: không để bé một mình trên giường, sofa, bàn thay tã dù chỉ vài giây.',
          'Biết bò: che ổ điện, buộc gọn dây điện; cất thuốc, hóa chất, pin cúc áo và đồ vật nhỏ.',
          'Biết vịn đứng, đi: chặn cầu thang, cố định tủ kệ vào tường, để nước sôi và nồi nóng xa mép bàn.',
          '2–3 tuổi: không để bé gần xô chậu nước, ao hồ; khóa cửa ban công, cửa sổ.',
        ],
        callout: { kind: 'danger', text: 'Trẻ có thể đuối nước chỉ trong vài phân nước: úp ngược xô chậu sau khi dùng.' },
        image: FB.burnCool,
        imageFallback: FB.babyCheck,
        imageCaption: 'Nước sôi, đồ nóng để xa tầm tay bé.',
      },
    ],
    quizzes: [
      {
        id: 'q_th_5_3_a',
        kindTag: 'Tình huống thực tế',
        image: NEW.babyMilestones,
        imageFallback: FB.heroFamily,
        question: 'Bé gần 4 tháng tuổi bắt đầu tập nghiêng người muốn lẫy (lật). Thay đổi an toàn nào trong nhà phải áp dụng NGAY LẬP TỨC?',
        options: [
          ok(
            'Tuyệt đối không để bé nằm một mình trên giường cao, ghế sofa hay bàn thay tã dù chỉ quay lưng 2 giây lấy tã (nếu cần rời tay phải đặt bé vào cũi có thành hoặc thảm dưới sàn)',
            'Đúng! Phần lớn các ca ngã giường xảy ra đúng vào "lần đầu tiên bé bất ngờ lật được" khi bố mẹ tưởng bé chưa biết lật.',
          ),
          no(
            'Mua ngay xe tập đi tròn có bánh xe đặt bé vào đẩy quanh nhà',
            'Sai! Xe tập đi tròn bị AAP kêu gọi ngừng sử dụng vì gây hàng ngàn ca lao xuống bậc thềm/cầu thang, với tới ấm nước sôi và làm chậm dáng đi chuẩn.',
          ),
          no(
            'Quấn chặt hai cánh tay bé khi ngủ để bé khỏi lật',
            'Sai! Khi bé có dấu hiệu tập lật phải NGỪNG quấn kín hai tay ngay để bé có tay chống nâng mặt nếu lật sấp.',
          ),
        ],
      },
      {
        id: 'q_th_5_3_b',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 10 tháng đang bò và bốc mọi thứ cho vào miệng. Vật nhỏ nào trong gia đình nguy hiểm tính mạng nhất nếu nuốt phải (ăn mòn thủng thực quản chỉ sau 2 giờ)?',
        options: [
          no('Miếng bánh ăn dặm tự tan', 'Bánh ăn dặm mềm tan bằng nước bọt khi có người lớn trông.'),
          ok(
            'Pin cúc áo (pin tròn dẹt trong điều khiển tivi, chìa khóa ô tô, cân điện tử, đồ chơi phát nhạc không vặn ốc nắp pin)',
            'Đúng! Dòng điện của pin cúc áo mắc lại thực quản tạo phản ứng kiềm ăn thủng thực quản – động mạch chủ chỉ trong 2 giờ; nghi nuốt pin phải đi CẤP CỨU chụp X-quang ngay!',
          ),
          no('Khăn xô cotton bản to', 'Không nuốt trôi được.'),
        ],
      },
      {
        id: 'q_th_5_3_c',
        kindTag: 'Nhìn hình bắt lỗi',
        image: NEW.quizHomeToddlerHazards,
        imageFallback: FB.burnCool,
        imageCaption: 'Phòng bỏng nước sôi và điện giật khi trẻ biết bò – vịn đứng',
        question: 'Khi bé bước sang giai đoạn 8–18 tháng (biết bò, vịn đứng và với tay kéo đồ), cách sắp xếp nhà bếp & phòng khách nào ĐÚNG nguyên tắc phòng bỏng và điện giật?',
        options: [
          no('Trải khăn trải bàn dài rủ xuống cạnh bàn có đặt bình thủy và bát canh nóng', 'Rất nguy hiểm! Trẻ tập đứng hay nắm mép khăn trải bàn kéo giật làm toàn bộ canh sôi/nước phích đổ ụp từ đầu xuống người.'),
          ok(
            'Bỏ khăn trải bàn rủ, để phích nước/cốc nóng sâu vào giữa bàn xa tầm với, luôn xoay CÁN NỒI/CHẢO quay vào phía trong tường bếp và lắp nắp bịt an toàn mọi ổ điện thấp',
            'Đúng. Đây là những thay đổi nhỏ nhưng chặn đứng trên 80% tai nạn bỏng nước sôi và điện giật tại nhà ở trẻ 1–3 tuổi.',
          ),
          no('Đặt bình nước nóng lạnh có vòi đỏ không khóa trẻ em ngay tầm tay bé 1 tuổi', 'Sai — trẻ rất thích bấm thử vòi màu đỏ gây bỏng bàn tay.'),
        ],
      },
      {
        id: 'q_th_5_3_d',
        kindTag: 'Tình huống thực tế',
        image: FB.burnCool,
        imageFallback: FB.babyCheck,
        question: 'Chẳng may bé bị nước canh nóng bắn vào cẳng tay làm đỏ rát da. Bước sơ cứu ĐẦU TIÊN trong 60 giây đầu đúng chuẩn y khoa là gì?',
        options: [
          no('Bôi ngay kem đánh răng, nước mắm, mỡ trăn hoặc lòng trắng trứng lên vùng da đỏ', 'Cấm tuyệt đối! Kem đánh răng có chất kiềm làm bỏng sâu thêm; nước mắm/trứng sống gây nhiễm trùng nặng và bác sĩ phải cạo rửa rất đau đớn cho bé.'),
          no('Lấy viên đá lạnh trong tủ đông chườm áp trực tiếp lên da bé', 'Sai! Đá lạnh gây bỏng lạnh chồng lên vết bỏng nhiệt làm hoại tử mô da sâu hơn.'),
          ok(
            'Đưa ngay vùng bỏng dưới vòi nước sạch MÁT (không lạnh buốt) chảy nhẹ liên tục trong 15–20 phút (cởi/cắt nhẹ quần áo quanh vết bỏng, giữ ấm phần cơ thể còn lại), che gạc sạch rồi đi khám',
            'Đúng. Nước mát chảy nhẹ 15–20 phút hạ nhiệt sâu dưới da, giảm độ sâu vết bỏng và giảm đau rõ rệt nhất.',
          ),
        ],
      },
      {
        id: 'q_th_5_3_e',
        kindTag: 'Tình huống thực tế',
        question: 'Bé 8 tháng bị lăn ngã từ giường (cao ~50 cm) xuống sàn nhà, khóc ré lên ngay lúc ngã. Dấu hiệu nào trong 24–48 giờ theo dõi sau ngã bắt buộc phải đưa bé đi CẤP CỨU NGAY?',
        options: [
          no('Bé khóc 2 phút, được mẹ ôm vỗ thì nín hẳn, cười chơi và bú bình thường, không nôn', 'Đây là diễn tiến tốt, nhưng vẫn cần quan sát sát bé trong 24–48 giờ tiếp theo.'),
          ok(
            'Bất tỉnh dù chỉ vài giây, nôn vọt từ 2 lần trở lên, lơ mơ ngủ gà khó đánh thức, thóp phồng căng, co giật, chảy máu/dịch trong ở tai mũi, hoặc quấy khóc thét bất thường không dỗ được',
            'Đúng! Cũng lưu ý khi vừa thấy bé ngã nằm dưới sàn: quan sát nhanh 5 giây trước, nếu bé bất tỉnh hoặc nghi chấn thương cổ/cột sống thì gọi 115, KHÔNG xốc bổng bé dậy.',
          ),
          no('Mẹ lấy dầu gió nóng xoa day thật mạnh làm tan cục u trên trán bé', 'Sai! Tuyệt đối KHÔNG xoa dầu nóng hay day bóp cục máu tụ dưới da đầu; chỉ chườm mát bọc khăn sạch nhẹ nhàng nếu sưng nhẹ.'),
        ],
      },
      {
        id: 'q_th_5_3_f',
        kindTag: 'Mốc cần nhớ',
        question: 'Dấu hiệu chậm vận động nào dưới đây là "Cờ đỏ phát triển" cần đưa bé đi khám chuyên khoa Nhi / Phục hồi chức năng sớm thay vì chờ "lớn tự biết"?',
        options: [
          no('Bé 7 tháng chưa tự bước đi một mình', 'Hoàn toàn bình thường — mốc tự đi độc lập thường từ 12–18 tháng.'),
          ok(
            '4 tháng chưa kiểm soát/giữ vững được cổ đầu, 9 tháng chưa tự ngồi vững, 18 tháng chưa tự bước đi độc lập, hoặc ở BẤT KỲ tuổi nào bé đột nhiên MẤT đi kỹ năng đã từng làm được',
            'Đúng theo thang sàng lọc của WHO và CDC: can thiệp sớm trong 2 năm đầu đời mang lại hiệu quả phục hồi cao gấp nhiều lần để muộn.',
          ),
          no('Bé 11 tháng trườn/lê mông rất nhanh rồi vịn đứng luôn mà ít bò 4 chi kiểu truyền thống', 'Một số trẻ khỏe mạnh bỏ qua hoặc biến thể kiểu bò nhưng vẫn vịn đứng – đi đúng mốc bình thường.'),
        ],
      },
      {
        id: 'q_th_5_3_g',
        kindTag: 'Tránh mẹo sai',
        question: 'Trong nhà tắm của gia đình có trẻ tập đi (1–3 tuổi), vì sao phải luôn ĐỔ HẾT NƯỚC VÀ ÚP NGƯỢC mọi xô, chậu tắm ngay sau khi dùng xong?',
        options: [
          no('Chỉ để tránh muỗi đẻ trứng', 'Không chỉ vì muỗi — còn có nguy cơ tử vong tức thì cho trẻ tập đi!'),
          ok(
            'Vì trẻ 1–3 tuổi có phần ĐẦU NẶNG hơn thân dưới: khi tò mò cúi nhòm vào xô nước cao còn vài chục phân nước, bé rất dễ chúi đầu lộn ngược vào xô mà không tự chống tay rút đầu ra được',
            'Đúng! Đuối nước trong xô chậu nhà tắm và hồ cá cảnh nông là tai nạn thương tâm có thật — luôn úp ngược xô chậu và chốt cửa nhà vệ sinh từ trên cao.',
          ),
          no('Để tiết kiệm diện tích sàn nhà', 'Không phải lý do an toàn chính.'),
        ],
      },
    ],
    relatedPracticeId: 'prac_burn_fall',
    relatedSosId: 'nga-giuong',
    source: 'WHO · CDC · Bộ Y tế',
  },
];

// =============================================================================
// HÀM TIỆN ÍCH
// =============================================================================

/** Bài Luyện tập theo nhóm, xếp theo thứ tự gợi ý của từng giai đoạn. */
export function getOrderedPracticeLessons(stage: BabyStage, group: PracticeGroup): PracticeLesson[] {
  const key = stage === 'PREGNANCY' ? 'orderPregnancy' : 'orderPostpartum';
  return PRACTICE_LESSONS.filter((l) => l.group === group).sort((a, b) => a[key] - b[key]);
}

/** 5 chủ đề Lý thuyết, xếp theo thứ tự gợi ý của từng giai đoạn. */
export function getOrderedTheoryTopics(stage: BabyStage): TheoryTopic[] {
  const key = stage === 'PREGNANCY' ? 'orderPregnancy' : 'orderPostpartum';
  return [...THEORY_TOPICS].sort((a, b) => a[key] - b[key]);
}

/** Các bài trong một chủ đề, đúng thứ tự 1 → 3. */
export function getLessonsByTopic(topicId: string): TheoryLesson[] {
  return THEORY_LESSONS.filter((l) => l.topicId === topicId);
}

export function findPracticeLesson(id: string): PracticeLesson | undefined {
  return PRACTICE_LESSONS.find((l) => l.id === id);
}

export function findTheoryLesson(id: string): TheoryLesson | undefined {
  return THEORY_LESSONS.find((l) => l.id === id);
}

export function findTheoryTopic(id: string): TheoryTopic | undefined {
  return THEORY_TOPICS.find((t) => t.id === id);
}
