import React, { useEffect, useMemo, useState } from 'react';
import type { ActivityType, LocalProfile, NavTab } from '../types';
import {
  getThemeTokens,
  IconChatBaloom,
  IconCube3DBaloom,
  IconHeartPlusBaloom,
  IconStudyBookBaloom,
} from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { TimelineCard } from '../components/TimelineCard';
import {
  getBabyKey,
  getTodayActivitySummary,
  localDateKey,
  undoLastActivity,
} from '../data/activityTracker';
import type { TimelineCategory } from '../data/timelineEngine';
import { getDrillCardsForStage } from '../data/smartLookupEngine';

interface HomePageProps {
  profile: LocalProfile;
  ageWeeks: number;
  activityVersion: number;
  onLogActivity: (type: ActivityType) => void;
  onUpdateProfile: (patch: Partial<LocalProfile>) => void;
  onOpenProfileModal: () => void;
  onQuickSwitchDemo: () => void;
  onNavigate: (
    tab: NavTab,
    options?: { poseId?: string; studySubTab?: '3d' | 'drills' | 'age_guide'; scenarioId?: string }
  ) => void;
}

const QUICK_LOGS: { type: ActivityType; label: string; noun: string }[] = [
  { type: 'feed', label: '+ Ghi vừa bú', noun: 'cữ bú' },
  { type: 'sleep', label: '+ Ghi giấc ngủ', noun: 'giấc ngủ' },
  { type: 'diaper', label: '+ Ghi thay tã', noun: 'thay tã' },
];

function formatAgeBadge(ageWeeks: number): string {
  if (ageWeeks < 14) return `${ageWeeks} tuần tuổi`;
  const months = Math.floor(ageWeeks / 4.33);
  if (months < 24) return `${months} tháng tuổi`;
  return `${Math.floor(months / 12)} tuổi`;
}

export const HomePage: React.FC<HomePageProps> = ({
  profile,
  ageWeeks,
  activityVersion,
  onLogActivity,
  onUpdateProfile,
  onOpenProfileModal,
  onQuickSwitchDemo,
  onNavigate,
}) => {
  const t = getThemeTokens(profile.babyGender);
  const [quickNotice, setQuickNotice] = useState<{
    cat: TimelineCategory;
    noun: string;
    time: string;
    detail: string;
    undone?: boolean;
  } | null>(null);
  const [quickLeaving, setQuickLeaving] = useState(false);

  useEffect(() => {
    if (!quickNotice) return;
    setQuickLeaving(false);
    const fadeTimer = window.setTimeout(() => setQuickLeaving(true), 4200);
    const removeTimer = window.setTimeout(() => {
      setQuickNotice(null);
      setQuickLeaving(false);
    }, 4650);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [quickNotice]);

  const babyKey = useMemo(
    () => getBabyKey(profile.babyName, profile.babyBirthDate),
    [profile.babyName, profile.babyBirthDate]
  );

  const summary = useMemo(
    () => getTodayActivitySummary(babyKey, ageWeeks),
    [babyKey, ageWeeks, activityVersion]
  );

  const todayLocal = localDateKey(new Date());
  const vitaminDTakenToday = profile.vitaminDTakenDate === todayLocal;

  const ppDrills = useMemo(() => getDrillCardsForStage('POSTPARTUM'), []);
  const doneDrills = ppDrills.filter((d) => (profile.completedDrillIds ?? []).includes(d.id)).length;

  const handleQuickLog = (type: ActivityType, noun: string) => {
    onLogActivity(type);
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const cat: TimelineCategory = type === 'sleep' ? 'sleep' : type === 'diaper' ? 'diaper' : 'feed';
    const nextCount = (summary.counts[type] || 0) + 1;
    const detail =
      type === 'feed'
        ? `Cữ #${nextCount} hôm nay — Đã dời dự kiến cữ bú kế tiếp sang ~2–3 giờ nữa`
        : type === 'sleep'
          ? `Giấc #${nextCount} hôm nay — Đã tính lại khung giờ giấc ngủ ngắn tiếp theo`
          : `Lần thay #${nextCount} hôm nay — Đã dời mốc kiểm tra tã tiếp theo sang ~2–3 giờ nữa`;
    setQuickNotice({ cat, noun, time, detail });
  };

  const handleUndoQuickLog = () => {
    const undoneEntry = undoLastActivity(babyKey);
    if (!undoneEntry) {
      setQuickLeaving(true);
      window.setTimeout(() => {
        setQuickNotice(null);
        setQuickLeaving(false);
      }, 380);
      return;
    }
    const cat: TimelineCategory =
      undoneEntry.type === 'sleep' ? 'sleep' : undoneEntry.type === 'diaper' ? 'diaper' : 'feed';
    const noun =
      undoneEntry.type === 'sleep' ? 'giấc ngủ' : undoneEntry.type === 'diaper' ? 'lần thay tã' : 'cữ bú';
    setQuickLeaving(false);
    setQuickNotice({
      cat,
      noun,
      time: '',
      detail: 'Đã khôi phục lại mốc giờ dự kiến trước đó',
      undone: true,
    });
  };

  const handleToggleVitaminD = () => {
    onUpdateProfile({
      vitaminDTakenDate: vitaminDTakenToday ? null : todayLocal,
    });
  };

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
      {/* Thanh Hồ sơ + Đổi hành trình Demo + Tông màu */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="font-mali text-xs font-bold px-3 py-1.5 rounded-full shadow-xs transition-transform active:scale-95"
            style={{ background: t.blobSoft, color: t.primaryText, border: `1.5px solid ${t.blobMain}` }}
          >
            Hồ sơ của bé
          </button>

          <button
            type="button"
            onClick={onQuickSwitchDemo}
            className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full bg-white baloom-surface text-[#C95A8A] border border-[#F3C8DC] shadow-xs active:scale-95"
          >
            Xem thử giao diện Mang bầu ⇄
          </button>
        </div>
      </div>

      {/* 1. THẺ HERO CHĂM BÉ + NÚT DỖ NHANH SHHH + NÚT SOS KHẨN CẤP 1 CHẠM */}
      <div className="tilted-card-wrap">
        <div className="tilted-backing tilted-backing-left" style={{ background: t.tiltedGradientA }} />
        <div className="baloom-card baloom-surface p-4 border border-[#F2DCE8] space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0 space-y-1">
              <span className="inline-block font-mali text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                {formatAgeBadge(ageWeeks)}
                {profile.babyWeightKg ? ` · ${profile.babyWeightKg} kg` : ''}
              </span>
              <h2 className="font-mali text-sm font-bold leading-snug text-[#352F36]">
                Ghi nhanh hoạt động vừa xong của bé
              </h2>
            </div>
            <SmartIllustration
              src="/images/app/baloom/baloom-hero-family.png"
              fallbackSrc="/images/app/hero-home.png"
              alt="Gia đình chăm bé"
              motion="float"
              className="w-20 h-20 object-contain flex-shrink-0"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {QUICK_LOGS.map((q) => (
              <button
                key={q.type}
                type="button"
                onClick={() => handleQuickLog(q.type, q.noun)}
                className="font-mali py-2.5 px-1.5 rounded-full text-[11.5px] font-bold text-white shadow-sm active:scale-95 transition-transform"
                style={{ background: t.ctaGradient }}
              >
                {q.label}
              </button>
            ))}
          </div>

          {quickNotice && (
            <div className={`notice-toast-wrap ${quickLeaving ? 'is-leaving' : 'panel-fade-in'}`}>
              <div className="notice-toast-inner">
                <div
                  className={`rounded-2xl px-3 py-2 border flex items-start justify-between gap-2 transition-colors duration-300 ${
                    quickNotice.undone
                      ? 'bg-[#FFF4F8] border-[#F2C5D8]'
                      : 'bg-[#EAF8F1] border-[#BFE6D3]'
                  }`}
                >
                  <p
                    className={`text-[11.5px] font-semibold leading-snug ${
                      quickNotice.undone ? 'text-[#B8395E]' : 'text-[#247A59]'
                    }`}
                  >
                    {quickNotice.undone
                      ? `↺ Đã hoàn tác ${quickNotice.noun} vừa ghi — ${quickNotice.detail}`
                      : `✓ Đã ghi ${quickNotice.noun} lúc ${quickNotice.time} (${quickNotice.detail})`}
                  </p>
                  {!quickNotice.undone && (
                    <button
                      type="button"
                      onClick={handleUndoQuickLog}
                      className="font-mali text-[11px] font-bold text-[#C62849] bg-white px-2.5 py-0.5 rounded-full border border-[#F2C5D1] flex-shrink-0 active:scale-95 transition-transform"
                    >
                      Hoàn tác
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 2. TIMELINE LỊCH TRÌNH HÔM NAY & NHỊP SINH HOẠT MỤC TIÊU THEO TUỔI BÉ */}
      <TimelineCard
        stage="POSTPARTUM"
        babyKey={babyKey}
        ageWeeks={ageWeeks}
        pregnancyWeek={40}
        gender={profile.babyGender}
        lastFeedMinutesAgo={summary.lastFeedMinutesAgo}
        lastSleepMinutesAgo={summary.lastSleepMinutesAgo}
        lastDiaperMinutesAgo={summary.lastDiaperMinutesAgo}
        activityCounts={{
          feed: summary.counts.feed || 0,
          sleep: summary.counts.sleep || 0,
          diaper: summary.counts.diaper || 0,
        }}
        recentlyLoggedCat={quickNotice?.cat ?? null}
        onUndoLastActivity={handleUndoQuickLog}
        vitaminDTime={profile.vitaminDTime || '08:00'}
        vitaminDTakenToday={vitaminDTakenToday}
        onMarkFeedLogged={() => onLogActivity('feed')}
        onToggleVitaminD={handleToggleVitaminD}
        onJumpToStudy3D={() => onNavigate('study', { studySubTab: '3d' })}
      />

      {/* 3. LỐI TẮT GỌN ĐẸP TỚI CÁC KHU CHỨC NĂNG RIÊNG */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigate('crying')}
          className="baloom-card baloom-surface p-3.5 border border-[#F2DCE8] text-left space-y-1 active:scale-95 transition-transform"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#FFF0F6] text-[#C95A8A] flex items-center justify-center">
            <IconHeartPlusBaloom className="w-5 h-5" />
          </div>
          <div className="font-mali text-xs font-bold text-[#352F36] pt-0.5">Bé đang khóc?</div>
          <p className="text-[11px] text-[#736877] leading-snug">
            4 âm ru + 6 thẻ hình kiểm tra nhanh
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('qa_check')}
          className="baloom-card baloom-surface p-3.5 border border-[#DCEBF6] text-left space-y-1 active:scale-95 transition-transform"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#EBF6FC] text-[#357CA3] flex items-center justify-center">
            <IconChatBaloom className="w-5 h-5" />
          </div>
          <div className="font-mali text-xs font-bold text-[#352F36] pt-0.5">Hỏi AI &amp; Màu phân</div>
          <p className="text-[11px] text-[#736877] leading-snug">
            Tra triệu chứng bằng AI Gemini &amp; 6 màu phân
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('study', { studySubTab: '3d' })}
          className="baloom-card baloom-surface p-3.5 border border-[#DCEBF6] text-left space-y-1 active:scale-95 transition-transform"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#EBF6FC] text-[#357CA3] flex items-center justify-center">
            <IconCube3DBaloom className="w-5 h-5" />
          </div>
          <div className="font-mali text-xs font-bold text-[#352F36] pt-0.5">8 Bài 3D &amp; Kính VR</div>
          <p className="text-[11px] text-[#736877] leading-snug">
            Tay 2 khúc: bế, đạp xe, Tummy Time, xoa bụng
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('study', { studySubTab: 'drills' })}
          className="baloom-card baloom-surface p-3.5 border border-[#EFE2EC] text-left space-y-1 active:scale-95 transition-transform"
        >
          <div className="w-9 h-9 rounded-2xl bg-[#F6EFF8] text-[#7E5587] flex items-center justify-center">
            <IconStudyBookBaloom className="w-5 h-5" />
          </div>
          <div className="font-mali text-xs font-bold text-[#352F36] pt-0.5">
            Học sơ cứu ({doneDrills}/{ppDrills.length})
          </div>
          <p className="text-[11px] text-[#736877] leading-snug">
            Luyện phản xạ lúc bình tĩnh &amp; kiến thức tuổi
          </p>
        </button>
      </div>
    </div>
  );
};
