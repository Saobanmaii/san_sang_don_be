import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import type { GenderTheme } from '../types';
import { getThemeTokens } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import {
  FOOD_SAFETY_ITEMS,
  PREGNANCY_MENUS,
  type FoodCategory,
} from '../data/pregnancyData';
import { smartSearchPregnancyFood, type FoodSearchResult } from '../data/smartLookupEngine';

interface PregnancyFoodPageProps {
  pregnancyWeek: number;
  gender: GenderTheme;
  initialSubTab?: 'menu' | 'safety';
}

const CATEGORY_LABELS: { id: 'all' | FoodCategory; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'fruit', label: 'Trái cây' },
  { id: 'protein', label: 'Hải sản & thịt' },
  { id: 'drink', label: 'Đồ uống' },
  { id: 'veggie', label: 'Rau & gia vị' },
  { id: 'medicine', label: 'Thuốc' },
];

const SAMPLE_AI_FOOD_QUERIES = [
  'Cá hồi áp chảo',
  'Rau ngót sống',
  'Nước dừa tươi',
  'Trà sữa trân châu',
  'Ốc luộc sả',
  'Đu đủ xanh',
];

export const PregnancyFoodPage: React.FC<PregnancyFoodPageProps> = ({
  pregnancyWeek,
  gender,
  initialSubTab = 'safety',
}) => {
  const t = getThemeTokens(gender);
  const [subTab, setSubTab] = useState<'menu' | 'safety'>(initialSubTab);
  const [menuIdx, setMenuIdx] = useState(0);

  const [category, setCategory] = useState<'all' | FoodCategory>('all');
  const [query, setQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [localConsult, setLocalConsult] = useState<FoodSearchResult | null>(null);
  const [aiConsult, setAiConsult] = useState<{
    level: 'safe' | 'caution' | 'avoid';
    title: string;
    summary: string;
    preparationTip: string;
    mode: string;
    source: string;
  } | null>(null);
  const foodReqIdRef = React.useRef(0);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const trimester = pregnancyWeek <= 13 ? 1 : pregnancyWeek <= 27 ? 2 : 3;
  const trimesterMenus = useMemo(
    () => PREGNANCY_MENUS.filter((m) => m.trimester === trimester),
    [trimester]
  );
  const currentMenu = trimesterMenus[menuIdx % Math.max(1, trimesterMenus.length)] ?? PREGNANCY_MENUS[0];

  const filteredStatic = useMemo(() => {
    return FOOD_SAFETY_ITEMS.filter((it) => {
      if (category !== 'all' && it.category !== category) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return it.name.toLowerCase().includes(q) || it.reason.toLowerCase().includes(q);
    });
  }, [category, query]);

  const handleAskFoodAi = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;
    const reqId = ++foodReqIdRef.current;
    setQuery(trimmed);

    // 1. Tra cứu thông minh tiếng Việt mở rộng 0ms (chạy ngay cả khi offline)
    const instant = smartSearchPregnancyFood(trimmed, pregnancyWeek);
    setLocalConsult(instant);
    setAiConsult(null);

    // 2. Gọi Backend AI Gemini (với guardrail y khoa) để trả lời mọi món ăn tự do
    setAiLoading(true);
    try {
      const res = await api.checkFoodAi(trimmed, pregnancyWeek);
      if (reqId === foodReqIdRef.current) {
        setAiConsult(res);
      }
    } catch {
      // Giữ nguyên kết quả instant của kho thông minh nếu mất mạng
    } finally {
      if (reqId === foodReqIdRef.current) {
        setAiLoading(false);
      }
    }
  };

  const foodRiskRank = { safe: 0, caution: 1, avoid: 2 } as const;
  const activeConsult = useMemo(() => {
    if (localConsult?.found && aiConsult) {
      const saferLevel =
        foodRiskRank[localConsult.level] >= foodRiskRank[aiConsult.level]
          ? localConsult.level
          : aiConsult.level;
      return { ...aiConsult, level: saferLevel };
    }
    return aiConsult ?? (localConsult?.found ? localConsult : null);
  }, [aiConsult, localConsult]);
  const levelBadge = (lv: 'safe' | 'caution' | 'avoid') => {
    if (lv === 'safe') return { label: 'Ăn tốt (Nấu chín)', bg: '#EDF9F4', border: '#9ADBC0', color: '#217856', dot: '#2EA378' };
    if (lv === 'caution') return { label: 'Ăn vừa phải / Lưu ý', bg: '#FFF9EA', border: '#F2D28B', color: '#96630E', dot: '#E09F24' };
    return { label: 'Nên kiêng / Tránh', bg: '#FFF0F3', border: '#F0A3B7', color: '#C62849', dot: '#D9385A' };
  };

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
      {/* Thanh chuyển 2 chế độ */}
      <div className="grid grid-cols-2 gap-1.5 bg-white baloom-surface p-1.5 rounded-full border border-[#EFE2EA] shadow-xs">
        <button
          type="button"
          onClick={() => setSubTab('safety')}
          className="font-mali py-2 px-3 rounded-full text-xs font-bold transition-all"
          style={{
            background: subTab === 'safety' ? t.ctaGradient : 'transparent',
            color: subTab === 'safety' ? '#FFFFFF' : '#736877',
          }}
        >
          Hỏi AI: Ăn được không?
        </button>
        <button
          type="button"
          onClick={() => setSubTab('menu')}
          className="font-mali py-2 px-3 rounded-full text-xs font-bold transition-all"
          style={{
            background: subTab === 'menu' ? t.ctaGradient : 'transparent',
            color: subTab === 'menu' ? '#FFFFFF' : '#736877',
          }}
        >
          Thực đơn Tuần {pregnancyWeek}
        </button>
      </div>

      {/* ==================== CHẾ ĐỘ 1: HỎI AI & TRA CỨU THÔNG MINH ĐỒ ĂN BẦU ==================== */}
      {subTab === 'safety' && (
        <div className="space-y-3.5 panel-fade-in">
          <div className="baloom-card baloom-surface p-4 border border-[#F0DFEB] space-y-3">
            <div className="flex items-center gap-3">
              <SmartIllustration
                src="/images/app/baloom/food-preg-safety.png"
                fallbackSrc="/images/app/baloom/baloom-pregnant-mom.png"
                alt="Tra cứu đồ ăn mẹ bầu"
                className="w-20 h-16 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E5ED] flex-shrink-0"
              />
              <div>
                <h2 className="font-mali text-sm font-bold" style={{ color: t.labelColor }}>
                  Hỏi AI bất kỳ món ăn / đồ uống nào
                </h2>
                <p className="text-[11px] baloom-subtext text-[#736877] leading-snug">
                  Tự phân biệt sống/tái với nấu chín &amp; lưu ý theo tuần thai {pregnancyWeek}
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleAskFoodAi(query);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Gõ món mẹ muốn ăn: lẩu cay, ốc luộc, sầu riêng, trà hoa cúc..."
                className="baloom-input flex-1 px-3 py-2 text-xs text-[#352F36]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="font-mali px-3.5 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95 flex-shrink-0"
                style={{ background: t.ctaGradient }}
              >
                {aiLoading ? 'Đang hỏi...' : 'Hỏi AI'}
              </button>
            </form>

            {/* Gợi ý hỏi nhanh 1 chạm */}
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_AI_FOOD_QUERIES.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => void handleAskFoodAi(sample)}
                  className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FCFAF2] text-[#5C5160] border border-[#EADCE5] active:scale-95"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* KẾT QUẢ TƯ VẤN TỪ AI / KHO TRA CỨU THÔNG MINH */}
          {activeConsult && (
            <div
              className="baloom-card baloom-surface p-4 border-2 space-y-2 panel-fade-in"
              style={{
                borderColor: levelBadge(activeConsult.level).border,
                background: levelBadge(activeConsult.level).bg,
              }}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className="font-mali text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white"
                  style={{ background: levelBadge(activeConsult.level).dot }}
                >
                  {levelBadge(activeConsult.level).label}
                </span>
                <span className="font-mali text-[10.5px] font-bold text-[#6A5F6E]">
                  {aiConsult?.mode === 'ai_guarded'
                    ? 'AI Gemini (đã qua bộ lọc an toàn)'
                    : '✓ Kho dinh dưỡng đã kiểm duyệt'}
                </span>
              </div>
              <h3 className="font-mali text-base font-bold text-[#352F36]">{activeConsult.title}</h3>
              <p className="text-xs font-semibold text-[#473E4B] leading-relaxed">{activeConsult.summary}</p>
              {activeConsult.preparationTip && (
                <div className="rounded-xl p-2.5 bg-white/85 border border-black/5 text-xs text-[#355E75] font-semibold">
                  Cách ăn an toàn: {activeConsult.preparationTip}
                </div>
              )}
              <div className="text-[10px] text-[#7D7180]">Nguồn: {activeConsult.source}</div>
            </div>
          )}

          {/* Bộ lọc nhanh danh sách 18 món phổ biến */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_LABELS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className="font-mali text-[11.5px] font-bold px-3 py-1.5 rounded-full border active:scale-95"
                style={{
                  background: category === cat.id ? '#4B96BD' : '#FFFFFF',
                  color: category === cat.id ? '#FFFFFF' : '#5D5260',
                  borderColor: category === cat.id ? 'transparent' : '#ECE0E9',
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredStatic.map((item) => {
              const st = levelBadge(item.level);
              return (
                <div
                  key={item.id}
                  className="baloom-card baloom-surface p-3 border flex items-start justify-between gap-2.5"
                  style={{ borderColor: st.border }}
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block flex-shrink-0"
                        style={{ backgroundColor: st.dot }}
                      />
                      <span className="font-mali text-xs font-bold text-[#352F36]">{item.name}</span>
                    </div>
                    <p className="text-[11.5px] baloom-subtext text-[#5E5462] leading-snug">{item.reason}</p>
                  </div>
                  <span
                    className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                    style={{ background: st.bg, color: st.color }}
                  >
                    {item.level === 'safe' ? 'Ăn tốt' : item.level === 'caution' ? 'Lưu ý' : 'Kiêng'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== CHẾ ĐỘ 2: HÔM NAY ĂN GÌ (CÓ TRANH MÂM CƠM BALOOM MỚI) ==================== */}
      {subTab === 'menu' && (
        <div className="space-y-3.5 panel-fade-in">
          <div className="tilted-card-wrap">
            <div className="tilted-backing tilted-backing-left" style={{ background: t.tiltedGradientA }} />
            <div className="baloom-card baloom-surface p-4 border border-[#F0DFEB] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mali text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F6] text-[#C95A8A]">
                  {currentMenu.focusBadge}
                </span>
                <button
                  type="button"
                  onClick={() => setMenuIdx((i) => i + 1)}
                  className="font-mali text-xs font-bold px-3 py-1 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C6E2F3] active:scale-95"
                >
                  Đổi thực đơn khác ↻
                </button>
              </div>

              <div className="bg-[#FCFAF2] rounded-2xl p-2.5 flex justify-center border border-[#F0E4EC]">
                <SmartIllustration
                  src="/images/app/baloom/food-preg-plate.png"
                  fallbackSrc="/images/app/baloom/baloom-pregnant-mom.png"
                  alt="Mâm cơm mẹ bầu Việt Nam"
                  className="w-56 h-36 object-contain"
                />
              </div>

              <div className="space-y-2 text-xs">
                <div className="rounded-xl p-2.5 bg-[#FFF8FB] border border-[#F4D9E7]">
                  <strong className="font-mali text-[#C95A8A]">Bữa sáng:</strong> {currentMenu.breakfast}
                </div>
                <div className="rounded-xl p-2.5 bg-[#F4FAFE] border border-[#CFE6F5]">
                  <strong className="font-mali text-[#357CA3]">Bữa trưa:</strong> {currentMenu.lunch}
                </div>
                <div className="rounded-xl p-2.5 bg-[#FFFDF4] border border-[#F2E2B6]">
                  <strong className="font-mali text-[#A67118]">Bữa phụ chiều:</strong> {currentMenu.snack}
                </div>
                <div className="rounded-xl p-2.5 bg-[#F7F3FA] border border-[#DFD0EC]">
                  <strong className="font-mali text-[#7A5285]">Bữa tối:</strong> {currentMenu.dinner}
                </div>
              </div>

              <p className="text-[11.5px] text-[#665B6A] bg-[#FCFAF2] rounded-xl p-2.5 border border-[#EDE1EA]">
                Lưu ý: {currentMenu.note}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
