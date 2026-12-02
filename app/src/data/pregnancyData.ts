import type {
  BudgetTier,
  DailyMenu,
  FoodSafetyItem,
  NextCheckupResult,
  NoBuyItem,
  PartnerOffer,
  PregnancyRedFlag,
  PrenatalCheckup,
  ShopEssentialItem,
  Trimester,
} from '../types';

export type {
  BudgetTier,
  DailyMenu,
  FoodCategory,
  FoodSafetyItem,
  FoodSafetyLevel,
  NextCheckupResult,
  NoBuyItem,
  PartnerOffer,
  PartnerShopItem,
  PregnancyRedFlag,
  PrenatalCheckup,
  ShopCategory,
  ShopEssentialItem,
  Trimester,
} from '../types';

export const PRENATAL_CHECKUPS: PrenatalCheckup[] = [
  {
    id: 'chk_11_13',
    minWeek: 11,
    maxWeek: 13,
    weekLabel: 'Tuần 11 – 13',
    title: 'Đo độ mờ da gáy & Sàng lọc quý 1',
    detail: 'Siêu âm đo độ mờ da gáy kết hợp Double test (hoặc NIPT từ tuần 10) — cần làm đúng khung tuần này.',
    source: 'Bộ Y tế · BV Phụ sản TW',
  },
  {
    id: 'chk_15_20',
    minWeek: 15,
    maxWeek: 20,
    weekLabel: 'Tuần 15 – 20',
    title: 'Xét nghiệm sàng lọc quý 2 (nếu chưa làm quý 1)',
    detail: 'Khám thai định kỳ, đo huyết áp, cân nặng và làm Triple test nếu trước đó chưa làm Double test/NIPT.',
    source: 'Bộ Y tế · BV Từ Dũ',
  },
  {
    id: 'chk_20_24',
    minWeek: 20,
    maxWeek: 24,
    weekLabel: 'Tuần 20 – 24',
    title: 'Siêu âm hình thái thai nhi (4D)',
    detail: 'Kiểm tra chi tiết cấu trúc tim, não, cột sống, tay chân và lượng nước ối của bé.',
    source: 'Bộ Y tế · WHO',
  },
  {
    id: 'chk_24_28',
    minWeek: 24,
    maxWeek: 28,
    weekLabel: 'Tuần 24 – 28',
    title: 'Nghiệm pháp dung nạp đường (Tiểu đường thai kỳ)',
    detail: 'Nhịn ăn trước xét nghiệm theo hẹn bác sĩ để sàng lọc sớm đái tháo đường thai kỳ.',
    source: 'Bộ Y tế · ACOG',
  },
  {
    id: 'chk_27_36',
    minWeek: 27,
    maxWeek: 36,
    weekLabel: 'Tuần 27 – 36',
    title: 'Tiêm phòng Uốn ván / Ho gà theo chỉ định',
    detail: 'Tiêm phòng uốn ván (và vắc-xin ho gà Tdap nếu bác sĩ tư vấn) giúp truyền kháng thể bảo vệ bé sơ sinh.',
    source: 'Bộ Y tế · WHO',
  },
  {
    id: 'chk_30_32',
    minWeek: 30,
    maxWeek: 32,
    weekLabel: 'Tuần 30 – 32',
    title: 'Siêu âm đánh giá tăng trưởng & Ngôi thai',
    detail: 'Kiểm tra cân nặng ước tính, vị trí nhau thai, ngôi đầu và hướng dẫn mẹ bắt đầu để ý cử động thai.',
    source: 'BV Phụ sản TW · BV Từ Dũ',
  },
  {
    id: 'chk_35_37',
    minWeek: 35,
    maxWeek: 37,
    weekLabel: 'Tuần 35 – 37',
    title: 'Xét nghiệm Liên cầu khuẩn nhóm B (GBS)',
    detail: 'Lấy mẫu dịch kiểm tra GBS và kiểm tra sẵn hồ sơ, giỏ đồ chuẩn bị đi sinh.',
    source: 'ACOG · BV Từ Dũ',
  },
  {
    id: 'chk_36_plus',
    minWeek: 36,
    maxWeek: 42,
    weekLabel: 'Từ tuần 36 trở đi',
    title: 'Khám thai hằng tuần & Theo dõi dấu hiệu chuyển dạ',
    detail: 'Đo tim thai và cơn gò, theo dõi huyết áp, nước ối và nhận biết quy tắc cơn gò 5-1-1.',
    source: 'Bộ Y tế · BV Từ Dũ',
  },
];

/** Mọi mốc khám đang trong khung tuần (các khung có thể chồng nhau, vd tuần 31: 27–36 và 30–32). */
export function getCheckupsInWindow(week: number): PrenatalCheckup[] {
  return PRENATAL_CHECKUPS.filter((c) => week >= c.minWeek && week <= c.maxWeek).sort((a, b) => a.maxWeek - b.maxWeek);
}

/** Ưu tiên khung sắp đóng nhất; không trong khung nào thì lấy mốc sắp tới. */
export function getNextPrenatalCheckup(week: number): PrenatalCheckup {
  const inWindow = getCheckupsInWindow(week);
  if (inWindow.length > 0) return inWindow[0];
  const upcoming = PRENATAL_CHECKUPS.find((c) => c.minWeek > week);
  return upcoming ?? PRENATAL_CHECKUPS[PRENATAL_CHECKUPS.length - 1];
}

/** Mốc khám gần nhất kèm trạng thái "đang trong khung" hay "còn mấy tuần". */
export function getNextCheckup(week: number): NextCheckupResult {
  const checkup = getNextPrenatalCheckup(week);
  const weeksLeft = Math.max(0, checkup.minWeek - week);
  const status = weeksLeft === 0 ? 'now' : 'upcoming';
  const message =
    status === 'now'
      ? `Đang trong khung khám ${checkup.weekLabel.toLowerCase()}: ${checkup.title}`
      : `Còn ${weeksLeft} tuần: ${checkup.title}`;
  return { checkup, status, weeksLeft, message };
}

export function getTrimester(week: number): Trimester {
  if (week <= 13) return 1;
  if (week <= 27) return 2;
  return 3;
}

export function partitionPrenatalCheckups(week: number): {
  inWindow: PrenatalCheckup[];
  upcoming: PrenatalCheckup[];
  past: PrenatalCheckup[];
} {
  const inWindow: PrenatalCheckup[] = [];
  const upcoming: PrenatalCheckup[] = [];
  const past: PrenatalCheckup[] = [];
  for (const c of PRENATAL_CHECKUPS) {
    if (week >= c.minWeek && week <= c.maxWeek) inWindow.push(c);
    else if (c.minWeek > week) upcoming.push(c);
    else past.push(c);
  }
  return { inWindow, upcoming, past };
}

/** 1 dòng cho mỗi tuần thai 4–42 (KHÔNG ghi cân nặng ước tính để tránh mẹ lo lắng khi lệch siêu âm). */
const BABY_WEEK_BRIEFS: Record<number, string> = {
  4: 'Bé mới bằng hạt vừng, đang làm tổ ấm trong bụng mẹ.',
  5: 'Tim bé bắt đầu hình thành những nhịp đầu tiên.',
  6: 'Bé bằng hạt đậu lăng, tim đã đập rất nhanh.',
  7: 'Bé bằng quả việt quất, mầm tay chân đang nhú.',
  8: 'Bé bằng quả mâm xôi, bắt đầu nhúc nhích rất khẽ.',
  9: 'Bé bằng quả nho, đã có khuỷu tay và đầu gối bé xíu.',
  10: 'Bé bằng quả quất, các cơ quan chính đã đủ mặt.',
  11: 'Bé bằng quả sung, biết duỗi người và đá chân.',
  12: 'Bé bằng quả chanh, ngón tay đã tách rời.',
  13: 'Bé bằng quả mận lớn, dấu vân tay đang hình thành.',
  14: 'Bé biết nhăn mặt và đưa tay lên miệng.',
  15: 'Bé bằng quả táo, xương đang cứng dần.',
  16: 'Bé bằng quả bơ, mẹ có thể sắp cảm nhận cử động đầu tiên.',
  17: 'Bé bằng củ cải nhỏ, đang hình thành lớp đệm giữ ấm.',
  18: 'Bé bằng quả ớt chuông, nhiều mẹ bắt đầu thấy bé máy.',
  19: 'Da bé có lớp sáp trắng tự nhiên bảo vệ.',
  20: 'Nửa chặng đường rồi! Bé dài cỡ quả chuối, cử động linh hoạt hơn.',
  21: 'Bé máy rõ hơn, đã biết tập nuốt nước ối.',
  22: 'Bé bằng quả đu đủ nhỏ, đã hiện rõ lông mày xinh.',
  23: 'Bé dần nghe được giọng nói ấm áp của bố mẹ.',
  24: 'Bé dài cỡ bắp ngô; phổi đang hoàn thiện từng ngày.',
  25: 'Bé phản ứng rõ khi nghe tiếng gọi quen thuộc.',
  26: 'Bé bắt đầu mở mắt và tập chớp mắt.',
  27: 'Bé ngủ và thức theo những chu kỳ riêng.',
  28: 'Tam cá nguyệt 3! Từ tuần này mẹ bắt đầu để ý cử động thai mỗi ngày.',
  29: 'Cơ và phổi bé trưởng thành dần, các cú đạp rõ hơn.',
  30: 'Bé cỡ bắp cải nhỏ, não bộ phát triển rất nhanh.',
  31: 'Bé đã biết quay đầu nhẹ sang hai bên.',
  32: 'Bé đang chăm chỉ tập nhịp thở trong buồng ối.',
  33: 'Xương cơ thể cứng cáp hơn, hộp sọ vẫn mềm để dễ chào đời.',
  34: 'Làn da bé hồng hào hơn, hệ miễn dịch đang tích kháng thể từ mẹ.',
  35: 'Chỗ nằm trong bụng chật dần nhưng bé vẫn phải cử động đều mỗi ngày.',
  36: 'Nhiều bé đã quay ngôi đầu xuống dưới sẵn sàng chờ ngày gặp mẹ.',
  37: 'Bé bước vào giai đoạn đủ tháng sớm, phổi và não tiếp tục hoàn thiện.',
  38: 'Bàn tay bé đã biết nắm rất chặt, phản xạ bú mút sẵn sàng.',
  39: 'Bé đủ tháng, gia đình giữ sẵn giỏ đồ đi sinh bên cạnh nhé.',
  40: 'Chạm mốc ngày dự sinh! Theo dõi sát dấu hiệu chuyển dạ và cử động thai.',
  41: 'Đã qua ngày dự sinh, mẹ đi khám đúng hẹn bác sĩ để theo dõi tim thai & nước ối.',
  42: 'Mẹ cần vào bệnh viện sản khoa kiểm tra ngay theo hướng dẫn bác sĩ.',
};

export function getBabyWeekBrief(week: number): string {
  const w = Math.min(42, Math.max(4, Math.round(week)));
  return BABY_WEEK_BRIEFS[w];
}

export const PREGNANCY_MENUS: DailyMenu[] = [
  // TCN 1 (Tuần 1-13): Chống nghén + Acid Folic
  {
    id: 'm1_1',
    trimester: 1,
    focusBadge: 'TCN 1 · Chống nghén & Acid Folic',
    breakfast: 'Cháo thịt bằm gừng ấm + 1 ly sữa tiệt trùng ít đường',
    lunch: 'Cơm gạo mềm + Cá hồi áp chảo chín kỹ + Canh cải bó xôi thịt nạc',
    snack: 'Cam tươi + vài hạt hạnh nhân rang nhạt',
    dinner: 'Bún mọc thanh đạm + Bông cải xanh luộc chấm trứng chín kỹ',
    note: 'Chia nhỏ 5–6 bữa nhẹ nếu đang nghén; bổ sung Acid Folic theo chỉ định bác sĩ.',
  },
  {
    id: 'm1_2',
    trimester: 1,
    focusBadge: 'TCN 1 · Chống nghén & Acid Folic',
    breakfast: 'Bánh mì nguyên cám + Trứng ốp chín kỹ hai mặt + Chuối chín',
    lunch: 'Cơm + Thịt bò xào măng tây + Canh bí đỏ nấu tôm',
    snack: 'Sữa chua không đường + 1/2 quả bơ chín',
    dinner: 'Miến gà xé chín kỹ + Đậu bắp luộc + 1 cốc nước ấm',
    note: 'Tránh mùi dầu mỡ quá nồng buổi sáng để giảm buồn nôn.',
  },
  {
    id: 'm1_3',
    trimester: 1,
    focusBadge: 'TCN 1 · Chống nghén & Acid Folic',
    breakfast: 'Phở bò chín kỹ (không tái) + 1 quả quýt ngọt',
    lunch: 'Cơm + Đậu hũ nhồi thịt sốt cà chua + Canh rau dền nấu tôm',
    snack: 'Bánh quy mặn ít ngọt + Sữa đậu nành nấu chín',
    dinner: 'Cháo cá lóc đậu xanh + Rau muống luộc',
    note: 'Luôn ăn chín uống sôi, tuyệt đối tránh thịt bò tái và trứng lòng đào.',
  },
  {
    id: 'm1_4',
    trimester: 1,
    focusBadge: 'TCN 1 · Chống nghén & Acid Folic',
    breakfast: 'Bánh mì trứng chiên chín kỹ + Sữa đậu nành nấu chín',
    lunch: 'Cơm + Thịt heo luộc + Canh cải ngọt nấu tôm + Đậu bắp luộc',
    snack: '1 quả quýt + Bánh quy gừng',
    dinner: 'Cháo gà hạt sen + Súp lơ xanh hấp',
    note: 'Ăn vài miếng bánh khô trước khi ra khỏi giường giúp đỡ buồn nôn buổi sáng.',
  },
  {
    id: 'm1_5',
    trimester: 1,
    focusBadge: 'TCN 1 · Chống nghén & Acid Folic',
    breakfast: 'Xôi đậu đen + 1 quả trứng luộc chín kỹ',
    lunch: 'Cơm + Cá rô phi sốt cà chua + Canh mồng tơi nấu thịt bằm',
    snack: 'Sữa chua tiệt trùng + 1/2 quả xoài chín',
    dinner: 'Nui nấu sườn non + Rau cải bó xôi luộc',
    note: 'Nôn nhiều không ăn uống được cả ngày hoặc tiểu rất ít thì cần đi khám.',
  },
  // TCN 2 (Tuần 14-27): Sắt & Canxi cho xương/máu
  {
    id: 'm2_1',
    trimester: 2,
    focusBadge: 'TCN 2 · Tăng Canxi & Sắt',
    breakfast: 'Bún riêu cua đồng nấu chín kỹ + 1 ly sữa tươi tiệt trùng',
    lunch: 'Cơm + Thịt bò áp chảo chín kỹ + Canh cải thìa nấu tôm',
    snack: 'Sữa chua + Hạt óc chó + 1/2 quả đu đủ CHÍN',
    dinner: 'Cơm + Cá chép hấp gừng + Bầu luộc chấm muối vừng',
    note: 'Uống viên Sắt và Canxi cách nhau ít nhất 2 giờ để hấp thu tốt nhất.',
  },
  {
    id: 'm2_2',
    trimester: 2,
    focusBadge: 'TCN 2 · Tăng Canxi & Sắt',
    breakfast: 'Xôi đậu xanh + 1 quả trứng gà luộc chín kỹ + Sữa hạt',
    lunch: 'Cơm + Tôm rim nhạt + Canh rau ngót nấu thịt bằm (chín kỹ)',
    snack: '1 cốc nước dừa tươi (từ tháng 4+) + Vài múi bưởi',
    dinner: 'Cơm + Ức gà áp chảo + Súp lơ xanh hấp + Canh rong biển đậu phụ',
    note: 'Tăng thực phẩm giàu chất xơ giúp giảm táo bón thai kỳ.',
  },
  {
    id: 'm2_3',
    trimester: 2,
    focusBadge: 'TCN 2 · Tăng Canxi & Sắt',
    breakfast: 'Cháo yến mạch sữa ấm + Chuối + Hạt chia ngâm nở',
    lunch: 'Cơm + Sườn non kho củ cải + Canh mồng tơi nấu tôm',
    snack: 'Phô mai tiệt trùng + 1 quả táo',
    dinner: 'Hủ tiếu thịt bằm tôm chín kỹ + Giá đỗ trụng chín',
    note: 'Ăn nhạt vừa phải, uống đủ nước. Phù mặt, tay đột ngột kèm đau đầu thì đi khám ngay.',
  },
  {
    id: 'm2_4',
    trimester: 2,
    focusBadge: 'TCN 2 · Tăng Canxi & Sắt',
    breakfast: 'Bún mọc + 1 ly sữa tiệt trùng không đường',
    lunch: 'Cơm + Thịt bò hầm cà rốt + Canh rau dền nấu tôm',
    snack: 'Cam tươi + Hạt điều rang nhạt',
    dinner: 'Cơm + Cá diêu hồng hấp + Cải chíp xào nấm',
    note: 'Ăn cam, ổi, ớt chuông cùng bữa có thịt để hấp thu sắt tốt hơn.',
  },
  {
    id: 'm2_5',
    trimester: 2,
    focusBadge: 'TCN 2 · Tăng Canxi & Sắt',
    breakfast: 'Phở gà chín kỹ + Rau trụng chín',
    lunch: 'Cơm + Đậu hũ sốt thịt bằm + Canh cua đồng rau đay nấu chín',
    snack: 'Sữa chua + 1 quả ổi',
    dinner: 'Cơm + Trứng cuộn chín kỹ + Canh bí đỏ thịt nạc',
    note: 'Trà và cà phê uống cách bữa ăn 1–2 giờ vì làm giảm hấp thu sắt.',
  },
  // TCN 3 (Tuần 28-40): Omega-3 não bé + Nhẹ bụng chống ợ nóng
  {
    id: 'm3_1',
    trimester: 3,
    focusBadge: 'TCN 3 · Omega-3 não bé & Chống ợ nóng',
    breakfast: 'Bánh cuốn nhân thịt mộc nhĩ + 1 ly sữa ấm không đường',
    lunch: 'Cơm gạo lứt mềm + Cá hồi sốt cam + Canh bí đao sườn non',
    snack: 'Hạt óc chó / Hạnh nhân + 1 hũ sữa chua',
    dinner: 'Cơm ít tinh bột + Đậu hũ hấp trứng + Rau cải xanh luộc (ăn trước ngủ ≥ 2h)',
    note: 'Ăn tối sớm và không nằm ngay sau ăn giúp giảm ợ nóng ban đêm.',
  },
  {
    id: 'm3_2',
    trimester: 3,
    focusBadge: 'TCN 3 · Omega-3 não bé & Chống ợ nóng',
    breakfast: 'Cháo cá hồi bí đỏ ấm bụng + Vài lát táo',
    lunch: 'Cơm + Thịt nạc vai luộc + Canh rau cải cúc + Đậu que xào nhẹ',
    snack: 'Khoai lang luộc + 1 ly sữa hạt không đường',
    dinner: 'Bún thang / Phở gà xé chín kỹ + Đu đủ CHÍN tráng miệng',
    note: 'Hạn chế đồ ngọt/trà sữa nhiều đường giúp kiểm soát đường huyết 3 tháng cuối.',
  },
  {
    id: 'm3_3',
    trimester: 3,
    focusBadge: 'TCN 3 · Omega-3 não bé & Chống ợ nóng',
    breakfast: 'Trứng luộc chín + Bánh mì đen bơ nghiền + Sữa tiệt trùng',
    lunch: 'Cơm + Cá basa kho tộ nhạt + Canh chua nấu nhạt + Đậu bắp',
    snack: 'Sữa chua Hy Lạp + Quả mọng hoặc chuối',
    dinner: 'Cháo tôm nấm hương + Bông cải xanh hấp mềm',
    note: 'Ưu tiên cá nước ngọt/cá hồi ít thủy ngân 2–3 bữa mỗi tuần.',
  },
  {
    id: 'm3_4',
    trimester: 3,
    focusBadge: 'TCN 3 · Omega-3 não bé & Chống ợ nóng',
    breakfast: 'Cháo yến mạch thịt bằm + 1 quả chuối',
    lunch: 'Cơm + Cá nục nhỏ kho nhạt + Canh cải xanh nấu thịt',
    snack: 'Sữa chua + Vài hạt óc chó',
    dinner: 'Súp gà ngô nấm + Bánh mì mềm (ăn trước ngủ ≥ 2h)',
    note: 'Bụng to dễ no: chia 5–6 bữa nhỏ, ăn chậm, kê cao đầu khi nằm.',
  },
  {
    id: 'm3_5',
    trimester: 3,
    focusBadge: 'TCN 3 · Omega-3 não bé & Chống ợ nóng',
    breakfast: 'Bánh giò + 1 ly sữa tiệt trùng không đường',
    lunch: 'Cơm gạo lứt mềm + Thịt heo rim nhạt + Canh mồng tơi nấu tôm',
    snack: 'Khoai lang hấp + 1 quả thanh long',
    dinner: 'Cơm + Cá chép hấp + Bí xanh luộc',
    note: 'Rau, khoai lang và nước đủ giúp giảm táo bón cuối thai kỳ.',
  },
];

export const FOOD_SAFETY_ITEMS: FoodSafetyItem[] = [
  // TRÁI CÂY
  { id: 'f_papaya_ripe', name: 'Đu đủ CHÍN', category: 'fruit', level: 'safe', shortVerdict: 'Ăn tốt', reason: 'Giàu vitamin C, chất xơ giảm táo bón. Chỉ cần chọn quả chín mềm hoàn toàn.', source: 'Viện Dinh Dưỡng QG' },
  { id: 'f_papaya_green', name: 'Đu đủ XANH (nộm/hầm)', category: 'fruit', level: 'avoid', shortVerdict: 'Nên tránh', reason: 'Nhựa đu đủ xanh có thể gây co bóp tử cung và dị ứng; bằng chứng trên người còn ít nên chọn an toàn là tránh.', evidence: 'precaution', source: 'Khuyến nghị thận trọng' },
  { id: 'f_pineapple', name: 'Dứa (Thơm) chín', category: 'fruit', level: 'caution', shortVerdict: 'Ăn ít / Lưu ý', reason: 'Vài miếng dứa chín thường không sao; ăn nhiều dễ rát miệng, ợ nóng.', evidence: 'precaution', source: 'Khuyến nghị thận trọng' },
  { id: 'f_longan', name: 'Nhãn · Vải · Sầu riêng', category: 'fruit', level: 'caution', shortVerdict: 'Ăn ít', reason: 'Rất nhiều đường, dễ tăng đường huyết. Mẹ tiểu đường thai kỳ hỏi bác sĩ trước khi ăn.', evidence: 'precaution', source: 'Khuyến nghị thận trọng' },
  { id: 'f_orange', name: 'Cam · Bưởi · Bơ', category: 'fruit', level: 'safe', shortVerdict: 'Ăn tốt', reason: 'Giàu Folate, vitamin C hỗ trợ hấp thu sắt và chất béo lành mạnh cho não bé.', source: 'WHO · Viện Dinh Dưỡng' },
  // HẢI SẢN & THỊT
  { id: 'f_salmon', name: 'Cá hồi / Cá chép nấu chín', category: 'protein', level: 'safe', shortVerdict: 'Ăn tốt', reason: 'Giàu DHA & Omega-3 tốt cho trí não thai nhi, hàm lượng thủy ngân thấp (2–3 bữa/tuần).', source: 'FDA · ACOG' },
  { id: 'f_sashimi', name: 'Gỏi cá sống · Sashimi · Hàu sống', category: 'protein', level: 'avoid', shortVerdict: 'Tránh tuyệt đối', reason: 'Nguy cơ nhiễm ký sinh trùng và vi khuẩn Listeria gây hại nặng cho thai nhi.', source: 'WHO · Bộ Y tế' },
  { id: 'f_mercury_fish', name: 'Cá kiếm · Cá thu đại dương lớn', category: 'protein', level: 'avoid', shortVerdict: 'Tránh tuyệt đối', reason: 'Hàm lượng thủy ngân cao có thể ảnh hưởng hệ thần kinh đang phát triển của bé.', source: 'FDA · ACOG' },
  { id: 'f_egg_runny', name: 'Trứng lòng đào / Thịt bò tái', category: 'protein', level: 'avoid', shortVerdict: 'Tránh tuyệt đối', reason: 'Nguy cơ nhiễm Salmonella và Toxoplasma. Luôn nấu chín kỹ hoàn toàn lòng đỏ và thịt.', source: 'Bộ Y tế · WHO' },
  { id: 'f_shellfish', name: 'Ốc · Cua · Tôm nấu chín kỹ', category: 'protein', level: 'caution', shortVerdict: 'Ăn vừa & Nấu kỹ', reason: 'Giàu canxi nhưng phải rửa thật sạch, luộc/hấp chín hẳn để tránh rối loạn tiêu hóa.', source: 'Viện Dinh Dưỡng QG' },
  { id: 'f_liver', name: 'Gan động vật', category: 'protein', level: 'caution', shortVerdict: 'Hạn chế, nhất là TCN 1', reason: 'Rất nhiều vitamin A dạng retinol; dư liều trong thai kỳ có thể gây dị tật thai.', source: 'WHO' },
  // ĐỒ UỐNG
  { id: 'f_milk_tea', name: 'Trà sữa · Cà phê', category: 'drink', level: 'caution', shortVerdict: 'Hạn chế (≤ 200mg caffeine)', reason: 'Giới hạn tối đa ~1 ly nhỏ/ngày, giảm đường đá để tránh tiểu đường thai kỳ và mất ngủ.', source: 'ACOG · WHO' },
  { id: 'f_coconut', name: 'Nước dừa tươi', category: 'drink', level: 'caution', shortVerdict: 'Nên uống từ tháng 4+', reason: 'Giúp bù nước từ TCN 2; không uống quá nhiều nếu mẹ có đường huyết cao.', evidence: 'precaution', source: 'Khuyến nghị thận trọng' },
  { id: 'f_alcohol', name: 'Rượu · Bia · Đồ uống có cồn', category: 'drink', level: 'avoid', shortVerdict: 'Tránh tuyệt đối', reason: 'Không có mức cồn nào an toàn trong thai kỳ — có thể ảnh hưởng trực tiếp tới não thai nhi.', source: 'WHO · Bộ Y tế' },
  { id: 'f_raw_milk', name: 'Sữa tươi chưa tiệt trùng', category: 'drink', level: 'avoid', shortVerdict: 'Tránh tuyệt đối', reason: 'Nguy cơ nhiễm vi khuẩn Listeria. Chỉ dùng sữa và phô mai có nhãn đã tiệt trùng.', source: 'WHO · ACOG' },
  // RAU & GIA VỊ
  { id: 'f_raungot', name: 'Rau ngót', category: 'veggie', level: 'caution', shortVerdict: 'Nấu chín, tránh ăn nhiều TCN 1', reason: 'Tránh uống nước rau ngót sống hay ăn lượng lớn 3 tháng đầu; nấu canh chín lượng vừa ở TCN 2–3 vẫn ổn.', evidence: 'precaution', source: 'Khuyến nghị thận trọng' },
  { id: 'f_bittermelon', name: 'Mướp đắng (Khổ qua)', category: 'veggie', level: 'caution', shortVerdict: 'Ăn ít', reason: 'Nên ăn lượng nhỏ, nấu chín kỹ, bỏ sạch hạt — không ăn quá nhiều liên tục.', evidence: 'precaution', source: 'Khuyến nghị thận trọng' },
  { id: 'f_spinach', name: 'Cải bó xôi · Bông cải xanh', category: 'veggie', level: 'safe', shortVerdict: 'Ăn tốt', reason: 'Nguồn Acid Folic, sắt thực vật và chất xơ cực kỳ tốt suốt 40 tuần thai.', source: 'Viện Dinh Dưỡng QG' },
  // THUỐC & SINH HOẠT
  { id: 'f_otc_med', name: 'Tự mua thuốc cảm / giảm đau', category: 'medicine', level: 'avoid', shortVerdict: 'Tránh tự ý uống', reason: 'Ibuprofen và thuốc kháng viêm cùng nhóm cần tránh, nhất là từ tuần 20. Luôn hỏi bác sĩ sản trước khi uống.', source: 'FDA · ACOG' },
  { id: 'f_folic_iron', name: 'Acid Folic · Sắt · Canxi theo đơn', category: 'medicine', level: 'safe', shortVerdict: 'Duy trì đều', reason: 'Uống đúng liều bác sĩ kê; nhớ uống Sắt và Canxi cách nhau ít nhất 2 giờ.', source: 'Bộ Y tế' },
];

// DANH SÁCH SẮM ĐỒ ĐÓN BÉ (TUÂN THỦ NGHIÊM NĐ 100/2014 & LUẬT QUẢNG CÁO ĐIỀU 7:
// TUYỆT ĐỐI KHÔNG sữa công thức <24m, KHÔNG ăn dặm <6m, KHÔNG bình bú, KHÔNG núm vú giả;
// Mọi link trỏ thẳng trang sản phẩm cụ thể, gắn nhãn "Hợp tác (minh họa)".)
export const PARTNER_BADGE = 'Hợp tác (minh họa)';

export const SHOP_PRICE_NOTE = 'Giá tham khảo do nhóm ước tính, 11/2026. Giá thật xem tại trang bán.';

/** Bắt buộc hiện ở Tab Sắm đồ. */
export const SHOP_DISCLOSURE =
  'App không bán hàng. Gợi ý gắn nhãn "Hợp tác (minh họa)" chỉ mô phỏng luồng liên kết, nhóm chưa ký hợp tác với cửa hàng nào. Không có sữa công thức dưới 24 tháng, đồ ăn dặm dưới 6 tháng, bình bú và núm vú giả.';

export const BREASTFEEDING_NOTICE = {
  title: 'Sữa mẹ là thức ăn tốt nhất cho sức khỏe và sự phát triển toàn diện của bé',
  detail:
    'Bộ Y tế và WHO khuyến nghị cho bú sớm trong giờ đầu, bú mẹ hoàn toàn 6 tháng đầu và tiếp tục tới 24 tháng hoặc lâu hơn. Gặp khó khăn khi cho bú: hỏi nữ hộ sinh hoặc bác sĩ.',
  legal: 'Theo Nghị định 100/2014/NĐ-CP, mục Sắm đồ không giới thiệu 4 nhóm sản phẩm bị cấm quảng cáo.',
};

/** 4 nhóm cấm quảng cáo theo NĐ 100/2014 (so trên chữ không dấu, khớp trọn từ). */
export const ND100_BLOCKED_GROUPS: { group: string; pattern: RegExp }[] = [
  { group: 'Sữa thay thế sữa mẹ cho trẻ dưới 24 tháng', pattern: /\b(sua cong thuc|sua bot|infant formula|formula milk)\b/ },
  { group: 'Thức ăn bổ sung cho trẻ dưới 6 tháng', pattern: /\b(an dam|bot an|bot ngu coc)\b/ },
  { group: 'Bình bú', pattern: /\b(binh bu|binh sua|feeding bottle)\b/ },
  { group: 'Vú ngậm nhân tạo', pattern: /\b(num vu|num ti|ti gia|vu gia|vu ngam|pacifier)\b/ },
];

function toPlainText(text: string): string {
  let decoded = text;
  try {
    decoded = decodeURIComponent(text);
  } catch {
    // giữ nguyên nếu chuỗi không phải URL hợp lệ
  }
  return decoded
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, ' ');
}

/** Tên nhóm bị cấm nếu chữ/link rơi vào NĐ 100, ngược lại null. */
export function findNd100Violation(text: string): string | null {
  const plain = toPlainText(text);
  return ND100_BLOCKED_GROUPS.find((g) => g.pattern.test(plain))?.group ?? null;
}

function isShopItemAllowed(item: ShopEssentialItem): boolean {
  const texts = [item.title, item.quantity, item.tip, ...(item.partnerOffers ?? []).flatMap((o) => [o.productName, o.productUrl])];
  return texts.every((t) => findNd100Violation(t) === null);
}

const shopSearch = (query: string) => `https://concung.com/search?search_query=${encodeURIComponent(query)}`;

const offer = (tier: BudgetTier, productName: string, priceRange: string, productUrl: string): PartnerOffer => ({
  tier,
  partnerName: PARTNER_BADGE,
  productName,
  priceRange,
  productUrl,
});

const RAW_SHOP_ESSENTIALS: ShopEssentialItem[] = [
  {
    id: 'shop_diaper_nb',
    group: 'baby_care',
    title: 'Tã dán sơ sinh (Size NB < 5 kg)',
    quantity: '2 bịch size NB (< 5 kg)',
    tip: 'Ưu tiên loại có rãnh rốn và vạch báo đầy tã. Bé lớn nhanh nên mua trước vừa đủ, thường dùng 8–10 miếng mỗi ngày.',
    image: '/images/app/baloom/item-diaper-nb.png',
    fallbackImage: '/images/app/baloom/baloom-baby-check.png',
    estimatedVnd: { saving: 340000, standard: 480000, full: 680000 },
    partnerOffers: [
      { tier: 'saving', partnerName: 'Hợp tác (minh họa)', productName: 'Tã dán sơ sinh NB mềm thoáng (Combo 2 bịch)', priceRange: '~320k – 360k', productUrl: 'https://shopee.vn/search?keyword=ta+dan+so+sinh+nb+ranh+ron' },
      { tier: 'standard', partnerName: 'Hợp tác (minh họa)', productName: 'Tã dán NB bề mặt bông hữu cơ (Combo 2 bịch)', priceRange: '~450k – 520k', productUrl: 'https://shopee.vn/search?keyword=ta+dan+nb+huu+co+so+sinh' },
      { tier: 'full', partnerName: 'Hợp tác (minh họa)', productName: 'Tã dán NB nội địa Nhật siêu mỏng (Combo 2 bịch)', priceRange: '~640k – 720k', productUrl: 'https://shopee.vn/search?keyword=ta+dan+so+sinh+nb+noi+dia+nhat' },
    ],
  },
  {
    id: 'shop_swaddle',
    group: 'baby_care',
    title: 'Khăn xô sữa 4 lớp & Bộ quần áo sơ sinh cài chéo',
    quantity: '15 khăn xô · 5–7 bộ cài chéo size 0–3M',
    tip: 'Ưu tiên vải cotton hoặc sợi tre màu nhạt và nút bấm ngang để tránh cọ rốn. Giặt trước khi dùng.',
    image: '/images/app/baloom/item-swaddle-towel.png',
    fallbackImage: '/images/app/lesson-be-be.png',
    estimatedVnd: { saving: 420000, standard: 650000, full: 950000 },
    partnerOffers: [
      { tier: 'saving', partnerName: 'Hợp tác (minh họa)', productName: 'Set 15 khăn xô cotton 4 lớp + 5 bộ sơ sinh', priceRange: '~400k – 450k', productUrl: 'https://shopee.vn/search?keyword=set+khan+xo+4+lop+va+ao+so+sinh+cai+cheo' },
      { tier: 'standard', partnerName: 'Hợp tác (minh họa)', productName: 'Set sợi tre Bamboo cao cấp cho bé 0–3 tháng', priceRange: '~600k – 700k', productUrl: 'https://shopee.vn/search?keyword=bo+so+sinh+vai+soi+tre+bamboo+cai+cheo' },
      { tier: 'full', partnerName: 'Hợp tác (minh họa)', productName: 'Trọn bộ Organic Cotton + Nhộng chũn thoáng háng', priceRange: '~900k – 1.050k', productUrl: 'https://shopee.vn/search?keyword=bo+so+sinh+organic+cotton+nhong+chun' },
    ],
  },
  {
    id: 'shop_crib',
    group: 'sleep_safety',
    title: 'Cũi gỗ phẳng + Đệm cứng & Ga bọc ôm sát',
    quantity: '1 bộ cũi hoặc nôi phẳng',
    tip: 'Chọn đệm phẳng, chắc và ga ôm sát. Để cũi trống, không đặt gối hoặc chăn dày (theo AAP).',
    image: '/images/app/baloom/item-crib-safe.png',
    fallbackImage: '/images/app/lesson-ngu-an-toan.png',
    estimatedVnd: { saving: 1350000, standard: 2400000, full: 4200000 },
    partnerOffers: [
      { tier: 'saving', partnerName: 'Hợp tác (minh họa)', productName: 'Cũi gỗ thông tự nhiên kèm đệm phẳng cơ bản', priceRange: '~1,2tr – 1,5tr', productUrl: 'https://shopee.vn/search?keyword=cui+go+thong+cho+be+kem+dem+phang' },
      { tier: 'standard', partnerName: 'Hợp tác (minh họa)', productName: 'Cũi gỗ 2 tầng ghép giường + ga cotton bọc sát', priceRange: '~2,2tr – 2,6tr', productUrl: 'https://shopee.vn/search?keyword=cui+go+ghep+giuong+bo+me+an+toan' },
      { tier: 'full', partnerName: 'Hợp tác (minh họa)', productName: 'Cũi gỗ đa năng chuyển giường nhỏ + đệm thoáng khí', priceRange: '~3,8tr – 4,5tr', productUrl: 'https://shopee.vn/search?keyword=cui+go+da+nang+dem+thoang+khi+so+sinh' },
    ],
  },
  {
    id: 'shop_thermometer',
    group: 'sleep_safety',
    title: 'Nhiệt kế điện tử đầu mềm + Nước muối sinh lý 0,9%',
    quantity: '1 nhiệt kế · 1 hộp nước muối sinh lý 0,9%',
    tip: 'Chọn nhiệt kế điện tử đầu mềm và nước muối dạng tép. Trẻ dưới 3 tháng sốt từ 38°C cần đi viện ngay.',
    image: '/images/app/baloom/item-thermometer.png',
    fallbackImage: '/images/app/baloom/sym-fever.png',
    estimatedVnd: { saving: 150000, standard: 380000, full: 750000 },
    partnerOffers: [
      { tier: 'saving', partnerName: 'Hợp tác (minh họa)', productName: 'Nhiệt kế điện tử kẹp nách đầu mềm chuẩn y tế', priceRange: '~120k – 180k', productUrl: 'https://shopee.vn/search?keyword=nhiet+ke+dien+tu+kep+nach+dau+mem' },
      { tier: 'standard', partnerName: 'Hợp tác (minh họa)', productName: 'Nhiệt kế điện tử đo nhanh 10 giây (chính hãng)', priceRange: '~320k – 420k', productUrl: 'https://shopee.vn/search?keyword=nhiet+ke+dien+tu+omron+dau+mem' },
      { tier: 'full', partnerName: 'Hợp tác (minh họa)', productName: 'Combo Nhiệt kế hồng ngoại đo tai/trán + kẹp nách', priceRange: '~680k – 850k', productUrl: 'https://shopee.vn/search?keyword=nhiet+ke+hong+ngoai+do+tran+tai+cho+be' },
    ],
  },
  {
    id: 'shop_docs',
    group: 'hospital_bag',
    title: 'Giấy tờ đi sinh & Hotline bệnh viện (Không tốn tiền)',
    quantity: '1 túi zip trong suốt',
    tip: 'Để túi ở đầu giường, đựng CCCD của hai vợ chồng, thẻ BHYT, sổ khám, phiếu siêu âm và kết quả xét nghiệm thai kỳ, nhất là GBS.',
    image: '/images/app/empty-skills.png',
    fallbackImage: '/images/app/empty-skills.png',
    estimatedVnd: { saving: 0, standard: 0, full: 0 },
  },
  {
    id: 'shop_bath',
    group: 'baby_care',
    title: 'Chậu tắm + Khăn tắm mềm',
    quantity: '1 chậu · 2 khăn tắm',
    tip: 'Chọn chậu có đáy chống trượt và khăn mềm. Khi tắm, dùng nước ấm khoảng 37°C, luôn giữ một tay đỡ bé và theo dõi liên tục.',
    image: '/images/app/baloom/item-swaddle-towel.png',
    fallbackImage: '/images/app/lesson-be-be.png',
    estimatedVnd: { saving: 200000, standard: 380000, full: 620000 },
    partnerOffers: [
      offer('saving', 'Thau tắm nhựa cỡ lớn', '~100k – 120k', 'https://concung.com/thau-ghe-luoi-tam/thau-tam-dai-duy-tan-24307.html'),
      offer('standard', 'Chậu tắm 2 tầng', '~220k – 260k', 'https://concung.com/thau-ghe-luoi-tam/chau-tam-hai-tang-cao-cap-7119.html'),
      offer('full', 'Thau tắm gấp gọn có cảm biến nhiệt', '~450k – 500k', 'https://concung.com/do-dung-me-va-be/thau-tam-gap-gon-cam-bien-nhiet-ca-voi-animo-xanh-duong-64663.html'),
    ],
  },
  {
    id: 'shop_sleepsack',
    group: 'sleep_safety',
    title: 'Túi ngủ không tay hoặc Khăn quấn thoáng háng',
    quantity: '2 túi ngủ hoặc 2 khăn quấn',
    tip: 'Chọn loại vừa cổ và nách, rộng phần háng để thay chăn rời. Ngừng quấn tay khi bé bắt đầu tập lật.',
    image: '/images/app/baloom/baloom-sleeping-baby.png',
    fallbackImage: '/images/app/lesson-ngu-an-toan.png',
    estimatedVnd: { saving: 200000, standard: 400000, full: 700000 },
    partnerOffers: [
      offer('saving', 'Khăn quấn cotton mỏng', '~80k – 120k/cái', shopSearch('khăn quấn bé')),
      offer('standard', 'Túi ngủ không tay cotton', '~180k – 220k/cái', shopSearch('túi ngủ cho bé')),
      offer('full', 'Túi ngủ vải tre thoáng khí', '~320k – 380k/cái', shopSearch('túi ngủ vải tre')),
    ],
  },
  {
    id: 'shop_rash',
    group: 'baby_care',
    title: 'Kem chống hăm + Gạc rốn vô khuẩn + Tăm bông',
    quantity: '1 tuýp kem · 1 hộp gạc · 1 hộp tăm bông',
    tip: 'Chọn kem không mùi, có kẽm oxit. Rốn để khô thoáng, không tự bôi hay rắc gì lên rốn.',
    image: '/images/app/baloom/baloom-baby-check.png',
    fallbackImage: '/images/app/lesson-be-be.png',
    estimatedVnd: { saving: 130000, standard: 220000, full: 350000 },
    partnerOffers: [
      offer('saving', 'Kem chống hăm tuýp nhỏ', '~60k – 90k', shopSearch('kem chống hăm')),
      offer('standard', 'Kem chống hăm kẽm oxit', '~130k – 170k', shopSearch('kem chống hăm kẽm oxit')),
      offer('full', 'Bộ chăm sóc da và rốn', '~280k – 350k', shopSearch('bộ chăm sóc rốn sơ sinh')),
    ],
  },
  {
    id: 'shop_wipes',
    group: 'baby_care',
    title: 'Khăn khô đa năng / Khăn ướt không mùi',
    quantity: '3–4 gói khăn',
    tip: 'Tháng đầu ưu tiên khăn khô thấm nước ấm; khăn ướt chọn loại không mùi, không cồn.',
    image: '/images/app/baloom/item-swaddle-towel.png',
    fallbackImage: '/images/app/lesson-be-be.png',
    estimatedVnd: { saving: 120000, standard: 200000, full: 320000 },
    partnerOffers: [
      offer('saving', 'Khăn ướt không mùi', '~30k – 40k/gói', shopSearch('khăn ướt không mùi')),
      offer('standard', 'Khăn khô đa năng', '~45k – 60k/gói', shopSearch('khăn khô đa năng')),
      offer('full', 'Khăn khô cotton hữu cơ', '~75k – 90k/gói', shopSearch('khăn khô cotton hữu cơ')),
    ],
  },
  {
    id: 'shop_hygrometer',
    group: 'sleep_safety',
    title: 'Nhiệt ẩm kế phòng ngủ',
    quantity: '1 nhiệt ẩm kế',
    tip: 'Chọn loại dễ đọc cả nhiệt độ và độ ẩm. Giữ phòng khoảng 26–28°C và sờ gáy để kiểm tra bé nóng hay lạnh.',
    image: '/images/app/baloom/item-thermometer.png',
    fallbackImage: '/images/app/baloom/sym-fever.png',
    estimatedVnd: { saving: 100000, standard: 180000, full: 320000 },
    partnerOffers: [
      offer('saving', 'Nhiệt ẩm kế cơ', '~90k – 120k', shopSearch('nhiệt ẩm kế')),
      offer('standard', 'Nhiệt ẩm kế điện tử', '~160k – 200k', shopSearch('nhiệt ẩm kế điện tử')),
      offer('full', 'Nhiệt ẩm kế điện tử màn hình lớn', '~280k – 350k', shopSearch('nhiệt ẩm kế điện tử màn hình lớn')),
    ],
  },
  {
    id: 'shop_mom_postpartum',
    group: 'hospital_bag',
    title: 'Đồ cho mẹ sau sinh: băng vệ sinh, quần lót giấy',
    quantity: '2 gói băng vệ sinh · 1 gói quần lót giấy',
    tip: 'Chọn băng dài, thấm tốt, mặt bông. Nếu máu thấm đẫm một băng trong một giờ, báo nhân viên y tế ngay.',
    image: '/images/app/baloom/baloom-pregnant-mom.png',
    fallbackImage: '/images/app/hero-home.png',
    estimatedVnd: { saving: 120000, standard: 200000, full: 320000 },
    partnerOffers: [
      offer('saving', 'Băng vệ sinh sau sinh', '~50k – 70k/gói', shopSearch('băng vệ sinh sau sinh')),
      offer('standard', 'Băng dạng quần cho mẹ sau sinh', '~80k – 110k/gói', shopSearch('băng quần sau sinh')),
      offer('full', 'Bộ đồ vệ sinh cho mẹ đi sinh', '~280k – 350k', shopSearch('combo đồ mẹ đi sinh')),
    ],
  },
  {
    id: 'shop_mom_nursing',
    group: 'hospital_bag',
    title: 'Áo mở cúc trước + Miếng lót thấm sữa mẹ',
    quantity: '2–3 áo · 1 hộp miếng lót',
    tip: 'Ưu tiên áo vải thoáng, mở cúc trước để dễ da kề da và cho bú. Nếu dùng áo ngực, chọn loại không gọng.',
    image: '/images/app/baloom/baloom-hero-family.png',
    fallbackImage: '/images/app/hero-home.png',
    estimatedVnd: { saving: 250000, standard: 450000, full: 800000 },
    partnerOffers: [
      offer('saving', 'Miếng lót thấm sữa mẹ', '~60k – 90k/hộp', shopSearch('miếng lót thấm sữa')),
      offer('standard', 'Áo ngực cho mẹ cho con bú', '~150k – 200k/cái', shopSearch('áo ngực cho con bú')),
      offer('full', 'Bộ đồ mặc sau sinh mở trước', '~300k – 400k/bộ', shopSearch('đồ bộ sau sinh')),
    ],
  },
];

/** Lớp chặn bằng code: món nào lọt 4 nhóm NĐ 100 (kể cả trong link) sẽ không bao giờ hiện ra. */
export const SHOP_ESSENTIALS: ShopEssentialItem[] = RAW_SHOP_ESSENTIALS.filter(isShopItemAllowed);

/** Tổng dự toán theo mức ngân sách. */
export function estimateShopTotalVnd(tier: BudgetTier): number {
  return SHOP_ESSENTIALS.reduce((sum, item) => sum + item.estimatedVnd[tier], 0);
}

const NO_BUY_IMAGE = '/images/app/baloom/item-no-buy-pillow.png';
const NO_BUY_FALLBACK = '/images/icon_warning.png';

export const NO_BUY_ITEMS: NoBuyItem[] = [
  {
    id: 'nb_pillow',
    title: 'Gối chống bẹp đầu · Gối chống trào ngược để ngủ',
    whyAvoid: 'AAP khuyến cáo không đặt gối hay đồ kê mềm, kê dốc khi bé ngủ vì tăng nguy cơ ngạt thở.',
    saveAmount: 'Tiết kiệm ~200k – 700k',
    insteadDo: 'Nằm ngửa trên nệm phẳng. Cho nằm sấp chơi khi bé thức và có người trông để đỡ bẹp đầu.',
    image: NO_BUY_IMAGE,
    fallbackImage: NO_BUY_FALLBACK,
    source: 'AAP (HealthyChildren.org)',
  },
  {
    id: 'nb_bumper',
    title: 'Quây cũi đệm mút',
    whyAvoid: 'Bé có thể úp mặt vào đệm hoặc mắc kẹt gây ngạt. Mỹ đã cấm bán quây cũi từ 2022.',
    saveAmount: 'Tiết kiệm ~250k – 600k',
    insteadDo: 'Để cũi trống, khe song cũi đúng chuẩn.',
    image: NO_BUY_IMAGE,
    fallbackImage: NO_BUY_FALLBACK,
    source: 'AAP · Safe Sleep for Babies Act 2022 (Mỹ)',
  },
  {
    id: 'nb_walker',
    title: 'Xe tập đi tròn (khi bé lớn hơn)',
    whyAvoid: 'AAP kêu gọi cấm xe tập đi vì dễ lật, lao cầu thang, với tới đồ nóng; không giúp bé biết đi sớm hơn.',
    saveAmount: 'Tiết kiệm ~500k – 1tr',
    insteadDo: 'Cho bé tập trên thảm sàn phẳng, vịn bàn ghế chắc chắn.',
    image: '/images/icon_warning.png',
    fallbackImage: NO_BUY_FALLBACK,
    source: 'AAP (HealthyChildren.org)',
  },
  {
    id: 'nb_shoes',
    title: 'Giày sơ sinh đế cứng',
    whyAvoid: 'Bé chưa biết đi không cần giày; chân trần hoặc tất mềm tốt cho bàn chân hơn.',
    saveAmount: 'Tiết kiệm ~150k – 400k',
    insteadDo: 'Dùng tất cotton rộng cổ, chỉ mua giày đế mềm khi bé đi vững.',
    image: '/images/icon_warning.png',
    fallbackImage: NO_BUY_FALLBACK,
    source: 'AAP',
  },
  {
    id: 'nb_warmer',
    title: 'Máy hâm sữa (nếu bú mẹ trực tiếp hoàn toàn)',
    whyAvoid: 'Bú mẹ trực tiếp không cần hâm: sữa mẹ luôn đúng nhiệt độ.',
    saveAmount: 'Tiết kiệm ~350k – 900k',
    insteadDo: 'Khi cần làm ấm sữa mẹ vắt: ngâm trong bát nước ấm, không dùng lò vi sóng.',
    image: '/images/icon_warning.png',
    fallbackImage: NO_BUY_FALLBACK,
    source: 'WHO · Bộ Y tế',
  },
];

const SOS_IMG = '/images/app/baloom';
/** Ảnh SOS bầu mới ([codex] 01/12); fallback là ảnh đã có sẵn. */
const SOS_PREG_IMG = {
  waterBreak: { image: `${SOS_IMG}/sos-preg-water-break.png`, fallbackImage: `${SOS_IMG}/preg-redflag-drill.png` },
  bleedRest: { image: `${SOS_IMG}/sos-preg-bleed-rest.png`, fallbackImage: `${SOS_IMG}/preg-redflag-drill.png` },
  preeclampsia: { image: `${SOS_IMG}/sos-preg-preeclampsia.png`, fallbackImage: `${SOS_IMG}/preg-redflag-drill.png` },
  leftSide: { image: `${SOS_IMG}/sos-preg-left-side.png`, fallbackImage: `${SOS_IMG}/baloom-pregnant-mom.png` },
  laborBag: { image: `${SOS_IMG}/sos-preg-labor-bag.png`, fallbackImage: `${SOS_IMG}/baloom-pregnant-mom.png` },
};

/**
 * 5 cờ đỏ thai kỳ cho trang SOS bầu.
 * stepCards: thẻ hành động có hình (đọc trong 3 giây), cấu trúc giống SOS Sau sinh.
 * steps: bản chữ cũ, giữ để tương thích.
 */
export const PREGNANCY_RED_FLAGS: PregnancyRedFlag[] = [
  {
    id: 'prf_water',
    title: 'Vỡ ối / Rỉ ối',
    shortTitle: 'Vỡ ối',
    urgency: 'go_hospital',
    summary: 'Nước chảy ra từ âm đạo (ồ ạt hoặc rỉ rả không kiểm soát được), thường không mùi khai như nước tiểu.',
    steps: [
      'Ghi lại chính xác GIỜ bắt đầu vỡ ối và MÀU nước ối (trong, vàng nhạt hay xanh/lẫn máu).',
      'Nếu ối vỡ ồ ạt, nằm xuống kê gối dưới mông và dùng băng vệ sinh sạch — chuẩn bị tới bệnh viện ngay.',
      'Nếu nước ối có màu xanh/nâu hoặc có dây rốn sa ra ngoài → GỌI 115 NGAY LẬP TỨC.',
    ],
    stepCards: [
      {
        step: 1,
        title: 'Ghi giờ vỡ ối, đệm băng sạch',
        detail: 'Ghi chính xác giờ bắt đầu vỡ ối và màu nước ối. Lót băng vệ sinh sạch, nằm nghiêng nghỉ ngơi chuẩn bị tới viện.',
        ...SOS_PREG_IMG.leftSide,
      },
      {
        step: 2,
        title: 'Nghi sa dây rốn / ối vỡ ồ ạt: gọi 115, nâng hông cao hơn ngực',
        detail:
          'Nằm nghiêng trái, kê 2 gối dày nâng hông cao hẳn hơn ngực như hình (hoặc quỳ chống gối, áp thấp ngực xuống nệm) giữ nguyên chờ xe 115. Không chạm, không đẩy dây rốn vào.',
        ...SOS_PREG_IMG.waterBreak,
      },
      {
        step: 3,
        title: 'Tới viện ngay (chờ xe 115 nếu nghi sa dây rốn)',
        detail:
          'Ối trong, KHÔNG thấy dây rốn sa: mang sổ khám, băng đã dùng, nằm ngả ghế ô tô nhờ người chở tới viện ngay (mẹ không tự lái xe). Nếu nghi sa dây rốn: giữ tư thế nâng cao hông chờ xe 115, không ngồi dậy đi xe.',
        ...SOS_PREG_IMG.laborBag,
      },
    ],
    doNotDo: [
      'KHÔNG thụt rửa, không ngâm bồn tắm, không nhét bông hay băng vào trong âm đạo',
      'KHÔNG chạm hay đẩy dây rốn vào nếu thấy dây rốn sa ra ngoài',
      'KHÔNG chờ đau bụng mới đi viện, kể cả khi chỉ rỉ ối ít',
    ],
    goNowWhen: [
      'Vỡ ối trước tuần 37: đi viện ngay dù chưa đau bụng',
      'Thấy dây rốn sa ra: gọi 115, nằm nghiêng trái kê gối cao dưới hông (hoặc quỳ chống gối, áp ngực xuống nệm), không đẩy dây rốn vào',
      'Nước ối xanh, nâu, có mùi hôi, lẫn máu đỏ, hoặc mẹ sốt',
    ],
    source: 'Bộ Y tế · BV Phụ sản TW',
  },
  {
    id: 'prf_bleed',
    title: 'Ra máu âm đạo đỏ tươi',
    shortTitle: 'Ra máu tươi',
    urgency: 'call_115',
    summary: 'Ra máu đỏ tươi nhiều (hoặc kèm đau bụng dữ dội, choáng váng) ở bất kỳ tuần thai nào.',
    steps: [
      'Nằm yên nghiêng sang trái, gọi 115 hoặc người thân đưa tới cấp cứu sản khoa ngay.',
      'Giữ lại băng vệ sinh để bác sĩ ước lượng chính xác lượng máu.',
    ],
    stepCards: [
      {
        step: 1,
        title: 'Gọi 115 hoặc đi cấp cứu sản ngay',
        detail: 'Nằm yên, không đi lại nhiều. Nhờ người thân gọi và ở cạnh mẹ.',
        ...SOS_PREG_IMG.bleedRest,
      },
      {
        step: 2,
        title: 'Nằm nghiêng trái, giữ ấm',
        detail: 'Choáng, vã mồ hôi, lạnh tay chân: báo ngay cho tổng đài 115.',
        ...SOS_PREG_IMG.leftSide,
      },
      {
        step: 3,
        title: 'Giữ lại băng vệ sinh đã dùng',
        detail: 'Ghi giờ bắt đầu ra máu. Mang băng và sổ khám để bác sĩ ước lượng máu mất.',
        ...SOS_PREG_IMG.bleedRest,
      },
    ],
    doNotDo: [
      'KHÔNG thụt rửa, không đặt thuốc hay nhét bông, băng vào trong âm đạo',
      'KHÔNG tự uống thuốc cầm máu, thuốc giữ thai hay thuốc nam khi chưa khám',
      'KHÔNG chờ xem máu có tự cầm không, kể cả khi đã hết đau',
    ],
    goNowWhen: [
      'Ra máu ít, màu hồng hoặc nâu ở bất kỳ tuần nào: vẫn đi khám trong hôm nay',
      'Ướt đẫm 1 băng trong 1 giờ, choáng váng, ngất hoặc bụng cứng đau liên tục: gọi 115',
    ],
    source: 'Bộ Y tế · WHO',
  },
  {
    id: 'prf_preeclampsia',
    title: 'Dấu hiệu Tiền sản giật',
    shortTitle: 'Tiền sản giật',
    urgency: 'call_115',
    summary: 'Đau đầu dữ dội không giảm, hoa mắt/nhìn mờ, đau vùng trên rốn bên phải, phù mặt/tay đột ngột hoặc huyết áp ≥ 140/90.',
    steps: [
      'Đo lại huyết áp (nếu có máy ở nhà) và nằm nghỉ nghiêng trái.',
      'Đi cấp cứu sản khoa ngay lập tức — nếu có co giật hoặc khó thở gọi 115 ngay.',
    ],
    stepCards: [
      {
        step: 1,
        title: 'Ngồi nghỉ 5 phút, đo lại huyết áp',
        detail: 'Từ 140/90, hoặc đau đầu, mờ mắt không giảm: đi cấp cứu sản ngay.',
        ...SOS_PREG_IMG.preeclampsia,
      },
      {
        step: 2,
        title: 'Nằm nghiêng trái chờ người đưa đi',
        detail: 'Luôn có người ở cạnh. Co giật, khó thở, lú lẫn hoặc từ 160/110: gọi 115.',
        ...SOS_PREG_IMG.leftSide,
      },
      {
        step: 3,
        title: 'Mang theo sổ khám và số đo huyết áp',
        detail: 'Ghi các lần đo và giờ bắt đầu triệu chứng để báo bác sĩ.',
        ...SOS_PREG_IMG.preeclampsia,
      },
    ],
    doNotDo: [
      'KHÔNG tự uống thuốc giảm đau rồi chờ qua đêm',
      'KHÔNG chờ tới sáng hoặc chờ hết phù mới đi khám',
      'KHÔNG nhét thìa, khăn vào miệng nếu mẹ co giật: đặt nằm nghiêng trái, gọi 115',
    ],
    goNowWhen: [
      'Huyết áp từ 160/110, co giật, khó thở hoặc lú lẫn: gọi 115',
      'Dấu hiệu tương tự trong 6 tuần sau sinh cũng phải đi cấp cứu ngay',
    ],
    source: 'ACOG · BV Từ Dũ',
  },
  {
    id: 'prf_kick',
    title: 'Thai đạp ít hẳn / Ngừng đạp (Tuần 28+)',
    shortTitle: 'Thai đạp ít',
    urgency: 'go_hospital',
    summary:
      'Thai ngừng đạp hoặc máy yếu, ít hẳn so với mọi ngày: đi viện ngay. Bộ đếm 10 cử động bên dưới chỉ để theo dõi hằng ngày khi bé vẫn máy bình thường.',
    steps: [
      'Thấy thai ngừng đạp hoặc máy yếu, ít hẳn so với mọi ngày → đi bệnh viện sản / gọi cấp cứu ngay, không nằm chờ.',
      'Khi bé vẫn máy bình thường: mỗi ngày chọn lúc bé hay máy, nằm nghiêng trái, đếm đủ 10 cử động.',
      'Quá 2 giờ vẫn chưa đủ 10 cử động → đi viện đo tim thai ngay.',
    ],
    stepCards: [
      {
        step: 1,
        title: 'Thai ngừng đạp hoặc máy ít hẳn: đi viện ngay',
        detail:
          'Đi bệnh viện sản hoặc gọi cấp cứu ngay khi thấy thai ngừng đạp, máy yếu hoặc ít hẳn so với mọi ngày. Không tự nằm chờ 2 tiếng, không chờ tới sáng.',
        ...SOS_PREG_IMG.laborBag,
      },
      {
        step: 2,
        title: 'Bé vẫn máy bình thường: đếm 10 cử động mỗi ngày',
        detail:
          'Nằm nghiêng trái lúc bé hay máy. Đạp, trườn, xoay đều tính; nấc cụt không tính. Quá 2 giờ chưa đủ 10 lần: đi đo tim thai ngay.',
        ...SOS_PREG_IMG.leftSide,
      },
    ],
    doNotDo: [
      'KHÔNG chờ đến sáng hôm sau nếu bé im ắng bất thường',
      'KHÔNG dùng máy nghe tim thai tại nhà để tự trấn an',
      'KHÔNG ăn đồ ngọt, uống nước đá rồi ngồi chờ "đánh thức" bé',
    ],
    goNowWhen: [
      'Không thấy bé cử động: đi viện ngay, không ngồi đếm thêm',
      'Bé máy yếu hoặc ít hẳn so với mọi ngày dù đã đủ 10 lần',
    ],
    hasKickCounter: true,
    source: 'ACOG · BV Từ Dũ',
  },
  {
    id: 'prf_labor',
    title: 'Sắp chuyển dạ (Đếm cơn gò 5-1-1)',
    shortTitle: 'Chuyển dạ 5-1-1',
    urgency: 'go_hospital',
    summary: 'Phân biệt cơn gò giả và chuyển dạ thật (người đi cùng/chồng cầm máy bấm hộ mẹ khi bụng cứng từng cơn).',
    steps: [
      'Bấm "Bắt đầu gò" khi bụng mẹ bắt đầu cứng/đau, bấm "Hết gò" khi bụng mềm lại.',
      'Quy tắc 5-1-1: các cơn cách nhau ≤ 5 phút, mỗi cơn kéo dài ≥ 45–60 giây, liên tục khoảng 1 giờ → Xách giỏ đi viện sinh!',
    ],
    stepCards: [
      {
        step: 1,
        title: 'Bấm giờ từng cơn gò',
        detail: 'Bụng cứng: bấm "Bắt đầu gò". Bụng mềm lại: bấm "Hết gò". Người đi cùng bấm hộ.',
        ...SOS_PREG_IMG.laborBag,
      },
      {
        step: 2,
        title: 'Đủ 5-1-1: xách giỏ đi sinh',
        detail: 'Cơn cách nhau ≤ 5 phút, mỗi cơn ~1 phút, đều suốt 1 giờ. Nhờ người chở đi viện.',
        ...SOS_PREG_IMG.laborBag,
      },
    ],
    doNotDo: [
      'KHÔNG tự lái xe máy/ô tô khi cơn gò đã đều và đau mạnh',
      'KHÔNG rặn ở nhà: buồn rặn dữ dội hoặc thấy đầu bé thì gọi 115',
      'KHÔNG tự uống thuốc giảm đau, thuốc nam hay thuốc giục sinh',
    ],
    goNowWhen: [
      'Cơn gò đều TRƯỚC tuần 37: đi viện ngay, không chờ đủ 5-1-1',
      'Vỡ ối, ra máu hoặc bé máy ít: đi ngay dù cơn gò chưa đều',
      'Sinh con lần 2 trở lên, từng mổ lấy thai hoặc nhà xa viện: đi sớm hơn mốc 5-1-1',
      'Buồn rặn dữ dội hoặc thấy đầu bé: gọi 115, nằm nghiêng trái chờ',
    ],
    hasContractionTimer: true,
    source: 'ACOG · BV Phụ sản TW',
  },
];
