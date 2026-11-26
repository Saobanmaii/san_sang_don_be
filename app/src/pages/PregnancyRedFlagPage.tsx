import React, { useEffect, useState } from 'react';
import type { EmergencyContact, GenderTheme } from '../types';
import { getThemeTokens, IconPhoneCallBaloom } from '../components/BaloomIcons';
import { PREGNANCY_RED_FLAGS } from '../data/pregnancyData';

interface PregnancyRedFlagPageProps {
  pregnancyWeek: number;
  gender: GenderTheme;
  initialRedFlagId?: string;
  redFlagNonce?: number;
  emergencyContacts: EmergencyContact[];
  onOpenContactsModal: () => void;
}

interface ContractionRecord {
  id: number;
  startMs: number;
  durationSec: number;
  intervalMin: number | null;
}

export const PregnancyRedFlagPage: React.FC<PregnancyRedFlagPageProps> = ({
  pregnancyWeek,
  gender,
  initialRedFlagId,
  redFlagNonce = 0,
  emergencyContacts,
  onOpenContactsModal,
}) => {
  const t = getThemeTokens(gender);
  const [activeId, setActiveId] = useState(initialRedFlagId || PREGNANCY_RED_FLAGS[0].id);
  const [copiedPhone, setCopiedPhone] = useState<string | null>(null);

  // Phiên Đếm 10 cú đạp tối giản 2 chạm (Bắt đầu -> Đủ 10 rồi)
  const [kickStartMs, setKickStartMs] = useState<number | null>(null);
  const [kickElapsedSec, setKickElapsedSec] = useState(0);
  const [kickResult, setKickResult] = useState<{ status: 'ok' | 'warn'; text: string } | null>(null);

  // Đồng hồ Đếm cơn gò 5-1-1 (người đi cùng bấm hộ)
  const [contractionStartMs, setContractionStartMs] = useState<number | null>(null);
  const [contractionNowSec, setContractionNowSec] = useState(0);
  const [contractions, setContractions] = useState<ContractionRecord[]>([]);

  useEffect(() => {
    if (initialRedFlagId) setActiveId(initialRedFlagId);
  }, [initialRedFlagId, redFlagNonce]);

  useEffect(() => {
    if (!kickStartMs) return;
    const id = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - kickStartMs) / 1000);
      setKickElapsedSec(elapsed);
      if (elapsed >= 7200) {
        setKickResult({
          status: 'warn',
          text: 'Đã quá 2 giờ chưa đủ 10 cử động — Mẹ nên đi bệnh viện sản khoa đo tim thai ngay!',
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [kickStartMs]);

  useEffect(() => {
    if (!contractionStartMs) return;
    const id = window.setInterval(() => {
      setContractionNowSec(Math.floor((Date.now() - contractionStartMs) / 1000));
    }, 1000);
    return () => window.clearInterval(id);
  }, [contractionStartMs]);

  const current = PREGNANCY_RED_FLAGS.find((f) => f.id === activeId) ?? PREGNANCY_RED_FLAGS[0];

  const handleCopyPhone = (phone: string) => {
    if (!navigator.clipboard?.writeText) return;
    void navigator.clipboard
      .writeText(phone)
      .then(() => {
        setCopiedPhone(phone);
        window.setTimeout(() => setCopiedPhone(null), 1800);
      })
      .catch(() => {});
  };

  const formatMmSs = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const handleFinishKick10 = () => {
    const mins = Math.max(1, Math.round(kickElapsedSec / 60));
    if (kickElapsedSec <= 7200) {
      setKickResult({
        status: 'ok',
        text: `Đủ 10 cử động trong ~${mins} phút (dưới 2 giờ). Nếu cảm giác bé đạp khác hẳn thường ngày hoặc thấy bất an, mẹ vẫn nên đi khám sản khoa nhé.`,
      });
    } else {
      setKickResult({
        status: 'warn',
        text: 'Đã quá 2 giờ mới đủ 10 cử động — Mẹ nên đi khám sản khoa đo tim thai ngay nhé.',
      });
    }
    setKickStartMs(null);
  };

  const handleToggleContraction = () => {
    if (!contractionStartMs) {
      setContractionStartMs(Date.now());
      setContractionNowSec(0);
    } else {
      const now = Date.now();
      const durationSec = Math.max(1, Math.round((now - contractionStartMs) / 1000));
      const prev = contractions[0];
      const intervalMin = prev ? Math.max(0.5, Math.round(((contractionStartMs - prev.startMs) / 60000) * 10) / 10) : null;
      setContractions((list) => [{ id: now, startMs: contractionStartMs, durationSec, intervalMin }, ...list].slice(0, 6));
      setContractionStartMs(null);
      setContractionNowSec(0);
    }
  };

  // Kiểm tra nhanh xu hướng 5-1-1 (từ 3 cơn trở lên, khoảng cách trung bình <= 5 phút và kéo dài >= 45s)
  const laborAlert = (() => {
    if (contractions.length < 3) return false;
    const recent = contractions.slice(0, 3);
    const intervals = recent.map((c) => c.intervalMin).filter((v): v is number => v !== null);
    if (intervals.length < 2) return false;
    const avgInt = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const avgDur = recent.reduce((a, b) => a + b.durationSec, 0) / recent.length;
    return avgInt <= 5.5 && avgDur >= 45;
  })();

  return (
    <div className="px-4 pt-2 pb-8 space-y-3.5">
      {/* 115 LUÔN ĐẶT TRÊN CÙNG + LIÊN HỆ NGƯỜI THÂN */}
      <div className="rounded-[22px] p-3.5 bg-[#FFF0F3] border-2 border-[#EC6C89] space-y-2.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="font-mali text-xs font-bold text-[#C62849]">Cờ đỏ Thai kỳ (Offline · Gọi 115 trước)</div>
            <p className="text-[11px] text-[#703C48]">Ra máu đỏ tươi, vỡ ối xanh/sa dây rốn hoặc co giật: gọi 115 ngay!</p>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <a
              href="tel:115"
              className="font-mali px-3.5 py-2 rounded-full bg-[#D9385A] text-white text-xs font-bold inline-flex items-center gap-1 shadow-sm active:scale-95"
            >
              <IconPhoneCallBaloom className="w-4 h-4" />
              <span>115</span>
            </a>
            <button
              type="button"
              onClick={() => handleCopyPhone('115')}
              className="font-mali px-2.5 py-2 rounded-full bg-white text-[#C62849] text-[11px] font-bold border border-[#F2BAC8]"
            >
              {copiedPhone === '115' ? 'Đã chép' : 'Chép'}
            </button>
          </div>
        </div>

        <div className="pt-2 border-t border-[#F6CED8] flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            {emergencyContacts.length > 0 ? (
              emergencyContacts.map((c) => (
                <a
                  key={c.id}
                  href={`tel:${c.phone}`}
                  onClick={(e) => {
                    if (!/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
                      e.preventDefault();
                      handleCopyPhone(c.phone);
                    }
                  }}
                  className="font-mali text-[11px] font-bold px-2.5 py-1 rounded-full bg-white text-[#4A5E72] border border-[#E7D3DC]"
                >
                  {c.relation}: {c.phone} {copiedPhone === c.phone ? '(Đã chép)' : ''}
                </a>
              ))
            ) : (
              <span className="text-[11px] text-[#7A5360]">Chưa lưu số Chồng / Bệnh viện sinh</span>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenContactsModal}
            className="font-mali text-[11px] font-bold text-[#3E7FA3] underline"
          >
            {emergencyContacts.length > 0 ? 'Sửa số' : '+ Thêm số người thân'}
          </button>
        </div>
      </div>

      {/* Chọn 1 trong 5 tình huống sản khoa */}
      <div className="flex gap-1.5 overflow-x-auto pb-0.5 baloom-scroll">
        {PREGNANCY_RED_FLAGS.map((rf) => {
          const active = rf.id === current.id;
          return (
            <button
              key={rf.id}
              type="button"
              onClick={() => setActiveId(rf.id)}
              className="font-mali text-xs font-bold px-3.5 py-2 rounded-full whitespace-nowrap flex-shrink-0 border transition-all active:scale-95"
              style={{
                background: active ? (rf.urgency === 'call_115' ? '#E25B7A' : t.ctaGradient) : '#FFFFFF',
                color: active ? '#FFFFFF' : '#524756',
                borderColor: active ? 'transparent' : '#EFE1EA',
              }}
            >
              {rf.title.split(' (')[0]}
            </button>
          );
        })}
      </div>

      {/* Thẻ tình huống đang chọn */}
      <div key={current.id} className="baloom-card baloom-surface p-4 border border-[#F2DFE9] space-y-3 panel-fade-in">
        <div className="flex items-start justify-between gap-2">
          <h2 className="font-mali text-base font-bold leading-snug">{current.title}</h2>
          <span
            className="font-mali text-[11px] font-bold px-2.5 py-0.5 rounded-full text-white flex-shrink-0"
            style={{ background: current.urgency === 'call_115' ? '#D9385A' : '#E38A35' }}
          >
            {current.urgency === 'call_115' ? 'Gọi 115 ngay' : 'Đi viện khám'}
          </span>
        </div>
        <p className="text-xs baloom-subtext text-[#5D5361] leading-relaxed">{current.summary}</p>

        {/* ĐI VIỆN NGAY KHI CÓ DẤU HIỆU (HIỆN TRÊN CÁC BỘ ĐẾM ĐỂ KHÔNG BỊ TRÌ HOÃN NGUY HIỂM) */}
        {current.goNowWhen && current.goNowWhen.length > 0 && (
          <div className="rounded-2xl p-3 bg-[#FFF0F3] border border-[#F2A9BC] space-y-1 text-xs">
            <div className="font-mali font-bold text-[#C62849]">Đi viện / gọi 115 ngay (không chờ đếm) nếu:</div>
            <ul className="list-disc pl-4 space-y-0.5 text-[#6D3545]">
              {current.goNowWhen.map((g) => (
                <li key={g}>{g}</li>
              ))}
            </ul>
          </div>
        )}

        {/* CẢNH BÁO DỌA SINH NON < 37 TUẦN KHI MỞ ĐỒNG HỒ CƠN GÒ */}
        {current.hasContractionTimer && pregnancyWeek < 37 && (
          <div className="rounded-2xl p-3 bg-[#FFE8EE] border-2 border-[#E85B78] text-xs font-bold text-[#C62849] leading-snug">
            Thai đang ở tuần {pregnancyWeek} (dưới 37 tuần): nếu xuất hiện cơn gò đều đặn, KHÔNG chờ quy tắc 5-1-1 — gọi 115 hoặc đi viện sản ngay để tránh sinh non!
          </div>
        )}

        {/* CÔNG CỤ 1: PHIÊN ĐẾM 10 CÚ ĐẠP TỐI GIẢN 2 CHẠM */}
        {current.hasKickCounter && (
          <div className="rounded-2xl p-3.5 bg-[#F2F9FD] border border-[#C6E3F4] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mali text-xs font-bold text-[#357CA3]">Phiên đếm 10 cử động (chỉ 2 lần chạm)</div>
                <div className="text-[11px] text-[#557489]">Nằm nghiêng trái sau bữa tối, đếm nhẩm đủ 10 cú đạp thì bấm kết thúc.</div>
              </div>
              <div className="font-mali text-lg font-bold text-[#357CA3]">{formatMmSs(kickElapsedSec)}</div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {!kickStartMs ? (
                <button
                  type="button"
                  onClick={() => {
                    setKickResult(null);
                    setKickElapsedSec(0);
                    setKickStartMs(Date.now());
                  }}
                  className="font-mali col-span-2 py-2.5 rounded-full text-xs font-bold text-white shadow-xs active:scale-95"
                  style={{ background: t.ctaGradient }}
                >
                  ▶ Bắt đầu nằm đếm 10 cú đạp
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleFinishKick10}
                    className="font-mali py-2.5 rounded-full text-xs font-bold text-white bg-[#3EA37D] shadow-xs active:scale-95"
                  >
                    ✓ Đủ 10 cú rồi!
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setKickStartMs(null);
                      setKickResult({
                        status: 'warn',
                        text: 'Bé đạp yếu hoặc lâu chưa đủ 10 cú — Mẹ nên đi bệnh viện đo tim thai ngay cho an tâm.',
                      });
                    }}
                    className="font-mali py-2.5 rounded-full text-xs font-bold text-white bg-[#D94A6B] shadow-xs active:scale-95"
                  >
                    Quá chậm / Ít đạp
                  </button>
                </>
              )}
            </div>

            {kickResult && (
              <div
                className="rounded-xl p-2.5 text-xs font-semibold border panel-fade-in"
                style={{
                  background: kickResult.status === 'ok' ? '#EDF9F4' : '#FFF0F3',
                  borderColor: kickResult.status === 'ok' ? '#B3E3D0' : '#F0A4B8',
                  color: kickResult.status === 'ok' ? '#247A59' : '#C62849',
                }}
              >
                {kickResult.text}
              </div>
            )}
          </div>
        )}

        {/* CÔNG CỤ 2: ĐỒNG HỒ CƠN GÒ 5-1-1 (NGƯỜI ĐI CÙNG BẤM HỘ) */}
        {current.hasContractionTimer && (
          <div className="rounded-2xl p-3.5 bg-[#FFF5F9] border border-[#F4C8DC] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mali text-xs font-bold text-[#C95A8A]">Đồng hồ cơn gò chuyển dạ (5-1-1)</div>
                <div className="text-[11px] text-[#7A5969]">Người đi cùng bấm khi bụng mẹ bắt đầu cứng và khi mềm lại.</div>
              </div>
              <div className="font-mali text-lg font-bold text-[#C95A8A]">
                {contractionStartMs ? `${contractionNowSec}s` : `${contractions.length} cơn`}
              </div>
            </div>

            <button
              type="button"
              onClick={handleToggleContraction}
              className="font-mali w-full py-2.5 rounded-full text-xs font-bold text-white shadow-xs active:scale-95"
              style={{ background: contractionStartMs ? '#D9385A' : t.ctaGradient }}
            >
              {contractionStartMs ? `⏹ Hết cơn gò (đang gò ${contractionNowSec}s)` : '▶ Bắt đầu cơn gò'}
            </button>

            {laborAlert && (
              <div className="rounded-xl p-2.5 bg-[#FFE8EE] border border-[#E85B78] text-xs font-bold text-[#C62849]">
                Xu hướng đạt chuẩn 5-1-1 (cơn đều &amp; dày) — Chuẩn bị giỏ đồ tới bệnh viện sinh!
              </div>
            )}

            {contractions.length > 0 && (
              <div className="space-y-1">
                {contractions.slice(0, 4).map((c, idx) => (
                  <div key={c.id} className="flex items-center justify-between text-[11px] bg-white rounded-xl px-2.5 py-1.5 border border-[#F3DCE7]">
                    <span className="font-mali font-bold text-[#C95A8A]">Cơn #{contractions.length - idx}</span>
                    <span>Kéo dài: <strong>{c.durationSec}s</strong></span>
                    <span>Cách cơn trước: <strong>{c.intervalMin !== null ? `${c.intervalMin} phút` : '—'}</strong></span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="font-mali text-xs font-bold text-[#468BB0]">Việc cần làm ngay:</div>
          <ol className="list-decimal pl-4 space-y-1 text-xs baloom-subtext text-[#4E4552] leading-relaxed">
            {current.steps.map((st) => (
              <li key={st}>{st}</li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl p-3 bg-[#FFF2F5] border border-[#F5C5D2] text-xs">
          <div className="font-mali font-bold text-[#C63357] mb-1">Không nên làm:</div>
          <ul className="list-disc pl-4 space-y-0.5 text-[#6C3A48]">
            {current.doNotDo.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="text-[10.5px] text-[#8E8190]">Nguồn: {current.source} · Hỗ trợ theo dõi, không thay thế bác sĩ sản khoa.</div>
      </div>
    </div>
  );
};
