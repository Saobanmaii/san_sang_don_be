import React from 'react';
import type { GenderTheme } from '../types';
import { getThemeTokens, IconMoonBaloom } from './BaloomIcons';

interface BaloomHeaderProps {
  title: string;
  subtitle?: string;
  gender: GenderTheme;
  nightMode: boolean;
  onToggleNight: () => void;
  leftAction?: React.ReactNode;
}

/**
 * Header Baloom v5: giữ đường lượn sóng pastel đặc trưng nhưng đặt tiêu đề góc phải
 * trên nền mây kem mờ độ tương phản cao (> 9:1 WCAG AAA) để đọc sắc nét trên mọi màn hình.
 */
export const BaloomHeader: React.FC<BaloomHeaderProps> = ({
  title,
  subtitle,
  gender,
  nightMode,
  onToggleNight,
  leftAction,
}) => {
  const t = getThemeTokens(gender);

  return (
    <header
      className="relative w-full h-[108px] flex-shrink-0 overflow-hidden select-none z-20"
      style={{ viewTransitionName: 'baloom-header' }}
    >
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 430 130" preserveAspectRatio="none">
        <path
          d="M0,0 L430,0 L430,108 C365,134 270,124 214,82 C164,44 68,62 0,40 Z"
          fill={t.blobSecondary}
          opacity={nightMode ? 0.45 : 0.72}
          style={{ transition: 'fill 0.35s ease, opacity 0.3s ease' }}
        />
        <path
          d="M0,0 L430,0 L430,96 C388,128 282,130 232,80 C188,36 74,52 0,26 Z"
          fill={t.blobMain}
          opacity={nightMode ? 0.78 : 0.94}
          style={{ transition: 'fill 0.35s ease, opacity 0.3s ease' }}
        />
      </svg>

      <div className="relative z-10 h-full px-4 pt-3 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 pt-0.5 flex-shrink-0">
          {leftAction}
          <button
            type="button"
            onClick={onToggleNight}
            title="Chế độ ban đêm dịu mắt"
            className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm transition-[transform,background-color,color] duration-200 active:scale-95"
            style={{
              background: nightMode ? '#27324F' : 'rgba(255,255,255,0.95)',
              color: nightMode ? '#A8D1E7' : '#584B5C',
              border: nightMode ? '1.5px solid #4A5B82' : '1.5px solid #F0DCE6',
            }}
          >
            <IconMoonBaloom className="w-5 h-5" />
          </button>
        </div>

        <div
          className="text-right max-w-[72%] px-3.5 py-1.5 rounded-2xl shadow-xs backdrop-blur-xs"
          style={{
            background: nightMode ? 'rgba(22, 29, 46, 0.88)' : 'rgba(255, 253, 250, 0.92)',
            border: nightMode ? '1px solid rgba(116, 144, 196, 0.35)' : '1px solid rgba(235, 141, 181, 0.35)',
          }}
        >
          <h1
            className="font-mali text-lg sm:text-[19px] font-bold leading-tight"
            style={{ color: nightMode ? '#F5F8FF' : '#332836' }}
          >
            {title}
          </h1>
          {subtitle ? (
            <p
              className="font-quicksand text-[11px] font-bold mt-0.5 leading-tight"
              style={{ color: nightMode ? '#B9C7E2' : '#65556A' }}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
    </header>
  );
};
