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
    shortVerdict: 'Thường lành tính (bú nhiều sữa đầu hoặc sắt). Đi khám nếu kèm sốt hoặc nhầy máu.',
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
    shortVerdict: 'Cần lưu ý: Nghi tắc đường mật bẩm sinh — Đưa bé đi khám chuyên khoa nhi ngay trong ngày.',
  },
  {
    id: 'red',
    name: 'Đỏ tươi / lẫn tia máu',
    hex: '#D64550',
    urgent: true,
    query: 'bé đi phân có máu đỏ tươi',
    shortVerdict: 'Cần lưu ý: Cảnh báo lồng ruột, nhiễm khuẩn hoặc dị ứng đạm — Đưa bé đi bệnh viện nhi khám ngay.',
  },
  {
    id: 'black',
    name: 'Đen hắc ín (bé > 5 ngày)',
    hex: '#363338',
    urgent: true,
    query: 'bé đi phân đen sau tuần đầu',
    shortVerdict: 'Cần lưu ý (nếu qua giai đoạn phân su 3–5 ngày đầu): Đưa bé đi viện kiểm tra tiêu hóa ngay trong ngày.',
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
  const [subTab, setSubTab] = useState<'symptom' | 'stool_age'>('symptom');
  const [query, setQuery] = useState('');
  const [selectedStoolId, setSelectedStoolId] = useState<string>('mustard');
  const [activeStoolCheck, setActiveStoolCheck] = useState(false);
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
    setActiveStoolCheck(Boolean(stoolId));

    const instant = smartSearchSymptom(
      trimmed || STOOL_SWATCHES.find((s) => s.id === stoolId)?.query || '',
      ageWeeks,
      stoolId
    );
    setLocalResult(instant);
    setAiResult(null);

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
      // Giữ kết quả cục bộ nếu mất mạng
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
    activeStoolCheck ||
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
              ? '#F0B26A'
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
                  ? '#D97724'
                  : '#3E7FA3',
            }}
          >
            {modeBadge}
          </span>

          {needsImmediate115 && (
            <div className="flex items-center gap-1.5">
              <a
                href="tel:115"
                className="font-mali text-xs font-bold px-3 py-1 rounded-full bg-[#D9385A] text-white inline-flex items-center gap-1"
              >
                <IconPhoneCallBaloom className="w-3.5 h-3.5" />
                <span>Gọi 115</span>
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
    <div className="px-4 pt-2 pb-8 space-y-3.5">
      {/* THANH CHUYỂN 2 TRANG CON NGAY ĐẦU MÀN HÌNH (B1-06) */}
      <div className="baloom-card p-1.5 border border-[#EADBE5] grid grid-cols-2 gap-1.5 bg-white/90">
        <button
          type="button"
          onClick={() => setSubTab('symptom')}
          className="font-mali text-xs font-bold py-2 px-3 rounded-full transition-all"
          style={{
            background: subTab === 'symptom' ? t.ctaGradient : 'transparent',
            color: subTab === 'symptom' ? '#FFFFFF' : '#6A5E6E',
          }}
        >
          1. Tra cứu triệu chứng
        </button>
        <button
          type="button"
          onClick={() => setSubTab('stool_age')}
          className="font-mali text-xs font-bold py-2 px-3 rounded-full transition-all"
          style={{
            background: subTab === 'stool_age' ? t.ctaGradient : 'transparent',
            color: subTab === 'stool_age' ? '#FFFFFF' : '#6A5E6E',
          }}
        >
          2. Màu phân &amp; Theo tuổi
        </button>
      </div>

      {subTab === 'symptom' ? (
        <>
          {/* TRANG 1/2: TRA CỨU TRIỆU CHỨNG */}
          <div className="baloom-card baloom-surface p-4 border border-[#F0DFEB] space-y-3">
            <div>
              <h2 className="font-mali text-sm font-bold" style={{ color: t.labelColor }}>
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
                placeholder="Nhập triệu chứng (vd: bé nấc cụt, vặn mình...)"
                className="baloom-input flex-1 px-3 py-2 text-xs text-[#352F36]"
              />
              <button
                type="submit"
                disabled={loadingAi}
                className="font-mali px-3.5 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95 flex-shrink-0"
                style={{ background: t.ctaGradient }}
              >
                {loadingAi ? 'Đang tra...' : 'Tra cứu'}
              </button>
            </form>
          </div>

          {renderResultCard()}
        </>
      ) : (
        <>
          {/* TRANG 2/2: BẢNG 6 MÀU PHÂN & CÂU HỎI THƯỜNG GẶP THEO TUỔI (B1-06) */}
          <div className="baloom-card baloom-surface p-4 border border-[#EFE2EC] space-y-3">
            <div>
              <div className="font-mali text-sm font-bold text-[#352F36]">
                Bảng kiểm tra nhanh 6 màu phân của bé
              </div>
              <p className="text-[11px] baloom-subtext text-[#756A78]">
                Chạm vào màu phân thực tế để xem nhận định và hướng xử lý
              </p>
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
                      borderColor: selected ? (sw.urgent ? '#D97724' : '#EB8DB5') : '#ECE0E9',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="w-6 h-6 rounded-full border border-black/15 inline-block"
                        style={{ backgroundColor: sw.hex }}
                      />
                      {sw.urgent && (
                        <span className="font-mali text-[9.5px] font-bold px-1.5 py-0.5 rounded-full bg-[#FFF2E2] text-[#C86414]">
                          Khám sớm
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
                background: activeSwatch.urgent ? '#FFF7EC' : '#EDF9F4',
                borderColor: activeSwatch.urgent ? '#F2C58D' : '#BCE5D3',
                color: activeSwatch.urgent ? '#B45309' : '#237A58',
              }}
            >
              {activeSwatch.shortVerdict}
            </div>
          </div>

          {activeStoolCheck && renderResultCard()}

          {normality && (
            <div className="baloom-card baloom-surface p-4 border border-[#E7F0F6] space-y-2.5">
              <div className="font-mali text-sm font-bold text-[#3E7FA3]">
                Câu hỏi thường gặp ở mốc {normality.ageRangeLabel}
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
        </>
      )}
    </div>
  );
};
