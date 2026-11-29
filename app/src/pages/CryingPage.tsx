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
import { PARENT_EMOTION_CHECKIN, type EmotionLevelId } from '../data/smartLookupEngine';

interface CryingPageProps {
  babyName: string;
  babyBirthDate: string;
  ageWeeks: number;
  gender: GenderTheme;
  activityVersion: number;
  onOpen3D: (poseId: string) => void;
  onOpenSos: (scenarioId?: string) => void;
  onOpenContactsModal: () => void;
}

const SOUND_TRACKS: { id: SoothingTrackId; label: string; tag: string; color: string; bg: string }[] = [
  { id: 'shhh', label: 'Tiếng Shhh', tag: 'Cắt khóc nhanh', color: '#C95A8A', bg: '#FFF0F6' },
  { id: 'rain', label: 'Mưa rơi nhẹ', tag: 'Giữ ngủ sâu', color: '#3E7FA3', bg: '#EDF7FC' },
  { id: 'heartbeat', label: 'Nhịp tim mẹ', tag: 'Bé 0–2 tháng', color: '#8E5A83', bg: '#F7EFF6' },
  { id: 'fan', label: 'Quạt êm dịu', tag: 'Át tiếng ồn', color: '#45808E', bg: '#ECF8F8' },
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
  activityVersion,
  onOpen3D,
  onOpenSos,
  onOpenContactsModal,
}) => {
  const t = getThemeTokens(gender);
  const [mixerState, setMixerState] = useState(() => soundEngine.getState());
  const [selectedTimerMin, setSelectedTimerMin] = useState<number>(0);

  // Kiểm tra 6 nguyên nhân ít chữ + hình trực quan
  const [answers, setAnswers] = useState<Record<string, 'yes' | 'no'>>({});
  const [showHeadToToe, setShowHeadToToe] = useState(false);
  const [temp, setTemp] = useState(37.1);

  // Hỏi thăm cảm xúc bố mẹ mới (nhân văn, không còn cảm giác "bỏ đi")
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionLevelId | null>(null);
  const [calmPauseSecLeft, setCalmPauseSecLeft] = useState<number | null>(null);

  useEffect(() => {
    return soundEngine.subscribe(() => setMixerState(soundEngine.getState()));
  }, []);

  useEffect(() => {
    if (calmPauseSecLeft === null || calmPauseSecLeft <= 0) return;
    const id = window.setInterval(() => {
      setCalmPauseSecLeft((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [calmPauseSecLeft]);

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
      return {
        badge: 'Hạ thân nhiệt (< 36°C)',
        color: '#2F6F9E',
        bg: '#E8F4FD',
        border: '#9ACCEB',
        headline: 'Thân nhiệt thấp bất thường — Ủ ấm da kề da ngay và đưa bé đi khám!',
        escalate: true,
      };
    }
    if (temp < 37.5) {
      return {
        badge: 'Bình thường (36,0 – 37,4°C)',
        color: '#247A59',
        bg: '#EDF9F4',
        border: '#A7DFC7',
        headline: 'Thân nhiệt ổn định. Giữ phòng thoáng ~26–28°C, không ủ quá nhiều lớp.',
        escalate: false,
      };
    }
    if (ageWeeks < 13 && temp >= 38.0) {
      return {
        badge: 'CỜ ĐỎ: Trẻ < 3 tháng sốt ≥ 38°C',
        color: '#C62849',
        bg: '#FFF0F3',
        border: '#EC7892',
        headline: 'Đưa bé đi bệnh viện khám NGAY hôm nay (không tự cho uống thuốc hạ sốt tại nhà)!',
        escalate: true,
      };
    }
    if (temp >= 38.5) {
      return {
        badge: 'Sốt cao ≥ 38,5°C',
        color: '#C62849',
        bg: '#FFF2F5',
        border: '#F09BB0',
        headline: 'Mặc đồ thoáng mỏng, cho bé bú/uống thêm nước và hỏi bác sĩ nhi về hướng hạ sốt an toàn.',
        escalate: true,
      };
    }
    return {
      badge: 'Ấm nhẹ (37,5 – 38,4°C)',
      color: '#A86414',
      bg: '#FFF8E8',
      border: '#F2D28B',
      headline: 'Nới bớt 1 lớp áo/chăn, cho bé bú thêm và đo lại sau 30 phút (trẻ < 3 tháng nên đi khám sớm).',
      escalate: ageWeeks < 13,
    };
  };

  const fever = getFeverVerdict();
  const activeEmotion = PARENT_EMOTION_CHECKIN.options.find((o) => o.id === selectedEmotion) ?? null;
  const formatMmSs = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="px-4 pt-2 pb-8 space-y-4">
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
            <h2 className="font-mali text-sm font-bold" style={{ color: t.labelColor }}>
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
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => soundEngine.toggleTrack(tr.id)}
                className="rounded-2xl p-2.5 text-left border transition-all active:scale-95 flex items-center justify-between gap-2"
                style={{
                  background: playing ? tr.color : tr.bg,
                  color: playing ? '#FFFFFF' : tr.color,
                  borderColor: playing ? 'transparent' : '#ECE0E9',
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
                  background: selectedTimerMin === min ? '#4B96BD' : '#F4F7FA',
                  color: selectedTimerMin === min ? '#FFFFFF' : '#5E7789',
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
              <h3 className="font-mali text-sm font-bold" style={{ color: t.labelColor }}>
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
            return (
              <div
                key={cause.id}
                className="rounded-2xl p-2.5 border transition-colors space-y-2"
                style={{
                  background: isYes ? '#FFF6FA' : isNo ? '#F7FAF9' : '#FCFAF2',
                  borderColor: isYes ? '#EB8DB5' : isNo ? '#D5E7DF' : '#EFE2EC',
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
                        background: isYes ? '#EB8DB5' : '#FFFFFF',
                        color: isYes ? '#FFFFFF' : '#C95A8A',
                        border: '1.2px solid #F2BDD4',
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
                        background: isNo ? '#4A997C' : '#FFFFFF',
                        color: isNo ? '#FFFFFF' : '#6A7B75',
                        border: '1.2px solid #D5E5DF',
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
          className="font-mali w-full py-2 px-3 rounded-full text-xs font-bold border transition-all"
          style={{
            background: allSixNo || showHeadToToe ? '#EBF6FC' : '#FCFAF2',
            color: '#357CA3',
            borderColor: '#C9E3F4',
          }}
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
                  className="text-[11px] font-semibold px-2 py-1 rounded-lg"
                  style={{
                    background: item.seeDoctor ? '#FFF1F4' : '#FFFFFF',
                    color: item.seeDoctor ? '#C62849' : '#3E6F8C',
                  }}
                >
                  Xử lý: {item.ifFound}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. ĐỒNG HÀNH CẢM XÚC BỐ MẸ GỌN NHẸ (CHỈ BUNG CHI TIẾT KHI BẤM CHỌN) */}
      <div className="baloom-card baloom-surface p-3.5 border border-[#EAD4E6] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-mali text-xs font-bold text-[#352F36]">
              {PARENT_EMOTION_CHECKIN.question}
            </h3>
            <p className="text-[10.5px] baloom-subtext text-[#6D6270]">
              Chạm để bật đồng hồ nghỉ 5 phút hoặc gọi người thân đổi ca khi mệt
            </p>
          </div>
          {selectedEmotion && (
            <button
              type="button"
              onClick={() => setSelectedEmotion(null)}
              className="font-mali text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-[#F4EDF2] text-[#6B606E]"
            >
              Thu gọn
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {PARENT_EMOTION_CHECKIN.options.map((opt) => {
            const active = selectedEmotion === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedEmotion((cur) => (cur === opt.id ? null : opt.id))}
                className="font-mali p-2 rounded-2xl text-[11px] font-bold border text-center transition-all active:scale-95"
                style={{
                  background:
                    active
                      ? opt.id === 'overwhelmed'
                        ? '#D95B82'
                        : opt.id === 'tired'
                          ? '#5A9EC2'
                          : '#47A380'
                      : '#FCFAF2',
                  color: active ? '#FFFFFF' : '#4C424F',
                  borderColor: active ? 'transparent' : '#E8DAE4',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {activeEmotion && (
          <div className="rounded-2xl p-3.5 bg-[#FFF8FB] border border-[#F2CCE0] space-y-2.5 text-xs panel-fade-in">
            <div className="font-mali text-sm font-bold text-[#B84372]">{activeEmotion.headline}</div>
            <p className="text-[#4F4553] leading-relaxed font-semibold">{activeEmotion.message}</p>

            {activeEmotion.steps.length > 0 && (
              <ol className="list-decimal pl-4 space-y-1 text-[#433A47] font-semibold">
                {activeEmotion.steps.map((st) => (
                  <li key={st}>{st}</li>
                ))}
              </ol>
            )}

            {activeEmotion.safetyNote && (
              <div className="rounded-xl p-2.5 bg-white border border-[#F2C3D8] text-[11.5px] font-bold text-[#9E355E] leading-snug">
                {activeEmotion.safetyNote}
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap pt-0.5">
              {activeEmotion.id !== 'ok' && (
                <button
                  type="button"
                  onClick={onOpenContactsModal}
                  className="font-mali text-xs font-bold px-3.5 py-2 rounded-full bg-[#4B96BD] text-white"
                >
                  Gọi người thân đổi ca 10 phút
                </button>
              )}
              {activeEmotion.id === 'overwhelmed' && (
                <button
                  type="button"
                  onClick={() =>
                    setCalmPauseSecLeft((cur) => (cur !== null && cur > 0 ? null : 300))
                  }
                  className="font-mali text-xs font-bold px-3.5 py-2 rounded-full bg-[#EB8DB5] text-white"
                >
                  {calmPauseSecLeft !== null && calmPauseSecLeft > 0
                    ? `Đang nghỉ cạnh cửa: ${formatMmSs(calmPauseSecLeft)}`
                    : '▶ Hẹn 5 phút đứng cạnh cửa thở chậm'}
                </button>
              )}
            </div>

            {calmPauseSecLeft === 0 && (
              <div className="rounded-xl p-2.5 bg-[#EDF9F4] border border-[#A8DFC6] text-xs font-bold text-[#237A58]">
                Đã đủ 5 phút rồi — Bố/mẹ đã bình tĩnh hơn chưa? Mình cùng vào ôm bé nhé!
              </div>
            )}
          </div>
        )}

        <p className="text-[10.5px] text-[#7D7180] leading-snug">
          {PARENT_EMOTION_CHECKIN.supportLine}
        </p>
      </div>
    </div>
  );
};
