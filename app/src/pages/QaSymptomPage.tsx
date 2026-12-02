import React, { useState } from 'react';
import { api } from '../api/client';
import type { GenderTheme } from '../types';
import { getThemeTokens, IconPhoneCallBaloom } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { smartSearchSymptom, type SymptomSearchResult } from '../data/smartLookupEngine';

interface QaSymptomPageProps {
  ageWeeks: number;
  gender: GenderTheme;
  nightMode?: boolean;
  onOpen3D: (poseId: string) => void;
  onOpenSos: (scenarioId?: string) => void;
  onOpenTheoryLesson?: (theoryId: string) => void;
}

const QUICK_CHIPS = [
  { label: 'Trớ sữa sau bú', query: 'bé hay trớ sữa sau khi bú', img: '/images/app/baloom/sym-spitup.png' },
  { label: 'Bé bị sốt', query: 'bé bị sốt nóng đầu', img: '/images/app/baloom/sym-fever.png' },
  { label: 'Khò khè / nghẹt mũi', query: 'bé thở khò khè nghẹt mũi', img: '/images/app/baloom/sym-wheeze.png' },
  { label: 'Mẩn đỏ / chàm sữa', query: 'bé nổi mẩn đỏ rôm sảy chàm sữa', img: '/images/app/baloom/sym-rash.png' },
  { label: 'Táo bón / chậm đi tiêu', query: 'bé mấy ngày chưa đi ngoài táo bón', img: '/images/app/baloom/baloom-baby-check.png' },
  { label: 'Vàng da / rốn ướt', query: 'bé sơ sinh vàng da rốn ướt', img: '/images/app/baloom/item-thermometer.png' },
];

export const QaSymptomPage: React.FC<QaSymptomPageProps> = ({
  ageWeeks,
  gender,
  nightMode = false,
  onOpen3D,
  onOpenSos,
  onOpenTheoryLesson,
}) => {
  const t = getThemeTokens(gender);
  const [query, setQuery] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  const [localResult, setLocalResult] = useState<SymptomSearchResult | null>(null);
  const [aiResult, setAiResult] = useState<{
    tier: 'home' | 'see_doctor' | 'emergency';
    title: string;
    headline: string;
    actions: string[];
    redFlags: string[];
    mode: string;
    emergencyScenarioId?: string;
    source: string;
  } | null>(null);

  const reqIdRef = React.useRef(0);

  const handleRunConsult = async (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;
    const reqId = ++reqIdRef.current;
    setQuery(trimmed);

    const instant = smartSearchSymptom(trimmed, ageWeeks);
    setLocalResult(instant);
    setAiResult(null);

    setLoadingAi(true);
    try {
      const res = await api.checkSymptomAi({
        query: trimmed,
        stage: 'POSTPARTUM',
        ageWeeks,
      });
      if (reqId === reqIdRef.current) {
        setAiResult(res);
      }
    } catch {
      // Giữ kết quả cục bộ nếu mất mạng
    } finally {
      if (reqId === reqIdRef.current) {
        setLoadingAi(false);
      }
    }
  };

  const tierRank = { home: 0, see_doctor: 1, emergency: 2 } as const;
  const localTierMapped: 'home' | 'see_doctor' | 'emergency' =
    localResult?.level === 'emergency'
      ? 'emergency'
      : localResult?.level === 'see_doctor'
        ? 'see_doctor'
        : 'home';
  const effectiveTier: 'home' | 'see_doctor' | 'emergency' =
    aiResult && tierRank[aiResult.tier] >= tierRank[localTierMapped]
      ? aiResult.tier
      : localTierMapped;

  const displayTitle = aiResult?.title ?? localResult?.title;
  const displayHeadline = aiResult?.headline ?? localResult?.summary ?? '';
  const displayActions = aiResult?.actions?.length ? aiResult.actions : localResult?.homeCare ?? [];
  const displayRedFlags = aiResult?.redFlags?.length ? aiResult.redFlags : localResult?.seeDoctorWhen ?? [];

  // Phân biệt rõ: Trường hợp đi khám nhi ngay trong ngày (vd Phân trắng bạc) vs Trường hợp gọi xe cấp cứu 115 ngay lập tức (B2-03)
  const isSameDayClinicVisit =
    /khám nhi ngay trong (ngày|hôm nay)|kiểm tra gan mật/i.test(
      `${displayTitle ?? ''} ${displayHeadline} ${displayActions.join(' ')}`
    );
  const needsImmediate115 = effectiveTier === 'emergency' && !isSameDayClinicVisit;

  const modeBadge = isSameDayClinicVisit && effectiveTier === 'emergency'
    ? 'Cần đưa bé đi khám nhi ngay trong ngày'
    : needsImmediate115
      ? 'Cấp cứu y khoa — Gọi 115 ngay'
      : effectiveTier === 'see_doctor'
        ? 'Nên đưa bé đi khám bác sĩ nhi'
        : aiResult?.mode === 'nd100_notice' || localResult?.isNd100Notice
          ? 'Tuân thủ Nghị định 100/2014'
          : 'Hướng dẫn chăm sóc & theo dõi tại nhà';

  const renderResultCard = () => {
    if ((!localResult && !aiResult) || !displayTitle) return null;
    return (
      <div
        className="baloom-card baloom-surface p-4 border-2 space-y-2.5 panel-fade-in"
        style={{
          borderColor: needsImmediate115
            ? '#E85B78'
            : effectiveTier === 'see_doctor' || isSameDayClinicVisit
              ? nightMode
                ? '#A8772E'
                : '#F0B26A'
              : nightMode
                ? '#3B6F92'
                : '#9CD4EC',
        }}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span
            className="font-mali text-[10.5px] font-bold px-2.5 py-1 rounded-full text-white"
            style={{
              background: needsImmediate115
                ? '#D9385A'
                : effectiveTier === 'see_doctor' || isSameDayClinicVisit
                  ? '#B65A12'
                  : '#357CA3',
            }}
          >
            {modeBadge}
          </span>

          {needsImmediate115 && (
            <div className="flex items-center gap-1.5">
              <a
                href="tel:115"
                className="font-mali min-h-9 text-xs font-bold px-3 py-1 rounded-full bg-[#D9385A] text-white inline-flex items-center gap-1"
              >
                <IconPhoneCallBaloom className="w-3.5 h-3.5" />
                <span>Gọi 115</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenSos(aiResult?.emergencyScenarioId)}
                className="font-mali min-h-9 text-xs font-bold px-3 py-1 rounded-full bg-[#FFF0F3] text-[#C62849] border border-[#EC869E]"
              >
                Mở SOS →
              </button>
            </div>
          )}
        </div>

        <h3 className="font-mali text-base font-bold text-[#352F36] leading-snug">
          {displayTitle}
        </h3>
        <p className="text-xs font-semibold text-[#544A58] leading-relaxed">{displayHeadline}</p>

        {displayActions.length > 0 && (
          <div className="rounded-2xl p-3 bg-[#F6FAFD] border border-[#D4E8F5] space-y-1 text-xs">
            <div className="font-mali font-bold text-[#357CA3]">Việc cần làm:</div>
            <ul className="list-disc pl-4 space-y-0.5 text-[#433B47]">
              {displayActions.map((act) => (
                <li key={act}>{act}</li>
              ))}
            </ul>
          </div>
        )}

        {displayRedFlags.length > 0 && (
          <div className="rounded-2xl p-3 bg-[#FFF2F5] border border-[#F4BFCE] space-y-1.5 text-xs">
            <div className="font-mali font-bold text-[#C62849]">
              {isSameDayClinicVisit
                ? 'Chuyển cấp cứu (Gọi 115) ngay nếu kèm theo dấu hiệu nguy kịch:'
                : 'Đưa bé đi khám ngay nếu kèm theo:'}
            </div>
            <ul className="list-disc pl-4 space-y-0.5 text-[#663542]">
              {displayRedFlags.map((rf) => (
                <li key={rf}>{rf}</li>
              ))}
            </ul>
            {isSameDayClinicVisit && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenSos(aiResult?.emergencyScenarioId)}
                  className="font-mali text-[11px] font-bold px-3 py-1 rounded-full bg-white text-[#C62849] border border-[#EC869E]"
                >
                  Xem hướng dẫn xử lý cấp cứu SOS →
                </button>
              </div>
            )}
          </div>
        )}

        {query.toLowerCase().includes('trớ') && (
          <button
            type="button"
            onClick={() => onOpen3D('spitup_tilt')}
            className="font-mali text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C3E1F3]"
          >
            Xem mô hình 3D nghiêng bé khi trớ sữa →
          </button>
        )}

        <p className="text-[10.5px] text-[#8E8190]">
          Nguồn: {aiResult?.source ?? localResult?.source} · Không thay thế chẩn đoán trực tiếp của bác sĩ.
        </p>
      </div>
    );
  };

  return (
    <div className="nm-scope px-4 pt-2 pb-12 space-y-3.5">
      <div className="baloom-card baloom-surface p-4 border border-[#F0DFEB] space-y-3">
        <div>
          <h2 className="font-mali text-sm font-bold" style={{ color: nightMode ? '#EDF1FA' : t.labelColor }}>
            Tra cứu triệu chứng thường gặp ở bé
          </h2>
          <p className="text-[11px] baloom-subtext text-[#756A78]">
            Chọn nhanh biểu hiện bên dưới hoặc nhập mô tả (có bộ lọc an toàn y khoa, không tự kê liều thuốc)
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => void handleRunConsult(chip.query)}
              className="min-h-[76px] rounded-2xl p-2 bg-[#FCFAF2] border border-[#EFE2EC] flex flex-col items-center text-center gap-1 active:scale-95 transition-transform"
            >
              <SmartIllustration
                src={chip.img}
                fallbackSrc="/images/app/baloom/baloom-baby-check.png"
                alt={chip.label}
                className="illus-frame w-11 h-11 rounded-xl object-contain bg-[#FCFAF2]"
              />
              <span className="font-mali text-[10.5px] font-bold text-[#443B47] leading-tight">
                {chip.label}
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleRunConsult(query);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập triệu chứng (vd: bé nấc cụt, vặn mình...)"
            className="baloom-input flex-1 px-3 py-2 text-xs text-[#352F36]"
          />
          <button
            type="submit"
            disabled={loadingAi}
            className="font-mali min-h-10 px-3.5 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95 transition-transform flex-shrink-0"
            style={{ background: t.ctaGradient }}
          >
            {loadingAi ? 'Đang tra...' : 'Tra cứu'}
          </button>
        </form>
      </div>

      {renderResultCard()}

      {onOpenTheoryLesson && (
        <button
          type="button"
          onClick={() => onOpenTheoryLesson('th_stool_colors')}
          className="baloom-card baloom-surface w-full min-h-11 px-3 py-2.5 border border-[#CBE4F4] text-left font-mali text-xs font-bold leading-snug text-[#357CA3] active:scale-95 transition-transform"
        >
          Phân bé có màu lạ? Mở bảng 6 màu phân &amp; bài học →
        </button>
      )}
    </div>
  );
};
