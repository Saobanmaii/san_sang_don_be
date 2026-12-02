import React, { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { api, getStoredToken } from './api/client';
import type {
  ActivityType,
  BabyStage,
  EmergencyContact,
  GenderTheme,
  LocalProfile,
  NavTab,
  PregnancyTab,
  TheoryQuizRecord,
  UserProfile,
  VrSessionDetail,
} from './types';
import { BaloomHeader } from './components/BaloomHeader';
import {
  getThemeTokens,
  IconBagBaloom,
  IconBowlBaloom,
  IconChatBaloom,
  IconHeartPlusBaloom,
  IconHomeBaloom,
  IconSosSirenBaloom,
  IconStudyBookBaloom,
  TeddyBearNurseryArt,
} from './components/BaloomIcons';
import {
  localDateKey,
  logActivity,
  subscribeActivity,
  getBabyKey,
} from './data/activityTracker';
import { PRACTICE_LESSONS, THEORY_LESSONS } from './data/learningCurriculum';
import { SHOP_ESSENTIALS } from './data/pregnancyData';
import { resolvePose3D } from './data/sequences3d';
import { HomePage } from './pages/HomePage';
import { CryingPage } from './pages/CryingPage';
import { SosQuickPage } from './pages/SosQuickPage';
import { QaSymptomPage } from './pages/QaSymptomPage';
import StudyHubPage, { type StudyHubPageProps } from './pages/StudyHubPage';
import { PregnancyHomePage } from './pages/PregnancyHomePage';
import { PregnancyFoodPage } from './pages/PregnancyFoodPage';
import { PregnancyShopPage } from './pages/PregnancyShopPage';
import { getContactLabel, RELATION_SUGGESTIONS } from './utils/contactLabel';

const PROFILE_STORAGE_KEY = 'pino_local_profile_v4';
const VR_SESSION_STORAGE_KEY = 'pino_vr_session_v1';

const POSTPARTUM_TAB_ORDER: Record<NavTab, number> = {
  home: 0,
  crying: 1,
  sos: 2,
  qa_check: 3,
  study: 4,
};

const PREGNANCY_TAB_ORDER: Record<PregnancyTab, number> = {
  p_home: 0,
  p_food: 1,
  p_sos: 2,
  p_study: 3,
  p_shop: 4,
};


type ViewTransitionOptions = {
  update: () => void;
  types: string[];
};

type DocumentWithViewTransitions = Document & {
  startViewTransition?: (arg: (() => void) | ViewTransitionOptions) => { finished?: Promise<void> };
  activeViewTransition?: unknown;
};

type StudyJumpOptions = {
  studySubTab?: StudyHubPageProps['initialSubTab'];
  /** Mã tư thế 3D cũ (vd choking_chest_thrust) hoặc mã chuỗi seq_*; giữ nguyên để StudyHub đọc đúng nhịp */
  poseId?: string;
  practiceId?: string;
  theoryId?: string;
};

type SosJumpOptions = {
  scenarioId?: string;
  highlightZone?: string;
};

function defaultBirthDateIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 42);
  return localDateKey(d);
}

function defaultDueDateIso(pregnancyWeek = 34): string {
  const d = new Date();
  d.setDate(d.getDate() + Math.max(0, (40 - pregnancyWeek) * 7));
  return localDateKey(d);
}

/** Mã bài luyện cũ (thẻ luyện cờ đỏ trước 01/12) → bài Luyện tập mới tương ứng */
const LEGACY_DRILL_TO_PRACTICE: Record<string, string> = {
  'pp-choking-infant': 'prac_choking_infant',
  'pp-choking-toddler': 'prac_choking_toddler',
  'pp-febrile-seizure': 'prac_seizure',
  'pp-fall-burn': 'prac_burn_fall',
};

/**
 * Chuyển tiến độ cũ (completedPrenatal3dIds: mã chuỗi/tư thế 3D · completedDrillIds: mã thẻ luyện)
 * sang completedPracticeIds. Chạy một lần: sau khi chuyển thì xóa mảng cũ để bỏ đánh dấu không bị "hồi sinh".
 */
function migrateLegacyPractice(parsed: Partial<LocalProfile>): Pick<
  LocalProfile,
  'completedPracticeIds' | 'completedPrenatal3dIds' | 'completedDrillIds'
> {
  const ids = new Set<string>(Array.isArray(parsed.completedPracticeIds) ? parsed.completedPracticeIds : []);
  const legacy3d = Array.isArray(parsed.completedPrenatal3dIds) ? parsed.completedPrenatal3dIds : [];
  const legacyDrills = Array.isArray(parsed.completedDrillIds) ? parsed.completedDrillIds : [];
  for (const oldId of legacy3d) {
    const seqId = oldId.startsWith('seq_') ? oldId : resolvePose3D(oldId)?.sequenceId;
    const lesson = seqId ? PRACTICE_LESSONS.find((l) => l.sequence3dId === seqId) : undefined;
    if (lesson) ids.add(lesson.id);
  }
  for (const oldId of legacyDrills) {
    const mapped = LEGACY_DRILL_TO_PRACTICE[oldId];
    if (mapped) ids.add(mapped);
  }
  return { completedPracticeIds: Array.from(ids), completedPrenatal3dIds: [], completedDrillIds: [] };
}

function loadStoredVrSession(): VrSessionDetail | null {
  try {
    const raw = localStorage.getItem(VR_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VrSessionDetail;
    return parsed && typeof parsed.claimCode === 'string' ? parsed : null;
  } catch {
    return null;
  }
}

function loadLocalProfile(): LocalProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalProfile>;
      const week = typeof parsed.pregnancyWeek === 'number' ? parsed.pregnancyWeek : 34;
      const practice = migrateLegacyPractice(parsed);
      return {
        onboarded: Boolean(parsed.onboarded),
        stage: parsed.stage === 'PREGNANCY' ? 'PREGNANCY' : 'POSTPARTUM',
        babyGender: parsed.babyGender === 'BOY' || parsed.babyGender === 'GIRL' ? parsed.babyGender : 'MIX',
        babyName: parsed.babyName || 'Bé Mây',
        pregnancyWeek: week,
        babyBirthDate: parsed.babyBirthDate || defaultBirthDateIso(),
        babyWeightKg: typeof parsed.babyWeightKg === 'number' ? parsed.babyWeightKg : 5.5,
        vitaminDEnabled: parsed.vitaminDEnabled ?? true,
        vitaminDTime: parsed.vitaminDTime || '08:00',
        vitaminDTakenDate: parsed.vitaminDTakenDate ?? null,
        dueDate: parsed.dueDate || defaultDueDateIso(week),
        completedPrenatal3dIds: practice.completedPrenatal3dIds,
        checkedShopItemIds: Array.isArray(parsed.checkedShopItemIds) ? parsed.checkedShopItemIds : [],
        completedDrillIds: practice.completedDrillIds,
        checkedCheckupIds: Array.isArray(parsed.checkedCheckupIds) ? parsed.checkedCheckupIds : [],
        completedPracticeIds: practice.completedPracticeIds,
        completedTheoryIds: Array.isArray(parsed.completedTheoryIds) ? parsed.completedTheoryIds : [],
        theoryQuizProgress:
          parsed.theoryQuizProgress && typeof parsed.theoryQuizProgress === 'object'
            ? parsed.theoryQuizProgress
            : {},
        emergencyContacts: Array.isArray(parsed.emergencyContacts) ? parsed.emergencyContacts : [],
      };
    }
  } catch {
    // ignore storage parse failure
  }
  return {
    onboarded: false,
    stage: 'PREGNANCY',
    babyGender: 'MIX',
    babyName: 'Bé Mây',
    pregnancyWeek: 34,
    babyBirthDate: defaultBirthDateIso(),
    babyWeightKg: 5.5,
    vitaminDEnabled: true,
    vitaminDTime: '08:00',
    vitaminDTakenDate: null,
    dueDate: defaultDueDateIso(34),
    completedPrenatal3dIds: [],
    checkedShopItemIds: [],
    completedDrillIds: [],
    checkedCheckupIds: [],
    completedPracticeIds: [],
    completedTheoryIds: [],
    emergencyContacts: [],
  };
}

/** Số ngày tuổi (theo nửa đêm giờ máy). Ngày sinh lỗi thì coi như 6 tuần. */
function computeAgeDays(birthDateIso: string): number {
  const parts = (birthDateIso || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 42;
  const birth = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.round((todayMidnight.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24)));
}

function computeAgeWeeks(birthDateIso: string): number {
  return Math.max(1, Math.floor(computeAgeDays(birthDateIso) / 7));
}

/** Kiểm tra bé đã tới sinh nhật tròn 1 tuổi theo lịch (không lệch 1 ngày khi có năm nhuận). */
function computeHasReachedOneYear(birthDateIso: string): boolean {
  const parts = (birthDateIso || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return false;
  const firstBirthday = new Date(parts[0] + 1, parts[1] - 1, parts[2]);
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return todayMidnight.getTime() >= firstBirthday.getTime();
}

function formatAgeLabel(ageWeeks: number): string {
  if (ageWeeks < 14) return `${ageWeeks} tuần tuổi`;
  const months = Math.floor(ageWeeks / 4.33);
  if (months < 24) return `${months} tháng tuổi`;
  return `${Math.floor(months / 12)} tuổi`;
}

export function App() {
  const [profile, setProfile] = useState<LocalProfile>(loadLocalProfile);
  const [user, setUser] = useState<UserProfile | null>(null);
  // F5 vẫn giữ phiên VR đã tra (khách chưa đăng nhập cũng không mất)
  const [vrSession, setVrSession] = useState<VrSessionDetail | null>(loadStoredVrSession);

  // 2 bộ 5-slot đối xứng (4 Tab + Nút SOS ở giữa)
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activePregnancyTab, setActivePregnancyTab] = useState<PregnancyTab>('p_home');
  const [fallbackDir, setFallbackDir] = useState<'forward' | 'backward' | null>(null);

  // Deep-link states kèm nonce
  const [studyJump, setStudyJump] = useState<StudyJumpOptions & { nonce: number }>({ nonce: 0 });
  // SOS hành trình Sau sinh: mặc định SOS của bé; mở cờ đỏ thai kỳ (prf_*) thì stage = PREGNANCY
  const [sosJump, setSosJump] = useState<SosJumpOptions & { stage: BabyStage; nonce: number }>({
    stage: 'POSTPARTUM',
    nonce: 0,
  });
  const [pregnancySosJump, setPregnancySosJump] = useState<SosJumpOptions & {
    stage: BabyStage;
    nonce: number;
  }>({ stage: 'PREGNANCY', nonce: 0 });

  const [nightMode, setNightMode] = useState(false);
  const [activityVersion, setActivityVersion] = useState(0);

  // Modals & Celebration overlay
  const [showBirthModal, setShowBirthModal] = useState(false);
  const [birthCelebrationName, setBirthCelebrationName] = useState<string | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileModalFocusContacts, setProfileModalFocusContacts] = useState(false);

  // Onboarding local state
  const [onboardChoice, setOnboardChoice] = useState<BabyStage | null>(null);
  const [onboardName, setOnboardName] = useState(profile.babyName || 'Bé Mây');
  const [onboardDueDate, setOnboardDueDate] = useState(profile.dueDate || defaultDueDateIso(34));
  const [onboardBirthDate, setOnboardBirthDate] = useState(profile.babyBirthDate || defaultBirthDateIso());
  const [onboardWeight, setOnboardWeight] = useState(String(profile.babyWeightKg ?? 5.5));

  // Birth transition form state
  const [birthName, setBirthName] = useState(profile.babyName || 'Bé Mây');
  const [birthDate, setBirthDate] = useState(localDateKey(new Date()));
  const [birthWeight, setBirthWeight] = useState('3.2');
  const [birthGender, setBirthGender] = useState<GenderTheme>(profile.babyGender);

  // Contacts draft
  const [contactRelation, setContactRelation] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const mainScrollRef = useRef<HTMLElement | null>(null);
  const viewRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const ageWeeks = useMemo(() => computeAgeWeeks(profile.babyBirthDate), [profile.babyBirthDate]);
  const ageDays = useMemo(() => computeAgeDays(profile.babyBirthDate), [profile.babyBirthDate]);
  const hasReachedOneYear = useMemo(
    () => computeHasReachedOneYear(profile.babyBirthDate),
    [profile.babyBirthDate],
  );
  const tokens = useMemo(() => getThemeTokens(profile.babyGender), [profile.babyGender]);
  const babyKey = useMemo(
    () => getBabyKey(profile.babyName, profile.babyBirthDate),
    [profile.babyName, profile.babyBirthDate]
  );

  useEffect(() => {
    return subscribeActivity(() => setActivityVersion((v) => v + 1));
  }, []);

  useEffect(() => {
    if (getStoredToken()) {
      void api
        .getMe()
        .then((u) => {
          setUser(u);
          setProfile((prev) => {
            if (prev.onboarded) return prev;
            const next: LocalProfile = {
              ...prev,
              stage: u.stage,
              babyGender: u.babyGender,
              babyName: u.babyName,
              pregnancyWeek: u.pregnancyWeek,
              babyBirthDate: u.babyBirthDate,
              vitaminDEnabled: u.vitaminDEnabled,
              vitaminDTime: u.vitaminDTime,
              vitaminDTakenDate: u.vitaminDTakenDate,
            };
            try {
              localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
            } catch {
              // ignore
            }
            return next;
          });
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    void api.getEmergencyGuides().catch(() => {});
  }, []);

  const handleVrSessionChange = (session: VrSessionDetail | null) => {
    setVrSession(session);
    try {
      if (session) localStorage.setItem(VR_SESSION_STORAGE_KEY, JSON.stringify(session));
      else localStorage.removeItem(VR_SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const handleUpdateProfile = (
    patch: Partial<LocalProfile> | ((prev: LocalProfile) => Partial<LocalProfile> | null),
    syncWithServer = true,
  ) => {
    setProfile((prev) => {
      const changes = typeof patch === 'function' ? patch(prev) : patch;
      if (!changes) return prev;
      const next = { ...prev, ...changes };
      try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (user && syncWithServer) {
        const {
          emergencyContacts: _ec,
          onboarded: _ob,
          completedPrenatal3dIds: _c3d,
          checkedShopItemIds: _csi,
          completedDrillIds: _cdi,
          checkedCheckupIds: _cci,
          completedPracticeIds: _cpi,
          completedTheoryIds: _cti,
          theoryQuizProgress: _tqp,
          ...serverSafe
        } = next;
        void api.updateProfile(serverSafe).then(setUser).catch(() => {});
      }
      return next;
    });
  };

  const handleLogActivity = (type: ActivityType) => {
    logActivity(babyKey, type);
  };

  const scrollMainToTop = (smooth = true) => {
    mainScrollRef.current?.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
  };

  const runWithViewTransition = (direction: 'forward' | 'backward', commit: (useFallback: boolean) => void) => {
    const doc = document as DocumentWithViewTransitions;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
      commit(!prefersReducedMotion);
      return;
    }

    try {
      if ('activeViewTransition' in doc) {
        doc.startViewTransition({
          update: () => commit(false),
          types: [direction],
        });
      } else {
        doc.startViewTransition(() => commit(false));
      }
    } catch {
      commit(true);
    }
  };

  const applyStudyJump = (options?: StudyJumpOptions) => {
    const { studySubTab, poseId, practiceId, theoryId } = options ?? {};
    if (!studySubTab && !poseId && !practiceId && !theoryId) return;
    setStudyJump((prev) => ({
      studySubTab: studySubTab ?? (theoryId ? 'theory' : 'practice'),
      // Không đổi sang mã chuỗi ở đây: StudyHubPage tự phân giải và lấy đúng chỉ số nhịp (vd ấn ngực = nhịp 4)
      poseId,
      practiceId,
      theoryId,
      nonce: prev.nonce + 1,
    }));
  };

  const handleNavigatePostpartum = (tab: NavTab, options?: StudyJumpOptions & SosJumpOptions) => {
    const applyJumps = () => {
      if (tab === 'study') applyStudyJump(options);
      if (tab === 'sos') {
        const scenarioId = options?.scenarioId;
        const opensPregnancyFlag = Boolean(scenarioId?.startsWith('prf_'));
        // Nút SOS ở thanh dưới (không kèm mã) đưa về SOS của bé nếu đang xem cờ đỏ thai kỳ
        setSosJump((prev) => {
          if (!scenarioId && !options?.highlightZone && prev.stage === 'POSTPARTUM') return prev;
          return {
            stage: opensPregnancyFlag ? 'PREGNANCY' : 'POSTPARTUM',
            scenarioId,
            highlightZone: options?.highlightZone,
            nonce: prev.nonce + 1,
          };
        });
      }
    };

    if (tab === activeTab) {
      applyJumps();
      scrollMainToTop(true);
      return;
    }

    const direction: 'forward' | 'backward' =
      POSTPARTUM_TAB_ORDER[tab] >= POSTPARTUM_TAB_ORDER[activeTab] ? 'forward' : 'backward';

    runWithViewTransition(direction, (useFallbackCss) => {
      flushSync(() => {
        applyJumps();
        setFallbackDir(useFallbackCss ? direction : null);
        setActiveTab(tab);
      });
      if (mainScrollRef.current) mainScrollRef.current.scrollTop = 0;
      viewRefs.current[tab]?.focus({ preventScroll: true });
    });
  };

  const handleNavigatePregnancy = (
    tab: PregnancyTab,
    options?: StudyJumpOptions & SosJumpOptions & { redFlagId?: string },
  ) => {
    const applyJumps = () => {
      if (tab === 'p_study') applyStudyJump(options);
      if (tab === 'p_sos') {
        const redFlagId = options?.redFlagId;
        // Nút SOS của mẹ bầu trở về cờ đỏ thai kỳ sau khi xem một tình huống của bé.
        const opensBabySos = !redFlagId && options !== undefined && 'scenarioId' in options;
        setPregnancySosJump((prev) => {
          if (!opensBabySos && !redFlagId && prev.stage === 'PREGNANCY') return prev;
          return {
            stage: opensBabySos ? 'POSTPARTUM' : 'PREGNANCY',
            scenarioId: redFlagId ?? options?.scenarioId,
            highlightZone: options?.highlightZone,
            nonce: prev.nonce + 1,
          };
        });
      }
    };

    if (tab === activePregnancyTab) {
      applyJumps();
      scrollMainToTop(true);
      return;
    }

    const direction: 'forward' | 'backward' =
      PREGNANCY_TAB_ORDER[tab] >= PREGNANCY_TAB_ORDER[activePregnancyTab] ? 'forward' : 'backward';

    runWithViewTransition(direction, (useFallbackCss) => {
      flushSync(() => {
        applyJumps();
        setFallbackDir(useFallbackCss ? direction : null);
        setActivePregnancyTab(tab);
      });
      if (mainScrollRef.current) mainScrollRef.current.scrollTop = 0;
      viewRefs.current[tab]?.focus({ preventScroll: true });
    });
  };

  /** Quay về SOS đúng hành trình sau khi xem SOS của hành trình kia */
  const backToJourneySos = () => {
    if (profile.stage === 'PREGNANCY') {
      setPregnancySosJump((prev) => ({ stage: 'PREGNANCY', nonce: prev.nonce + 1 }));
    } else {
      setSosJump((prev) => ({ stage: 'POSTPARTUM', nonce: prev.nonce + 1 }));
    }
    scrollMainToTop(true);
  };

  const handleJumpToSos = (scenarioId?: string, highlightZone?: string) => {
    if (profile.stage === 'POSTPARTUM') {
      // Mã prf_* mở SOS cờ đỏ thai kỳ, mã khác mở SOS của bé
      handleNavigatePostpartum('sos', { scenarioId, highlightZone });
    } else if (scenarioId?.startsWith('prf_')) {
      handleNavigatePregnancy('p_sos', { redFlagId: scenarioId });
    } else {
      handleNavigatePregnancy('p_sos', { scenarioId, highlightZone });
    }
  };

  const openTheoryLesson = (theoryId: string) => {
    if (profile.stage === 'PREGNANCY') {
      handleNavigatePregnancy('p_study', { studySubTab: 'theory', theoryId });
    } else {
      handleNavigatePostpartum('study', { studySubTab: 'theory', theoryId });
    }
  };

  const handleQuickSwitchDemo = () => {
    if (profile.stage === 'PREGNANCY') {
      handleUpdateProfile({ stage: 'POSTPARTUM', onboarded: true });
      setActiveTab('home');
      setFallbackDir(null);
      scrollMainToTop(false);
    } else {
      handleUpdateProfile({ stage: 'PREGNANCY', onboarded: true });
      setActivePregnancyTab('p_home');
      setFallbackDir(null);
      scrollMainToTop(false);
    }
  };

  const handleOpenBirthModal = () => {
    setBirthName(profile.babyName || 'Bé Mây');
    setBirthDate(localDateKey(new Date()));
    setBirthWeight('3.2');
    setBirthGender(profile.babyGender);
    setShowBirthModal(true);
  };

  const handleConfirmBirth = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = birthName.trim() || 'Bé Mây';
    const parsedKg = Number.parseFloat(birthWeight);
    const weightKg = Number.isFinite(parsedKg) && parsedKg >= 1 && parsedKg <= 25 ? parsedKg : 3.2;

    handleUpdateProfile({
      onboarded: true,
      stage: 'POSTPARTUM',
      babyName: cleanedName,
      babyBirthDate: birthDate || localDateKey(new Date()),
      babyWeightKg: weightKg,
      babyGender: birthGender,
    });
    setShowBirthModal(false);
    setActiveTab('home');
    setBirthCelebrationName(cleanedName);
    window.setTimeout(() => setBirthCelebrationName(null), 2200);
  };

  const handleTogglePracticeDone = (lessonId: string) => {
    handleUpdateProfile((prev) => {
      const current = prev.completedPracticeIds ?? [];
      return {
        completedPracticeIds: current.includes(lessonId)
          ? current.filter((id) => id !== lessonId)
          : [...current, lessonId],
      };
    }, false);
  };

  /** Đúng hết quiz: chỉ THÊM vào danh sách đã luyện (không bật/tắt), làm lại quiz không bị lệch tiến độ */
  const handleMarkPracticeDone = (lessonId: string) => {
    handleUpdateProfile((prev) => {
      const current = prev.completedPracticeIds ?? [];
      if (current.includes(lessonId)) return null;
      return { completedPracticeIds: [...current, lessonId] };
    }, false);
  };

  const handleMarkTheoryDone = (lessonId: string) => {
    handleUpdateProfile((prev) => {
      const current = prev.completedTheoryIds ?? [];
      if (current.includes(lessonId)) return null;
      return { completedTheoryIds: [...current, lessonId] };
    }, false);
  };

  const handleSaveTheoryQuizResult = (lessonId: string, record: TheoryQuizRecord, passed: boolean) => {
    handleUpdateProfile((prev) => {
      const prevCompleted = prev.completedTheoryIds ?? [];
      const nextCompleted =
        passed && !prevCompleted.includes(lessonId)
          ? [...prevCompleted, lessonId]
          : prevCompleted;
      return {
        completedTheoryIds: nextCompleted,
        theoryQuizProgress: {
          ...(prev.theoryQuizProgress ?? {}),
          [lessonId]: record,
        },
      };
    }, false);
  };

  const handleToggleShopChecked = (itemId: string) => {
    const current = profile.checkedShopItemIds ?? [];
    const next = current.includes(itemId)
      ? current.filter((id) => id !== itemId)
      : [...current, itemId];
    handleUpdateProfile({ checkedShopItemIds: next });
  };

  const addContact = (draft: { name: string; relation: string; phone: string }) => {
    const phone = draft.phone.trim();
    if (!phone) return false;
    const item: EmergencyContact = {
      id: `c_${Date.now()}`,
      name: draft.name.trim(),
      relation: draft.relation.trim(),
      phone,
    };
    handleUpdateProfile({
      emergencyContacts: [...(profile.emergencyContacts ?? []), item],
    });
    return true;
  };

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addContact({ name: contactName, relation: contactRelation, phone: contactPhone })) return;
    setContactName('');
    setContactRelation('');
    setContactPhone('');
  };

  const handleDeleteContact = (id: string) => {
    handleUpdateProfile({
      emergencyContacts: (profile.emergencyContacts ?? []).filter((c) => c.id !== id),
    });
  };

  const handleFinishOnboarding = (stage: BabyStage) => {
    const cleanedName = onboardName.trim() || 'Bé Mây';
    const parsedKg = Number.parseFloat(onboardWeight);
    const parts = (onboardDueDate || '').split('-').map(Number);
    let computedWeek = 34;
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const due = new Date(parts[0], parts[1] - 1, parts[2]);
      const now = new Date();
      const diffDays = Math.round(
        (due.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) /
          (1000 * 60 * 60 * 24)
      );
      computedWeek = Math.min(42, Math.max(4, Math.floor((280 - diffDays) / 7)));
    }
    handleUpdateProfile({
      onboarded: true,
      stage,
      babyName: cleanedName,
      dueDate: onboardDueDate,
      pregnancyWeek: computedWeek,
      babyBirthDate: onboardBirthDate || defaultBirthDateIso(),
      babyWeightKg: Number.isFinite(parsedKg) && parsedKg >= 1 && parsedKg <= 25 ? parsedKg : 5.5,
    });
    if (stage === 'PREGNANCY') setActivePregnancyTab('p_home');
    else setActiveTab('home');
  };

  const isPregnancy = profile.stage === 'PREGNANCY';
  const completedPracticeIds = profile.completedPracticeIds ?? [];
  const completedTheoryIds = profile.completedTheoryIds ?? [];
  const checkedShopItemIds = profile.checkedShopItemIds ?? [];
  const completedPracticeCount = PRACTICE_LESSONS.filter(({ id }) => completedPracticeIds.includes(id)).length;
  const completedTheoryCount = THEORY_LESSONS.filter(({ id }) => completedTheoryIds.includes(id)).length;
  const checkedShopCount = SHOP_ESSENTIALS.filter(({ id }) => checkedShopItemIds.includes(id)).length;
  const studyHubProps = {
    ageWeeks,
    pregnancyWeek: profile.pregnancyWeek,
    gender: profile.babyGender,
    nightMode,
    initialSubTab: studyJump.studySubTab,
    initialPoseId: studyJump.poseId,
    initialPracticeId: studyJump.practiceId,
    initialTheoryId: studyJump.theoryId,
    studyNonce: studyJump.nonce,
    user,
    onUserChange: setUser,
    vrSession,
    onVrSessionChange: handleVrSessionChange,
    completedPracticeIds,
    onTogglePracticeDone: handleTogglePracticeDone,
    onMarkPracticeDone: handleMarkPracticeDone,
    completedTheoryIds,
    onMarkTheoryDone: handleMarkTheoryDone,
    theoryQuizProgress: profile.theoryQuizProgress ?? {},
    onSaveTheoryQuizResult: handleSaveTheoryQuizResult,
    onJumpToSos: handleJumpToSos,
    onScrollToTop: () => scrollMainToTop(true),
  } satisfies Omit<StudyHubPageProps, 'journey' | 'isActive'>;

  const pregnancyHeaderMeta: Record<PregnancyTab, { title: string; subtitle: string }> = {
    p_home: {
      title: `Đón ${profile.babyName}`,
      subtitle: 'Lịch khám và việc cần làm',
    },
    p_food: {
      title: 'Tra Cứu Ăn Uống',
      subtitle: 'Món ăn và thực đơn cho mẹ',
    },
    p_sos: pregnancySosJump.stage === 'POSTPARTUM'
      ? { title: 'SOS Cấp Cứu Cho Bé', subtitle: 'Gọi 115, hướng dẫn từng bước' }
      : { title: 'SOS Khẩn Cấp Mẹ Bầu', subtitle: 'Gọi 115, cờ đỏ thai kỳ, đếm gò' },
    p_study: {
      title: 'Học tập',
      subtitle: 'Luyện tập thao tác, lý thuyết & quiz',
    },
    p_shop: {
      title: 'Sắm Đồ Đón Bé',
      subtitle: 'Đồ cần mua theo ngân sách',
    },
  };

  const postpartumHeaderMeta: Record<NavTab, { title: string; subtitle: string }> = {
    home: {
      title: profile.babyName,
      subtitle: `${formatAgeLabel(ageWeeks)}, lịch chăm bé hôm nay`,
    },
    crying: {
      title: 'Dỗ Bé Dịu Êm',
      subtitle: 'Kiểm tra cờ đỏ, âm ru & nguyên nhân',
    },
    sos:
      sosJump.stage === 'PREGNANCY'
        ? { title: 'SOS Cờ Đỏ Thai Kỳ', subtitle: 'Gọi 115, cờ đỏ thai kỳ, đếm gò' }
        : { title: 'SOS Cấp Cứu Nhanh', subtitle: 'Gọi 115, hướng dẫn từng bước' },
    qa_check: {
      title: 'Hỏi AI',
      subtitle: 'Tra cứu triệu chứng',
    },
    study: {
      title: 'Học tập',
      subtitle: 'Luyện tập thao tác, lý thuyết & quiz',
    },
  };

  const currentHeader = isPregnancy
    ? pregnancyHeaderMeta[activePregnancyTab]
    : postpartumHeaderMeta[activeTab];

  const pregnancyNavItems: { id: PregnancyTab; label: string; icon: React.ReactNode; isCenterSos?: boolean }[] = [
    { id: 'p_home', label: 'Hôm nay', icon: <IconHomeBaloom className="w-5 h-5" /> },
    { id: 'p_food', label: 'Ăn uống', icon: <IconBowlBaloom className="w-5 h-5" /> },
    { id: 'p_sos', label: 'SOS', icon: <IconSosSirenBaloom className="w-6 h-6" />, isCenterSos: true },
    { id: 'p_study', label: 'Học tập', icon: <IconStudyBookBaloom className="w-5 h-5" /> },
    { id: 'p_shop', label: 'Sắm đồ', icon: <IconBagBaloom className="w-5 h-5" /> },
  ];

  const postpartumNavItems: { id: NavTab; label: string; icon: React.ReactNode; isCenterSos?: boolean }[] = [
    { id: 'home', label: 'Hôm nay', icon: <IconHomeBaloom className="w-5 h-5" /> },
    { id: 'crying', label: 'Dỗ Bé', icon: <IconHeartPlusBaloom className="w-5 h-5" /> },
    { id: 'sos', label: 'SOS', icon: <IconSosSirenBaloom className="w-6 h-6" />, isCenterSos: true },
    { id: 'qa_check', label: 'Hỏi AI', icon: <IconChatBaloom className="w-5 h-5" /> },
    { id: 'study', label: 'Học tập', icon: <IconStudyBookBaloom className="w-5 h-5" /> },
  ];

  const viewClass = (isCurrent: boolean) => {
    if (!isCurrent) return 'spa-view inactive outline-none';
    if (fallbackDir === 'forward') return 'spa-view fallback-enter-forward outline-none';
    if (fallbackDir === 'backward') return 'spa-view fallback-enter-backward outline-none';
    return 'spa-view outline-none';
  };

  // ======================== ONBOARDING LẦN ĐẦU (0 ĐĂNG NHẬP) ========================
  if (!profile.onboarded) {
    return (
      <div className="h-[100dvh] w-full overflow-hidden flex justify-center" style={{ backgroundColor: '#F4F1E8' }}>
        <div className="w-full max-w-[440px] h-[100dvh] flex flex-col relative shadow-xl overflow-y-auto baloom-scroll bg-[#FCFAF2] px-5 py-7">
          <div className="flex flex-col items-center text-center animate-gentle-in">
            <img
              src="/images/logo.png"
              alt="Sẵn Sàng Đón Bé"
              className="w-16 h-16 rounded-full bg-white p-1.5 shadow-sm border border-[#F3DCE7]"
            />
            <h1 className="font-mali text-2xl font-bold text-[#352F36] mt-3 leading-tight">
              Sẵn Sàng Đón Bé
            </h1>
            <p className="text-xs text-[#756A78] mt-1 max-w-[305px] leading-relaxed">
              Chọn hành trình hiện tại để mở đúng bộ công cụ Hôm nay · AI · 3D &amp; SOS 1 chạm (không cần tạo tài khoản).
            </p>
            <TeddyBearNurseryArt gender={profile.babyGender} className="w-40 h-28 mt-2 animate-float" />
          </div>

          <div className="mt-3 space-y-3 animate-gentle-in">
            <div className="tilted-card-wrap">
              <div className="tilted-backing tilted-backing-left" style={{ background: tokens.tiltedGradientA }} />
              <div
                className={`baloom-card p-4 border-2 transition-all ${
                  onboardChoice === 'PREGNANCY' ? 'border-[#EB8DB5]' : 'border-[#F2DCE8]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOnboardChoice('PREGNANCY')}
                  className="w-full text-left flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#FFF0F6] text-[#C95A8A] flex items-center justify-center flex-shrink-0">
                    <IconHomeBaloom className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mali text-base font-bold text-[#352F36]">
                      Chúng mình đang mang bầu
                    </p>
                    <p className="text-[11.5px] text-[#7A6F7D] mt-0.5 leading-snug">
                      Đếm ngược dự sinh · Hỏi AI đồ ăn · Học tập 3D &amp; cờ đỏ thai kỳ · Sắm đồ có lọc nhóm
                    </p>
                  </div>
                </button>

                {onboardChoice === 'PREGNANCY' && (
                  <div className="mt-3.5 pt-3 border-t border-[#F4E6EE] space-y-2.5 panel-fade-in overflow-hidden">
                    <label className="block min-w-0 text-[11px] font-bold text-[#6A5F6E]">
                      Tên gọi của bé
                      <input
                        type="text"
                        value={onboardName}
                        onChange={(e) => setOnboardName(e.target.value)}
                        className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                      />
                    </label>
                    <label className="block min-w-0 text-[11px] font-bold text-[#6A5F6E]">
                      Ngày dự sinh
                      <input
                        type="date"
                        value={onboardDueDate}
                        onChange={(e) => setOnboardDueDate(e.target.value)}
                        className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleFinishOnboarding('PREGNANCY')}
                      className="font-mali w-full py-2.5 rounded-full text-sm font-bold text-white shadow-md"
                      style={{ background: tokens.ctaGradient }}
                    >
                      Bắt đầu hành trình mang bầu →
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="tilted-card-wrap">
              <div className="tilted-backing tilted-backing-right" style={{ background: tokens.tiltedGradientB }} />
              <div
                className={`baloom-card p-4 border-2 transition-all ${
                  onboardChoice === 'POSTPARTUM' ? 'border-[#7BB8D8]' : 'border-[#DAEBF7]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOnboardChoice('POSTPARTUM')}
                  className="w-full text-left flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EBF6FC] text-[#3E7FA3] flex items-center justify-center flex-shrink-0">
                    <IconHeartPlusBaloom className="w-6 h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mali text-base font-bold text-[#352F36]">
                      Bé đã chào đời (0–3 tuổi)
                    </p>
                    <p className="text-[11.5px] text-[#7A6F7D] mt-0.5 leading-snug">
                      Timeline nhắc việc · Dỗ bé · Hỏi AI triệu chứng · 10 bài thực hành 3D &amp; Camera AI, 15 bài lý thuyết
                    </p>
                  </div>
                </button>

                {onboardChoice === 'POSTPARTUM' && (
                  <div className="mt-3.5 pt-3 border-t border-[#E6F1F8] space-y-2.5 panel-fade-in overflow-hidden">
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block min-w-0 text-[11px] font-bold text-[#6A5F6E]">
                        Tên gọi của bé
                        <input
                          type="text"
                          value={onboardName}
                          onChange={(e) => setOnboardName(e.target.value)}
                          className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                        />
                      </label>
                      <label className="block min-w-0 text-[11px] font-bold text-[#6A5F6E]">
                        Cân nặng (kg)
                        <input
                          type="number"
                          step="0.1"
                          min={1.5}
                          max={25}
                          value={onboardWeight}
                          onChange={(e) => setOnboardWeight(e.target.value)}
                          className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                        />
                      </label>
                    </div>
                    <label className="block min-w-0 overflow-hidden text-[11px] font-bold text-[#6A5F6E]">
                      Ngày sinh của bé
                      <input
                        type="date"
                        value={onboardBirthDate}
                        max={localDateKey(new Date())}
                        onChange={(e) => setOnboardBirthDate(e.target.value)}
                        className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => handleFinishOnboarding('POSTPARTUM')}
                      className="font-mali w-full py-2.5 rounded-full text-sm font-bold text-white shadow-md"
                      style={{ background: 'linear-gradient(90deg, #6EAED4 0%, #99C9E3 55%, #EB8DB5 100%)' }}
                    >
                      Bắt đầu chăm bé 0–3 tuổi →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl p-3 bg-white/85 border border-[#EADCE5] text-center space-y-2">
            <p className="font-mali text-[11px] font-bold text-[#6E6273]">
              Thử nhanh với dữ liệu mẫu (Không cần nhập thông tin)
            </p>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  handleUpdateProfile({
                    onboarded: true,
                    stage: 'PREGNANCY',
                    babyName: 'Bé Mây',
                    pregnancyWeek: 34,
                    dueDate: defaultDueDateIso(34),
                  });
                  setActivePregnancyTab('p_home');
                }}
                className="font-mali text-[11.5px] font-bold px-3 py-1.5 rounded-full bg-[#FFF5F9] border border-[#EEDAE5] text-[#C95A8A]"
              >
                Mẫu Mẹ bầu Tuần 34
              </button>
              <button
                type="button"
                onClick={() => {
                  handleUpdateProfile({
                    onboarded: true,
                    stage: 'POSTPARTUM',
                    babyName: 'Bé Mây',
                    babyBirthDate: defaultBirthDateIso(),
                    babyWeightKg: 5.5,
                  });
                  setActiveTab('home');
                }}
                className="font-mali text-[11.5px] font-bold px-3 py-1.5 rounded-full bg-[#F2F9FD] border border-[#D4E7F4] text-[#3E7FA3]"
              >
                Mẫu Bé 6 tuần tuổi
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`h-[100dvh] w-full overflow-hidden flex justify-center transition-colors duration-300 ${nightMode ? 'night-mode' : ''}`}
      style={{ backgroundColor: nightMode ? '#101521' : '#F4F1E8' }}
    >
      <div
        className={`w-full max-w-[440px] h-[100dvh] flex flex-col relative shadow-xl overflow-hidden transition-colors duration-300 ${
          nightMode ? 'night-mode' : 'bg-[#FCFAF2]'
        }`}
      >
        <BaloomHeader
          title={currentHeader.title}
          subtitle={currentHeader.subtitle}
          gender={profile.babyGender}
          nightMode={nightMode}
          onToggleNight={() => setNightMode((n) => !n)}
          leftAction={
            <button
              type="button"
              onClick={() => {
                setOnboardChoice(profile.stage);
                handleUpdateProfile({ onboarded: false });
              }}
              title="Về màn hình chọn hành trình ban đầu"
              aria-label="Về màn hình chọn hành trình ban đầu"
              className="w-10 h-10 rounded-full bg-white/95 p-1 shadow-sm border border-[#F3DCE7] active:scale-95 transition-transform select-none cursor-pointer"
            >
              <img
                src="/images/logo.png"
                alt="Logo Sẵn Sàng Đón Bé"
                draggable={false}
                onContextMenu={(e) => e.preventDefault()}
                className="w-full h-full rounded-full object-contain pointer-events-none select-none"
              />
            </button>
          }
        />

        {/* ==================== NỘI DUNG 2 HÀNH TRÌNH ĐỘC LẬP ==================== */}
        <main
          ref={mainScrollRef}
          className="flex-1 overflow-y-auto overflow-x-clip relative baloom-scroll"
          style={{ viewTransitionName: 'page-content' }}
        >
          {isPregnancy ? (
            <>
              <div
                ref={(el) => {
                  viewRefs.current.p_home = el;
                }}
                tabIndex={-1}
                aria-hidden={activePregnancyTab !== 'p_home'}
                inert={activePregnancyTab !== 'p_home'}
                className={viewClass(activePregnancyTab === 'p_home')}
              >
                <PregnancyHomePage
                  profile={profile}
                  nightMode={nightMode}
                  completedPracticeCount={completedPracticeCount}
                  completedTheoryCount={completedTheoryCount}
                  checkedShopCount={checkedShopCount}
                  shopItemCount={SHOP_ESSENTIALS.length}
                  onUpdateProfile={handleUpdateProfile}
                  onOpenBirthModal={handleOpenBirthModal}
                  onOpenProfileModal={() => {
                    setProfileModalFocusContacts(false);
                    setShowProfileModal(true);
                  }}
                  onQuickSwitchDemo={handleQuickSwitchDemo}
                  onNavigatePregnancy={handleNavigatePregnancy}
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.p_food = el;
                }}
                tabIndex={-1}
                aria-hidden={activePregnancyTab !== 'p_food'}
                inert={activePregnancyTab !== 'p_food'}
                className={viewClass(activePregnancyTab === 'p_food')}
              >
                <PregnancyFoodPage
                  pregnancyWeek={profile.pregnancyWeek}
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  onOpenTheoryLesson={openTheoryLesson}
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.p_sos = el;
                }}
                tabIndex={-1}
                aria-hidden={activePregnancyTab !== 'p_sos'}
                inert={activePregnancyTab !== 'p_sos'}
                className={viewClass(activePregnancyTab === 'p_sos')}
              >
                <SosQuickPage
                  stage={pregnancySosJump.stage}
                  pregnancyWeek={profile.pregnancyWeek}
                  ageWeeks={ageWeeks}
                  ageDays={ageDays}
                  hasReachedOneYear={hasReachedOneYear}
                  gender={profile.babyGender}
                  crossJourneyBack={
                    pregnancySosJump.stage === 'POSTPARTUM'
                      ? { label: '← Về SOS mẹ bầu (cờ đỏ thai kỳ)', onBack: backToJourneySos }
                      : undefined
                  }
                  nightMode={nightMode}
                  isActive={activePregnancyTab === 'p_sos'}
                  initialScenarioId={pregnancySosJump.scenarioId}
                  initialHighlightZone={pregnancySosJump.highlightZone ?? null}
                  jumpNonce={pregnancySosJump.nonce}
                  vrSession={vrSession}
                  emergencyContacts={profile.emergencyContacts ?? []}
                  onQuickAddContact={addContact}
                  onOpenContactsModal={() => {
                    setProfileModalFocusContacts(true);
                    setShowProfileModal(true);
                  }}
                  onJumpToStudyDrills={() =>
                    handleNavigatePregnancy('p_study', { studySubTab: 'practice' })
                  }
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.p_study = el;
                }}
                tabIndex={-1}
                aria-hidden={activePregnancyTab !== 'p_study'}
                inert={activePregnancyTab !== 'p_study'}
                className={viewClass(activePregnancyTab === 'p_study')}
              >
                <StudyHubPage
                  {...studyHubProps}
                  journey="PREGNANCY"
                  isActive={activePregnancyTab === 'p_study'}
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.p_shop = el;
                }}
                tabIndex={-1}
                aria-hidden={activePregnancyTab !== 'p_shop'}
                inert={activePregnancyTab !== 'p_shop'}
                className={viewClass(activePregnancyTab === 'p_shop')}
              >
                <PregnancyShopPage
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  checkedIds={checkedShopItemIds}
                  onToggleChecked={handleToggleShopChecked}
                />
              </div>
            </>
          ) : (
            <>
              <div
                ref={(el) => {
                  viewRefs.current.home = el;
                }}
                tabIndex={-1}
                aria-hidden={activeTab !== 'home'}
                inert={activeTab !== 'home'}
                className={viewClass(activeTab === 'home')}
              >
                <HomePage
                  profile={profile}
                  ageWeeks={ageWeeks}
                  nightMode={nightMode}
                  activityVersion={activityVersion}
                  completedPracticeCount={completedPracticeCount}
                  completedTheoryCount={completedTheoryCount}
                  onLogActivity={handleLogActivity}
                  onUpdateProfile={handleUpdateProfile}
                  onOpenProfileModal={() => {
                    setProfileModalFocusContacts(false);
                    setShowProfileModal(true);
                  }}
                  onQuickSwitchDemo={handleQuickSwitchDemo}
                  onOpenStudy={() => handleNavigatePostpartum('study')}
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.crying = el;
                }}
                tabIndex={-1}
                aria-hidden={activeTab !== 'crying'}
                inert={activeTab !== 'crying'}
                className={viewClass(activeTab === 'crying')}
              >
                <CryingPage
                  babyName={profile.babyName}
                  babyBirthDate={profile.babyBirthDate}
                  ageWeeks={ageWeeks}
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  activityVersion={activityVersion}
                  onOpen3D={(poseId) =>
                    handleNavigatePostpartum('study', { poseId })
                  }
                  onOpenSos={handleJumpToSos}
                  onOpenContactsModal={() => {
                    setProfileModalFocusContacts(true);
                    setShowProfileModal(true);
                  }}
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.sos = el;
                }}
                tabIndex={-1}
                aria-hidden={activeTab !== 'sos'}
                inert={activeTab !== 'sos'}
                className={viewClass(activeTab === 'sos')}
              >
                <SosQuickPage
                  stage={sosJump.stage}
                  pregnancyWeek={0}
                  ageWeeks={ageWeeks}
                  ageDays={ageDays}
                  hasReachedOneYear={hasReachedOneYear}
                  gender={profile.babyGender}
                  crossJourneyBack={
                    sosJump.stage === 'PREGNANCY'
                      ? { label: '← Về SOS của bé', onBack: backToJourneySos }
                      : undefined
                  }
                  nightMode={nightMode}
                  isActive={activeTab === 'sos'}
                  initialScenarioId={sosJump.scenarioId}
                  initialHighlightZone={sosJump.highlightZone ?? null}
                  jumpNonce={sosJump.nonce}
                  vrSession={vrSession}
                  emergencyContacts={profile.emergencyContacts ?? []}
                  onQuickAddContact={addContact}
                  onOpenContactsModal={() => {
                    setProfileModalFocusContacts(true);
                    setShowProfileModal(true);
                  }}
                  onJumpToStudyDrills={() =>
                    handleNavigatePostpartum('study', { studySubTab: 'practice' })
                  }
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.qa_check = el;
                }}
                tabIndex={-1}
                aria-hidden={activeTab !== 'qa_check'}
                inert={activeTab !== 'qa_check'}
                className={viewClass(activeTab === 'qa_check')}
              >
                <QaSymptomPage
                  ageWeeks={ageWeeks}
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  onOpen3D={(poseId) =>
                    handleNavigatePostpartum('study', { poseId })
                  }
                  onOpenSos={handleJumpToSos}
                  onOpenTheoryLesson={openTheoryLesson}
                />
              </div>

              <div
                ref={(el) => {
                  viewRefs.current.study = el;
                }}
                tabIndex={-1}
                aria-hidden={activeTab !== 'study'}
                inert={activeTab !== 'study'}
                className={viewClass(activeTab === 'study')}
              >
                <StudyHubPage
                  {...studyHubProps}
                  journey="POSTPARTUM"
                  isActive={activeTab === 'study'}
                />
              </div>
            </>
          )}
        </main>

        {/* ==================== THANH ĐIỀU HƯỚNG 5 SLOT: 4 TAB + NÚT SOS Ở GIỮA ==================== */}
        <nav
          aria-label="Điều hướng chính"
          className="flex-shrink-0 w-full z-40 rounded-t-[28px] px-2 pt-2 pb-2.5 flex items-center justify-around transition-colors"
          style={{
            viewTransitionName: 'baloom-nav',
            backgroundColor: nightMode ? '#1C2336' : '#FFFFFF',
            boxShadow: '0 -6px 24px rgba(155, 130, 152, 0.16)',
            borderTop: nightMode ? '1px solid #2F3A56' : '1px solid #F3EAEF',
          }}
        >
          {(isPregnancy ? pregnancyNavItems : postpartumNavItems).map((item) => {
            const active = isPregnancy
              ? activePregnancyTab === item.id
              : activeTab === item.id;

            if (item.isCenterSos) {
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() =>
                    isPregnancy
                      ? handleNavigatePregnancy(item.id as PregnancyTab)
                      : handleNavigatePostpartum(item.id as NavTab)
                  }
                  className="relative flex flex-col items-center justify-center w-16 h-12 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9385A]"
                >
                  <span
                    className="flex flex-col items-center justify-center rounded-full border-4 border-white"
                    style={{
                      width: '68px',
                      height: '68px',
                      transform: active ? 'translateY(-17px) scale(1.06)' : 'translateY(-13px) scale(1)',
                      transition: 'transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.25s ease',
                      background: active
                        ? 'linear-gradient(135deg, #C81E45 0%, #E84E71 100%)'
                        : 'linear-gradient(135deg, #D9264E 0%, #F0597B 100%)',
                      color: '#FFFFFF',
                      boxShadow: active
                        ? '0 12px 26px -3px rgba(217, 56, 90, 0.62)'
                        : '0 9px 20px -4px rgba(217, 56, 90, 0.48)',
                    }}
                  >
                    {item.icon}
                    <span className="font-mali text-[11px] font-bold leading-none mt-0.5 tracking-wide">
                      SOS
                    </span>
                  </span>
                </button>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() =>
                  isPregnancy
                    ? handleNavigatePregnancy(item.id as PregnancyTab)
                    : handleNavigatePostpartum(item.id as NavTab)
                }
                className="relative flex flex-col items-center justify-center w-16 h-12 select-none rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EB8DB5]"
              >
                <span
                  className="flex flex-col items-center justify-center rounded-full"
                  style={{
                    width: '58px',
                    height: '58px',
                    transition:
                      'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.25s ease, color 0.2s ease, box-shadow 0.25s ease',
                    transform: active ? 'translateY(-12px) scale(1)' : 'translateY(1px) scale(0.92)',
                    backgroundColor: active ? tokens.activeCircle : 'transparent',
                    color: active ? '#FFFFFF' : nightMode ? '#9BA8C4' : '#776C7B',
                    boxShadow: active ? '0 8px 18px -4px rgba(155, 110, 145, 0.42)' : 'none',
                  }}
                >
                  {item.icon}
                  <span className="font-mali text-[9.5px] font-bold leading-none mt-1 whitespace-nowrap">
                    {item.label}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        {/* ==================== MODAL "BÉ ĐÃ CHÀO ĐỜI RỒI!" ==================== */}
        {showBirthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <form
              onSubmit={handleConfirmBirth}
              className="nm-scope baloom-card baloom-surface w-full max-w-[390px] p-5 border border-[#F2DAE7] space-y-3.5 animate-celebrate-pop"
            >
              <div className="text-center">
                <p className="font-mali text-lg font-bold text-[#C95A8A]">
                  Chúc mừng gia đình đón bé!
                </p>
                <p className="text-xs baloom-subtext text-[#7A6E7D] mt-1">
                  Tên bé, danh bạ khẩn cấp và Sổ tay Kính VR của bố mẹ sẽ được giữ nguyên sang Hành trình 0–3 tuổi.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="block min-w-0 text-xs font-bold text-[#5E5462]">
                  Tên gọi của bé
                  <input
                    type="text"
                    value={birthName}
                    onChange={(e) => setBirthName(e.target.value)}
                    className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                    required
                  />
                </label>
                <label className="block min-w-0 text-xs font-bold text-[#5E5462]">
                  Cân nặng lúc sinh (kg)
                  <input
                    type="number"
                    step="0.1"
                    min={1}
                    max={10}
                    value={birthWeight}
                    onChange={(e) => setBirthWeight(e.target.value)}
                    className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                  />
                </label>
              </div>

              <label className="block min-w-0 overflow-hidden text-xs font-bold text-[#5E5462]">
                Ngày sinh
                <input
                  type="date"
                  value={birthDate}
                  max={localDateKey(new Date())}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                  required
                />
              </label>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowBirthModal(false)}
                  className="font-mali flex-1 py-2.5 rounded-full text-xs font-bold bg-[#F4EDF2] text-[#6B606E]"
                >
                  Để sau
                </button>
                <button
                  type="submit"
                  className="font-mali flex-[1.6] py-2.5 rounded-full text-xs font-bold text-white shadow-md"
                  style={{ background: tokens.ctaGradient }}
                >
                  Chào đón bé ngay →
                </button>
              </div>
            </form>
          </div>
        )}

        {birthCelebrationName && (
          <div
            onClick={() => setBirthCelebrationName(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-5 cursor-pointer"
          >
            <div className="nm-scope baloom-card baloom-surface p-6 max-w-[340px] w-full text-center border-2 border-[#F2C3D8] animate-celebrate-pop">
              <div className="flex justify-center">
                <TeddyBearNurseryArt gender={profile.babyGender} className="w-36 h-28 animate-sparkle" />
              </div>
              <p className="font-mali text-xl font-bold text-[#C95A8A] mt-2">
                Chào mừng {birthCelebrationName}!
              </p>
              <p className="text-xs text-[#6B606E] mt-1 leading-relaxed">
                Lịch chăm bé, 10 bài thực hành và 15 bài lý thuyết đã sẵn sàng. Chạm nhẹ để bắt đầu nhé!
              </p>
            </div>
          </div>
        )}

        {/* ==================== MODAL HỒ SƠ & DANH BẠ KHẨN CẤP ==================== */}
        {showProfileModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-3">
            <div className="nm-scope baloom-card baloom-surface w-full max-w-[405px] max-h-[88dvh] overflow-y-auto baloom-scroll p-5 border border-[#F0DCE8] space-y-4 animate-gentle-in">
              <div className="flex items-center justify-between">
                <h2 className="font-mali text-base font-bold text-[#352F36]">
                  {profileModalFocusContacts ? 'Danh bạ khẩn cấp người thân' : 'Hồ sơ & Danh bạ khẩn cấp'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="font-mali text-xs font-bold px-3 py-1 rounded-full bg-[#F4EDF2] text-[#6B606E]"
                >
                  Đóng
                </button>
              </div>

              {!profileModalFocusContacts && (
                <div className="space-y-2.5 pb-3 border-b border-[#F2E6ED] overflow-hidden">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block min-w-0 text-[11px] font-bold text-[#6A5F6E]">
                      Tên gọi của bé
                      <input
                        type="text"
                        value={profile.babyName}
                        onChange={(e) => handleUpdateProfile({ babyName: e.target.value })}
                        className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                      />
                    </label>
                    {!isPregnancy && (
                      <label className="block min-w-0 text-[11px] font-bold text-[#6A5F6E]">
                        Cân nặng (kg)
                        <input
                          type="number"
                          step="0.1"
                          min={1.5}
                          max={25}
                          value={profile.babyWeightKg ?? 5.5}
                          onChange={(e) =>
                            handleUpdateProfile({
                              babyWeightKg: Number.parseFloat(e.target.value) || 5.5,
                            })
                          }
                          className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                        />
                      </label>
                    )}
                  </div>

                  {isPregnancy ? (
                    <label className="block min-w-0 overflow-hidden text-[11px] font-bold text-[#6A5F6E]">
                      Ngày dự sinh
                      <input
                        type="date"
                        value={profile.dueDate || defaultDueDateIso(profile.pregnancyWeek)}
                        onChange={(e) => {
                          const nextIso = e.target.value;
                          if (!nextIso) return;
                          const parts = nextIso.split('-').map(Number);
                          const due = new Date(parts[0], parts[1] - 1, parts[2]);
                          const now = new Date();
                          const diffDays = Math.round(
                            (due.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) /
                              (1000 * 60 * 60 * 24)
                          );
                          const w = Math.min(42, Math.max(4, Math.floor((280 - diffDays) / 7)));
                          handleUpdateProfile({ dueDate: nextIso, pregnancyWeek: w });
                        }}
                        className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                      />
                    </label>
                  ) : (
                    <label className="block min-w-0 overflow-hidden text-[11px] font-bold text-[#6A5F6E]">
                      Ngày sinh của bé
                      <input
                        type="date"
                        value={profile.babyBirthDate}
                        max={localDateKey(new Date())}
                        onChange={(e) => handleUpdateProfile({ babyBirthDate: e.target.value })}
                        className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                      />
                    </label>
                  )}

                  <div className="space-y-1.5 pt-1">
                    <span className="block text-[11px] font-bold text-[#6A5F6E]">Tông màu giao diện</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: 'BOY', label: 'Bé Trai (Xanh)' },
                          { id: 'MIX', label: 'Hồng + Xanh' },
                          { id: 'GIRL', label: 'Bé Gái (Hồng)' },
                        ] as { id: GenderTheme; label: string }[]
                      ).map((g) => {
                        const active = profile.babyGender === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => handleUpdateProfile({ babyGender: g.id })}
                            className={`font-mali text-[11px] font-bold py-1.5 px-2 rounded-full border transition-all ${
                              active
                                ? 'bg-[#EB8DB5] text-white border-[#EB8DB5]'
                                : 'bg-white text-[#6A5F6E] border-[#EADCE5]'
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-bold text-[#6A5F6E]">Xem thử giai đoạn khác</span>
                    <button
                      type="button"
                      onClick={() => {
                        handleQuickSwitchDemo();
                        setShowProfileModal(false);
                      }}
                      className="font-mali text-[11.5px] font-bold px-3 py-1 rounded-full bg-[#FFF0F6] text-[#C95A8A] border border-[#F4C8DD]"
                    >
                      {isPregnancy ? 'Xem thử giao diện Sau sinh ⇄' : 'Xem thử giao diện Mang bầu ⇄'}
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div>
                  <p className="font-mali text-xs font-bold text-[#C62849]">
                    Số người thân gọi nhanh (hiện ngay dưới nút 115)
                  </p>
                  <p className="text-[11px] baloom-subtext text-[#7A6F7D] mt-0.5">
                    Chỉ lưu riêng trên máy của bạn, không gửi lên máy chủ.
                  </p>
                </div>

                {(profile.emergencyContacts ?? []).length > 0 && (
                  <div className="space-y-1.5">
                    {(profile.emergencyContacts ?? []).map((c) => {
                      const label = getContactLabel(c);
                      return (
                      <div
                        key={c.id}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#FFF7FA] border border-[#F3DCE7]"
                      >
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mali text-xs font-bold text-[#352F36] truncate">{label.title}</span>
                            {label.tag && (
                              <span className="flex-shrink-0 font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FCE4EE] text-[#B04A78]">
                                {label.tag}
                              </span>
                            )}
                          </p>
                          <p className="text-xs font-bold text-[#C95A8A]">{c.phone}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteContact(c.id)}
                          className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-[#C62849] border border-[#F2C6D2]"
                        >
                          Xóa
                        </button>
                      </div>
                      );
                    })}
                  </div>
                )}

                <form onSubmit={handleAddContact} className="space-y-2 pt-1">
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Tên liên hệ (vd: Anh Minh, Bà ngoại, BS Lan...)"
                    className="baloom-input w-full px-3 py-2 text-xs text-[#352F36]"
                  />
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={contactRelation}
                      onChange={(e) => setContactRelation(e.target.value)}
                      placeholder="Mối quan hệ / Vai trò (vd: Chồng, Bà nội, Bác sĩ nhi, BV Từ Dũ...)"
                      className="baloom-input w-full px-3 py-2 text-xs text-[#352F36]"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {RELATION_SUGGESTIONS.map((rel) => (
                        <button
                          key={rel}
                          type="button"
                          onClick={() => setContactRelation(rel)}
                          className={`font-mali text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                            contactRelation.trim() === rel
                              ? 'bg-[#EB8DB5] text-white border-[#EB8DB5]'
                              : 'bg-white text-[#6A5F6E] border-[#EADCE5]'
                          }`}
                        >
                          {rel}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="Số điện thoại..."
                    className="baloom-input w-full px-3 py-2 text-xs text-[#352F36]"
                    required
                  />
                  <button
                    type="submit"
                    className="font-mali w-full py-2 rounded-full text-xs font-bold text-white shadow-sm"
                    style={{ background: tokens.ctaGradient }}
                  >
                    + Lưu vào danh bạ khẩn cấp
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
