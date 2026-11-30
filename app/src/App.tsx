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
import { HomePage } from './pages/HomePage';
import { CryingPage } from './pages/CryingPage';
import { SosQuickPage } from './pages/SosQuickPage';
import { QaSymptomPage } from './pages/QaSymptomPage';
import { StudyHubPage } from './pages/StudyHubPage';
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

function loadLocalProfile(): LocalProfile {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalProfile>;
      const week = typeof parsed.pregnancyWeek === 'number' ? parsed.pregnancyWeek : 34;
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
        completedPrenatal3dIds: Array.isArray(parsed.completedPrenatal3dIds) ? parsed.completedPrenatal3dIds : [],
        checkedShopItemIds: Array.isArray(parsed.checkedShopItemIds) ? parsed.checkedShopItemIds : [],
        completedDrillIds: Array.isArray(parsed.completedDrillIds) ? parsed.completedDrillIds : [],
        checkedCheckupIds: Array.isArray(parsed.checkedCheckupIds) ? parsed.checkedCheckupIds : [],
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
    emergencyContacts: [],
  };
}

function computeAgeWeeks(birthDateIso: string): number {
  const parts = (birthDateIso || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return 6;
  const birth = new Date(parts[0], parts[1] - 1, parts[2]);
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diffDays = Math.max(0, Math.floor((todayMidnight.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24)));
  return Math.max(1, Math.floor(diffDays / 7));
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
  const [vrSession, setVrSession] = useState<VrSessionDetail | null>(null);

  // 2 bộ 5-slot đối xứng (4 Tab + Nút SOS ở giữa)
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activePregnancyTab, setActivePregnancyTab] = useState<PregnancyTab>('p_home');
  const [fallbackDir, setFallbackDir] = useState<'forward' | 'backward' | null>(null);

  // Deep-link states kèm nonce
  const [studyJump, setStudyJump] = useState<{
    subTab?: '3d' | 'drills' | 'age_guide';
    poseId?: string;
    nonce: number;
  }>({ nonce: 0 });
  const [sosJump, setSosJump] = useState<{
    scenarioId?: string;
    open3d?: boolean;
    highlightZone?: string | null;
    nonce: number;
  }>({ nonce: 0 });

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

  const handleUpdateProfile = (patch: Partial<LocalProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (user) {
        const {
          emergencyContacts: _ec,
          onboarded: _ob,
          completedPrenatal3dIds: _c3d,
          checkedShopItemIds: _csi,
          completedDrillIds: _cdi,
          checkedCheckupIds: _cci,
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

  const handleNavigatePostpartum = (
    tab: NavTab,
    options?: {
      poseId?: string;
      studySubTab?: '3d' | 'drills' | 'age_guide';
      scenarioId?: string;
      openEmergency3d?: boolean;
      highlightZone?: string | null;
    }
  ) => {
    const applyJumps = () => {
      if (options?.poseId || options?.studySubTab) {
        setStudyJump({
          subTab: options.studySubTab ?? '3d',
          poseId: options.poseId,
          nonce: Date.now(),
        });
      }
      if (options?.scenarioId || options?.openEmergency3d) {
        setSosJump({
          scenarioId: options.scenarioId,
          open3d: options.openEmergency3d,
          highlightZone: options.highlightZone ?? null,
          nonce: Date.now(),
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
    options?: { studySubTab?: '3d' | 'drills'; redFlagId?: string }
  ) => {
    const applyJumps = () => {
      if (options?.studySubTab) {
        setStudyJump({ subTab: options.studySubTab, nonce: Date.now() });
      }
      if (options?.redFlagId) {
        setSosJump({ scenarioId: options.redFlagId, nonce: Date.now() });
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

  const handleTogglePrenatal3dDone = (moduleId: string) => {
    const current = profile.completedPrenatal3dIds ?? [];
    const next = current.includes(moduleId)
      ? current.filter((id) => id !== moduleId)
      : [...current, moduleId];
    handleUpdateProfile({ completedPrenatal3dIds: next });
  };

  const handleMarkDrillCompleted = (drillId: string) => {
    const current = profile.completedDrillIds ?? [];
    if (!current.includes(drillId)) {
      handleUpdateProfile({ completedDrillIds: [...current, drillId] });
    }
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

  const pregnancyHeaderMeta: Record<PregnancyTab, { title: string; subtitle: string }> = {
    p_home: {
      title: `Đón ${profile.babyName}`,
      subtitle: '',
    },
    p_food: {
      title: 'Tra Cứu Ăn Uống',
      subtitle: '',
    },
    p_sos: {
      title: 'SOS Khẩn Cấp Mẹ Bầu',
      subtitle: 'Gọi 115, cờ đỏ thai kỳ, đếm gò',
    },
    p_study: {
      title: 'Học & Luyện Tiền Sản',
      subtitle: 'Mô hình 3D, tình huống & kính VR',
    },
    p_shop: {
      title: 'Sắm Đồ Đón Bé',
      subtitle: '',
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
    sos: {
      title: 'SOS Cấp Cứu Nhanh',
      subtitle: 'Gọi 115, hướng dẫn từng bước',
    },
    qa_check: {
      title: 'Hỏi Đáp & Màu Phân',
      subtitle: 'Tra cứu triệu chứng & 6 màu phân',
    },
    study: {
      title: 'Góc Học & Luyện 3D',
      subtitle: '8 bài 3D, luyện sơ cứu & kính VR',
    },
  };

  const currentHeader = isPregnancy
    ? pregnancyHeaderMeta[activePregnancyTab]
    : postpartumHeaderMeta[activeTab];

  const pregnancyNavItems: { id: PregnancyTab; label: string; icon: React.ReactNode; isCenterSos?: boolean }[] = [
    { id: 'p_home', label: 'Hôm nay', icon: <IconHomeBaloom className="w-5 h-5" /> },
    { id: 'p_food', label: 'Ăn uống', icon: <IconBowlBaloom className="w-5 h-5" /> },
    { id: 'p_sos', label: 'SOS', icon: <IconSosSirenBaloom className="w-6 h-6" />, isCenterSos: true },
    { id: 'p_study', label: 'Học & 3D', icon: <IconStudyBookBaloom className="w-5 h-5" /> },
    { id: 'p_shop', label: 'Sắm đồ', icon: <IconBagBaloom className="w-5 h-5" /> },
  ];

  const postpartumNavItems: { id: NavTab; label: string; icon: React.ReactNode; isCenterSos?: boolean }[] = [
    { id: 'home', label: 'Hôm nay', icon: <IconHomeBaloom className="w-5 h-5" /> },
    { id: 'crying', label: 'Dỗ Bé', icon: <IconHeartPlusBaloom className="w-5 h-5" /> },
    { id: 'sos', label: 'SOS', icon: <IconSosSirenBaloom className="w-6 h-6" />, isCenterSos: true },
    { id: 'qa_check', label: 'Hỏi AI', icon: <IconChatBaloom className="w-5 h-5" /> },
    { id: 'study', label: 'Học & 3D', icon: <IconStudyBookBaloom className="w-5 h-5" /> },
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
                      Đếm ngược dự sinh · Hỏi AI đồ ăn · Lớp 3D &amp; luyện cờ đỏ · Sắm đồ có lọc nhóm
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
                      Timeline nhắc việc · Dỗ bé ít chữ · Hỏi AI triệu chứng · 8 bài 3D tay 2 khúc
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
                  stage="PREGNANCY"
                  pregnancyWeek={profile.pregnancyWeek}
                  ageWeeks={ageWeeks}
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  isActive={activePregnancyTab === 'p_sos'}
                  initialScenarioId={sosJump.scenarioId}
                  jumpNonce={sosJump.nonce}
                  vrSession={vrSession}
                  emergencyContacts={profile.emergencyContacts ?? []}
                  onQuickAddContact={addContact}
                  onOpenContactsModal={() => {
                    setProfileModalFocusContacts(true);
                    setShowProfileModal(true);
                  }}
                  onJumpToStudyDrills={() =>
                    handleNavigatePregnancy('p_study', { studySubTab: 'drills' })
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
                  journey="PREGNANCY"
                  ageWeeks={ageWeeks}
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  isActive={activePregnancyTab === 'p_study'}
                  initialSubTab={studyJump.subTab === 'drills' ? 'drills' : '3d'}
                  initialPoseId={studyJump.poseId}
                  studyNonce={studyJump.nonce}
                  user={user}
                  onUserChange={setUser}
                  vrSession={vrSession}
                  onVrSessionChange={handleVrSessionChange}
                  completedPrenatalIds={profile.completedPrenatal3dIds ?? []}
                  onTogglePrenatalDone={handleTogglePrenatal3dDone}
                  completedDrillIds={profile.completedDrillIds ?? []}
                  onMarkDrillCompleted={handleMarkDrillCompleted}
                  onScrollToTop={() => scrollMainToTop(true)}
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
                  checkedIds={profile.checkedShopItemIds ?? []}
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
                  activityVersion={activityVersion}
                  onLogActivity={handleLogActivity}
                  onUpdateProfile={handleUpdateProfile}
                  onOpenProfileModal={() => {
                    setProfileModalFocusContacts(false);
                    setShowProfileModal(true);
                  }}
                  onQuickSwitchDemo={handleQuickSwitchDemo}
                  onNavigate={handleNavigatePostpartum}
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
                  activityVersion={activityVersion}
                  onOpen3D={(poseId) =>
                    handleNavigatePostpartum('study', { studySubTab: '3d', poseId })
                  }
                  onOpenSos={(scenarioId) =>
                    handleNavigatePostpartum('sos', { scenarioId })
                  }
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
                  stage="POSTPARTUM"
                  pregnancyWeek={profile.pregnancyWeek}
                  ageWeeks={ageWeeks}
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  isActive={activeTab === 'sos'}
                  initialScenarioId={sosJump.scenarioId}
                  initialOpen3d={Boolean(sosJump.open3d)}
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
                    handleNavigatePostpartum('study', { studySubTab: 'drills' })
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
                  onOpen3D={(poseId) =>
                    handleNavigatePostpartum('study', { studySubTab: '3d', poseId })
                  }
                  onOpenSos={(scenarioId) =>
                    handleNavigatePostpartum('sos', { scenarioId })
                  }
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
                  journey="POSTPARTUM"
                  ageWeeks={ageWeeks}
                  gender={profile.babyGender}
                  nightMode={nightMode}
                  isActive={activeTab === 'study'}
                  initialSubTab={studyJump.subTab ?? '3d'}
                  initialPoseId={studyJump.poseId}
                  studyNonce={studyJump.nonce}
                  user={user}
                  onUserChange={setUser}
                  vrSession={vrSession}
                  onVrSessionChange={handleVrSessionChange}
                  completedPrenatalIds={profile.completedPrenatal3dIds ?? []}
                  onTogglePrenatalDone={handleTogglePrenatal3dDone}
                  completedDrillIds={profile.completedDrillIds ?? []}
                  onMarkDrillCompleted={handleMarkDrillCompleted}
                  onJumpToSos3D={(scenarioId, highlightZone) =>
                    handleNavigatePostpartum('sos', {
                      scenarioId,
                      openEmergency3d: true,
                      highlightZone,
                    })
                  }
                  onScrollToTop={() => scrollMainToTop(true)}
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
              className="baloom-card baloom-surface w-full max-w-[390px] p-5 border border-[#F2DAE7] space-y-3.5 animate-celebrate-pop"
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
            <div className="baloom-card p-6 max-w-[340px] w-full text-center border-2 border-[#F2C3D8] animate-celebrate-pop">
              <div className="flex justify-center">
                <TeddyBearNurseryArt gender={profile.babyGender} className="w-36 h-28 animate-sparkle" />
              </div>
              <p className="font-mali text-xl font-bold text-[#C95A8A] mt-2">
                Chào mừng {birthCelebrationName}!
              </p>
              <p className="text-xs text-[#6B606E] mt-1 leading-relaxed">
                Timeline lịch trình và bộ 8 bài 3D chăm bé đã sẵn sàng. Chạm nhẹ để bắt đầu nhé!
              </p>
            </div>
          </div>
        )}

        {/* ==================== MODAL HỒ SƠ & DANH BẠ KHẨN CẤP ==================== */}
        {showProfileModal && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-3">
            <div className="baloom-card baloom-surface w-full max-w-[405px] max-h-[88dvh] overflow-y-auto baloom-scroll p-5 border border-[#F0DCE8] space-y-4 animate-gentle-in">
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
