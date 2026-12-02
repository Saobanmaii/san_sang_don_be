import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { BabyStage, EmergencyContact, GenderTheme, VrSessionDetail } from '../types';
import { getThemeTokens, IconPhoneCallBaloom } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { soundEngine } from '../utils/sound';
import { getContactLabel, RELATION_SUGGESTIONS } from '../utils/contactLabel';
import { idleChip, NIGHT, NIGHT_TONES, pickNight } from '../utils/nightTone';
import { PREGNANCY_RED_FLAGS } from '../data/pregnancyData';
import { EMERGENCY_SCENARIOS, getEmergencyScenario } from '../data/emergencyTriageData';
import { getImageSafetyNote } from '../data/learningCurriculum';

interface SosQuickPageProps {
  /** PREGNANCY: cờ đỏ thai kỳ · POSTPARTUM: SOS của bé & mẹ sau sinh (hai hành trình đều mở được cả hai) */
  stage: BabyStage;
  /** Tuần thai hiện tại; 0 = không rõ (vd hành trình Sau sinh mở xem cờ đỏ thai kỳ) */
  pregnancyWeek: number;
  ageWeeks: number;
  /** Số ngày tuổi của bé, để xét mốc tròn 1 tuổi chính xác (tuần tuổi làm tròn xuống) */
  ageDays?: number;
  /** Đã tới sinh nhật tròn 1 tuổi theo lịch (không bị lệch năm nhuận) */
  hasReachedOneYear?: boolean;
  gender: GenderTheme;
  nightMode: boolean;
  isActive: boolean;
  initialScenarioId?: string;
  /** Giữ để tương thích; SOS không còn 3D nên không đánh dấu vùng tay */
  initialHighlightZone?: string | null;
  jumpNonce?: number;
  /** Giữ để tương thích; kết quả kính VR nằm ở tab Học tập */
  vrSession: VrSessionDetail | null;
  emergencyContacts: EmergencyContact[];
  onQuickAddContact?: (contact: { name: string; relation: string; phone: string }) => boolean | void;
  onOpenContactsModal: () => void;
  onJumpToStudyDrills: () => void;
  /** Đang xem SOS của hành trình kia (Mẹ bầu xem SOS bé, hoặc Sau sinh xem cờ đỏ thai kỳ): nút quay về */
  crossJourneyBack?: { label: string; onBack: () => void };
}

interface ContractionRecord {
  id: number;
  startMs: number;
  durationSec: number;
  /** Phút từ đầu cơn trước tới đầu cơn này */
  intervalMin: number | null;
}

/** Mốc 2 giờ của bộ đếm 10 cử động thai (dùng chung cho đồng hồ và nút "Đủ 10 cú") */
const KICK_LIMIT_SEC = 7200;
/** Quy tắc 5-1-1: số phút theo dõi nhịp đều tối thiểu trước khi báo "đạt ngưỡng" (khớp "đủ 1 giờ / 60 phút") */
const LABOR_TRACK_MIN = 60;
const CPR_SCENARIO_ID = 'bat-tinh';

type LaborStatus =
  | { kind: 'none' }
  | { kind: 'forming' | 'reached'; trackedMin: number; avgIntervalMin: number; avgDurationSec: number };

/**
 * Đánh giá nhịp cơn gò theo 5-1-1 trên chuỗi cơn đều gần nhất (mới nhất đứng đầu):
 * - forming: đã có ≥ 3 cơn đều ~5 phút, ~1 phút nhưng theo dõi chưa đủ LABOR_TRACK_MIN phút
 * - reached: nhịp đều kéo dài đủ LABOR_TRACK_MIN phút
 */
function evaluateLabor(list: ContractionRecord[]): LaborStatus {
  const run: ContractionRecord[] = [];
  for (const c of list) {
    if (c.durationSec < 40) break;
    run.push(c);
    if (c.intervalMin === null || c.intervalMin > 6.5) break;
  }
  if (run.length < 3) return { kind: 'none' };
  const intervals = run.slice(0, -1).map((c) => c.intervalMin as number);
  const avgIntervalMin = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const avgDurationSec = run.reduce((a, c) => a + c.durationSec, 0) / run.length;
  if (avgIntervalMin > 5.5 || avgDurationSec < 45) return { kind: 'none' };
  const newest = run[0];
  const oldest = run[run.length - 1];
  const trackedMin = (newest.startMs + newest.durationSec * 1000 - oldest.startMs) / 60000;
  return {
    kind: trackedMin >= LABOR_TRACK_MIN ? 'reached' : 'forming',
    trackedMin,
    avgIntervalMin,
    avgDurationSec,
  };
}

/**
 * MÀN HÌNH SOS KHẨN CẤP (NÚT GIỮA THANH BOTTOM NAV):
 * Tối giản tuyệt đối cho lúc hoảng: GỌI 115 -> Người thân -> Chọn nhanh ô tình huống -> 1 hình lớn + 1 câu ngắn + công cụ đếm nhịp / bấm giờ.
 * Không nhồi lý thuyết dài, không mô hình 3D (luyện trước nằm ở tab Học tập).
 * Bản Mẹ bầu và Sau sinh cùng bố cục: ô tình huống → khi nào gọi 115 → thẻ Bước 1..N có hình → công cụ đếm → TUYỆT ĐỐI KHÔNG LÀM.
 */
export const SosQuickPage: React.FC<SosQuickPageProps> = ({
  stage,
  pregnancyWeek,
  ageWeeks,
  ageDays,
  hasReachedOneYear,
  gender,
  nightMode,
  isActive,
  initialScenarioId,
  jumpNonce = 0,
  emergencyContacts,
  onQuickAddContact,
  onOpenContactsModal,
  onJumpToStudyDrills,
  crossJourneyBack,
}) => {
  const t = getThemeTokens(gender);
  const night = nightMode;
  const [quickOpen, setQuickOpen] = useState(false);
  const [quickName, setQuickName] = useState('');
  const [quickRel, setQuickRel] = useState('');
  const [quickPhone, setQuickPhone] = useState('');
  const [activeCall, setActiveCall] = useState<{ label: string; phone: string; urgent?: boolean } | null>(null);
  const [callSec, setCallSec] = useState(0);
  const [speakerOn, setSpeakerOn] = useState(true);
  const scenarioTopRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeCall) {
      setCallSec(0);
      return;
    }
    const id = window.setInterval(() => setCallSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [activeCall]);

  // Tuổi dùng để chọn kịch bản: xét mốc 1 tuổi theo ngày sinh lịch (không lệch năm nhuận),
  // và trên 3 tuổi thì coi như 3 tuổi (app phủ 0–3 tuổi)
  const isOverOneYear =
    hasReachedOneYear !== undefined
      ? hasReachedOneYear
      : ageDays !== undefined
        ? ageDays >= 365
        : ageWeeks >= 53;
  const ageForMatch = Math.min(isOverOneYear ? Math.max(52, ageWeeks) : Math.min(51, ageWeeks), 156);

  // State cho SOS Sau sinh
  const defaultBabyId = isOverOneYear ? 'hoc-di-vat' : 'sac-sua';
  const [babyScenarioId, setBabyScenarioId] = useState<string>(initialScenarioId || defaultBabyId);
  const [momPostpartumAlert, setMomPostpartumAlert] = useState(false);
  const [selectedTriageIdx, setSelectedTriageIdx] = useState<number | null>(null);
  const [stepIdx, setStepIdx] = useState(0);
  /** Đang ở thẻ CPR vì chuyển từ kịch bản hóc dị vật nào (để nhắc nhìn miệng + nút quay lại) */
  const [cprFromId, setCprFromId] = useState<string | null>(null);

  // Nhịp vỗ/ấn & Đồng hồ co giật 5 phút
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [seizureStartMs, setSeizureStartMs] = useState<number | null>(null);
  const [seizurePausedSec, setSeizurePausedSec] = useState(0);
  const [, setSeizureTick] = useState(0);

  // State cho SOS Mang bầu (Cờ đỏ + Đếm thai máy + Đếm cơn gò 5-1-1)
  const [pregFlagId, setPregFlagId] = useState<string>(
    initialScenarioId && initialScenarioId.startsWith('prf_') ? initialScenarioId : PREGNANCY_RED_FLAGS[0].id,
  );
  const [pregStepIdx, setPregStepIdx] = useState(0);
  const [kickStartMs, setKickStartMs] = useState<number | null>(null);
  const [kickElapsedSec, setKickElapsedSec] = useState(0);
  const [kickResult, setKickResult] = useState<{ status: 'ok' | 'warn'; text: string } | null>(null);
  const [contractionStartMs, setContractionStartMs] = useState<number | null>(null);
  const [contractionNowSec, setContractionNowSec] = useState(0);
  const [contractions, setContractions] = useState<ContractionRecord[]>([]);

  useEffect(() => {
    if (!initialScenarioId) return;
    if (stage === 'PREGNANCY') {
      if (PREGNANCY_RED_FLAGS.some((f) => f.id === initialScenarioId)) {
        setPregFlagId(initialScenarioId);
        setPregStepIdx(0);
      }
      return;
    }
    const resolved = getEmergencyScenario(initialScenarioId);
    setMomPostpartumAlert(false);
    setBabyScenarioId(resolved?.id ?? defaultBabyId);
    setStepIdx(0);
    setSelectedTriageIdx(null);
    setCprFromId(null);
  }, [stage, initialScenarioId, jumpNonce, defaultBabyId]);

  // Tải sẵn ảnh thẻ bước của đúng hành trình ngay lần đầu mở SOS: đổi tình huống/bước không nháy trống
  const preloadedStagesRef = useRef<Set<BabyStage>>(new Set());
  useEffect(() => {
    if (!isActive || preloadedStagesRef.current.has(stage)) return;
    preloadedStagesRef.current.add(stage);
    const srcs = new Set<string>();
    if (stage === 'PREGNANCY') {
      PREGNANCY_RED_FLAGS.forEach((f) => f.stepCards?.forEach((c) => srcs.add(c.image)));
    } else {
      EMERGENCY_SCENARIOS.forEach((s) => s.steps.forEach((st) => srcs.add(st.image)));
    }
    srcs.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, [isActive, stage]);

  // Đồng hồ đếm thai máy (Mang bầu): tới mốc 2 giờ thì dừng và cảnh báo
  useEffect(() => {
    if (!kickStartMs) return;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - kickStartMs) / 1000);
      setKickElapsedSec(Math.min(elapsed, KICK_LIMIT_SEC));
      if (elapsed > KICK_LIMIT_SEC) {
        setKickStartMs(null);
        setKickResult({
          status: 'warn',
          text: 'Đã quá 2 giờ mà chưa đủ 10 cử động: mẹ đi bệnh viện sản đo tim thai ngay, kể cả ban đêm.',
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

  // Tình huống Sau sinh đang chọn (đúng tuổi lên trước)
  const orderedBabyScenarios = useMemo(() => {
    const matchAge = (s: (typeof EMERGENCY_SCENARIOS)[number]) =>
      ageForMatch >= s.minAgeWeeks && ageForMatch < s.maxAgeWeeks;
    return [...EMERGENCY_SCENARIOS.filter(matchAge), ...EMERGENCY_SCENARIOS.filter((s) => !matchAge(s))];
  }, [ageForMatch]);

  const currentBaby =
    getEmergencyScenario(babyScenarioId) ?? orderedBabyScenarios[0] ?? EMERGENCY_SCENARIOS[0];
  const currentStep = currentBaby.steps[stepIdx] ?? currentBaby.steps[0];
  const chosenTriage = selectedTriageIdx !== null ? currentBaby.options[selectedTriageIdx] : null;
  const shouldShowSteps = chosenTriage?.kind === 'unsure' ? false : chosenTriage ? chosenTriage.showSteps : true;
  const cprFrom =
    cprFromId !== null && currentBaby.id === CPR_SCENARIO_ID ? getEmergencyScenario(cprFromId) : undefined;

  const selectBabyScenario = (id: string) => {
    setMomPostpartumAlert(false);
    setBabyScenarioId(id);
    setStepIdx(0);
    setSelectedTriageIdx(null);
    setCprFromId(null);
  };

  /** Bé lả đi khi đang sơ cứu hóc dị vật: chuyển 1 chạm sang bước ÉP NGỰC NGAY của thẻ CPR (AHA/AAP) */
  const switchToCpr = () => {
    const target = getEmergencyScenario(CPR_SCENARIO_ID);
    if (!target) return;
    const fromId = currentBaby.id;
    const compressIdx = target.steps.findIndex((st) => /ấn|ép/i.test(st.title));
    setMomPostpartumAlert(false);
    setBabyScenarioId(target.id);
    setStepIdx(compressIdx >= 0 ? compressIdx : 0);
    const dangerIdx = target.options.findIndex((o) => o.kind === 'danger');
    setSelectedTriageIdx(dangerIdx >= 0 ? dangerIdx : null);
    setCprFromId(fromId);
    window.requestAnimationFrame(() =>
      scenarioTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
    );
  };

  const pickUnsureBranch = (kind: 'watch' | 'danger') => {
    const idx = currentBaby.options.findIndex((o) => o.kind === kind);
    if (idx < 0) return;
    setSelectedTriageIdx(idx);
    const opt = currentBaby.options[idx];
    if (currentBaby.hasSeizureTimer && opt.kind === 'danger' && seizureStartMs === null) {
      setSeizureStartMs(Date.now());
    }
  };

  useEffect(() => {
    setBeatPlaying(false);
    setActiveBeat(0);
  }, [babyScenarioId, stepIdx]);

  // Rời tab SOS thì tắt tiếng đếm nhịp
  useEffect(() => {
    if (!isActive) setBeatPlaying(false);
  }, [isActive]);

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
  const pregStepCards = currentPreg.stepCards ?? [];
  const currentPregStep = pregStepCards[pregStepIdx] ?? pregStepCards[0] ?? null;

  // ==================== MÀU THEO NGÀY / ĐÊM (chỉ phần đặt inline) ====================
  const chipIdle = idleChip(night, { bg: '#FFFFFF', fg: '#453A48', border: '#F2CAD7' });
  const stepChipIdle = pickNight(night, { bg: '#F3EDF2', fg: '#7C7080' }, { bg: NIGHT.raised, fg: NIGHT.muted });
  const triageIdle = idleChip(night, { bg: '#FCFAF2', fg: '#3F3642', border: '#E7DAE3' });
  const smallChipIdle = idleChip(night, { bg: '#FFFFFF', fg: '#5E5361', border: '#EADCE5' });
  const momChipIdle = pickNight(
    night,
    { bg: '#FFF6FA', fg: '#A6345C', border: '#F2BFD3' },
    { bg: NIGHT_TONES.pink.bg, fg: NIGHT_TONES.pink.fg, border: NIGHT_TONES.pink.border },
  );

  /** Hộp đỏ TUYỆT ĐỐI KHÔNG LÀM (dùng chung cho Mẹ bầu và Sau sinh) */
  const renderDoNotDo = (items: string[]) =>
    items.length > 0 && (
      <div className="rounded-2xl p-3.5 bg-[#FFF0F3] border-2 border-[#E85B78] space-y-1.5">
        <div className="font-mali text-xs font-bold text-[#C62849]">✕ TUYỆT ĐỐI KHÔNG LÀM</div>
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-xs font-semibold text-[#6D3545] leading-snug">
              <span className="font-mali font-bold text-[#D9385A] flex-shrink-0" aria-hidden="true">
                ✕
              </span>
              <span className="min-w-0">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    );

  /** Chú thích an toàn bắt buộc dưới một số ảnh tư thế */
  const renderSafetyNote = (src: string) => {
    const note = getImageSafetyNote(src);
    if (!note) return null;
    return (
      <p className="rounded-xl px-2.5 py-1.5 bg-[#FFF8E6] border border-[#F0D79A] text-[11px] font-semibold text-[#7A5200] leading-snug">
        ⚠ {note}
      </p>
    );
  };

  /** Hàng chip B1..Bn + "Bước x/n" ở đầu thẻ bước */
  const renderStepChips = (count: number, active: number, onPick: (idx: number) => void, labels: number[]) => (
    <div className="px-3.5 py-2 flex items-center justify-between gap-2 border-b border-[#F4E8EE]">
      <div className="flex items-center gap-1.5 flex-wrap min-w-0">
        {labels.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => onPick(idx)}
            aria-label={`Bước ${label}`}
            aria-current={idx === active ? 'step' : undefined}
            className="font-mali h-8 min-w-8 px-2.5 rounded-full text-xs font-bold transition-colors duration-200"
            style={{
              background: idx === active ? '#D9385A' : stepChipIdle.bg,
              color: idx === active ? '#FFFFFF' : stepChipIdle.fg,
            }}
          >
            B{label}
          </button>
        ))}
      </div>
      <span className="font-mali text-[11px] font-bold text-[#8A7D8E] flex-shrink-0">
        Bước {labels[active] ?? 1}/{count}
      </span>
    </div>
  );

  /** Nút Bước trước / Bước tiếp (chạm ≥ 40px) */
  const renderStepNav = (index: number, count: number, setIndex: (updater: (i: number) => number) => void) =>
    count > 1 && (
      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="font-mali min-h-10 py-2 rounded-full text-xs font-bold bg-[#F4F7FA] text-[#4E6B80] disabled:opacity-40 active:scale-[0.98] transition-transform"
        >
          ← Bước trước
        </button>
        <button
          type="button"
          onClick={() => setIndex((i) => (i + 1) % count)}
          className="font-mali min-h-10 py-2 rounded-full text-xs font-bold text-white active:scale-[0.98] transition-transform"
          style={{ background: t.ctaGradient }}
        >
          {index === count - 1 ? 'Về Bước 1 ↺' : 'Bước tiếp →'}
        </button>
      </div>
    );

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
        [{ id: now, startMs: contractionStartMs, durationSec, intervalMin }, ...list].slice(0, 30),
      );
      setContractionStartMs(null);
      setContractionNowSec(0);
    }
  };

  const laborStatus = useMemo(() => evaluateLabor(contractions), [contractions]);
  const formatMin = (v: number) => v.toFixed(1).replace('.', ',');

  const contactsBlock = (
    <div className="pt-2.5 border-t border-[#F5CBD6] space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mali text-xs font-bold text-[#7D3547]">Gọi người thân</span>
        <button
          type="button"
          onClick={onOpenContactsModal}
          className="font-mali min-h-8 px-1 text-[11px] font-bold text-[#357CA3] underline"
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
                className="font-mali min-h-11 py-2 px-3 rounded-2xl bg-white text-[#1E6B50] border-2 border-[#6BC8A1] shadow-xs flex items-center gap-2 text-left active:scale-95 transition-transform"
              >
                <span className="w-7 h-7 rounded-full bg-[#E6F8F0] text-[#1E7A58] flex items-center justify-center flex-shrink-0">
                  <IconPhoneCallBaloom className="w-3.5 h-3.5" />
                </span>
                <span className="min-w-0 flex-1 leading-tight space-y-0.5">
                  <span className="block text-xs font-bold truncate">Gọi {label.title}</span>
                  {label.tag && (
                    <span className="inline-block max-w-full truncate text-[9.5px] font-bold px-1.5 py-px rounded-full bg-[#E6F8F0] text-[#1E7A58]">
                      {label.tag}
                    </span>
                  )}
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
          className="font-mali w-full min-h-10 py-2.5 px-3 rounded-2xl bg-white text-[#357CA3] border-2 border-dashed border-[#9CCBE6] text-xs font-bold active:scale-95 transition-transform"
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
            className="baloom-input w-full px-3 py-2 text-xs bg-white text-[#352F36]"
            autoFocus
          />
          <input
            type="text"
            value={quickRel}
            onChange={(e) => setQuickRel(e.target.value)}
            placeholder="Mối quan hệ (tuỳ chọn: Chồng, Bà ngoại, Bác sĩ...)"
            className="baloom-input w-full px-3 py-2 text-xs bg-white text-[#352F36]"
          />
          <div className="flex flex-wrap gap-1">
            {RELATION_SUGGESTIONS.map((rel) => (
              <button
                key={rel}
                type="button"
                onClick={() => setQuickRel(rel)}
                className={`font-mali text-[10.5px] font-bold px-2.5 py-1 rounded-full border ${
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
              className="baloom-input flex-1 min-w-0 px-3 py-2 text-xs bg-white text-[#352F36]"
              required
            />
            <button
              type="submit"
              className="font-mali min-h-10 px-3.5 py-1.5 rounded-xl bg-[#2E8E6B] text-white text-xs font-bold"
            >
              Lưu
            </button>
            <button
              type="button"
              onClick={() => setQuickOpen(false)}
              className="font-mali min-h-10 px-2.5 py-1.5 rounded-xl bg-white text-[#7A6F7D] border border-[#EADCE5] text-xs font-bold"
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
    <div className="nm-scope px-4 pt-2 pb-12 space-y-3.5">
      {/* Đang xem SOS của hành trình kia: nút nhỏ quay về */}
      {crossJourneyBack && (
        <button
          type="button"
          onClick={crossJourneyBack.onBack}
          className="font-mali min-h-9 px-3.5 py-1.5 rounded-full text-[11.5px] font-bold bg-white text-[#357CA3] border border-[#C7E2F3] shadow-2xs active:scale-95 transition-transform"
        >
          {crossJourneyBack.label}
        </button>
      )}

      {/* 1. KHỐI GỌI 115 TO RÕ TRÊN CÙNG + NÚT GỌI NHANH NGƯỜI THÂN NGAY BÊN DƯỚI */}
      <div className="rounded-[24px] p-4 bg-[#FFF0F3] border-2 border-[#E85B78] space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <div className="font-mali text-sm font-bold text-[#C62849]">SOS KHẨN CẤP · GỌI 115 TRƯỚC</div>
            <p className="text-[11px] text-[#6E3644] leading-snug mt-0.5">
              Một mình: bấm Gọi 115, bật loa ngoài rồi làm ngay theo hình bên dưới.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleTriggerCall('Cấp cứu 115', '115', true)}
            className="font-mali min-h-11 px-5 py-2.5 rounded-full bg-[#D92B52] text-white text-sm font-bold inline-flex items-center gap-1.5 shadow-md active:scale-95 transition-transform flex-shrink-0"
          >
            <IconPhoneCallBaloom className="w-4 h-4" />
            <span>GỌI 115</span>
          </button>
        </div>

        {stage === 'POSTPARTUM' && contactsBlock}
      </div>

      {/* ==================== SOS CỜ ĐỎ THAI KỲ ==================== */}
      {stage === 'PREGNANCY' ? (
        <>
          <div className="grid grid-cols-2 gap-2">
            {PREGNANCY_RED_FLAGS.map((rf) => {
              const active = rf.id === currentPreg.id;
              return (
                <button
                  key={rf.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setPregFlagId(rf.id);
                    setPregStepIdx(0);
                  }}
                  className="font-mali min-h-12 p-2.5 rounded-2xl text-left border transition-[background-color,color,border-color,transform] duration-200 active:scale-95"
                  style={{
                    background: active ? '#D9385A' : chipIdle.bg,
                    color: active ? '#FFFFFF' : chipIdle.fg,
                    borderColor: active ? 'transparent' : chipIdle.border,
                  }}
                >
                  <div className="text-xs font-bold leading-snug">{rf.shortTitle ?? rf.title.split(' (')[0]}</div>
                  <div className="text-[10px] opacity-85 mt-0.5">
                    {rf.urgency === 'call_115' ? 'Gọi 115 ngay' : 'Đi viện sản ngay'}
                  </div>
                </button>
              );
            })}
          </div>

          {contactsAfterFlags}

          {/* key: đổi cờ đỏ thì làm mới khối; sos-swap mờ nhẹ 0.45→1, không bao giờ trắng trống */}
          <div key={currentPreg.id} className="space-y-3 sos-swap">
            {/* Tên tình huống + khi nào gọi 115 / đi viện ngay */}
            <div className="baloom-card baloom-surface p-3.5 border-2 border-[#F0B6C8] space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-mali text-base font-bold text-[#C62849] leading-snug min-w-0">
                  {currentPreg.title}
                </h2>
                <span
                  className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full text-white flex-shrink-0"
                  style={{ background: currentPreg.urgency === 'call_115' ? '#D9385A' : '#B65A12' }}
                >
                  {currentPreg.urgency === 'call_115' ? 'Gọi 115' : 'Đi viện ngay'}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#5A4F5E] leading-snug">{currentPreg.summary}</p>

              {currentPreg.goNowWhen && currentPreg.goNowWhen.length > 0 && (
                <div className="rounded-xl p-2.5 bg-[#FFF4F7] border border-[#F2BDCE] text-xs space-y-1">
                  <p className="font-mali font-bold text-[#C62849]">Gọi 115 / đi viện ngay lập tức nếu:</p>
                  <ul className="space-y-0.5 text-[11.5px] font-semibold text-[#4E3D46]">
                    {currentPreg.goNowWhen.map((g) => (
                      <li key={g} className="flex items-start gap-1.5">
                        <span aria-hidden="true">•</span>
                        <span className="min-w-0">{g}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* THẺ HÀNH ĐỘNG NGAY: Bước 1..N, 1 hình to + 1 câu ngắn (cùng kiểu SOS Sau sinh) */}
            {currentPregStep ? (
              <div className="baloom-card baloom-surface overflow-hidden border-2 border-[#ECBFD1]">
                {renderStepChips(
                  pregStepCards.length,
                  Math.min(pregStepIdx, pregStepCards.length - 1),
                  setPregStepIdx,
                  pregStepCards.map((c) => c.step),
                )}

                <div key={pregStepIdx} className="sos-swap">
                  <div className="illus-frame bg-[#FCFAF2] px-4 py-2.5 flex flex-col items-center">
                    <SmartIllustration
                      src={currentPregStep.image}
                      fallbackSrc={currentPregStep.fallbackImage}
                      alt={currentPregStep.title}
                      motion="breathe"
                      priority
                      className="w-56 h-40 object-contain"
                    />
                  </div>

                  <div className="p-3.5 space-y-2.5">
                    <h3 className="font-mali text-base font-bold text-[#352F36] leading-snug">
                      {currentPregStep.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#5A4F5E] leading-snug">{currentPregStep.detail}</p>
                    {renderSafetyNote(currentPregStep.image)}
                    {renderStepNav(pregStepIdx, pregStepCards.length, setPregStepIdx)}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl p-3 bg-[#FCFAF2] border border-[#EFE2EA] space-y-1.5">
                <div className="font-mali text-xs font-bold text-[#357CA3]">Việc làm ngay lúc này:</div>
                <ol className="list-decimal pl-4 space-y-1 text-xs font-semibold text-[#423945]">
                  {currentPreg.steps.slice(0, 3).map((act) => (
                    <li key={act}>{act}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* Bộ đếm 10 cử động thai (theo dõi hằng ngày, 2 chạm) */}
            {currentPreg.hasKickCounter && (
              <div className="rounded-2xl p-3.5 bg-[#F2F9FD] border border-[#C6E3F4] space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mali text-xs font-bold text-[#357CA3]">Đếm 10 cử động thai (2 chạm)</div>
                    <p className="text-[11px] font-semibold text-[#4E6B80] leading-snug mt-0.5">
                      Bộ đếm theo dõi cử động hằng ngày (chỉ dùng khi thai vẫn máy bình thường)
                    </p>
                  </div>
                  <div className="font-mali text-lg font-bold text-[#357CA3] flex-shrink-0 tabular-nums">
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
                    className="font-mali w-full min-h-10 py-2.5 rounded-full text-xs font-bold text-white active:scale-[0.98] transition-transform"
                    style={{ background: t.ctaGradient }}
                  >
                    ▶ Bắt đầu: nằm nghiêng trái, đếm 10 cử động
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const elapsed = Math.floor((Date.now() - kickStartMs) / 1000);
                        const withinLimit = elapsed <= KICK_LIMIT_SEC;
                        const mins = Math.max(1, Math.round(elapsed / 60));
                        setKickResult({
                          status: withinLimit ? 'ok' : 'warn',
                          text: withinLimit
                            ? `Đủ 10 cử động trong ~${mins} phút. Nếu vẫn thấy bé máy yếu hơn mọi ngày, mẹ đi khám ngay nhé.`
                            : 'Đã 2 giờ mới đủ 10 cử động: mẹ đi bệnh viện sản đo tim thai ngay!',
                        });
                        setKickElapsedSec(Math.min(elapsed, KICK_LIMIT_SEC));
                        setKickStartMs(null);
                      }}
                      className="font-mali min-h-10 py-2.5 rounded-full text-xs font-bold text-white bg-[#247A59] active:scale-[0.98] transition-transform"
                    >
                      ✓ Đủ 10 cú rồi
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setKickStartMs(null);
                        setKickResult({
                          status: 'warn',
                          text: 'Bé máy yếu / ít hẳn: đi bệnh viện sản đo tim thai ngay, không chờ sáng.',
                        });
                      }}
                      className="font-mali min-h-10 py-2.5 rounded-full text-xs font-bold text-white bg-[#D9385A] active:scale-[0.98] transition-transform"
                    >
                      Ít đạp / Đi khám
                    </button>
                  </div>
                )}
                {kickResult && (
                  <div
                    className="rounded-xl p-2.5 text-xs font-semibold border animate-gentle-in"
                    style={
                      kickResult.status === 'ok'
                        ? pickNight(
                            night,
                            { background: '#EDF9F4', borderColor: '#B3E3D0', color: '#247A59' },
                            { background: NIGHT_TONES.green.bg, borderColor: NIGHT_TONES.green.border, color: NIGHT_TONES.green.fg },
                          )
                        : pickNight(
                            night,
                            { background: '#FFF0F3', borderColor: '#F0A4B8', color: '#C62849' },
                            { background: NIGHT_TONES.red.bg, borderColor: NIGHT_TONES.red.border, color: NIGHT_TONES.red.fg },
                          )
                    }
                  >
                    {kickResult.text}
                  </div>
                )}
              </div>
            )}

            {/* Đồng hồ cơn gò 5-1-1 */}
            {currentPreg.hasContractionTimer && (
              <div className="rounded-2xl p-3.5 bg-[#FFF5F9] border border-[#F4C8DC] space-y-2.5">
                {(pregnancyWeek <= 0 || pregnancyWeek < 37) && (
                  <div className="rounded-xl p-2.5 bg-[#FFE8EE] border border-[#E85B78] text-xs font-bold text-[#C62849] leading-snug">
                    {pregnancyWeek > 0
                      ? `Thai tuần ${pregnancyWeek} (dưới 37 tuần): có cơn gò đều thì KHÔNG chờ 5-1-1, đi viện sản ngay!`
                      : 'Thai dưới 37 tuần: có cơn gò đều thì KHÔNG chờ 5-1-1, đi viện sản ngay!'}
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <div className="font-mali text-xs font-bold text-[#C95A8A]">Đồng hồ cơn gò 5-1-1</div>
                  <div className="font-mali text-base font-bold text-[#C95A8A] tabular-nums">
                    {contractionStartMs ? `${contractionNowSec}s` : `${contractions.length} cơn`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleToggleContraction}
                  className="font-mali w-full min-h-11 py-2.5 rounded-full text-xs font-bold text-white active:scale-[0.98] transition-transform"
                  style={{ background: contractionStartMs ? '#D9385A' : t.ctaGradient }}
                >
                  {contractionStartMs ? `⏹ Hết cơn gò (${contractionNowSec}s)` : '▶ Bắt đầu cơn gò'}
                </button>

                {contractions.length > 0 && (
                  <ul className="space-y-1">
                    {contractions.slice(0, 3).map((c, i) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#5A4F5E] px-2.5 py-1.5 rounded-xl bg-white border border-[#F2DCE8]"
                      >
                        <span>Cơn {contractions.length - i}: dài {c.durationSec}s</span>
                        <span className="text-[#857A88]">
                          {c.intervalMin !== null ? `cách cơn trước ${formatMin(c.intervalMin)} phút` : 'cơn đầu tiên'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {laborStatus.kind === 'forming' && (
                  <div className="rounded-xl p-2.5 bg-[#FFF8E6] border border-[#F0D79A] text-xs space-y-1.5 animate-gentle-in">
                    <p className="font-bold text-[#7A5200] leading-snug">
                      Cơn gò đang vào nhịp đều (~{formatMin(laborStatus.avgIntervalMin)} phút/lần): tiếp tục bấm theo
                      dõi đủ 1 giờ.
                    </p>
                    <p className="font-semibold text-[#5A4A2A] leading-snug">
                      Đi viện ngay, không chờ đủ giờ, nếu: sinh con thứ 2 trở lên, đã vỡ ối, ra máu hoặc bé máy ít.
                    </p>
                    <div className="space-y-0.5">
                      <div className="h-1.5 rounded-full bg-white border border-[#F0D79A] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#E3A33A] transition-[width] duration-500"
                          style={{ width: `${Math.min(100, Math.round((laborStatus.trackedMin / 60) * 100))}%` }}
                        />
                      </div>
                      <p className="text-[10.5px] font-semibold text-[#7A5200]">
                        Đã theo dõi nhịp đều {Math.floor(laborStatus.trackedMin)}/60 phút
                      </p>
                    </div>
                  </div>
                )}
                {laborStatus.kind === 'reached' && (
                  <div className="rounded-xl p-2.5 bg-[#FFE8EE] border border-[#E85B78] text-xs font-bold text-[#C62849] leading-snug animate-celebrate-pop">
                    Đạt ngưỡng 5-1-1 (cơn ~{formatMin(laborStatus.avgIntervalMin)} phút/lần, dài ~
                    {Math.round(laborStatus.avgDurationSec)}s, đều {Math.floor(laborStatus.trackedMin)} phút): chuẩn bị
                    đi viện, nhờ người chở.
                  </div>
                )}

                {contractions.length > 0 && !contractionStartMs && (
                  <button
                    type="button"
                    onClick={() => setContractions([])}
                    className="font-mali min-h-8 px-1 text-[11px] font-bold text-[#857A88] underline"
                  >
                    Xóa và đếm lại từ đầu
                  </button>
                )}
              </div>
            )}

            {renderDoNotDo(currentPreg.doNotDo)}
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
                  aria-pressed={active}
                  onClick={() => selectBabyScenario(sc.id)}
                  className="font-mali min-h-12 p-2.5 rounded-2xl text-left border transition-[background-color,color,border-color,transform] duration-200 active:scale-95"
                  style={{
                    background: active ? '#D9385A' : chipIdle.bg,
                    color: active ? '#FFFFFF' : chipIdle.fg,
                    borderColor: active ? 'transparent' : chipIdle.border,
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
              aria-pressed={momPostpartumAlert}
              onClick={() => {
                setMomPostpartumAlert(true);
                setCprFromId(null);
              }}
              className="font-mali min-h-12 p-2.5 rounded-2xl text-left border transition-[background-color,color,border-color,transform] duration-200 active:scale-95"
              style={{
                background: momPostpartumAlert ? '#B83766' : momChipIdle.bg,
                color: momPostpartumAlert ? '#FFFFFF' : momChipIdle.fg,
                borderColor: momPostpartumAlert ? 'transparent' : momChipIdle.border,
              }}
            >
              <div className="text-xs font-bold leading-snug">Mẹ sau sinh cấp cứu</div>
              <div className="text-[10px] opacity-85 mt-0.5">Băng huyết · Mờ mắt · Sốt</div>
            </button>
          </div>

          {/* Mở thêm các tình huống tai nạn còn lại (Ngã / Bỏng / Chảy máu cam) */}
          <div className="flex flex-wrap gap-1.5">
            {orderedBabyScenarios.slice(5).map((sc) => {
              const active = !momPostpartumAlert && sc.id === currentBaby.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectBabyScenario(sc.id)}
                  className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full border transition-[background-color,color,border-color,transform] duration-200 active:scale-95"
                  style={{
                    background: active ? '#B65A12' : smallChipIdle.bg,
                    color: active ? '#FFFFFF' : smallChipIdle.fg,
                    borderColor: active ? 'transparent' : smallChipIdle.border,
                  }}
                >
                  {sc.shortTitle}
                </button>
              );
            })}
          </div>

          {momPostpartumAlert ? (
            <div className="baloom-card baloom-surface p-4 border-2 border-[#E85B78] space-y-3 sos-swap">
              <h2 className="font-mali text-base font-bold text-[#C62849]">Cờ đỏ Mẹ sau sinh: gọi 115 / đi viện ngay!</h2>
              <ul className="list-disc pl-4 space-y-1.5 text-xs font-semibold text-[#4A3B47]">
                <li>Ra máu đỏ tươi ướt đẫm ≥ 1 băng vệ sinh trong 1 giờ hoặc ra máu cục lớn.</li>
                <li>Đau đầu dữ dội, nhìn mờ, hoa mắt hoặc co giật (tiền sản giật sau sinh).</li>
                <li>Sốt ≥ 38°C, sản dịch mùi hôi hoặc đau tức ngực, khó thở.</li>
              </ul>
              <div className="rounded-xl p-2.5 bg-[#FFF0F3] text-xs font-bold text-[#C62849]">
                Việc làm ngay: mẹ nằm xuống kê cao chân, nhờ người nhà bế bé và gọi 115.
              </div>
            </div>
          ) : (
            <div key={currentBaby.id} ref={scenarioTopRef} className="space-y-3 sos-swap scroll-mt-3">
              {/* Đang chuyển từ hóc dị vật sang CPR: nhắc nhìn miệng trước khi thổi ngạt */}
              {cprFrom && (
                <div className="rounded-2xl p-3 bg-[#FFF0F3] border-2 border-[#E85B78] space-y-2">
                  <p className="font-mali text-xs font-bold text-[#C62849]">
                    Chuyển từ “{cprFrom.shortTitle}”: bé đã lả đi, ép tim ngay
                  </p>
                  <p className="text-[11.5px] font-semibold text-[#6D3545] leading-snug">
                    Trước mỗi lần thổi ngạt, nhìn vào miệng bé: chỉ lấy dị vật khi nhìn thấy rõ, không móc mù.
                  </p>
                  <button
                    type="button"
                    onClick={() => selectBabyScenario(cprFrom.id)}
                    className="font-mali min-h-9 px-3 py-1.5 rounded-full text-[11px] font-bold bg-white text-[#C62849] border border-[#EC869E] active:scale-95 transition-transform"
                  >
                    ← Xem lại thẻ {cprFrom.shortTitle}
                  </button>
                </div>
              )}

              {/* CÂU PHÂN LOẠI NHANH BẰNG NÚT LỚN (TRÁNH VỖ LƯNG NHẦM KHI BÉ CÒN HO MẠNH!) */}
              <div className="baloom-card baloom-surface p-3.5 border-2 border-[#F0B6C8] space-y-2">
                <p className="font-mali text-xs font-bold text-[#352F36]">{currentBaby.triageQuestion}</p>
                <div className="grid grid-cols-1 gap-1.5">
                  {currentBaby.options.map((opt, idx) => {
                    const selected = selectedTriageIdx === idx;
                    const bg =
                      opt.resultTier === 'red' ? '#D9385A' : opt.resultTier === 'orange' ? '#B65A12' : '#247A59';
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setSelectedTriageIdx(idx);
                          if (currentBaby.hasSeizureTimer && opt.kind === 'danger' && seizureStartMs === null) {
                            setSeizureStartMs(Date.now());
                          }
                        }}
                        className="font-mali min-h-10 text-xs font-bold px-3 py-2 rounded-2xl border text-left transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.99]"
                        style={{
                          background: selected ? bg : triageIdle.bg,
                          color: selected ? '#FFFFFF' : triageIdle.fg,
                          borderColor: selected ? 'transparent' : triageIdle.border,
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
                      <li>Nhìn miệng, mũi và màu môi xem có tím không</li>
                      <li>Ghé tai nghe xem bé có khóc hay ho ra tiếng không</li>
                    </ol>
                    <div className="grid grid-cols-1 gap-1.5">
                      <button
                        type="button"
                        onClick={() => pickUnsureBranch('watch')}
                        className="font-mali min-h-10 text-xs font-bold px-3 py-2 rounded-2xl text-white bg-[#247A59] text-left active:scale-[0.99]"
                      >
                        Bé còn ho/khóc được → Xem cách theo dõi
                      </button>
                      <button
                        type="button"
                        onClick={() => pickUnsureBranch('danger')}
                        className="font-mali min-h-10 text-xs font-bold px-3 py-2 rounded-2xl text-white bg-[#D9385A] text-left active:scale-[0.99]"
                      >
                        Không khóc được / Tím môi → Xem các bước sơ cứu ngay
                      </button>
                    </div>
                  </div>
                )}

                {chosenTriage && chosenTriage.kind !== 'unsure' && (
                  <div
                    key={chosenTriage.id}
                    className="rounded-xl p-2.5 bg-[#FFF4F7] border border-[#F2BDCE] text-xs space-y-1 panel-fade-in"
                  >
                    <p className="font-mali font-bold text-[#C62849]">{chosenTriage.headline}</p>
                    <ul className="space-y-0.5 text-[11.5px] font-semibold text-[#4E3D46]">
                      {chosenTriage.actions.map((a) => (
                        <li key={a} className="flex items-start gap-1.5">
                          <span aria-hidden="true">•</span>
                          <span className="min-w-0">{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* FLASHCARD HÀNH ĐỘNG NGAY: 1 HÌNH TO + 1 CÂU NGẮN + ĐẾM NHỊP / ĐỒNG HỒ */}
              {shouldShowSteps && (
                <div className="baloom-card baloom-surface overflow-hidden border-2 border-[#ECBFD1] panel-fade-in">
                  {renderStepChips(
                    currentBaby.steps.length,
                    Math.min(stepIdx, currentBaby.steps.length - 1),
                    setStepIdx,
                    currentBaby.steps.map((s) => s.step),
                  )}

                  <div key={stepIdx} className="sos-swap">
                    <div className="illus-frame bg-[#FCFAF2] px-4 py-2.5 flex flex-col items-center">
                      <SmartIllustration
                        src={currentStep.image}
                        fallbackSrc={currentStep.fallbackImage}
                        alt={currentStep.title}
                        motion={currentStep.rhythmCount >= 3 ? 'pat' : 'breathe'}
                        priority
                        className="w-56 h-40 object-contain"
                      />
                    </div>

                    <div className="p-3.5 space-y-2.5">
                      <h3 className="font-mali text-base font-bold text-[#352F36] leading-snug">{currentStep.title}</h3>
                      <p className="text-xs font-semibold text-[#5A4F5E] leading-snug">{currentStep.detail}</p>
                      {renderSafetyNote(currentStep.image)}

                      {Boolean(currentStep.rhythmCount && currentStep.rhythmCount >= 3) && (
                        <div className="rounded-2xl p-2.5 bg-[#FFF5F9] border border-[#F5CDE0] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {Array.from({ length: Math.min(currentStep.rhythmCount, 5) }).map((_, i) => {
                              const num = i + 1;
                              const lit = beatPlaying && activeBeat === num;
                              return (
                                <span
                                  key={num}
                                  className="font-mali w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-[background-color,color,transform] duration-150"
                                  style={{
                                    background: lit ? '#D9385A' : pickNight(night, '#FFFFFF', NIGHT.raised),
                                    color: lit ? '#FFFFFF' : pickNight(night, '#C95A8A', NIGHT_TONES.pink.fg),
                                    border: `1.2px solid ${pickNight(night, '#F3C2D7', NIGHT_TONES.pink.border)}`,
                                    transform: lit ? 'scale(1.15)' : 'scale(1)',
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
                            className="font-mali min-h-10 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-[#D9385A] active:scale-95 transition-transform"
                          >
                            {beatPlaying ? 'Dừng nhịp' : '▶ Đếm nhịp'}
                          </button>
                        </div>
                      )}

                      {currentBaby.hasSeizureTimer && (
                        <div className="rounded-2xl p-3 bg-[#EDF7FC] border border-[#C5E3F4] flex items-center justify-between gap-2">
                          <div>
                            <div className="font-mali text-xs font-bold text-[#357CA3]">
                              {seizureOver5Min ? 'QUÁ 5 PHÚT: GỌI 115 NGAY!' : 'Đồng hồ cơn giật (mốc 5:00)'}
                            </div>
                            <div className="font-mali text-lg font-bold text-[#352F36] tabular-nums">
                              {formatSec(seizureSec)}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (seizureStartMs !== null) {
                                setSeizurePausedSec(
                                  (p) => p + Math.max(0, Math.floor((Date.now() - seizureStartMs) / 1000)),
                                );
                                setSeizureStartMs(null);
                              } else {
                                setSeizureStartMs(Date.now());
                              }
                            }}
                            className="font-mali min-h-10 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-[#357CA3] active:scale-95 transition-transform"
                          >
                            {seizureStartMs !== null ? 'Tạm dừng' : '▶ Bấm giờ'}
                          </button>
                        </div>
                      )}

                      {renderStepNav(stepIdx, currentBaby.steps.length, setStepIdx)}
                    </div>
                  </div>

                  {/* Hóc dị vật: điều kiện DỪNG + chuyển 1 chạm sang ép tim CPR */}
                  {currentBaby.stopAndSwitchToCprWhen && (
                    <div className="mx-3.5 mb-3.5 rounded-2xl p-3 bg-[#FFF0F3] border-2 border-[#E85B78] space-y-2">
                      <p className="font-mali text-xs font-bold text-[#C62849]">⚠ Khi nào phải DỪNG?</p>
                      <p className="text-[11.5px] font-semibold text-[#6D3545] leading-snug">
                        {currentBaby.stopAndSwitchToCprWhen}
                      </p>
                      <button
                        type="button"
                        onClick={switchToCpr}
                        className="font-mali w-full min-h-11 px-3 py-2.5 rounded-2xl bg-[#D92B52] text-white text-xs font-bold leading-snug shadow-sm active:scale-[0.98] transition-transform"
                      >
                        Bé lả đi / Bất tỉnh → Chuyển ngay sang Ép tim &amp; Hà hơi (CPR)
                      </button>
                    </div>
                  )}
                </div>
              )}

              {renderDoNotDo(currentBaby.doNotDo)}
            </div>
          )}
        </>
      )}

      {/* Gợi ý sang tab Học tập khi đã bình tĩnh */}
      <div className="rounded-2xl p-3 bg-[#F6FAFD] border border-[#D4E8F5] flex items-center justify-between gap-2">
        <span className="text-[11px] text-[#536B7D] font-semibold leading-snug min-w-0">
          Lúc bình tĩnh, bố mẹ vào Học tập để luyện tay trước với mô hình 3D và quiz nhé!
        </span>
        <button
          type="button"
          onClick={onJumpToStudyDrills}
          className="font-mali min-h-9 px-1 text-xs font-bold text-[#357CA3] underline flex-shrink-0"
        >
          Tập trước →
        </button>
      </div>

      {/* MÀN HÌNH MINH HỌA "ĐANG GỌI NGAY..." (HIỆN TỨC THÌ KHI BẤM GỌI 115 HOẶC GỌI NGƯỜI THÂN) */}
      {activeCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-5">
          <div className="baloom-card baloom-surface w-full max-w-[340px] p-6 text-center border-2 border-[#F2C3D6] space-y-4 animate-celebrate-pop">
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
              <span className="inline-block font-mali text-[11px] font-bold px-3 py-0.5 rounded-full bg-[#FFF0F5] text-[#C95A8A] tabular-nums">
                Đang kết nối cuộc gọi · {formatSec(callSec)}
              </span>
              <h3 className="font-mali text-xl font-bold text-[#352F36] pt-1">{activeCall.label}</h3>
              <p className="font-mali text-sm font-bold text-[#4B8BB0]">{activeCall.phone}</p>
            </div>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setSpeakerOn((v) => !v)}
                className="font-mali min-h-10 px-4 py-2 rounded-full text-xs font-bold border"
                style={
                  speakerOn
                    ? pickNight(
                        night,
                        { background: '#EBF6FC', color: '#357CA3', borderColor: '#B5DAF0' },
                        { background: NIGHT_TONES.blue.bg, color: NIGHT_TONES.blue.fg, borderColor: NIGHT_TONES.blue.border },
                      )
                    : pickNight(
                        night,
                        { background: '#F6F4F7', color: '#6A5F6E', borderColor: '#E2D8E0' },
                        { background: NIGHT.raised, color: NIGHT.muted, borderColor: NIGHT_TONES.neutral.border },
                      )
                }
              >
                {speakerOn ? 'Loa ngoài: Đang bật' : 'Loa ngoài: Tắt'}
              </button>
              {activeCall.phone && activeCall.phone !== 'Chưa lưu số riêng' && (
                <a
                  href={`tel:${activeCall.phone}`}
                  className="font-mali min-h-10 inline-flex items-center px-3.5 py-2 rounded-full text-xs font-bold bg-[#EDF9F4] text-[#247A59] border border-[#B0E2CC]"
                >
                  Quay số thật
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveCall(null)}
              className="font-mali w-full min-h-11 py-2.5 rounded-full bg-[#D92B52] text-white text-sm font-bold shadow-md active:scale-95 transition-transform"
            >
              Kết thúc cuộc gọi
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
