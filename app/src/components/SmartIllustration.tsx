import React, { useEffect, useState } from 'react';

interface SmartIllustrationProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
  motion?: 'none' | 'float' | 'rock' | 'breathe' | 'pat';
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
}) => {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setTriedFallback(false);
  }, [src]);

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
      loading="lazy"
      decoding="async"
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
