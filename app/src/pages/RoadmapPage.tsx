import React, { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { ActivityType, GenderTheme, Milestone } from '../types';
import { getThemeTokens } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import {
  getAgeActivityButtons,
  getBabyKey,
  getTodayActivitySummary,
} from '../data/activityTracker';

interface RoadmapPageProps {
  babyName: string;
  babyBirthDate: string;
  ageWeeks: number;
  gender: GenderTheme;
  activityVersion: number;
  onLogActivity: (type: ActivityType) => void;
  onUndoLastActivity: () => void;
  lastUndoLabel: string | null;
  onOpen3D: (poseId: string) => void;
  onOpenEmergency: (scenarioId?: string) => void;
}

function resolveMilestoneIndexForAge(ageWeeks: number, total: number): number {
  if (total <= 1) return 0;
  if (ageWeeks <= 14) return 0; // 0-3 tháng
  if (ageWeeks <= 26) return Math.min(1, total - 1); // 4-6 tháng
  if (ageWeeks <= 52) return Math.min(2, total - 1); // 7-12 tháng
  return Math.min(3, total - 1); // 1-3 tuổi
}

// Kiểm tra xem bé có đang nằm gần tuần phát triển nhạy cảm / hay bám mẹ không
function isFussyLeapWeek(ageWeeks: number): boolean {
  const leapWeeks = [5, 8, 12, 19, 26, 37, 46, 55];
  return leapWeeks.some((w) => Math.abs(ageWeeks - w) <= 1);
}

export const RoadmapPage: React.FC<RoadmapPageProps> = ({
  babyName,
  babyBirthDate,
  ageWeeks,
  gender,
  activityVersion,
  onLogActivity,
  onUndoLastActivity,
  lastUndoLabel,
  onOpen3D,
  onOpenEmergency,
}) => {
  const t = getThemeTokens(gender);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [previewIdx, setPreviewIdx] = useState<number | null>(null);
  const [poppedType, setPoppedType] = useState<ActivityType | null>(null);

  useEffect(() => {
    void api.getMilestones('POSTPARTUM', ageWeeks).then((list) => {
      setMilestones(list);
      setPreviewIdx(null);
    }).catch(() => {});
  }, [ageWeeks]);

  const currentIdx = resolveMilestoneIndexForAge(ageWeeks, milestones.length);
  const displayIdx = previewIdx !== null ? previewIdx : currentIdx;
  const current = milestones[displayIdx] ?? milestones[0];
  const isPreviewing = previewIdx !== null && previewIdx !== currentIdx;
  const inLeapWindow = isFussyLeapWeek(ageWeeks);

  const babyKey = getBabyKey(babyName, babyBirthDate);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _tick = activityVersion;
  const summary = getTodayActivitySummary(babyKey, ageWeeks);
  const activityButtons = getAgeActivityButtons(ageWeeks);

  const handleLog = (type: ActivityType) => {
    setPoppedType(type);
    onLogActivity(type);
    window.setTimeout(() => setPoppedType(null), 240);
  };

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
      {/* 1. THEO DÕI SINH HOẠT HÔM NAY (CÁ NHÂN HÓA THEO TUỔI — LIÊN THÔNG TAB 2 DỖ BÉ) */}
      <div className="tilted-card-wrap">
        <div className="tilted-backing tilted-backing-right" style={{ background: t.tiltedGradientB }} />
        <div className="baloom-card baloom-surface p-4 border border-[#F0E1EB] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-mali text-sm font-bold text-[#C95A8A]">Nhịp sinh hoạt hôm nay của {babyName}</h2>
              <p className="text-xs baloom-subtext text-[#5C5361] mt-0.5">{summary.headline}</p>
            </div>
            {lastUndoLabel && (
              <button
                type="button"
                onClick={onUndoLastActivity}
                className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFF0F6] text-[#C95A8A] border border-[#F4C8DC] flex-shrink-0 active:scale-95"
              >
                Hoàn tác ({lastUndoLabel})
              </button>
            )}
          </div>

          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${activityButtons.length}, minmax(0, 1fr))` }}
          >
            {activityButtons.map((btn) => {
              const popped = poppedType === btn.type;
              return (
                <button
                  key={btn.type}
                  type="button"
                  onClick={() => handleLog(btn.type)}
                  className="rounded-2xl py-2.5 px-2 text-center border transition-transform active:scale-95"
                  style={{
                    background: btn.bg,
                    color: btn.color,
                    borderColor: btn.border,
                    transform: popped ? 'scale(1.07)' : 'scale(1)',
                  }}
                >
                  <div className="font-mali text-xs font-bold">{btn.shortLabel}</div>
                  <div className="font-mali text-[11px] opacity-85 mt-0.5">{summary.counts[btn.type]} lần</div>
                </button>
              );
            })}
          </div>

          {summary.diaperGentleQuestion && (
            <div className="rounded-xl p-2.5 bg-[#FFF9EC] border border-[#F4DBA2] text-[11.5px] text-[#7A5613]">
              {summary.diaperGentleQuestion}
            </div>
          )}

          <div className="text-[11px] text-[#7F7584]">
            Mẹo: Giờ cữ bú gần nhất tự đẩy sang Tab <strong>Dỗ Bé</strong> để gợi ý xem bé có đang đói không.
          </div>
        </div>
      </div>

      {/* 2. MỐC PHÁT TRIỂN HIỆN TẠI (TỰ TÍNH THEO NGÀY SINH — CÓ NÚT NHỎ XEM TRƯỚC MỐC SẮP TỚI) */}
      {current && (
        <div key={current.id} className="space-y-3 panel-fade-in">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="font-mali text-xs font-bold text-[#468BB0]">
              {isPreviewing ? `Đang xem trước: ${current.label}` : `Đúng tuổi hiện tại: ${current.label}`}
            </span>
            <div className="flex items-center gap-1.5">
              {isPreviewing ? (
                <button
                  type="button"
                  onClick={() => setPreviewIdx(null)}
                  className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#FFEAF2] text-[#C95A8A]"
                >
                  Về đúng tuổi bé
                </button>
              ) : (
                milestones.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setPreviewIdx((currentIdx + 1) % milestones.length)}
                    className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EBF6FC] text-[#3E7FA3]"
                  >
                    Xem mốc sắp tới →
                  </button>
                )
              )}
              {!isPreviewing && milestones.length > 2 && currentIdx < 2 && (
                <button
                  type="button"
                  onClick={() => setPreviewIdx(2)}
                  className="font-mali text-[10.5px] font-bold px-2 py-1 rounded-full bg-white text-[#7C7180] border border-[#EAE0E8]"
                  title="Xem trước mốc ăn dặm 7–12 tháng"
                >
                  7–12m
                </button>
              )}
            </div>
          </div>

          <div className="tilted-card-wrap">
            <div className="tilted-backing tilted-backing-left" style={{ background: t.tiltedGradientA }} />
            <div className="baloom-card baloom-surface overflow-hidden border border-[#F0E2EC]">
              <div className="bg-gradient-to-b from-[#FFF7FA] to-[#EFF7FD] p-4 flex flex-col items-center text-center gap-2">
                <SmartIllustration
                  src={current.image}
                  fallbackSrc="/images/app/lesson-be-be.png"
                  alt={current.title}
                  motion="float"
                  className="w-40 h-28 object-contain rounded-2xl"
                />
                <span className="font-mali text-xs font-bold px-3 py-0.5 rounded-full bg-white text-[#C95A8A] border border-[#F4CFE0]">
                  {current.label}
                </span>
                <h3 className="font-mali text-base font-bold leading-snug">{current.title}</h3>
              </div>

              <div className="p-4 space-y-3">
                {/* Cảnh báo tự động nếu bé đang gần tuần nhạy cảm / hay bám mẹ (đã bỏ tên thương hiệu Wonder Weeks) */}
                <div
                  className="rounded-2xl p-3 border text-xs leading-snug"
                  style={{
                    background: inLeapWindow && !isPreviewing ? '#FFF2F7' : '#FFF8E6',
                    borderColor: inLeapWindow && !isPreviewing ? '#F4BDD5' : '#F5E0A8',
                    color: inLeapWindow && !isPreviewing ? '#9C3B67' : '#6B541B',
                  }}
                >
                  <strong className="font-mali">
                    {inLeapWindow && !isPreviewing
                      ? `Tuần ${ageWeeks} — Giai đoạn phát triển & hay bám mẹ:`
                      : 'Giai đoạn phát triển & bé hay bám mẹ:'}
                  </strong>{' '}
                  {current.wonderWeekNote.replace(/Dự báo Tuần khủng hoảng \(Wonder Weeks\):?\s*/gi, '')}
                </div>

                {/* Minh họa trực quan Cắt đồ ăn chống hóc (mốc 7–12 tháng & 1–3 tuổi) */}
                {current.chokingHazards.length > 0 && (
                  <div className="rounded-2xl p-3 bg-[#FFF2F5] border border-[#F6C8D6] space-y-2">
                    <div className="font-mali text-xs font-bold text-[#C63D62]">
                      Cắt đúng kích cỡ để bé không hóc:
                    </div>
                    <SmartIllustration
                      src="/images/app/baloom/step-food-cut-guide.png"
                      fallbackSrc="/images/app/lesson-so-cuu-sac-sua.png"
                      alt="Minh họa cắt nho và xúc xích chống hóc"
                      className="w-full h-36 object-contain rounded-xl bg-[#FCFAF2] border border-[#F4DCE4]"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {current.chokingHazards.map((hz) => (
                        <span
                          key={hz}
                          className="text-[11px] px-2.5 py-0.5 rounded-full bg-white text-[#8E3A52] border border-[#F4C8D6]"
                        >
                          {hz}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Lối tắt kỹ năng tay đúng nhóm */}
                <div className="rounded-2xl p-3 bg-[#F3EEF6] border border-[#E2D0EA] flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-mali font-bold text-[#7F5276]">Kỹ năng tay nên ôn giai đoạn này</div>
                    <div className="text-[#5C4959] mt-0.5">{current.recommendedVrScenario}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      displayIdx >= 2
                        ? onOpenEmergency('hoc-di-vat')
                        : onOpen3D('burp_spitup')
                    }
                    className="font-mali font-bold px-3 py-1.5 rounded-full text-white flex-shrink-0 active:scale-95"
                    style={{ background: '#74B4D8' }}
                  >
                    {displayIdx >= 2 ? 'Xem Cấp cứu →' : 'Tập 3D →'}
                  </button>
                </div>

                {/* Chi tiết thay đổi & chuẩn bị giấu gọn */}
                <details className="text-xs pt-1 border-t border-[#F1E6EE]">
                  <summary className="font-mali font-bold text-[#4B8BB0] cursor-pointer">
                    Xem chi tiết: Bé sắp thay đổi gì &amp; Cách chỉnh lịch
                  </summary>
                  <div className="grid grid-cols-1 gap-2 mt-2">
                    <div className="rounded-2xl p-2.5 bg-[#F6FAFD] border border-[#D8ECF7]">
                      <div className="font-mali font-bold text-[#3E7EA2] mb-1">Bé sắp thay đổi</div>
                      <ul className="list-disc pl-4 space-y-1 text-[#4B6373]">
                        {current.upcomingChanges.map((u) => (
                          <li key={u}>{u}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-2xl p-2.5 bg-[#FFF5F9] border border-[#F6D5E3]">
                      <div className="font-mali font-bold text-[#C25584] mb-1">Cách chuẩn bị</div>
                      <ul className="list-disc pl-4 space-y-1 text-[#664A58]">
                        {current.routineAdjustments.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
