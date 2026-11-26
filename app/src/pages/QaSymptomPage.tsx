import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { GenderTheme, NormalityCheckResponse } from '../types';
import { getThemeTokens, IconPhoneCallBaloom } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { smartSearchSymptom, type SymptomSearchResult } from '../data/smartLookupEngine';

interface QaSymptomPageProps {
  ageWeeks: number;
  gender: GenderTheme;
  onOpen3D: (poseId: string) => void;
  onOpenSos: (scenarioId?: string) => void;
}

const STOOL_SWATCHES: {
  id: string;
  name: string;
  hex: string;
  urgent: boolean;
  query: string;
  shortVerdict: string;
}[] = [
  {
    id: 'mustard',
    name: 'Vàng mù tạt (hoa cải)',
    hex: '#E6B83A',
    urgent: false,
    query: 'bé đi phân vàng hoa cải mù tạt',
    shortVerdict: 'Bình thường tốt ở bé bú mẹ hoàn toàn.',
  },
  {
    id: 'green',
    name: 'Xanh rêu / xanh lá',
    hex: '#6C9B5E',
    urgent: false,
    query: 'bé đi phân xanh rêu',
    shortVerdict: 'Thường lành tính (bú nhiều sữa đầu hoặc sắt). Đi khám nếu kèm sốt/nhầy máu.',
  },
  {
    id: 'brown',
    name: 'Nâu vàng sệt',
    hex: '#9E7347',
    urgent: false,
    query: 'bé đi phân nâu vàng sệt',
    shortVerdict: 'Bình thường khi bé bắt đầu ăn dặm hoặc tiêu hóa ổn định.',
  },
  {
    id: 'white',
    name: 'Trắng bạc / phấn trắng',
    hex: '#ECEAE4',
    urgent: true,
    query: 'bé đi phân trắng bạc nhạt màu',
    shortVerdict: 'CỜ ĐỎ: Nghi tắc đường mật bẩm sinh — Đưa bé đi bệnh viện nhi ngay trong ngày!',
  },
  {
    id: 'red',
    name: 'Đỏ tươi / lẫn tia máu',
    hex: '#D64550',
    urgent: true,
    query: 'bé đi phân có máu đỏ tươi',
    shortVerdict: 'CỜ ĐỎ: Cảnh báo lồng ruột, nhiễm khuẩn hoặc dị ứng đạm — Đi khám cấp cứu ngay!',
  },
  {
    id: 'black',
    name: 'Đen hắc ín (bé > 5 ngày)',
    hex: '#363338',
    urgent: true,
    query: 'bé đi phân đen sau tuần đầu',
    shortVerdict: 'CỜ ĐỎ (nếu qua giai đoạn phân su 3–5 ngày đầu): Cần đi viện kiểm tra xuất huyết tiêu hóa!',
  },
];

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
  onOpen3D,
  onOpenSos,
}) => {
  const t = getThemeTokens(gender);
  const [query, setQuery] = useState('');
  const [selectedStoolId, setSelectedStoolId] = useState<string>('mustard');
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

  const [normality, setNormality] = useState<NormalityCheckResponse | null>(null);
  const reqIdRef = React.useRef(0);

  useEffect(() => {
    void api.getNormalityCheck(ageWeeks).then(setNormality).catch(() => {});
  }, [ageWeeks]);

  const handleRunConsult = async (rawQuery: string, stoolId?: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed && !stoolId) return;
    const reqId = ++reqIdRef.current;
    setQuery(trimmed);

    // 1. Chạy tức thì 0ms bằng Tra cứu thông minh tiếng Việt cục bộ (luôn có kết quả kể cả offline)
    const instant = smartSearchSymptom(trimmed || STOOL_SWATCHES.find((s) => s.id === stoolId)?.query || '', ageWeeks, stoolId);
    setLocalResult(instant);
    setAiResult(null);

    // 2. Gọi song song Backend AI Hybrid (Gemini API + Guardrail cứng) để bổ sung tư vấn sâu
    setLoadingAi(true);
    try {
      const res = await api.checkSymptomAi({
        query: trimmed,
        stoolColor: stoolId,
        stage: 'POSTPARTUM',
        ageWeeks,
      });
      if (reqId === reqIdRef.current) {
        setAiResult(res);
      }
    } catch {
      // Nếu mất mạng thì giữ nguyên kết quả instant của smartLookupEngine!
    } finally {
      if (reqId === reqIdRef.current) {
        setLoadingAi(false);
      }
    }
  };

  const activeSwatch = STOOL_SWATCHES.find((s) => s.id === selectedStoolId) ?? STOOL_SWATCHES[0];

  const tierRank = { home: 0, see_doctor: 1, emergency: 2 } as const;
  const localTierMapped: 'home' | 'see_doctor' | 'emergency' =
    localResult?.level === 'emergency'
      ? 'emergency'
      : localResult?.level === 'see_doctor'
        ? 'see_doctor'
        : 'home';
  // Luôn lấy mức cảnh báo CAO HƠN giữa kho cục bộ và AI (AI không bao giờ được hạ cấp cờ đỏ!)
  const effectiveTier: 'home' | 'see_doctor' | 'emergency' =
    aiResult && tierRank[aiResult.tier] >= tierRank[localTierMapped]
      ? aiResult.tier
      : localTierMapped;
  const displayTitle = aiResult?.title ?? localResult?.title;
  const displayHeadline = aiResult?.headline ?? localResult?.summary;
  const displayActions = aiResult?.actions?.length ? aiResult.actions : localResult?.homeCare ?? [];
  const displayRedFlags = aiResult?.redFlags?.length ? aiResult.redFlags : localResult?.seeDoctorWhen ?? [];
  const modeBadge =
    aiResult?.mode === 'ai_guarded'
      ? 'Trợ lý AI Gemini (đã qua bộ lọc an toàn y khoa)'
      : aiResult?.mode === 'hard_redflag' || localResult?.isRedFlag
        ? 'Cảnh báo Cờ đỏ Y khoa'
        : aiResult?.mode === 'nd100_notice' || localResult?.isNd100Notice
          ? 'Tuân thủ Nghị định 100/2014'
          : 'Tra cứu thông minh đã kiểm duyệt';

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
      {/* 1. Ô HỎI AI & TRA CỨU THÔNG MINH TRIỆU CHỨNG */}
      <div className="baloom-card baloom-surface p-4 border border-[#F0DFEB] space-y-3">
        <div>
          <h2 className="font-mali text-sm font-bold" style={{ color: t.labelColor }}>
            Hỏi AI &amp; Tra cứu triệu chứng mọi lúc
          </h2>
          <p className="text-[11px] baloom-subtext text-[#756A78]">
            Kết hợp kho y khoa tiếng Việt tức thì &amp; AI Gemini có bộ lọc chặn liều thuốc
          </p>
        </div>

        {/* 6 Thẻ hình triệu chứng hay gặp 1 chạm */}
        <div className="grid grid-cols-3 gap-2">
          {QUICK_CHIPS.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => void handleRunConsult(chip.query)}
              className="rounded-2xl p-2 bg-[#FCFAF2] border border-[#EFE2EC] flex flex-col items-center text-center gap-1 active:scale-95 transition-transform"
            >
              <SmartIllustration
                src={chip.img}
                fallbackSrc="/images/app/baloom/baloom-baby-check.png"
                alt={chip.label}
                className="w-11 h-11 object-contain"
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
            placeholder="Mô tả triệu chứng (vd: bé nấc cụt, vặn mình, phân nhầy...)"
            className="baloom-input flex-1 px-3 py-2 text-xs text-[#352F36]"
          />
          <button
            type="submit"
            disabled={loadingAi}
            className="font-mali px-3.5 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95 flex-shrink-0"
            style={{ background: t.ctaGradient }}
          >
            {loadingAi ? 'Đang phân tích...' : 'Hỏi AI'}
          </button>
        </form>
      </div>

      {/* KẾT QUẢ PHÂN TÍCH TỪ AI / KHO THÔNG MINH */}
      {(localResult || aiResult) && displayTitle && (
        <div
          className="baloom-card baloom-surface p-4 border-2 space-y-2.5 panel-fade-in"
          style={{
            borderColor:
              effectiveTier === 'emergency'
                ? '#E85B78'
                : effectiveTier === 'see_doctor'
                  ? '#F0B26A'
                  : '#9CD4EC',
          }}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span
              className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full text-white"
              style={{
                background:
                  effectiveTier === 'emergency'
                    ? '#D9385A'
                    : effectiveTier === 'see_doctor'
                      ? '#E3842B'
                      : '#3E7FA3',
              }}
            >
              {modeBadge}
            </span>

            {effectiveTier === 'emergency' && (
              <div className="flex items-center gap-1.5">
                <a
                  href="tel:115"
                  className="font-mali text-xs font-bold px-3 py-1 rounded-full bg-[#D9385A] text-white inline-flex items-center gap-1"
                >
                  <IconPhoneCallBaloom className="w-3.5 h-3.5" />
                  <span>115</span>
                </a>
                <button
                  type="button"
                  onClick={() => onOpenSos(aiResult?.emergencyScenarioId)}
                  className="font-mali text-xs font-bold px-3 py-1 rounded-full bg-[#FFF0F3] text-[#C62849] border border-[#EC869E]"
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
              <div className="font-mali font-bold text-[#357CA3]">Hướng xử lý an toàn:</div>
              <ul className="list-disc pl-4 space-y-0.5 text-[#433B47]">
                {displayActions.map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ul>
            </div>
          )}

          {displayRedFlags.length > 0 && (
            <div className="rounded-2xl p-3 bg-[#FFF2F5] border border-[#F4BFCE] space-y-1 text-xs">
              <div className="font-mali font-bold text-[#C62849]">Đưa bé đi khám ngay nếu kèm theo:</div>
              <ul className="list-disc pl-4 space-y-0.5 text-[#663542]">
                {displayRedFlags.map((rf) => (
                  <li key={rf}>{rf}</li>
                ))}
              </ul>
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
      )}

      {/* 2. BẢNG ĐỐI CHIẾU 6 MÀU PHÂN TRỰC QUAN + TƯ VẤN AI */}
      <div className="baloom-card baloom-surface p-4 border border-[#EFE2EC] space-y-3">
        <div className="font-mali text-sm font-bold text-[#352F36]">
          Bảng kiểm tra nhanh 6 màu phân của bé
        </div>
        <div className="grid grid-cols-3 gap-2">
          {STOOL_SWATCHES.map((sw) => {
            const selected = sw.id === activeSwatch.id;
            return (
              <button
                key={sw.id}
                type="button"
                onClick={() => {
                  setSelectedStoolId(sw.id);
                  void handleRunConsult(sw.query, sw.id);
                }}
                className="rounded-2xl p-2.5 text-left border-2 transition-all active:scale-95"
                style={{
                  background: selected ? '#FFF8FB' : '#FCFAF2',
                  borderColor: selected ? (sw.urgent ? '#D9385A' : '#EB8DB5') : '#ECE0E9',
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="w-6 h-6 rounded-full border border-black/15 inline-block"
                    style={{ backgroundColor: sw.hex }}
                  />
                  {sw.urgent && (
                    <span className="font-mali text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-[#FFE6EC] text-[#C62849]">
                      Cờ đỏ
                    </span>
                  )}
                </div>
                <div className="font-mali text-[11px] font-bold text-[#3B323E] mt-1.5 leading-tight">
                  {sw.name}
                </div>
              </button>
            );
          })}
        </div>

        <div
          className="rounded-2xl p-3 text-xs font-semibold border"
          style={{
            background: activeSwatch.urgent ? '#FFF0F3' : '#EDF9F4',
            borderColor: activeSwatch.urgent ? '#F0A4B8' : '#BCE5D3',
            color: activeSwatch.urgent ? '#C62849' : '#237A58',
          }}
        >
          {activeSwatch.shortVerdict}
        </div>
      </div>

      {/* 3. ĐỐI CHIẾU "CÓ BÌNH THƯỜNG KHÔNG?" THEO ĐÚNG TUỔI BÉ */}
      {normality && (
        <div className="baloom-card baloom-surface p-4 border border-[#E7F0F6] space-y-2.5">
          <div className="font-mali text-sm font-bold text-[#3E7FA3]">
            Biểu hiện thường gặp ở mốc {normality.ageRangeLabel}
          </div>
          <div className="space-y-2">
            {normality.categories.map((cat) => (
              <details
                key={cat.id}
                className="rounded-2xl bg-[#FCFAF2] border border-[#ECE1EA] px-3 py-2.5 text-xs"
              >
                <summary className="font-mali font-bold text-[#3B323E] cursor-pointer">
                  {cat.title}
                </summary>
                <ul className="list-disc pl-4 text-[#564C5A] mt-1.5 space-y-0.5 leading-relaxed">
                  {cat.normalSigns.map((ns) => (
                    <li key={ns}>{ns}</li>
                  ))}
                </ul>
                <div className="text-[#C62849] font-semibold mt-1.5">
                  Đi khám ngay nếu:
                  <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                    {cat.warningSigns.map((ws) => (
                      <li key={ws}>{ws}</li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
