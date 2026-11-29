// Timeline "Lịch trình hôm nay" + Gợi ý nhịp sinh hoạt theo tuổi (WHO/AAP).
// Thay cho kiểu đếm +1/+1 thụ động cũ. Dùng cho cả PREGNANCY và POSTPARTUM.
// Nguyên tắc: bé dưới 4 tháng KHÔNG ép khung giờ cứng — mọi giờ chỉ là "khoảng dự kiến".
// Không gợi ý liều thuốc/thực phẩm bổ sung (luôn "theo đơn bác sĩ").

export type TimelineStage = 'PREGNANCY' | 'POSTPARTUM';

export type TimelineCategory =
  | 'feed'
  | 'sleep'
  | 'diaper'
  | 'vitamin_d'
  | 'solid'
  | 'medicine'
  | 'prenatal_kick'
  | 'prenatal_3d'
  | 'prenatal_water'
  | 'checkup'
  | 'custom';

export interface TimelineTaskItem {
  id: string;
  stage: TimelineStage;
  title: string;
  subtitle: string;
  timeLabel: string;
  plannedTimeHm?: string;
  category: TimelineCategory;
  done: boolean;
  doneAtIso?: string;
  isCustom?: boolean;
  doctorNote?: string;
}

export interface RoutineGuideByAge {
  ageBandLabel: string;
  summary: string;
  feedIntervalNote: string;
  awakeWindowNote: string;
  sleepTargetNote: string;
  sampleBlocks: { period: string; activity: string; tip: string }[];
}

export interface TimelineSpotlight {
  title: string;
  timeHint: string;
  detail: string;
  category: TimelineCategory;
}

export interface TodayTimelineResult {
  nextSpotlight: TimelineSpotlight;
  upcoming: TimelineTaskItem[];
  completed: TimelineTaskItem[];
}

export interface TodayTimelineParams {
  stage: TimelineStage;
  babyKey: string;
  ageWeeks: number;
  pregnancyWeek: number;
  lastFeedMinutesAgo: number | null;
  lastSleepMinutesAgo?: number | null;
  lastDiaperMinutesAgo?: number | null;
  activityCounts?: { feed: number; sleep: number; diaper: number };
  vitaminDTime: string;
  vitaminDTakenToday: boolean;
}

// ───────────────────────── Lưu trữ ─────────────────────────

const STORAGE_KEY = 'pino_timeline_v5';

interface BabyTimelineState {
  custom: TimelineTaskItem[];
  /** YYYY-MM-DD (giờ máy địa phương) -> taskId -> ISO lúc tick */
  doneByDate: Record<string, Record<string, string>>;
}

interface TimelineStore {
  version: 5;
  byBaby: Record<string, BabyTimelineState>;
}

const KEEP_DAYS = 7;

function emptyStore(): TimelineStore {
  return { version: 5, byBaby: {} };
}

function hasStorage(): boolean {
  try {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  } catch {
    return false;
  }
}

function loadStore(): TimelineStore {
  if (!hasStorage()) return emptyStore();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return emptyStore();
    const obj = parsed as Partial<TimelineStore>;
    if (!obj.byBaby || typeof obj.byBaby !== 'object') return emptyStore();
    return { version: 5, byBaby: obj.byBaby };
  } catch {
    return emptyStore();
  }
}

function saveStore(store: TimelineStore): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Hết dung lượng / chế độ riêng tư: bỏ qua, không làm vỡ UI.
  }
}

function getBabyState(store: TimelineStore, babyKey: string): BabyTimelineState {
  const key = babyKey || 'default';
  let st = store.byBaby[key];
  if (!st) {
    st = { custom: [], doneByDate: {} };
    store.byBaby[key] = st;
  }
  if (!Array.isArray(st.custom)) st.custom = [];
  if (!st.doneByDate || typeof st.doneByDate !== 'object') st.doneByDate = {};
  return st;
}

function pruneOldDays(st: BabyTimelineState, todayKey: string): void {
  const keys = Object.keys(st.doneByDate).sort();
  const cutoff = keys.filter((k) => k <= todayKey).slice(-KEEP_DAYS);
  for (const k of keys) {
    if (!cutoff.includes(k)) delete st.doneByDate[k];
  }
}

// ───────────────────────── Thời gian (giờ địa phương) ─────────────────────────

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

/** YYYY-MM-DD theo giờ máy địa phương (KHÔNG dùng toISOString vì là UTC). */
export function localDateKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function minutesOfDay(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

function hmToMinutes(hm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec((hm || '').trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}

function minutesToHm(total: number): string {
  const t = ((Math.round(total) % 1440) + 1440) % 1440;
  return `${pad2(Math.floor(t / 60))}:${pad2(t % 60)}`;
}

/** Làm tròn lên mốc 5 phút cho dễ đọc. */
function round5(min: number): number {
  return Math.ceil(min / 5) * 5;
}

function rangeLabel(startMin: number, endMin: number): string {
  return `${minutesToHm(startMin)}–${minutesToHm(endMin)}`;
}

// ───────────────────────── Nhịp sinh hoạt theo tuổi ─────────────────────────

interface AgeRhythm {
  feedMinMin: number;
  feedMaxMin: number;
  awakeMinMin: number;
  awakeMaxMin: number;
  fixedSchedule: boolean;
}

function rhythmForAge(ageWeeks: number): AgeRhythm {
  const w = Math.max(0, ageWeeks || 0);
  if (w <= 6) return { feedMinMin: 120, feedMaxMin: 180, awakeMinMin: 45, awakeMaxMin: 60, fixedSchedule: false };
  if (w <= 15) return { feedMinMin: 150, feedMaxMin: 210, awakeMinMin: 60, awakeMaxMin: 90, fixedSchedule: false };
  if (w <= 25) return { feedMinMin: 180, feedMaxMin: 240, awakeMinMin: 90, awakeMaxMin: 132, fixedSchedule: false };
  if (w <= 51) return { feedMinMin: 210, feedMaxMin: 270, awakeMinMin: 150, awakeMaxMin: 210, fixedSchedule: true };
  return { feedMinMin: 150, feedMaxMin: 210, awakeMinMin: 300, awakeMaxMin: 360, fixedSchedule: true };
}

export function getRoutineGuideForAge(ageWeeks: number): RoutineGuideByAge {
  const w = Math.max(0, ageWeeks || 0);

  if (w <= 6) {
    return {
      ageBandLabel: '0–6 tuần tuổi',
      summary:
        'Giai đoạn sơ sinh: bé bú và ngủ theo nhu cầu. KHÔNG ép lịch đồng hồ cứng — hãy theo dấu hiệu đói và buồn ngủ của bé.',
      feedIntervalNote:
        'Bú theo nhu cầu, thường cách 2–3 giờ (8–12 cữ/ngày, kể cả ban đêm). Dấu hiệu đói sớm: mút tay, chép miệng, quay đầu tìm vú.',
      awakeWindowNote: 'Thức khoảng 45–60 phút (tính cả lúc bú) rồi bé thường buồn ngủ lại.',
      sleepTargetNote: 'Ngủ tổng 14–17 giờ/ngày, chia nhiều giấc ngắn. Luôn đặt nằm ngửa, cũi trống, không gối chăn.',
      sampleBlocks: [
        { period: 'Khi bé thức', activity: 'Bú → ợ hơi → thay tã → ôm ấp, nói chuyện', tip: 'Cho bé nằm sấp vài phút khi thức và có người lớn trông.' },
        { period: 'Sau 45–60 phút thức', activity: 'Quấn nhẹ, giảm ánh sáng, đặt bé ngủ', tip: 'Dấu hiệu buồn ngủ: ngáp, nhìn xa xăm, dụi mắt.' },
        { period: 'Ban đêm', activity: 'Bú đêm yên lặng, đèn mờ, ít trò chuyện', tip: 'Giúp bé dần phân biệt ngày–đêm, không cần đánh thức bé để chơi.' },
      ],
    };
  }

  if (w <= 15) {
    return {
      ageBandLabel: '7–15 tuần tuổi (khoảng 2–3 tháng)',
      summary:
        'Nhịp sinh hoạt bắt đầu rõ hơn nhưng vẫn theo nhu cầu của bé. Bắt đầu giúp bé phân biệt ngày (sáng, có tiếng động) và đêm (tối, yên tĩnh).',
      feedIntervalNote: 'Bú cách khoảng 2,5–3,5 giờ; có bé đã ngủ được một quãng dài hơn ban đêm.',
      awakeWindowNote: 'Thức khoảng 60–90 phút giữa các giấc.',
      sleepTargetNote: 'Ngủ tổng 14–16 giờ/ngày, 4–5 giấc ngày ngắn. Vẫn nằm ngửa, cũi trống.',
      sampleBlocks: [
        { period: 'Sáng', activity: 'Kéo rèm sáng, bú, chơi nằm sấp có giám sát', tip: 'Ánh sáng ban ngày giúp chỉnh đồng hồ sinh học.' },
        { period: 'Trong ngày', activity: 'Chu kỳ ăn – chơi – ngủ lặp lại', tip: 'Đặt bé vào cũi khi buồn ngủ nhưng còn thức.' },
        { period: 'Tối', activity: 'Tắm/lau người, massage nhẹ, bú, ngủ', tip: 'Một chuỗi việc giống nhau mỗi tối giúp bé dễ ngủ hơn.' },
      ],
    };
  }

  if (w <= 25) {
    return {
      ageBandLabel: '16–25 tuần tuổi (4–6 tháng)',
      summary:
        'Có thể áp dụng khung giờ MỀM (xê dịch 30–60 phút). Bé chưa ăn dặm trước tròn 6 tháng — sữa mẹ vẫn là nguồn dinh dưỡng chính.',
      feedIntervalNote: 'Bú cách khoảng 3–4 giờ ban ngày.',
      awakeWindowNote: 'Thức khoảng 1,5–2,2 giờ giữa các giấc.',
      sleepTargetNote: 'Ngủ tổng 12–16 giờ/ngày (tính cả giấc ngày), 3–4 giấc ngày.',
      sampleBlocks: [
        { period: '06:30–07:00', activity: 'Thức dậy, bú, chơi', tip: 'Giữ giờ thức sáng tương đối đều.' },
        { period: 'Giữa buổi', activity: '3–4 giấc ngày xen kẽ cữ bú và chơi', tip: 'Theo dấu hiệu buồn ngủ, không bắt buộc đúng phút.' },
        { period: '19:00–20:00', activity: 'Chuỗi việc trước ngủ, ngủ đêm', tip: 'Chưa cho ăn dặm, nước lọc hay nước trái cây trước 6 tháng.' },
      ],
    };
  }

  if (w <= 51) {
    return {
      ageBandLabel: '26–51 tuần tuổi (6–12 tháng)',
      summary:
        'Lịch gợi ý có giờ rõ hơn: bú mẹ + ăn dặm bổ sung, 2 giấc ngủ ngày. Thức ăn dặm mềm, cắt nhỏ/cắt dọc để chống hóc.',
      feedIntervalNote: 'Bú mẹ khoảng 3,5–4,5 giờ/lần + 1–3 bữa ăn dặm tăng dần theo tháng.',
      awakeWindowNote: 'Thức khoảng 2,5–3,5 giờ giữa các giấc.',
      sleepTargetNote: 'Ngủ tổng 12–16 giờ/ngày (tính cả giấc ngày), thường 2 giấc ngày.',
      sampleBlocks: [
        { period: '06:30–07:30', activity: 'Thức dậy, bú sáng', tip: 'Bổ sung Vitamin D theo chỉ định bác sĩ.' },
        { period: '09:00–10:30', activity: 'Giấc ngủ ngày 1', tip: 'Phòng tối, yên tĩnh.' },
        { period: '11:00', activity: 'Bữa ăn dặm trưa', tip: 'Ngồi thẳng ghế ăn, người lớn ngồi cạnh, không cho ăn khi đang chạy chơi.' },
        { period: '14:00–15:30', activity: 'Giấc ngủ ngày 2', tip: 'Không để bé ngủ muộn sau 16:30 kẻo khó ngủ tối.' },
        { period: '17:30–19:30', activity: 'Bữa dặm chiều (từ ~8 tháng), tắm, bú, ngủ đêm', tip: 'Đánh răng/lau nướu trước khi ngủ.' },
      ],
    };
  }

  return {
    ageBandLabel: '1–3 tuổi',
    summary: 'Bé ăn cùng gia đình: 3 bữa chính + 2 bữa phụ/sữa, 1 giấc ngủ trưa. Giữ giờ giấc đều đặn.',
    feedIntervalNote: '3 bữa chính + 2 bữa phụ hoặc sữa, cách nhau khoảng 2,5–3,5 giờ.',
    awakeWindowNote: 'Thức khoảng 5–6 giờ trước giấc trưa và trước giấc đêm.',
    sleepTargetNote: 'Ngủ tổng 11–14 giờ/ngày, gồm 1 giấc trưa khoảng 12:30–14:30.',
    sampleBlocks: [
      { period: '07:00', activity: 'Bữa sáng', tip: 'Ăn ngồi tại bàn, tắt màn hình.' },
      { period: '09:30', activity: 'Bữa phụ / sữa', tip: 'Trái cây cắt nhỏ — nho, cà chua bi cắt dọc làm 4.' },
      { period: '11:30', activity: 'Bữa trưa', tip: 'Không ép ăn; cho bé tự xúc.' },
      { period: '12:30–14:30', activity: 'Giấc ngủ trưa', tip: 'Đi ngủ cùng một giờ mỗi ngày.' },
      { period: '15:00', activity: 'Bữa phụ / sữa', tip: 'Tránh kẹo cứng, hạt nguyên, thạch dạng viên.' },
      { period: '18:00', activity: 'Bữa tối, tắm, đọc sách, ngủ đêm 19:30–20:30', tip: 'Đánh răng 2 lần/ngày.' },
    ],
  };
}

// ───────────────────────── Sinh việc tự động ─────────────────────────

type AutoTask = Omit<TimelineTaskItem, 'done' | 'doneAtIso'> & { sortMin: number };

function buildPostpartumAuto(p: TodayTimelineParams, now: Date): AutoTask[] {
  const nowMin = minutesOfDay(now);
  const r = rhythmForAge(p.ageWeeks);
  const w = Math.max(0, p.ageWeeks || 0);
  const tasks: AutoTask[] = [];
  const stage: TimelineStage = 'POSTPARTUM';

  // 1) Cữ bú / bữa kế tiếp
  if (w >= 52) {
    const meals: { hm: string; title: string }[] = [
      { hm: '07:00', title: 'Bữa sáng' },
      { hm: '09:30', title: 'Bữa phụ / sữa' },
      { hm: '11:30', title: 'Bữa trưa' },
      { hm: '15:00', title: 'Bữa phụ / sữa' },
      { hm: '18:00', title: 'Bữa tối' },
    ];
    for (const m of meals) {
      const min = hmToMinutes(m.hm) ?? 0;
      tasks.push({
        id: `auto-meal-${m.hm.replace(':', '')}`,
        stage,
        title: m.title,
        subtitle: 'Thức ăn mềm, cắt nhỏ; bé ngồi ăn tại bàn, có người lớn bên cạnh.',
        timeLabel: m.hm,
        plannedTimeHm: m.hm,
        category: 'feed',
        isCustom: false,
        sortMin: min,
      });
    }
  } else {
    let start: number;
    let end: number;
    let subtitle: string;
    if (p.lastFeedMinutesAgo !== null && p.lastFeedMinutesAgo >= 0) {
      const lastMin = nowMin - p.lastFeedMinutesAgo;
      start = round5(lastMin + r.feedMinMin);
      end = round5(lastMin + r.feedMaxMin);
      const agoH = Math.floor(p.lastFeedMinutesAgo / 60);
      const agoM = p.lastFeedMinutesAgo % 60;
      const agoText = p.lastFeedMinutesAgo === 0 ? 'vừa xong' : `cách đây ${agoH > 0 ? `${agoH} giờ ` : ''}${agoM} phút`;
      const feedCount = p.activityCounts?.feed ?? 0;
      const countPrefix = feedCount > 0 ? `Đã ghi ${feedCount} cữ bú hôm nay (cữ gần nhất ${agoText}). ` : `Cữ trước ${agoText}. `;
      subtitle = `${countPrefix}Đây là khoảng giờ dự kiến cho cữ tới — bé đói sớm thì cho bú sớm.`;
      if (start < nowMin && end >= nowMin) {
        subtitle = `${countPrefix}Đã tới khoảng giờ bú. Quan sát dấu hiệu đói: mút tay, chép miệng, quay đầu tìm vú.`;
      } else if (end < nowMin) {
        start = round5(nowMin);
        end = start + 15;
        subtitle = `${countPrefix}Đã quá khoảng giờ bú dự kiến. Cho bé bú ngay nếu bé thức.`;
      }
    } else {
      start = round5(nowMin);
      end = round5(nowMin + r.feedMinMin);
      subtitle = 'Chưa ghi cữ bú gần nhất. Bú theo nhu cầu — bấm "+ Ghi vừa bú" ở trên để tự tính cữ kế tiếp.';
    }
    const hmStart = minutesToHm(start);
    tasks.push({
      // id gắn với GIỜ CỮ TRƯỚC (ổn định theo thời gian), không gắn với giờ dự kiến đang trôi.
      id:
        p.lastFeedMinutesAgo !== null && p.lastFeedMinutesAgo >= 0
          ? `auto-feed-after-${minutesToHm(nowMin - p.lastFeedMinutesAgo).replace(':', '')}`
          : 'auto-feed-next',
      stage,
      title: w <= 15 ? 'Cữ bú kế tiếp (theo nhu cầu)' : 'Cữ bú kế tiếp',
      subtitle,
      timeLabel: `Khoảng ${rangeLabel(start, end)}`,
      plannedTimeHm: hmStart,
      category: 'feed',
      isCustom: false,
      sortMin: start,
    });
  }

  // 2) Giấc ngủ kế tiếp
  if (w >= 52) {
    tasks.push({
      id: 'auto-nap-1230',
      stage,
      title: 'Giấc ngủ trưa',
      subtitle: 'Khoảng 12:30–14:30. Phòng tối, yên tĩnh, giữ giờ đều mỗi ngày.',
      timeLabel: '12:30–14:30',
      plannedTimeHm: '12:30',
      category: 'sleep',
      isCustom: false,
      sortMin: 750,
    });
  } else if (w >= 26) {
    for (const nap of [
      { hm: '09:00', end: '10:30', n: 1 },
      { hm: '14:00', end: '15:30', n: 2 },
    ]) {
      tasks.push({
        id: `auto-nap-${nap.hm.replace(':', '')}`,
        stage,
        title: `Giấc ngủ ngày ${nap.n}`,
        subtitle: 'Nằm ngửa trong cũi trống, không gối, không thú bông.',
        timeLabel: `${nap.hm}–${nap.end}`,
        plannedTimeHm: nap.hm,
        category: 'sleep',
        isCustom: false,
        sortMin: hmToMinutes(nap.hm) ?? 0,
      });
    }
  } else {
    const sleepMins = p.lastSleepMinutesAgo ?? null;
    const base =
      sleepMins !== null && sleepMins >= 0 && sleepMins < r.awakeMaxMin
        ? nowMin - sleepMins
        : p.lastFeedMinutesAgo !== null && p.lastFeedMinutesAgo >= 0 && p.lastFeedMinutesAgo < r.awakeMaxMin
          ? nowMin - p.lastFeedMinutesAgo
          : nowMin;
    let start = round5(base + r.awakeMinMin);
    let end = round5(base + r.awakeMaxMin);
    if (end < nowMin) {
      start = round5(nowMin);
      end = start + 15;
    }
    const sleepCount = p.activityCounts?.sleep ?? 0;
    const sleepAgoText =
      sleepMins !== null
        ? sleepMins === 0
          ? 'vừa xong'
          : `${sleepMins} phút trước`
        : null;
    const sleepPrefix =
      sleepCount > 0 && sleepAgoText
        ? `Đã ghi ${sleepCount} giấc ngủ hôm nay (gần nhất ${sleepAgoText}). `
        : '';
    tasks.push({
      id: 'auto-nap-next',
      stage,
      title: 'Giấc ngủ ngắn tiếp theo',
      subtitle: `${sleepPrefix}Bé tuổi này thường thức ${Math.round(r.awakeMinMin)}–${Math.round(r.awakeMaxMin)} phút rồi buồn ngủ. Để ý ngáp, dụi mắt, nhìn xa xăm.`,
      timeLabel: `Khoảng ${rangeLabel(start, end)}`,
      plannedTimeHm: minutesToHm(start),
      category: 'sleep',
      isCustom: false,
      sortMin: start,
    });
  }

  // 3) Vitamin D
  const vitMin = hmToMinutes(p.vitaminDTime) ?? hmToMinutes('09:00') ?? 540;
  const vitHm = minutesToHm(vitMin);
  tasks.push({
    id: 'auto-vitamin-d',
    stage,
    title: 'Vitamin D cho bé',
    subtitle: 'Theo chỉ định của bác sĩ nhi. App không gợi ý liều.',
    timeLabel: vitHm,
    plannedTimeHm: vitHm,
    category: 'vitamin_d',
    isCustom: false,
    sortMin: vitMin,
  });

  // 4) Thay tã kiểm tra (mỗi khung 2–3 giờ hoặc tính từ lần thay gần nhất)
  if (w < 104) {
    const diaperMins = p.lastDiaperMinutesAgo ?? null;
    const diaperCount = p.activityCounts?.diaper ?? 0;
    const block = Math.floor(nowMin / 180);
    let diaperStart: number;
    let diaperEnd: number;
    let timeLabel: string;
    if (diaperMins !== null && diaperMins >= 0) {
      const lastD = nowMin - diaperMins;
      diaperStart = round5(lastD + 120);
      diaperEnd = round5(lastD + 180);
      if (diaperEnd < nowMin) {
        diaperStart = round5(nowMin);
        diaperEnd = diaperStart + 30;
      }
      timeLabel = `Khoảng ${rangeLabel(diaperStart, diaperEnd)}`;
    } else {
      diaperStart = Math.min(1439, round5(nowMin + 30));
      timeLabel = `Trước ${minutesToHm(Math.min(1439, (block + 1) * 180))}`;
    }
    const diaperAgoText =
      diaperMins !== null
        ? diaperMins === 0
          ? 'vừa xong'
          : `${diaperMins} phút trước`
        : null;
    const diaperPrefix =
      diaperCount > 0 && diaperAgoText
        ? `Đã thay ${diaperCount} tã hôm nay (gần nhất ${diaperAgoText}). `
        : '';
    tasks.push({
      id: `auto-diaper-b${block}`,
      stage,
      title: 'Kiểm tra & thay tã',
      subtitle:
        w <= 6
          ? `${diaperPrefix}Sau ngày thứ 5, bé bú đủ thường có ít nhất 6 tã ướt/ngày. Lau từ trước ra sau, để da khô thoáng.`
          : `${diaperPrefix}Kiểm tra sau mỗi cữ bú hoặc khi bé thức dậy. Da đỏ thì để thoáng và bôi kem chống hăm.`,
      timeLabel,
      plannedTimeHm: minutesToHm(diaperStart),
      category: 'diaper',
      isCustom: false,
      sortMin: diaperStart,
    });
  }

  // 5) Ăn dặm (từ 26 tuần)
  if (w >= 26 && w < 52) {
    tasks.push({
      id: 'auto-solid-1100',
      stage,
      title: 'Bữa ăn dặm trưa',
      subtitle: 'Ngồi thẳng ghế ăn. Thức ăn nghiền/mềm; nho, cà chua bi cắt dọc làm 4; không cho hạt nguyên.',
      timeLabel: '11:00',
      plannedTimeHm: '11:00',
      category: 'solid',
      isCustom: false,
      sortMin: 660,
    });
    if (w >= 35) {
      tasks.push({
        id: 'auto-solid-1730',
        stage,
        title: 'Bữa ăn dặm chiều',
        subtitle: 'Thức ăn cắt dọc thanh nhỏ vừa tay cầm; luôn có người lớn ngồi cạnh khi bé ăn.',
        timeLabel: '17:30',
        plannedTimeHm: '17:30',
        category: 'solid',
        isCustom: false,
        sortMin: 1050,
      });
    }
  }

  return tasks;
}

interface CheckupMilestone {
  from: number;
  to: number;
  text: string;
}

const PRENATAL_CHECKUPS: CheckupMilestone[] = [
  { from: 0, to: 10, text: 'Khám thai lần đầu: xác định tuổi thai, tim thai, xét nghiệm máu cơ bản.' },
  { from: 11, to: 13, text: 'Siêu âm đo độ mờ da gáy + xét nghiệm sàng lọc (tuần 11–13).' },
  { from: 14, to: 19, text: 'Khám định kỳ; có thể sàng lọc bổ sung theo chỉ định (tuần 15–18).' },
  { from: 20, to: 23, text: 'Siêu âm hình thái thai nhi (tuần 20–22).' },
  { from: 24, to: 28, text: 'Xét nghiệm đường huyết thai kỳ (tuần 24–28) theo chỉ định.' },
  { from: 29, to: 33, text: 'Siêu âm tăng trưởng, kiểm tra ngôi thai (tuần 30–32).' },
  { from: 34, to: 35, text: 'Khám định kỳ 2 tuần/lần; chuẩn bị túi đồ đi sinh.' },
  { from: 36, to: 45, text: 'Khám hằng tuần từ tuần 36: theo dõi tim thai, ngôi thai, dấu hiệu chuyển dạ.' },
];

function buildPregnancyAuto(p: TodayTimelineParams): AutoTask[] {
  const wk = Math.max(0, Math.round(p.pregnancyWeek || 0));
  const stage: TimelineStage = 'PREGNANCY';
  const tasks: AutoTask[] = [
    {
      id: 'auto-preg-supplement',
      stage,
      title: 'Uống bổ sung theo đơn bác sĩ',
      subtitle: 'Sắt và canxi nên uống cách nhau ít nhất 2 giờ. App không gợi ý liều — dùng đúng đơn của bác sĩ.',
      timeLabel: '08:00',
      plannedTimeHm: '08:00',
      category: 'medicine',
      isCustom: false,
      sortMin: 480,
    },
    {
      id: 'auto-preg-water',
      stage,
      title: 'Uống đủ nước ấm',
      subtitle: 'Chia nhiều lần trong ngày, ưu tiên nước lọc ấm; hạn chế nước ngọt và trà sữa.',
      timeLabel: 'Cả ngày',
      plannedTimeHm: '10:00',
      category: 'prenatal_water',
      isCustom: false,
      sortMin: 600,
    },
    {
      id: 'auto-preg-3d',
      stage,
      title: 'Tập 1 bài 3D tiền sản (5 phút)',
      subtitle: 'Chọn bài thở hoặc giãn cơ nhẹ trong mục 3D. Dừng ngay nếu đau bụng, ra máu, chóng mặt.',
      timeLabel: '17:00',
      plannedTimeHm: '17:00',
      category: 'prenatal_3d',
      isCustom: false,
      sortMin: 1020,
    },
  ];

  if (wk >= 28) {
    tasks.push({
      id: 'auto-preg-kick',
      stage,
      title: 'Đếm 10 cử động thai buổi tối',
      subtitle: 'Nằm nghiêng trái, đếm đủ 10 cử động. Quá 2 giờ chưa đủ 10 hoặc thai đạp ít hẳn → đi khám ngay.',
      timeLabel: '20:00',
      plannedTimeHm: '20:00',
      category: 'prenatal_kick',
      isCustom: false,
      sortMin: 1200,
    });
  }

  const ms = PRENATAL_CHECKUPS.find((m) => wk >= m.from && wk <= m.to) ?? PRENATAL_CHECKUPS[PRENATAL_CHECKUPS.length - 1];
  tasks.push({
    id: `auto-preg-checkup-w${wk}`,
    stage,
    title: `Xem mốc khám thai tuần ${wk}`,
    subtitle: ms.text,
    timeLabel: 'Hôm nay',
    plannedTimeHm: '19:00',
    category: 'checkup',
    isCustom: false,
    sortMin: 1140,
  });

  return tasks.slice(0, 5);
}

// ───────────────────────── API chính ─────────────────────────

export function getTodayTimelineTasks(params: TodayTimelineParams): TodayTimelineResult {
  const now = new Date();
  const today = localDateKey(now);
  const nowMin = minutesOfDay(now);
  const store = loadStore();
  const st = getBabyState(store, params.babyKey);
  const doneMap = st.doneByDate[today] ?? {};

  const auto = params.stage === 'POSTPARTUM' ? buildPostpartumAuto(params, now) : buildPregnancyAuto(params);

  const custom: AutoTask[] = st.custom
    .filter((c) => c.stage === params.stage)
    .map((c) => {
      const min = hmToMinutes(c.plannedTimeHm ?? '') ?? 1439;
      return {
        id: c.id,
        stage: c.stage,
        title: c.title,
        subtitle: c.subtitle,
        timeLabel: c.plannedTimeHm ?? c.timeLabel,
        plannedTimeHm: c.plannedTimeHm,
        category: c.category,
        isCustom: true,
        doctorNote: c.doctorNote,
        sortMin: min,
      };
    });

  const all = [...auto, ...custom].sort((a, b) => a.sortMin - b.sortMin);

  const upcoming: TimelineTaskItem[] = [];
  const completed: TimelineTaskItem[] = [];
  const sortMinById = new Map<string, number>();

  for (const t of all) {
    const { sortMin, ...rest } = t;
    sortMinById.set(t.id, sortMin);
    let doneAt = doneMap[t.id];
    if (!doneAt && t.id === 'auto-vitamin-d' && params.vitaminDTakenToday) {
      doneAt = now.toISOString();
    }
    const item: TimelineTaskItem = { ...rest, done: Boolean(doneAt), ...(doneAt ? { doneAtIso: doneAt } : {}) };
    if (item.done) completed.push(item);
    else upcoming.push(item);
  }

  completed.sort((a, b) => (a.doneAtIso ?? '').localeCompare(b.doneAtIso ?? ''));

  // Spotlight: việc chưa xong gần "bây giờ" nhất (ưu tiên việc đã tới/quá giờ, rồi việc sắp tới).
  let spot: TimelineTaskItem | undefined;
  const dueNow = upcoming.filter((u) => (sortMinById.get(u.id) ?? 0) <= nowMin + 10);
  const later = upcoming.filter((u) => (sortMinById.get(u.id) ?? 0) > nowMin + 10);
  const priority: TimelineCategory[] = ['feed', 'medicine', 'vitamin_d', 'prenatal_kick', 'solid', 'sleep', 'diaper'];
  if (dueNow.length > 0) {
    spot = [...dueNow].sort((a, b) => {
      const pa = priority.indexOf(a.category);
      const pb = priority.indexOf(b.category);
      return (pa < 0 ? 99 : pa) - (pb < 0 ? 99 : pb);
    })[0];
  } else if (later.length > 0) {
    spot = later[0];
  }

  const nextSpotlight: TimelineSpotlight = spot
    ? { title: spot.title, timeHint: spot.timeLabel, detail: spot.subtitle, category: spot.category }
    : params.stage === 'POSTPARTUM'
      ? {
          title: 'Đã xong các việc chính hôm nay',
          timeHint: 'Theo nhu cầu',
          detail: 'Tiếp tục cho bé bú và ngủ theo dấu hiệu của bé. Bố mẹ nhớ nghỉ ngơi và uống nước nhé.',
          category: 'custom',
        }
      : {
          title: 'Mẹ đã hoàn thành các việc hôm nay',
          timeHint: 'Nghỉ ngơi',
          detail: 'Nghỉ ngơi, ngủ đủ giấc. Ra máu, đau bụng dữ dội, thai đạp ít → gọi 115 hoặc đến viện ngay.',
          category: 'custom',
        };

  // Dọn dữ liệu ngày cũ
  pruneOldDays(st, today);
  saveStore(store);

  return { nextSpotlight, upcoming, completed };
}

export function toggleTimelineTaskDone(babyKey: string, taskId: string): boolean {
  const store = loadStore();
  const st = getBabyState(store, babyKey);
  const today = localDateKey();
  const map = st.doneByDate[today] ?? {};
  let nowDone: boolean;
  if (map[taskId]) {
    delete map[taskId];
    nowDone = false;
  } else {
    map[taskId] = new Date().toISOString();
    nowDone = true;
  }
  st.doneByDate[today] = map;
  saveStore(store);
  return nowDone;
}

function makeId(): string {
  const rnd = Math.random().toString(36).slice(2, 8);
  return `custom-${Date.now().toString(36)}-${rnd}`;
}

export function addCustomTimelineTask(
  babyKey: string,
  stage: TimelineStage,
  input: { title: string; plannedTimeHm: string; category: TimelineCategory; doctorNote?: string },
): TimelineTaskItem {
  const min = hmToMinutes(input.plannedTimeHm);
  const hm = min === null ? '09:00' : minutesToHm(min);
  const title = (input.title || '').trim().slice(0, 80) || 'Việc nhắc của mẹ';
  const note = input.doctorNote?.trim().slice(0, 200);
  const item: TimelineTaskItem = {
    id: makeId(),
    stage,
    title,
    subtitle: note ? `Ghi chú: ${note}` : 'Nhắc việc do bố mẹ tự đặt — lặp lại mỗi ngày.',
    timeLabel: hm,
    plannedTimeHm: hm,
    category: input.category,
    done: false,
    isCustom: true,
    ...(note ? { doctorNote: note } : {}),
  };
  const store = loadStore();
  const st = getBabyState(store, babyKey);
  st.custom.push(item);
  saveStore(store);
  return item;
}

export function removeCustomTimelineTask(babyKey: string, taskId: string): void {
  const store = loadStore();
  const st = getBabyState(store, babyKey);
  st.custom = st.custom.filter((c) => c.id !== taskId);
  for (const day of Object.keys(st.doneByDate)) {
    const map = st.doneByDate[day];
    if (map && map[taskId]) delete map[taskId];
  }
  saveStore(store);
}

// ───────────────────────── Nhắc chuông .ics ─────────────────────────

function icsEscape(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

function icsLocal(d: Date): string {
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}T${pad2(d.getHours())}${pad2(d.getMinutes())}00`;
}

function icsUtc(d: Date): string {
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}T${pad2(d.getUTCHours())}${pad2(
    d.getUTCMinutes(),
  )}${pad2(d.getUTCSeconds())}Z`;
}

/** Gấp dòng > 75 octet theo RFC 5545 (xấp xỉ theo ký tự). */
function icsFold(line: string): string {
  if (line.length <= 73) return line;
  const parts: string[] = [];
  let rest = line;
  parts.push(rest.slice(0, 73));
  rest = rest.slice(73);
  while (rest.length > 0) {
    parts.push(` ${rest.slice(0, 72)}`);
    rest = rest.slice(72);
  }
  return parts.join('\r\n');
}

export function buildIcsContent(task: { title: string; plannedTimeHm: string; detail?: string }, now: Date = new Date()): string {
  const min = hmToMinutes(task.plannedTimeHm) ?? minutesOfDay(now) + 5;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), Math.floor(min / 60), min % 60, 0, 0);
  if (start.getTime() <= now.getTime()) start.setDate(start.getDate() + 1);
  const end = new Date(start.getTime() + 15 * 60 * 1000);
  const uid = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}@pino.sansangdonbe`;
  const title = (task.title || 'Nhắc việc').trim();
  const desc = (task.detail || 'Nhắc từ app Sẵn Sàng Đón Bé').trim();

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//P-Ino//San Sang Don Be//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${icsUtc(now)}`,
    `DTSTART:${icsLocal(start)}`,
    `DTEND:${icsLocal(end)}`,
    `SUMMARY:${icsEscape(title)}`,
    `DESCRIPTION:${icsEscape(desc)}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsEscape(title)}`,
    'TRIGGER:-PT5M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(icsFold).join('\r\n') + '\r\n';
}

export function downloadIcsReminder(task: { title: string; plannedTimeHm: string; detail?: string }): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined' || typeof Blob === 'undefined') return;
  const content = buildIcsContent(task);
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const safeName =
    (task.title || 'nhac-viec')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[đĐ]/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'nhac-viec';
  const a = document.createElement('a');
  a.href = url;
  a.download = `pino-${safeName}.ics`;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1000);
}
