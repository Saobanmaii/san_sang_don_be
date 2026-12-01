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

export const BaloomHeader: React.FC<BaloomHeaderProps> = ({
  title,
  subtitle,
  gender,
  nightMode,
  onToggleNight,
  leftAction,
}) => {
  const t = getThemeTokens(gender);
  const waveColor = nightMode
    ? `color-mix(in srgb, ${t.blobMain} 20%, #192235)`
    : `color-mix(in srgb, ${t.blobMain} 94%, #5C536A)`;

  return (
    <header
      className="relative z-20 w-full shrink-0 select-none"
      style={{ viewTransitionName: 'baloom-header' }}
    >
      <div
        className="flex items-center gap-3 px-4 pt-4 pb-2"
        style={{ backgroundColor: waveColor }}
      >
        <div className="flex shrink-0 items-center gap-2">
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
          className="min-w-0 flex-1 text-right text-white [overflow-wrap:anywhere]"
          style={{ textShadow: nightMode ? undefined : '0 1px 2px rgb(53 43 63 / 55%), 0 0 1px rgb(53 43 63 / 65%)' }}
        >
          <h1 className="font-mali text-[clamp(1.125rem,4.8vw,1.3125rem)] font-bold leading-tight text-balance">
            {title}
          </h1>
          {subtitle ? (
            <p className="font-quicksand mt-1 text-xs font-semibold leading-snug text-pretty">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      <svg aria-hidden="true" className="block h-7 w-full" viewBox="0 0 430 28" preserveAspectRatio="none">
        <path
          d="M0 0H430V15C340 37 252 22 177 14C109 7 43 14 0 5Z"
          fill={t.blobSecondary}
          opacity={nightMode ? 0.35 : 0.72}
        />
        <path d="M0 0H430V9C343 29 260 17 183 9C103 1 46 9 0 2Z" fill={waveColor} />
      </svg>
    </header>
  );
};
