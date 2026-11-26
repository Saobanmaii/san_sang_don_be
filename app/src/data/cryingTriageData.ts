import type { CryingCauseItem, CryingRedFlag, HeadToToeCheck, UnresolvedCryingPlan, UnresolvedCryingStep } from '../types';

export type {
  CryingCauseItem,
  CryingRedFlag,
  HeadToToeCheck,
  UnresolvedCryingPlan,
  UnresolvedCryingStep,
} from '../types';

// LỚP 0: Luôn lọc cờ đỏ nguy hiểm TRƯỚC khi dỗ thông thường.
// emergencyScenarioId phải có trong EMERGENCY_SCENARIOS (emergencyTriageData.ts).
// Khó thở/tím KHÔNG trỏ vào "sặc sữa": bé khó thở vì lý do khác mà bị vỗ lưng là nguy hiểm.
export const CRYING_RED_FLAGS: CryingRedFlag[] = [
  {
    id: 'rf_breath',
    label: 'Khó thở / Tím môi / Thở rít',
    detail: 'Cánh mũi phập phồng, rút lõm ngực, môi hoặc lưỡi tím.',
    tier: 'red',
    emergencyScenarioId: 'bat-tinh',
  },
  {
    id: 'rf_lethargic',
    label: 'Lờ đờ, khó đánh thức',
    detail: 'Mềm người, gọi ít phản ứng, khóc yếu lả.',
    tier: 'red',
    emergencyScenarioId: 'bat-tinh',
  },
  {
    id: 'rf_fever_u3m',
    label: 'Bé < 3 tháng sốt ≥ 38°C',
    detail: 'Đi viện ngay, không tự cho thuốc hạ sốt.',
    tier: 'orange',
    emergencyScenarioId: 'sot-so-sinh',
    maxAgeWeeks: 13,
  },
  {
    id: 'rf_feeding',
    label: 'Bỏ bú liên tiếp',
    detail: 'Từ 2 cữ liền không chịu bú hoặc bú rất yếu.',
    tier: 'orange',
    emergencyScenarioId: 'sot-so-sinh',
  },
  {
    id: 'rf_vomit',
    label: 'Nôn vọt mạnh hoặc nôn dịch xanh vàng',
    detail: 'Nôn thành tia nhiều lần, dịch xanh, bụng chướng cứng.',
    tier: 'orange',
    emergencyScenarioId: 'sot-so-sinh',
  },
  {
    id: 'rf_scream',
    label: 'Khóc thét khác thường',
    detail: 'Tiếng khóc chói, the thé hoặc rên, khác hẳn mọi ngày.',
    tier: 'orange',
    emergencyScenarioId: 'sot-so-sinh',
  },
  {
    id: 'rf_fall',
    label: 'Mới bị ngã / va đập đầu',
    detail: 'Mở mục Ngã để kiểm tra dấu hiệu nguy hiểm.',
    tier: 'yellow',
    emergencyScenarioId: 'nga-giuong',
  },
];

/** Ẩn cờ đỏ không hợp tuổi (sốt < 3 tháng). */
export function getCryingRedFlags(ageWeeks: number): CryingRedFlag[] {
  return CRYING_RED_FLAGS.filter((f) => f.maxAgeWeeks === undefined || ageWeeks < f.maxAgeWeeks);
}

// LỚP 1: 6 nguyên nhân phổ biến (mỗi mục có nút Có / Không; chạm vào KHÔNG tự tính là đã kiểm tra)
export const CRYING_CAUSES: CryingCauseItem[] = [
  {
    id: 'hungry',
    title: 'Bụng đói',
    checkQuestion: 'Bé quay đầu tìm ti, mút tay hoặc đã cách cữ bú trước trên 2–3 giờ?',
    actions: [
      'Thử cho bé bú nhẹ theo nhu cầu (bế áp sát ngực giúp bé dịu ngay).',
      'Bú xong nhớ bế dựng cao đầu 10–15 phút để hạn chế trớ sữa.',
    ],
  },
  {
    id: 'diaper',
    title: 'Tã ướt / Hăm da',
    checkQuestion: 'Tã nặng ẩm, bé vừa đi ngoài hoặc vùng bẹn/mông đang đỏ rát?',
    actions: [
      'Thay tã sạch ngay, lau nhẹ bằng nước ấm và thấm thật khô trước khi đóng tã mới.',
      'Nếu da mông đỏ hăm, thoa một lớp mỏng kem chống hăm an toàn cho sơ sinh.',
    ],
  },
  {
    id: 'temp',
    title: 'Nóng / Lạnh / Nghi sốt',
    checkQuestion: 'Sờ sau gáy hoặc lưng bé thấy ướt mồ hôi, nóng bừng hay lạnh bất thường?',
    actions: [
      'Kiểm tra bằng cách sờ gáy/ngực bé (không dựa vào bàn tay/chân hay mát).',
      'Nóng: bỏ bớt 1 lớp áo/chăn, giữ phòng thoáng 26–28°C. Nếu nghi sốt, kéo thanh nhiệt kế bên dưới.',
    ],
    opensFeverSlider: true,
  },
  {
    id: 'burp',
    title: 'Đầy hơi / Cần ợ hơi',
    checkQuestion: 'Bé vừa bú xong, uốn cong lưng, co chân lên bụng hoặc mặt hơi đỏ?',
    actions: [
      'Bế vác cao đầu áp ngực mẹ và khum bàn tay vỗ nhẹ lưng theo hướng từ dưới lên.',
      'Có thể đặt bé nằm ngửa đạp xe chân nhẹ nhàng và xoa bụng theo chiều kim đồng hồ.',
    ],
    pose3dId: 'burp_spitup',
  },
  {
    id: 'sleepy',
    title: 'Buồn ngủ / Quá kích thích',
    checkQuestion: 'Bé dụi mắt, ngáp, quay mặt né ánh sáng hoặc đã thức quá lâu so với tuổi?',
    actions: [
      'Tắt bớt đèn sáng và giảm tiếng ồn, đưa bé vào góc yên tĩnh ít người chuyền tay.',
      'Quấn gọn thân bé (chừa lỏng khớp háng, chỉ quấn khi bé chưa có dấu hiệu tập lật), bật tiếng ru Shhh hoặc Mưa rơi nhẹ ở trên.',
    ],
    pose3dId: 'cradle_hold',
  },
  {
    id: 'cuddle',
    title: 'Cần được ôm ấp / Trấn an',
    checkQuestion: 'Mọi thứ đều ổn nhưng bé chỉ nín khi được nghe hơi ấm và nhịp tim bố mẹ?',
    actions: [
      'Bế da kề da áp ngực bố/mẹ và đung đưa ngang thật chậm theo nhịp thở.',
      'Trẻ 0–3 tháng hay quấy buổi chiều tối — ôm ấp không làm "hư" bé đâu bố mẹ yên tâm nhé.',
    ],
    pose3dId: 'cradle_hold',
  },
];

// LỚP 2: Soi từ đầu đến chân khi 6 nguyên nhân trên đều KHÔNG đúng
export const HEAD_TO_TOE_CHECKS: HeadToToeCheck[] = [
  {
    id: 'hair',
    part: 'Ngón tay, ngón chân & vùng kín',
    detail: 'Tìm kỹ sợi tóc hoặc chỉ quần áo quấn chặt làm sưng đỏ, tím (tóc quấn ngón).',
    ifFound: 'Gỡ ngay nếu thấy rõ đầu sợi. Không gỡ được, hoặc ngón vẫn sưng tím: đi cấp cứu ngay.',
    seeDoctor: true,
  },
  {
    id: 'nose',
    part: 'Mũi bé',
    detail: 'Xem có gỉ mũi hoặc nghẹt mũi làm bé khó thở khi bú.',
    ifFound: 'Nhỏ 1–2 giọt nước muối sinh lý rồi lau nhẹ. Thở nhanh, rút lõm ngực: quay lại cờ đỏ.',
    seeDoctor: false,
  },
  {
    id: 'mouth-thrush',
    part: 'Miệng bé (tưa miệng / vết loét)',
    detail: 'Xem lưỡi hoặc má trong có mảng trắng không lau sạch hay vết loét làm bé đau khi bú không.',
    ifFound: 'Không tự cạy mảng trắng hay bôi mật ong. Đưa bé đi khám nhi để lấy thuốc rơ đúng.',
    seeDoctor: true,
  },
  {
    id: 'mouth-teething',
    part: 'Nướu mọc răng (từ 4 tháng+)',
    detail: 'Xem nướu có sưng đỏ, bé chảy dãi nhiều và hay nhai gặm tay không.',
    ifFound: 'Cho bé gặm vòng mát sạch (không đông đá cứng). Nếu kèm sốt cao, đưa bé đi khám.',
    seeDoctor: false,
    minAgeWeeks: 17,
  },
  {
    id: 'ear',
    part: 'Tai',
    detail: 'Bé hay kéo giật tai, khóc hơn khi nằm, hoặc có dịch chảy ra.',
    ifFound: 'Không nhỏ thuốc hay ngoáy tai. Đưa bé đi khám, nhất là khi kèm sốt.',
    seeDoctor: true,
  },
  {
    id: 'groin',
    part: 'Vùng bẹn & Da',
    detail: 'Xem có khối phồng ở bẹn hoặc bìu, vết côn trùng đốt, mẩn đỏ.',
    ifFound: 'Khối phồng cứng, đau, đổi màu hoặc kèm nôn: đi cấp cứu ngay. Không tự ấn vào.',
    seeDoctor: true,
  },
  {
    id: 'clothes',
    part: 'Quần áo & Nhãn mác',
    detail: 'Kiểm nhãn cứng, khóa kéo, đường chỉ thô hoặc chun tất bó chặt.',
    ifFound: 'Cắt nhãn, thay đồ rộng và mềm hơn.',
    seeDoctor: false,
  },
];

/** Ẩn mục chưa hợp tuổi (nướu mọc răng trước 4 tháng). */
export function getHeadToToeChecks(ageWeeks: number): HeadToToeCheck[] {
  return HEAD_TO_TOE_CHECKS.filter((c) => c.minAgeWeeks === undefined || ageWeeks >= c.minAgeWeeks);
}

// NHÁNH KHI VẪN KHÔNG TÌM RA NGUYÊN NHÂN
export const UNRESOLVED_CRYING_STEPS: UnresolvedCryingStep[] = [
  {
    step: 1,
    title: 'Dỗ tuần tự nhẹ nhàng',
    detail: 'Ôm da kề da áp ngực, đung đưa ngang chậm rãi và bật tiếng ru Shhh / Mưa rơi (loa đặt cách bé ≥ 2m).',
    tone: 'calm',
    mandatory: false,
  },
  {
    step: 2,
    title: 'Nếu bố mẹ đang quá kiệt sức — Dừng 5–10 phút an toàn',
    detail: 'Đặt bé nằm ngửa trong cũi trống (không gối/chăn dày), bước sang phòng bên thở sâu 5–10 phút và gọi người thân hỗ trợ. TUYỆT ĐỐI KHÔNG rung lắc bé.',
    tone: 'safety',
    mandatory: true, // phòng hội chứng rung lắc: UI không được gập/ẩn bước này
  },
  {
    step: 3,
    title: 'Khi nào cần đưa đi khám?',
    detail: 'Nếu bé khóc liên tục khoảng 2 giờ không thể dỗ được, tiếng khóc bất thường, hoặc linh cảm bố mẹ thấy có điều không ổn — hãy đưa bé đi khám bác sĩ nhi.',
    tone: 'doctor',
    mandatory: true,
  },
];

export const UNRESOLVED_CRYING_PLAN: UnresolvedCryingPlan = {
  intro: 'Không tìm ra nguyên nhân không có nghĩa là bố mẹ làm sai. Nhiều bé 0–3 tháng khóc nhiều về chiều tối rồi tự giảm.',
  steps: UNRESOLVED_CRYING_STEPS,
  neverDo: 'Không bao giờ rung lắc bé, dù chỉ vài giây.',
  source: 'AAP · Bộ Y tế',
};

/**
 * Sắp lại 6 nguyên nhân: cữ bú cuối đã lâu thì đưa "Bụng đói" lên đầu.
 * Chỉ đổi thứ tự lớp 1, không bao giờ đứng trước cờ đỏ.
 */
export function orderCryingCauses(suggestHungryFirst: boolean): CryingCauseItem[] {
  if (!suggestHungryFirst) return CRYING_CAUSES;
  return [...CRYING_CAUSES].sort((a, b) => Number(b.id === 'hungry') - Number(a.id === 'hungry'));
}
