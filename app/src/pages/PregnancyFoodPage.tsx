import React, { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import type { GenderTheme } from '../types';
import { getThemeTokens } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { PREGNANCY_MENUS } from '../data/pregnancyData';
import { smartSearchPregnancyFood, type FoodSearchResult } from '../data/smartLookupEngine';
import { NIGHT, NIGHT_TONES } from '../utils/nightTone';

interface PregnancyFoodPageProps {
  pregnancyWeek: number;
  gender: GenderTheme;
  nightMode?: boolean;
  initialSubTab?: 'menu' | 'safety';
  onOpenTheoryLesson?: (theoryId: string) => void;
}

export const PregnancyFoodPage: React.FC<PregnancyFoodPageProps> = ({
  pregnancyWeek,
  gender,
  nightMode = false,
  initialSubTab = 'safety',
  onOpenTheoryLesson,
}) => {
  const t = getThemeTokens(gender);
  const [subTab, setSubTab] = useState<'menu' | 'safety'>(initialSubTab);
  const [menuIdx, setMenuIdx] = useState(0);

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
    if (localConsult?.found && (
      !aiConsult || localConsult.isNd100Notice || foodRiskRank[localConsult.level] > foodRiskRank[aiConsult.level]
    )) {
      return localConsult;
    }
    return aiConsult;
  }, [aiConsult, localConsult]);
  // Nền + viền theo mức (ban đêm dùng tông đêm cùng ý nghĩa; chấm/nhãn đậm giữ nguyên)
  const levelBadge = (lv: 'safe' | 'caution' | 'avoid') => {
    if (lv === 'safe') {
      return nightMode
        ? { label: 'Ăn tốt', bg: NIGHT_TONES.green.bg, border: NIGHT_TONES.green.border, dot: '#247A59' }
        : { label: 'Ăn tốt', bg: '#EDF9F4', border: '#9ADBC0', dot: '#247A59' };
    }
    if (lv === 'caution') {
      const label = 'Ăn vừa phải · Lưu ý cách chế biến';
      return nightMode
        ? { label, bg: NIGHT_TONES.amber.bg, border: NIGHT_TONES.amber.border, dot: '#9A5B00' }
        : { label, bg: '#FFF9EA', border: '#F2D28B', dot: '#9A5B00' };
    }
    const label = 'Nên kiêng / Tránh trong thai kỳ';
    return nightMode
      ? { label, bg: NIGHT_TONES.red.bg, border: NIGHT_TONES.red.border, dot: '#D9385A' }
      : { label, bg: '#FFF0F3', border: '#F0A3B7', dot: '#D9385A' };
  };
  const idleTabColor = nightMode ? NIGHT.body : '#736877';

  return (
    <div className="nm-scope px-4 pt-2 pb-12 space-y-4">
      {/* Thanh chuyển 2 chế độ */}
      <div className="grid grid-cols-2 gap-1.5 bg-white baloom-surface p-1.5 rounded-full border border-[#EFE2EA] shadow-xs">
        <button
          type="button"
          onClick={() => setSubTab('safety')}
          className="font-mali min-h-10 py-2 px-3 rounded-full text-xs font-bold transition-[background,color] duration-200"
          style={{
            background: subTab === 'safety' ? t.ctaGradient : 'transparent',
            color: subTab === 'safety' ? '#FFFFFF' : idleTabColor,
          }}
        >
          Tra cứu món ăn
        </button>
        <button
          type="button"
          onClick={() => setSubTab('menu')}
          className="font-mali min-h-10 py-2 px-3 rounded-full text-xs font-bold transition-[background,color] duration-200"
          style={{
            background: subTab === 'menu' ? t.ctaGradient : 'transparent',
            color: subTab === 'menu' ? '#FFFFFF' : idleTabColor,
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
                className="illus-frame w-20 h-16 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E5ED] flex-shrink-0"
              />
              <div className="min-w-0">
                <h2 className="font-mali text-sm font-bold" style={{ color: nightMode ? NIGHT.text : t.labelColor }}>
                  Kiểm tra món ăn &amp; đồ uống cho mẹ bầu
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
                placeholder="Gõ món cần tra: lẩu cay, ốc luộc..."
                className="baloom-input flex-1 px-3 py-2 text-xs text-[#352F36]"
              />
              <button
                type="submit"
                disabled={aiLoading}
                className="font-mali min-h-10 px-3.5 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95 transition-transform flex-shrink-0"
                style={{ background: t.ctaGradient }}
              >
                {aiLoading ? 'Đang tra cứu...' : 'Tra cứu'}
              </button>
            </form>
          </div>

          {/* KẾT QUẢ TƯ VẤN TỪ AI / KHO TRA CỨU THÔNG MINH */}
          {activeConsult && (
            <div
              data-night-tint
              className="baloom-card baloom-surface p-4 border-2 space-y-2 panel-fade-in"
              style={{
                borderColor: levelBadge(activeConsult.level).border,
                background: levelBadge(activeConsult.level).bg,
              }}
            >
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span
                  className="font-mali text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white"
                  style={{ background: levelBadge(activeConsult.level).dot }}
                >
                  {'isNd100Notice' in activeConsult && activeConsult.isNd100Notice
                    ? 'Thông tin theo Nghị định 100/2014'
                    : levelBadge(activeConsult.level).label}
                </span>
                {activeConsult.preparationTip && (
                  <span className="text-xs font-semibold leading-snug text-[#355E75]">
                    {activeConsult.preparationTip}
                  </span>
                )}
              </div>
              <h3 className="font-mali text-base font-bold text-[#352F36]">{activeConsult.title}</h3>
              <p className="text-xs font-semibold text-[#473E4B] leading-relaxed">{activeConsult.summary}</p>
              <div className="text-[10px] text-[#7D7180]">
                Nguồn: {activeConsult.source}
                {'mode' in activeConsult && activeConsult.mode === 'ai_guarded' && ' · AI Gemini (đã qua bộ lọc an toàn)'}
              </div>
            </div>
          )}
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
                  className="font-mali min-h-9 text-xs font-bold px-3 py-1 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C6E2F3] active:scale-95 transition-transform flex-shrink-0"
                >
                  Đổi thực đơn khác ↻
                </button>
              </div>

              <div className="illus-frame bg-[#FCFAF2] rounded-2xl p-2.5 flex justify-center border border-[#F0E4EC]">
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

      {onOpenTheoryLesson && (
        <button
          type="button"
          onClick={() => onOpenTheoryLesson('th_nutrition_iron_calcium')}
          className="baloom-card baloom-surface w-full min-h-11 px-3 py-2.5 border border-[#CBE4F4] text-left font-mali text-xs font-bold leading-snug text-[#357CA3] active:scale-95 transition-transform"
        >
          Xem bài Dinh dưỡng thai kỳ &amp; Sắt–Canxi →
        </button>
      )}
    </div>
  );
};
