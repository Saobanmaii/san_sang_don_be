import React, { useEffect, useMemo, useState } from 'react';
import type { GenderTheme, SoothingTrackId } from '../types';
import { getThemeTokens, IconSoundWaveBaloom } from '../components/BaloomIcons';
import { SmartIllustration } from '../components/SmartIllustration';
import { soundEngine } from '../utils/sound';
import {
  CRYING_CAUSES,
  getCryingRedFlags,
  getHeadToToeChecks,
} from '../data/cryingTriageData';
import { formatMinutesAgo, getBabyKey, getTodayActivitySummary } from '../data/activityTracker';
import { idleChip, NIGHT, NIGHT_TONES, pickNight, type ToneName, toneFor } from '../utils/nightTone';

interface CryingPageProps {
  babyName: string;
  babyBirthDate: string;
  ageWeeks: number;
  gender: GenderTheme;
  nightMode?: boolean;
  activityVersion: number;
  onOpen3D: (poseId: string) => void;
  onOpenSos: (scenarioId?: string) => void;
  onOpenContactsModal: () => void;
}

const SOUND_TRACKS: { id: SoothingTrackId; label: string; tag: string; color: string; bg: string; nightTone: ToneName }[] = [
  { id: 'shhh', label: 'Tiếng Shhh', tag: 'Cắt khóc nhanh', color: '#C95A8A', bg: '#FFF0F6', nightTone: 'pink' },
  { id: 'rain', label: 'Mưa rơi nhẹ', tag: 'Giữ ngủ sâu', color: '#3E7FA3', bg: '#EDF7FC', nightTone: 'blue' },
  { id: 'heartbeat', label: 'Nhịp tim mẹ', tag: 'Bé 0–2 tháng', color: '#8E5A83', bg: '#F7EFF6', nightTone: 'pink' },
  { id: 'fan', label: 'Quạt êm dịu', tag: 'Át tiếng ồn', color: '#45808E', bg: '#ECF8F8', nightTone: 'green' },
];

const CAUSE_IMAGES: Record<string, string> = {
  hungry: '/images/app/baloom/baloom-hero-family.png',
  diaper: '/images/app/baloom/item-diaper-nb.png',
  temp: '/images/app/baloom/item-thermometer.png',
  burp: '/images/app/baloom/baby-tummy-bicycle.png',
  sleepy: '/images/app/baloom/baloom-sleeping-baby.png',
  cuddle: '/images/app/baloom/baloom-baby-check.png',
};

const CAUSE_SHORT_HINTS: Record<string, string> = {
  hungry: 'Chép miệng, quay đầu tìm ti hoặc cách cữ trước > 2,5h',
  diaper: 'Tã nặng ướt, hăm đỏ hoặc dây tã bó chặt bụng',
  temp: 'Sờ gáy thấy nóng rực hoặc ẩm mồ hôi lạnh',
  burp: 'Cong lưng, co chân lên bụng sau bú (đầy hơi)',
  sleepy: 'Ngáp, dụi mắt, thức quá lâu hoặc phòng quá ồn',
  cuddle: 'Cần hơi ấm da kề da & nhịp tim quen thuộc',
};

export const CryingPage: React.FC<CryingPageProps> = ({
  babyName,
  babyBirthDate,
  ageWeeks,
  gender,
  nightMode = false,
  activityVersion,
  onOpen3D,
  onOpenSos,
}) => {
  const t = getThemeTokens(gender);
  const night = nightMode;
  const timerIdle = idleChip(night, { bg: '#F4F7FA', fg: '#5E7789', border: 'transparent' });
  const yesIdle = pickNight(
    night,
    { bg: '#FFFFFF', fg: '#C95A8A', border: '#F2BDD4' },
    { bg: NIGHT.raised, fg: NIGHT_TONES.pink.fg, border: NIGHT_TONES.pink.border },
  );
  const noIdle = idleChip(night, { bg: '#FFFFFF', fg: '#6A7B75', border: '#D5E5DF' });
  const [mixerState, setMixerState] = useState(() => soundEngine.getState());
  const [selectedTimerMin, setSelectedTimerMin] = useState<number>(0);

  // Kiểm tra 6 nguyên nhân ít chữ + hình trực quan
  const [answers, setAnswers] = useState<Record<string, 'yes' | 'no'>>({});
  const [showHeadToToe, setShowHeadToToe] = useState(false);
  const [temp, setTemp] = useState(37.1);

  useEffect(() => {
    return soundEngine.subscribe(() => setMixerState(soundEngine.getState()));
  }, []);

  const babyKey = useMemo(() => getBabyKey(babyName, babyBirthDate), [babyName, babyBirthDate]);
  const activitySummary = useMemo(
    () => getTodayActivitySummary(babyKey, ageWeeks),
    [babyKey, ageWeeks, activityVersion]
  );

  const orderedCauses = useMemo(() => {
    if (!activitySummary.suggestHungryFirst) return CRYING_CAUSES;
    const hungry = CRYING_CAUSES.find((c) => c.id === 'hungry');
    const rest = CRYING_CAUSES.filter((c) => c.id !== 'hungry');
    return hungry ? [hungry, ...rest] : CRYING_CAUSES;
  }, [activitySummary.suggestHungryFirst]);

  const allSixNo = CRYING_CAUSES.every((c) => answers[c.id] === 'no');
  const tempYes = answers.temp === 'yes';

  const getFeverVerdict = () => {
    if (temp < 36.0) {
      const p = toneFor(night, { bg: '#E8F4FD', border: '#9ACCEB', fg: '#2F6F9E' }, 'blue');
      return {
        badge: 'Hạ thân nhiệt (< 36°C)',
        color: p.fg,
        bg: p.bg,
        border: p.border,
        headline: 'Thân nhiệt thấp bất thường — Ủ ấm da kề da ngay và đưa bé đi khám!',
        escalate: true,
      };
    }
    if (temp < 37.5) {
      const p = toneFor(night, { bg: '#EDF9F4', border: '#A7DFC7', fg: '#247A59' }, 'green');
      return {
        badge: 'Bình thường (36,0 – 37,4°C)',
        color: p.fg,
        bg: p.bg,
        border: p.border,
        headline: 'Thân nhiệt ổn định. Giữ phòng thoáng ~26–28°C, không ủ quá nhiều lớp.',
        escalate: false,
      };
    }
    if (ageWeeks < 13 && temp >= 38.0) {
      const p = toneFor(night, { bg: '#FFF0F3', border: '#EC7892', fg: '#C62849' }, 'red');
      return {
        badge: 'CỜ ĐỎ: Trẻ < 3 tháng sốt ≥ 38°C',
        color: p.fg,
        bg: p.bg,
        border: p.border,
        headline: 'Đưa bé đi bệnh viện khám NGAY hôm nay (không tự cho uống thuốc hạ sốt tại nhà)!',
        escalate: true,
      };
    }
    if (temp >= 38.5) {
      const p = toneFor(night, { bg: '#FFF2F5', border: '#F09BB0', fg: '#C62849' }, 'red');
      return {
        badge: 'Sốt cao ≥ 38,5°C',
        color: p.fg,
        bg: p.bg,
        border: p.border,
        headline: 'Mặc đồ thoáng mỏng, cho bé bú/uống thêm nước và hỏi bác sĩ nhi về hướng hạ sốt an toàn.',
        escalate: true,
      };
    }
    const p = toneFor(night, { bg: '#FFF8E8', border: '#F2D28B', fg: '#A86414' }, 'amber');
    return {
      badge: 'Ấm nhẹ (37,5 – 38,4°C)',
      color: p.fg,
      bg: p.bg,
      border: p.border,
      headline: 'Nới bớt 1 lớp áo/chăn, cho bé bú thêm và đo lại sau 30 phút (trẻ < 3 tháng nên đi khám sớm).',
      escalate: ageWeeks < 13,
    };
  };

  const fever = getFeverVerdict();

  return (
    <div className="nm-scope px-4 pt-2 pb-8 space-y-4">
      {/* 1. KIỂM TRA DẤU HIỆU NGUY HIỂM (CỜ ĐỎ) TRƯỚC TIÊN */}
      <div className="rounded-[22px] p-3.5 bg-[#FFF2F5] border border-[#F4BCCB] space-y-2">
        <div className="font-mali text-xs font-bold text-[#C62849]">
          Kiểm tra dấu hiệu nguy hiểm trước khi dỗ bé:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {getCryingRedFlags(ageWeeks).map((rf) => (
            <button
              key={rf.id}
              type="button"
              onClick={() => onOpenSos(rf.emergencyScenarioId)}
              className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-[#C62849] border border-[#EE9EB2] active:scale-95"
            >
              {rf.label} →
            </button>
          ))}
        </div>
      </div>

      {/* 2. BỘ PHÁT 4 ÂM THANH RU + HẸN GIỜ TẮT ÊM AAP */}
      <div className="baloom-card baloom-surface p-4 border border-[#F0DFEB] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-mali text-sm font-bold" style={{ color: night ? NIGHT_TONES.pink.fg : t.labelColor }}>
              Âm thanh ru êm 1 chạm
            </h2>
            <p className="text-[11px] baloom-subtext text-[#736877]">
              Dùng được cả khi mất mạng, có thể bật chồng 2 âm (đặt loa cách bé từ 2m)
            </p>
          </div>
          {mixerState.activeTrack !== null && (
            <button
              type="button"
              onClick={() => soundEngine.stopTrack()}
              className="font-mali text-xs font-bold px-3 py-1 rounded-full bg-[#FFF0F3] text-[#C62849] border border-[#F2BAC8]"
            >
              Tắt âm
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {SOUND_TRACKS.map((tr) => {
            const playing = mixerState.activeTrack === tr.id;
            const idleTrack = toneFor(night, { bg: tr.bg, border: '#ECE0E9', fg: tr.color }, tr.nightTone);
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => soundEngine.toggleTrack(tr.id)}
                className="rounded-2xl p-2.5 text-left border transition-all active:scale-95 flex items-center justify-between gap-2"
                style={{
                  background: playing ? tr.color : idleTrack.bg,
                  color: playing ? '#FFFFFF' : idleTrack.fg,
                  borderColor: playing ? 'transparent' : idleTrack.border,
                }}
              >
                <div className="min-w-0">
                  <div className="font-mali text-xs font-bold truncate">{tr.label}</div>
                  <div className="text-[10px] opacity-85 truncate">{tr.tag}</div>
                </div>
                <IconSoundWaveBaloom className="w-4 h-4 flex-shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-bold text-[#6C6170]">Hẹn giờ nhỏ dần rồi tắt:</span>
          <div className="flex items-center gap-1">
            {[0, 15, 30, 45].map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => {
                  setSelectedTimerMin(min);
                  soundEngine.setSleepTimerMinutes(min);
                }}
                className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full"
                style={{
                  background: selectedTimerMin === min ? '#4B96BD' : timerIdle.bg,
                  color: selectedTimerMin === min ? '#FFFFFF' : timerIdle.fg,
                }}
              >
                {min === 0 ? 'Không hẹn' : `${min}p`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. KIỂM TRA NHANH 6 NGUYÊN NHÂN BẰNG THẺ HÌNH TRỰC QUAN (ÍT CHỮ, DỄ NHÌN TRONG ĐÊM!) */}
      <div className="baloom-card baloom-surface p-4 border border-[#F0DFEB] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <SmartIllustration
              src="/images/app/baloom/cry-check-6cards.png"
              fallbackSrc="/images/app/baloom/baloom-baby-check.png"
              alt="Kiểm tra nhanh bé khóc"
              className="w-16 h-14 rounded-2xl object-contain bg-[#FCFAF2] p-1 border border-[#F2E5ED] flex-shrink-0"
            />
            <div className="min-w-0">
              <h3 className="font-mali text-sm font-bold" style={{ color: night ? NIGHT_TONES.pink.fg : t.labelColor }}>
                Chạm kiểm tra nhanh 6 lý do hay gặp
              </h3>
              <p className="text-[11px] baloom-subtext text-[#736877]">
                Bấm <strong>Có</strong> để xem 2 bước dỗ (bấm lại lần nữa để đóng).
              </p>
            </div>
          </div>
          {Object.keys(answers).length > 0 && (
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setShowHeadToToe(false);
              }}
              className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F4EDF2] text-[#6B606E] flex-shrink-0"
            >
              Đặt lại
            </button>
          )}
        </div>

        {activitySummary.suggestHungryFirst && activitySummary.lastFeedMinutesAgo !== null && (
          <div className="rounded-xl px-3 py-2 bg-[#FFF4F8] border border-[#F4C8DD] text-[11.5px] text-[#B84C7B] font-semibold">
            Lịch hôm nay báo cữ bú trước cách đây <strong>{formatMinutesAgo(activitySummary.lastFeedMinutesAgo)}</strong> — thử kiểm tra <strong>Bụng đói</strong> đầu tiên nhé!
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          {orderedCauses.map((cause) => {
            const ans = answers[cause.id];
            const isYes = ans === 'yes';
            const isNo = ans === 'no';
            const cardColors = isYes
              ? pickNight(
                  night,
                  { bg: '#FFF6FA', border: '#EB8DB5' },
                  { bg: NIGHT_TONES.pink.bg, border: '#EB8DB5' },
                )
              : isNo
                ? pickNight(
                    night,
                    { bg: '#F7FAF9', border: '#D5E7DF' },
                    { bg: NIGHT_TONES.green.bg, border: NIGHT_TONES.green.border },
                  )
                : pickNight(
                    night,
                    { bg: '#FCFAF2', border: '#EFE2EC' },
                    { bg: NIGHT.raised, border: NIGHT_TONES.neutral.border },
                  );
            return (
              <div
                key={cause.id}
                className="rounded-2xl p-2.5 border transition-colors space-y-2"
                style={{
                  background: cardColors.bg,
                  borderColor: cardColors.border,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <SmartIllustration
                    src={CAUSE_IMAGES[cause.id] || '/images/app/baloom/baloom-baby-check.png'}
                    fallbackSrc="/images/app/baloom/baloom-baby-check.png"
                    alt={cause.title}
                    className="w-12 h-12 rounded-xl object-contain bg-white p-1 border border-[#F0E4EC] flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-mali text-xs font-bold text-[#352F36]">{cause.title}</div>
                    <div className="text-[11px] text-[#6E6371] leading-tight mt-0.5">
                      {CAUSE_SHORT_HINTS[cause.id] || cause.checkQuestion}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => {
                          const next = { ...prev };
                          if (next[cause.id] === 'yes') delete next[cause.id];
                          else next[cause.id] = 'yes';
                          return next;
                        })
                      }
                      className="font-mali text-[11px] font-bold px-2.5 py-1.5 rounded-full transition-all"
                      style={{
                        background: isYes ? '#EB8DB5' : yesIdle.bg,
                        color: isYes ? '#FFFFFF' : yesIdle.fg,
                        border: `1.2px solid ${isYes ? '#EB8DB5' : yesIdle.border}`,
                      }}
                    >
                      {isYes ? 'Có ▴' : 'Có'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => {
                          const next = { ...prev };
                          if (next[cause.id] === 'no') delete next[cause.id];
                          else next[cause.id] = 'no';
                          return next;
                        })
                      }
                      className="font-mali text-[11px] font-bold px-2.5 py-1.5 rounded-full transition-all"
                      style={{
                        background: isNo ? '#4A997C' : noIdle.bg,
                        color: isNo ? '#FFFFFF' : noIdle.fg,
                        border: `1.2px solid ${isNo ? '#4A997C' : noIdle.border}`,
                      }}
                    >
                      {isNo ? 'Không ✕' : 'Không'}
                    </button>
                  </div>
                </div>

                {/* Xử lý ngắn gọn 2 ý khi chọn Có */}
                {isYes && (
                  <div className="rounded-xl p-2.5 bg-white border border-[#F3D2E2] space-y-2 text-xs panel-fade-in">
                    <ul className="list-disc pl-4 space-y-0.5 font-semibold text-[#473E4B]">
                      {cause.actions.map((act) => (
                        <li key={act}>{act}</li>
                      ))}
                    </ul>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {cause.pose3dId ? (
                        <button
                          type="button"
                          onClick={() =>
                            onOpen3D(cause.id === 'burp' ? 'bicycle_legs' : cause.pose3dId!)
                          }
                          className="font-mali text-[11px] font-bold px-3 py-1 rounded-full bg-[#EBF6FC] text-[#357CA3]"
                        >
                          Xem hướng dẫn tay 3D →
                        </button>
                      ) : <span />}
                      <button
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => {
                            const next = { ...prev };
                            delete next[cause.id];
                            return next;
                          })
                        }
                        className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F4EDF2] text-[#6B606E]"
                      >
                        Đóng hướng dẫn ▴
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* THANH KÉO NHIỆT KẾ CHỈ HIỆN KHI BẤM "CÓ" Ở MỤC NÓNG / NGHI SỐT (KHÔNG TÍNH LIỀU MG!) */}
        {tempYes && (
          <div className="rounded-2xl p-3.5 bg-[#FFF8FB] border-2 border-[#F0BBD3] space-y-2.5 panel-fade-in">
            <div className="flex items-center justify-between">
              <span className="font-mali text-xs font-bold text-[#352F36]">
                Nhiệt độ kẹp nách vừa đo:
              </span>
              <span className="font-mali text-lg font-bold text-[#C95A8A]">
                {temp.toFixed(1)}°C
              </span>
            </div>
            <input
              type="range"
              min={35.5}
              max={40.5}
              step={0.1}
              value={temp}
              onChange={(e) => setTemp(Number.parseFloat(e.target.value))}
              className="fever-slider w-full bg-gradient-to-r from-[#A8D1E7] via-[#9ADBC0] to-[#E85B78]"
            />
            <div
              className="rounded-xl p-2.5 border text-xs space-y-1"
              style={{ background: fever.bg, borderColor: fever.border }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mali font-bold" style={{ color: fever.color }}>
                  {fever.badge}
                </span>
                {fever.escalate && (
                  <button
                    type="button"
                    onClick={() => onOpenSos('sot-so-sinh')}
                    className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#D9385A] text-white"
                  >
                    Mở SOS →
                  </button>
                )}
              </div>
              <p className="text-[#453B47] font-semibold leading-snug">{fever.headline}</p>
            </div>
          </div>
        )}

        {/* Bước phụ: Soi đầu đến chân nếu cả 6 mục đều Không */}
        <button
          type="button"
          onClick={() => setShowHeadToToe((v) => !v)}
          className={`font-mali w-full py-2 px-3 rounded-full text-xs font-bold border border-[#C9E3F4] text-[#357CA3] transition-all ${
            allSixNo || showHeadToToe ? 'bg-[#EBF6FC]' : 'bg-[#FCFAF2]'
          }`}
        >
          {showHeadToToe
            ? 'Thu gọn kiểm tra từ đầu đến chân ↑'
            : allSixNo
              ? 'Cả 6 mục đều Không — Mở kiểm tra kỹ từ đầu đến chân ↓'
              : 'Xem thêm: Soi kỹ tóc quấn ngón, tai, miệng, bẹn ↓'}
        </button>

        {(allSixNo || showHeadToToe) && (
          <div className="grid grid-cols-1 gap-1.5 panel-fade-in">
            {getHeadToToeChecks(ageWeeks).map((item) => (
              <div key={item.id} className="rounded-xl p-2.5 bg-[#F6FAFD] border border-[#D4E8F5] text-xs space-y-1">
                <div>
                  <strong className="font-mali text-[#357CA3]">{item.part}:</strong>{' '}
                  <span className="text-[#4C4350]">{item.detail}</span>
                </div>
                <div
                  className={`text-[11px] font-semibold px-2 py-1 rounded-lg ${
                    item.seeDoctor ? 'bg-[#FFF1F4] text-[#C62849]' : 'bg-white text-[#3E6F8C]'
                  }`}
                >
                  Xử lý: {item.ifFound}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
