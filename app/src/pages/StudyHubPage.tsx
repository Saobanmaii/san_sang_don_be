import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api, setStoredToken } from '../api/client';
import type { BabyStage, GenderTheme, TheoryQuizRecord, UserProfile, VrSessionDetail } from '../types';
import { Baby3DViewer } from '../components/Baby3DViewer';
import { BabyBunnySticker, getThemeTokens } from '../components/BaloomIcons';
import { CameraAiPracticeBox } from '../components/CameraAiPracticeBox';
import { SmartIllustration } from '../components/SmartIllustration';
import { TheoryQuizPage, type QuizEntryMode } from '../components/TheoryQuizPage';
import {
  extractVrStuckStepIds,
  findVrLessonReport,
  getVrCourseCurriculumReport,
  OFFLINE_DEMO_VR_SESSIONS,
  POSE_SEQUENCES_3D,
  resolvePose3D,
} from '../data/sequences3d';
import type { VrLessonReport } from '../data/sequences3d';
import {
  findPracticeLesson,
  findTheoryLesson,
  findTheoryTopic,
  getImageSafetyNote,
  getLessonsByTopic,
  getOrderedPracticeLessons,
  getOrderedTheoryTopics,
  getTheoryPassTarget,
  PRACTICE_LESSONS,
  STOOL_COLOR_CARDS,
  THEORY_LESSONS,
} from '../data/learningCurriculum';
import type {
  PracticeLesson,
  PracticeVisualCard,
  QuizQuestionItem,
  StoolColorId,
  TheoryLesson,
  TheorySection,
} from '../data/learningCurriculum';
import { getEmergencyScenario } from '../data/emergencyTriageData';
import { PREGNANCY_RED_FLAGS } from '../data/pregnancyData';
import { idleChip, NIGHT, NIGHT_TONES, pickNight, type TonePalette } from '../utils/nightTone';

export interface StudyHubPageProps {
  journey: BabyStage;
  ageWeeks: number;
  pregnancyWeek: number;
  gender: GenderTheme;
  nightMode: boolean;
  isActive: boolean;
  initialSubTab?: 'practice' | 'theory' | '3d' | 'drills' | 'age_guide';
  initialPoseId?: string;
  initialPracticeId?: string;
  initialTheoryId?: string;
  studyNonce?: number;
  user: UserProfile | null;
  onUserChange: (u: UserProfile | null) => void;
  vrSession: VrSessionDetail | null;
  onVrSessionChange: (session: VrSessionDetail | null) => void;
  completedPracticeIds: string[];
  /** Nút "Đánh dấu đã luyện" ở đầu bài: bật/tắt thủ công */
  onTogglePracticeDone: (lessonId: string) => void;
  /** Đúng hết quiz: chỉ thêm vào danh sách đã luyện (không bao giờ bỏ đánh dấu) */
  onMarkPracticeDone?: (lessonId: string) => void;
  completedTheoryIds: string[];
  onMarkTheoryDone: (lessonId: string) => void;
  theoryQuizProgress?: Record<string, TheoryQuizRecord>;
  onSaveTheoryQuizResult?: (lessonId: string, record: TheoryQuizRecord, passed: boolean) => void;
  onJumpToSos?: (scenarioId?: string, highlightZone?: string) => void;
  onScrollToTop: () => void;
}

type StudySubTab = 'practice' | 'theory';

interface StudyTarget {
  subTab: StudySubTab;
  practiceId: string | null;
  theoryId: string | null;
  stepIndex: number;
}

const VR_SAMPLE_CODES = [
  { code: '482910', hint: 'Có lỗi cần ôn' },
  { code: '251126', hint: 'Đạt chuẩn 4 bài' },
] as const;

/** Các bài có trên kính VR (getVrCourseCurriculumReport, có thêm bài co giật). */
const VR_LESSON_SEQUENCE_IDS = new Set([
  'seq_daily_cradle',
  'seq_daily_burp_crib',
  'seq_spitup_tilt',
  'seq_choking',
  'seq_seizure',
]);

/** Màu cho trạng thái 1 bài trên kính VR (ban ngày) */
const VR_STATUS_STYLE: Record<VrLessonReport['status'], TonePalette> = {
  passed: { bg: '#F6FCF9', border: '#B5E4D0', fg: '#247A59' },
  has_errors: { bg: '#FFF8EC', border: '#F0D79A', fg: '#8A5A00' },
  not_practiced: { bg: '#F7F5F8', border: '#E4DCE6', fg: '#776C7B' },
};

const VR_STATUS_NIGHT: Record<VrLessonReport['status'], TonePalette> = {
  passed: NIGHT_TONES.green,
  has_errors: NIGHT_TONES.amber,
  not_practiced: NIGHT_TONES.neutral,
};

/** Ảnh đối chiếu: Làm đúng / Cần tránh / Minh họa thêm */
const VISUAL_KIND_STYLE: Record<PracticeVisualCard['kind'], { label: string; bg: string; border: string; fg: string }> = {
  correct: { label: '✓ Làm đúng', bg: '#F6FCF9', border: '#B5E4D0', fg: '#247A59' },
  avoid: { label: '✕ Cần tránh', bg: '#FFF4F6', border: '#F3BCCB', fg: '#C62849' },
  guide: { label: 'Minh họa thêm', bg: '#F2F9FD', border: '#C6E3F4', fg: '#357CA3' },
};

const VISUAL_KIND_NIGHT: Record<PracticeVisualCard['kind'], TonePalette> = {
  correct: NIGHT_TONES.green,
  avoid: NIGHT_TONES.red,
  guide: NIGHT_TONES.blue,
};

const CALLOUT_STYLE: Record<NonNullable<TheorySection['callout']>['kind'], { label: string; bg: string; border: string; fg: string }> = {
  tip: { label: 'Mẹo nhỏ', bg: '#F2F9FD', border: '#C6E3F4', fg: '#2F6F94' },
  warning: { label: 'Lưu ý', bg: '#FFF8E6', border: '#F0D79A', fg: '#7A5200' },
  danger: { label: 'Nguy hiểm', bg: '#FFF1F4', border: '#F0A4B8', fg: '#B3264A' },
};

const CALLOUT_NIGHT: Record<NonNullable<TheorySection['callout']>['kind'], TonePalette> = {
  tip: NIGHT_TONES.blue,
  warning: NIGHT_TONES.amber,
  danger: NIGHT_TONES.red,
};

/** Khung ngắm Camera AI cho 2 bài nguy cấp chưa có chuỗi 3D */
const CAMERA_FALLBACK: Record<string, { hotspot: string; mantra: string }> = {
  prac_choking_toddler: {
    hotspot: 'Nắm tay trên rốn, dưới mũi ức',
    mantra: 'Luân phiên 5 vỗ lưng – 5 ép bụng, giật vào trong và lên trên',
  },
  prac_burn_fall: {
    hotspot: 'Vùng bỏng dưới vòi nước mát',
    mantra: 'Xả nước mát chảy nhẹ đủ 20 phút, không bôi gì lên vết bỏng',
  },
};

/** Ở Học tập gọi là nhịp chuyển động, bỏ tiền tố kiểu SOS ("B1: "). */
function stripStepPrefix(label: string): string {
  return label.replace(/^\s*(?:B|Bước\s*)\d+\s*[:.\-–]\s*/i, '');
}

function normalizeSubTab(tab?: StudyHubPageProps['initialSubTab']): StudySubTab {
  return tab === 'theory' || tab === 'age_guide' ? 'theory' : 'practice';
}

/** Đọc các tham số nhảy trang (kể cả tên cũ '3d' / 'drills' / 'age_guide' và mã tư thế 3D cũ). */
function resolveStudyTarget(
  initialSubTab: StudyHubPageProps['initialSubTab'],
  initialPoseId: string | undefined,
  initialPracticeId: string | undefined,
  initialTheoryId: string | undefined,
): StudyTarget {
  if (initialTheoryId && findTheoryLesson(initialTheoryId)) {
    return { subTab: 'theory', practiceId: null, theoryId: initialTheoryId, stepIndex: 0 };
  }
  if (initialPracticeId && findPracticeLesson(initialPracticeId)) {
    return { subTab: 'practice', practiceId: initialPracticeId, theoryId: null, stepIndex: 0 };
  }
  if (initialPoseId) {
    const direct = PRACTICE_LESSONS.find((l) => l.sequence3dId === initialPoseId);
    if (direct) return { subTab: 'practice', practiceId: direct.id, theoryId: null, stepIndex: 0 };
    const legacy = resolvePose3D(initialPoseId);
    const viaLegacy = legacy ? PRACTICE_LESSONS.find((l) => l.sequence3dId === legacy.sequenceId) : undefined;
    if (legacy && viaLegacy) {
      return { subTab: 'practice', practiceId: viaLegacy.id, theoryId: null, stepIndex: legacy.stepIndex };
    }
  }
  return { subTab: normalizeSubTab(initialSubTab), practiceId: null, theoryId: null, stepIndex: 0 };
}

/** Tên ngắn của kịch bản SOS (bé: EMERGENCY_SCENARIOS · bầu: PREGNANCY_RED_FLAGS tiền tố prf_). */
function getSosLabel(id: string): string | null {
  if (id.startsWith('prf_')) {
    const flag = PREGNANCY_RED_FLAGS.find((f) => f.id === id);
    return flag ? flag.shortTitle ?? flag.title : null;
  }
  return getEmergencyScenario(id)?.shortTitle ?? null;
}

const isCorrectAnswer = (q: QuizQuestionItem, picked: number | undefined) =>
  picked !== undefined && q.options[picked]?.isCorrect === true;

export default function StudyHubPage({
  journey,
  gender,
  nightMode,
  isActive,
  initialSubTab,
  initialPoseId,
  initialPracticeId,
  initialTheoryId,
  studyNonce = 0,
  user,
  onUserChange,
  vrSession,
  onVrSessionChange,
  completedPracticeIds,
  onTogglePracticeDone,
  onMarkPracticeDone,
  completedTheoryIds,
  onMarkTheoryDone,
  theoryQuizProgress = {},
  onSaveTheoryQuizResult,
  onJumpToSos,
  onScrollToTop,
}: StudyHubPageProps) {
  const t = getThemeTokens(gender);
  const isPregnancy = journey === 'PREGNANCY';
  const night = nightMode;

  // Màu inline theo ngày/đêm (màu đặt bằng class đã được index.css đổi trong .nm-scope)
  const vrStatus = (status: VrLessonReport['status']) =>
    night ? VR_STATUS_NIGHT[status] : VR_STATUS_STYLE[status];
  const visualKind = (kind: PracticeVisualCard['kind']) =>
    night ? { ...VISUAL_KIND_STYLE[kind], ...VISUAL_KIND_NIGHT[kind] } : VISUAL_KIND_STYLE[kind];
  const calloutStyle = (kind: NonNullable<TheorySection['callout']>['kind']) =>
    night ? { ...CALLOUT_STYLE[kind], ...CALLOUT_NIGHT[kind] } : CALLOUT_STYLE[kind];
  const pinkSoft = pickNight(night, { bg: '#FFF0F6', fg: '#C95A8A', border: '#F3C5DA' }, NIGHT_TONES.pink);
  const blueSoft = pickNight(night, { bg: '#EBF6FC', fg: '#357CA3', border: '#C7E2F3' }, NIGHT_TONES.blue);
  const redSoft = pickNight(night, { bg: '#FFE8EE', fg: '#C62849', border: '#F3C5D5' }, NIGHT_TONES.red);
  /** Nền thẻ bài trong danh sách: đã xong (xanh) · nguy cấp (hồng) · thường */
  const rowSurface = (done: boolean, urgent: boolean) =>
    night
      ? {
          bg: done ? '#1B302E' : urgent ? '#2A1F30' : NIGHT.surface,
          border: done ? NIGHT_TONES.green.border : urgent ? '#5E3346' : '#2F3A56',
        }
      : {
          bg: done ? '#F6FCF9' : urgent ? '#FFF8FA' : '#FFFFFF',
          border: done ? '#B5E4D0' : urgent ? '#F3C5D5' : '#ECE0E9',
        };

  const [initialTarget] = useState(() =>
    resolveStudyTarget(initialSubTab, initialPoseId, initialPracticeId, initialTheoryId),
  );
  const [subTab, setSubTab] = useState<StudySubTab>(initialTarget.subTab);
  const [openPracticeId, setOpenPracticeId] = useState<string | null>(initialTarget.practiceId);
  const [openTheoryId, setOpenTheoryId] = useState<string | null>(initialTarget.theoryId);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  /** Hướng chuyển màn để chọn hiệu ứng: forward = mở bài / sang mục phải, back = quay lại / sang mục trái */
  const [navDir, setNavDir] = useState<'forward' | 'back'>('forward');

  // Mô hình 3D của bài Luyện tập đang mở
  const viewerCardRef = useRef<HTMLDivElement>(null);
  const [stepIndex, setStepIndex] = useState(initialTarget.stepIndex);
  const [playMode, setPlayMode] = useState<'sequence' | 'loop_step'>('sequence');
  const [isPlaying, setIsPlaying] = useState(true);
  const [highlightZone, setHighlightZone] = useState<string | null>(null);

  // Quiz (khóa theo id câu hỏi, id là duy nhất trong toàn kho) & bảng màu phân
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [stoolColorId, setStoolColorId] = useState<StoolColorId | null>(null);
  // Trang Quiz kiểm tra riêng cho từng bài Lý thuyết
  const [theoryQuizView, setTheoryQuizView] = useState<{
    lessonId: string;
    mode: QuizEntryMode;
    nonce: number;
  } | null>(null);

  // Kính VR
  const [codeDigits, setCodeDigits] = useState(() => vrSession?.claimCode ?? '');
  const [vrLoading, setVrLoading] = useState(false);
  const [vrError, setVrError] = useState<string | null>(null);
  const [savedVrSessions, setSavedVrSessions] = useState<VrSessionDetail[]>([]);
  const [showVrCodeSwap, setShowVrCodeSwap] = useState(false);
  const [showAuthBox, setShowAuthBox] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  /** Mỗi lần tra mã VR tăng 1; chỉ áp phản hồi của lần tra mới nhất (tránh mã cũ về sau đè mã mới) */
  const vrRequestIdRef = useRef(0);

  // Nhảy trang từ nơi khác (Hôm nay, Hỏi AI, SOS...): studyNonce đổi thì áp lại initial*
  useEffect(() => {
    const target = resolveStudyTarget(initialSubTab, initialPoseId, initialPracticeId, initialTheoryId);
    setSubTab(target.subTab);
    setOpenPracticeId(target.practiceId);
    setOpenTheoryId(target.theoryId);
    setStepIndex(target.stepIndex);
    setPlayMode('sequence');
    setIsPlaying(true);
    setHighlightZone(null);
    setQuizAnswers({});
    setStoolColorId(null);
    setTheoryQuizView(null);
  }, [initialSubTab, initialPoseId, initialPracticeId, initialTheoryId, studyNonce]);

  useEffect(() => {
    if (vrSession?.claimCode) {
      setCodeDigits((prev) => (prev ? prev : vrSession.claimCode));
    }
  }, [vrSession?.claimCode]);

  useEffect(() => {
    if (user) {
      void api.getMySessions().then(setSavedVrSessions).catch(() => {});
    } else {
      setSavedVrSessions([]);
    }
  }, [user, vrSession?.claimed]);

  const dailyLessons = useMemo(() => getOrderedPracticeLessons(journey, 'daily'), [journey]);
  const urgentLessons = useMemo(() => getOrderedPracticeLessons(journey, 'urgent'), [journey]);
  const orderedPracticeLessons = useMemo(() => [...dailyLessons, ...urgentLessons], [dailyLessons, urgentLessons]);
  const orderedTopics = useMemo(() => getOrderedTheoryTopics(journey), [journey]);
  const orderedTheoryLessons = useMemo(
    () => orderedTopics.flatMap((topic) => getLessonsByTopic(topic.id)),
    [orderedTopics],
  );

  const practiceDoneCount = PRACTICE_LESSONS.filter((l) => completedPracticeIds.includes(l.id)).length;
  const theoryDoneCount = THEORY_LESSONS.filter((l) => completedTheoryIds.includes(l.id)).length;

  const openPracticeLesson = openPracticeId ? findPracticeLesson(openPracticeId) ?? null : null;
  const openTheoryLesson = openTheoryId ? findTheoryLesson(openTheoryId) ?? null : null;
  const activeSequence = openPracticeLesson?.sequence3dId
    ? POSE_SEQUENCES_3D.find((s) => s.id === openPracticeLesson.sequence3dId) ?? null
    : null;

  // Sổ tay VR: tổng hợp kết quả các bài có trên kính (dùng chung cho Bầu & Sau sinh)
  const vrReport = useMemo(() => getVrCourseCurriculumReport(vrSession, { includeSeizure: true }), [vrSession]);

  // Nhịp 3D bị lỗi trên VR: gộp từ lời dặn và bảng tổng hợp (để Baby3DViewer đánh dấu)
  const stuckStepIds = useMemo(() => {
    const ids = new Set(extractVrStuckStepIds(vrSession));
    for (const lesson of vrReport?.lessons ?? []) {
      if (lesson.status !== 'has_errors') continue;
      const stepId = POSE_SEQUENCES_3D.find((s) => s.id === lesson.sequenceId)?.steps[lesson.stepIndex]?.id;
      if (stepId) ids.add(stepId);
    }
    return Array.from(ids);
  }, [vrSession, vrReport]);

  // Cả hai hành trình mở được SOS của nhau: App.tsx chọn đúng màn SOS theo tiền tố mã (prf_* = cờ đỏ thai kỳ)
  const canOpenSos = (id: string | null | undefined): id is string => {
    if (!id || !onJumpToSos) return false;
    return getSosLabel(id) !== null;
  };

  // Số thứ tự hiển thị theo đúng thứ tự chủ đề của hành trình (tránh "Chủ đề 1, 3, 2")
  const theoryDisplayNo = useMemo(() => {
    const map = new Map<string, { topicNo: number; lessonNo: string }>();
    orderedTopics.forEach((topic, ti) => {
      getLessonsByTopic(topic.id).forEach((lesson, li) => {
        map.set(lesson.id, { topicNo: ti + 1, lessonNo: `${ti + 1}.${li + 1}` });
      });
    });
    return map;
  }, [orderedTopics]);
  const displayLessonNo = (lesson: TheoryLesson) => theoryDisplayNo.get(lesson.id)?.lessonNo ?? lesson.lessonNo;

  // ==================== ĐIỀU HƯỚNG DANH SÁCH ↔ CHI TIẾT ====================

  const switchSubTab = (tab: StudySubTab) => {
    if (tab === subTab && !openPracticeId && !openTheoryId && !theoryQuizView) return;
    const hadDetail = Boolean(openPracticeId || openTheoryId || theoryQuizView);
    setNavDir(tab === 'theory' ? 'forward' : 'back');
    setSubTab(tab);
    setOpenPracticeId(null);
    setOpenTheoryId(null);
    setTheoryQuizView(null);
    if (hadDetail) onScrollToTop();
  };

  const openPractice = (
    lessonId: string,
    opts?: { stepIndex?: number; highlightZone?: string | null; loop?: boolean },
  ) => {
    setNavDir('forward');
    setSubTab('practice');
    setOpenTheoryId(null);
    setTheoryQuizView(null);
    setOpenPracticeId(lessonId);
    setStepIndex(opts?.stepIndex ?? 0);
    setHighlightZone(opts?.highlightZone ?? null);
    setPlayMode(opts?.loop ? 'loop_step' : 'sequence');
    setIsPlaying(true);
    setQuizAnswers({});
    setShowVrCodeSwap(false);
    onScrollToTop();
  };

  const closePractice = () => {
    setNavDir('back');
    setOpenPracticeId(null);
    onScrollToTop();
  };

  const openTheory = (lessonId: string) => {
    setNavDir('forward');
    setSubTab('theory');
    setOpenPracticeId(null);
    setOpenTheoryId(lessonId);
    setTheoryQuizView(null);
    setQuizAnswers({});
    setStoolColorId(null);
    onScrollToTop();
  };

  const closeTheory = () => {
    setNavDir('back');
    setOpenTheoryId(null);
    setTheoryQuizView(null);
    onScrollToTop();
  };

  const openTheoryQuiz = (lessonId: string, mode: QuizEntryMode = 'exam') => {
    setNavDir('forward');
    setSubTab('theory');
    setOpenPracticeId(null);
    setOpenTheoryId(lessonId);
    setTheoryQuizView((prev) => ({ lessonId, mode, nonce: (prev?.nonce ?? 0) + 1 }));
    onScrollToTop();
  };

  const closeTheoryQuizToLesson = () => {
    setNavDir('back');
    setTheoryQuizView(null);
    onScrollToTop();
  };

  // ==================== KÍNH VR ====================

  const lookupCode = async (rawCode: string) => {
    const clean = rawCode.replace(/\D/g, '').slice(0, 6);
    const requestId = ++vrRequestIdRef.current;
    const isLatest = () => requestId === vrRequestIdRef.current;
    setCodeDigits(clean);
    if (clean.length < 6) {
      onVrSessionChange(null);
      setVrLoading(false);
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
      if (!isLatest()) return;
      if (user && !detail.claimed) {
        try {
          detail = await api.claimVrSession(detail.claimCode);
        } catch {
          // giữ kết quả đã tra nếu là mã mẫu offline
        }
      }
      if (!isLatest()) return;
      onVrSessionChange(detail);
      setShowVrCodeSwap(false);
    } catch (err) {
      if (!isLatest()) return;
      onVrSessionChange(null);
      setVrError(err instanceof Error ? err.message : 'Chưa tìm thấy mã buổi tập này.');
    } finally {
      if (isLatest()) setVrLoading(false);
    }
  };

  /** Từ Sổ tay VR: mở trang chi tiết đúng bài, có lỗi thì lặp đúng nhịp lỗi + sáng vùng tay */
  const openLessonFromVr = (lesson: VrLessonReport) => {
    const target = PRACTICE_LESSONS.find((l) => l.sequence3dId === lesson.sequenceId);
    if (!target) return;
    const hasError = lesson.status === 'has_errors' && Boolean(lesson.hotspotZone);
    openPractice(target.id, {
      stepIndex: lesson.stepIndex,
      highlightZone: hasError ? lesson.hotspotZone : null,
      loop: hasError,
    });
  };

  /** Trong trang chi tiết: nhảy tới nhịp 3D bị lỗi trên VR, cuộn lên khung mô hình */
  const jumpToVrErrorStep = (lesson: VrLessonReport) => {
    setStepIndex(lesson.stepIndex);
    setHighlightZone(lesson.hotspotZone);
    setPlayMode('loop_step');
    setIsPlaying(true);
    viewerCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  /** Bài sơ cứu: mở thẳng kịch bản SOS tương ứng */
  const openLessonInSos = (lesson: VrLessonReport) => {
    if (!onJumpToSos) return;
    const scenarioId = lesson.sequenceId === 'seq_seizure' ? 'sot-co-giat' : 'sac-sua';
    onJumpToSos(scenarioId, lesson.hotspotZone ?? undefined);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);
    try {
      const res =
        authMode === 'register'
          ? await api.register({ email, password, fullName: fullName || 'Bố Mẹ Bé', role: 'MOTHER' })
          : await api.login({ email, password });
      setStoredToken(res.token);
      onUserChange(res.user);
      let claimedOk = Boolean(vrSession?.claimed);
      if (vrSession && !vrSession.claimed) {
        const claimReqId = vrRequestIdRef.current;
        try {
          const claimed = await api.claimVrSession(vrSession.claimCode);
          if (claimReqId === vrRequestIdRef.current) {
            onVrSessionChange(claimed);
          }
          claimedOk = Boolean(claimed.claimed);
        } catch {
          // bỏ qua nếu là mã mẫu offline
        }
      }
      setShowAuthBox(false);
      setAuthNotice(
        !vrSession
          ? 'Đã đăng nhập. Các buổi tập VR bạn tra từ giờ sẽ được lưu vào tài khoản.'
          : claimedOk
            ? 'Đã đăng nhập & lưu sổ tay VR vào tài khoản của bạn!'
            : 'Đã đăng nhập. Mã mẫu minh họa không lưu vào tài khoản; mã thật từ kính sẽ được lưu.',
      );
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Không thể đăng nhập.');
    }
  };

  const handleLogout = () => {
    setStoredToken(null);
    onUserChange(null);
    setSavedVrSessions([]);
    setAuthNotice(null);
  };

  // ==================== QUIZ ====================

  const answerQuiz = (
    question: QuizQuestionItem,
    optionIdx: number,
    questions: QuizQuestionItem[],
    onAllCorrect: () => void,
  ) => {
    if (quizAnswers[question.id] !== undefined) return;
    const next = { ...quizAnswers, [question.id]: optionIdx };
    setQuizAnswers(next);
    if (questions.every((q) => isCorrectAnswer(q, next[q.id]))) onAllCorrect();
  };

  const retryWrongAnswers = (questions: QuizQuestionItem[]) => {
    setQuizAnswers((prev) => {
      const next = { ...prev };
      for (const q of questions) {
        if (next[q.id] !== undefined && !isCorrectAnswer(q, next[q.id])) delete next[q.id];
      }
      return next;
    });
  };

  // ==================== KHỐI GIAO DIỆN DÙNG LẠI ====================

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

  /** Nhãn VR nhỏ trên thẻ bài học (chỉ hiện khi đã kết nối mã kính và bài có trên kính) */
  const renderVrBadge = (seqId: string | null) => {
    if (!vrReport || !seqId || !VR_LESSON_SEQUENCE_IDS.has(seqId)) return null;
    const lesson = findVrLessonReport(vrReport, seqId);
    const style = vrStatus(lesson?.status ?? 'not_practiced');
    return (
      <span
        className="font-mali inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border"
        style={{ background: style.bg, borderColor: style.border, color: style.fg }}
      >
        {lesson?.badgeLabel ?? 'VR: Chưa tập'}
      </span>
    );
  };

  /** Ô nhập mã VR 6 số + nút Kết nối + mã mẫu (dùng ở trang danh sách và trang chi tiết) */
  const renderVrCodeInput = () => (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={codeDigits}
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, '').slice(0, 6);
            setCodeDigits(next);
            if (vrError) setVrError(null);
            if (vrLoading) {
              // Đang tra mã cũ mà người dùng gõ mã khác: bỏ kết quả của lần tra cũ
              vrRequestIdRef.current += 1;
              setVrLoading(false);
            }
            if (vrSession && next !== vrSession.claimCode) {
              onVrSessionChange(null);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void lookupCode(codeDigits);
          }}
          placeholder="Nhập mã 6 số (vd: 482910)"
          className="baloom-input flex-1 min-w-0 min-h-10 px-3.5 py-2 text-sm font-bold tracking-widest text-center"
        />
        <button
          type="button"
          disabled={vrLoading}
          onClick={() => void lookupCode(codeDigits)}
          className="font-mali min-h-10 px-4 py-2 rounded-2xl text-xs font-bold text-white shadow-xs active:scale-95 transition-transform flex-shrink-0"
          style={{ background: t.ctaGradient }}
        >
          {vrLoading ? '...' : 'Kết nối'}
        </button>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
        <span className="text-[#857A88]">Mã mẫu thử ngay:</span>
        {VR_SAMPLE_CODES.map((sample) => {
          const isCurrentSample = vrSession?.claimCode === sample.code;
          return (
            <button
              key={sample.code}
              type="button"
              onClick={() => void lookupCode(sample.code)}
              className="font-mali min-h-8 font-bold px-2.5 py-1 rounded-full border transition-all active:scale-95"
              style={{
                background: isCurrentSample ? '#357CA3' : blueSoft.bg,
                color: isCurrentSample ? '#FFFFFF' : blueSoft.fg,
                borderColor: isCurrentSample ? '#357CA3' : blueSoft.border,
              }}
            >
              #{sample.code} ({sample.hint})
            </button>
          );
        })}
      </div>

      {vrError && <div className="rounded-xl p-2.5 bg-[#FFF1F4] text-xs font-semibold text-[#C62849]">{vrError}</div>}
    </div>
  );

  /** Các thao tác đã làm trên VR (bài sơ cứu sặc) */
  const renderVrStepLines = (lesson: VrLessonReport) =>
    lesson.steps.length > 0 && (
      <div className="rounded-xl p-2 bg-white border border-[#EFE2EC] space-y-1">
        <div className="font-mali text-[10.5px] font-bold text-[#3E7FA3]">
          {lesson.steps.length} thao tác đã làm trên kính VR:
        </div>
        {lesson.steps.map((st) => (
          <div
            key={st.id}
            className="flex items-start justify-between gap-2 text-[11px] px-2 py-1 rounded-lg"
            style={
              night
                ? {
                    background: st.hasError ? NIGHT_TONES.amber.bg : NIGHT_TONES.green.bg,
                    color: st.hasError ? NIGHT_TONES.amber.fg : NIGHT_TONES.green.fg,
                  }
                : {
                    background: st.hasError ? '#FFF7E8' : '#F6FCF9',
                    color: st.hasError ? '#8A5A00' : '#216E50',
                  }
            }
          >
            <span className="font-semibold min-w-0 leading-snug">
              {st.hasError ? '⚠ ' : '✓ '}
              {stripStepPrefix(st.label)}
            </span>
            <span className="font-mali font-bold flex-shrink-0">
              {st.done}/{st.required} lần · {st.completedAtSecond}s
            </span>
          </div>
        ))}
      </div>
    );

  /** Dòng điểm · thời gian · phản xạ */
  const formatVrScoreLine = (lesson: VrLessonReport) => {
    const parts: string[] = [];
    if (lesson.score !== null) parts.push(`Điểm ${lesson.score}/100${lesson.scoreEstimated ? ' (ước tính)' : ''}`);
    if (lesson.totalSeconds !== null) parts.push(`${lesson.totalSeconds.toFixed(1)}s`);
    if (lesson.reactionSeconds !== null) parts.push(`phản xạ ${lesson.reactionSeconds.toFixed(1)}s`);
    return parts.join(' · ');
  };

  /** Xóa toàn bộ câu trả lời của một bộ quiz để làm lại từ đầu */
  const resetQuiz = (questions: QuizQuestionItem[]) => {
    setQuizAnswers((prev) => {
      const next = { ...prev };
      for (const q of questions) delete next[q.id];
      return next;
    });
  };

  /**
   * Quiz 2–3 câu: chọn 1 lần mỗi câu, hiện giải thích từng đáp án; đúng hết thì gọi onAllCorrect.
   * onAllCorrect chỉ THÊM đánh dấu hoàn thành (idempotent), nên làm lại quiz không làm lệch tiến độ.
   */
  const renderQuiz = (opts: {
    title: string;
    questions: QuizQuestionItem[];
    alreadyDone: boolean;
    doneHint: string;
    onAllCorrect: () => void;
  }) => {
    const { title, questions, alreadyDone, doneHint, onAllCorrect } = opts;
    const answeredCount = questions.filter((q) => quizAnswers[q.id] !== undefined).length;
    const correctCount = questions.filter((q) => isCorrectAnswer(q, quizAnswers[q.id])).length;
    const allAnswered = answeredCount === questions.length;
    const allCorrect = correctCount === questions.length;
    const badgeDone = allCorrect || (alreadyDone && answeredCount === 0);
    const badgeStyle = badgeDone
      ? pickNight(night, { bg: '#EDF9F4', fg: '#247A59', border: '#B5E4D0' }, NIGHT_TONES.green)
      : pinkSoft;

    const optionStyle = (answered: boolean, isCorrect: boolean, isPicked: boolean) => {
      if (!answered) {
        return night
          ? { bg: NIGHT.raised, border: '#3A4560', fg: NIGHT.body }
          : { bg: '#FFFFFF', border: '#E7DAE3', fg: '#3F3642' };
      }
      if (isCorrect) return night ? NIGHT_TONES.green : { bg: '#EDF9F4', border: '#8FD3B6', fg: '#1F6E50' };
      if (isPicked) return night ? NIGHT_TONES.red : { bg: '#FFF1F4', border: '#F0A4B8', fg: '#B3264A' };
      return night
        ? { bg: '#20283C', border: '#2F3A56', fg: NIGHT.muted }
        : { bg: '#FAF8FA', border: '#EEE6EC', fg: '#6E6372' };
    };

    return (
      <div className="baloom-card baloom-surface p-4 border-2 border-[#F2C8DC] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mali text-sm font-bold text-[#C95A8A] leading-snug">{title}</div>
            <p className="text-[11px] baloom-subtext text-[#756A78] leading-snug">
              {alreadyDone && answeredCount === 0 ? 'Bạn đã đạt bài này. Có thể làm lại để ôn.' : doneHint}
            </p>
          </div>
          <span
            className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 border transition-colors duration-200"
            style={{ background: badgeStyle.bg, color: badgeStyle.fg, borderColor: badgeStyle.border }}
          >
            {badgeDone ? '✓ Đã đạt' : `${correctCount}/${questions.length} đúng`}
          </span>
        </div>

        {questions.map((q, qi) => {
          const picked = quizAnswers[q.id];
          const answered = picked !== undefined;
          return (
            <div key={q.id} className="rounded-2xl p-3 bg-[#FCFAF2] border border-[#EFE2EA] space-y-2">
              <p className="font-mali text-xs font-bold text-[#352F36] leading-snug">
                Câu {qi + 1}. {q.question}
              </p>
              <div className="space-y-1.5">
                {q.options.map((opt, oi) => {
                  const isPicked = picked === oi;
                  const style = optionStyle(answered, opt.isCorrect, isPicked);
                  const marker = answered ? (opt.isCorrect ? '✓' : isPicked ? '✕' : '•') : String.fromCharCode(65 + oi);
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={answered}
                      onClick={() => answerQuiz(q, oi, questions, onAllCorrect)}
                      className="w-full min-h-10 text-left rounded-xl px-3 py-2 border transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.99] disabled:cursor-default"
                      style={{ background: style.bg, borderColor: style.border, color: style.fg }}
                    >
                      <span className="flex items-start gap-2">
                        <span
                          className={`font-mali text-xs font-bold flex-shrink-0 w-4 text-center ${
                            answered && (opt.isCorrect || isPicked) ? 'check-circle-pop' : ''
                          }`}
                        >
                          {marker}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-semibold leading-snug">{opt.label}</span>
                          {answered && (
                            <span className="reveal-rows">
                              <span className="block text-[11px] leading-snug pt-1">{opt.explain}</span>
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {allAnswered &&
          (allCorrect ? (
            <div className="rounded-xl p-2.5 bg-[#EDF9F4] border border-[#9ADBC0] flex items-center justify-between gap-2 flex-wrap animate-celebrate-pop">
              <span className="text-xs font-bold text-[#217856] leading-snug min-w-0">
                ✓ Đúng hết {questions.length}/{questions.length} câu!
                {alreadyDone ? ' Bài đã được đánh dấu hoàn thành.' : ''}
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {!alreadyDone && (
                  <button
                    type="button"
                    onClick={onAllCorrect}
                    className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#247A59] text-white active:scale-95 transition-transform"
                  >
                    Đánh dấu hoàn thành
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => resetQuiz(questions)}
                  className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full bg-white border border-[#9ADBC0] text-[#217856] active:scale-95 transition-transform"
                >
                  Làm lại câu hỏi ↺
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl p-2.5 bg-[#FFF8E6] border border-[#F0D79A] flex items-center justify-between gap-2 panel-fade-in">
              <span className="text-xs font-semibold text-[#7A5200] leading-snug min-w-0">
                Đúng {correctCount}/{questions.length} câu. Đọc giải thích rồi thử lại nhé.
              </span>
              <button
                type="button"
                onClick={() => retryWrongAnswers(questions)}
                className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full bg-white border border-[#F0D79A] text-[#7A5200] flex-shrink-0 active:scale-95 transition-transform"
              >
                Làm lại câu sai
              </button>
            </div>
          ))}
      </div>
    );
  };

  /** Nút mở SOS (gọi onJumpToSos) */
  const renderSosButtons = (ids: string[], intro: string) => {
    if (ids.length === 0) return null;
    return (
      <div className="rounded-2xl p-3 bg-[#FFF0F3] border border-[#F2BAC9] space-y-2">
        <p className="text-[11.5px] font-semibold text-[#6E3644] leading-snug">{intro}</p>
        <div className="flex flex-wrap gap-2">
          {ids.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => onJumpToSos?.(id)}
              className="font-mali min-h-10 text-xs font-bold px-3.5 py-2 rounded-full bg-[#D92B52] text-white shadow-xs active:scale-95 transition-transform"
            >
              Mở SOS: {getSosLabel(id)} →
            </button>
          ))}
        </div>
      </div>
    );
  };

  /** Nút Quay lại + Bài tiếp theo ở cuối trang chi tiết */
  const renderDetailFooter = (onBack: () => void, nextLabel: string | null, onNext: () => void) => (
    <div className={`grid gap-2 ${nextLabel ? 'grid-cols-2' : 'grid-cols-1'}`}>
      <button
        type="button"
        onClick={onBack}
        className="font-mali w-full min-h-11 py-2.5 px-3 rounded-full text-xs font-bold bg-white border border-[#E6D8E2] text-[#584E5C] shadow-2xs active:scale-[0.98] transition-transform"
      >
        ← Danh sách bài
      </button>
      {nextLabel && (
        <button
          type="button"
          onClick={onNext}
          className="font-mali w-full min-h-11 py-2.5 px-3 rounded-full text-xs font-bold text-white shadow-2xs active:scale-[0.98] transition-transform leading-tight"
          style={{ background: t.ctaGradient }}
        >
          {nextLabel} →
        </button>
      )}
    </div>
  );

  // ==================== MỤC 1: LUYỆN TẬP THAO TÁC ====================

  const renderPracticeRow = (lesson: PracticeLesson) => {
    const done = completedPracticeIds.includes(lesson.id);
    const urgent = lesson.group === 'urgent';
    const tags: string[] = [];
    if (lesson.sequence3dId) tags.push('Mô hình 3D');
    tags.push('Camera AI');
    if (lesson.sequence3dId && VR_LESSON_SEQUENCE_IDS.has(lesson.sequence3dId)) tags.push('Kính VR');
    if (lesson.quizzes?.length) tags.push(`Quiz ${lesson.quizzes.length} câu`);
    const surface = rowSurface(done, urgent);
    const badgeTone = urgent ? redSoft : blueSoft;
    return (
      <button
        key={lesson.id}
        type="button"
        onClick={() => openPractice(lesson.id)}
        className="w-full rounded-2xl p-3 border text-left transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] flex items-center gap-3 shadow-2xs"
        style={{ background: surface.bg, borderColor: surface.border }}
      >
        <SmartIllustration
          src={lesson.thumbnail}
          fallbackSrc={lesson.thumbnailFallback}
          alt={lesson.title}
          className="illus-frame w-16 h-16 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E5ED] flex-shrink-0"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full max-w-full truncate"
              style={{ background: badgeTone.bg, color: badgeTone.fg }}
            >
              {lesson.badge}
            </span>
            {done && (
              <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EDF9F4] text-[#247A59]">
                ✓ Đã luyện
              </span>
            )}
          </div>
          <div
            className="font-mali text-xs font-bold leading-snug"
            style={{ color: urgent ? pickNight(night, '#B8395E', '#FFB3C2') : pickNight(night, '#352F36', NIGHT.text) }}
          >
            {lesson.title}
          </div>
          <div className="flex flex-wrap gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-bold px-1.5 py-px rounded-full bg-white text-[#6A7F8F] border border-[#DCE9F2]"
              >
                {tag}
              </span>
            ))}
          </div>
          {renderVrBadge(lesson.sequence3dId)}
        </div>
        <span
          className="font-mali text-base font-bold flex-shrink-0"
          style={{ color: urgent ? pickNight(night, '#D9385A', '#FF8FA6') : pickNight(night, '#3E7FA3', '#9CD2F2') }}
          aria-hidden="true"
        >
          ›
        </span>
      </button>
    );
  };

  const renderVrNotebook = () => (
    <div className="baloom-card baloom-surface p-4 border border-[#E6EFF6] space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-mali text-sm font-bold text-[#3E7FA3]">Sổ tay liên thông kính VR</h3>
          <p className="text-[11px] baloom-subtext text-[#736976] leading-snug">
            Sau khi tập trên kính Meta Quest, kính tạo 1 mã 6 số. Nhập mã vào đây để xem bảng phân tích thao tác &amp;
            mở đúng nhịp 3D cần ôn.
          </p>
        </div>
        <BabyBunnySticker gender={gender} className="w-12 h-12 flex-shrink-0" />
      </div>

      {user ? (
        <div className="rounded-xl px-3 py-2 bg-[#EDF9F4] border border-[#B8E4D3] flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <span className="font-mali font-bold text-[#217856] block truncate">✓ Tài khoản đồng bộ: {user.fullName}</span>
            <span className="text-[11px] text-[#3B7A62] block truncate">{user.email}</span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-[#5E5361] border border-[#D4E6DD] flex-shrink-0"
          >
            Đăng xuất
          </button>
        </div>
      ) : null}

      {authNotice && (
        <div className="rounded-xl px-3 py-2 bg-[#EDF9F4] border border-[#9ADBC0] text-xs font-semibold text-[#217856]">
          ✓ {authNotice}
        </div>
      )}

      {renderVrCodeInput()}

      {vrSession && vrReport && (
        <div className="rounded-2xl p-3.5 bg-[#FCFAF2] border border-[#EADBE5] space-y-2.5 panel-fade-in">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="min-w-0">
              <div className="font-mali text-xs font-bold text-[#C95A8A]">
                Bảng tổng hợp các bài trên kính VR · #{vrReport.claimCode}
              </div>
              <p className="text-[11px] text-[#756A78]">
                Đã tập {vrReport.practicedCount}/{vrReport.lessons.length} bài
                {vrReport.errorLessonCount > 0
                  ? ` · ${vrReport.errorLessonCount} bài có lỗi cần ôn`
                  : vrReport.practicedCount > 0
                    ? ' · Các bài đã tập đều đạt chuẩn'
                    : ''}
              </p>
            </div>
            {(vrReport.isDemo || OFFLINE_DEMO_VR_SESSIONS[vrSession.claimCode]) && (
              <span className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4DB] text-[#8A5A00] border border-[#F0D79A] flex-shrink-0">
                Kết quả minh họa (Mã mẫu)
              </span>
            )}
          </div>

          <div className="space-y-2">
            {vrReport.lessons.map((lesson) => {
              const style = vrStatus(lesson.status);
              const isFirstAidLesson =
                POSE_SEQUENCES_3D.find((s) => s.id === lesson.sequenceId)?.category === 'first_aid';
              return (
                <div
                  key={lesson.sequenceId}
                  className="rounded-xl p-2.5 border space-y-1.5"
                  style={{ background: style.bg, borderColor: style.border }}
                >
                  <div className="font-mali text-xs font-bold text-[#352F36] leading-snug">{lesson.lessonTitle}</div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white border"
                      style={{ borderColor: style.border, color: style.fg }}
                    >
                      {lesson.statusLabel}
                    </span>
                    {lesson.status !== 'not_practiced' && (
                      <span className="font-mali text-[10.5px] font-bold text-[#4C4250]">{formatVrScoreLine(lesson)}</span>
                    )}
                  </div>

                  {lesson.errorMessage ? (
                    <p className="text-[11.5px] leading-snug text-[#8A5A00]">
                      <span className="font-bold">Lỗi mắc phải: </span>
                      {lesson.errorMessage}
                    </p>
                  ) : (
                    lesson.feedback && (
                      <p
                        className="text-[11.5px] leading-snug"
                        style={{
                          color:
                            lesson.status === 'not_practiced'
                              ? pickNight(night, '#776C7B', NIGHT.muted)
                              : pickNight(night, '#216E50', NIGHT_TONES.green.fg),
                        }}
                      >
                        {lesson.status === 'not_practiced' ? '' : 'Nhận xét: '}
                        {lesson.feedback}
                      </p>
                    )
                  )}

                  {renderVrStepLines(lesson)}

                  <div className="flex items-center gap-2 flex-wrap pt-0.5">
                    <button
                      type="button"
                      onClick={() => openLessonFromVr(lesson)}
                      className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full border transition-all active:scale-95"
                      style={{
                        background: lesson.status === 'has_errors' ? '#D9385A' : pinkSoft.bg,
                        color: lesson.status === 'has_errors' ? '#FFFFFF' : pinkSoft.fg,
                        borderColor: lesson.status === 'has_errors' ? '#D9385A' : pinkSoft.border,
                      }}
                    >
                      Xem chi tiết &amp; Ôn 3D bài này →
                    </button>
                    {isFirstAidLesson && lesson.status === 'has_errors' && onJumpToSos && (
                      <button
                        type="button"
                        onClick={() => openLessonInSos(lesson)}
                        className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#EBF6FC] text-[#357CA3]"
                      >
                        Mở trong trang SOS →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {user ? (
            <div className="rounded-xl p-2.5 bg-[#EDF9F4] border border-[#B8E4D3] text-[11px] text-[#216E50] space-y-1">
              {/* Chỉ báo "đã gắn" khi server xác nhận claimed; mã mẫu offline không lưu vào tài khoản */}
              <div className="font-mali font-bold break-words">
                {vrSession.claimed
                  ? `✓ Buổi tập #${vrSession.claimCode} đã gắn với tài khoản ${user.email}`
                  : `Buổi tập #${vrSession.claimCode} chưa lưu vào tài khoản ${user.email} (mã mẫu minh họa hoặc chưa kết nối được máy chủ)`}
              </div>
              {savedVrSessions.length > 1 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span>Lịch sử đã lưu ({savedVrSessions.length}):</span>
                  {savedVrSessions.map((sv) => (
                    <button
                      key={sv.claimCode}
                      type="button"
                      onClick={() => {
                        setCodeDigits(sv.claimCode);
                        onVrSessionChange(sv);
                      }}
                      className="font-mali font-bold px-2 py-0.5 rounded-full bg-white border border-[#A5DFC9] text-[#216E50]"
                    >
                      #{sv.claimCode}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="pt-1 border-t border-[#EADBE5] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#6E6273]">Hiện sổ tay đang lưu tạm trên trình duyệt này.</span>
                <button
                  type="button"
                  onClick={() => setShowAuthBox((v) => !v)}
                  className="font-mali text-[11px] font-bold text-[#357CA3] underline flex-shrink-0"
                >
                  {showAuthBox ? 'Đóng' : 'Đồng bộ qua tài khoản ▾'}
                </button>
              </div>

              {showAuthBox && (
                <form onSubmit={handleAuthSubmit} className="space-y-2 pt-1.5 panel-fade-in">
                  <p className="text-[11px] text-[#6B5F70] leading-snug">
                    Tạo tài khoản miễn phí giúp lưu lịch sử các buổi tập VR và hồ sơ của bé trên server để mở lại khi
                    đổi điện thoại khác.
                  </p>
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
                      className="baloom-input min-w-0 px-3 py-1.5 text-xs"
                      required
                    />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mật khẩu (≥ 6 ký tự)"
                      className="baloom-input min-w-0 px-3 py-1.5 text-xs"
                      required
                    />
                  </div>
                  {authError && <p className="text-[11px] text-[#C62849] font-semibold">{authError}</p>}
                  <button
                    type="submit"
                    className="font-mali w-full py-2 rounded-full text-xs font-bold text-white"
                    style={{ background: t.ctaGradient }}
                  >
                    {authMode === 'register' ? 'Tạo tài khoản & Lưu buổi tập VR' : 'Đăng nhập & Đồng bộ'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const renderPracticeList = () => (
    <div className="space-y-3.5">
      <div className="baloom-card baloom-surface p-3.5 border border-[#EFE1EA] space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mali text-xs font-bold text-[#C95A8A]">
            {isPregnancy ? 'Tập tay trước khi bé chào đời' : 'Luyện tay cho thật thuần thục'}
          </span>
          <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#3E7FA3] flex-shrink-0">
            Đã luyện {practiceDoneCount}/{PRACTICE_LESSONS.length}
          </span>
        </div>
        <p className="text-[11px] baloom-subtext text-[#756A78] leading-snug">
          Mỗi bài có nguyên tắc đặt tay, ảnh đối chiếu đúng/sai, Camera AI và kết quả kính VR. Thẻ làm từng bước khi gặp
          chuyện thật nằm ở nút SOS.
        </p>
      </div>

      <section className="space-y-2">
        <div className="px-1">
          <h3 className="font-mali text-sm font-bold text-[#3E7FA3]">
            Tình huống thường ngày ({dailyLessons.length} bài)
          </h3>
          <p className="text-[11px] baloom-subtext text-[#756A78]">Bế, vỗ ợ hơi, trớ sữa, đầy hơi, nằm sấp</p>
        </div>
        <div className="space-y-2">{dailyLessons.map(renderPracticeRow)}</div>
      </section>

      <section className="space-y-2">
        <div className="px-1">
          <h3 className="font-mali text-sm font-bold text-[#C62849]">
            Tình huống nguy cấp ({urgentLessons.length} bài · có Quiz)
          </h3>
          <p className="text-[11px] baloom-subtext text-[#756A78]">
            Tập lúc bình tĩnh để phản xạ đúng khi gặp thật. Đúng hết quiz là bài tự đánh dấu đã luyện.
          </p>
        </div>
        <div className="space-y-2">{urgentLessons.map(renderPracticeRow)}</div>
      </section>

      {renderVrNotebook()}
    </div>
  );

  const renderPracticeVrResult = (lesson: PracticeLesson) => {
    const seqId = lesson.sequence3dId;
    if (!seqId || !VR_LESSON_SEQUENCE_IDS.has(seqId)) {
      return (
        <div className="rounded-2xl p-3 bg-[#F7F5F8] border border-[#E4DCE6] text-[11.5px] text-[#6C6170] leading-snug">
          Bài này chưa có trên kính VR. Hãy tập theo ảnh đối chiếu và Camera AI ở trên.
        </div>
      );
    }
    const activeVrLesson = findVrLessonReport(vrReport, seqId);
    return (
      <div className="baloom-card baloom-surface p-3.5 border border-[#E6EFF6] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="font-mali text-xs font-bold text-[#3E7FA3]">Kết quả trên kính VR của bài này</div>
          {vrSession && OFFLINE_DEMO_VR_SESSIONS[vrSession.claimCode] && (
            <span className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4DB] text-[#8A5A00] border border-[#F0D79A] flex-shrink-0">
              Mã mẫu
            </span>
          )}
        </div>

        {!vrSession ? (
          <>
            <p className="text-[11.5px] text-[#6C6170] leading-snug">
              Chưa kết nối mã kính VR. Nhập mã 6 số hiện trên kính sau buổi tập để xem điểm và lỗi của bài này:
            </p>
            {renderVrCodeInput()}
          </>
        ) : activeVrLesson && activeVrLesson.status !== 'not_practiced' ? (
          (() => {
            const style = vrStatus(activeVrLesson.status);
            return (
              <div className="space-y-2">
                <div className="rounded-xl p-2.5 border space-y-1.5" style={{ background: style.bg, borderColor: style.border }}>
                  <div className="font-mali text-xs font-bold" style={{ color: style.fg }}>
                    ✓ Đã thực hành trên kính VR (#{vrSession.claimCode})
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white border"
                      style={{ borderColor: style.border, color: style.fg }}
                    >
                      {activeVrLesson.statusLabel}
                    </span>
                    <span className="font-mali text-[10.5px] font-bold text-[#4C4250]">
                      {formatVrScoreLine(activeVrLesson)}
                    </span>
                  </div>
                  {activeVrLesson.errorMessage ? (
                    <p className="text-[11.5px] leading-snug text-[#8A5A00]">
                      <span className="font-bold">Lỗi mắc phải trên VR: </span>
                      {activeVrLesson.errorMessage}
                    </p>
                  ) : (
                    <p className="text-[11.5px] leading-snug text-[#216E50]">
                      <span className="font-bold">Nhận xét: </span>
                      {activeVrLesson.feedback || 'Đạt chuẩn, không mắc lỗi.'}
                    </p>
                  )}
                  {activeVrLesson.errorMessage && activeVrLesson.feedback && (
                    <p className="text-[11px] leading-snug text-[#216E50]">✓ {activeVrLesson.feedback}</p>
                  )}
                </div>

                {renderVrStepLines(activeVrLesson)}

                <div className="flex items-center gap-2 flex-wrap">
                  {activeVrLesson.status === 'has_errors' && activeVrLesson.hotspotZone && activeSequence && (
                    <button
                      type="button"
                      onClick={() => jumpToVrErrorStep(activeVrLesson)}
                      className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#D9385A] text-white active:scale-95"
                    >
                      Ôn lại nhịp 3D bị lỗi ↑
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowVrCodeSwap((v) => !v)}
                    className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full bg-white border border-[#C7E2F3] text-[#357CA3]"
                  >
                    {showVrCodeSwap ? 'Đóng' : 'Đổi mã VR khác'}
                  </button>
                </div>
                {showVrCodeSwap && <div className="panel-fade-in">{renderVrCodeInput()}</div>}
              </div>
            );
          })()
        ) : (
          <div className="space-y-2">
            <div className="rounded-xl p-2.5 bg-[#F7F5F8] border border-[#E4DCE6] space-y-1">
              <div className="font-mali text-xs font-bold text-[#5F5563] leading-snug">
                Buổi tập VR #{vrSession.claimCode} chưa có bài này
              </div>
              <p className="text-[11.5px] text-[#6C6170] leading-snug">
                Bạn có thể đeo kính tập bổ sung bài này, bật Camera AI ở trên để tập ngay trên điện thoại, hoặc nhập mã
                VR khác bên dưới.
              </p>
            </div>
            {renderVrCodeInput()}
          </div>
        )}
      </div>
    );
  };

  const renderPracticeDetail = (lesson: PracticeLesson) => {
    const done = completedPracticeIds.includes(lesson.id);
    const urgent = lesson.group === 'urgent';
    const position = orderedPracticeLessons.findIndex((l) => l.id === lesson.id);
    const nextLesson = position >= 0 ? orderedPracticeLessons[position + 1] ?? null : null;
    const sosIds = [lesson.sosScenarioId, ...(lesson.extraSosScenarioIds ?? [])].filter(canOpenSos);
    const cameraFallback = CAMERA_FALLBACK[lesson.id];
    const show3d = Boolean(isActive && subTab === 'practice' && activeSequence);

    return (
      <div className="space-y-3">
        {/* Đầu trang: Quay lại + Đã luyện */}
        <div className="rounded-2xl p-3 bg-white baloom-surface border border-[#EFE1EA] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={closePractice}
              className="font-mali min-h-10 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#F4EDF2] text-[#4C4250] border border-[#E4D6E0] flex items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span aria-hidden="true">←</span>
              <span>Quay lại</span>
            </button>
            <button
              type="button"
              onClick={() => onTogglePracticeDone(lesson.id)}
              aria-pressed={done}
              className={`font-mali min-h-10 text-[11px] font-bold px-3.5 py-1.5 rounded-full flex-shrink-0 transition-all active:scale-95 ${
                done ? 'check-circle-pop' : ''
              }`}
              style={{
                background: done ? '#247A59' : pinkSoft.bg,
                color: done ? '#FFFFFF' : pinkSoft.fg,
                border: `1.2px solid ${done ? '#247A59' : pinkSoft.border}`,
              }}
            >
              {done ? '✓ Đã luyện' : 'Đánh dấu đã luyện'}
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full"
              style={{ background: (urgent ? redSoft : blueSoft).bg, color: (urgent ? redSoft : blueSoft).fg }}
            >
              {urgent ? 'Nguy cấp' : 'Thường ngày'} · {lesson.badge}
            </span>
            <span className="text-[10.5px] font-semibold text-[#857A88]">Tuổi: {lesson.ageRange}</span>
          </div>
          <h2 className="font-mali text-base font-bold text-[#352F36] leading-snug">{lesson.title}</h2>
          <p className="text-xs text-[#5F5463] baloom-subtext leading-relaxed">{lesson.goalSummary}</p>
        </div>

        {/* Mô hình 3D (nếu bài có chuỗi 3D), không thì ảnh minh họa lớn */}
        {activeSequence ? (
          <div ref={viewerCardRef} className="scroll-mt-3">
            {show3d && (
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
                isActive={show3d}
              />
            )}
          </div>
        ) : (
          <div className="baloom-card baloom-surface overflow-hidden border border-[#EFE1EA]">
            <div className="illus-frame bg-[#FCFAF2] px-4 py-3 flex justify-center">
              <SmartIllustration
                src={lesson.thumbnail}
                fallbackSrc={lesson.thumbnailFallback}
                alt={lesson.title}
                motion="breathe"
                className="w-full max-w-[300px] h-44 object-contain"
              />
            </div>
            {getImageSafetyNote(lesson.thumbnail) && <div className="px-3.5 pt-2.5">{renderSafetyNote(lesson.thumbnail)}</div>}
            <p className="px-3.5 py-2.5 text-[11px] text-[#6C6170] leading-snug border-t border-[#F4E8EE]">
              Bài này chưa có mô hình 3D: xem nguyên tắc, ảnh đối chiếu đúng/sai và tập với Camera AI bên dưới.
            </p>
          </div>
        )}

        {/* Nguyên tắc tư thế & lực tay + Lỗi hay gặp */}
        <div className="baloom-card baloom-surface p-4 border border-[#EFE2EC] space-y-3">
          <div className="space-y-1.5">
            <h3 className="font-mali text-sm font-bold text-[#247A59]">Nguyên tắc tư thế &amp; lực tay</h3>
            <ul className="space-y-1.5">
              {lesson.keyPoints.map((point) => (
                <li key={point} className="flex items-start gap-2 text-xs text-[#423846] leading-snug">
                  <span className="font-mali font-bold text-[#3EA37D] flex-shrink-0" aria-hidden="true">
                    ✓
                  </span>
                  <span className="min-w-0">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl p-3 bg-[#FFF4F6] border border-[#F3BCCB] space-y-1.5">
            <h3 className="font-mali text-xs font-bold text-[#C62849]">Lỗi hay gặp cần tránh</h3>
            <ul className="space-y-1.5">
              {lesson.commonMistakes.map((mistake) => (
                <li key={mistake} className="flex items-start gap-2 text-xs text-[#5A3644] leading-snug">
                  <span className="font-mali font-bold text-[#D9385A] flex-shrink-0" aria-hidden="true">
                    ✕
                  </span>
                  <span className="min-w-0">{mistake}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Ảnh đối chiếu ✓ Làm đúng / ✕ Cần tránh */}
        {lesson.visualCards.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-mali text-sm font-bold text-[#3E7FA3] px-1">Ảnh đối chiếu đúng / sai</h3>
            {lesson.visualCards.map((card) => {
              const style = visualKind(card.kind);
              return (
                <figure
                  key={`${card.image}-${card.caption}`}
                  className="rounded-2xl overflow-hidden border bg-white baloom-surface"
                  style={{ borderColor: style.border }}
                >
                  <div className="illus-frame relative bg-[#FCFAF2] px-3 py-2.5 flex justify-center">
                    <SmartIllustration
                      src={card.image}
                      fallbackSrc={card.fallbackImage}
                      alt={card.caption}
                      className="w-full max-w-[300px] h-40 object-contain"
                    />
                    <span
                      className="font-mali absolute top-2 left-2 text-[10.5px] font-bold px-2 py-0.5 rounded-full border"
                      style={{ background: style.bg, borderColor: style.border, color: style.fg }}
                    >
                      {style.label}
                    </span>
                  </div>
                  <figcaption className="px-3 py-2.5 space-y-1.5" style={{ background: style.bg }}>
                    <p className="text-xs font-semibold leading-snug" style={{ color: style.fg }}>
                      {card.caption}
                    </p>
                    {renderSafetyNote(card.image)}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        )}

        {/* Camera AI chấm thực hành (cả bài không có 3D) */}
        {isActive && subTab === 'practice' && (
          <CameraAiPracticeBox
            key={lesson.id}
            sequence={activeSequence}
            stepIndex={stepIndex}
            gender={gender}
            fallbackTitle={lesson.title}
            fallbackMantra={cameraFallback?.mantra ?? lesson.keyPoints[0]}
            fallbackHotspot={cameraFallback?.hotspot}
          />
        )}

        {/* Kết quả kính VR của riêng bài này */}
        {renderPracticeVrResult(lesson)}

        {/* Bài nguy cấp: 2 câu quiz phản xạ */}
        {lesson.quizzes && lesson.quizzes.length > 0 &&
          renderQuiz({
            title: 'Kiểm tra phản xạ',
            questions: lesson.quizzes,
            alreadyDone: done,
            doneHint: `Đúng hết ${lesson.quizzes.length} câu là bài được đánh dấu đã luyện.`,
            onAllCorrect: () => {
              if (onMarkPracticeDone) onMarkPracticeDone(lesson.id);
              else if (!completedPracticeIds.includes(lesson.id)) onTogglePracticeDone(lesson.id);
            },
          })}

        {renderSosButtons(
          sosIds,
          urgent
            ? 'Khi gặp thật: mở SOS để có thẻ làm từng bước, đếm nhịp và gọi 115 ngay.'
            : 'Bé không ra tiếng, tím môi hay lả người: mở ngay SOS.',
        )}

        {renderDetailFooter(
          closePractice,
          nextLesson ? `Bài tiếp: ${nextLesson.shortLabel}` : null,
          () => nextLesson && openPractice(nextLesson.id),
        )}
      </div>
    );
  };

  // ==================== MỤC 2: LÝ THUYẾT & QUIZ ====================

  const renderTheoryCard = (lesson: TheoryLesson) => {
    const done = completedTheoryIds.includes(lesson.id);
    const quizRec = theoryQuizProgress[lesson.id];
    const surface = rowSurface(done, false);
    return (
      <button
        key={lesson.id}
        type="button"
        onClick={() => openTheory(lesson.id)}
        className="w-full rounded-2xl p-2.5 border text-left transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] flex items-center gap-3 shadow-2xs"
        style={{ background: surface.bg, borderColor: surface.border }}
      >
        <SmartIllustration
          src={lesson.heroImage}
          fallbackSrc={lesson.heroFallback}
          alt={lesson.title}
          className="illus-frame w-20 h-16 rounded-xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E5ED] flex-shrink-0"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F6] text-[#C95A8A]">
              Bài {displayLessonNo(lesson)}
            </span>
            <span className="text-[10.5px] font-semibold text-[#857A88]">
              {lesson.readMinutes} phút đọc · {lesson.quizzes.length} câu kiểm tra
            </span>
          </div>
          <div className="font-mali text-xs font-bold text-[#352F36] leading-snug">{lesson.title}</div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {done && (
              <span className="font-mali inline-block text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EDF9F4] text-[#247A59]">
                ✓ Đã học{quizRec ? ` (${quizRec.bestScore}/${quizRec.total})` : ''}
              </span>
            )}
            {!done && quizRec && quizRec.attempts > 0 && (
              <span className="font-mali inline-block text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#FFF4DB] text-[#7A5200]">
                Đã làm {quizRec.lastScore}/{quizRec.total} · Cần ôn {quizRec.wrongQuestionIds.length} câu
              </span>
            )}
          </div>
        </div>
        <span className="font-mali text-base font-bold text-[#C95A8A] flex-shrink-0" aria-hidden="true">
          ›
        </span>
      </button>
    );
  };

  const renderTheoryList = () => {
    const visibleTopics = topicFilter === 'all' ? orderedTopics : orderedTopics.filter((tp) => tp.id === topicFilter);
    return (
      <div className="space-y-3.5">
        <div className="baloom-card baloom-surface p-3.5 border border-[#EFE1EA] space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mali text-xs font-bold text-[#C95A8A]">5 chủ đề · 15 bài ngắn + Phòng Quiz riêng</span>
            <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#3E7FA3] flex-shrink-0">
              Đã học {theoryDoneCount}/{THEORY_LESSONS.length}
            </span>
          </div>
          <p className="text-[11px] baloom-subtext text-[#756A78] leading-snug">
            Đọc lý thuyết 3–4 phút rồi bấm vào trang Quiz riêng (7–8 câu/bài). Đạt ≥ 80% mở khóa Đã học, xem được lỗi sai và ôn riêng câu sai.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Lọc theo chủ đề">
          {[{ id: 'all', label: 'Tất cả' }, ...orderedTopics.map((tp) => ({ id: tp.id, label: tp.shortTitle }))].map(
            (chip) => {
              const active = topicFilter === chip.id;
              const idle = idleChip(night, { bg: '#FFFFFF', fg: '#5E5361', border: '#EADCE5' });
              return (
                <button
                  key={chip.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTopicFilter(chip.id)}
                  className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full border transition-[background-color,color,border-color,transform] duration-200 active:scale-95"
                  style={{
                    background: active ? '#B84C7B' : idle.bg,
                    color: active ? '#FFFFFF' : idle.fg,
                    borderColor: active ? '#B84C7B' : idle.border,
                  }}
                >
                  {chip.label}
                </button>
              );
            },
          )}
        </div>

        <div key={topicFilter} className="space-y-4 sos-swap">
          {visibleTopics.map((topic) => {
            const lessons = getLessonsByTopic(topic.id);
            const doneInTopic = lessons.filter((l) => completedTheoryIds.includes(l.id)).length;
            const topicNo = lessons[0] ? theoryDisplayNo.get(lessons[0].id)?.topicNo ?? '' : '';
            return (
              <section key={topic.id} className="space-y-2">
                <div className="flex items-center gap-2.5 px-1">
                  <SmartIllustration
                    src={topic.iconImage}
                    fallbackSrc={topic.iconFallback}
                    alt={topic.title}
                    className="illus-frame w-11 h-11 rounded-xl object-contain bg-[#FCFAF2] p-0.5 border border-[#F2E5ED] flex-shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-mali text-xs font-bold text-[#3E7FA3] leading-snug">
                      Chủ đề {topicNo}: {topic.title}
                    </h3>
                    <p className="text-[11px] baloom-subtext text-[#756A78] leading-snug">{topic.description}</p>
                  </div>
                  <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#E4D6E0] text-[#6A5F6E] flex-shrink-0">
                    {doneInTopic}/{lessons.length}
                  </span>
                </div>
                <div className="space-y-2">{lessons.map(renderTheoryCard)}</div>
              </section>
            );
          })}
        </div>
      </div>
    );
  };

  const renderStoolPicker = () => {
    const selected = STOOL_COLOR_CARDS.find((c) => c.id === stoolColorId) ?? null;
    return (
      <div className="baloom-card baloom-surface p-4 border border-[#EFE2EC] space-y-3">
        <div>
          <h3 className="font-mali text-sm font-bold text-[#352F36]">Bấm chọn màu phân giống của bé</h3>
          <p className="text-[11px] baloom-subtext text-[#756A78] leading-snug">
            Hàng trên thường là bình thường, hàng dưới cần đưa bé đi khám sớm.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {STOOL_COLOR_CARDS.map((c) => {
            const isSelected = c.id === stoolColorId;
            const tone = c.urgent
              ? pickNight(night, { bg: '#FFF1F4', border: '#E85B78', fg: '#C62849' }, { ...NIGHT_TONES.red, border: '#E85B78' })
              : pickNight(night, { bg: '#F6FCF9', border: '#3EA37D', fg: '#247A59' }, { ...NIGHT_TONES.green, border: '#3EA37D' });
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setStoolColorId(c.id)}
                className="min-h-[86px] rounded-2xl p-2 border-2 text-center flex flex-col items-center gap-1 transition-[background-color,border-color,transform,box-shadow] duration-200 active:scale-95"
                style={{
                  borderColor: isSelected ? tone.border : pickNight(night, '#ECE0E9', '#3A4560'),
                  background: isSelected ? tone.bg : pickNight(night, '#FFFFFF', NIGHT.raised),
                  transform: isSelected ? 'translateY(-2px)' : undefined,
                  boxShadow: isSelected ? '0 6px 14px -8px rgba(0, 0, 0, 0.35)' : undefined,
                }}
              >
                <span
                  className="w-9 h-9 rounded-full border-2 flex-shrink-0"
                  style={{
                    background: c.hex,
                    borderColor: pickNight(night, 'rgba(66, 56, 70, 0.18)', 'rgba(255, 255, 255, 0.28)'),
                  }}
                  aria-hidden="true"
                />
                <span className="font-mali text-[10.5px] font-bold leading-tight text-[#423846]">{c.name}</span>
                <span className="text-[9.5px] font-bold" style={{ color: tone.fg }}>
                  {c.urgent ? 'Khám sớm' : 'Bình thường'}
                </span>
              </button>
            );
          })}
        </div>
        {selected && (
          <div className="reveal-rows">
            {(() => {
              const tone = selected.urgent
                ? pickNight(night, { bg: '#FFF1F4', border: '#F0A4B8', fg: '#C62849' }, NIGHT_TONES.red)
                : pickNight(night, { bg: '#F6FCF9', border: '#B5E4D0', fg: '#247A59' }, NIGHT_TONES.green);
              return (
                <div
                  key={selected.id}
                  className="rounded-2xl p-3 border space-y-1 sos-swap transition-[background-color,border-color] duration-200"
                  style={{ background: tone.bg, borderColor: tone.border }}
                >
                  <div className="font-mali text-xs font-bold" style={{ color: tone.fg }}>
                    {selected.urgent ? '⚠ ' : '✓ '}
                    {selected.name}
                  </div>
                  <p className="text-xs text-[#4A3F4D] leading-snug">{selected.shortVerdict}</p>
                  <p className="text-xs font-semibold text-[#352F36] leading-snug">Việc cần làm: {selected.action}</p>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    );
  };

  const renderTheorySection = (section: TheorySection) => {
    const callout = section.callout ? calloutStyle(section.callout.kind) : null;
    return (
      <div key={section.heading} className="baloom-card baloom-surface p-4 border border-[#EFE2EC] space-y-2.5">
        <h3 className="font-mali text-sm font-bold text-[#352F36] leading-snug">{section.heading}</h3>
        <ul className="space-y-1.5">
          {section.bullets.map((b) => (
            <li key={b} className="flex items-start gap-2 text-xs text-[#423846] leading-relaxed">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#EB8DB5] flex-shrink-0" aria-hidden="true" />
              <span className="min-w-0">{b}</span>
            </li>
          ))}
        </ul>
        {section.image && (
          <figure className="space-y-1.5">
            <div className="illus-frame rounded-2xl bg-[#FCFAF2] border border-[#F0E4EC] px-3 py-2 flex justify-center">
              <SmartIllustration
                src={section.image}
                fallbackSrc={section.imageFallback}
                alt={section.imageCaption ?? section.heading}
                className="w-full max-w-[300px] h-40 object-contain"
              />
            </div>
            {section.imageCaption && (
              <figcaption className="text-[11px] text-[#756A78] leading-snug text-center">{section.imageCaption}</figcaption>
            )}
            {renderSafetyNote(section.image)}
          </figure>
        )}
        {section.callout && callout && (
          <div
            className="rounded-xl p-2.5 border text-xs leading-snug"
            style={{ background: callout.bg, borderColor: callout.border, color: callout.fg }}
          >
            <span className="font-mali font-bold">{callout.label}: </span>
            {section.callout.text}
          </div>
        )}
      </div>
    );
  };

  const renderTheoryDetail = (lesson: TheoryLesson) => {
    const topic = findTheoryTopic(lesson.topicId);
    const done = completedTheoryIds.includes(lesson.id);
    const quizRec = theoryQuizProgress[lesson.id];
    const passTarget = getTheoryPassTarget(lesson.quizzes.length);
    const position = orderedTheoryLessons.findIndex((l) => l.id === lesson.id);
    const nextLesson = position >= 0 ? orderedTheoryLessons[position + 1] ?? null : null;
    const relatedPractice = lesson.relatedPracticeId ? findPracticeLesson(lesson.relatedPracticeId) : undefined;
    const sosIds = canOpenSos(lesson.relatedSosId) ? [lesson.relatedSosId] : [];

    return (
      <div className="space-y-3">
        <div className="rounded-2xl p-3 bg-white baloom-surface border border-[#EFE1EA] space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={closeTheory}
              className="font-mali min-h-10 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#F4EDF2] text-[#4C4250] border border-[#E4D6E0] flex items-center gap-1.5 active:scale-95 transition-transform"
            >
              <span aria-hidden="true">←</span>
              <span>Quay lại</span>
            </button>

            <div className="flex items-center gap-1.5 flex-wrap">
              {done && (
                <span className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full bg-[#247A59] text-white flex-shrink-0 check-circle-pop">
                  ✓ Đã học
                </span>
              )}
              <button
                type="button"
                onClick={() => openTheoryQuiz(lesson.id, 'exam')}
                className="font-mali min-h-9 text-[11px] font-bold px-3 py-1.5 rounded-full text-white shadow-2xs active:scale-95 transition-transform"
                style={{ background: t.ctaGradient }}
              >
                Làm Quiz ({lesson.quizzes.length} câu) →
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F6] text-[#C95A8A]">
              Bài {displayLessonNo(lesson)}
            </span>
            {topic && <span className="text-[10.5px] font-semibold text-[#857A88]">{topic.shortTitle}</span>}
            <span className="text-[10.5px] font-semibold text-[#857A88]">
              · {lesson.readMinutes} phút đọc · {lesson.quizzes.length} câu kiểm tra
            </span>
          </div>
          <h2 className="font-mali text-base font-bold text-[#352F36] leading-snug">{lesson.title}</h2>
          <p className="text-xs text-[#5F5463] baloom-subtext leading-relaxed">{lesson.summary}</p>
        </div>

        <div className="baloom-card baloom-surface overflow-hidden border border-[#EFE1EA]">
          <div className="illus-frame bg-[#FCFAF2] px-4 py-3 flex justify-center">
            <SmartIllustration
              src={lesson.heroImage}
              fallbackSrc={lesson.heroFallback}
              alt={lesson.title}
              motion="breathe"
              className="w-full max-w-[320px] h-48 object-contain"
            />
          </div>
          {getImageSafetyNote(lesson.heroImage) && <div className="p-3 pt-2">{renderSafetyNote(lesson.heroImage)}</div>}
        </div>

        <div className="rounded-2xl p-3.5 bg-[#FFF0F6] border-2 border-[#F2C8DC] space-y-1">
          <div className="font-mali text-[11px] font-bold text-[#C95A8A]">Nhớ nhanh</div>
          <p className="font-mali text-sm font-bold text-[#4A2E3D] leading-snug">{lesson.keyTakeaway}</p>
        </div>

        {lesson.sections.map((section, idx) => (
          <React.Fragment key={section.heading}>
            {renderTheorySection(section)}
            {lesson.stoolColorInteractive && idx === 0 && renderStoolPicker()}
          </React.Fragment>
        ))}
        {lesson.stoolColorInteractive && lesson.sections.length === 0 && renderStoolPicker()}

        {/* THẺ MỞ TRANG KIỂM TRA QUIZ RIÊNG CỦA BÀI LÝ THUYẾT */}
        <div className="baloom-card baloom-surface p-4 border-2 border-[#E8CEE0] space-y-3">
          <div className="flex items-start justify-between gap-2.5">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFF0F6] text-[#C95A8A] border border-[#F2C8DC]">
                  Phòng Quiz kiểm tra riêng
                </span>
                <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                  {lesson.quizzes.length} câu hỏi · Đạt từ {passTarget}/{lesson.quizzes.length}
                </span>
              </div>
              <h3 className="font-mali text-sm font-bold text-[#352F36] pt-0.5">
                Kiểm tra kiến thức Bài {displayLessonNo(lesson)}
              </h3>
              <p className="text-[11.5px] text-[#6E6372] baloom-subtext leading-snug">
                Đọc xong lý thuyết, bấm vào làm bài kiểm tra từng câu trên trang riêng. Làm xong có chấm điểm, giải thích lỗi sai và luyện lại riêng câu sai.
              </p>
            </div>
          </div>

          {quizRec && quizRec.attempts > 0 && (
            <div className="rounded-2xl p-3 bg-[#F6FAFD] border border-[#D4E8F5] flex items-center justify-between gap-2 flex-wrap text-xs">
              <div className="font-semibold text-[#355E75]">
                Điểm cao nhất: <strong className="font-mali text-[#247A59]">{quizRec.bestScore}/{quizRec.total}</strong>
                {' · '}Lần gần nhất: <strong>{quizRec.lastScore}/{quizRec.total}</strong>
              </div>
              <span className="text-[11px] font-bold text-[#357CA3]">{quizRec.attempts} lượt làm</span>
            </div>
          )}

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => openTheoryQuiz(lesson.id, 'exam')}
              className="font-mali w-full min-h-12 py-3 px-4 rounded-full text-sm font-bold text-white shadow-sm active:scale-[0.98] transition-transform"
              style={{ background: t.ctaGradient }}
            >
              {quizRec && quizRec.attempts > 0
                ? `▶ Làm lại bài kiểm tra từ đầu (${lesson.quizzes.length} câu) ↻`
                : `▶ Bắt đầu làm bài kiểm tra (${lesson.quizzes.length} câu) →`}
            </button>

            {quizRec && quizRec.attempts > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {quizRec.wrongQuestionIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openTheoryQuiz(lesson.id, 'retry_wrong')}
                    className="font-mali min-h-10 py-2 px-3 rounded-full text-xs font-bold bg-[#FFF0F3] text-[#C62849] border border-[#F2BAC8] active:scale-95 transition-transform"
                  >
                    Ôn riêng {quizRec.wrongQuestionIds.length} câu còn sai →
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openTheoryQuiz(lesson.id, 'review_saved')}
                  className="font-mali min-h-10 py-2 px-3 rounded-full text-xs font-bold bg-[#EBF6FC] text-[#357CA3] border border-[#C6E2F3] active:scale-95 transition-transform"
                >
                  Xem lại lỗi sai &amp; đáp án
                </button>
              </div>
            )}
          </div>
        </div>

        {(relatedPractice || sosIds.length > 0) && (
          <div className="space-y-2">
            {relatedPractice && (
              <button
                type="button"
                onClick={() => openPractice(relatedPractice.id)}
                className="w-full min-h-14 rounded-2xl p-3 bg-[#F2F9FD] border border-[#C6E3F4] text-left flex items-center gap-3 active:scale-[0.98] transition-all"
              >
                <SmartIllustration
                  src={relatedPractice.thumbnail}
                  fallbackSrc={relatedPractice.thumbnailFallback}
                  alt={relatedPractice.title}
                  className="illus-frame w-12 h-12 rounded-xl object-contain bg-white p-0.5 border border-[#D6EAF6] flex-shrink-0"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-mali text-[10.5px] font-bold text-[#357CA3]">Luyện tay ngay</span>
                  <span className="block font-mali text-xs font-bold text-[#2F4E63] leading-snug">
                    {relatedPractice.title}
                  </span>
                </span>
                <span className="font-mali text-base font-bold text-[#357CA3] flex-shrink-0" aria-hidden="true">
                  ›
                </span>
              </button>
            )}
            {renderSosButtons(sosIds, 'Khi gặp thật: mở SOS để có thẻ làm từng bước và gọi 115 nhanh.')}
          </div>
        )}

        <p className="text-[10.5px] text-[#8A7F8D] px-1 leading-snug">Nguồn: {lesson.source}</p>

        {renderDetailFooter(
          closeTheory,
          nextLesson ? `Bài tiếp ${displayLessonNo(nextLesson)}` : null,
          () => nextLesson && openTheory(nextLesson.id),
        )}
      </div>
    );
  };

  // ==================== KHUNG TRANG ====================

  const subTabs: { id: StudySubTab; label: string; count: string }[] = [
    { id: 'practice', label: 'Luyện tập thao tác', count: `(${practiceDoneCount}/${PRACTICE_LESSONS.length})` },
    { id: 'theory', label: 'Lý thuyết & Quiz', count: `(${theoryDoneCount}/${THEORY_LESSONS.length})` },
  ];

  const isInTheoryQuizRoom =
    subTab === 'theory' && openTheoryLesson !== null && theoryQuizView?.lessonId === openTheoryLesson.id;

  // Khóa màn hiện tại: đổi khóa thì khối nội dung chạy hiệu ứng vào theo hướng điều hướng
  const viewKey = isInTheoryQuizRoom
    ? `theory_quiz:${theoryQuizView.lessonId}:${theoryQuizView.mode}:${theoryQuizView.nonce}`
    : `${subTab}:${subTab === 'practice' ? openPracticeLesson?.id ?? 'list' : openTheoryLesson?.id ?? 'list'}`;

  return (
    <div className="nm-scope px-4 pt-2 pb-12 space-y-4">
      {!isInTheoryQuizRoom && (
        <div
          className="grid grid-cols-2 gap-1.5 bg-white baloom-surface p-1.5 rounded-[22px] border border-[#EFE2EA] shadow-xs"
          role="tablist"
          aria-label="Mục học tập"
        >
          {subTabs.map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchSubTab(tab.id)}
                className="font-mali min-h-10 py-2 px-2 rounded-[18px] text-xs font-bold leading-tight transition-[background,color] duration-200"
                style={{
                  background: active ? t.ctaGradient : 'transparent',
                  color: active ? '#FFFFFF' : pickNight(night, '#736877', NIGHT.body),
                }}
              >
                {tab.label} <span className="whitespace-nowrap">{tab.count}</span>
              </button>
            );
          })}
        </div>
      )}

      <div key={viewKey} className={navDir === 'back' ? 'list-return' : 'detail-enter'}>
        {subTab === 'practice' &&
          (openPracticeLesson ? renderPracticeDetail(openPracticeLesson) : renderPracticeList())}

        {subTab === 'theory' &&
          (openTheoryLesson ? (
            isInTheoryQuizRoom && theoryQuizView ? (
              (() => {
                const pos = orderedTheoryLessons.findIndex((l) => l.id === openTheoryLesson.id);
                const nextLesson = pos >= 0 ? orderedTheoryLessons[pos + 1] ?? null : null;
                return (
                  <TheoryQuizPage
                    lesson={openTheoryLesson}
                    displayNo={displayLessonNo(openTheoryLesson)}
                    topicTitle={findTheoryTopic(openTheoryLesson.topicId)?.title}
                    gender={gender}
                    nightMode={night}
                    entryMode={theoryQuizView.mode}
                    savedRecord={theoryQuizProgress[openTheoryLesson.id]}
                    nextLessonLabel={nextLesson ? `Bài tiếp ${displayLessonNo(nextLesson)}` : null}
                    onBackToLesson={closeTheoryQuizToLesson}
                    onGoNextLesson={nextLesson ? () => openTheory(nextLesson.id) : undefined}
                    onSaveQuizResult={(lessonId, record, passed) => {
                      if (onSaveTheoryQuizResult) {
                        onSaveTheoryQuizResult(lessonId, record, passed);
                      } else if (passed) {
                        onMarkTheoryDone(lessonId);
                      }
                    }}
                    onScrollToTop={onScrollToTop}
                  />
                );
              })()
            ) : (
              renderTheoryDetail(openTheoryLesson)
            )
          ) : (
            renderTheoryList()
          ))}
      </div>
    </div>
  );
}

export { StudyHubPage };
