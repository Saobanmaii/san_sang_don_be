import React, { useEffect, useMemo, useState } from 'react';
import type { BabyStage, EmergencyContact, GenderTheme, VrSessionDetail } from '../types';
import { getThemeTokens, IconPhoneCallBaloom } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { Baby3DViewer } from '../components/Baby3DViewer';
import { soundEngine } from '../utils/sound';
import { getContactLabel, RELATION_SUGGESTIONS } from '../utils/contactLabel';
import { PREGNANCY_RED_FLAGS } from '../data/pregnancyData';
import { EMERGENCY_SCENARIOS, getEmergencyScenario } from '../data/emergencyTriageData';
import { extractVrStuckStepIds, FIRST_AID_SEQUENCES_3D, resolveSequenceAndStep } from '../data/sequences3d';

interface SosQuickPageProps {
  stage: BabyStage;
  pregnancyWeek: number;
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
  onQuickAddContact?: (contact: { name: string; relation: string; phone: string }) => boolean | void;
  onOpenContactsModal: () => void;
  onJumpToStudyDrills: () => void;
}

interface ContractionRecord {
  id: number;
  startMs: number;
  durationSec: number;
  intervalMin: number | null;
}

/**
 * MÀN HÌNH SOS KHẨN CẤP (NÚT GIỮA THANH BOTTOM NAV):
 * Tối giản tuyệt đối cho lúc hoảng: GỌI 115 -> Người thân -> Chọn nhanh ô tình huống -> 1 hình lớn + 1 câu ngắn + công cụ đếm nhịp / bấm giờ.
 * Không nhồi lý thuyết dài (phần học trước đã chuyển hẳn sang tab Học & Luyện).
 */
export const SosQuickPage: React.FC<SosQuickPageProps> = ({
  stage,
  pregnancyWeek,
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
  onQuickAddContact,
  onOpenContactsModal,
  onJumpToStudyDrills,
}) => {
  const t = getThemeTokens(gender);
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickRel, setQuickRel] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [activeCall, setActiveCall] = useState<{ label: string; phone: string; urgent?: boolean } | null>(null);
  const [callSec, setCallSec] = useState(0);
  const [speakerOn, setSpeakerOn] = useState(true);

  useEffect(() => {
    if (!activeCall) {
      setCallSec(0);
      return;
    }
    const id = window.setInterval(() => setCallSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [activeCall]);

  // State cho SOS Sau sinh
  const defaultBabyId = ageWeeks >= 52 ? 'hoc-di-vat' : 'sac-sua';
  const [babyScenarioId, setBabyScenarioId] = useState<string>(initialScenarioId || defaultBabyId);
  const [momPostpartumAlert, setMomPostpartumAlert] = useState(false);
  const [selectedTriageIdx, setSelectedTriageIdx] = useState<number | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [show3d, setShow3d] = useState(initialOpen3d);
  const [seqStepIndex, setSeqStepIndex] = useState(0);
  const [seqPlayMode, setSeqPlayMode] = useState<'sequence' | 'loop_step'>('sequence');
  const [seqPlaying, setSeqPlaying] = useState(true);

  // Nhịp vỗ/ấn & Đồng hồ co giật 5 phút
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [seizureStartMs, setSeizureStartMs] = useState<number | null>(null);
  const [seizurePausedSec, setSeizurePausedSec] = useState(0);
  const [, setSeizureTick] = useState(0);

  // State cho SOS Mang bầu (Cờ đỏ + Đếm thai máy + Đếm cơn gò 5-1-1)
  const [pregFlagId, setPregFlagId] = useState<string>(initialScenarioId || PREGNANCY_RED_FLAGS[0].id);
  const [kickStartMs, setKickStartMs] = useState<number | null>(null);
  const [kickElapsedSec, setKickElapsedSec] = useState(0);
  const [kickResult, setKickResult] = useState<{ status: 'ok' | 'warn'; text: string } | null>(null);
  const [contractionStartMs, setContractionStartMs] = useState<number | null>(null);
  const [contractionNowSec, setContractionNowSec] = useState(0);
  const [contractions, setContractions] = useState<ContractionRecord[]>([]);

  useEffect(() => {
    if (!initialScenarioId && !initialOpen3d) return;
    if (stage === 'PREGNANCY') {
      if (initialScenarioId && PREGNANCY_RED_FLAGS.some((f) => f.id === initialScenarioId)) {
        setPregFlagId(initialScenarioId);
      }
      return;
    }
    const resolved = initialScenarioId ? getEmergencyScenario(initialScenarioId) : undefined;
    const targetId = resolved?.id ?? defaultBabyId;
    setMomPostpartumAlert(false);
    setBabyScenarioId(targetId);
    setStepIdx(0);
    setSelectedTriageIdx(null);
    setShow3d(Boolean(initialOpen3d));
    if (initialOpen3d && resolved?.pose3dId) {
      const seqResolved = resolveSequenceAndStep(resolved.pose3dId);
      const seq = FIRST_AID_SEQUENCES_3D.find((s) => s.id === seqResolved.sequenceId);
      const zoneIdx =
        initialHighlightZone && seq
          ? seq.steps.findIndex((st) => st.hotspotZone === initialHighlightZone)
          : -1;
      setSeqStepIndex(zoneIdx >= 0 ? zoneIdx : seqResolved.stepIndex);
      setSeqPlayMode(initialHighlightZone ? 'loop_step' : 'sequence');
      setSeqPlaying(true);
    }
  }, [stage, initialScenarioId, initialOpen3d, initialHighlightZone, jumpNonce, defaultBabyId]);

  // Đồng hồ đếm thai máy & cơn gò (Mang bầu)
  useEffect(() => {
    if (!kickStartMs) return;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - kickStartMs) / 1000);
      setKickElapsedSec(elapsed);
      if (elapsed >= 7200) {
        setKickResult({
          status: 'warn',
          text: 'Đã quá 2 giờ chưa đủ 10 cử động — Mẹ đi bệnh viện đo tim thai ngay!',
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [kickStartMs]);

  useEffect(() => {
    if (!contractionStartMs) return;
    const id = window.setInterval(() => {
      setContractionNowSec(Math.floor((Date.now() - contractionStartMs) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [contractionStartMs]);

  // Tình huống Sau sinh đang chọn
  const orderedBabyScenarios = useMemo(() => {
    const matchAge = (s: (typeof EMERGENCY_SCENARIOS)[number]) =>
      ageWeeks >= s.minAgeWeeks && (ageWeeks < s.maxAgeWeeks || s.maxAgeWeeks >= 157);
    return [...EMERGENCY_SCENARIOS.filter(matchAge), ...EMERGENCY_SCENARIOS.filter((s) => !matchAge(s))];
  }, [ageWeeks]);

  const currentBaby =
    getEmergencyScenario(babyScenarioId) ?? orderedBabyScenarios[0] ?? EMERGENCY_SCENARIOS[0];
  const currentStep = currentBaby.steps[stepIdx] ?? currentBaby.steps[0];
  const chosenTriage = selectedTriageIdx !== null ? currentBaby.options[selectedTriageIdx] : null;
  const shouldShowSteps = chosenTriage?.kind === 'unsure' ? false : chosenTriage ? chosenTriage.showSteps : true;

  const pickUnsureBranch = (kind: 'watch' | 'danger') => {
    const idx = currentBaby.options.findIndex((o) => o.kind === kind);
    if (idx < 0) return;
    setSelectedTriageIdx(idx);
    const opt = currentBaby.options[idx];
    if (!opt.showSteps) setShow3d(false);
    if (currentBaby.hasSeizureTimer && opt.kind === 'danger' && seizureStartMs === null) {
      setSeizureStartMs(Date.now());
    }
  };

  const linked3dSeq = useMemo(() => {
    if (!currentBaby.pose3dId) return null;
    const resolved = resolveSequenceAndStep(currentBaby.pose3dId);
    return FIRST_AID_SEQUENCES_3D.find((s) => s.id === resolved.sequenceId) ?? null;
  }, [currentBaby.pose3dId]);

  const stuckStepIds = useMemo(() => extractVrStuckStepIds(vrSession), [vrSession]);

  useEffect(() => {
    setBeatPlaying(false);
    setActiveBeat(0);
  }, [babyScenarioId, stepIdx]);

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
    const id = window.setInterval(() => setSeizureTick((v) => v + 1), 500);
    return () => window.clearInterval(id);
  }, [seizureStartMs]);

  const seizureSec =
    seizurePausedSec +
    (seizureStartMs !== null ? Math.max(0, Math.floor((Date.now() - seizureStartMs) / 1000)) : 0);
  const seizureOver5Min = seizureSec >= 300;
  const formatSec = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleTriggerCall = (label: string, phone: string, urgent = false) => {
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    setSpeakerOn(true);
    setActiveCall({ label, phone, urgent });
    if (isMobile && phone) {
      window.location.href = `tel:${phone}`;
    }
  };

  const currentPreg = PREGNANCY_RED_FLAGS.find((f) => f.id === pregFlagId) ?? PREGNANCY_RED_FLAGS[0];

  const handleToggleContraction = () => {
    if (!contractionStartMs) {
      setContractionStartMs(Date.now());
      setContractionNowSec(0);
    } else {
      const now = Date.now();
      const durationSec = Math.max(1, Math.round((now - contractionStartMs) / 1000));
      const prev = contractions[0];
      const intervalMin = prev
        ? Math.max(0.5, Math.round(((contractionStartMs - prev.startMs) / 60000) * 10) / 10)
        : null;
      setContractions((list) =>
        [{ id: now, startMs: contractionStartMs, durationSec, intervalMin }, ...list].slice(0, 5)
      );
      setContractionStartMs(null);
      setContractionNowSec(0);
    }
  };

  const laborAlert = useMemo(() => {
    if (contractions.length < 3) return false;
    const recent = contractions.slice(0, 3);
    const intervals = recent.map((c) => c.intervalMin).filter((v): v is number => v !== null);
    if (intervals.length < 2) return false;
    const avgInt = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const avgDur = recent.reduce((a, b) => a + b.durationSec, 0) / recent.length;
    return avgInt <= 5.5 && avgDur >= 45;
  }, [contractions]);

  const contactsBlock = (
    <div className="pt-2.5 border-t border-[#F5CBD6] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mali text-xs font-bold text-[#7D3547]">Gọi người thân</span>
        <button
          type="button"
          onClick={onOpenContactsModal}
          className="font-mali text-[11px] font-bold text-[#357CA3] underline"
        >
          Quản lý liên hệ
        </button>
      </div>

      {emergencyContacts.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {emergencyContacts.map((c) => {
            const label = getContactLabel(c);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleTriggerCall(label.title, c.phone)}
                className="font-mali py-2 px-3 rounded-2xl bg-white text-[#1E6B50] border-2 border-[#6BC8A1] shadow-xs flex items-center gap-2 text-left active:scale-95 transition-transform"
              >
                <span className="w-7 h-7 rounded-full bg-[#E6F8F0] text-[#1E7A58] flex items-center justify-center flex-shrink-0">
                  <IconPhoneCallBaloom className="w-3.5 h-3.5" />
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="flex items-center gap-1 min-w-0">
                    <span className="text-xs font-bold truncate">Gọi {label.title}</span>
                    {label.tag && (
                      <span className="flex-shrink-0 text-[9.5px] font-bold px-1.5 py-px rounded-full bg-[#E6F8F0] text-[#1E7A58]">
                        {label.tag}
                      </span>
                    )}
                  </span>
                  <span className="block text-[10.5px] text-[#457865] break-all">{c.phone}</span>
                </span>
              </button>
            );
          })}
        </div>
      ) : !quickOpen ? (
        <button
          type="button"
          onClick={() => (onQuickAddContact ? setQuickOpen(true) : onOpenContactsModal())}
          className="font-mali w-full py-2.5 px-3 rounded-2xl bg-white text-[#357CA3] border-2 border-dashed border-[#9CCBE6] text-xs font-bold active:scale-95 transition-transform"
        >
          + Thêm số người thân gọi nhanh
        </button>
      ) : null}

      {quickOpen && onQuickAddContact && emergencyContacts.length === 0 && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const saved = onQuickAddContact({ name: quickName, relation: quickRel, phone: quickPhone });
            if (saved === false) return;
            setQuickName('');
            setQuickRel('');
            setQuickPhone('');
            setQuickOpen(false);
          }}
          className="space-y-1.5 pt-1 panel-fade-in"
        >
          <input
            type="text"
            value={quickName}
            onChange={(e) => setQuickName(e.target.value)}
            placeholder="Tên người thân (vd: Anh Minh, Bà ngoại...)"
            className="baloom-input w-full px-3 py-1.5 text-xs bg-white text-[#352F36]"
            autoFocus
          />
          <input
            type="text"
            value={quickRel}
            onChange={(e) => setQuickRel(e.target.value)}
            placeholder="Mối quan hệ (tuỳ chọn: Chồng, Bà ngoại, Bác sĩ...)"
            className="baloom-input w-full px-3 py-1.5 text-xs bg-white text-[#352F36]"
          />
          <div className="flex flex-wrap gap-1">
            {RELATION_SUGGESTIONS.map((rel) => (
              <button
                key={rel}
                type="button"
                onClick={() => setQuickRel(rel)}
                className={`font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${
                  quickRel.trim() === rel
                    ? 'bg-[#357CA3] text-white border-[#357CA3]'
                    : 'bg-white text-[#5A6F80] border-[#CFE3EF]'
                }`}
              >
                {rel}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <input
              type="tel"
              inputMode="tel"
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value)}
              placeholder="Số điện thoại..."
              className="baloom-input flex-1 min-w-0 px-3 py-1.5 text-xs bg-white text-[#352F36]"
              required
            />
            <button
              type="submit"
              className="font-mali px-3.5 py-1.5 rounded-xl bg-[#2E8E6B] text-white text-xs font-bold"
            >
              Lưu
            </button>
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className="font-mali px-2.5 py-1.5 rounded-xl bg-white text-[#7A6F7D] border border-[#EADCE5] text-xs font-bold"
            >
              Huỷ
            </button>
          </div>
        </form>
      )}
    </div>
  );

  const contactsAfterFlags = (
    <div className="rounded-[24px] p-4 bg-[#FFF0F3] border border-[#F2BAC9]">{contactsBlock}</div>
  );

  return (
    <div className="px-4 pt-2 pb-8 space-y-3.5">
      {/* 1. KHỐI GỌI 115 TO RÕ TRÊN CÙNG + NÚT GỌI NHANH NGƯỜI THÂN NGAY BÊN DƯỚI */}
      <div className="rounded-[24px] p-4 bg-[#FFF0F3] border-2 border-[#E85B78] space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="font-mali text-sm font-bold text-[#C62849]">
              SOS KHẨN CẤP · GỌI 115 TRƯỚC
            </div>
            <p className="text-[11px] text-[#6E3644] leading-snug mt-0.5">
              Một mình: bấm Gọi 115 bật loa ngoài rồi làm ngay bước hình bên dưới.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleTriggerCall('Cấp cứu 115', '115', true)}
            className="font-mali px-5 py-2.5 rounded-full bg-[#D92B52] text-white text-sm font-bold inline-flex items-center gap-1.5 shadow-md active:scale-95 flex-shrink-0"
          >
            <IconPhoneCallBaloom className="w-4 h-4" />
            <span>GỌI 115</span>
          </button>
        </div>

        {stage === 'POSTPARTUM' && contactsBlock}
      </div>

      {/* ==================== SOS HÀNH TRÌNH MANG BẦU ==================== */}
      {stage === 'PREGNANCY' ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            {PREGNANCY_RED_FLAGS.map((rf) => {
              const active = rf.id === currentPreg.id;
              return (
                <button
                  key={rf.id}
                  type="button"
                  onClick={() => setPregFlagId(rf.id)}
                  className="font-mali p-2.5 rounded-2xl text-left border transition-all active:scale-95"
                  style={{
                    background: active ? '#D9385A' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#453A48',
                    borderColor: active ? 'transparent' : '#F2CAD7',
                  }}
                >
                  <div className="text-xs font-bold leading-snug">{rf.title.split(' (')[0]}</div>
                  <div className="text-[10px] opacity-85 mt-0.5">
                    {rf.urgency === 'call_115' ? 'Gọi 115 ngay' : 'Đi viện sản ngay'}
                  </div>
                </button>
              );
            })}
          </div>

          {contactsAfterFlags}

          <div className="baloom-card baloom-surface p-4 border-2 border-[#F2BAC9] space-y-3 panel-fade-in">
            <h2 className="font-mali text-base font-bold text-[#C62849] leading-snug">
              {currentPreg.title}
            </h2>

            {currentPreg.goNowWhen && currentPreg.goNowWhen.length > 0 && (
              <div className="rounded-2xl p-3 bg-[#FFF0F3] border border-[#F2A9BC] text-xs space-y-1">
                <div className="font-mali font-bold text-[#C62849]">Đi viện / gọi 115 ngay lập tức nếu:</div>
                <ul className="list-disc pl-4 space-y-0.5 text-[#6D3545]">
                  {currentPreg.goNowWhen.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Làm ngay 3 bước ngắn */}
            <div className="rounded-2xl p-3 bg-[#FCFAF2] border border-[#EFE2EA] space-y-1.5">
              <div className="font-mali text-xs font-bold text-[#357CA3]">Việc làm ngay lúc này:</div>
              <ol className="list-decimal pl-4 space-y-1 text-xs font-semibold text-[#423945]">
                {currentPreg.steps.slice(0, 3).map((act) => (
                  <li key={act}>{act}</li>
                ))}
              </ol>
            </div>

            {/* Công cụ Đếm 10 cú đạp 2 chạm */}
            {currentPreg.hasKickCounter && (
              <div className="rounded-2xl p-3.5 bg-[#F2F9FD] border border-[#C6E3F4] space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mali text-xs font-bold text-[#357CA3]">
                    Đếm 10 cử động thai (2 chạm)
                  </div>
                  <div className="font-mali text-lg font-bold text-[#357CA3]">
                    {formatSec(kickElapsedSec)}
                  </div>
                </div>
                {!kickStartMs ? (
                  <button
                    type="button"
                    onClick={() => {
                      setKickResult(null);
                      setKickElapsedSec(0);
                      setKickStartMs(Date.now());
                    }}
                    className="font-mali w-full py-2.5 rounded-full text-xs font-bold text-white"
                    style={{ background: t.ctaGradient }}
                  >
                    ▶ Bắt đầu nằm nghiêng trái đếm 10 cú
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const mins = Math.max(1, Math.round(kickElapsedSec / 60));
                        setKickResult({
                          status: kickElapsedSec <= 7200 ? 'ok' : 'warn',
                          text:
                            kickElapsedSec <= 7200
                              ? `Đủ 10 cử động trong ~${mins} phút. Nếu vẫn thấy bé máy yếu hơn mọi ngày, mẹ đi khám ngay nhé.`
                              : 'Quá 2 giờ mới đủ 10 cử động — Mẹ đi viện đo tim thai ngay!',
                        });
                        setKickStartMs(null);
                      }}
                      className="font-mali py-2.5 rounded-full text-xs font-bold text-white bg-[#3EA37D]"
                    >
                      ✓ Đủ 10 cú rồi
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setKickStartMs(null);
                        setKickResult({
                          status: 'warn',
                          text: 'Bé đạp yếu / ít hẳn — Đi bệnh viện sản khoa đo tim thai ngay!',
                        });
                      }}
                      className="font-mali py-2.5 rounded-full text-xs font-bold text-white bg-[#D9385A]"
                    >
                      Ít đạp / Đi khám
                    </button>
                  </div>
                )}
                {kickResult && (
                  <div
                    className="rounded-xl p-2.5 text-xs font-semibold border"
                    style={{
                      background: kickResult.status === 'ok' ? '#EDF9F4' : '#FFF0F3',
                      borderColor: kickResult.status === 'ok' ? '#B3E3D0' : '#F0A4B8',
                      color: kickResult.status === 'ok' ? '#247A59' : '#C62849',
                    }}
                  >
                    {kickResult.text}
                  </div>
                )}
              </div>
            )}

            {/* Công cụ Đếm cơn gò 5-1-1 */}
            {currentPreg.hasContractionTimer && (
              <div className="rounded-2xl p-3.5 bg-[#FFF5F9] border border-[#F4C8DC] space-y-2.5">
                {pregnancyWeek < 37 && (
                  <div className="rounded-xl p-2.5 bg-[#FFE8EE] border border-[#E85B78] text-xs font-bold text-[#C62849]">
                    Thai tuần {pregnancyWeek} (&lt; 37 tuần): có cơn gò đều KHÔNG chờ 5-1-1 — đi viện sản ngay!
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mali text-xs font-bold text-[#C95A8A]">Đồng hồ cơn gò 5-1-1</div>
                  <div className="font-mali text-base font-bold text-[#C95A8A]">
                    {contractionStartMs ? `${contractionNowSec}s` : `${contractions.length} cơn`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleContraction}
                  className="font-mali w-full py-2.5 rounded-full text-xs font-bold text-white"
                  style={{ background: contractionStartMs ? '#D9385A' : t.ctaGradient }}
                >
                  {contractionStartMs ? `⏹ Hết cơn gò (${contractionNowSec}s)` : '▶ Bắt đầu cơn gò'}
                </button>
                {laborAlert && (
                  <div className="rounded-xl p-2.5 bg-[#FFE8EE] border border-[#E85B78] text-xs font-bold text-[#C62849]">
                    Cơn gò đã vào nhịp 5-1-1 — Xách giỏ đi sinh vào viện ngay!
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        /* ==================== SOS HÀNH TRÌNH ĐÃ SINH (BÉ & MẸ SAU SINH) ==================== */
        <>
          <div className="grid grid-cols-2 gap-2">
            {orderedBabyScenarios.slice(0, 5).map((sc) => {
              const active = !momPostpartumAlert && sc.id === currentBaby.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setMomPostpartumAlert(false);
                    setBabyScenarioId(sc.id);
                    setStepIdx(0);
                    setSelectedTriageIdx(null);
                    setShow3d(false);
                  }}
                  className="font-mali p-2.5 rounded-2xl text-left border transition-all active:scale-95"
                  style={{
                    background: active ? '#D9385A' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#453A48',
                    borderColor: active ? 'transparent' : '#F2CAD7',
                  }}
                >
                  <div className="text-xs font-bold leading-snug">{sc.shortTitle}</div>
                  <div className="text-[10px] opacity-85 mt-0.5">{sc.ageGroup}</div>
                </button>
              );
            })}

            {/* Ô Cờ đỏ cho Mẹ sau sinh */}
            <button
              type="button"
              onClick={() => {
                setMomPostpartumAlert(true);
                setShow3d(false);
              }}
              className="font-mali p-2.5 rounded-2xl text-left border transition-all active:scale-95"
              style={{
                background: momPostpartumAlert ? '#B83766' : '#FFF6FA',
                color: momPostpartumAlert ? '#FFFFFF' : '#A6345C',
                borderColor: momPostpartumAlert ? 'transparent' : '#F2BFD3',
              }}
            >
              <div className="text-xs font-bold leading-snug">Mẹ sau sinh cấp cứu</div>
              <div className="text-[10px] opacity-85 mt-0.5">Băng huyết · Mờ mắt · Sốt</div>
            </button>
          </div>

          {/* Mở thêm 3 tình huống tai nạn còn lại (Ngã / Bỏng / Chảy máu cam) */}
          <div className="flex flex-wrap gap-1.5">
            {orderedBabyScenarios.slice(5).map((sc) => {
              const active = !momPostpartumAlert && sc.id === currentBaby.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setMomPostpartumAlert(false);
                    setBabyScenarioId(sc.id);
                    setStepIdx(0);
                    setSelectedTriageIdx(null);
                    setShow3d(false);
                  }}
                  className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full border active:scale-95"
                  style={{
                    background: active ? '#E3842B' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#5E5361',
                    borderColor: active ? 'transparent' : '#EADCE5',
                  }}
                >
                  {sc.shortTitle}
                </button>
              );
            })}
          </div>

          {momPostpartumAlert ? (
            <div className="baloom-card baloom-surface p-4 border-2 border-[#E85B78] space-y-3 panel-fade-in">
              <h2 className="font-mali text-base font-bold text-[#C62849]">
                Cờ đỏ Mẹ sau sinh — Gọi 115 / Đi viện ngay!
              </h2>
              <ul className="list-disc pl-4 space-y-1.5 text-xs font-semibold text-[#4A3B47]">
                <li>Ra máu đỏ tươi ướt đẫm ≥ 1 băng vệ sinh trong 1 giờ hoặc ra máu cục lớn.</li>
                <li>Đau đầu dữ dội, nhìn mờ, hoa mắt hoặc co giật (tiền sản giật sau sinh).</li>
                <li>Sốt ≥ 38°C, sản dịch mùi hôi hoặc đau tức ngực, khó thở.</li>
              </ul>
              <div className="rounded-xl p-2.5 bg-[#FFF0F3] text-xs font-bold text-[#C62849]">
                Việc làm ngay: Mẹ nằm xuống kê cao chân, nhờ người nhà bế bé và gọi 115 ngay!
              </div>
            </div>
          ) : (
            <div key={currentBaby.id} className="space-y-3 panel-fade-in">
              {/* CÂU PHÂN LOẠI NHANH BẰNG NÚT LỚN (TRÁNH VỖ LƯNG NHẦM KHI BÉ CÒN HO MẠNH!) */}
              <div className="baloom-card baloom-surface p-3.5 border-2 border-[#F0B6C8] space-y-2">
                <p className="font-mali text-xs font-bold text-[#352F36]">{currentBaby.triageQuestion}</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {currentBaby.options.map((opt, idx) => {
                    const selected = selectedTriageIdx === idx;
                    const bg =
                      opt.resultTier === 'red'
                        ? '#D9385A'
                        : opt.resultTier === 'orange'
                          ? '#E3842B'
                          : '#3B9673';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setSelectedTriageIdx(idx);
                          if (!opt.showSteps) setShow3d(false);
                          if (currentBaby.hasSeizureTimer && opt.kind === 'danger' && seizureStartMs === null) {
                            setSeizureStartMs(Date.now());
                          }
                        }}
                        className="font-mali text-xs font-bold px-3 py-2 rounded-2xl border text-left transition-all active:scale-[0.99]"
                        style={{
                          background: selected ? bg : '#FCFAF2',
                          color: selected ? '#FFFFFF' : '#3F3642',
                          borderColor: selected ? 'transparent' : '#E7DAE3',
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                {chosenTriage?.kind === 'unsure' && (
                  <div className="rounded-2xl p-3 bg-[#FFF8E6] border-2 border-[#F0C36A] space-y-2 panel-fade-in">
                    <p className="font-mali text-xs font-bold text-[#8A5A00]">Cách kiểm tra nhanh trong 3 giây</p>
                    <ol className="list-decimal pl-4 space-y-0.5 text-[11.5px] font-semibold text-[#5A4A2A]">
                      <li>Nhìn miệng/mũi và màu môi xem có tím không</li>
                      <li>Ghé tai nghe xem bé có khóc hay ho ra tiếng không</li>
                    </ol>
                    <div className="grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        onClick={() => pickUnsureBranch('watch')}
                        className="font-mali text-xs font-bold px-3 py-2 rounded-2xl text-white bg-[#3B9673] text-left active:scale-[0.99]"
                      >
                        Bé còn ho/khóc được → Xem cách theo dõi
                      </button>
                      <button
                        type="button"
                        onClick={() => pickUnsureBranch('danger')}
                        className="font-mali text-xs font-bold px-3 py-2 rounded-2xl text-white bg-[#D9385A] text-left active:scale-[0.99]"
                      >
                        Không khóc được / Tím môi → Xem 4 bước sơ cứu ngay
                      </button>
                    </div>
                  </div>
                )}

                {chosenTriage && chosenTriage.kind !== 'unsure' && (
                  <div className="rounded-xl p-2.5 bg-[#FFF4F7] border border-[#F2BDCE] text-xs space-y-1">
                    <p className="font-mali font-bold text-[#C62849]">{chosenTriage.headline}</p>
                    <ul className="space-y-0.5 text-[11.5px] font-semibold text-[#4E3D46]">
                      {chosenTriage.actions.map((a) => (
                        <li key={a}>• {a}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* FLASHCARD HÀNH ĐỘNG NGAY: 1 HÌNH TO + 1 CÂU NGẮN + ĐẾM NHỊP / ĐỒNG HỒ */}
              {shouldShowSteps && (
                <div className="baloom-card baloom-surface overflow-hidden border-2 border-[#ECBFD1]">
                  <div className="px-3.5 py-2 flex items-center justify-between border-b border-[#F4E8EE]">
                    <div className="flex items-center gap-1.5">
                      {currentBaby.steps.map((st, idx) => (
                        <button
                          key={st.step}
                          type="button"
                          onClick={() => setStepIdx(idx)}
                          className="font-mali h-7 px-2.5 rounded-full text-xs font-bold"
                          style={{
                            background: idx === stepIdx ? '#D9385A' : '#F3EDF2',
                            color: idx === stepIdx ? '#FFFFFF' : '#7C7080',
                          }}
                        >
                          B{st.step}
                        </button>
                      ))}
                    </div>
                    <span className="font-mali text-[11px] font-bold text-[#8A7D8E]">
                      Bước {currentStep.step}/{currentBaby.steps.length}
                    </span>
                  </div>

                  <div className="bg-[#FCFAF2] px-4 py-2.5 flex flex-col items-center">
                    <SmartIllustration
                      src={currentStep.image}
                      fallbackSrc={currentStep.fallbackImage}
                      alt={currentStep.title}
                      motion={currentStep.rhythmCount >= 3 ? 'pat' : 'breathe'}
                      className="w-56 h-40 object-contain"
                    />
                  </div>

                  <div className="p-3.5 space-y-2.5">
                    <h3 className="font-mali text-base font-bold text-[#352F36] leading-snug">
                      {currentStep.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#5A4F5E] leading-snug">{currentStep.detail}</p>

                    {Boolean(currentStep.rhythmCount && currentStep.rhythmCount >= 3) && (
                      <div className="rounded-2xl p-2.5 bg-[#FFF5F9] border border-[#F5CDE0] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {Array.from({ length: Math.min(currentStep.rhythmCount, 5) }).map((_, i) => {
                            const num = i + 1;
                            const lit = beatPlaying && activeBeat === num;
                            return (
                              <span
                                key={num}
                                className="font-mali w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                                style={{
                                  background: lit ? '#D9385A' : '#FFFFFF',
                                  color: lit ? '#FFFFFF' : '#C95A8A',
                                  border: '1.2px solid #F3C2D7',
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
                          className="font-mali px-3 py-1.5 rounded-full text-xs font-bold text-white bg-[#D9385A]"
                        >
                          {beatPlaying ? 'Dừng nhịp' : '▶ Đếm nhịp'}
                        </button>
                      </div>
                    )}

                    {currentBaby.hasSeizureTimer && (
                      <div className="rounded-2xl p-3 bg-[#EDF7FC] border border-[#C5E3F4] flex items-center justify-between gap-2">
                        <div>
                          <div className="font-mali text-xs font-bold text-[#357CA3]">
                            {seizureOver5Min ? 'QUÁ 5 PHÚT — GỌI 115 NGAY!' : 'Đồng hồ cơn giật (Mốc 5:00)'}
                          </div>
                          <div className="font-mali text-lg font-bold text-[#352F36]">
                            {formatSec(seizureSec)}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (seizureStartMs !== null) {
                              setSeizurePausedSec(
                                (p) => p + Math.max(0, Math.floor((Date.now() - seizureStartMs) / 1000))
                              );
                              setSeizureStartMs(null);
                            } else {
                              setSeizureStartMs(Date.now());
                            }
                          }}
                          className="font-mali px-3 py-1.5 rounded-full text-xs font-bold text-white bg-[#4A94BD]"
                        >
                          {seizureStartMs !== null ? 'Tạm dừng' : '▶ Bấm giờ'}
                        </button>
                      </div>
                    )}

                    {currentBaby.steps.length > 1 && (
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          disabled={stepIdx === 0}
                          onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                          className="font-mali py-2 rounded-full text-xs font-bold bg-[#F4F7FA] text-[#4E6B80] disabled:opacity-40"
                        >
                          ← Bước trước
                        </button>
                        <button
                          type="button"
                          onClick={() => setStepIdx((i) => (i + 1) % currentBaby.steps.length)}
                          className="font-mali py-2 rounded-full text-xs font-bold text-white"
                          style={{ background: t.ctaGradient }}
                        >
                          Bước tiếp →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Mở nhanh 3D nếu là Sặc <1 tuổi hoặc Co giật (chỉ mount khi tab SOS đang mở!) */}
              {linked3dSeq && shouldShowSteps && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setShow3d((v) => !v)}
                    className="font-mali w-full py-2 px-4 rounded-full text-xs font-bold bg-white text-[#3E7FA3] border border-[#C3E0F2]"
                  >
                    {show3d ? 'Ẩn góc tay 3D ↑' : 'Xem góc đặt tay 3D trực quan ↓'}
                  </button>
                  {isActive && show3d && (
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
                  )}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Gợi ý sang Tab Học & Luyện khi đã bình tĩnh */}
      <div className="rounded-2xl p-3 bg-[#F6FAFD] border border-[#D4E8F5] flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#536B7D] font-semibold">
          Lúc bình tĩnh, bố mẹ vào mục Học &amp; Luyện để tập sẵn trước nhé!
        </span>
        <button
          type="button"
          onClick={onJumpToStudyDrills}
          className="font-mali text-xs font-bold text-[#357CA3] underline flex-shrink-0"
        >
          Tập trước →
        </button>
      </div>

      {/* MÀN HÌNH MINH HỌA "ĐANG GỌI NGAY..." (HIỆN TỨC THÌ KHI BẤM GỌI 115 HOẶC GỌI NGƯỜI THÂN) */}
      {activeCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-5">
          <div className="baloom-card w-full max-w-[340px] p-6 text-center border-2 border-[#F2C3D6] space-y-4 animate-celebrate-pop">
            <div className="flex justify-center">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-white shadow-lg animate-soft-pulse"
                style={{
                  background: activeCall.urgent
                    ? 'linear-gradient(135deg, #D92B52, #F26B8A)'
                    : 'linear-gradient(135deg, #2B9670, #5BC29B)',
                }}
              >
                <IconPhoneCallBaloom className="w-9 h-9" />
              </div>
            </div>

            <div className="space-y-1">
              <span className="inline-block font-mali text-[11px] font-bold px-3 py-0.5 rounded-full bg-[#FFF0F5] text-[#C95A8A]">
                Đang kết nối cuộc gọi · {formatSec(callSec)}
              </span>
              <h3 className="font-mali text-xl font-bold text-[#352F36] pt-1">
                {activeCall.label}
              </h3>
              <p className="font-mali text-sm font-bold text-[#4B8BB0]">{activeCall.phone}</p>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setSpeakerOn((v) => !v)}
                className="font-mali px-4 py-2 rounded-full text-xs font-bold border"
                style={{
                  background: speakerOn ? '#EBF6FC' : '#F6F4F7',
                  color: speakerOn ? '#357CA3' : '#6A5F6E',
                  borderColor: speakerOn ? '#B5DAF0' : '#E2D8E0',
                }}
              >
                {speakerOn ? 'Loa ngoài: Đang bật' : 'Loa ngoài: Tắt'}
              </button>
              {activeCall.phone && activeCall.phone !== 'Chưa lưu số riêng' && (
                <a
                  href={`tel:${activeCall.phone}`}
                  className="font-mali px-3.5 py-2 rounded-full text-xs font-bold bg-[#EDF9F4] text-[#247A59] border border-[#B0E2CC]"
                >
                  Quay số thật
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveCall(null)}
              className="font-mali w-full py-2.5 rounded-full bg-[#D92B52] text-white text-sm font-bold shadow-md active:scale-95"
            >
              Kết thúc cuộc gọi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
