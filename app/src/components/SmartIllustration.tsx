import React, { useState } from 'react';

interface SmartIllustrationProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  motion?: 'none' | 'float' | 'rock' | 'breathe' | 'pat';
  /** Ảnh cần hiện ngay (thẻ bước SOS): tải sớm, giải mã đồng bộ để đổi bước không nháy trống */
  priority?: boolean;
}

/**
 * Hiển thị tranh minh họa Baloom mới; tự động fallback sang bộ ảnh cũ nếu file mới chưa kịp tạo xong.
 */
export const SmartIllustration: React.FC<SmartIllustrationProps> = ({
  src,
  fallbackSrc,
  alt,
  className = '',
  motion = 'none',
  priority = false,
}) => {
  // Đổi src thì cập nhật ngay trong lượt render (không chờ effect) để không hiện ảnh cũ thêm 1 khung hình
  const [state, setState] = useState({ src, currentSrc: src, triedFallback: false });
  if (state.src !== src) {
    setState({ src, currentSrc: src, triedFallback: false });
  }
  const { currentSrc, triedFallback } = state.src === src ? state : { currentSrc: src, triedFallback: false };
  const setCurrentSrc = (next: string) => setState((s) => ({ ...s, currentSrc: next }));
  const setTriedFallback = (v: boolean) => setState((s) => ({ ...s, triedFallback: v }));

  const motionClass =
    motion === 'float'
      ? 'animate-float'
      : motion === 'rock'
        ? 'animate-gentle-rock'
        : motion === 'breathe'
          ? 'animate-gentle-breathe'
          : motion === 'pat'
            ? 'animate-gentle-pat'
            : '';

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      onError={() => {
        if (!triedFallback && fallbackSrc && currentSrc !== fallbackSrc) {
          setTriedFallback(true);
          setCurrentSrc(fallbackSrc);
        }
      }}
      className={`${motionClass} ${className}`.trim()}
    />
  );
};
