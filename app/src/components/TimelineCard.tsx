import React, { useEffect, useMemo, useState } from 'react';
import type { BabyStage, GenderTheme } from '../types';
import { getThemeTokens } from './BaloomIcons';
import {
  addCustomTimelineTask,
  downloadIcsReminder,
  getRoutineGuideForAge,
  getTodayTimelineTasks,
  removeCustomTimelineTask,
  toggleTimelineTaskDone,
  type TimelineCategory,
  type TimelineTaskItem,
} from '../data/timelineEngine';

interface TimelineCardProps {
  stage: BabyStage;
  babyKey: string;
  ageWeeks: number;
  pregnancyWeek: number;
  gender: GenderTheme;
  lastFeedMinutesAgo: number | null;
  lastSleepMinutesAgo?: number | null;
  lastDiaperMinutesAgo?: number | null;
  activityCounts?: { feed: number; sleep: number; diaper: number };
  recentlyLoggedCat?: TimelineCategory | null;
  onUndoLastActivity?: () => void;
  vitaminDTime: string;
  vitaminDTakenToday: boolean;
  onMarkFeedLogged?: () => void;
  onToggleVitaminD?: () => void;
  onJumpToStudy3D?: () => void;
  onJumpToKickCounter?: () => void;
}

const COLLAPSED_COUNT = 3;

const POSTPARTUM_CAT_OPTIONS: { id: TimelineCategory; label: string }[] = [
  { id: 'feed', label: 'Cho bú / ăn' },
  { id: 'sleep', label: 'Giấc ngủ' },
  { id: 'diaper', label: 'Thay tã' },
  { id: 'medicine', label: 'Uống thuốc / Vitamin' },
  { id: 'custom', label: 'Việc khác' },
];

const PREGNANCY_CAT_OPTIONS: { id: TimelineCategory; label: string }[] = [
  { id: 'medicine', label: 'Sắt / Canxi theo đơn' },
  { id: 'prenatal_kick', label: 'Đếm thai máy' },
  { id: 'checkup', label: 'Lịch khám thai' },
  { id: 'prenatal_water', label: 'Uống nước / nghỉ' },
  { id: 'custom', label: 'Việc khác' },
];

export const TimelineCard: React.FC<TimelineCardProps> = ({
  stage,
  babyKey,
  ageWeeks,
  pregnancyWeek,
  gender,
  lastFeedMinutesAgo,
  lastSleepMinutesAgo,
  lastDiaperMinutesAgo,
  activityCounts,
  recentlyLoggedCat,
  onUndoLastActivity,
  vitaminDTime,
  vitaminDTakenToday,
  onMarkFeedLogged,
  onToggleVitaminD,
  onJumpToStudy3D,
  onJumpToKickCounter,
}) => {
  const t = getThemeTokens(gender);
  const [tickRev, setTickRev] = useState(0);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showRoutineGuide, setShowRoutineGuide] = useState(false);
  const [showCompleted, setShowCompleted] = useState(false);
  const [showAllItems, setShowAllItems] = useState(false);
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);
  const [reminderLeaving, setReminderLeaving] = useState(false);
  const [completingIds, setCompletingIds] = useState<string[]>([]);
  const [undoingIds, setUndoingIds] = useState<string[]>([]);
  const [restoredId, setRestoredId] = useState<string | null>(null);

  useEffect(() => {
    if (!reminderNotice) return;
    setReminderLeaving(false);
    const fadeTimer = window.setTimeout(() => setReminderLeaving(true), 3200);
    const removeTimer = window.setTimeout(() => {
      setReminderNotice(null);
      setReminderLeaving(false);
    }, 3650);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [reminderNotice]);

  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('20:30');
  const [newCat, setNewCat] = useState<TimelineCategory>(stage === 'PREGNANCY' ? 'medicine' : 'feed');
  const [newNote, setNewNote] = useState('');

  const timeline = useMemo(
    () =>
      getTodayTimelineTasks({
        stage,
        babyKey,
        ageWeeks,
        pregnancyWeek,
        lastFeedMinutesAgo,
        lastSleepMinutesAgo,
        lastDiaperMinutesAgo,
        activityCounts,
        vitaminDTime,
        vitaminDTakenToday,
      }),
    [
      stage,
      babyKey,
      ageWeeks,
      pregnancyWeek,
      lastFeedMinutesAgo,
      lastSleepMinutesAgo,
      lastDiaperMinutesAgo,
      activityCounts,
      vitaminDTime,
      vitaminDTakenToday,
      tickRev,
    ]
  );

  const routineGuide = useMemo(
    () => (stage === 'POSTPARTUM' ? getRoutineGuideForAge(ageWeeks) : null),
    [stage, ageWeeks]
  );

  // Khi người dùng vừa bấm "+ Ghi vừa bú / ngủ / thay tã", đưa luôn mục vừa được cập nhật giờ lên vị trí thấy ngay!
  const visibleItems = useMemo(() => {
    if (showAllItems) return timeline.upcoming;
    const base = timeline.upcoming.slice(0, COLLAPSED_COUNT);
    if (recentlyLoggedCat) {
      const target = timeline.upcoming.find((it) => it.category === recentlyLoggedCat);
      if (target && !base.some((it) => it.id === target.id)) {
        return [base[0], target, ...base.slice(1, COLLAPSED_COUNT - 1)].filter(Boolean);
      }
    }
    return base;
  }, [showAllItems, timeline.upcoming, recentlyLoggedCat]);

  const handleToggleItem = (item: TimelineTaskItem, isCurrentlyDone = false) => {
    if (!isCurrentlyDone) {
      if (completingIds.includes(item.id)) return;
      setCompletingIds((prev) => [...prev, item.id]);
      window.setTimeout(() => {
        const nowDone = toggleTimelineTaskDone(babyKey, item.id);
        if (nowDone && item.category === 'feed' && onMarkFeedLogged) {
          onMarkFeedLogged();
        }
        if (item.id === 'auto-vitamin-d' && onToggleVitaminD) {
          onToggleVitaminD();
        }
        setCompletingIds((prev) => prev.filter((id) => id !== item.id));
        setTickRev((v) => v + 1);
      }, 520);
    } else {
      if (undoingIds.includes(item.id)) return;
      setUndoingIds((prev) => [...prev, item.id]);
      window.setTimeout(() => {
        toggleTimelineTaskDone(babyKey, item.id);
        if (item.id === 'auto-vitamin-d' && onToggleVitaminD) {
          onToggleVitaminD();
        }
        setUndoingIds((prev) => prev.filter((id) => id !== item.id));
        setRestoredId(item.id);
        setTickRev((v) => v + 1);
        window.setTimeout(() => {
          setRestoredId((cur) => (cur === item.id ? null : cur));
        }, 1200);
      }, 500);
    }
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addCustomTimelineTask(babyKey, stage, {
      title: newTitle.trim(),
      plannedTimeHm: newTime || '09:00',
      category: newCat,
      doctorNote: newNote.trim() || undefined,
    });
    setReminderNotice(newTime || '09:00');
    setNewTitle('');
    setNewNote('');
    setShowAddForm(false);
    setTickRev((v) => v + 1);
  };

  const catOptions = stage === 'PREGNANCY' ? PREGNANCY_CAT_OPTIONS : POSTPARTUM_CAT_OPTIONS;

  return (
    <div className="baloom-card baloom-surface p-4 border border-[#ECDFEA] space-y-3">
      {/* Header + Nút đặt lịch nhắc */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-mali text-sm font-bold" style={{ color: t.labelColor }}>
            {stage === 'PREGNANCY' ? 'Lịch nhắc hôm nay của mẹ' : 'Timeline & Nhắc việc hôm nay'}
          </h3>
          <p className="text-[11px] baloom-subtext text-[#7A6F7D]">
            {stage === 'PREGNANCY'
              ? 'Nhắc uống bổ sung, đếm thai máy & hẹn giờ chuông thật'
              : ageWeeks < 16
                ? 'Gợi ý khoảng giờ mềm từ cữ vừa xong (không ép lịch cứng)'
                : 'Nhịp sinh hoạt theo tuổi bé & nhắc việc mẹ đặt'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="font-mali text-xs font-bold px-3 py-1.5 rounded-full text-white shadow-xs active:scale-95 flex-shrink-0"
          style={{ background: t.ctaGradient }}
        >
          {showAddForm ? 'Đóng' : '+ Đặt giờ nhắc'}
        </button>
      </div>

      {/* BANNER XÁC NHẬN ĐẶT NHẮC (MỜ DẦN VÀ THU GỌN ÊM ÁI KHÔNG GIẬT LAYOUT) */}
      {reminderNotice && (
        <div className={`notice-toast-wrap ${reminderLeaving ? 'is-leaving' : 'panel-fade-in'}`}>
          <div className="notice-toast-inner">
            <div className="rounded-2xl px-3 py-2 bg-[#EAF8F1] border border-[#BFE6D3]">
              <p className="text-[11.5px] font-semibold text-[#247A59] leading-snug">
                ✓ Đã đặt nhắc việc lúc {reminderNotice} — Bấm nút Chuông ở dòng nhắc để cài báo thức vào điện thoại
              </p>
            </div>
          </div>
        </div>
      )}

      {/* FORM ĐẶT GIỜ NHẮC MỚI */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustom}
          className="rounded-2xl p-3 bg-[#FCFAF2] border border-[#EADCE5] space-y-2.5 panel-fade-in"
        >
          <div className="flex flex-wrap gap-1.5">
            {catOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setNewCat(opt.id)}
                className={`font-mali text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                  newCat === opt.id
                    ? 'bg-[#EB8DB5] text-white border-[#EB8DB5]'
                    : 'bg-white text-[#6A5F6E] border-[#E8DAE3]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="space-y-2 overflow-hidden">
            <label className="block min-w-0 overflow-hidden text-[11px] font-bold text-[#625766]">
              Giờ nhắc
              <input
                type="time"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="baloom-input w-full mt-1 px-3 py-1.5 text-xs text-[#352F36]"
                required
              />
            </label>
            <label className="block min-w-0 overflow-hidden text-[11px] font-bold text-[#625766]">
              Việc cần nhớ
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={stage === 'PREGNANCY' ? 'Vd: Uống viên canxi sau ăn sáng' : 'Vd: Cho bé bú / thay tã / men vi sinh'}
                className="baloom-input w-full mt-1 px-3 py-1.5 text-xs text-[#352F36]"
                required
              />
            </label>
          </div>
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Ghi chú thêm (vd: cách viên sắt 2 tiếng, theo đơn bác sĩ...)"
            className="baloom-input w-full px-3 py-1.5 text-xs text-[#352F36]"
          />
          <button
            type="submit"
            className="font-mali w-full py-2 rounded-full text-xs font-bold text-white shadow-xs"
            style={{ background: '#4B96BD' }}
          >
            Lưu vào Timeline hôm nay
          </button>
        </form>
      )}

      {/* THANH TÓM TẮT SỐ LƯỢT ĐÃ GHI HÔM NAY (NẾU CÓ) */}
      {stage === 'POSTPARTUM' &&
        activityCounts &&
        (activityCounts.feed > 0 || activityCounts.sleep > 0 || activityCounts.diaper > 0) && (
          <div className="rounded-2xl px-3 py-2 bg-[#F4FAFE] border border-[#D4E8F5] flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold text-[#357CA3]">
              <span>Hôm nay đã ghi:</span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-[#CBE2F2]">
                Bú: {activityCounts.feed} cữ
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-[#CBE2F2]">
                Ngủ: {activityCounts.sleep} giấc
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-[#CBE2F2]">
                Tã: {activityCounts.diaper} lần
              </span>
            </div>
            {onUndoLastActivity && (
              <button
                type="button"
                onClick={onUndoLastActivity}
                className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#C62849] border border-[#F2C5D1]"
              >
                Hoàn tác
              </button>
            )}
          </div>
        )}

      {/* DANH SÁCH VIỆC SẮP TỚI (TICK 1 CHẠM + HẸN CHUÔNG ĐIỆN THOẠI .ICS) */}
      <div>
        {timeline.upcoming.length === 0 && (
          <div className="rounded-2xl p-3 bg-[#F2FBF7] border border-[#CBECE0] mb-2">
            <p className="font-mali text-xs font-bold text-[#2B7A5C]">{timeline.nextSpotlight.title}</p>
            <p className="text-[11px] text-[#4E6F61] mt-0.5 leading-snug">{timeline.nextSpotlight.detail}</p>
          </div>
        )}
        {visibleItems.map((item, idx) => {
          // Ngay khi thẻ trên đang thu gọn (isCompleting), thẻ kế tiếp chuyển mượt từ màu vàng (#FCFAF2) sang hồng (#FFF4F9)
          const firstActiveIdx = visibleItems.findIndex((it) => !completingIds.includes(it.id));
          const isNext = idx === (firstActiveIdx >= 0 ? firstActiveIdx : 0);
          const isJustUpdated = Boolean(recentlyLoggedCat && item.category === recentlyLoggedCat);
          const isCompleting = completingIds.includes(item.id);
          const isRestored = restoredId === item.id;
          const hasTopBadges = isCompleting || isNext || isRestored || isJustUpdated;
          return (
          <div
            key={item.id}
            className={`timeline-row-wrap mb-2 ${
              isCompleting ? 'is-completing' : isRestored ? 'is-restored' : ''
            }`}
          >
            <div className="notice-toast-inner">
              <div
                className={`timeline-card-box rounded-2xl p-2.5 flex items-start justify-between gap-2 ${
                  isCompleting
                    ? 'bg-[#EAF8F1] border-[#45A582] shadow-xs'
                    : isRestored
                      ? 'bg-[#FFF0F6] border-[#EB8DB5] shadow-xs'
                      : isJustUpdated
                        ? 'bg-[#EDF9F4] border-[#7ED0AD] shadow-xs'
                        : isNext
                          ? 'bg-[#FFF4F9] border-[#F2CCE0] shadow-xs'
                          : 'bg-[#FCFAF2] border-[#EFE3EC]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleItem(item, false)}
                  className="flex items-start gap-2.5 text-left flex-1 min-w-0 group"
                >
                  <span
                    className={`w-6 h-6 mt-0.5 rounded-full border-2 flex items-center justify-center text-xs font-bold flex-shrink-0 transition-all duration-200 ${
                      isCompleting
                        ? 'border-[#2E9B73] bg-[#2E9B73] text-white check-circle-pop'
                        : 'border-[#EB8DB5] bg-white text-transparent group-hover:text-[#EB8DB5]'
                    }`}
                  >
                    ✓
                  </span>
                  <div className="min-w-0">
                    <div className={`timeline-badge-slot ${hasTopBadges ? 'is-open' : ''}`}>
                      <div className="notice-toast-inner flex items-center gap-1.5 flex-wrap">
                        {isCompleting ? (
                          <span className="inline-block font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2E9B73] text-white">
                            ✓ ĐÃ HOÀN THÀNH
                          </span>
                        ) : (
                          <>
                            {isNext && (
                              <span className="inline-block font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EB8DB5] text-white transition-opacity duration-300">
                                VIỆC TIẾP THEO
                              </span>
                            )}
                            {isRestored && (
                              <span className="inline-block font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#357CA3] text-white transition-opacity duration-300">
                                ↺ VỪA HOÀN TÁC
                              </span>
                            )}
                            {isJustUpdated && (
                              <span className="inline-block font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#247A59] text-white transition-opacity duration-300">
                                ✓ VỪA CẬP NHẬT GIỜ
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mali text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3]">
                        {item.timeLabel}
                      </span>
                      <span
                        className={`font-mali text-xs font-bold transition-all duration-200 ${
                          isCompleting ? 'text-[#247A59] line-through' : 'text-[#352F36]'
                        }`}
                      >
                        {item.title}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6D6370] leading-snug mt-0.5">{item.subtitle}</p>
                  </div>
                </button>

                <div className="flex items-center gap-1 flex-shrink-0">
                  {item.category === 'prenatal_3d' && onJumpToStudy3D && (
                    <button
                      type="button"
                      onClick={onJumpToStudy3D}
                      className="font-mali text-[10px] font-bold px-2 py-1 rounded-full bg-white text-[#3E7FA3] border border-[#C6E1F2]"
                    >
                      Mở 3D
                    </button>
                  )}
                  {item.category === 'prenatal_kick' && onJumpToKickCounter && (
                    <button
                      type="button"
                      onClick={onJumpToKickCounter}
                      className="font-mali text-[10px] font-bold px-2 py-1 rounded-full bg-white text-[#C95A8A] border border-[#F2C6DC]"
                    >
                      Đếm đạp
                    </button>
                  )}
                  {item.plannedTimeHm && (
                    <button
                      type="button"
                      onClick={() =>
                        downloadIcsReminder({
                          title: item.title,
                          plannedTimeHm: item.plannedTimeHm!,
                          detail: item.subtitle,
                        })
                      }
                      title="Tải lịch báo chuông điện thoại (.ics)"
                      className="font-mali text-[10px] font-bold px-2 py-1 rounded-full bg-white text-[#3E7FA3] border border-[#CCE2F2]"
                    >
                      Chuông
                    </button>
                  )}
                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        removeCustomTimelineTask(babyKey, item.id);
                        setTickRev((v) => v + 1);
                      }}
                      className="font-mali text-[10px] font-bold px-2 py-1 rounded-full bg-white text-[#C62849] border border-[#F2C5D1]"
                    >
                      Xóa
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          );
        })}
        {timeline.upcoming.length > COLLAPSED_COUNT && (
          <button
            type="button"
            onClick={() => setShowAllItems((v) => !v)}
            className="font-mali text-xs font-bold text-[#468BB0] w-full py-1.5 rounded-full bg-[#F4FAFE] border border-[#D4E8F5]"
          >
            {showAllItems
              ? 'Thu gọn lịch ▴'
              : `Xem toàn bộ lịch hôm nay (${timeline.upcoming.length} việc) ▾`}
          </button>
        )}
      </div>

      {/* MỤC ĐÃ XONG HÔM NAY (GẬP GỌN CHO ĐỠ RỐI) */}
      {timeline.completed.length > 0 && (
        <div className="pt-1 border-t border-[#F2E6EE]">
          <button
            type="button"
            onClick={() => setShowCompleted((v) => !v)}
            className="font-mali text-xs font-bold text-[#2F8A68] flex items-center justify-between w-full"
          >
            <span>✓ Đã làm hôm nay ({timeline.completed.length} việc)</span>
            <span>{showCompleted ? 'Thu gọn ↑' : 'Xem lại ↓'}</span>
          </button>
          {showCompleted && (
            <div className="mt-2 panel-fade-in">
              {timeline.completed.map((item) => {
                const isUndoing = undoingIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`timeline-row-wrap mb-1.5 ${isUndoing ? 'is-undoing' : ''}`}
                  >
                    <div className="notice-toast-inner">
                      <button
                        type="button"
                        onClick={() => handleToggleItem(item, true)}
                        className={`timeline-card-box w-full text-left rounded-xl px-3 py-2 flex items-center justify-between gap-2 ${
                          isUndoing
                            ? 'bg-[#FFF0F6] border-[#EB8DB5]'
                            : 'bg-[#F2FBF7] border-[#CBECE0]'
                        }`}
                      >
                        <span
                          className={`font-mali text-xs font-bold transition-colors duration-300 ${
                            isUndoing ? 'text-[#C95A8A]' : 'text-[#2B7A5C] line-through'
                          }`}
                        >
                          {isUndoing ? `↺ Đang khôi phục: ${item.title}` : item.title}
                        </span>
                        <span className="text-[10.5px] font-semibold text-[#4E8F76] flex-shrink-0">
                          {isUndoing ? 'Đưa lên lịch...' : 'Bấm để hoàn tác'}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* GỢI Ý NHỊP SINH HOẠT MỤC TIÊU THEO TUỔI BÉ (CHỈ CHO HÀNH TRÌNH ĐÃ SINH) */}
      {routineGuide && (
        <div className="pt-1 border-t border-[#F2E6EE]">
          <button
            type="button"
            onClick={() => setShowRoutineGuide((v) => !v)}
            className="font-mali text-xs font-bold text-[#468BB0] text-left flex items-center justify-between gap-2 w-full"
          >
            <span className="text-left leading-snug">
              Nhịp sinh hoạt mục tiêu ({routineGuide.ageBandLabel})
            </span>
            <span className="whitespace-nowrap flex-shrink-0">
              {showRoutineGuide ? 'Thu gọn ↑' : 'Xem mẫu ↓'}
            </span>
          </button>

          {showRoutineGuide && (
            <div className="mt-2.5 rounded-2xl p-3 bg-[#F6FAFD] border border-[#D4E8F5] space-y-2 text-xs panel-fade-in">
              <p className="text-[#455A6B] leading-snug font-semibold">{routineGuide.summary}</p>
              <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                <div className="bg-white rounded-xl p-2 border border-[#E2EFF7]">
                  <strong className="font-mali text-[#C95A8A]">Nhịp bú / ăn:</strong> {routineGuide.feedIntervalNote}
                </div>
                <div className="bg-white rounded-xl p-2 border border-[#E2EFF7]">
                  <strong className="font-mali text-[#3E7FA3]">Thời gian thức mỗi cữ:</strong> {routineGuide.awakeWindowNote}
                </div>
                <div className="bg-white rounded-xl p-2 border border-[#E2EFF7]">
                  <strong className="font-mali text-[#7E5587]">Tổng giấc ngủ:</strong> {routineGuide.sleepTargetNote}
                </div>
              </div>
              <div className="space-y-1 pt-1">
                {routineGuide.sampleBlocks.map((blk) => (
                  <div key={blk.period} className="text-[11px] flex items-start gap-2">
                    <span className="font-mali font-bold text-[#357CA3] min-w-[68px]">{blk.period}:</span>
                    <span className="text-[#514754]">
                      <strong>{blk.activity}</strong> — {blk.tip}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
