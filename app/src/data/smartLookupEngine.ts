// Tra cứu thông minh tiếng Việt (Instant + Offline Fallback)
// + Kịch bản hỏi thăm cảm xúc bố mẹ mới + Thẻ luyện tập tình huống khẩn cấp.
// Nguyên tắc an toàn: cờ đỏ chặn trước; KHÔNG đưa liều thuốc; tuân thủ NĐ 100/2014/NĐ-CP
// (không quảng cáo/khuyến nghị sữa công thức cho trẻ dưới 24 tháng, bình bú, núm vú giả).

export type LookupStage = 'PREGNANCY' | 'POSTPARTUM';
export type FoodLevel = 'safe' | 'caution' | 'avoid';

export interface FoodSearchResult {
  found: boolean;
  isNd100Notice?: boolean;
  level: FoodLevel;
  title: string;
  summary: string;
  preparationTip: string;
  image: string;
  source: string;
}

export type SymptomLevel = 'emergency' | 'see_doctor' | 'home_care' | 'info';

export interface SymptomSearchResult {
  found: boolean;
  isRedFlag?: boolean;
  isDoseBlocked?: boolean;
  isNd100Notice?: boolean;
  level: SymptomLevel;
  title: string;
  summary: string;
  homeCare: string[];
  seeDoctorWhen: string[];
  image: string;
  source: string;
}

// Ảnh có thật trong public/images/app/baloom.
const IMG = {
  pregMom: '/images/app/baloom/baloom-pregnant-mom.png',
  foodPlate: '/images/app/baloom/food-preg-plate.png',
  foodSafety: '/images/app/baloom/food-preg-safety.png',
  pregRedflagDrill: '/images/app/baloom/preg-redflag-drill.png',
  parentCalmPause: '/images/app/baloom/parent-calm-pause.png',
  foodCut: '/images/app/baloom/step-food-cut-guide.png',
  thermometer: '/images/app/baloom/item-thermometer.png',
  babyCheck: '/images/app/baloom/baloom-baby-check.png',
  sleepingBaby: '/images/app/baloom/baloom-sleeping-baby.png',
  heroFamily: '/images/app/baloom/baloom-hero-family.png',
  diaper: '/images/app/baloom/item-diaper-nb.png',
  crib: '/images/app/baloom/item-crib-safe.png',
  fever: '/images/app/baloom/sym-fever.png',
  rash: '/images/app/baloom/sym-rash.png',
  spitup: '/images/app/baloom/sym-spitup.png',
  wheeze: '/images/app/baloom/sym-wheeze.png',
  burn: '/images/app/baloom/emg-burn-cool.png',
  heimlich: '/images/app/baloom/emg-heimlich-toddler.png',
  chokeProne: '/images/app/baloom/step-choking-1-prone.png',
  chokeBack: '/images/app/baloom/step-choking-2-backblow.png',
  seizure: '/images/app/baloom/step-seizure-recovery.png',
  warning: '/images/icon_warning.png',
} as const;

const SRC_FOOD = 'Tổng hợp từ WHO, ACOG, FDA/EPA (cá & thủy ngân), Bộ Y tế Việt Nam';
const SRC_SYMPTOM = 'Tổng hợp từ WHO IMCI, AAP (HealthyChildren.org), Bộ Y tế Việt Nam';

// ───────────────────────── Chuẩn hóa tiếng Việt ─────────────────────────

export function normalizeVn(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s/.,-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function containsAny(nq: string, keys: readonly string[]): boolean {
  return keys.some((k) => {
    const nk = normalizeVn(k);
    return nk.length > 0 && (` ${nq} `.includes(` ${nk} `) || (nk.length >= 4 && nq.includes(nk)));
  });
}

/** Điểm khớp: độ dài từ khóa dài nhất khớp (ưu tiên khớp cụm cụ thể hơn). */
function matchScore(nq: string, keys: readonly string[]): number {
  let best = 0;
  for (const k of keys) {
    const nk = normalizeVn(k);
    if (!nk) continue;
    const wordHit = ` ${nq} `.includes(` ${nk} `);
    const subHit = nk.length >= 4 && nq.includes(nk);
    const reverseHit = nq.length >= 4 && nk.startsWith(nq);
    if (wordHit || subHit) best = Math.max(best, nk.length + 10);
    else if (reverseHit) best = Math.max(best, nq.length);
  }
  return best;
}

// ───────────────────────── NĐ 100 & chặn liều ─────────────────────────

const ND100_KEYS = [
  'sữa công thức',
  'sua cong thuc',
  'sữa bột cho bé',
  'sữa bột trẻ em',
  'sữa ngoài',
  'sữa thay thế',
  'bình sữa',
  'binh sua',
  'bình bú',
  'ti giả',
  'ti gia',
  'núm vú giả',
  'núm ti',
  'ty giả',
  'formula',
] as const;

function nd100Hit(nq: string): boolean {
  return containsAny(nq, ND100_KEYS);
}

const ND100_SUMMARY =
  'Theo Nghị định 100/2014/NĐ-CP, ứng dụng không giới thiệu hay khuyến nghị sữa thay thế sữa mẹ cho trẻ dưới 24 tháng, bình bú và núm vú giả. Sữa mẹ là tốt nhất cho sự phát triển của trẻ. Nếu cần tư vấn nuôi dưỡng, hãy hỏi trực tiếp bác sĩ hoặc nhân viên y tế.';

const DOSE_REGEX = /(\d+([.,]\d+)?\s*(mg|ml|mcg|ug|g|iu|ui|vien|goi|giot)\b)|\blieu\b|\bbao nhieu (ml|mg|vien|goi|giot)\b|\bmay vien\b|\bmay giot\b/;

function doseHit(nq: string): boolean {
  return DOSE_REGEX.test(nq);
}

// ───────────────────────── Tra thực phẩm thai kỳ ─────────────────────────

type FoodPatch = Partial<Pick<FoodSearchResult, 'level' | 'summary' | 'preparationTip' | 'title'>>;

interface FoodEntry {
  keys: string[];
  title: string;
  level: FoodLevel;
  summary: string;
  tip: string;
  image?: string;
  raw?: FoodPatch;
  cooked?: FoodPatch;
  byWeek?: (week: number) => FoodPatch | null;
}

const RAW_WORDS = ['sống', 'tái', 'gỏi', 'lòng đào', 'chưa chín', 'sashimi', 'tươi sống', 'nhúng tái', 'ép sống', 'xay sống'];
const COOKED_WORDS = ['chín', 'luộc', 'hấp', 'nấu', 'nướng chín', 'kho', 'chiên', 'xào', 'canh', 'đóng hộp', 'tiệt trùng', 'thanh trùng'];

const FOODS: FoodEntry[] = [
  {
    keys: ['cá hồi', 'ca hoi', 'salmon'],
    title: 'Cá hồi',
    level: 'safe',
    summary: 'Giàu DHA, omega-3 và đạm, ít thủy ngân. Nên ăn 2–3 bữa cá ít thủy ngân mỗi tuần.',
    tip: 'Nấu chín hoàn toàn (thịt chuyển màu hồng nhạt đục, tách thớ dễ).',
    raw: { level: 'avoid', summary: 'Cá hồi sống/sashimi có nguy cơ nhiễm Listeria và ký sinh trùng.', preparationTip: 'Chỉ ăn cá hồi đã nấu chín kỹ.' },
  },
  {
    keys: ['cá ngừ đại dương', 'cá ngừ', 'ca ngu', 'tuna', 'cá ngừ mắt to'],
    title: 'Cá ngừ',
    level: 'caution',
    summary: 'Cá ngừ đại dương cỡ lớn (đặc biệt cá ngừ mắt to) chứa nhiều thủy ngân. Cá ngừ đóng hộp loại "light" ít thủy ngân hơn.',
    tip: 'Hạn chế khoảng 1 bữa nhỏ/tuần, ưu tiên cá nhỏ; luôn nấu chín.',
    raw: { level: 'avoid', summary: 'Cá ngừ sống (sashimi, gỏi) vừa nhiều thủy ngân vừa có nguy cơ Listeria, ký sinh trùng.', preparationTip: 'Không ăn sống khi mang thai.' },
  },
  {
    keys: ['cá thu', 'ca thu', 'mackerel'],
    title: 'Cá thu',
    level: 'caution',
    summary: 'Cá thu vua (king mackerel) cỡ lớn có thủy ngân cao — nên tránh. Các loại cá thu nhỏ có thể ăn hạn chế.',
    tip: 'Chọn cá cỡ nhỏ, tối đa khoảng 1 bữa/tuần, nấu chín kỹ.',
  },
  {
    keys: ['cá kiếm', 'cá mập', 'cá kình', 'cá lát', 'swordfish', 'shark'],
    title: 'Cá kiếm, cá mập, cá cỡ lớn ăn thịt',
    level: 'avoid',
    summary: 'Hàm lượng thủy ngân rất cao, có thể ảnh hưởng hệ thần kinh thai nhi.',
    tip: 'Thay bằng cá nhỏ ít thủy ngân: cá hồi, cá cơm, cá rô phi, cá basa, cá trích.',
  },
  {
    keys: ['cá cơm', 'cá rô', 'cá basa', 'cá diêu hồng', 'cá rô phi', 'cá trích', 'cá chép', 'cá lóc', 'cá quả', 'cá nục'],
    title: 'Cá nhỏ, cá nước ngọt',
    level: 'safe',
    summary: 'Ít thủy ngân, giàu đạm, canxi và omega-3. Nên ăn 2–3 bữa cá/tuần.',
    tip: 'Nấu chín kỹ, cẩn thận xương.',
  },
  {
    keys: ['rau ngót', 'rau ngot'],
    title: 'Rau ngót',
    level: 'caution',
    summary: 'Rau ngót nấu chín ăn lượng vừa phải là được. Uống nước rau ngót sống/xay sống lượng lớn đã có ghi nhận gây tổn thương phổi, và dân gian khuyên tránh nhiều trong 3 tháng đầu.',
    tip: 'Nấu canh chín, ăn lượng vừa phải; không ép/xay sống uống.',
    raw: { level: 'avoid', summary: 'Nước rau ngót sống/xay sống không an toàn khi mang thai.', preparationTip: 'Chỉ ăn rau ngót đã nấu chín, lượng vừa phải.' },
    cooked: { level: 'safe', summary: 'Canh rau ngót nấu chín, lượng vừa phải (1 bát/bữa) là an toàn, giàu vitamin và chất xơ.' },
    byWeek: (w) => (w > 0 && w <= 13 ? { preparationTip: 'Trong 3 tháng đầu, ăn ít và không ăn hằng ngày cho yên tâm; nấu chín kỹ.' } : null),
  },
  {
    keys: ['đu đủ xanh', 'du du xanh', 'gỏi đu đủ', 'nộm đu đủ'],
    title: 'Đu đủ xanh',
    level: 'avoid',
    summary: 'Đu đủ xanh/ương chứa nhiều nhựa (latex, papain) có thể kích thích co bóp tử cung.',
    tip: 'Tránh gỏi đu đủ, đu đủ xanh hầm. Có thể chọn đu đủ chín vàng.',
  },
  {
    keys: ['đu đủ chín', 'du du chin', 'đu đủ'],
    title: 'Đu đủ chín',
    level: 'safe',
    summary: 'Đu đủ chín vàng giàu vitamin A, C, chất xơ, giúp giảm táo bón.',
    tip: 'Chọn quả chín đều, không còn nhựa; ăn lượng vừa phải.',
  },
  {
    keys: ['dứa', 'thơm', 'khóm', 'dua', 'pineapple'],
    title: 'Dứa (thơm, khóm)',
    level: 'caution',
    summary: 'Ăn lượng vừa phải là an toàn. Lượng bromelain trong vài miếng dứa rất nhỏ, nhưng ăn nhiều có thể gây ợ nóng, rát miệng.',
    tip: 'Ăn vài miếng sau bữa, không ăn lúc đói; tránh nước ép dứa lượng lớn.',
  },
  {
    keys: ['nước dừa', 'nuoc dua', 'dừa tươi', 'cùi dừa'],
    title: 'Nước dừa',
    level: 'safe',
    summary: 'Bổ sung nước và điện giải, ăn uống vừa phải là an toàn.',
    tip: 'Tối đa khoảng 1 quả/ngày, uống tươi trong ngày, hạn chế đá.',
    byWeek: (w) => {
      if (w > 0 && w <= 13)
        return {
          level: 'caution',
          summary: '3 tháng đầu: có thể uống nhưng nên ít (vài lần/tuần), nhất là khi hay buồn nôn, đi ngoài lỏng hoặc huyết áp thấp.',
          preparationTip: 'Uống nước dừa tươi, không ướp lạnh nhiều; nửa quả mỗi lần.',
        };
      if (w >= 24)
        return { preparationTip: 'Tam cá nguyệt 2–3: tối đa ~1 quả/ngày. Nếu có tiểu đường thai kỳ, hỏi bác sĩ vì nước dừa có đường.' };
      return null;
    },
  },
  {
    keys: ['nhãn', 'vải', 'nhan', 'vai thieu', 'vải thiều', 'chôm chôm'],
    title: 'Nhãn, vải, chôm chôm',
    level: 'caution',
    summary: 'Nhiều đường, ăn nhiều dễ nóng trong, tăng đường huyết.',
    tip: 'Ăn vài quả (khoảng 5–7 quả) mỗi lần, không ăn hằng ngày nếu có tiểu đường thai kỳ.',
  },
  {
    keys: ['mướp đắng', 'khổ qua', 'muop dang', 'kho qua'],
    title: 'Mướp đắng (khổ qua)',
    level: 'caution',
    summary: 'Ăn lượng nhỏ trong bữa nấu chín thường được. Tránh nước ép, trà, viên chiết xuất mướp đắng vì có thể kích thích tử cung, hạ đường huyết.',
    tip: 'Nấu chín, ăn ít; không dùng dạng ép/trà/viên.',
  },
  {
    keys: ['măng tươi', 'măng', 'mang tuoi', 'măng chua', 'măng khô'],
    title: 'Măng',
    level: 'caution',
    summary: 'Măng tươi có chất sinh cyanua nếu sơ chế không kỹ; măng chua, măng ngâm có thể không đảm bảo vệ sinh.',
    tip: 'Tốt nhất hạn chế. Nếu ăn: luộc kỹ nhiều lần, đổ bỏ nước, ăn ít.',
  },
  {
    keys: ['rau răm', 'rau ram'],
    title: 'Rau răm',
    level: 'caution',
    summary: 'Ăn vài lá kèm món là được; ăn nhiều có thể gây co bóp tử cung theo kinh nghiệm dân gian.',
    tip: 'Chỉ dùng vài lá làm gia vị, không ăn nhiều hoặc ép nước.',
  },
  {
    keys: ['ngải cứu', 'ngai cuu', 'trứng ngải cứu'],
    title: 'Ngải cứu',
    level: 'caution',
    summary: 'Ngải cứu có hoạt chất có thể kích thích tử cung khi dùng nhiều. Không tự dùng ngải cứu để "an thai".',
    tip: 'Nếu ăn, chỉ lượng nhỏ, không thường xuyên; hỏi bác sĩ khi có dọa sảy.',
  },
  {
    keys: ['cà phê', 'cafe', 'ca phe', 'coffee', 'bạc xỉu', 'nâu đá'],
    title: 'Cà phê',
    level: 'caution',
    summary: 'Nên giữ tổng caffeine dưới 200 mg/ngày (khoảng 1 ly cà phê pha vừa). Nhiều caffeine liên quan nguy cơ sảy thai, thai nhẹ cân.',
    tip: 'Tối đa 1 ly nhỏ/ngày, tính cả trà, nước tăng lực, socola.',
  },
  {
    keys: ['trà sữa', 'tra sua', 'trân châu', 'milk tea'],
    title: 'Trà sữa',
    level: 'caution',
    summary: 'Nhiều đường, có caffeine từ trà; trân châu khó tiêu, nguồn gốc nguyên liệu khó kiểm soát.',
    tip: 'Thỉnh thoảng 1 ly nhỏ, ít đường, ít đá; không uống khi có tiểu đường thai kỳ.',
  },
  {
    keys: ['trà xanh', 'trà đặc', 'chè xanh', 'tra xanh', 'trà đá'],
    title: 'Trà xanh / trà đặc',
    level: 'caution',
    summary: 'Có caffeine và có thể giảm hấp thu sắt, folate nếu uống nhiều.',
    tip: 'Uống loãng, ít; cách xa giờ uống sắt.',
  },
  {
    keys: ['nước mía', 'nuoc mia'],
    title: 'Nước mía',
    level: 'caution',
    summary: 'Nhiều đường; nước mía vỉa hè, đá có thể mất vệ sinh.',
    tip: 'Uống ít, chọn nơi sạch, không đá; tránh nếu có tiểu đường thai kỳ.',
  },
  {
    keys: ['bia', 'rượu', 'ruou', 'bia rượu', 'cồn', 'beer', 'wine', 'rượu nếp', 'cơm rượu'],
    title: 'Bia, rượu và đồ có cồn',
    level: 'avoid',
    summary: 'Không có mức cồn nào an toàn khi mang thai. Cồn gây hội chứng rượu bào thai, dị tật, chậm phát triển.',
    tip: 'Tránh hoàn toàn, kể cả bia không độ có cồn nhẹ và cơm rượu.',
  },
  {
    keys: ['sushi', 'sashimi', 'gỏi cá', 'goi ca', 'cá sống'],
    title: 'Sushi, sashimi, gỏi cá',
    level: 'avoid',
    summary: 'Cá/hải sản sống có nguy cơ Listeria, sán, ký sinh trùng.',
    tip: 'Chọn sushi chay hoặc sushi với nhân đã nấu chín (lươn nướng, tôm chín, trứng chín).',
    cooked: { level: 'caution', summary: 'Sushi nhân đã nấu chín có thể ăn nếu cơm và nhân được bảo quản lạnh đúng cách, ăn ngay.' },
  },
  {
    keys: ['hàu sống', 'hàu', 'hau song', 'sò', 'hến', 'nghêu', 'ngao', 'hải sản sống', 'tôm sống', 'tôm', 'cua', 'ghẹ', 'mực', 'hải sản'],
    title: 'Hải sản có vỏ (hàu, sò, tôm, cua, mực)',
    level: 'safe',
    summary: 'Hải sản nấu chín kỹ giàu kẽm, đạm, i-ốt — ăn được.',
    tip: 'Nấu sôi kỹ đến khi vỏ mở, thịt đục; bỏ con chết, không mở vỏ.',
    raw: { level: 'avoid', summary: 'Hàu sống, hải sản tái/sống có nguy cơ Vibrio, norovirus, Listeria.', preparationTip: 'Chỉ ăn hải sản đã nấu chín kỹ.' },
  },
  {
    keys: ['trứng lòng đào', 'trứng sống', 'trứng tái', 'long dao', 'trung song', 'sốt mayonnaise tự làm', 'tiramisu'],
    title: 'Trứng lòng đào / trứng sống',
    level: 'avoid',
    summary: 'Trứng chưa chín kỹ có nguy cơ nhiễm Salmonella.',
    tip: 'Ăn trứng chín cả lòng trắng và lòng đỏ; tránh món có trứng sống (mayonnaise tự làm, tiramisu).',
  },
  {
    keys: ['trứng gà', 'trứng vịt', 'trứng luộc', 'trứng', 'trung'],
    title: 'Trứng gà, trứng vịt',
    level: 'safe',
    summary: 'Nguồn đạm, choline tốt cho não thai nhi.',
    tip: 'Luộc/chiên chín kỹ đến khi lòng đỏ đông đặc.',
    raw: { level: 'avoid', summary: 'Trứng sống/lòng đào có nguy cơ Salmonella.', preparationTip: 'Nấu chín cả lòng đỏ.' },
  },
  {
    keys: ['trứng vịt lộn', 'hột vịt lộn', 'trung vit lon'],
    title: 'Trứng vịt lộn',
    level: 'caution',
    summary: 'Giàu đạm nhưng nhiều cholesterol; dễ khó tiêu.',
    tip: 'Tối đa 1 quả/lần, 1–2 lần/tuần, luộc chín kỹ; hạn chế rau răm ăn kèm.',
  },
  {
    keys: ['gan', 'gan lợn', 'gan gà', 'gan bò', 'pate gan', 'gan động vật'],
    title: 'Gan động vật',
    level: 'caution',
    summary: 'Rất nhiều vitamin A dạng retinol — thừa có thể gây dị tật thai, nhất là 3 tháng đầu.',
    tip: 'Hạn chế: lượng nhỏ, không quá 1 lần/tuần; nấu chín kỹ. Không dùng thêm viên vitamin A nếu không có đơn.',
    byWeek: (w) => (w > 0 && w <= 13 ? { level: 'avoid', summary: '3 tháng đầu nên tránh gan động vật vì vitamin A liều cao có thể gây dị tật thai.' } : null),
  },
  {
    keys: ['ốc', 'ốc luộc', 'oc luoc', 'ốc bươu', 'ốc hương', 'ốc len'],
    title: 'Ốc',
    level: 'caution',
    summary: 'Ốc luộc kỹ có thể ăn ít. Ốc chưa chín có nguy cơ sán (giun lươn não), vi khuẩn.',
    tip: 'Luộc sôi kỹ ít nhất 10 phút, ăn tại nhà, tránh hàng quán vỉa hè.',
    raw: { level: 'avoid', summary: 'Ốc tái/chưa chín có thể gây nhiễm sán nguy hiểm.', preparationTip: 'Chỉ ăn ốc luộc chín kỹ.' },
  },
  {
    keys: ['phô mai', 'pho mai', 'cheese', 'phô mát', 'brie', 'camembert', 'phô mai xanh'],
    title: 'Phô mai',
    level: 'caution',
    summary: 'Phô mai cứng hoặc đã tiệt trùng/thanh trùng (cheddar, mozzarella, con bò cười) ăn được. Phô mai mềm chưa tiệt trùng (brie, camembert, phô mai xanh) có nguy cơ Listeria.',
    tip: 'Đọc nhãn "pasteurized/thanh trùng"; phô mai mềm chỉ ăn khi nấu nóng bốc hơi.',
    cooked: { level: 'safe', summary: 'Phô mai đã nấu nóng hoặc loại tiệt trùng là an toàn.' },
  },
  {
    keys: ['sữa tươi chưa tiệt trùng', 'sữa tươi nguyên chất', 'sữa bò tươi', 'sữa dê tươi', 'raw milk'],
    title: 'Sữa tươi chưa tiệt trùng',
    level: 'avoid',
    summary: 'Sữa vắt trực tiếp chưa tiệt trùng có nguy cơ Listeria, Brucella.',
    tip: 'Chọn sữa tiệt trùng/thanh trùng có nhãn mác; hoặc đun sôi trước khi uống.',
  },
  {
    keys: ['sữa tươi', 'sữa tiệt trùng', 'sữa chua', 'yaourt', 'sua chua', 'sữa bầu', 'sữa hạt'],
    title: 'Sữa tiệt trùng, sữa chua',
    level: 'safe',
    summary: 'Nguồn canxi, đạm tốt cho mẹ bầu. Sữa bầu không bắt buộc nếu ăn uống đa dạng.',
    tip: 'Chọn loại ít đường, tiệt trùng; sữa chua ăn trong hạn dùng, bảo quản lạnh.',
  },
  {
    keys: ['tổ yến', 'yến sào', 'to yen', 'nước yến'],
    title: 'Tổ yến',
    level: 'caution',
    summary: 'Chưa có bằng chứng khoa học tổ yến giúp thai khỏe hơn; giá cao, dễ mua phải hàng giả, có thể gây dị ứng.',
    tip: 'Không bắt buộc. Nếu dùng, chọn nguồn rõ ràng, nấu chín, lượng ít; ưu tiên bữa ăn đa dạng.',
  },
  {
    keys: ['dưa muối', 'cà muối', 'dua muoi', 'ca muoi', 'đồ muối chua', 'kim chi'],
    title: 'Dưa muối, cà muối',
    level: 'caution',
    summary: 'Nhiều muối (tăng nguy cơ phù, tăng huyết áp); dưa chưa chua kỹ có thể chứa nitrit.',
    tip: 'Ăn ít, chỉ ăn dưa đã chua vàng; tránh nếu phù, huyết áp cao.',
  },
  {
    keys: ['mì gói', 'mì tôm', 'mi goi', 'mi tom', 'mì ăn liền', 'đồ ăn nhanh'],
    title: 'Mì gói, đồ ăn nhanh',
    level: 'caution',
    summary: 'Nhiều muối, chất béo, ít vi chất. Không độc nhưng không nên thay bữa chính.',
    tip: 'Thỉnh thoảng; bỏ bớt gói gia vị, thêm rau, trứng chín, thịt.',
  },
  {
    keys: ['sầu riêng', 'sau rieng', 'durian', 'mít'],
    title: 'Sầu riêng, mít',
    level: 'caution',
    summary: 'Nhiều đường và năng lượng, dễ tăng cân, đầy bụng, tăng đường huyết.',
    tip: 'Ăn 1–2 múi nhỏ mỗi lần, không ăn liên tục; tránh nếu tiểu đường thai kỳ.',
  },
  {
    keys: ['thuốc cảm', 'thuốc giảm đau', 'thuốc hạ sốt', 'paracetamol', 'ibuprofen', 'aspirin', 'thuốc', 'kháng sinh', 'thuốc nam', 'thuốc bắc'],
    title: 'Thuốc cảm, giảm đau, thuốc tự mua',
    level: 'caution',
    summary: 'Không tự dùng thuốc khi mang thai. Một số thuốc giảm đau chống viêm (ibuprofen, aspirin…) có thể gây hại cho thai, đặc biệt từ tuần 20. Thuốc nam/thuốc bắc không rõ thành phần cũng không an toàn.',
    tip: 'Hỏi bác sĩ sản hoặc dược sĩ trước khi dùng bất kỳ thuốc nào; mang theo sổ khám thai khi mua thuốc.',
    image: IMG.warning,
  },
  {
    keys: ['thịt bò tái', 'bò tái', 'phở tái', 'thịt tái', 'nem chua', 'nem chạo', 'thịt sống', 'bò nhúng'],
    title: 'Thịt tái, nem chua, nem chạo',
    level: 'avoid',
    summary: 'Thịt chưa chín và nem lên men sống có nguy cơ Toxoplasma, Listeria, sán.',
    tip: 'Ăn phở/thịt chín kỹ, không còn màu hồng; tránh nem chua sống.',
  },
  {
    keys: ['tiết canh', 'tiet canh', 'lòng lợn', 'dồi'],
    title: 'Tiết canh, lòng chưa sạch',
    level: 'avoid',
    summary: 'Tiết canh có nguy cơ liên cầu lợn, giun sán — rất nguy hiểm. Lòng, dồi khó đảm bảo vệ sinh.',
    tip: 'Tránh hoàn toàn tiết canh; lòng chỉ ăn khi nấu chín kỹ, nguồn sạch, lượng ít.',
  },
  {
    keys: ['xúc xích', 'pate', 'pa tê', 'thịt nguội', 'giăm bông', 'chả lụa', 'lạp xưởng', 'bánh mì pate'],
    title: 'Xúc xích, pate, thịt nguội',
    level: 'caution',
    summary: 'Đồ nguội chế biến sẵn có nguy cơ Listeria và nhiều muối.',
    tip: 'Chỉ ăn khi đã hâm nóng bốc hơi; pate nên chọn loại đóng hộp tiệt trùng.',
    cooked: { level: 'safe', summary: 'Đã hâm nóng bốc hơi thì nguy cơ Listeria giảm rõ, ăn lượng vừa phải.' },
  },
  {
    keys: ['rau sống', 'giá sống', 'rau mầm', 'salad', 'rau thơm', 'gia song', 'giá đỗ'],
    title: 'Rau sống, giá sống, rau mầm',
    level: 'caution',
    summary: 'Rau sống có thể dính đất, trứng giun, Toxoplasma; giá và rau mầm sống dễ nhiễm khuẩn.',
    tip: 'Rửa kỹ dưới vòi nước chảy, ngâm sạch; giá đỗ, rau mầm nên trụng chín.',
    cooked: { level: 'safe', summary: 'Rau đã nấu chín là an toàn, nên ăn đa dạng mỗi ngày.' },
  },
  {
    keys: ['thịt bò', 'thịt lợn', 'thịt heo', 'thịt gà', 'thịt', 'bò kho', 'thịt nạc'],
    title: 'Thịt nạc nấu chín',
    level: 'safe',
    summary: 'Giàu sắt, đạm, kẽm — giúp phòng thiếu máu thai kỳ.',
    tip: 'Nấu chín kỹ, không còn nước hồng; rửa tay, thớt riêng cho thịt sống.',
    raw: { level: 'avoid', summary: 'Thịt tái/sống có nguy cơ Toxoplasma và sán.', preparationTip: 'Chỉ ăn thịt đã nấu chín kỹ.' },
  },
  {
    keys: ['đậu phụ', 'đậu hũ', 'sữa đậu nành', 'dau phu', 'đậu nành', 'các loại đậu'],
    title: 'Đậu phụ, sữa đậu nành',
    level: 'safe',
    summary: 'Nguồn đạm thực vật, canxi tốt. Ăn lượng vừa phải hằng ngày được.',
    tip: 'Sữa đậu nành đun sôi kỹ; chọn đậu phụ nguồn sạch.',
  },
  {
    keys: ['chuối', 'cam', 'bưởi', 'táo', 'lê', 'thanh long', 'ổi', 'kiwi', 'trái cây', 'hoa quả'],
    title: 'Trái cây tươi (chuối, cam, bưởi, táo...)',
    level: 'safe',
    summary: 'Giàu vitamin C, kali, chất xơ — giúp hấp thu sắt và giảm táo bón.',
    tip: 'Rửa sạch, gọt vỏ; 2–3 phần trái cây/ngày; nước ép không thay được quả nguyên.',
  },
  {
    keys: ['khoai lang', 'yến mạch', 'gạo lứt', 'ngũ cốc', 'bánh mì nguyên cám', 'ngô', 'bắp'],
    title: 'Khoai lang, ngũ cốc nguyên hạt',
    level: 'safe',
    summary: 'Tinh bột chậm, nhiều chất xơ — giữ đường huyết ổn định, giảm táo bón.',
    tip: 'Thay một phần cơm trắng bằng khoai, gạo lứt, yến mạch.',
  },
  {
    keys: ['quả bơ', 'trái bơ', 'sinh tố bơ', 'bơ sáp'],
    title: 'Quả bơ',
    level: 'safe',
    summary: 'Giàu folate, chất béo tốt, kali.',
    tip: 'Nửa quả mỗi lần; sinh tố bơ nên ít đường, sữa đặc.',
  },
  {
    keys: ['óc chó', 'hạnh nhân', 'hạt điều', 'hạt chia', 'lạc', 'đậu phộng', 'các loại hạt', 'hạt'],
    title: 'Các loại hạt',
    level: 'safe',
    summary: 'Chất béo tốt, vitamin E, khoáng chất. Không cần kiêng lạc/hạt nếu mẹ không dị ứng.',
    tip: 'Một nắm nhỏ mỗi ngày; chọn hạt không tẩm muối, không mốc.',
  },
  {
    keys: ['nước tăng lực', 'redbull', 'bò húc', 'sting', 'nước ngọt có ga', 'coca', 'pepsi', 'nước ngọt'],
    title: 'Nước tăng lực, nước ngọt có ga',
    level: 'caution',
    summary: 'Nước tăng lực nhiều caffeine, taurine — nên tránh. Nước ngọt có ga nhiều đường, ít dinh dưỡng.',
    tip: 'Thay bằng nước lọc, nước trái cây tự ép ít đường.',
  },
  {
    keys: ['rau má', 'rau ma', 'nước rau má'],
    title: 'Rau má',
    level: 'caution',
    summary: 'Ăn ít trong bữa được; uống nước rau má xay nhiều, thường xuyên chưa rõ an toàn trong thai kỳ.',
    tip: 'Rửa sạch, lượng nhỏ; không uống thay nước hằng ngày.',
  },
  {
    keys: ['ớt', 'đồ cay', 'cay', 'tiêu', 'mù tạt'],
    title: 'Đồ ăn cay',
    level: 'safe',
    summary: 'Không gây hại cho thai nhưng dễ gây ợ nóng, trĩ, táo bón ở mẹ.',
    tip: 'Ăn cay nhẹ, tránh ăn sát giờ ngủ.',
  },
  {
    keys: ['mật ong', 'mat ong', 'honey'],
    title: 'Mật ong (cho mẹ bầu)',
    level: 'safe',
    summary: 'Mẹ bầu dùng mật ong lượng vừa phải được. Lưu ý: KHÔNG cho trẻ dưới 1 tuổi ăn mật ong (nguy cơ ngộ độc botulinum).',
    tip: 'Chọn mật ong rõ nguồn gốc; hạn chế nếu tiểu đường thai kỳ.',
  },
  {
    keys: ['cá khô', 'mắm', 'mắm tôm', 'mắm tép', 'nước mắm', 'đồ khô'],
    title: 'Mắm, cá khô',
    level: 'caution',
    summary: 'Nhiều muối; mắm tôm sống, mắm chưa nấu có nguy cơ vi khuẩn.',
    tip: 'Dùng ít, mắm tôm nên đun chín; hạn chế khi phù, huyết áp cao.',
  },
];

function hasRawPrep(nq: string): boolean {
  return containsAny(nq, RAW_WORDS);
}

function hasCookedPrep(nq: string): boolean {
  // "chín" trong "đu đủ chín" là độ chín của quả, vẫn coi như "cooked" để không lật sang cảnh báo sống.
  return containsAny(nq, COOKED_WORDS);
}

export function smartSearchPregnancyFood(query: string, pregnancyWeek: number): FoodSearchResult {
  const nq = normalizeVn(query);

  if (!nq) {
    return {
      found: false,
      level: 'caution',
      title: 'Nhập tên món ăn để tra',
      summary: 'Ví dụ: "cá hồi", "rau ngót sống", "nước dừa", "trứng lòng đào", "cà phê".',
      preparationTip: 'Có thể gõ không dấu.',
      image: IMG.foodPlate,
      source: SRC_FOOD,
    };
  }

  if (nd100Hit(nq)) {
    return {
      found: true,
      isNd100Notice: true,
      level: 'caution',
      title: 'Thông tin theo Nghị định 100/2014/NĐ-CP',
      summary: ND100_SUMMARY,
      preparationTip: 'Sau sinh, cho bé bú mẹ sớm trong giờ đầu và bú mẹ hoàn toàn 6 tháng đầu. Cần hỗ trợ: hỏi nhân viên y tế.',
      image: IMG.pregMom,
      source: 'Nghị định 100/2014/NĐ-CP; WHO/UNICEF',
    };
  }

  let best: FoodEntry | null = null;
  let bestScore = 0;
  for (const f of FOODS) {
    const s = matchScore(nq, f.keys);
    if (s > bestScore) {
      best = f;
      bestScore = s;
    }
  }

  if (!best) {
    const rawGeneric = hasRawPrep(nq);
    return {
      found: false,
      level: 'caution',
      title: 'Chưa có trong kho tra cứu ngoại tuyến',
      summary: rawGeneric
        ? 'Món sống/tái/gỏi nói chung nên tránh khi mang thai vì nguy cơ Listeria, Salmonella, ký sinh trùng.'
        : 'Nguyên tắc chung: ăn chín uống sôi, đa dạng thực phẩm, hạn chế đồ ngọt, muối, đồ chế biến sẵn. Hỏi bác sĩ khi không chắc chắn.',
      preparationTip: 'Nấu chín kỹ, rửa tay và dụng cụ sạch, bảo quản lạnh đúng cách.',
      image: IMG.foodSafety,
      source: SRC_FOOD,
    };
  }

  let level: FoodLevel = best.level;
  let title = best.title;
  let summary = best.summary;
  let preparationTip = best.tip;

  const apply = (p: FoodPatch | null | undefined): void => {
    if (!p) return;
    if (p.level) level = p.level;
    if (p.title) title = p.title;
    if (p.summary) summary = p.summary;
    if (p.preparationTip) preparationTip = p.preparationTip;
  };

  const raw = hasRawPrep(nq);
  const cooked = hasCookedPrep(nq);
  apply(best.byWeek ? best.byWeek(pregnancyWeek) : null);
  if (raw && best.raw) {
    apply(best.raw);
    title = `${best.title} (sống/tái)`;
  } else if (cooked && !raw && best.cooked) {
    apply(best.cooked);
    title = `${best.title} (nấu chín)`;
  }

  const image = best.image ?? (level === 'avoid' ? IMG.foodSafety : IMG.foodPlate);
  return { found: true, level, title, summary, preparationTip, image, source: SRC_FOOD };
}

// ───────────────────────── Tra triệu chứng ─────────────────────────

interface RedFlagRule {
  keys: string[];
  title: string;
  summary: string;
  image: string;
  /** Chỉ áp dụng khi tuổi bé (tuần) < giá trị này. */
  maxAgeWeeks?: number;
}

const RED_FLAGS: RedFlagRule[] = [
  {
    keys: ['sốt', 'sot', 'nóng sốt', 'sốt cao', '38 độ', '38.5', '39 độ', '40 độ', 'thân nhiệt cao'],
    title: 'CẤP CỨU: Sốt ở bé dưới 3 tháng tuổi',
    summary: 'Bé dưới 3 tháng tuổi có nhiệt độ ≥ 38°C cần được bác sĩ khám NGAY (kể cả khi bé trông vẫn khỏe). Không tự cho thuốc hạ sốt trước khi khám.',
    image: IMG.fever,
    maxAgeWeeks: 13,
  },
  {
    keys: ['tím tái', 'tim tai', 'môi tím', 'ngừng thở', 'khó thở', 'thở rút lõm', 'rút lõm lồng ngực', 'thở rít', 'ngạt', 'không thở'],
    title: 'CẤP CỨU: Bé khó thở / tím tái',
    summary: 'Gọi 115 ngay. Đặt bé nằm ngửa trên mặt phẳng cứng, kiểm tra đường thở. Nếu bé hóc/sặc: làm vỗ lưng – ấn ngực theo hướng dẫn sơ cứu.',
    image: IMG.chokeBack,
  },
  {
    keys: ['co giật', 'co giat', 'giật tay chân', 'trợn mắt', 'động kinh'],
    title: 'CẤP CỨU: Co giật',
    summary: 'Đặt bé nằm nghiêng an toàn, không cho gì vào miệng, không giữ chặt tay chân, ghi lại thời gian. Gọi 115 nếu co giật > 5 phút, lần đầu, hoặc bé khó thở.',
    image: IMG.seizure,
  },
  {
    keys: ['li bì', 'li bi', 'lơ mơ', 'khó đánh thức', 'không tỉnh', 'bất tỉnh', 'mềm nhũn', 'lừ đừ'],
    title: 'CẤP CỨU: Bé li bì, khó đánh thức',
    summary: 'Đây là dấu hiệu nguy hiểm toàn thân. Đưa bé đến cơ sở y tế gần nhất hoặc gọi 115 ngay.',
    image: IMG.babyCheck,
  },
  {
    keys: ['bỏ bú', 'bo bu', 'không bú được', 'không bú', 'bú kém hẳn'],
    title: 'Cờ đỏ: Bé bỏ bú / không bú được',
    summary: 'Theo WHO, trẻ nhỏ bỏ bú là dấu hiệu nguy hiểm — cần đưa đi khám ngay hôm nay.',
    image: IMG.babyCheck,
  },
  {
    keys: ['nôn ra mật', 'nôn xanh', 'nôn dịch xanh', 'nôn mọi thứ', 'nôn ra máu', 'nôn tất cả'],
    title: 'Cờ đỏ: Nôn dịch xanh / nôn ra máu / nôn tất cả',
    summary: 'Có thể là tắc ruột hoặc bệnh nặng. Đưa bé đi cấp cứu ngay.',
    image: IMG.spitup,
  },
  {
    keys: ['thóp phồng', 'thop phong', 'cứng cổ', 'cổ cứng'],
    title: 'Cờ đỏ: Thóp phồng / cứng cổ',
    summary: 'Có thể là dấu hiệu viêm màng não. Đưa bé đi cấp cứu ngay.',
    image: IMG.babyCheck,
  },
  {
    keys: ['ban xuất huyết', 'chấm xuất huyết', 'ban không mất khi ấn', 'nốt đỏ tím'],
    title: 'Cờ đỏ: Ban xuất huyết',
    summary: 'Ban đỏ tím không mất khi ấn cốc thủy tinh kèm sốt là cấp cứu. Đi viện ngay.',
    image: IMG.rash,
  },
  {
    keys: ['vàng da lòng bàn tay', 'vàng da lòng bàn chân', 'vàng da 24 giờ đầu', 'vàng da ngày đầu', 'vàng da đậm'],
    title: 'Cờ đỏ: Vàng da nặng',
    summary: 'Vàng da xuất hiện trong 24 giờ đầu hoặc lan tới lòng bàn tay, bàn chân cần khám ngay để tránh tổn thương não.',
    image: IMG.babyCheck,
  },
  {
    keys: ['mẹ ra máu nhiều', 'băng huyết', 'bang huyet', 'sản dịch đỏ tươi nhiều', 'thấm ướt băng vệ sinh', 'cục máu đông to', 'ướt đẫm băng'],
    title: 'CẤP CỨU (Mẹ): Băng huyết sau sinh',
    summary: 'Thấm ướt 1 băng vệ sinh/giờ, ra cục máu đông to, chóng mặt, tim đập nhanh → gọi 115 / đến viện ngay. Nằm xuống, kê cao chân.',
    image: IMG.heroFamily,
  },
  {
    keys: ['đau đầu nhìn mờ', 'nhìn mờ', 'hoa mắt', 'đau đầu dữ dội', 'đau thượng vị', 'phù mặt', 'tiền sản giật'],
    title: 'CẤP CỨU (Mẹ): Dấu hiệu tiền sản giật / sản giật',
    summary: 'Đau đầu dữ dội, nhìn mờ, đau vùng trên rốn, phù mặt — có thể xảy ra cả sau sinh tới 6 tuần. Đo huyết áp và đến viện ngay.',
    image: IMG.heroFamily,
  },
  {
    keys: ['mẹ đau ngực', 'mẹ khó thở', 'đau bắp chân sưng', 'sưng một bên chân'],
    title: 'CẤP CỨU (Mẹ): Đau ngực / khó thở / sưng đau một bên chân',
    summary: 'Có thể là cục máu đông (thuyên tắc). Gọi 115 ngay.',
    image: IMG.heroFamily,
  },
  {
    keys: ['muốn làm hại con', 'muốn tự tử', 'không muốn sống', 'làm hại bản thân', 'tự làm đau'],
    title: 'Hỗ trợ khẩn cấp: Bố mẹ cần được giúp ngay',
    summary: 'Bạn không đơn độc và đây không phải lỗi của bạn. Hãy nói ngay với người thân bên cạnh và đặt con ở nơi an toàn. Gọi 115 hoặc đến cơ sở y tế gần nhất ngay bây giờ.',
    image: IMG.heroFamily,
  },
];

interface SymptomEntry {
  keys: string[];
  title: string;
  level: SymptomLevel;
  summary: string;
  homeCare: string[];
  seeDoctorWhen: string[];
  image: string;
  /** Điều chỉnh theo tuổi bé (tuần). */
  byAge?: (ageWeeks: number) => Partial<Pick<SymptomSearchResult, 'level' | 'summary' | 'title'>> | null;
}

const SYMPTOMS: SymptomEntry[] = [
  {
    keys: ['trớ', 'trớ sữa', 'ọc sữa', 'oc sua', 'tro sua', 'ói sữa', 'nhả sữa'],
    title: 'Trớ sữa',
    level: 'home_care',
    summary: 'Rất thường gặp ở bé dưới 6 tháng do cơ thắt dạ dày chưa hoàn thiện. Bé vẫn tăng cân, vui vẻ là bình thường.',
    homeCare: ['Cho bú từng cữ vừa phải, vỗ ợ hơi giữa và sau cữ', 'Bế thẳng 15–20 phút sau bú', 'Ngủ vẫn nằm ngửa, không kê gối'],
    seeDoctorWhen: ['Trớ nhiều kèm chậm tăng cân', 'Nôn vọt mạnh, nôn xanh, có máu', 'Bé quấy khóc ưỡn người mỗi lần bú'],
    image: IMG.spitup,
  },
  {
    keys: ['nôn vọt', 'non vot', 'phun sữa', 'nôn vọt thành tia'],
    title: 'Nôn vọt',
    level: 'see_doctor',
    summary: 'Nôn vọt mạnh thành tia sau mỗi cữ (thường 2–8 tuần tuổi) có thể là hẹp môn vị — cần khám.',
    homeCare: ['Ghi lại số lần, lượng nôn', 'Theo dõi số tã ướt'],
    seeDoctorWhen: ['Khám trong ngày nếu nôn vọt lặp lại', 'Cấp cứu nếu ít tã ướt, li bì, nôn xanh'],
    image: IMG.spitup,
  },
  {
    keys: ['nôn', 'non', 'ói', 'oi mua'],
    title: 'Nôn',
    level: 'see_doctor',
    summary: 'Nôn khác với trớ: lượng nhiều, có lực. Nguy cơ chính là mất nước.',
    homeCare: ['Cho bú mẹ từng ít một, nhiều lần', 'Theo dõi tã ướt (ít nhất 6 tã/ngày ở trẻ nhỏ)'],
    seeDoctorWhen: ['Nôn nhiều lần trong ngày', 'Nôn xanh, có máu', 'Ít tã ướt, môi khô, khóc không có nước mắt'],
    image: IMG.spitup,
  },
  {
    keys: ['sốt', 'sot', 'nóng sốt', 'sốt cao', 'nhiệt độ cao', 'thân nhiệt cao', 'người nóng'],
    title: 'Sốt',
    level: 'see_doctor',
    summary: 'Sốt khi nhiệt độ hậu môn/nách ≥ 38°C. Sốt là phản ứng chống nhiễm trùng; quan trọng là tình trạng chung của bé.',
    homeCare: ['Đo lại nhiệt độ bằng nhiệt kế điện tử', 'Mặc thoáng, cho bú nhiều hơn', 'Dùng thuốc hạ sốt chỉ theo hướng dẫn bác sĩ/dược sĩ theo cân nặng'],
    seeDoctorWhen: ['Bé dưới 3 tháng sốt ≥ 38°C: đi khám ngay', 'Sốt > 2 ngày, sốt ≥ 39°C', 'Kèm co giật, li bì, phát ban, khó thở'],
    image: IMG.fever,
    byAge: (w) =>
      w < 13
        ? {
            level: 'emergency',
            title: 'Sốt ở bé dưới 3 tháng',
            summary: 'Bé dưới 3 tháng tuổi có nhiệt độ ≥ 38°C cần được bác sĩ khám NGAY (kể cả khi bé trông vẫn khỏe). Không tự cho thuốc hạ sốt.',
          }
        : null,
  },
  {
    keys: ['khò khè', 'kho khe', 'thở khò khè', 'thở rít nhẹ', 'nghẹt mũi', 'khụt khịt', 'ho', 'sổ mũi', 'chảy mũi'],
    title: 'Khò khè, nghẹt mũi, ho',
    level: 'home_care',
    summary: 'Bé sơ sinh thở bằng mũi nên nghẹt mũi nhẹ gây khụt khịt, khò khè là thường gặp.',
    homeCare: ['Nhỏ nước muối sinh lý 0,9% rồi hút mũi nhẹ nhàng', 'Cho bú nhiều lần, cữ ngắn', 'Giữ phòng thoáng, không khói thuốc'],
    seeDoctorWhen: ['Thở nhanh, rút lõm ngực, cánh mũi phập phồng', 'Kèm sốt ở bé dưới 3 tháng', 'Bú kém, tím môi'],
    image: IMG.wheeze,
  },
  {
    keys: ['rôm sảy', 'rom say', 'rôm', 'sảy', 'mụn nước nhỏ'],
    title: 'Rôm sảy',
    level: 'home_care',
    summary: 'Nốt nhỏ đỏ/trong ở cổ, lưng, nách do bé nóng, ra mồ hôi.',
    homeCare: ['Mặc thoáng, phòng mát 26–28°C', 'Tắm nước ấm, lau khô', 'Không bôi phấn rôm dạng bột'],
    seeDoctorWhen: ['Nốt mưng mủ, lan nhanh', 'Kèm sốt'],
    image: IMG.rash,
  },
  {
    keys: ['chàm sữa', 'cham sua', 'chàm', 'viêm da cơ địa', 'da khô bong', 'má đỏ sần'],
    title: 'Chàm sữa (viêm da cơ địa)',
    level: 'home_care',
    summary: 'Da đỏ, khô, sần, ngứa ở má, trán, nếp gấp. Không lây, thường đỡ dần theo tuổi.',
    homeCare: ['Tắm nước ấm ngắn, sữa tắm dịu nhẹ', 'Bôi kem dưỡng ẩm ngay sau tắm, nhiều lần/ngày', 'Cắt móng tay bé, mặc đồ cotton'],
    seeDoctorWhen: ['Chảy dịch, đóng vảy vàng, có mủ', 'Bé ngứa mất ngủ', 'Cần thuốc bôi: theo đơn bác sĩ'],
    image: IMG.rash,
  },
  {
    keys: ['vàng da', 'vang da', 'da vàng', 'mắt vàng', 'vàng mắt'],
    title: 'Vàng da sơ sinh',
    level: 'see_doctor',
    summary: 'Vàng da sinh lý thường xuất hiện ngày 2–3 và hết trong 1–2 tuần. Cần theo dõi mức độ lan.',
    homeCare: ['Cho bú mẹ thường xuyên 8–12 cữ/ngày', 'Quan sát da dưới ánh sáng tự nhiên', 'Không phơi nắng trực tiếp để "chữa" vàng da'],
    seeDoctorWhen: ['Vàng da trong 24 giờ đầu', 'Vàng lan xuống bụng, chân, lòng bàn tay/chân', 'Kéo dài > 2 tuần, phân bạc màu, nước tiểu sẫm'],
    image: IMG.babyCheck,
  },
  {
    keys: ['tưa lưỡi', 'tua luoi', 'nấm miệng', 'mảng trắng lưỡi', 'lưỡi trắng'],
    title: 'Tưa lưỡi (nấm miệng)',
    level: 'see_doctor',
    summary: 'Mảng trắng bám ở lưỡi, má trong, lau không sạch, có thể làm bé bú đau.',
    homeCare: ['Vệ sinh vú mẹ sạch sau mỗi cữ', 'Không tự cạo mạnh lưỡi bé', 'Không bôi mật ong cho bé dưới 1 tuổi'],
    seeDoctorWhen: ['Cần thuốc trị nấm: theo đơn bác sĩ', 'Bé bỏ bú, đau miệng', 'Mẹ đau rát núm vú'],
    image: IMG.babyCheck,
  },
  {
    keys: ['táo bón', 'tao bon', 'phân cứng', 'không đi ngoài', 'rặn đỏ mặt', 'không đi ị'],
    title: 'Táo bón',
    level: 'home_care',
    summary: 'Bé bú mẹ có thể vài ngày mới đi ngoài một lần mà phân vẫn mềm — đó không phải táo bón. Táo bón là phân cứng, khô, bé đau khi đi.',
    homeCare: ['Massage bụng theo chiều kim đồng hồ', 'Đạp xe chân cho bé', 'Bé ăn dặm: thêm rau, trái cây nghiền, nước'],
    seeDoctorWhen: ['Phân có máu', 'Bụng chướng, nôn', 'Bé dưới 1 tháng không đi ngoài > 2 ngày kèm bú kém'],
    image: IMG.diaper,
  },
  {
    keys: ['tiêu chảy', 'tieu chay', 'đi ngoài nhiều', 'phân lỏng', 'đi lỏng', 'ỉa chảy'],
    title: 'Tiêu chảy',
    level: 'see_doctor',
    summary: 'Phân lỏng nhiều hơn bình thường ≥ 3 lần/ngày. Nguy cơ chính là mất nước.',
    homeCare: ['Tiếp tục cho bú mẹ nhiều hơn', 'Dùng ORS và kẽm theo hướng dẫn của nhân viên y tế', 'Rửa tay kỹ sau thay tã'],
    seeDoctorWhen: ['Phân có máu', 'Mắt trũng, khóc không nước mắt, ít tã ướt', 'Bé dưới 6 tháng, hoặc kéo dài > 2 ngày'],
    image: IMG.diaper,
  },
  {
    keys: ['phân nhầy', 'phân bọt', 'phan nhay', 'phân có bọt', 'phân xanh bọt', 'phân sống', 'phân có hạt'],
    title: 'Phân nhầy, có bọt',
    level: 'home_care',
    summary: 'Phân có bọt, xanh đôi khi do bé bú nhiều sữa đầu cữ (loãng). Phân có nhầy ít mà bé vẫn khỏe thường không đáng lo.',
    homeCare: ['Cho bé bú hết một bên rồi mới đổi bên', 'Theo dõi cân nặng và tã ướt'],
    seeDoctorWhen: ['Nhầy nhiều kèm máu', 'Kèm sốt, bỏ bú, chậm tăng cân'],
    image: IMG.diaper,
  },
  {
    keys: ['hăm tã', 'ham ta', 'hăm', 'đỏ mông', 'hăm đỏ'],
    title: 'Hăm tã',
    level: 'home_care',
    summary: 'Da vùng tã đỏ, rát do ẩm và cọ xát.',
    homeCare: ['Thay tã thường xuyên, rửa nước ấm, thấm khô', 'Để mông thoáng vài phút', 'Bôi lớp kem chống hăm chứa kẽm oxit'],
    seeDoctorWhen: ['Mụn mủ, loét, chảy dịch', 'Hăm đỏ rực có chấm vệ tinh (nghi nấm)', 'Không đỡ sau 3 ngày'],
    image: IMG.diaper,
  },
  {
    keys: ['rốn ướt', 'rốn có mùi', 'ron uot', 'rốn chảy dịch', 'rốn đỏ', 'rốn rỉ máu', 'chân rốn', 'rốn'],
    title: 'Rốn ướt / có mùi',
    level: 'see_doctor',
    summary: 'Rốn thường rụng trong 1–2 tuần. Giữ rốn khô sạch; rốn ướt nhẹ khi sắp rụng có thể gặp.',
    homeCare: ['Giữ rốn khô thoáng, gấp mép tã dưới rốn', 'Lau quanh chân rốn bằng nước sạch rồi thấm khô', 'Không đắp lá, bôi bột, băng kín rốn'],
    seeDoctorWhen: ['Rốn có mủ, mùi hôi', 'Da quanh rốn đỏ lan rộng', 'Kèm sốt hoặc bú kém (đi khám ngay)'],
    image: IMG.babyCheck,
  },
  {
    keys: ['nấc cụt', 'nac cut', 'nấc', 'hay nấc'],
    title: 'Nấc cụt',
    level: 'info',
    summary: 'Rất thường gặp ở bé sơ sinh, vô hại, tự hết.',
    homeCare: ['Vỗ ợ hơi, bế thẳng', 'Cho bú vài ngụm nếu bé muốn', 'Không giật mình, không ấn thóp'],
    seeDoctorWhen: ['Nấc kèm nôn nhiều, khó chịu kéo dài'],
    image: IMG.sleepingBaby,
  },
  {
    keys: ['vặn mình', 'van minh', 'vặn mình khi ngủ', 'gồng người', 'đỏ mặt rặn', 'ưỡn người'],
    title: 'Vặn mình',
    level: 'info',
    summary: 'Bé sơ sinh hay vặn mình, rặn đỏ mặt khi ngủ hoặc khi đi ngoài — đa phần là bình thường do hệ thần kinh, tiêu hóa đang trưởng thành.',
    homeCare: ['Quấn chăn nhẹ (dừng khi bé biết lẫy)', 'Ợ hơi kỹ sau bú', 'Phòng ngủ yên, không quá nóng'],
    seeDoctorWhen: ['Kèm chậm tăng cân, bú kém', 'Ưỡn người khóc thét mỗi lần bú', 'Vặn mình kèm co giật, trợn mắt (cấp cứu)'],
    image: IMG.sleepingBaby,
  },
  {
    keys: ['khóc dạ đề', 'khóc nhiều', 'khóc không nín', 'colic', 'quấy đêm', 'khóc đêm'],
    title: 'Khóc nhiều (cơn khóc sơ sinh)',
    level: 'home_care',
    summary: 'Cơn khóc kéo dài thường đạt đỉnh 6–8 tuần và giảm dần sau 3–4 tháng. Bé vẫn bú tốt, tăng cân thì thường không bệnh.',
    homeCare: ['Kiểm tra đói, tã, nóng/lạnh', 'Quấn, bế nghiêng, tiếng ồn trắng, đung đưa nhẹ', 'Bố mẹ đổi ca nghỉ ngơi — KHÔNG BAO GIỜ rung lắc bé'],
    seeDoctorWhen: ['Khóc thét bất thường, kèm sốt, nôn', 'Bú kém, li bì'],
    image: IMG.sleepingBaby,
  },
  {
    keys: ['sữa non ít', 'ít sữa', 'mất sữa', 'tắc tia sữa', 'cương sữa', 'viêm vú', 'đau núm vú', 'nứt cổ gà'],
    title: 'Mẹ: Ít sữa / tắc tia / đau núm vú',
    level: 'home_care',
    summary: 'Cho bú sớm, thường xuyên và ngậm bắt vú đúng là cách tốt nhất để có đủ sữa và giảm đau.',
    homeCare: ['Cho bú 8–12 lần/ngày, cả đêm', 'Kiểm tra khớp ngậm: miệng mở rộng, ngậm cả quầng vú', 'Chườm ấm trước bú, chườm mát sau bú khi cương'],
    seeDoctorWhen: ['Vú sưng nóng đỏ kèm sốt', 'Núm vú nứt chảy máu kéo dài', 'Bé ít tã ướt, không tăng cân'],
    image: IMG.heroFamily,
  },
  {
    keys: ['sản dịch', 'san dich', 'sản dịch đỏ tươi', 'sản dịch có mùi', 'sản dịch hôi'],
    title: 'Mẹ: Sản dịch',
    level: 'see_doctor',
    summary: 'Sản dịch đỏ vài ngày đầu, sau chuyển hồng rồi vàng trắng trong 4–6 tuần. Sản dịch đỏ tươi nhiều trở lại hoặc có mùi hôi là bất thường.',
    homeCare: ['Thay băng vệ sinh 4–6 giờ/lần', 'Vệ sinh vùng kín bằng nước sạch'],
    seeDoctorWhen: ['Đỏ tươi nhiều, cục máu to (cấp cứu)', 'Sản dịch hôi, kèm sốt, đau bụng dưới', 'Chóng mặt, mệt lả'],
    image: IMG.heroFamily,
  },
  {
    keys: ['mẹ sốt', 'sốt sau sinh', 'me sot', 'sốt hậu sản'],
    title: 'Mẹ: Sốt sau sinh',
    level: 'see_doctor',
    summary: 'Mẹ sốt ≥ 38°C sau sinh có thể do viêm vú, nhiễm trùng vết mổ/tử cung, nhiễm trùng tiểu.',
    homeCare: ['Vẫn có thể tiếp tục cho con bú trong đa số trường hợp', 'Uống đủ nước, nghỉ ngơi'],
    seeDoctorWhen: ['Đi khám trong ngày để tìm nguyên nhân', 'Cấp cứu nếu kèm rét run, sản dịch hôi, đau bụng nhiều'],
    image: IMG.thermometer,
  },
  {
    keys: ['buồn bã', 'trầm cảm', 'hay khóc', 'mất ngủ', 'lo âu', 'trầm cảm sau sinh', 'baby blues', 'chán nản', 'kiệt sức'],
    title: 'Mẹ/Bố: Buồn bã, lo âu sau sinh',
    level: 'see_doctor',
    summary: 'Buồn, hay khóc trong 2 tuần đầu (baby blues) khá phổ biến. Nếu kéo dài > 2 tuần, mất hứng thú, lo âu nhiều — đó có thể là trầm cảm sau sinh, có thể điều trị được.',
    homeCare: ['Nói chuyện với người thân, nhờ chia ca chăm bé', 'Ngủ khi bé ngủ, ăn uống đủ', 'Đi dạo ngắn ngoài trời'],
    seeDoctorWhen: ['Buồn kéo dài > 2 tuần', 'Không chăm sóc được bản thân/con', 'Có ý nghĩ làm hại bản thân hoặc con: tìm giúp đỡ ngay'],
    image: IMG.heroFamily,
  },
  {
    keys: ['vết mổ', 'vet mo', 'vết khâu', 'tầng sinh môn', 'đau vết mổ', 'vết mổ chảy dịch'],
    title: 'Mẹ: Vết mổ / vết khâu tầng sinh môn',
    level: 'home_care',
    summary: 'Đau âm ỉ giảm dần trong 1–2 tuần là bình thường.',
    homeCare: ['Giữ khô sạch, thay băng theo hướng dẫn', 'Tránh mang vác nặng', 'Đi lại nhẹ nhàng sớm'],
    seeDoctorWhen: ['Sưng đỏ, chảy dịch mủ, hở vết mổ', 'Đau tăng dần, kèm sốt'],
    image: IMG.heroFamily,
  },
];

const STOOL_FLAGS: Record<string, Pick<SymptomSearchResult, 'level' | 'title' | 'summary'>> = {
  pale: {
    level: 'emergency',
    title: 'Phân trắng bạc / màu đất sét',
    summary: 'Có thể là dấu hiệu bệnh gan mật (teo/tắc mật) — cần khám ngay để được can thiệp sớm. Chụp ảnh tã mang theo.',
  },
  white: {
    level: 'emergency',
    title: 'Phân trắng bạc / màu đất sét',
    summary: 'Có thể là dấu hiệu bệnh gan mật (teo/tắc mật) — cần khám ngay để được can thiệp sớm. Chụp ảnh tã mang theo.',
  },
  red: {
    level: 'see_doctor',
    title: 'Phân đỏ / lẫn máu',
    summary: 'Có thể do dị ứng đạm, nứt hậu môn hoặc nhiễm khuẩn ruột. Giữ ảnh tã và cho bé đi khám sớm.',
  },
  tarry: {
    level: 'see_doctor',
    title: 'Phân đen sệt sau tuần đầu',
    summary: 'Nếu bé đã quá 1 tuần tuổi và không uống sắt, phân đen sệt cần khám để loại trừ xuất huyết tiêu hóa.',
  },
  black: {
    level: 'see_doctor',
    title: 'Phân đen sệt sau tuần đầu',
    summary: 'Nếu bé đã quá 1 tuần tuổi và không uống sắt, phân đen sệt cần khám để loại trừ xuất huyết tiêu hóa.',
  },
};

export function smartSearchSymptom(query: string, ageWeeks: number, stoolColorId?: string): SymptomSearchResult {
  const nq = normalizeVn(query);
  const w = Math.max(0, ageWeeks || 0);

  // 1) Cờ đỏ chặn trước
  for (const rf of RED_FLAGS) {
    if (rf.maxAgeWeeks !== undefined && w >= rf.maxAgeWeeks) continue;
    if (nq && containsAny(nq, rf.keys)) {
      return {
        found: true,
        isRedFlag: true,
        level: 'emergency',
        title: rf.title,
        summary: rf.summary,
        homeCare: [],
        seeDoctorWhen: ['Gọi 115 hoặc đến cơ sở y tế gần nhất NGAY'],
        image: rf.image,
        source: SRC_SYMPTOM,
      };
    }
  }

  // Phân màu cảnh báo (bảng màu phân) — xét sau cờ đỏ toàn thân
  if (stoolColorId && STOOL_FLAGS[stoolColorId]) {
    const sf = STOOL_FLAGS[stoolColorId];
    if (!((stoolColorId === 'tarry' || stoolColorId === 'black') && w < 1)) {
      return {
        found: true,
        isRedFlag: sf.level === 'emergency',
        level: sf.level,
        title: sf.title,
        summary: sf.summary,
        homeCare: ['Chụp ảnh tã dưới ánh sáng tự nhiên, mang theo khi đi khám'],
        seeDoctorWhen: [sf.level === 'emergency' ? 'Đi khám ngay hôm nay' : 'Khám trong 24 giờ, sớm hơn nếu bé mệt, bỏ bú'],
        image: IMG.diaper,
        source: SRC_SYMPTOM,
      };
    }
  }

  // 2) Chặn liều thuốc
  if (nq && doseHit(nq)) {
    return {
      found: true,
      isDoseBlocked: true,
      level: 'info',
      title: 'Ứng dụng không đưa ra liều thuốc',
      summary: 'Liều thuốc cho trẻ phụ thuộc cân nặng, tuổi và bệnh cụ thể. Vui lòng hỏi bác sĩ hoặc dược sĩ, và đọc kỹ hướng dẫn trên đơn thuốc.',
      homeCare: ['Mang theo cân nặng gần nhất của bé khi hỏi bác sĩ/dược sĩ', 'Dùng dụng cụ đo đi kèm thuốc, không dùng thìa ăn'],
      seeDoctorWhen: ['Uống nhầm/quá liều: gọi 115 hoặc đến viện ngay, mang theo vỏ thuốc'],
      image: IMG.warning,
      source: 'Bộ Y tế Việt Nam; AAP',
    };
  }

  // 3) NĐ 100
  if (nq && nd100Hit(nq)) {
    return {
      found: true,
      isNd100Notice: true,
      level: 'info',
      title: 'Thông tin theo Nghị định 100/2014/NĐ-CP',
      summary: ND100_SUMMARY,
      homeCare: ['Cho bú mẹ theo nhu cầu, 8–12 lần/ngày với bé nhỏ', 'Gặp khó khăn khi cho bú: hỏi nhân viên y tế hoặc chuyên gia tư vấn sữa mẹ'],
      seeDoctorWhen: ['Bé ít tã ướt, chậm tăng cân'],
      image: IMG.heroFamily,
      source: 'Nghị định 100/2014/NĐ-CP; WHO/UNICEF',
    };
  }

  if (!nq) {
    return {
      found: false,
      level: 'info',
      title: 'Nhập triệu chứng để tra',
      summary: 'Ví dụ: "trớ sữa", "sốt", "hăm tã", "rốn ướt", "sản dịch đỏ tươi". Có thể gõ không dấu.',
      homeCare: [],
      seeDoctorWhen: [],
      image: IMG.babyCheck,
      source: SRC_SYMPTOM,
    };
  }

  // 4) Tra triệu chứng thường gặp
  let best: SymptomEntry | null = null;
  let bestScore = 0;
  for (const s of SYMPTOMS) {
    const sc = matchScore(nq, s.keys);
    if (sc > bestScore) {
      best = s;
      bestScore = sc;
    }
  }

  if (!best) {
    return {
      found: false,
      level: 'info',
      title: 'Chưa có trong kho tra cứu ngoại tuyến',
      summary: 'Hãy theo dõi: bé có bú được, tỉnh táo, thở bình thường, đủ tã ướt không. Nếu có bất kỳ dấu hiệu nguy hiểm nào, đưa bé đi khám.',
      homeCare: ['Ghi lại triệu chứng, thời điểm, nhiệt độ', 'Chụp ảnh/quay video triệu chứng cho bác sĩ xem'],
      seeDoctorWhen: ['Bỏ bú, li bì, co giật, khó thở, tím tái — gọi 115', 'Bé dưới 3 tháng có sốt ≥ 38°C'],
      image: IMG.babyCheck,
      source: SRC_SYMPTOM,
    };
  }

  const ageAdj = best.byAge ? best.byAge(w) : null;
  const level = ageAdj?.level ?? best.level;
  return {
    found: true,
    isRedFlag: level === 'emergency',
    level,
    title: ageAdj?.title ?? best.title,
    summary: ageAdj?.summary ?? best.summary,
    homeCare: best.homeCare,
    seeDoctorWhen: best.seeDoctorWhen,
    image: best.image,
    source: SRC_SYMPTOM,
  };
}

// ───────────────────────── Hỏi thăm cảm xúc bố mẹ ─────────────────────────

export type EmotionLevelId = 'ok' | 'tired' | 'overwhelmed';

export interface EmotionAction {
  id: 'call_relative' | 'breathe' | 'continue_soothe' | 'support_line';
  label: string;
}

export interface EmotionOption {
  id: EmotionLevelId;
  label: string;
  emoji: string;
  headline: string;
  message: string;
  steps: string[];
  safetyNote?: string;
  actions: EmotionAction[];
}

export interface ParentEmotionCheckin {
  question: string;
  visualImage: string;
  options: EmotionOption[];
  supportLine: string;
}

export const PARENT_EMOTION_CHECKIN: ParentEmotionCheckin = {
  question: 'Bố mẹ đang thấy thế nào lúc này?',
  visualImage: IMG.parentCalmPause,
  options: [
    {
      id: 'ok',
      label: 'Vẫn ổn, mình dỗ tiếp',
      emoji: '🙂',
      headline: 'Bạn đang làm rất tốt',
      message:
        'Bé cảm nhận được sự bình tĩnh và vòng tay của bạn. Thử thêm một cách: quấn nhẹ, bế nghiêng, "suỵt" khẽ bên tai và đung đưa chậm nhé.',
      steps: [],
      actions: [{ id: 'continue_soothe', label: 'Xem lại cách dỗ' }],
    },
    {
      id: 'tired',
      label: 'Hơi mệt rồi',
      emoji: '😮‍💨',
      headline: 'Mệt là điều rất bình thường',
      message:
        'Bạn đã thử rất kiên nhẫn rồi. Có lúc bé vẫn khóc dù bố mẹ làm đúng hết — nhờ người thân đổi ca 10 phút nhé.',
      steps: ['Uống vài ngụm nước, hít thở chậm', 'Nhờ người thân bế bé thay 10 phút', 'Quay lại khi bạn thấy nhẹ nhõm hơn'],
      actions: [
        { id: 'call_relative', label: 'Gọi người thân' },
        { id: 'breathe', label: 'Thở cùng app 1 phút' },
      ],
    },
    {
      id: 'overwhelmed',
      label: 'Đang căng thẳng / Sắp quá sức',
      emoji: '🫂',
      headline: 'Con cần bạn bình tĩnh hơn là cần nín ngay',
      message:
        'Bạn không phải người bố, người mẹ tồi khi thấy quá sức. Dừng lại một chút là cách bảo vệ con và chính bạn. Làm lần lượt nhé:',
      steps: [
        'Trao con cho người nhà nếu có người ở bên.',
        'Nếu ở một mình: đặt con nằm ngửa trong cũi trống an toàn, nói khẽ "Mẹ/Bố ở ngay đây".',
        'Ngồi gần cửa, nơi vẫn nghe thấy con. Uống một ngụm nước, thở chậm trong 5 phút.',
        'Khi đã đủ bình tĩnh, vào ôm con và dỗ lại.',
      ],
      safetyNote:
        'Để con khóc an toàn trong cũi vài phút không làm hại con. Khi quá mệt, ai cũng có thể mất bình tĩnh — dừng lại như vậy chính là bạn đang bảo vệ con khỏi bị rung lắc.',
      actions: [
        { id: 'call_relative', label: 'Gọi người thân' },
        { id: 'breathe', label: 'Thở cùng app 5 phút' },
        { id: 'support_line', label: 'Gọi hỗ trợ' },
      ],
    },
  ],
  supportLine:
    'Cần người lắng nghe? Tổng đài quốc gia bảo vệ trẻ em 111 (miễn phí, 24/7). Khẩn cấp: gọi 115.',
};

// ───────────────────────── Thẻ luyện tập khẩn cấp ─────────────────────────

export interface DrillQuizOption {
  label: string;
  isCorrect: boolean;
  explain: string;
}

export interface EmergencyDrillCard {
  id: string;
  stage: LookupStage;
  title: string;
  visualImage: string;
  threeKeyPoints: [string, string, string];
  quiz: { question: string; options: DrillQuizOption[] };
}

export const EMERGENCY_DRILL_CARDS: EmergencyDrillCard[] = [
  // ── PREGNANCY ──
  {
    id: 'preg-bleeding',
    stage: 'PREGNANCY',
    title: 'Ra máu tươi khi mang thai',
    visualImage: IMG.pregRedflagDrill,
    threeKeyPoints: ['Nằm nghỉ, không tự đặt thuốc', 'Ghi lượng máu, mang băng vệ sinh', 'Gọi 115 / đến viện ngay'],
    quiz: {
      question: 'Tuần 30, mẹ thấy ra máu đỏ tươi thấm băng vệ sinh. Làm gì đầu tiên?',
      options: [
        { label: 'Gọi 115 hoặc đến viện ngay', isCorrect: true, explain: 'Ra máu tươi tam cá nguyệt 3 có thể do rau tiền đạo, rau bong non — cần cấp cứu.' },
        { label: 'Nằm nghỉ chờ sáng mai đi khám', isCorrect: false, explain: 'Chờ đợi có thể nguy hiểm cho cả mẹ và bé.' },
        { label: 'Uống thuốc cầm máu còn ở nhà', isCorrect: false, explain: 'Không tự dùng thuốc; cần bác sĩ xác định nguyên nhân.' },
      ],
    },
  },
  {
    id: 'preg-water-break',
    stage: 'PREGNANCY',
    title: 'Vỡ ối / sa dây rốn',
    visualImage: IMG.pregRedflagDrill,
    threeKeyPoints: ['Ghi giờ vỡ ối, màu nước ối', 'Thấy dây rốn: chổng mông, gọi 115', 'Không tắm bồn, không thụt rửa'],
    quiz: {
      question: 'Vỡ ối và mẹ thấy dây rốn lòi ra ngoài âm đạo. Tư thế đúng trong lúc chờ cấp cứu?',
      options: [
        { label: 'Quỳ chống tay, mông cao hơn đầu (hoặc nằm nghiêng kê cao mông)', isCorrect: true, explain: 'Giảm đè ép lên dây rốn để bé vẫn nhận được oxy; gọi 115 ngay.' },
        { label: 'Đẩy dây rốn vào trong', isCorrect: false, explain: 'Không đẩy dây rốn; chỉ giữ ấm, ẩm bằng khăn sạch nếu cần.' },
        { label: 'Đứng dậy đi lại cho nhanh chuyển dạ', isCorrect: false, explain: 'Đứng làm tăng đè ép dây rốn — rất nguy hiểm.' },
      ],
    },
  },
  {
    id: 'preg-preeclampsia',
    stage: 'PREGNANCY',
    title: 'Tiền sản giật: đau đầu, mờ mắt',
    visualImage: IMG.pregRedflagDrill,
    threeKeyPoints: ['Đau đầu dữ dội, nhìn mờ, phù mặt', 'Đo huyết áp nếu có máy', 'Đến viện ngay, không chờ'],
    quiz: {
      question: 'Tuần 34, mẹ đau đầu không giảm, hoa mắt và đau vùng trên rốn. Đây là?',
      options: [
        { label: 'Dấu hiệu tiền sản giật nặng — cần đến viện ngay', isCorrect: true, explain: 'Có thể tiến triển thành sản giật (co giật), nguy hiểm tính mạng.' },
        { label: 'Thiếu ngủ, uống thuốc giảm đau là được', isCorrect: false, explain: 'Không tự dùng thuốc, không bỏ qua bộ ba dấu hiệu này.' },
        { label: 'Đau dạ dày, ăn cháo cho nhẹ bụng', isCorrect: false, explain: 'Đau thượng vị ở cuối thai kỳ là dấu hiệu cảnh báo tiền sản giật.' },
      ],
    },
  },
  {
    id: 'preg-reduced-movement',
    stage: 'PREGNANCY',
    title: 'Thai đạp ít',
    visualImage: IMG.pregMom,
    threeKeyPoints: ['Nằm nghiêng trái, đếm cử động', '2 giờ chưa đủ 10 lần: đi khám', 'Không chờ sang ngày hôm sau'],
    quiz: {
      question: 'Tuần 32, mẹ nằm nghiêng đếm 2 giờ mà chỉ thấy 4 cử động. Làm gì?',
      options: [
        { label: 'Đến cơ sở y tế ngay để theo dõi tim thai', isCorrect: true, explain: 'Thai giảm cử động có thể là dấu hiệu bé thiếu oxy; kiểm tra sớm có thể cứu bé.' },
        { label: 'Uống nước đá, ăn ngọt rồi chờ đến mai', isCorrect: false, explain: 'Mẹo kích thích không thay được kiểm tra tim thai; không chờ qua đêm.' },
        { label: 'Bé ngủ thôi, không cần làm gì', isCorrect: false, explain: 'Đếm đủ 2 giờ vẫn ít là bất thường.' },
      ],
    },
  },
  {
    id: 'preg-labor-511',
    stage: 'PREGNANCY',
    title: 'Dấu hiệu chuyển dạ 5-1-1',
    visualImage: IMG.pregMom,
    threeKeyPoints: ['Cơn gò cách 5 phút', 'Mỗi cơn kéo dài 1 phút', 'Kéo dài 1 giờ: đi viện'],
    quiz: {
      question: 'Quy tắc 5-1-1 nghĩa là khi nào nên vào viện sinh?',
      options: [
        { label: 'Cơn gò cách 5 phút, mỗi cơn 1 phút, liên tục 1 giờ', isCorrect: true, explain: 'Đây là mốc chuyển dạ thật thường dùng; vỡ ối hoặc ra máu thì đi ngay không cần chờ.' },
        { label: 'Đau 5 lần trong 1 ngày', isCorrect: false, explain: 'Cơn gò thưa, không đều thường là gò giả (Braxton Hicks).' },
        { label: 'Chờ đến khi đau không chịu nổi', isCorrect: false, explain: 'Chờ quá lâu dễ sinh rơi trên đường.' },
      ],
    },
  },
  {
    id: 'preg-fainting',
    stage: 'PREGNANCY',
    title: 'Ngất / choáng khi mang thai',
    visualImage: IMG.pregMom,
    threeKeyPoints: ['Ngồi hoặc nằm nghiêng trái ngay', 'Nới lỏng quần áo, uống nước', 'Ngất lâu, kèm đau bụng: gọi 115'],
    quiz: {
      question: 'Mẹ bầu tuần 28 thấy choáng khi nằm ngửa lâu. Tư thế tốt nhất?',
      options: [
        { label: 'Nằm nghiêng trái', isCorrect: true, explain: 'Giảm tử cung đè lên tĩnh mạch chủ, máu về tim tốt hơn.' },
        { label: 'Đứng bật dậy thật nhanh', isCorrect: false, explain: 'Dễ ngã và choáng nặng hơn.' },
        { label: 'Tiếp tục nằm ngửa kê cao đầu', isCorrect: false, explain: 'Nằm ngửa chính là nguyên nhân gây choáng.' },
      ],
    },
  },
  // ── POSTPARTUM ──
  {
    id: 'pp-choking-infant',
    stage: 'POSTPARTUM',
    title: 'Sặc sữa / hóc ở bé dưới 1 tuổi',
    visualImage: IMG.chokeProne,
    threeKeyPoints: ['Úp bé dọc cẳng tay, đầu thấp', '5 cú vỗ lưng – 5 lần ấn ngực', 'Bé tím, lả: gọi 115, làm CPR'],
    quiz: {
      question: 'Bé 3 tháng sặc sữa, không khóc được, mặt tím dần. Làm gì?',
      options: [
        { label: 'Úp bé đầu thấp, vỗ lưng 5 cái rồi lật ngửa ấn ngực 5 cái', isCorrect: true, explain: 'Đây là kỹ thuật sơ cứu hóc dị vật chuẩn cho trẻ dưới 1 tuổi; nhờ người gọi 115.' },
        { label: 'Móc họng bằng ngón tay', isCorrect: false, explain: 'Móc mù có thể đẩy dị vật vào sâu hơn.' },
        { label: 'Dốc ngược bé lắc mạnh', isCorrect: false, explain: 'Rung lắc gây tổn thương não, cổ.' },
      ],
    },
  },
  {
    id: 'pp-choking-toddler',
    stage: 'POSTPARTUM',
    title: 'Hóc dị vật ở bé 1–3 tuổi',
    visualImage: IMG.heimlich,
    threeKeyPoints: ['Còn ho được: để bé tự ho', 'Không ho/nói được: ép bụng Heimlich', 'Bé lả đi: gọi 115, làm CPR'],
    quiz: {
      question: 'Bé 2 tuổi hóc hạt, vẫn ho mạnh và khóc được. Nên?',
      options: [
        { label: 'Khuyến khích bé ho, theo dõi sát, sẵn sàng sơ cứu', isCorrect: true, explain: 'Ho mạnh là cách tốt nhất tống dị vật; chỉ can thiệp khi bé không ho, nói, thở được.' },
        { label: 'Ép bụng ngay lập tức', isCorrect: false, explain: 'Khi bé còn ho hiệu quả, can thiệp có thể làm dị vật di chuyển xấu hơn.' },
        { label: 'Cho uống nước để trôi xuống', isCorrect: false, explain: 'Có thể gây sặc thêm.' },
      ],
    },
  },
  {
    id: 'pp-febrile-seizure',
    stage: 'POSTPARTUM',
    title: 'Sốt cao co giật',
    visualImage: IMG.seizure,
    threeKeyPoints: ['Đặt nằm nghiêng, nới quần áo', 'Không nhét gì vào miệng', 'Bấm giờ; > 5 phút gọi 115'],
    quiz: {
      question: 'Bé 18 tháng sốt cao rồi co giật. Việc nào ĐÚNG?',
      options: [
        { label: 'Đặt bé nằm nghiêng trên sàn, dẹp vật cứng xung quanh, bấm giờ', isCorrect: true, explain: 'Tư thế nghiêng giúp thông đường thở; ghi thời gian để báo bác sĩ.' },
        { label: 'Nhét đũa/khăn vào miệng chống cắn lưỡi', isCorrect: false, explain: 'Có thể gây gãy răng, tắc thở.' },
        { label: 'Giữ chặt tay chân cho bé hết giật', isCorrect: false, explain: 'Giữ chặt có thể gây chấn thương; để cơn giật tự qua.' },
      ],
    },
  },
  {
    id: 'pp-fever-under3m',
    stage: 'POSTPARTUM',
    title: 'Sốt ở bé dưới 3 tháng',
    visualImage: IMG.thermometer,
    threeKeyPoints: ['≥ 38°C là phải đi khám ngay', 'Không tự cho thuốc hạ sốt', 'Mặc thoáng, cho bú trên đường đi'],
    quiz: {
      question: 'Bé 6 tuần đo nhiệt độ 38,2°C, vẫn bú được. Nên làm gì?',
      options: [
        { label: 'Đưa bé đi khám ngay hôm nay', isCorrect: true, explain: 'Trẻ dưới 3 tháng sốt có thể là nhiễm trùng nặng dù trông vẫn khỏe.' },
        { label: 'Theo dõi thêm 2 ngày', isCorrect: false, explain: 'Không chờ đợi với trẻ dưới 3 tháng.' },
        { label: 'Đắp chăn dày cho ra mồ hôi', isCorrect: false, explain: 'Ủ ấm làm nhiệt độ tăng thêm.' },
      ],
    },
  },
  {
    id: 'pp-fall-burn',
    stage: 'POSTPARTUM',
    title: 'Ngã va đầu / Bỏng nước sôi',
    visualImage: IMG.burn,
    threeKeyPoints: ['Bỏng: xả nước mát 20 phút', 'Không bôi kem đánh răng, mỡ', 'Ngã: nôn, li bì → đi viện'],
    quiz: {
      question: 'Bé bị nước sôi đổ vào tay. Sơ cứu đúng?',
      options: [
        { label: 'Xả dưới vòi nước mát sạch khoảng 20 phút, tháo nhẫn/vòng', isCorrect: true, explain: 'Làm mát sớm giảm độ sâu vết bỏng; sau đó che bằng gạc sạch và đi khám.' },
        { label: 'Bôi kem đánh răng hoặc nước mắm', isCorrect: false, explain: 'Gây nhiễm trùng và giữ nhiệt trong vết bỏng.' },
        { label: 'Chườm đá trực tiếp', isCorrect: false, explain: 'Đá gây tổn thương mô thêm và hạ thân nhiệt bé.' },
      ],
    },
  },
  {
    id: 'pp-mom-hemorrhage',
    stage: 'POSTPARTUM',
    title: 'Cờ đỏ mẹ sau sinh: băng huyết',
    visualImage: IMG.heroFamily,
    threeKeyPoints: ['Ướt 1 băng/giờ là nguy hiểm', 'Nằm xuống, kê cao chân', 'Gọi 115 ngay, không chờ'],
    quiz: {
      question: 'Ngày thứ 5 sau sinh, mẹ ra máu đỏ tươi ướt đẫm băng trong 1 giờ, chóng mặt. Làm gì?',
      options: [
        { label: 'Gọi 115 / đến viện ngay, nằm kê cao chân', isCorrect: true, explain: 'Băng huyết sau sinh có thể xảy ra muộn tới 12 tuần — cần cấp cứu.' },
        { label: 'Bình thường, sản dịch ai cũng ra', isCorrect: false, explain: 'Sản dịch giảm dần; đỏ tươi nhiều trở lại là bất thường.' },
        { label: 'Uống nước gừng, nằm nghỉ chờ hết', isCorrect: false, explain: 'Chờ đợi có thể dẫn đến sốc mất máu.' },
      ],
    },
  },
];

export function getDrillCardsForStage(stage: LookupStage): EmergencyDrillCard[] {
  return EMERGENCY_DRILL_CARDS.filter((c) => c.stage === stage);
}
