import React, { useEffect, useMemo, useState } from 'react';
import type { EmergencyContact, GenderTheme, TriageTier, VrSessionDetail } from '../types';
import { getThemeTokens, IconPhoneCallBaloom } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { Baby3DViewer } from '../components/Baby3DViewer';
import { soundEngine } from '../utils/sound';
import { EMERGENCY_SCENARIOS, getEmergencyScenario } from '../data/emergencyTriageData';
import { extractVrStuckStepIds, FIRST_AID_SEQUENCES_3D, resolveSequenceAndStep } from '../data/sequences3d';

interface EmergencyPageProps {
  ageWeeks: number;
  gender: GenderTheme;
  nightMode: boolean;
  isActive: boolean;
  initialScenarioId?: string;
  initialOpen3d?: boolean;
  initialHighlightZone?: string | null;
  jumpNonce?: number;
  vrSession: VrSessionDetail | null;
  emergencyContacts: EmergencyContact[];
  onOpenContactsModal: () => void;
}

const TIER_META: Record<TriageTier, { label: string; bg: string; border: string; color: string; pillBg: string }> = {
  red: { label: 'Gọi 115 ngay & Sơ cứu', bg: '#FFF0F3', border: '#EC6C89', color: '#C62849', pillBg: '#D9385A' },
  orange: { label: 'Đi viện khám ngay', bg: '#FFF5EB', border: '#F2B879', color: '#B85D14', pillBg: '#E3842B' },
  yellow: { label: 'Xử lý tại nhà & Theo dõi', bg: '#FFF9E8', border: '#F2D68A', color: '#99670E', pillBg: '#D9A024' },
};

export const EmergencyPage: React.FC<EmergencyPageProps> = ({
  ageWeeks,
  gender,
  nightMode,
  isActive,
  initialScenarioId,
  initialOpen3d = false,
  initialHighlightZone = null,
  jumpNonce = 0,
  vrSession,
  emergencyContacts,
  onOpenContactsModal,
}) => {
  const t = getThemeTokens(gender);
  const defaultAgeScenarioId = ageWeeks >= 52 ? 'hoc-di-vat' : 'sac-sua';
  const [tierFilter, setTierFilter] = useState<'all' | TriageTier>('all');
  const [activeId, setActiveId] = useState(() => {
    if (initialScenarioId) return getEmergencyScenario(initialScenarioId)?.id ?? defaultAgeScenarioId;
    return defaultAgeScenarioId;
  });
  const [selectedTriageIdx, setSelectedTriageIdx] = useState<number | null>(null);
  const [stepIdx, setStepIdx] = useState(0);

  // Mở 3D sơ cứu tại chỗ (chỉ khi bấm mở + unmount ngay khi rời tab để đảm bảo duy nhất 1 WebGL context!)
  const [show3d, setShow3d] = useState(initialOpen3d);
  const [seqStepIndex, setSeqStepIndex] = useState(0);
  const [seqPlayMode, setSeqPlayMode] = useState<'sequence' | 'loop_step'>('sequence');
  const [seqPlaying, setSeqPlaying] = useState(true);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  // Nhịp đếm 1-2-3-4-5 & Đồng hồ co giật 5:00 (tính bằng Date.now() để khóa màn hình không đếm thiếu)
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [seizureStartMs, setSeizureStartMs] = useState<number | null>(null);
  const [seizurePausedSec, setSeizurePausedSec] = useState(0);
  const [seizureNowTick, setSeizureNowTick] = useState(0);

  useEffect(() => {
    if (!initialScenarioId && !initialOpen3d) return;
    const resolvedSc = initialScenarioId ? getEmergencyScenario(initialScenarioId) : undefined;
    const targetId = resolvedSc?.id ?? defaultAgeScenarioId;
    setTierFilter('all');
    setActiveId(targetId);
    setStepIdx(0);
    setSelectedTriageIdx(null);
    setShow3d(Boolean(initialOpen3d));
    if (initialOpen3d && resolvedSc?.pose3dId) {
      const seqResolved = resolveSequenceAndStep(resolvedSc.pose3dId);
      const seq = FIRST_AID_SEQUENCES_3D.find((s) => s.id === seqResolved.sequenceId);
      const zoneIdx = initialHighlightZone && seq ? seq.steps.findIndex((st) => st.hotspotZone === initialHighlightZone) : -1;
      setSeqStepIndex(zoneIdx >= 0 ? zoneIdx : seqResolved.stepIndex);
      setSeqPlayMode(initialHighlightZone ? 'loop_step' : 'sequence');
      setSeqPlaying(true);
    }
  }, [initialScenarioId, initialOpen3d, initialHighlightZone, jumpNonce, defaultAgeScenarioId]);

  // Ưu tiên tình huống hợp tuổi lên trước nhưng vẫn giữ đủ 8 tình huống để bố mẹ tra cứu
  const orderedScenarios = useMemo(() => {
    const matchAge = (s: (typeof EMERGENCY_SCENARIOS)[number]) =>
      ageWeeks >= s.minAgeWeeks && (ageWeeks < s.maxAgeWeeks || s.maxAgeWeeks >= 157);
    const matched = EMERGENCY_SCENARIOS.filter(matchAge);
    const others = EMERGENCY_SCENARIOS.filter((s) => !matchAge(s));
    return [...matched, ...others];
  }, [ageWeeks]);

  const filteredScenarios = useMemo(() => {
    if (tierFilter === 'all') return orderedScenarios;
    return orderedScenarios.filter((s) => s.tier === tierFilter);
  }, [tierFilter, orderedScenarios]);

  const current =
    getEmergencyScenario(activeId) ??
    filteredScenarios[0] ??
    EMERGENCY_SCENARIOS[0];
  const currentStep = current.steps[stepIdx] ?? current.steps[0];
  const chosenTriage = selectedTriageIdx !== null ? current.options[selectedTriageIdx] : null;
  const effectiveTier: TriageTier = chosenTriage?.resultTier ?? current.tier;
  const tierStyle = TIER_META[effectiveTier];
  // Chỉ hiện flashcard bước thao tác & nút 3D khi nhánh phân loại cho phép (tránh mâu thuẫn khi chọn "Còn ho mạnh"!)
  const shouldShowSteps = chosenTriage ? chosenTriage.showSteps : true;

  const linked3dSeq = useMemo(() => {
    if (!current.pose3dId) return null;
    const resolved = resolveSequenceAndStep(current.pose3dId);
    return FIRST_AID_SEQUENCES_3D.find((s) => s.id === resolved.sequenceId) ?? null;
  }, [current.pose3dId]);

  const stuckStepIds = useMemo(() => extractVrStuckStepIds(vrSession), [vrSession]);
  const vrReminderLine = useMemo(() => {
    if (!vrSession || current.id !== 'sac-sua') return null;
    const rem = vrSession.gentleNotes.find((n) => n.kind === 'remember');
    return rem ? `Nhớ nhẹ từ buổi tập VR: ${rem.title}` : null;
  }, [vrSession, current.id]);

  useEffect(() => {
    setBeatPlaying(false);
    setActiveBeat(0);
  }, [activeId, stepIdx]);

  useEffect(() => {
    if (!beatPlaying || !currentStep.rhythmCount || currentStep.rhythmCount < 3) return;
    let beat = 0;
    const tick = () => {
      beat = (beat % currentStep.rhythmCount!) + 1;
      setActiveBeat(beat);
      soundEngine.playSoftBeat(beat === currentStep.rhythmCount);
    };
    tick();
    const intervalMs = Math.max(480, Math.round(60000 / (currentStep.rhythmBpm || 65)));
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [beatPlaying, currentStep.rhythmCount, currentStep.rhythmBpm]);

  useEffect(() => {
    if (seizureStartMs === null) return;
    const id = window.setInterval(() => setSeizureNowTick((v) => v + 1), 500);
    return () => window.clearInterval(id);
  }, [seizureStartMs]);

  const seizureRunning = seizureStartMs !== null;
  const seizureSec =
    seizurePausedSec +
    (seizureStartMs !== null ? Math.max(0, Math.floor((Date.now() - seizureStartMs) / 1000)) : 0) +
    (seizureNowTick ? 0 : 0);
  const formatSec = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const seizureOver5Min = seizureSec >= 300;

  const handleToggleSeizureTimer = () => {
    if (seizureStartMs !== null) {
      setSeizurePausedSec((p) => p + Math.max(0, Math.floor((Date.now() - seizureStartMs) / 1000)));
      setSeizureStartMs(null);
    } else {
      setSeizureStartMs(Date.now());
    }
  };

  const handleCopyPhone = (phone: string) => {
    if (!navigator.clipboard?.writeText) return;
    void navigator.clipboard
      .writeText(phone)
      .then(() => {
        setCopiedPhone(phone);
        window.setTimeout(() => setCopiedPhone(null), 1800);
      })
      .catch(() => {});
  };

  return (
    <div className="px-4 pt-2 pb-8 space-y-3.5">
      {/* 115 LUÔN ĐẶT TRÊN CÙNG + LIÊN HỆ NGƯỜI THÂN NGAY BÊN DƯỚI */}
      <div className="rounded-[22px] p-3.5 bg-[#FFF0F3] border-2 border-[#EC6C89] space-y-2.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mali text-xs font-bold text-[#C62849]">Gọi 115 trước — Sơ cứu trong lúc chờ</div>
            <p className="text-[11px] text-[#703C48] leading-tight mt-0.5">
              2 người: 1 gọi 1 làm · 1 người: bật loa ngoài làm ngay.
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <a
              href="tel:115"
              className="font-mali px-3.5 py-2 rounded-full bg-[#D9385A] text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm active:scale-95"
            >
              <IconPhoneCallBaloom className="w-4 h-4" />
              <span>GỌI 115</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopyPhone('115')}
              className="font-mali px-2.5 py-2 rounded-full bg-white text-[#C62849] text-[11px] font-bold border border-[#F2BAC8]"
            >
              {copiedPhone === '115' ? 'Đã chép' : 'Chép'}
            </button>
          </div>
        </div>

        {/* Danh bạ liên hệ khẩn cấp người thân (Chồng / Vợ / Ông bà / Bác sĩ nhi) */}
        <div className="pt-2 border-t border-[#F6CED8] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            {emergencyContacts.length > 0 ? (
              emergencyContacts.map((c) => (
                <a
                  key={c.id}
                  href={`tel:${c.phone}`}
                  onClick={(e) => {
                    if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                      e.preventDefault();
                      handleCopyPhone(c.phone);
                    }
                  }}
                  className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-[#4A5E72] border border-[#E7D3DC]"
                >
                  {c.relation}: {c.phone} {copiedPhone === c.phone ? '(Đã chép)' : ''}
                </a>
              ))
            ) : (
              <span className="text-[11px] text-[#7A5360]">Chưa lưu số Chồng/Vợ · Ông bà · Bác sĩ nhi</span>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenContactsModal}
            className="font-mali text-[11px] font-bold text-[#3E7FA3] underline"
          >
            {emergencyContacts.length > 0 ? 'Sửa số' : '+ Thêm người thân'}
          </button>
        </div>
      </div>

      {/* Bộ lọc 3 tuyến theo dấu hiệu */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 baloom-scroll">
        {(
          [
            { id: 'all', label: `Tất cả (${EMERGENCY_SCENARIOS.length})`, color: '#5A4F5E' },
            { id: 'red', label: '🔴 Nguy kịch 115', color: '#C62849' },
            { id: 'orange', label: '🟠 Đi viện ngay', color: '#B85D14' },
            { id: 'yellow', label: '🟡 Tại nhà & theo dõi', color: '#99670E' },
          ] as const
        ).map((pill) => {
          const active = tierFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setTierFilter(pill.id)}
              className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full whitespace-nowrap flex-shrink-0 border transition-all"
              style={{
                background: active ? t.ctaGradient : '#FFFFFF',
                color: active ? '#FFFFFF' : pill.color,
                borderColor: active ? 'transparent' : '#EFE1EA',
              }}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Chọn 1 trong 8 tình huống */}
      <div className="grid grid-cols-2 gap-2">
        {filteredScenarios.map((sc) => {
          const active = sc.id === current.id;
          const scMeta = TIER_META[sc.tier];
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                setActiveId(sc.id);
                setStepIdx(0);
                setSelectedTriageIdx(null);
                setShow3d(false);
              }}
              className="font-mali p-2.5 rounded-2xl text-left transition-all border active:scale-95"
              style={{
                background: active ? scMeta.pillBg : '#FFFFFF',
                color: active ? '#FFFFFF' : '#4E4552',
                borderColor: active ? 'transparent' : scMeta.border,
              }}
            >
              <div className="text-xs font-bold leading-snug">{sc.shortTitle}</div>
              <div className="text-[10px] opacity-85 mt-0.5">{sc.ageGroup}</div>
            </button>
          );
        })}
      </div>

      {/* NỘI DUNG TÌNH HUỐNG ĐANG CHỌN */}
      <div key={current.id} className="space-y-3 panel-fade-in">
        {/* CÂU HỎI PHÂN NHÁNH ĐẦU VÀO (PHÂN TUYẾN THEO DẤU HIỆU + NHÁNH "KHÔNG RÕ") */}
        <div className="baloom-card baloom-surface p-3.5 border-2 space-y-2.5" style={{ borderColor: tierStyle.border }}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-mali text-xs font-bold text-[#3B323E]">Phân loại nhanh theo dấu hiệu:</span>
            <span
              className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full text-white flex-shrink-0"
              style={{ background: tierStyle.pillBg }}
            >
              {tierStyle.label}
            </span>
          </div>
          <p className="font-mali text-xs font-bold text-[#4C414E]">{current.triageQuestion}</p>
          <div className="flex flex-wrap gap-1.5">
            {current.options.map((opt, idx) => {
              const selected = selectedTriageIdx === idx;
              const optMeta = TIER_META[opt.resultTier];
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSelectedTriageIdx(idx);
                    if (!opt.showSteps) {
                      setShow3d(false);
                    }
                    if (current.hasSeizureTimer && opt.kind === 'danger' && seizureStartMs === null) {
                      setSeizureStartMs(Date.now());
                    }
                  }}
                  className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all active:scale-95 text-left"
                  style={{
                    background: selected ? optMeta.pillBg : '#FCFAF2',
                    color: selected ? '#FFFFFF' : '#4A404D',
                    borderColor: selected ? 'transparent' : '#E7DBE4',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {chosenTriage && (
            <div
              className="rounded-xl p-2.5 text-xs border panel-fade-in space-y-1"
              style={{ background: tierStyle.bg, borderColor: tierStyle.border, color: tierStyle.color }}
            >
              <p className="font-mali font-bold">{chosenTriage.headline}</p>
              <ul className="space-y-0.5 text-[11.5px] font-semibold">
                {chosenTriage.actions.map((act) => (
                  <li key={act}>• {act}</li>
                ))}
              </ul>
            </div>
          )}

          {vrReminderLine && (
            <div className="rounded-xl px-2.5 py-1.5 bg-[#FFF6FA] border border-[#F3C9DD] text-[11px] font-semibold text-[#B84C7B]">
              {vrReminderLine}
            </div>
          )}
        </div>

        {/* NÚT MỞ 3D SƠ CỨU TẠI CHỖ (CHỈ CHO SẶC <1T & CO GIẬT + CHỈ KHI NHÁNH PHÂN LOẠI CẦN THAO TÁC) */}
        {linked3dSeq && shouldShowSteps && (
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => setShow3d((v) => !v)}
              className="font-mali w-full py-2.5 px-4 rounded-full text-xs font-bold text-white shadow-xs transition-transform active:scale-95"
              style={{ background: show3d ? '#D4A3C4' : 'linear-gradient(90deg, #EB8DB5, #74B4D8)' }}
            >
              {show3d ? 'Ẩn mô hình 3D (xem tranh từng bước)' : '▶ Mở mô hình 3D minh họa sơ cứu tại chỗ'}
            </button>

            {isActive && show3d && (
              <div className="panel-fade-in">
                <Baby3DViewer
                  sequence={linked3dSeq}
                  stepIndex={seqStepIndex}
                  onSelectStep={(idx, enterLoop) => {
                    setSeqStepIndex(idx);
                    if (enterLoop) {
                      setSeqPlayMode('loop_step');
                      setSeqPlaying(true);
                    }
                  }}
                  playMode={seqPlayMode}
                  onPlayModeChange={setSeqPlayMode}
                  isPlaying={seqPlaying}
                  onPlayingChange={setSeqPlaying}
                  stuckStepIds={stuckStepIds}
                  gender={gender}
                  highlightZone={initialHighlightZone}
                  nightMode={nightMode}
                  isActive={isActive && show3d}
                />
              </div>
            )}
          </div>
        )}

        {/* FLASHCARD TỪNG BƯỚC HIỆN NGAY LẬP TỨC (ẨN KHI NHÁNH PHÂN LOẠI LÀ THEO DÕI KHÔNG VỖ/ẤN!) */}
        {shouldShowSteps && (
        <div className="tilted-card-wrap">
          <div className="tilted-backing tilted-backing-left" style={{ background: t.tiltedGradientA }} />
          <div className="baloom-card baloom-surface overflow-hidden border border-[#F2DFE9]">
            <div className="px-4 pt-3 pb-2 flex items-center justify-between gap-2 border-b border-[#F5EBF0]">
              <div className="flex items-center gap-1.5">
                {current.steps.map((st, idx) => (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => setStepIdx(idx)}
                    className="font-mali h-7 px-2.5 rounded-full text-xs font-bold transition-all"
                    style={{
                      background: idx === stepIdx ? '#EB8DB5' : idx < stepIdx ? '#A8D1E7' : '#F3EDF2',
                      color: idx === stepIdx || idx < stepIdx ? '#FFFFFF' : '#857A89',
                    }}
                  >
                    B{st.step}
                  </button>
                ))}
              </div>
              <span className="font-mali text-[11px] font-bold text-[#8A7D8E]">
                Bước {currentStep.step}/{current.steps.length}
              </span>
            </div>

            <div className="bg-[#FCFAF2] px-4 pt-3 pb-2 flex flex-col items-center">
              <SmartIllustration
                src={currentStep.image}
                fallbackSrc={currentStep.fallbackImage}
                alt={currentStep.title}
                motion={currentStep.rhythmCount && currentStep.rhythmCount >= 3 ? 'pat' : 'breathe'}
                className="w-60 h-44 object-contain"
              />
            </div>

            <div className="p-4 space-y-3">
              <div>
                <h3 className="font-mali text-base font-bold leading-snug">{currentStep.title}</h3>
                <p className="text-xs baloom-subtext text-[#574E5B] mt-1 leading-relaxed">{currentStep.detail}</p>
              </div>

              {/* Nhịp gõ 1-2-3-4-5 cho bước vỗ lưng / ấn ngực / ép bụng */}
              {Boolean(currentStep.rhythmCount && currentStep.rhythmCount >= 3) && (
                <div className="rounded-2xl p-3 bg-[#FFF5F9] border border-[#F5CDE0] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: Math.min(currentStep.rhythmCount, 5) }).map((_, i) => {
                      const num = i + 1;
                      const lit = beatPlaying && activeBeat === num;
                      return (
                        <span
                          key={num}
                          className="font-mali w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-transform"
                          style={{
                            background: lit ? '#EB8DB5' : '#FFFFFF',
                            color: lit ? '#FFFFFF' : '#C95A8A',
                            border: '1.2px solid #F3C2D7',
                            transform: lit ? 'scale(1.2)' : 'scale(1)',
                          }}
                        >
                          {num}
                        </span>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setBeatPlaying((v) => !v)}
                    className="font-mali px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-xs active:scale-95"
                    style={{ background: beatPlaying ? '#D4A3C4' : '#EB8DB5' }}
                  >
                    {beatPlaying ? 'Dừng nhịp' : '▶ Đếm nhịp 1–5'}
                  </button>
                </div>
              )}

              {/* Đồng hồ cơn co giật 5 phút */}
              {current.hasSeizureTimer && (
                <div
                  className="rounded-2xl p-3 border space-y-2"
                  style={{
                    background: seizureOver5Min ? '#FFE8EE' : '#EDF7FC',
                    borderColor: seizureOver5Min ? '#E85B78' : '#C5E3F4',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div
                        className="font-mali text-xs font-bold"
                        style={{ color: seizureOver5Min ? '#C62849' : '#357CA3' }}
                      >
                        {seizureOver5Min ? 'ĐÃ QUÁ 5 PHÚT — GỌI 115 NGAY!' : 'Đồng hồ theo dõi cơn co giật (Mốc 5:00)'}
                      </div>
                      <div className="font-mali text-xl font-bold text-[#352F36]">{formatSec(seizureSec)}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleToggleSeizureTimer}
                        className="font-mali px-3 py-1.5 rounded-full text-xs font-bold text-white"
                        style={{ background: seizureRunning ? '#D4A3C4' : '#74B4D8' }}
                      >
                        {seizureRunning ? 'Tạm dừng' : '▶ Bấm giờ'}
                      </button>
                      {seizureSec > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSeizureStartMs(null);
                            setSeizurePausedSec(0);
                          }}
                          className="font-mali px-2.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#6D6270]"
                        >
                          Đặt lại
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-white overflow-hidden">
                    <div
                      className="h-full transition-[width] duration-300"
                      style={{
                        width: `${Math.min(100, (seizureSec / 300) * 100)}%`,
                        background: seizureOver5Min ? '#D9385A' : 'linear-gradient(90deg, #74B4D8, #EB8DB5)',
                      }}
                    />
                  </div>
                </div>
              )}

              {current.steps.length > 1 && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    className="font-mali py-2.5 rounded-full text-xs font-bold transition-all disabled:opacity-40"
                    style={{ background: '#F4F7FA', color: '#4E6B80', border: '1.2px solid #D7E7F2' }}
                  >
                    ← Bước trước
                  </button>
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => (i + 1) % current.steps.length)}
                    className="font-mali py-2.5 rounded-full text-xs font-bold text-white shadow-xs active:scale-95"
                    style={{ background: t.ctaGradient }}
                  >
                    {stepIdx === current.steps.length - 1 ? 'Xem lại Bước 1 ↻' : 'Bước tiếp theo →'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        )}

        {/* Hộp Chuyển Đỏ & Tuyệt đối KHÔNG làm (LUÔN MỞ RÕ RÀNG, KHÔNG GIẤU TRONG <details>!) */}
        <div className="grid grid-cols-1 gap-2.5 text-xs">
          <div className="rounded-2xl p-3 bg-[#FFF1F4] border border-[#F5C5D2]">
            <div className="font-mali font-bold text-[#C63357] mb-1">Chuyển ĐỎ gọi 115 / Đi viện ngay nếu:</div>
            <ul className="list-disc pl-4 space-y-0.5 text-[#6C3A48]">
              {current.escalateToRedWhen.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl p-3 bg-[#EDF7FC] border border-[#CBE5F4]">
            <div className="font-mali font-bold text-[#357CA3] mb-1">TUYỆT ĐỐI KHÔNG LÀM:</div>
            <ul className="list-disc pl-4 space-y-0.5 text-[#3B5B6E]">
              {current.doNotDo.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="text-[10.5px] text-[#8E8190] text-center">Nguồn: {current.source}</div>
      </div>
    </div>
  );
};
