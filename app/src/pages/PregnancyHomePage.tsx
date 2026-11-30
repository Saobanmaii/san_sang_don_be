import React, { useMemo, useState } from 'react';
import type { LocalProfile, PregnancyTab } from '../types';
import { getThemeTokens } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { TimelineCard } from '../components/TimelineCard';
import { getBabyKey, localDateKey } from '../data/activityTracker';
import {
  getBabyWeekBrief,
  partitionPrenatalCheckups,
  SHOP_ESSENTIALS,
} from '../data/pregnancyData';
import { getDrillCardsForStage } from '../data/smartLookupEngine';
import { PRENATAL_3D_MODULES } from '../data/sequences3d';

interface PregnancyHomePageProps {
  profile: LocalProfile;
  onUpdateProfile: (patch: Partial<LocalProfile>) => void;
  onOpenBirthModal: () => void;
  onOpenProfileModal: () => void;
  onQuickSwitchDemo: () => void;
  onNavigatePregnancy: (
    tab: PregnancyTab,
    options?: { studySubTab?: '3d' | 'drills'; redFlagId?: string }
  ) => void;
}

function stripEnglishParen(text: string): string {
  return text.replace(/\s*\(Monitor\)/gi, '');
}

function estimateDueDateFromWeek(pregnancyWeek: number): string {
  const daysLeft = Math.max(0, (40 - pregnancyWeek) * 7);
  const d = new Date();
  d.setDate(d.getDate() + daysLeft);
  return localDateKey(d);
}

function computeDueCountdown(dueDateIso: string): { daysLeft: number; computedWeek: number; formattedDate: string } {
  const parts = (dueDateIso || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { daysLeft: 42, computedWeek: 34, formattedDate: '' };
  }
  const due = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  const computedWeek = Math.min(42, Math.max(4, Math.floor((280 - diffDays) / 7)));
  const formattedDate = `${String(parts[2]).padStart(2, '0')}/${String(parts[1]).padStart(2, '0')}/${parts[0]}`;
  return { daysLeft: diffDays, computedWeek, formattedDate };
}

export const PregnancyHomePage: React.FC<PregnancyHomePageProps> = ({
  profile,
  onUpdateProfile,
  onOpenBirthModal,
  onOpenProfileModal,
  onQuickSwitchDemo,
  onNavigatePregnancy,
}) => {
  const t = getThemeTokens(profile.babyGender);
  const [showPastCheckups, setShowPastCheckups] = useState(false);
  const [editingDueDate, setEditingDueDate] = useState(false);

  const effectiveDueDate = profile.dueDate || estimateDueDateFromWeek(profile.pregnancyWeek || 34);
  const countdown = useMemo(() => computeDueCountdown(effectiveDueDate), [effectiveDueDate]);
  const week = profile.dueDate ? countdown.computedWeek : Math.min(42, Math.max(4, profile.pregnancyWeek || 34));
  const daysLeft = profile.dueDate ? countdown.daysLeft : Math.max(0, (40 - week) * 7);
  const progressPct = Math.min(100, Math.round((week / 40) * 100));

  const checkupGroups = useMemo(() => partitionPrenatalCheckups(week), [week]);
  const checkedCheckupIds = profile.checkedCheckupIds ?? [];

  const done3dCount = (profile.completedPrenatal3dIds ?? []).length;
  const total3dCount = PRENATAL_3D_MODULES.length;
  const pregDrills = useMemo(() => getDrillCardsForStage('PREGNANCY'), []);
  const doneDrillsCount = pregDrills.filter((d) => (profile.completedDrillIds ?? []).includes(d.id)).length;
  const doneShopCount = (profile.checkedShopItemIds ?? []).length;
  const totalShopCount = SHOP_ESSENTIALS.length;
  const nearDue = week >= 37;

  const babyKey = useMemo(() => getBabyKey(profile.babyName, effectiveDueDate), [profile.babyName, effectiveDueDate]);

  const handleToggleCheckupDone = (id: string) => {
    const next = checkedCheckupIds.includes(id)
      ? checkedCheckupIds.filter((x) => x !== id)
      : [...checkedCheckupIds, id];
    onUpdateProfile({ checkedCheckupIds: next });
  };

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
      {/* Thanh Hồ sơ & Đổi hành trình Demo + Đổi tông màu */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenProfileModal}
            className="font-mali text-xs font-bold px-3 py-1.5 rounded-full shadow-xs transition-transform active:scale-95"
            style={{ background: t.blobSoft, color: t.primaryText, border: `1.5px solid ${t.blobMain}` }}
          >
            Hồ sơ mẹ bầu
          </button>

          <button
            type="button"
            onClick={onQuickSwitchDemo}
            className="font-mali text-[11px] font-bold px-3 py-1.5 rounded-full bg-white baloom-surface text-[#4B8BB0] border border-[#CDE4F4] shadow-xs active:scale-95"
          >
            Xem thử giao diện Sau sinh ⇄
          </button>
        </div>
      </div>

      {/* 1. THẺ HERO ĐẾM NGƯỢC NGÀY DỰ SINH NỔI BẬT NHẤT MÀN HÌNH (ĐÃ BỎ CÂN NẶNG ƯỚC TÍNH) */}
      <div className="tilted-card-wrap">
        <div className="tilted-backing tilted-backing-right" style={{ background: t.tiltedGradientB }} />
        <div className="baloom-card baloom-surface p-4 border-2 border-[#F1CADE] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-mali text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FFEAF2] text-[#C95A8A]">
                  Tuần {week} / 40 · Tam cá nguyệt {week <= 13 ? '1' : week <= 27 ? '2' : '3'}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingDueDate((v) => !v)}
                  className="font-mali text-[10.5px] font-bold text-[#3E7FA3] underline"
                >
                  {editingDueDate ? 'Đóng lịch' : `Dự sinh ${countdown.formattedDate} ✎`}
                </button>
              </div>

              {/* CON SỐ ĐẾM NGƯỢC TO RÕ TRUNG TÂM */}
              <div className="pt-1">
                <div className="font-mali text-3xl sm:text-[34px] font-bold leading-none text-[#C95A8A]">
                  {daysLeft > 0 ? `Còn ${daysLeft} ngày` : daysLeft === 0 ? 'Đúng ngày dự sinh!' : `Quá dự sinh ${Math.abs(daysLeft)} ngày`}
                </div>
                <p className="font-mali text-xs font-bold text-[#423945] mt-1">
                  Đếm ngược ngày đón {profile.babyName} chào đời
                </p>
              </div>

              <p className="text-xs baloom-subtext text-[#675D6B] leading-relaxed pt-0.5">
                {getBabyWeekBrief(week)}
              </p>
            </div>

            <SmartIllustration
              src="/images/app/baloom/baloom-pregnant-mom.png"
              fallbackSrc="/images/app/hero-home.png"
              alt="Mẹ bầu đón bé"
              motion="float"
              className="w-24 h-24 object-contain flex-shrink-0"
            />
          </div>

          {editingDueDate && (
            <div className="rounded-2xl p-3 bg-[#FCFAF2] border border-[#EADCE5] space-y-1.5 panel-fade-in">
              <label className="block text-xs font-bold text-[#5C5160]">
                Chọn ngày dự sinh trên phiếu siêu âm (tự tính tuần thai):
                <input
                  type="date"
                  value={effectiveDueDate}
                  onChange={(e) => {
                    const nextIso = e.target.value;
                    if (!nextIso) return;
                    const c = computeDueCountdown(nextIso);
                    onUpdateProfile({ dueDate: nextIso, pregnancyWeek: c.computedWeek });
                  }}
                  className="baloom-input w-full mt-1 px-3 py-2 text-xs text-[#352F36]"
                />
              </label>
            </div>
          )}

          {/* Thanh tiến độ 40 tuần thai */}
          <div className="space-y-1">
            <div className="h-2.5 rounded-full bg-[#F3E9F0] overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-500 ease-out"
                style={{ width: `${progressPct}%`, background: t.ctaGradient }}
              />
            </div>
            <div className="flex justify-between text-[10.5px] font-mali text-[#887D8B]">
              <span>Tuần 1</span>
              <span>Tuần 40</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenBirthModal}
              className={`font-mali py-2.5 px-3 rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95 ${
                nearDue ? 'text-white' : 'text-[#C95A8A]'
              }`}
              style={{
                background: nearDue ? t.ctaGradient : '#FFF2F7',
                border: nearDue ? 'none' : '1.5px solid #F4C4D8',
              }}
            >
              Bé đã chào đời rồi! →
            </button>
            <button
              type="button"
              onClick={() => onNavigatePregnancy('p_sos')}
              className="font-mali py-2.5 px-3 rounded-full text-xs font-bold bg-[#EBF6FC] text-[#357CA3] border border-[#C6E1F2] inline-flex items-center justify-center gap-1.5 active:scale-95"
            >
              <span>Đếm thai máy &amp; Cơn gò</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. LỊCH NHẮC HÔM NAY CỦA MẸ BẦU (THUỐC BỔ SUNG, ĐẾM ĐẠP, ĐẶT GIỜ CHUÔNG .ICS) */}
      <TimelineCard
        stage="PREGNANCY"
        babyKey={babyKey}
        ageWeeks={0}
        pregnancyWeek={week}
        gender={profile.babyGender}
        lastFeedMinutesAgo={null}
        vitaminDTime={profile.vitaminDTime}
        vitaminDTakenToday={false}
        onJumpToStudy3D={() => onNavigatePregnancy('p_study', { studySubTab: '3d' })}
        onJumpToKickCounter={() => onNavigatePregnancy('p_sos', { redFlagId: 'preg_reduced_kick' })}
      />

      {/* 3. LỊCH KHÁM THAI PHÂN 3 NHÓM RÕ RÀNG (KHÔNG BAO GIỜ HIỆN NHẦM MỐC 30–32 ĐÃ QUA!) */}
      <div className="baloom-card baloom-surface p-4 border border-[#E4EFF6] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-mali text-sm font-bold text-[#3E7FA3]">
            Lịch khám &amp; xét nghiệm theo tuần {week}
          </h3>
          {checkupGroups.past.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPastCheckups((v) => !v)}
              className="font-mali text-[11px] font-bold text-[#6C7F8E] underline"
            >
              {showPastCheckups ? 'Ẩn mốc đã qua' : `Mốc đã qua (${checkupGroups.past.length})`}
            </button>
          )}
        </div>

        {/* Mốc ĐANG TRONG KHUNG tuần hiện tại */}
        {checkupGroups.inWindow.map((c) => {
          const done = checkedCheckupIds.includes(c.id);
          return (
            <div
              key={c.id}
              className={`timeline-card-box rounded-2xl p-3 space-y-1 ${
                done
                  ? 'bg-[#EDF9F4] border-[#7ED0AD] shadow-2xs'
                  : 'bg-[#FFF5FA] border-[#F3C4DC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full transition-colors duration-300 ${
                    done ? 'bg-[#2E9B73] text-white' : 'bg-[#EB8DB5] text-white'
                  }`}
                >
                  {done ? `✓ Đã hoàn thành · ${c.weekLabel}` : `Đang trong khung · ${c.weekLabel}`}
                </span>
                <button
                  type="button"
                  aria-pressed={done}
                  onClick={() => handleToggleCheckupDone(c.id)}
                  className={`font-mali text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5 transition-all duration-200 active:scale-95 ${
                    done
                      ? 'bg-[#2E9B73] text-white border border-[#2E9B73] shadow-2xs check-circle-pop'
                      : 'bg-white text-[#C95A8A] border border-[#F2C3D9]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-bold ${
                      done ? 'bg-white text-[#2E9B73]' : 'border border-[#EB8DB5] text-transparent'
                    }`}
                  >
                    ✓
                  </span>
                  <span>{done ? 'Đã khám xong' : 'Đánh dấu xong'}</span>
                </button>
              </div>
              <div
                className={`font-mali text-xs font-bold pt-0.5 transition-colors duration-300 ${
                  done ? 'text-[#1E6B50]' : 'text-[#352F36]'
                }`}
              >
                {stripEnglishParen(c.title)}
              </div>
              <p
                className={`text-[11.5px] leading-snug transition-colors duration-300 ${
                  done ? 'text-[#3B7A62]' : 'text-[#5D5361]'
                }`}
              >
                {stripEnglishParen(c.detail)}
              </p>
            </div>
          );
        })}

        {/* Mốc SẮP TỚI kế tiếp */}
        {checkupGroups.upcoming.slice(0, 2).map((c) => {
          const done = checkedCheckupIds.includes(c.id);
          return (
            <div key={c.id} className="rounded-2xl p-3 bg-[#F4FAFE] border border-[#CBE4F4] space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                  Sắp tới (còn {c.minWeek - week} tuần) · {c.weekLabel}
                </span>
                {done && <span className="font-mali text-[11px] font-bold text-[#247A59]">✓ Đã hẹn</span>}
              </div>
              <div className="font-mali text-xs font-bold text-[#352F36]">{stripEnglishParen(c.title)}</div>
              <p className="text-[11.5px] text-[#5D5361] leading-snug">{stripEnglishParen(c.detail)}</p>
            </div>
          );
        })}

        {/* Các mốc ĐÃ QUA (mặc định gập gọn, ghi rõ "Đã qua" để không bao giờ gây nhầm!) */}
        {showPastCheckups && checkupGroups.past.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[#EAE0E8] panel-fade-in">
            {checkupGroups.past.map((c) => (
              <div
                key={c.id}
                className="rounded-xl px-3 py-2 bg-[#F8F6F8] border border-[#E7DFE6] flex items-center justify-between gap-2 opacity-75"
              >
                <div className="min-w-0">
                  <span className="font-mali text-[10px] font-bold text-[#857A88]">
                    Đã qua ({c.weekLabel}):
                  </span>{' '}
                  <span className="text-xs font-semibold text-[#5E5462]">{stripEnglishParen(c.title)}</span>
                </div>
                <span className="font-mali text-[10.5px] font-bold text-[#2F8A68] flex-shrink-0">Đã qua</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. TIẾN ĐỘ SẴN SÀNG ĐÓN BÉ (3D + LUYỆN TÌNH HUỐNG + SẮM ĐỒ) */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onNavigatePregnancy('p_study', { studySubTab: '3d' })}
          className="baloom-card baloom-surface p-3 border border-[#EFE2EC] text-left space-y-1 active:scale-95 transition-transform"
        >
          <div className="font-mali text-[11px] font-bold text-[#3E7FA3]">Lớp 3D</div>
          <div className="font-mali text-base font-bold text-[#352F36]">
            {done3dCount}/{total3dCount}
          </div>
          <div className="text-[10px] text-[#7D7180]">Tay 2 khúc &amp; VR</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigatePregnancy('p_study', { studySubTab: 'drills' })}
          className="baloom-card baloom-surface p-3 border border-[#EFE2EC] text-left space-y-1 active:scale-95 transition-transform"
        >
          <div className="font-mali text-[11px] font-bold text-[#C95A8A]">Luyện cờ đỏ</div>
          <div className="font-mali text-base font-bold text-[#352F36]">
            {doneDrillsCount}/{pregDrills.length}
          </div>
          <div className="text-[10px] text-[#7D7180]">Học trước có Quiz</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigatePregnancy('p_shop')}
          className="baloom-card baloom-surface p-3 border border-[#EFE2EC] text-left space-y-1 active:scale-95 transition-transform"
        >
          <div className="font-mali text-[11px] font-bold text-[#7E5587]">Sắm đồ</div>
          <div className="font-mali text-base font-bold text-[#352F36]">
            {doneShopCount}/{totalShopCount}
          </div>
          <div className="text-[10px] text-[#7D7180]">Theo ngân sách</div>
        </button>
      </div>
    </div>
  );
};
