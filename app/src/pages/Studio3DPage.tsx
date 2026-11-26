import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api, setStoredToken } from '../api/client';
import type { BabyStage, GenderTheme, UserProfile, VrSessionDetail } from '../types';
import { Baby3DViewer } from '../components/Baby3DViewer';
import { BabyBunnySticker, getThemeTokens } from '../components/BaloomIcons';
import {
  DAILY_SEQUENCES_3D,
  extractVrStuckStepIds,
  OFFLINE_DEMO_VR_SESSIONS,
  POSE_SEQUENCES_3D,
  PRENATAL_3D_MODULES,
  resolveSequenceAndStep,
} from '../data/sequences3d';

interface Studio3DPageProps {
  journey: BabyStage;
  gender: GenderTheme;
  nightMode: boolean;
  isActive: boolean;
  initialPoseId?: string;
  user: UserProfile | null;
  onUserChange: (u: UserProfile | null) => void;
  vrSession: VrSessionDetail | null;
  onVrSessionChange: (session: VrSessionDetail | null) => void;
  completedPrenatalIds?: string[];
  onTogglePrenatalDone?: (moduleId: string) => void;
  onJumpToFirstAid3D?: (scenarioId: string, hotspotZone: string) => void;
  onScrollToTop: () => void;
}

export const Studio3DPage: React.FC<Studio3DPageProps> = ({
  journey,
  gender,
  nightMode,
  isActive,
  initialPoseId,
  user,
  onUserChange,
  vrSession,
  onVrSessionChange,
  completedPrenatalIds = [],
  onTogglePrenatalDone,
  onJumpToFirstAid3D,
  onScrollToTop,
}) => {
  const t = getThemeTokens(gender);
  const isPregnancy = journey === 'PREGNANCY';

  // Hành trình 2 (Đã sinh) CHỈ hiển thị chuỗi chăm sóc cơ bản; Hành trình 1 (Đang bầu) giữ đủ lớp tiền sản (cơ bản + sặc sữa)!
  const availableSequences = useMemo(
    () => (isPregnancy ? POSE_SEQUENCES_3D : DAILY_SEQUENCES_3D),
    [isPregnancy]
  );

  const [sequenceId, setSequenceId] = useState(availableSequences[0].id);
  const [stepIndex, setStepIndex] = useState(0);
  const [playMode, setPlayMode] = useState<'sequence' | 'loop_step'>('sequence');
  const [isPlaying, setIsPlaying] = useState(true);
  const [highlightZone, setHighlightZone] = useState<string | null>(null);

  // VR 6-digit code
  const [codeDigits, setCodeDigits] = useState(vrSession?.claimCode ?? '');
  const [vrError, setVrError] = useState<string | null>(null);
  const [vrLoading, setVrLoading] = useState(false);
  const [savedSessions, setSavedSessions] = useState<VrSessionDetail[]>([]);

  // Optional gentle login dialog
  const authDialogRef = useRef<HTMLDialogElement | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'MOTHER' | 'FATHER'>('MOTHER');
  const [authError, setAuthError] = useState<string | null>(null);

  // Khi đổi hành trình hoặc poseId đầu vào, đảm bảo sequenceId hợp lệ trong danh sách của hành trình hiện tại
  useEffect(() => {
    const resolved = resolveSequenceAndStep(initialPoseId);
    if (availableSequences.some((s) => s.id === resolved.sequenceId)) {
      setSequenceId(resolved.sequenceId);
      setStepIndex(resolved.stepIndex);
    } else if (!availableSequences.some((s) => s.id === sequenceId)) {
      setSequenceId(availableSequences[0].id);
      setStepIndex(0);
    }
    setPlayMode('sequence');
    setIsPlaying(true);
    setHighlightZone(null);
  }, [initialPoseId, isPregnancy, availableSequences]);

  useEffect(() => {
    if (user) {
      void api.getMySessions().then(setSavedSessions).catch(() => {});
    } else {
      setSavedSessions([]);
    }
  }, [user]);

  const activeSequence = useMemo(
    () => availableSequences.find((s) => s.id === sequenceId) ?? availableSequences[0],
    [availableSequences, sequenceId]
  );

  const stuckStepIds = useMemo(() => extractVrStuckStepIds(vrSession), [vrSession]);

  const handleOpenVrNoteOn3D = (pose3dId: string, hotspotZone: string) => {
    const resolved = resolveSequenceAndStep(pose3dId);
    // Trong Hành trình 2, nếu ghi chú VR thuộc nhóm sơ cứu (như #482910 sặc sữa) -> chuyển sang khung 3D sơ cứu tại Tab 5 Cấp cứu!
    if (!isPregnancy && resolved.isFirstAid && onJumpToFirstAid3D) {
      const scenarioId = resolved.sequenceId === 'seq_seizure' ? 'sot-co-giat' : 'sac-sua';
      onJumpToFirstAid3D(scenarioId, hotspotZone);
      return;
    }

    const seq = availableSequences.find((s) => s.id === resolved.sequenceId) ?? availableSequences[0];
    const matchingIdx = seq.steps.findIndex((st) => st.hotspotZone === hotspotZone);
    setSequenceId(seq.id);
    setStepIndex(matchingIdx >= 0 ? matchingIdx : resolved.stepIndex);
    setHighlightZone(hotspotZone);
    setPlayMode('loop_step');
    setIsPlaying(true);
    onScrollToTop();
  };

  const lookupCode = async (rawCode: string) => {
    const clean = rawCode.replace(/\D/g, '').slice(0, 6);
    setCodeDigits(clean);
    if (clean.length < 6) {
      setVrError('Nhập đủ 6 chữ số hiện trên kính VR (hoặc bấm nút mã mẫu bên dưới).');
      return;
    }
    setVrError(null);
    setVrLoading(true);
    try {
      let detail: VrSessionDetail;
      try {
        detail = user ? await api.claimVrSession(clean) : await api.getVrSessionByCode(clean);
      } catch {
        // Fallback offline cho 2 mã demo nếu backend không kết nối khi thuyết trình
        if (OFFLINE_DEMO_VR_SESSIONS[clean]) {
          detail = OFFLINE_DEMO_VR_SESSIONS[clean];
        } else {
          throw new Error('Không tìm thấy mã buổi tập này (hãy kiểm tra lại 6 chữ số hoặc thử mã mẫu #482910).');
        }
      }
      onVrSessionChange(detail);
      if (isPregnancy) {
        const firstRemember = detail.gentleNotes.find((n) => n.kind === 'remember');
        if (firstRemember) {
          setSequenceId('seq_choking');
          setStepIndex(0);
          setHighlightZone(firstRemember.hotspotZone);
        }
      }
      if (user) {
        void api.getMySessions().then(setSavedSessions).catch(() => {});
      }
    } catch (e) {
      setVrError(e instanceof Error ? e.message : 'Không tìm thấy mã buổi tập này.');
    } finally {
      setVrLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res =
        authMode === 'register'
          ? await api.register({ email, password, fullName: fullName || 'Bố Mẹ Bé', role })
          : await api.login({ email, password });
      setStoredToken(res.token);
      onUserChange(res.user);
      authDialogRef.current?.close();
      if (vrSession) {
        try {
          const claimed = await api.claimVrSession(vrSession.claimCode);
          onVrSessionChange(claimed);
          const list = await api.getMySessions();
          setSavedSessions(list);
        } catch {
          // ignore if demo offline session
        }
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Đăng nhập chưa thành công.');
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    onUserChange(null);
  };

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
      {/* NẾU LÀ HÀNH TRÌNH 1 (ĐANG BẦU): Hiện 3 Bài Lớp Tiền Sản 3D có tích xanh 0/3 -> 3/3 */}
      {isPregnancy ? (
        <div className="baloom-card baloom-surface p-3.5 border border-[#F1E2EC] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-mali text-sm font-bold text-[#C95A8A]">Lớp Tiền Sản 3D trước khi sinh</h2>
              <p className="text-[11px] baloom-subtext text-[#736976]">
                Tập quen mắt 3 kỹ năng cốt lõi lúc còn tỉnh táo — đã xong {completedPrenatalIds.length}/{PRENATAL_3D_MODULES.length} bài.
              </p>
            </div>
          </div>
          <div className="space-y-1.5">
            {PRENATAL_3D_MODULES.map((mod) => {
              const selected = sequenceId === mod.sequenceId;
              const done = completedPrenatalIds.includes(mod.id);
              return (
                <div
                  key={mod.id}
                  className="rounded-2xl p-2.5 border flex items-center justify-between gap-2 transition-colors"
                  style={{
                    background: selected ? '#FFF4F8' : '#FCFAF2',
                    borderColor: selected ? '#EB8DB5' : '#EFE2EA',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSequenceId(mod.sequenceId);
                      setStepIndex(0);
                      setPlayMode('sequence');
                      setIsPlaying(true);
                      setHighlightZone(null);
                    }}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="font-mali text-[10.5px] font-bold text-[#468BB0]">{mod.weekHint}</div>
                    <div className="font-mali text-xs font-bold text-[#3B323E] leading-snug">{mod.title}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePrenatalDone?.(mod.id)}
                    className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0 transition-all active:scale-95"
                    style={{
                      background: done ? '#45A582' : '#FFFFFF',
                      color: done ? '#FFFFFF' : '#7C7080',
                      border: done ? 'none' : '1.2px solid #E5D6E0',
                    }}
                  >
                    {done ? '✓ Đã nắm' : 'Đánh dấu'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* NẾU LÀ HÀNH TRÌNH 2 (ĐÃ SINH): Chỉ giữ các chuỗi chăm sóc cơ bản hằng ngày (Sơ cứu đã chuyển sang Tab 5!) */
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="font-mali text-xs font-bold text-[#468BB0]">Động tác chăm sóc hằng ngày (an toàn thực hành ngay)</span>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-0.5 baloom-scroll">
            {availableSequences.map((seq) => {
              const active = seq.id === activeSequence.id;
              return (
                <button
                  key={seq.id}
                  type="button"
                  onClick={() => {
                    setSequenceId(seq.id);
                    setStepIndex(0);
                    setPlayMode('sequence');
                    setIsPlaying(true);
                    setHighlightZone(null);
                  }}
                  className="font-mali px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all flex-shrink-0 active:scale-95"
                  style={{
                    background: active ? t.ctaGradient : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#6A5F6E',
                    border: active ? 'none' : '1.5px solid #ECE0E9',
                  }}
                >
                  {seq.shortLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TRÌNH PHÁT CHUỖI 3D LIÊN HOÀN (DÙNG CHUNG 1 WEBGL CONTEXT KHI TAB NÀY ACTIVE) */}
      <Baby3DViewer
        sequence={activeSequence}
        stepIndex={stepIndex}
        onSelectStep={(idx, enterLoopMode) => {
          setStepIndex(idx);
          setHighlightZone(null);
          if (enterLoopMode) {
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
        isActive={isActive}
      />

      {/* SỔ TAY KÍNH VR 6 SỐ (NƠI NHẬP MÃ DUY NHẤT — KẾ THỪA TỪ MANG BẦU SANG SAU SINH) */}
      <div className="tilted-card-wrap">
        <div className="tilted-backing tilted-backing-right" style={{ background: t.tiltedGradientB }} />
        <div className="baloom-card baloom-surface p-4 border border-[#F0E1EB] space-y-3">
          <div className="flex items-center gap-3">
            <img src="/images/app/vr-connect.png" alt="Kết nối kính VR" className="w-16 h-14 object-contain flex-shrink-0" />
            <div>
              <h3 className="font-mali text-sm font-bold" style={{ color: t.primaryText }}>
                Sổ tay buổi tập Kính VR (Nhập mã 6 số)
              </h3>
              <p className="text-xs baloom-subtext text-[#6D6370] leading-snug">
                {isPregnancy
                  ? 'Tập trên kính VR ở phòng khám sản/shop Mẹ & Bé rồi nhập mã 6 số lưu lại cho tới lúc đón con.'
                  : 'Mọi lời dặn từ kính VR đều lưu tại đây. Bấm "Ôn lại" để mở đúng bước 3D cần nhớ.'}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void lookupCode(codeDigits);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={codeDigits}
              onChange={(e) => setCodeDigits(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Mã 6 số (VD: 482910)"
              className="baloom-input flex-1 px-3 py-2 text-center font-mali text-base tracking-[0.22em] font-bold"
            />
            <button
              type="submit"
              disabled={vrLoading}
              className="font-mali px-4 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95"
              style={{ background: t.ctaGradient }}
            >
              {vrLoading ? 'Đang mở...' : 'Mở mã'}
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#887B8A]">Thử nhanh mã mô phỏng VR:</span>
            <button
              type="button"
              onClick={() => void lookupCode('482910')}
              className="font-mali font-bold px-3 py-1 rounded-full bg-[#FFF0F6] text-[#C95A8A] border border-[#F5CBE0]"
            >
              #482910 (Lưu ý đầu thấp)
            </button>
            <button
              type="button"
              onClick={() => void lookupCode('251126')}
              className="font-mali font-bold px-3 py-1 rounded-full bg-[#EBF6FC] text-[#4589AF] border border-[#C6E4F5]"
            >
              #251126 (Đạt chuẩn)
            </button>
          </div>

          {vrError && <div className="text-xs text-[#C93B5B] font-semibold">{vrError}</div>}

          {vrSession && (
            <div className="space-y-2.5 pt-2 border-t border-[#F1E5EE]">
              <div className="flex items-center gap-2.5">
                <BabyBunnySticker gender={gender} className="w-12 h-12 flex-shrink-0" />
                <div>
                  <div className="font-mali text-xs font-bold">
                    {vrSession.scenarioName} · #{vrSession.claimCode}
                  </div>
                  <div className="text-[11px] baloom-subtext text-[#736976]">
                    Phản ứng {vrSession.reactionSeconds >= 0 ? `${vrSession.reactionSeconds.toFixed(1)}s` : '—'} · Đạt{' '}
                    {vrSession.steps.filter((s) => s.completed).length}/{vrSession.steps.length} bước
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                {vrSession.gentleNotes.map((note, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleOpenVrNoteOn3D(note.pose3dId, note.hotspotZone)}
                    className="w-full text-left rounded-2xl p-2.5 transition-transform active:scale-99 border"
                    style={{
                      background: note.kind === 'praise' ? '#EDF8F4' : '#FFF4F8',
                      borderColor: note.kind === 'praise' ? '#BCE4D5' : '#F4B9D2',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mali text-xs font-bold"
                        style={{ color: note.kind === 'praise' ? '#2E8565' : '#C95A8A' }}
                      >
                        {note.title}
                      </span>
                      <span className="font-mali text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-[#4B8BB0] flex-shrink-0">
                        {!isPregnancy && resolveSequenceAndStep(note.pose3dId).isFirstAid
                          ? 'Ôn 3D ở Cấp cứu →'
                          : 'Lặp bước này ↑'}
                      </span>
                    </div>
                    <p className="text-xs text-[#544B56] mt-0.5 leading-snug">{note.detail}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Lưu tài khoản (tùy chọn) */}
          <div className="pt-2 border-t border-[#F1E6EE] flex items-center justify-between gap-2 text-xs">
            {user ? (
              <>
                <span className="text-[#5A7B90]">
                  Sổ tay của <strong>{user.fullName}</strong> ({savedSessions.length} buổi)
                </span>
                <button type="button" onClick={handleLogout} className="font-mali font-bold text-[#C95A8A]">
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <span className="baloom-subtext text-[#7E7380]">Lưu sổ tay VR giữa nhiều máy?</span>
                <button
                  type="button"
                  onClick={() => authDialogRef.current?.showModal()}
                  className="font-mali font-bold px-3 py-1 rounded-full bg-[#F6ECF3] text-[#8E5B80]"
                >
                  Đăng nhập / Lưu
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Native <dialog> đăng nhập / đăng ký nhẹ */}
      <dialog
        ref={authDialogRef}
        className="baloom-dialog rounded-[28px] p-0 backdrop:bg-black/45 max-w-sm w-[92%] m-auto border-0 bg-transparent"
      >
        <div className="bg-[#FCFAF2] rounded-[28px] overflow-hidden border-2 border-[#F4D5E2] shadow-xl">
          <div className="p-4 text-center" style={{ background: t.ctaGradient }}>
            <h3 className="font-mali text-lg font-bold text-white">
              {authMode === 'register' ? 'Tạo sổ tay cho Bố & Mẹ' : 'Mở lại sổ tay của bạn'}
            </h3>
            <p className="font-mali text-xs text-white/95">Chỉ cần khi muốn lưu cố định ghi chú từ kính VR</p>
          </div>

          <form onSubmit={handleAuthSubmit} className="p-4 space-y-3">
            {authMode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('MOTHER')}
                    className="font-mali py-1.5 rounded-full text-xs font-bold"
                    style={{
                      background: role === 'MOTHER' ? '#EB8DB5' : '#FFFFFF',
                      color: role === 'MOTHER' ? '#FFFFFF' : '#C95A8A',
                      border: '1.5px solid #EB8DB5',
                    }}
                  >
                    Tôi là Mẹ
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('FATHER')}
                    className="font-mali py-1.5 rounded-full text-xs font-bold"
                    style={{
                      background: role === 'FATHER' ? '#A8D1E7' : '#FFFFFF',
                      color: role === 'FATHER' ? '#FFFFFF' : '#4589AF',
                      border: '1.5px solid #A8D1E7',
                    }}
                  >
                    Tôi là Bố
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Tên hiển thị (VD: Bố Bé Mây)"
                  className="baloom-input w-full px-3 py-2 text-sm text-[#352F36]"
                />
              </>
            )}

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email của bạn"
              className="baloom-input w-full px-3 py-2 text-sm text-[#352F36]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mật khẩu (từ 6 ký tự)"
              className="baloom-input w-full px-3 py-2 text-sm text-[#352F36]"
            />

            {authError && <div className="text-xs text-[#C93B5B] font-semibold">{authError}</div>}

            <button
              type="submit"
              className="font-mali w-full py-2.5 rounded-full text-sm font-bold text-white shadow-sm"
              style={{ background: t.ctaGradient }}
            >
              {authMode === 'register' ? 'Tạo sổ tay & Lưu ngay' : 'Đăng nhập'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => setAuthMode((m) => (m === 'register' ? 'login' : 'register'))}
                className="font-mali font-bold text-[#4B8BB0]"
              >
                {authMode === 'register' ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có? Tạo mới nhanh'}
              </button>
              <button type="button" onClick={() => authDialogRef.current?.close()} className="font-mali text-[#8E8190]">
                Để sau
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
};
