import React, { useEffect, useRef, useState } from 'react';
import type { GenderTheme, PoseSequence3D } from '../types';
import { getThemeTokens } from './BaloomIcons';

interface CameraAiPracticeBoxProps {
  sequence: PoseSequence3D;
  stepIndex: number;
  gender: GenderTheme;
}

export const CameraAiPracticeBox: React.FC<CameraAiPracticeBoxProps> = ({
  sequence,
  stepIndex,
  gender,
}) => {
  const t = getThemeTokens(gender);
  const currentStep = sequence.steps[stepIndex] ?? sequence.steps[0];

  const [isOpen, setIsOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [camStatus, setCamStatus] = useState<'idle' | 'starting' | 'active' | 'error'>('idle');
  const [camError, setCamError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCamStatus('idle');
    setIsChecking(false);
  };

  const startCamera = async (mode: 'user' | 'environment' = facingMode) => {
    setCamError(null);
    setCamStatus('starting');
    setIsOpen(true);

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCamStatus('error');
      setCamError('Trình duyệt hiện tại không hỗ trợ truy cập Camera trực tiếp. Hãy mở bằng Safari hoặc Chrome trên điện thoại.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCamStatus('active');
    } catch {
      setCamStatus('error');
      setCamError('Chưa cấp quyền Camera hoặc thiết bị không có Camera. Bạn hãy bấm "Cho phép" khi trình duyệt hỏi quyền Camera nhé.');
    }
  };

  const handleToggleCameraFacing = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    if (camStatus === 'active') {
      void startCamera(nextMode);
    }
  };

  useEffect(() => {
    if (camStatus === 'active' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [camStatus, isOpen]);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return (
    <div className="baloom-card baloom-surface p-4 border-2 border-[#D4E8F5] space-y-3">
      <div className="flex items-start justify-between gap-2.5">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-[#EBF6FC] text-[#357CA3] border border-[#C6E2F3]">
              AI Hand &amp; Pose Tracking
            </span>
            <span className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0F6] text-[#C95A8A]">
              Thực hành trên điện thoại
            </span>
          </div>
          <h3 className="font-mali text-sm font-bold text-[#352F36] pt-0.5">
            Chấm thực hành trực tiếp qua Camera AI
          </h3>
          <p className="text-[11px] text-[#6E6372] leading-snug">
            Dùng gối nhỏ hoặc búp bê đóng vai bé, bật Camera để AI theo dõi góc đỡ tay và nhịp thao tác của bạn ngay trên điện thoại.
          </p>
        </div>
      </div>

      {!isOpen || camStatus === 'idle' ? (
        <button
          type="button"
          onClick={() => void startCamera(facingMode)}
          className="font-mali w-full py-2.5 px-4 rounded-2xl text-xs font-bold text-white shadow-sm flex items-center justify-center gap-2 transition-all active:scale-98"
          style={{ background: t.ctaGradient }}
        >
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          <span>Bật Camera chấm thực hành bài này</span>
        </button>
      ) : (
        <div className="space-y-2.5 panel-fade-in">
          {/* Khung Video Camera + Khung ngắm Tracking */}
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#1E1A22] border border-[#D4E8F5]">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />

            {/* Lớp phủ khung ngắm AI Tracking */}
            <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mali text-[10.5px] font-bold px-2.5 py-1 rounded-full bg-black/65 text-white backdrop-blur-xs flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isChecking ? 'bg-[#3FE09C] animate-ping' : camStatus === 'active' ? 'bg-[#3FE09C]' : 'bg-[#F5B041]'
                    }`}
                  />
                  {camStatus === 'starting'
                    ? 'Đang mở Camera...'
                    : isChecking
                    ? 'AI đang nhận diện khớp bàn tay & góc bế...'
                    : 'Camera sẵn sàng · Đặt tay & búp bê vào khung'}
                </span>
                <span className="font-mali text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/85 text-[#352F36]">
                  Bước {stepIndex + 1}/{sequence.steps.length}
                </span>
              </div>

              {/* Khung lưới căn chỉnh ở giữa */}
              <div className="mx-auto my-auto w-[78%] h-[62%] rounded-2xl border-2 border-dashed border-white/75 flex flex-col items-center justify-end p-2">
                <span className="font-mali text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-black/55 text-white text-center">
                  {currentStep.hotspotLabel}
                </span>
              </div>

              <div className="rounded-xl px-2.5 py-1.5 bg-black/65 text-white text-[11px] backdrop-blur-xs">
                <div className="font-mali font-bold text-[#9ED8F6]">
                  Đang tập: {currentStep.shortTitle} — {currentStep.title}
                </div>
                <div className="text-[10.5px] text-white/90 truncate">{currentStep.mantra}</div>
              </div>
            </div>
          </div>

          {camError && (
            <div className="rounded-xl p-2.5 bg-[#FFF1F4] border border-[#F3C5D5] text-xs font-semibold text-[#C62849]">
              {camError}
            </div>
          )}

          {/* Hàng nút điều khiển Camera & Bắt đầu chấm AI */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={camStatus !== 'active'}
              onClick={() => setIsChecking((v) => !v)}
              className="font-mali flex-1 py-2.5 px-3 rounded-2xl text-xs font-bold text-white shadow-xs transition-all active:scale-98 disabled:opacity-50"
              style={{ background: isChecking ? '#2E8B67' : '#D9385A' }}
            >
              {isChecking ? '⏸ Đang theo dõi tư thế tay (Bấm để dừng)' : '▶ Bắt đầu chấm điểm động tác'}
            </button>

            <button
              type="button"
              onClick={handleToggleCameraFacing}
              className="font-mali py-2.5 px-3 rounded-2xl text-xs font-bold bg-[#F2F9FD] text-[#357CA3] border border-[#CBE4F5] active:scale-95"
            >
              Đổi cam ↻
            </button>

            <button
              type="button"
              onClick={stopCamera}
              className="font-mali py-2.5 px-3 rounded-2xl text-xs font-bold bg-[#F4EDF2] text-[#5E5361] border border-[#E4D6E0] active:scale-95"
            >
              Tắt cam
            </button>
          </div>

          {isChecking && (
            <div className="rounded-xl p-2.5 bg-[#EDF9F4] border border-[#A5DFC9] text-[11px] text-[#216E50] space-y-1 panel-fade-in">
              <div className="font-mali font-bold">
                Khung AI Tracking đang hoạt động cho: {currentStep.shortTitle}
              </div>
              <p className="leading-snug">
                Giữ 2 bàn tay và búp bê/gối trong khung nét đứt. Mô hình AI sẽ đối chiếu góc nghiêng thân bé và vị trí đặt tay theo chuẩn bài <strong>{sequence.shortLabel}</strong>.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
