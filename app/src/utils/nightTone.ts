/**
 * Bảng màu Night Mode dùng chung cho các màu đặt inline (style={{...}}).
 * Màu đặt bằng class Tailwind (text-[#...], bg-[#...], border-[#...]) được đổi tự động
 * trong khối `.night-mode .nm-scope` của index.css; file này lo phần inline còn lại.
 * Mọi cặp chữ/nền ở đây đạt tương phản ≥ 7:1 để đọc được lúc 2h sáng.
 */
export const NIGHT = {
  page: '#141926',
  surface: '#1E2538',
  raised: '#252E45',
  border: '#34405E',
  text: '#EDF1FA',
  body: '#CBD5E1',
  muted: '#A9B4CC',
} as const;

export interface TonePalette {
  bg: string;
  border: string;
  fg: string;
}

export const NIGHT_TONES = {
  red: { bg: '#3A2131', border: '#7A3A4E', fg: '#FFB3C2' },
  pink: { bg: '#3A2236', border: '#74405E', fg: '#F5B3D1' },
  amber: { bg: '#373020', border: '#6E5A2A', fg: '#F2D58A' },
  green: { bg: '#173A30', border: '#2F6E57', fg: '#8FE3C0' },
  blue: { bg: '#1B2E46', border: '#30597A', fg: '#9CD2F2' },
  neutral: { bg: '#252E45', border: '#3A4560', fg: '#CBD5E1' },
} as const satisfies Record<string, TonePalette>;

export type ToneName = keyof typeof NIGHT_TONES;

/** Ban ngày giữ bảng màu gốc, ban đêm đổi sang tông đêm cùng ý nghĩa. */
export function toneFor(night: boolean, day: TonePalette, tone: ToneName): TonePalette {
  return night ? NIGHT_TONES[tone] : day;
}

/** Chọn 1 giá trị theo chế độ ngày/đêm. */
export function pickNight<T>(night: boolean, day: T, nightValue: T): T {
  return night ? nightValue : day;
}

/** Ô chọn (chip) chưa bật: nền trắng ban ngày → nền nổi ban đêm. */
export function idleChip(night: boolean, day: { bg: string; fg: string; border: string }) {
  return night ? { bg: NIGHT.raised, fg: NIGHT.body, border: NIGHT_TONES.neutral.border } : day;
}
