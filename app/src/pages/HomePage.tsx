import React, { useEffect, useMemo, useState } from 'react';
import type { ActivityType, GenderTheme, LocalProfile, NavTab } from '../types';
import {
  getThemeTokens,
  IconChatBaloom,
  IconCube3DBaloom,
  IconHeartPlusBaloom,
  IconSosSirenBaloom,
  IconSoundWaveBaloom,
  IconStudyBookBaloom,
} from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { TimelineCard } from '../components/TimelineCard';
import { soundEngine } from '../utils/sound';
import {
  getBabyKey,
  getTodayActivitySummary,
  localDateKey,
} from '../data/activityTracker';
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
  const [shhhPlaying, setShhhPlaying] = useState(() => soundEngine.getState().activeTrack === 'shhh');

  useEffect(() => {
    return soundEngine.subscribe(() => {
      setShhhPlaying(soundEngine.getState().activeTrack === 'shhh');
    });
  }, []);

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
            Hồ sơ {profile.babyName} · {formatAgeBadge(ageWeeks)}
          </button>

          <button
            type="button"
            onClick={onQuickSwitchDemo}
            className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full bg-white baloom-surface text-[#C95A8A] border border-[#F3C8DC] shadow-xs active:scale-95"
          >
            Chế độ Mang bầu (Demo) ⇄
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { key: 'BOY' as GenderTheme, label: 'Bé Trai', activeBg: '#A8D1E7', color: '#4589AF', border: '#A8D1E7' },
              { key: 'MIX' as GenderTheme, label: 'Hồng + Xanh', activeBg: 'linear-gradient(90deg,#EB8DB5,#90C6E3)', color: '#9D5E86', border: '#D4A3C4' },
              { key: 'GIRL' as GenderTheme, label: 'Bé Gái', activeBg: '#EB8DB5', color: '#C95A8A', border: '#EB8DB5' },
            ] as const
          ).map((item) => {
            const active = profile.babyGender === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onUpdateProfile({ babyGender: item.key })}
                className="font-mali py-1.5 rounded-full text-xs font-bold transition-all active:scale-95"
                style={{
                  background: active ? item.activeBg : '#FFFFFF',
                  color: active ? '#FFFFFF' : item.color,
                  border: `1.5px solid ${item.border}`,
                }}
              >
                {item.label}
              </button>
            );
          })}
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
              <h2 className="font-mali text-lg font-bold leading-snug text-[#352F36]">
                Đồng hành cùng {profile.babyName}
              </h2>
              <p className="text-xs baloom-subtext text-[#675D6B] leading-snug">
                Lịch nhắc tự động theo nhịp tuổi của con — không lo nhớ nhớ quên quên.
              </p>
            </div>
            <SmartIllustration
              src="/images/app/baloom/baloom-hero-family.png"
              fallbackSrc="/images/app/hero-home.png"
              alt="Gia đình chăm bé"
              motion="float"
              className="w-24 h-22 object-contain flex-shrink-0"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => soundEngine.toggleTrack('shhh')}
              className="font-mali py-2.5 px-3 rounded-full text-xs font-bold text-white shadow-sm inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              style={{ background: shhhPlaying ? '#4A94BD' : t.ctaGradient }}
            >
              <IconSoundWaveBaloom className="w-4 h-4" />
              <span>{shhhPlaying ? 'Đang phát Shhh...' : 'Bật tiếng Shhh dỗ bé'}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('sos')}
              className="font-mali py-2.5 px-3 rounded-full text-xs font-bold bg-[#FFF0F3] text-[#C62849] border-2 border-[#EC7590] inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
            >
              <IconSosSirenBaloom className="w-4 h-4" />
              <span>SOS Cấp cứu 115</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. TIMELINE LỊCH TRÌNH HÔM NAY & NHỊP SINH HOẠT MỤC TIÊU THEO TUỔI BÉ (THAY HOÀN TOÀN +1/+1) */}
      <TimelineCard
        stage="POSTPARTUM"
        babyKey={babyKey}
        ageWeeks={ageWeeks}
        pregnancyWeek={40}
        gender={profile.babyGender}
        lastFeedMinutesAgo={summary.lastFeedMinutesAgo}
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
