import type { EmergencyContact } from '../types';

/** Chip gợi ý nhanh cho ô "Mối quan hệ / Vai trò" (người dùng vẫn tự gõ sửa được). */
export const RELATION_SUGGESTIONS = ['Chồng', 'Vợ', 'Bà nội', 'Bà ngoại', 'Bác sĩ', 'Bệnh viện'];

/**
 * Tên hiển thị + tag mối quan hệ, không bao giờ lặp kiểu "Anh Minh (Anh Minh)".
 * - Có cả tên và quan hệ khác nhau → title = tên, tag = quan hệ.
 * - Chỉ có 1 trong 2 (hoặc trùng nhau) → chỉ title.
 */
export function getContactLabel(c: Pick<EmergencyContact, 'name' | 'relation'>): {
  title: string;
  tag: string | null;
} {
  const name = (c.name ?? '').trim();
  const relation = (c.relation ?? '').trim();
  if (!name) return { title: relation || 'Người thân', tag: null };
  if (!relation || relation.toLowerCase() === name.toLowerCase()) return { title: name, tag: null };
  return { title: name, tag: relation };
}
