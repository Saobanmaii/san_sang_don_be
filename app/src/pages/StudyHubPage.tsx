import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api, setStoredToken } from '../api/client';
import type { BabyStage, GenderTheme, Milestone, UserProfile, VrSessionDetail } from '../types';
import { Baby3DViewer } from '../components/Baby3DViewer';
import { BabyBunnySticker, getThemeTokens } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import {
  DAILY_SEQUENCES_3D,
  extractVrStuckStepIds,
  FIRST_AID_SEQUENCES_3D,
  OFFLINE_DEMO_VR_SESSIONS,
  POSE_SEQUENCES_3D,
  PRENATAL_3D_MODULES,
  resolveSequenceAndStep,
} from '../data/sequences3d';
import { getDrillCardsForStage } from '../data/smartLookupEngine';

interface StudyHubPageProps {
  journey: BabyStage;
  ageWeeks: number;
  gender: GenderTheme;
  nightMode: boolean;
  isActive: boolean;
  initialSubTab?: '3d' | 'drills' | 'age_guide';
  initialPoseId?: string;
  studyNonce?: number;
  user: UserProfile | null;
  onUserChange: (u: UserProfile | null) => void;
  vrSession: VrSessionDetail | null;
  onVrSessionChange: (session: VrSessionDetail | null) => void;
  completedPrenatalIds: string[];
  onTogglePrenatalDone: (moduleId: string) => void;
  completedDrillIds: string[];
  onMarkDrillCompleted: (drillId: string) => void;
  onJumpToSos3D?: (scenarioId: string, highlightZone: string) => void;
  onScrollToTop: () => void;
}

function resolveMilestoneIndexForAge(ageWeeks: number, total: number): number {
  if (total <= 1) return 0;
  if (ageWeeks <= 14) return 0;
  if (ageWeeks <= 26) return Math.min(1, total - 1);
  if (ageWeeks <= 52) return Math.min(2, total - 1);
  return Math.min(3, total - 1);
}

const SEQUENCE_THUMBNAILS: Record<string, { src: string; fallback: string }> = {
  seq_daily_cradle: {
    src: '/images/app/lesson-be-be.png',
    fallback: '/images/app/baloom/baloom-hero-family.png',
  },
  seq_daily_burp_crib: {
    src: '/images/app/lesson-ngu-an-toan.png',
    fallback: '/images/app/baloom/baloom-sleeping-baby.png',
  },
  seq_bicycle_legs: {
    src: '/images/app/baloom/baby-tummy-bicycle.png',
    fallback: '/images/app/baloom/baloom-baby-check.png',
  },
  seq_belly_massage: {
    src: '/images/app/baloom/baloom-baby-check.png',
    fallback: '/images/app/baloom/baby-tummy-bicycle.png',
  },
  seq_tummy_time: {
    src: '/images/app/baloom/baby-tummy-bicycle.png',
    fallback: '/images/app/baloom/baloom-sleeping-baby.png',
  },
  seq_spitup_tilt: {
    src: '/images/app/baloom/sym-spitup.png',
    fallback: '/images/app/baloom/baloom-baby-check.png',
  },
  seq_choking: {
    src: '/images/app/lesson-so-cuu-sac-sua.png',
    fallback: '/images/app/baloom/step-choking-2-backblow.png',
  },
  seq_seizure: {
    src: '/images/app/lesson-co-giat.png',
    fallback: '/images/app/baloom/step-seizure-recovery.png',
  },
};

export const StudyHubPage: React.FC<StudyHubPageProps> = ({
  journey,
  ageWeeks,
  gender,
  nightMode,
  isActive,
  initialSubTab = '3d',
  initialPoseId,
  studyNonce = 0,
  user,
  onUserChange,
  vrSession,
  onVrSessionChange,
  completedPrenatalIds,
  onTogglePrenatalDone,
  completedDrillIds,
  onMarkDrillCompleted,
  onJumpToSos3D,
  onScrollToTop,
}) => {
  const t = getThemeTokens(gender);
  const isPregnancy = journey === 'PREGNANCY';

  const [subTab, setSubTab] = useState<'3d' | 'drills' | 'age_guide'>(initialSubTab);
  const viewerCardRef = useRef<HTMLDivElement>(null);
  const drillDetailRef = useRef<HTMLDivElement>(null);

  // 3D Viewer state (8 bài 3D với tay người lớn 2 khúc!)
  // is3dDetailOpen = false -> Màn danh sách bài học; true -> Màn chi tiết luyện 3D của bài đã chọn
  const availableSequences = useMemo(() => POSE_SEQUENCES_3D, []);
  const [sequenceId, setSequenceId] = useState<string>(DAILY_SEQUENCES_3D[0].id);
  const [is3dDetailOpen, setIs3dDetailOpen] = useState<boolean>(Boolean(initialPoseId));
  const [stepIndex, setStepIndex] = useState(0);
  const [playMode, setPlayMode] = useState<'sequence' | 'loop_step'>('sequence');
  const [isPlaying, setIsPlaying] = useState(true);
  const [highlightZone, setHighlightZone] = useState<string | null>(null);

  // Drills quiz state (isDrillDetailOpen = false -> Màn danh sách tình huống; true -> Màn chi tiết làm quiz)
  const drillCards = useMemo(() => getDrillCardsForStage(journey), [journey]);
  const [activeDrillId, setActiveDrillId] = useState<string>(() => drillCards[0]?.id ?? '');
  const [isDrillDetailOpen, setIsDrillDetailOpen] = useState<boolean>(false);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);

  // Age guide state (Postpartum)
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [previewMilestoneIdx, setPreviewMilestoneIdx] = useState<number | null>(null);

  // Kính VR state
  const [codeDigits, setCodeDigits] = useState('');
  const [vrLoading, setVrLoading] = useState(false);
  const [vrError, setVrError] = useState<string | null>(null);
  const [showAuthBox, setShowAuthBox] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setSubTab(initialSubTab);
    if (!initialPoseId) {
      setIs3dDetailOpen(false);
    }
    setIsDrillDetailOpen(false);
  }, [initialSubTab, studyNonce, initialPoseId]);

  useEffect(() => {
    setActiveDrillId(drillCards[0]?.id ?? '');
    setIsDrillDetailOpen(false);
    setSelectedQuizIdx(null);
  }, [drillCards]);

  useEffect(() => {
    if (!initialPoseId) return;
    const resolved = resolveSequenceAndStep(initialPoseId);
    setSubTab('3d');
    setSequenceId(resolved.sequenceId);
    setStepIndex(resolved.stepIndex);
    setPlayMode('sequence');
    setIsPlaying(true);
    setHighlightZone(null);
    setIs3dDetailOpen(true);
  }, [initialPoseId, studyNonce]);

  useEffect(() => {
    if (!isPregnancy) {
      void api.getMilestones('POSTPARTUM', ageWeeks).then(setMilestones).catch(() => {});
    }
  }, [isPregnancy, ageWeeks]);

  const activeSequence = useMemo(
    () => availableSequences.find((s) => s.id === sequenceId) ?? availableSequences[0],
    [availableSequences, sequenceId]
  );

  const stuckStepIds = useMemo(() => extractVrStuckStepIds(vrSession), [vrSession]);

  const lookupCode = async (rawCode: string) => {
    const clean = rawCode.replace(/\D/g, '').slice(0, 6);
    setCodeDigits(clean);
    if (clean.length < 6) {
      setVrError('Nhập đủ 6 chữ số hiện trên kính VR (hoặc bấm mã mẫu bên dưới).');
      return;
    }
    setVrError(null);
    setVrLoading(true);
    try {
      let detail: VrSessionDetail;
      try {
        detail = await api.getVrSessionByCode(clean);
      } catch (err) {
        if (OFFLINE_DEMO_VR_SESSIONS[clean]) {
          detail = OFFLINE_DEMO_VR_SESSIONS[clean];
        } else {
          throw err;
        }
      }
      onVrSessionChange(detail);
    } catch (err) {
      setVrError(err instanceof Error ? err.message : 'Chưa tìm thấy mã buổi tập này.');
    } finally {
      setVrLoading(false);
    }
  };

  const handleOpenVrNoteOn3D = (pose3dId: string, zone: string) => {
    const resolved = resolveSequenceAndStep(pose3dId);
    if (!isPregnancy && resolved.isFirstAid && onJumpToSos3D) {
      const scenarioId = resolved.sequenceId === 'seq_seizure' ? 'sot-co-giat' : 'sac-sua';
      onJumpToSos3D(scenarioId, zone);
      return;
    }
    const seq = availableSequences.find((s) => s.id === resolved.sequenceId) ?? availableSequences[0];
    const matchingIdx = seq.steps.findIndex((st) => st.hotspotZone === zone);
    setSubTab('3d');
    setSequenceId(seq.id);
    setStepIndex(matchingIdx >= 0 ? matchingIdx : resolved.stepIndex);
    setHighlightZone(zone);
    setPlayMode('loop_step');
    setIsPlaying(true);
    setIs3dDetailOpen(true);
    onScrollToTop();
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res =
        authMode === 'register'
          ? await api.register({ email, password, fullName: fullName || 'Bố Mẹ Bé', role: 'MOTHER' })
          : await api.login({ email, password });
      setStoredToken(res.token);
      onUserChange(res.user);
      if (vrSession && !vrSession.claimed) {
        const claimed = await api.claimVrSession(vrSession.claimCode);
        onVrSessionChange(claimed);
      }
      setShowAuthBox(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Không thể đăng nhập.');
    }
  };

  const currentDrill = drillCards.find((d) => d.id === activeDrillId) ?? drillCards[0];
  const doneDrillsCount = drillCards.filter((d) => completedDrillIds.includes(d.id)).length;

  const autoMilestoneIdx = resolveMilestoneIndexForAge(ageWeeks, milestones.length);
  const shownMilestoneIdx = previewMilestoneIdx ?? autoMilestoneIdx;
  const currentMilestone = milestones[shownMilestoneIdx] ?? null;
  const showChokingCard = (() => {
    if (!currentMilestone) return shownMilestoneIdx >= 3;
    const label = currentMilestone.label;
    const first = parseInt(label.match(/\d+/)?.[0] ?? '', 10);
    if (Number.isNaN(first)) return shownMilestoneIdx >= 3;
    if (/tuần/i.test(label)) return first >= 26;
    return true;
  })();

  const selectSequence = (seqId: string) => {
    setSequenceId(seqId);
    setStepIndex(0);
    setPlayMode('sequence');
    setIsPlaying(true);
    setHighlightZone(null);
    setIs3dDetailOpen(true);
    onScrollToTop();
  };

  const activePrenatalModule = isPregnancy
    ? PRENATAL_3D_MODULES.find((m) => m.sequenceId === activeSequence.id) ?? null
    : null;

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
      {/* THANH CHUYỂN CHẾ ĐỘ HỌC TẬP (GOM GỌN TOÀN BỘ 3D + LUYỆN SƠ CỨU + KIẾN THỨC TUỔI BÉ) */}
      <div
        className={`grid gap-1.5 bg-white baloom-surface p-1.5 rounded-full border border-[#EFE2EA] shadow-xs ${
          isPregnancy ? 'grid-cols-2' : 'grid-cols-3'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setSubTab('3d');
            setIs3dDetailOpen(false);
          }}
          className="font-mali py-2 px-2 rounded-full text-xs font-bold transition-all"
          style={{
            background: subTab === '3d' ? t.ctaGradient : 'transparent',
            color: subTab === '3d' ? '#FFFFFF' : '#736877',
          }}
        >
          {isPregnancy ? 'Lớp 3D & VR' : '8 Bài 3D & VR'}
        </button>
        <button
          type="button"
          onClick={() => {
            setSubTab('drills');
            setIsDrillDetailOpen(false);
          }}
          className="font-mali py-2 px-2 rounded-full text-xs font-bold transition-all"
          style={{
            background: subTab === 'drills' ? t.ctaGradient : 'transparent',
            color: subTab === 'drills' ? '#FFFFFF' : '#736877',
          }}
        >
          Luyện khẩn cấp ({doneDrillsCount}/{drillCards.length})
        </button>
        {!isPregnancy && (
          <button
            type="button"
            onClick={() => setSubTab('age_guide')}
            className="font-mali py-2 px-2 rounded-full text-xs font-bold transition-all"
            style={{
              background: subTab === 'age_guide' ? t.ctaGradient : 'transparent',
              color: subTab === 'age_guide' ? '#FFFFFF' : '#736877',
            }}
          >
            Kiến thức tuổi
          </button>
        )}
      </div>

      {/* ==================== SUB-TAB 1: 3D TAY NGƯỜI LỚN 2 KHÚC & SỔ TAY VR ==================== */}
      {subTab === '3d' && (
        <div className="space-y-4 panel-fade-in">
          {!is3dDetailOpen ? (
            <>
              {/* MÀN 1: CHỈ HIỆN DANH SÁCH BÀI HỌC 3D (KÈM ẢNH MINH HỌA) -> BẤM VÀO MỚI MỞ TRANG CHI TIẾT 3D */}
              {isPregnancy ? (
                <div className="baloom-card baloom-surface p-3.5 border border-[#EFE1EA] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mali text-xs font-bold text-[#C95A8A]">
                        Lớp học tiền sản 3D (Chọn bài để mở mô hình 3D)
                      </span>
                      <p className="text-[11px] text-[#756A78]">
                        Bấm vào từng bài học để mở không gian luyện 3D từng bước
                      </p>
                    </div>
                    <span className="font-mali text-xs font-bold px-2.5 py-1 rounded-full bg-[#EBF6FC] text-[#3E7FA3] flex-shrink-0">
                      Đã nắm {completedPrenatalIds.length}/{PRENATAL_3D_MODULES.length}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {PRENATAL_3D_MODULES.map((mod) => {
                      const done = completedPrenatalIds.includes(mod.id);
                      const seq = availableSequences.find((s) => s.id === mod.sequenceId);
                      const thumb = SEQUENCE_THUMBNAILS[mod.sequenceId] ?? SEQUENCE_THUMBNAILS.seq_daily_cradle;
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => selectSequence(mod.sequenceId)}
                          className="w-full rounded-2xl p-3 border text-left transition-all active:scale-98 flex items-center gap-3 shadow-2xs"
                          style={{
                            background: done ? '#F6FCF9' : '#FFFFFF',
                            borderColor: done ? '#B5E4D0' : '#ECE0E9',
                          }}
                        >
                          <SmartIllustration
                            src={thumb.src}
                            fallbackSrc={thumb.fallback}
                            alt={mod.title}
                            className="w-16 h-16 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E5ED] flex-shrink-0"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                                {mod.weekHint} · {seq?.steps.length ?? 2} bước 3D
                              </span>
                              {done && (
                                <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EDF9F4] text-[#247A59]">
                                  ✓ Đã học
                                </span>
                              )}
                            </div>
                            <div className="font-mali text-xs font-bold text-[#352F36] leading-snug">
                              {mod.title}
                            </div>
                            <p className="text-[11px] text-[#756A78] line-clamp-2 leading-snug">
                              {mod.subtitle}
                            </p>
                          </div>
                          <span className="font-mali text-xs font-bold text-[#C95A8A] flex-shrink-0">
                            Mở 3D →
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="baloom-card baloom-surface p-3.5 border border-[#EFE1EA] space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-mali text-xs font-bold text-[#3E7FA3]">
                          6 bài chăm bé hằng ngày (Mô hình 3D tay 2 khúc)
                        </div>
                        <p className="text-[11px] text-[#756A78]">
                          Bấm vào bài muốn tập để mở trang mô hình 3D xoay 360°
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {DAILY_SEQUENCES_3D.map((seq) => {
                        const thumb = SEQUENCE_THUMBNAILS[seq.id] ?? SEQUENCE_THUMBNAILS.seq_daily_cradle;
                        return (
                          <button
                            key={seq.id}
                            type="button"
                            onClick={() => selectSequence(seq.id)}
                            className="rounded-2xl p-2.5 bg-white border border-[#ECE0E9] text-left transition-all active:scale-95 flex flex-col justify-between gap-2 shadow-2xs"
                          >
                            <div className="w-full h-22 rounded-xl bg-[#FCFAF2] border border-[#F2E6EE] flex items-center justify-center p-1.5">
                              <SmartIllustration
                                src={thumb.src}
                                fallbackSrc={thumb.fallback}
                                alt={seq.title}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="space-y-0.5">
                              <div className="font-mali text-xs font-bold text-[#352F36] leading-snug">
                                {seq.shortLabel}
                              </div>
                              <div className="text-[10.5px] text-[#756A78] truncate">{seq.badge}</div>
                              <div className="font-mali text-[10.5px] font-bold text-[#3E7FA3] pt-0.5">
                                Luyện {seq.steps.length} bước 3D →
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="baloom-card baloom-surface p-3.5 border-2 border-[#F4C8D8] space-y-2.5">
                    <div>
                      <div className="font-mali text-xs font-bold text-[#C95A8A]">
                        2 bài sơ cứu khẩn cấp (Tập trước để phản xạ nhanh)
                      </div>
                      <p className="text-[11px] text-[#756A78]">
                        Mô phỏng trực quan góc dốc đầu và vị trí đặt tay chuẩn y khoa
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {FIRST_AID_SEQUENCES_3D.map((seq) => {
                        const thumb = SEQUENCE_THUMBNAILS[seq.id] ?? SEQUENCE_THUMBNAILS.seq_choking;
                        return (
                          <button
                            key={seq.id}
                            type="button"
                            onClick={() => selectSequence(seq.id)}
                            className="rounded-2xl p-2.5 bg-[#FFF6F9] border border-[#F3C5D5] text-left transition-all active:scale-95 flex flex-col justify-between gap-2 shadow-2xs"
                          >
                            <div className="w-full h-22 rounded-xl bg-white border border-[#F5DCE6] flex items-center justify-center p-1.5">
                              <SmartIllustration
                                src={thumb.src}
                                fallbackSrc={thumb.fallback}
                                alt={seq.title}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="space-y-0.5">
                              <div className="font-mali text-xs font-bold text-[#B8395E] leading-snug">
                                {seq.shortLabel}
                              </div>
                              <div className="text-[10.5px] text-[#8A4F64] truncate">{seq.badge}</div>
                              <div className="font-mali text-[10.5px] font-bold text-[#D9385A] pt-0.5">
                                Mở bài 3D ({seq.steps.length} bước) →
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* HỘP MÃ KÍNH VR 6 SỐ Ở CUỐI MÀN DANH SÁCH BÀI HỌC */}
              <div className="baloom-card baloom-surface p-4 border border-[#E6EFF6] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-mali text-sm font-bold text-[#3E7FA3]">
                      Sổ tay liên thông Kính thực tế ảo VR
                    </h3>
                    <p className="text-[11px] baloom-subtext text-[#736976]">
                      Nhập 6 số sau buổi tập trên kính Quest để mở thẳng đúng bước tay còn vướng trên 3D
                    </p>
                  </div>
                  <BabyBunnySticker gender={gender} className="w-12 h-12 flex-shrink-0" />
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={codeDigits}
                    onChange={(e) => setCodeDigits(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Nhập mã 6 số (vd: 482910)"
                    className="baloom-input flex-1 px-3.5 py-2 text-sm font-bold tracking-widest text-center"
                  />
                  <button
                    type="button"
                    disabled={vrLoading}
                    onClick={() => void lookupCode(codeDigits)}
                    className="font-mali px-4 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95"
                    style={{ background: t.ctaGradient }}
                  >
                    {vrLoading ? '...' : 'Kết nối'}
                  </button>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                  <span className="text-[#857A88]">Mã mẫu thử ngay:</span>
                  {(['482910', '251126'] as const).map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => void lookupCode(sample)}
                      className="font-mali font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C7E2F3]"
                    >
                      #{sample}
                    </button>
                  ))}
                </div>

                {vrError && (
                  <div className="rounded-xl p-2.5 bg-[#FFF1F4] text-xs font-semibold text-[#C62849]">
                    {vrError}
                  </div>
                )}

                {vrSession && (
                  <div className="rounded-2xl p-3.5 bg-[#FCFAF2] border border-[#EADBE5] space-y-2.5 panel-fade-in">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="font-mali text-xs font-bold text-[#C95A8A]">
                        Buổi tập VR #{vrSession.claimCode} · {vrSession.totalSeconds}s
                      </span>
                      {OFFLINE_DEMO_VR_SESSIONS[vrSession.claimCode] && (
                        <span className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4DB] text-[#8A5A00] border border-[#F0D79A]">
                          Kết quả minh họa (Mã mẫu)
                        </span>
                      )}
                      <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#EDF9F4] text-[#247A59]">
                        Phản xạ {vrSession.reactionSeconds}s
                      </span>
                    </div>

                    {vrSession.gentleNotes.map((note, idx) => (
                      <div
                        key={`${note.title}_${idx}`}
                        className="rounded-xl p-2.5 bg-white border border-[#EFE2EC] space-y-1.5"
                      >
                        <div className="font-mali text-xs font-bold text-[#352F36]">{note.title}</div>
                        <p className="text-[11.5px] text-[#5F5563] leading-snug">{note.detail}</p>
                        <div className="flex items-center gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() => {
                              const resolved = resolveSequenceAndStep(note.pose3dId);
                              const seq =
                                availableSequences.find((s) => s.id === resolved.sequenceId) ??
                                availableSequences[0];
                              const zIdx = seq.steps.findIndex((st) => st.hotspotZone === note.hotspotZone);
                              setSequenceId(seq.id);
                              setStepIndex(zIdx >= 0 ? zIdx : resolved.stepIndex);
                              setHighlightZone(note.hotspotZone);
                              setPlayMode('loop_step');
                              setIsPlaying(true);
                              setIs3dDetailOpen(true);
                              onScrollToTop();
                            }}
                            className="font-mali text-[11px] font-bold px-3 py-1 rounded-full bg-[#FFF0F6] text-[#C95A8A] border border-[#F3C5DA]"
                          >
                            Mở bài 3D ôn bước này →
                          </button>
                          {!isPregnancy && (
                            <button
                              type="button"
                              onClick={() => handleOpenVrNoteOn3D(note.pose3dId, note.hotspotZone)}
                              className="font-mali text-[11px] font-bold px-3 py-1 rounded-full bg-[#EBF6FC] text-[#357CA3]"
                            >
                              Mở trong SOS →
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    {!user && (
                      <button
                        type="button"
                        onClick={() => setShowAuthBox((v) => !v)}
                        className="font-mali text-[11px] font-bold text-[#468BB0] underline"
                      >
                        {showAuthBox ? 'Ẩn đăng nhập' : 'Lưu vĩnh viễn sổ tay VR vào tài khoản (tuỳ chọn)'}
                      </button>
                    )}

                    {showAuthBox && !user && (
                      <form onSubmit={handleAuthSubmit} className="space-y-2 pt-1 border-t border-[#EFE3EC]">
                        <div className="flex gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setAuthMode('register')}
                            className={`font-mali font-bold px-2.5 py-1 rounded-full ${
                              authMode === 'register' ? 'bg-[#EB8DB5] text-white' : 'bg-white text-[#6A5F6E]'
                            }`}
                          >
                            Tạo tài khoản
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthMode('login')}
                            className={`font-mali font-bold px-2.5 py-1 rounded-full ${
                              authMode === 'login' ? 'bg-[#EB8DB5] text-white' : 'bg-white text-[#6A5F6E]'
                            }`}
                          >
                            Đăng nhập
                          </button>
                        </div>
                        {authMode === 'register' && (
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Tên bố / mẹ"
                            className="baloom-input w-full px-3 py-1.5 text-xs"
                          />
                        )}
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email"
                            className="baloom-input px-3 py-1.5 text-xs"
                            required
                          />
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Mật khẩu (>=6 ký tự)"
                            className="baloom-input px-3 py-1.5 text-xs"
                            required
                          />
                        </div>
                        {authError && <p className="text-[11px] text-[#C62849] font-semibold">{authError}</p>}
                        <button
                          type="submit"
                          className="font-mali w-full py-2 rounded-full text-xs font-bold text-white"
                          style={{ background: t.ctaGradient }}
                        >
                          Lưu sổ tay VR
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* MÀN 2: TRANG CHI TIẾT LUYỆN 3D CỦA RIÊNG BÀI HỌC ĐÃ CHỌN */
            <div ref={viewerCardRef} className="space-y-3 panel-fade-in">
              <div className="rounded-2xl p-3 bg-white baloom-surface border border-[#EFE1EA] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIs3dDetailOpen(false);
                      onScrollToTop();
                    }}
                    className="font-mali text-xs font-bold px-3 py-1.5 rounded-full bg-[#F4EDF2] text-[#4C4250] border border-[#E4D6E0] flex items-center gap-1.5 active:scale-95"
                  >
                    <span>←</span>
                    <span>Danh sách bài học 3D</span>
                  </button>

                  {activePrenatalModule && (
                    <button
                      type="button"
                      onClick={() => onTogglePrenatalDone(activePrenatalModule.id)}
                      className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full flex-shrink-0 transition-all active:scale-95"
                      style={{
                        background: completedPrenatalIds.includes(activePrenatalModule.id) ? '#3EA37D' : '#FFF0F6',
                        color: completedPrenatalIds.includes(activePrenatalModule.id) ? '#FFFFFF' : '#C95A8A',
                        border: completedPrenatalIds.includes(activePrenatalModule.id) ? 'none' : '1.2px solid #F2C8DC',
                      }}
                    >
                      {completedPrenatalIds.includes(activePrenatalModule.id)
                        ? '✓ Đã học xong'
                        : 'Đánh dấu đã học'}
                    </button>
                  )}
                </div>

                <div>
                  <div className="font-mali text-sm font-bold text-[#352F36] leading-snug">
                    {activePrenatalModule ? activePrenatalModule.title : activeSequence.title}
                  </div>
                  <p className="text-[11px] text-[#756A78] leading-snug mt-0.5">
                    {activePrenatalModule ? activePrenatalModule.subtitle : `${activeSequence.badge} · ${activeSequence.source}`}
                  </p>
                </div>
              </div>

              {isActive && subTab === '3d' && is3dDetailOpen && (
                <Baby3DViewer
                  sequence={activeSequence}
                  stepIndex={stepIndex}
                  onSelectStep={(idx, enterLoop) => {
                    setStepIndex(idx);
                    setHighlightZone(null);
                    if (enterLoop) {
                      setPlayMode('loop_step');
                      setIsPlaying(true);
                    }
                  }}
                  playMode={playMode}
                  onPlayModeChange={setPlayMode}
                  isPlaying={isPlaying}
                  onPlayingChange={setIsPlaying}
                  stuckStepIds={stuckStepIds}
                  gender={gender}
                  highlightZone={highlightZone}
                  nightMode={nightMode}
                  isActive={isActive && subTab === '3d' && is3dDetailOpen}
                />
              )}

              <button
                type="button"
                onClick={() => {
                  setIs3dDetailOpen(false);
                  onScrollToTop();
                }}
                className="font-mali w-full py-2.5 rounded-full text-xs font-bold bg-white border border-[#E6D8E2] text-[#584E5C] shadow-2xs active:scale-98"
              >
                ← Quay lại chọn bài học 3D khác
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== SUB-TAB 2: LUYỆN TẬP KHẨN CẤP TRƯỚC (MÀN DANH SÁCH -> BẤM VÀO MỚI MỞ TRANG CHI TIẾT) ==================== */}
      {subTab === 'drills' && currentDrill && (
        <div className="space-y-3.5 panel-fade-in">
          {!isDrillDetailOpen ? (
            <>
              <div className="baloom-card baloom-surface p-3.5 border border-[#F1E2EC] flex items-center gap-3">
                <SmartIllustration
                  src={isPregnancy ? '/images/app/baloom/preg-redflag-drill.png' : '/images/app/baloom/baby-tummy-bicycle.png'}
                  fallbackSrc="/images/app/baloom/baloom-hero-family.png"
                  alt="Luyện tập tình huống khẩn cấp"
                  className="w-20 h-16 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E4EC] flex-shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-mali text-xs font-bold text-[#C95A8A]">
                    Học lúc bình tĩnh – Không cuống khi gặp chuyện
                  </div>
                  <p className="text-[11px] baloom-subtext text-[#6C6170] leading-snug mt-0.5">
                    Chọn một tình huống bên dưới để xem 3 quy tắc cốt lõi và làm bài kiểm tra phản xạ.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {drillCards.map((card) => {
                  const practiced = completedDrillIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setActiveDrillId(card.id);
                        setSelectedQuizIdx(null);
                        setIsDrillDetailOpen(true);
                        onScrollToTop();
                      }}
                      className="w-full rounded-2xl p-3 border text-left transition-all active:scale-98 flex items-center gap-3 shadow-2xs"
                      style={{
                        background: practiced ? '#F6FCF9' : '#FFFFFF',
                        borderColor: practiced ? '#A5DFC9' : '#ECE0E9',
                      }}
                    >
                      <SmartIllustration
                        src={card.visualImage}
                        fallbackSrc="/images/app/baloom/baloom-pregnant-mom.png"
                        alt={card.title}
                        className="w-16 h-16 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E5ED] flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span
                            className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full"
                            style={{
                              background: practiced ? '#EDF9F4' : '#FFF0F6',
                              color: practiced ? '#247A59' : '#C95A8A',
                            }}
                          >
                            {practiced ? '✓ Đã luyện xong' : 'Chưa luyện · 3 quy tắc + 1 quiz'}
                          </span>
                        </div>
                        <div className="font-mali text-xs font-bold text-[#352F36] leading-snug">
                          {card.title}
                        </div>
                        <p className="text-[11px] text-[#756A78] line-clamp-1 leading-snug">
                          {card.threeKeyPoints[0]}
                        </p>
                      </div>
                      <span className="font-mali text-xs font-bold text-[#3E7FA3] flex-shrink-0">
                        Luyện →
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* MÀN 2: CHI TIẾT TÌNH HUỐNG + QUIZ 1 CÂU */
            <div
              key={currentDrill.id}
              ref={drillDetailRef}
              className="baloom-card baloom-surface p-4 border-2 border-[#F0D9E6] space-y-3 panel-fade-in"
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsDrillDetailOpen(false);
                    onScrollToTop();
                  }}
                  className="font-mali text-xs font-bold px-3 py-1.5 rounded-full bg-[#F4EDF2] text-[#4C4250] border border-[#E4D6E0] flex items-center gap-1.5 active:scale-95"
                >
                  <span>←</span>
                  <span>Danh sách tình huống</span>
                </button>
                {completedDrillIds.includes(currentDrill.id) && (
                  <span className="font-mali text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EDF9F4] text-[#247A59] flex-shrink-0">
                    ✓ Đã luyện
                  </span>
                )}
              </div>

              <h3 className="font-mali text-base font-bold text-[#352F36]">{currentDrill.title}</h3>

              <div className="bg-[#FCFAF2] rounded-2xl p-3 flex flex-col items-center border border-[#EFE3EC]">
                <SmartIllustration
                  src={currentDrill.visualImage}
                  fallbackSrc="/images/app/baloom/baloom-pregnant-mom.png"
                  alt={currentDrill.title}
                  className="w-52 h-36 object-contain"
                />
              </div>

              <div className="rounded-2xl p-3 bg-[#F6FAFD] border border-[#D4E8F5] space-y-1.5">
                <div className="font-mali text-xs font-bold text-[#357CA3]">3 quy tắc cốt lõi cần nhớ:</div>
                <ol className="list-decimal pl-4 space-y-1 text-xs font-semibold text-[#423A46]">
                  {currentDrill.threeKeyPoints.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ol>
              </div>

              {/* Câu hỏi tình huống thực hành */}
              <div className="rounded-2xl p-3.5 bg-[#FFF7FA] border border-[#F3CFE0] space-y-2">
                <div className="font-mali text-xs font-bold text-[#C95A8A]">
                  Thử phản xạ nhanh: {currentDrill.quiz.question}
                </div>
                <div className="space-y-1.5">
                  {currentDrill.quiz.options.map((opt, idx) => {
                    const chosen = selectedQuizIdx === idx;
                    const bg = !chosen ? '#FFFFFF' : opt.isCorrect ? '#EDF9F4' : '#FFF0F3';
                    const border = !chosen ? '#EADCE5' : opt.isCorrect ? '#6AC4A0' : '#EC7A95';
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          setSelectedQuizIdx(idx);
                          if (opt.isCorrect) {
                            onMarkDrillCompleted(currentDrill.id);
                          }
                        }}
                        className="w-full text-left rounded-xl p-2.5 text-xs font-semibold border transition-all"
                        style={{ background: bg, borderColor: border, color: '#3B323E' }}
                      >
                        <div>{opt.label}</div>
                        {chosen && (
                          <div
                            className="mt-1 text-[11px] font-bold"
                            style={{ color: opt.isCorrect ? '#237A58' : '#C62849' }}
                          >
                            {opt.isCorrect ? '✓ Chính xác! ' : 'Chưa đúng — '}
                            {opt.explain}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsDrillDetailOpen(false);
                  onScrollToTop();
                }}
                className="font-mali w-full py-2.5 rounded-full text-xs font-bold bg-white border border-[#E6D8E2] text-[#584E5C] shadow-2xs active:scale-98"
              >
                ← Quay lại chọn tình huống khác
              </button>
            </div>
          )}
        </div>
      )}

      {/* ==================== SUB-TAB 3: KIẾN THỨC THEO TUỔI BÉ (GOM TỪ LỘ TRÌNH CŨ SANG ĐÂY CHO ĐỠ LOÃNG) ==================== */}
      {!isPregnancy && subTab === 'age_guide' && (
        <div className="space-y-3.5 panel-fade-in">
          {milestones.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5">
              {milestones.map((m, idx) => {
                const active = idx === shownMilestoneIdx;
                const isCurrentAge = idx === autoMilestoneIdx;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPreviewMilestoneIdx(idx === autoMilestoneIdx ? null : idx)}
                    className="font-mali text-[11.5px] font-bold px-3 py-2 rounded-2xl border text-center active:scale-95"
                    style={{
                      background: active ? t.ctaGradient : '#FFFFFF',
                      color: active ? '#FFFFFF' : '#5D5260',
                      borderColor: active ? 'transparent' : '#EADCE5',
                    }}
                  >
                    {m.label} {isCurrentAge ? '(Hiện tại)' : ''}
                  </button>
                );
              })}
            </div>
          )}

          {currentMilestone && (
            <div className="baloom-card baloom-surface p-4 border border-[#F0E1EB] space-y-3">
              <div>
                <span className="font-mali text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                  {currentMilestone.label}
                </span>
                <h3 className="font-mali text-base font-bold text-[#352F36] mt-1">
                  {currentMilestone.title}
                </h3>
              </div>

              <div className="rounded-2xl p-3 bg-[#FFF8FB] border border-[#F4D6E5] text-xs space-y-1">
                <div className="font-mali font-bold text-[#C95A8A]">
                  Giai đoạn phát triển &amp; bé hay bám mẹ:
                </div>
                <p className="text-[#564B59] leading-relaxed">{currentMilestone.wonderWeekNote}</p>
              </div>

              <div className="grid grid-cols-1 gap-2 text-xs">
                <div className="rounded-2xl p-3 bg-[#FCFAF2] border border-[#EDE1EA]">
                  <div className="font-mali font-bold text-[#357CA3] mb-1">Các mốc bé đang học:</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#4E4552]">
                    {currentMilestone.upcomingChanges.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl p-3 bg-[#EDF9F4] border border-[#BEE6D5]">
                  <div className="font-mali font-bold text-[#247A59] mb-1">Lưu ý an toàn giai đoạn này:</div>
                  <ul className="list-disc pl-4 space-y-0.5 text-[#2C5E4B]">
                    {currentMilestone.chokingHazards.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Tranh hướng dẫn cắt thức ăn chống hóc cho bé ăn dặm */}
          {showChokingCard && (
          <div className="baloom-card baloom-surface p-4 border border-[#EFE2EC] space-y-2.5">
            <div className="font-mali text-sm font-bold text-[#C95A8A]">
              Nguyên tắc cắt đồ ăn chống hóc (Từ 6 tháng – 3 tuổi)
            </div>
            <SmartIllustration
              src="/images/app/baloom/step-food-cut-guide.png"
              fallbackSrc="/images/app/lesson-so-cuu-sac-sua.png"
              alt="Cắt dọc đồ ăn tròn chống hóc"
              className="w-full h-40 object-contain bg-[#FCFAF2] rounded-2xl p-2 border border-[#F0E4EC]"
            />
            <p className="text-xs text-[#594E5C] leading-relaxed">
              Quả nho, cà chua bi, xúc xích phải <strong>bổ dọc làm tư</strong> (không cắt khoanh tròn). Tuyệt đối tránh các loại hạt cứng nguyên viên, thạch rau câu và bỏng ngô dưới 4 tuổi.
            </p>
          </div>
          )}
        </div>
      )}
    </div>
  );
};
