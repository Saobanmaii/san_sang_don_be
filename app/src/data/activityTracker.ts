import type { ActivityLogEntry, ActivityType } from '../types';

const STORAGE_KEY = 'pino_activity_logs_v1';

export interface ActivityButtonDef {
  type: ActivityType;
  label: string;
  shortLabel: string;
  bg: string;
  color: string;
  border: string;
}

export function getBabyKey(babyName: string, birthDate: string): string {
  return `${birthDate || 'unknown'}::${(babyName || 'be').trim().toLowerCase()}`;
}

export function getAgeActivityButtons(ageWeeks: number): ActivityButtonDef[] {
  const base: ActivityButtonDef[] = [
    { type: 'feed', label: ageWeeks >= 52 ? 'Bữa ăn' : 'Cữ bú', shortLabel: ageWeeks >= 52 ? '+ Bữa' : '+ Bú', bg: '#FFF0F6', color: '#C95A8A', border: '#F5C8DD' },
    { type: 'sleep', label: 'Giấc ngủ', shortLabel: '+ Ngủ', bg: '#EBF6FC', color: '#3E7FA3', border: '#C2E2F4' },
  ];
  if (ageWeeks < 52) {
    base.push({ type: 'diaper', label: 'Thay tã', shortLabel: '+ Tã', bg: '#F4EEF7', color: '#86537C', border: '#E1CBE8' });
  }
  // Ăn dặm từ đủ 6 tháng (26 tuần), không sớm hơn: khuyến nghị WHO/Bộ Y tế và tinh thần NĐ 100/2014
  if (ageWeeks >= 26 && ageWeeks < 52) {
    base.push({ type: 'solid', label: 'Ăn dặm', shortLabel: '+ Dặm', bg: '#FFF6E6', color: '#B37317', border: '#F4D8A3' });
  }
  return base;
}

export function loadAllActivityLogs(): ActivityLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ActivityLogEntry[]) : [];
  } catch {
    return [];
  }
}

const listeners = new Set<() => void>();

/**
 * Các tab được giữ mount cùng lúc nên Trang chủ, Dỗ Bé, Lộ trình phải nghe thay đổi để không hiện số cũ.
 * Trả về hàm hủy đăng ký (dùng thẳng trong useEffect).
 */
export function subscribeActivity(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function saveAllActivityLogs(logs: ActivityLogEntry[]): void {
  try {
    // Giữ tối đa 200 bản ghi gần nhất để nhẹ localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs.slice(-200)));
  } catch {
    // ignore quota errors
  }
  listeners.forEach((fn) => fn());
}

export function appendActivityLog(babyKey: string, type: ActivityType, note?: string): ActivityLogEntry {
  const entry: ActivityLogEntry = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    babyKey,
    type,
    timestampIso: new Date().toISOString(),
    ...(note ? { note } : {}),
  };
  const next = [...loadAllActivityLogs(), entry];
  saveAllActivityLogs(next);
  return entry;
}

/** Tên theo đề v4, cùng hành vi với appendActivityLog. */
export const logActivity = appendActivityLog;

/** Bỏ lượt ghi gần nhất của bé này (không đụng bé khác). Trả về lượt đã bỏ, hoặc null nếu không có. */
export function undoLastActivity(babyKey: string): ActivityLogEntry | null {
  const all = loadAllActivityLogs();
  for (let i = all.length - 1; i >= 0; i--) {
    if (all[i].babyKey === babyKey) {
      const removed = all[i];
      saveAllActivityLogs([...all.slice(0, i), ...all.slice(i + 1)]);
      return removed;
    }
  }
  return null;
}

/** Ngày theo giờ máy. KHÔNG dùng toISOString().slice(0, 10): đó là giờ UTC, ở Việt Nam "hôm nay" sẽ đổi lúc 7h sáng. */
export function localDateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

/** Quá mốc này coi như bố mẹ ngừng ghi, không phải bé ngừng bú. */
const STALE_MINUTES = 12 * 60;
export const HUNGRY_FIRST_MINUTES = 150;

export function removeActivityLogById(entryId: string): void {
  const next = loadAllActivityLogs().filter((e) => e.id !== entryId);
  saveAllActivityLogs(next);
}

export interface TodayActivitySummary {
  counts: Record<ActivityType, number>;
  lastFeedMinutesAgo: number | null;
  lastSleepMinutesAgo: number | null;
  lastDiaperMinutesAgo: number | null;
  lastEntry: ActivityLogEntry | null;
  headline: string;
  diaperGentleQuestion: string | null;
  suggestHungryFirst: boolean;
}

export function formatMinutesAgo(mins: number): string {
  if (mins < 1) return 'vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m > 0 ? `${h} giờ ${m} phút trước` : `${h} giờ trước`;
}

export function getTodayActivitySummary(babyKey: string, ageWeeks: number): TodayActivitySummary {
  const all = loadAllActivityLogs().filter((e) => e.babyKey === babyKey);
  const todayStr = localDateKey(new Date());
  const todayLogs = all.filter((e) => localDateKey(new Date(e.timestampIso)) === todayStr);

  const counts: Record<ActivityType, number> = { feed: 0, sleep: 0, diaper: 0, solid: 0 };
  for (const log of todayLogs) {
    counts[log.type] = (counts[log.type] || 0) + 1;
  }

  const nowMs = Date.now();
  // Ăn dặm cũng là một bữa: vừa ăn dặm xong thì không gợi ý "Bụng đói?"
  const lastFeed = [...all].reverse().find((e) => e.type === 'feed' || e.type === 'solid');
  const lastSleep = [...all].reverse().find((e) => e.type === 'sleep');
  const lastDiaper = [...all].reverse().find((e) => e.type === 'diaper');
  const lastEntry = todayLogs.length > 0 ? todayLogs[todayLogs.length - 1] : null;

  const minutesAgo = (entry: ActivityLogEntry | undefined): number | null => {
    if (!entry) return null;
    const mins = Math.max(0, Math.floor((nowMs - new Date(entry.timestampIso).getTime()) / 60000));
    return mins <= STALE_MINUTES ? mins : null;
  };
  const lastFeedMinutesAgo = minutesAgo(lastFeed);
  const lastSleepMinutesAgo = minutesAgo(lastSleep);
  const lastDiaperMinutesAgo = minutesAgo(lastDiaper);

  const feedWord = ageWeeks >= 52 || lastFeed?.type === 'solid' ? 'Bữa gần nhất' : 'Cữ bú cuối';
  const parts: string[] = [];
  if (lastFeedMinutesAgo !== null) {
    parts.push(`${feedWord} ${formatMinutesAgo(lastFeedMinutesAgo)}`);
  } else {
    parts.push(ageWeeks >= 52 ? 'Chưa ghi bữa ăn gần đây' : 'Chưa ghi cữ bú gần đây');
  }
  if (ageWeeks < 52 && counts.diaper > 0) {
    parts.push(`${counts.diaper} tã hôm nay`);
  }
  if (counts.sleep > 0) {
    parts.push(`${counts.sleep} giấc ngủ`);
  }

  // Không ghi không đồng nghĩa bé không tè — chỉ hỏi nhẹ nếu hôm nay bố mẹ CÓ ghi việc khác,
  // đã quá trưa mà chưa có lượt tã nào. Người không dùng tính năng này thì không bị hỏi.
  const curHour = new Date().getHours();
  const diaperGentleQuestion =
    ageWeeks < 52 && todayLogs.length > 0 && counts.diaper === 0 && curHour >= 12
      ? 'Hôm nay bạn chưa ghi lượt thay tã nào — bạn chưa ghi hay bé chưa đi tè?'
      : null;

  // Nếu cữ bú cuối cách >= 150 phút (2,5 giờ), gợi ý ưu tiên kiểm tra "Bụng đói?" ở Tab Dỗ Bé (sau lớp Cờ đỏ)
  const suggestHungryFirst = lastFeedMinutesAgo !== null && lastFeedMinutesAgo >= HUNGRY_FIRST_MINUTES;

  return {
    counts,
    lastFeedMinutesAgo,
    lastSleepMinutesAgo,
    lastDiaperMinutesAgo,
    lastEntry,
    headline: parts.join(' · '),
    diaperGentleQuestion,
    suggestHungryFirst,
  };
}

/** Tên theo đề v4, cùng kết quả với getTodayActivitySummary (câu tóm tắt nằm ở field headline). */
export const getTodaySummary = getTodayActivitySummary;
