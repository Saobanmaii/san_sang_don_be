import React from 'react';
import type { GenderTheme } from '../types';

export interface ThemeTokens {
  blobMain: string;
  blobSecondary: string;
  blobSoft: string;
  primary: string;
  primaryText: string;
  secondary: string;
  accentMauve: string;
  tiltedGradientA: string;
  tiltedGradientB: string;
  ctaGradient: string;
  activeCircle: string;
  labelColor: string;
}

export function getThemeTokens(gender: GenderTheme): ThemeTokens {
  if (gender === 'BOY') {
    return {
      blobMain: '#A8D1E7',
      blobSecondary: '#FFBFC5',
      blobSoft: '#E3F3FC',
      primary: '#72B2D6',
      primaryText: '#3B7EA3',
      secondary: '#EB8DB5',
      accentMauve: '#D4A3C4',
      tiltedGradientA: 'linear-gradient(135deg, #A8D1E7 0%, #FFBFC5 55%, #D4A3C4 100%)',
      tiltedGradientB: 'linear-gradient(135deg, #D4A3C4 0%, #A8D1E7 60%, #FFBFC5 100%)',
      ctaGradient: 'linear-gradient(90deg, #74B5D9 0%, #9CCAE4 55%, #EB8DB5 100%)',
      activeCircle: '#A8D1E7',
      labelColor: '#4B8FB5',
    };
  }
  if (gender === 'GIRL') {
    return {
      blobMain: '#EB8DB5',
      blobSecondary: '#A8D1E7',
      blobSoft: '#FFE8F0',
      primary: '#EB8DB5',
      primaryText: '#C95A8A',
      secondary: '#A8D1E7',
      accentMauve: '#D4A3C4',
      tiltedGradientA: 'linear-gradient(135deg, #FFBFC5 0%, #EB8DB5 50%, #A8D1E7 100%)',
      tiltedGradientB: 'linear-gradient(135deg, #A8D1E7 0%, #FFBFC5 55%, #D4A3C4 100%)',
      ctaGradient: 'linear-gradient(90deg, #EB8DB5 0%, #F4A9C7 60%, #99C9E3 100%)',
      activeCircle: '#EB8DB5',
      labelColor: '#D46696',
    };
  }
  // MIX (Pha Hồng & Xanh Nước Biển hài hòa)
  return {
    blobMain: '#EB8DB5',
    blobSecondary: '#A8D1E7',
    blobSoft: '#FFF0F5',
    primary: '#EB8DB5',
    primaryText: '#C95A8A',
    secondary: '#7BB8D8',
    accentMauve: '#D4A3C4',
    tiltedGradientA: 'linear-gradient(135deg, #FFBFC5 0%, #A8D1E7 55%, #D4A3C4 100%)',
    tiltedGradientB: 'linear-gradient(135deg, #A8D1E7 0%, #D4A3C4 55%, #FFBFC5 100%)',
    ctaGradient: 'linear-gradient(90deg, #EB8DB5 0%, #D4A3C4 48%, #85C0DF 100%)',
    activeCircle: '#D4A3C4',
    labelColor: '#CE6593',
  };
}

/* ==================== BALOOM CHUBBY HAND-DRAWN NURSERY ICONS (ZERO EMOJI) ==================== */

export const IconHomeBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 12.2 14 4.5l9.5 7.7V21a2.5 2.5 0 0 1-2.5 2.5H7A2.5 2.5 0 0 1 4.5 21v-8.8Z" />
  </svg>
);

export const IconHeartPlusBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22.2 16.3c1.8-1.8 3.3-3.8 3.3-6.4a6.2 6.2 0 0 0-6.2-6.2c-2.2 0-3.9.9-5.3 2.6-1.4-1.7-3.1-2.6-5.3-2.6A6.2 6.2 0 0 0 2.5 9.9c0 2.6 1.5 4.6 3.3 6.4L14 24l8.2-7.7Z" />
    <path d="M14 9.5v5.5" />
    <path d="M11.2 12.2h5.6" />
  </svg>
);

export const IconSproutHandBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 15.5V7" />
    <path d="M14 9.5c-3 0-5.2-2.2-5.2-5.2 3 0 5.2 2.2 5.2 5.2Z" />
    <path d="M14 11.8c3 0 5.2-2.2 5.2-5.2-3 0-5.2 2.2-5.2 5.2Z" />
    <path d="M4.5 19.5c2.6-1.2 6.2-1.1 9.5 0s6.2 1.2 9.5-1.1c0 3.6-4.4 5.8-9.5 5.8s-9.5-1.4-9.5-4.7Z" />
  </svg>
);

export const IconCube3DBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 4 23 8.8v10.4L14 24l-9-4.8V8.8L14 4Z" />
    <path d="M5 8.8 14 13.6l9-4.8" />
    <path d="M14 13.6V24" />
  </svg>
);

export const IconFirstAidBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="7" width="20" height="16" rx="5" />
    <path d="M10 7V5.5A2.5 2.5 0 0 1 12.5 3h3A2.5 2.5 0 0 1 18 5.5V7" />
    <path d="M14 11.5v7" />
    <path d="M10.5 15h7" />
  </svg>
);

export const IconBottleBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11.5 3h5l.8 3.2h-6.6L11.5 3Z" />
    <rect x="8" y="6.2" width="12" height="3.2" rx="1.5" />
    <path d="M8.5 9.4h11v11.6a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4V9.4Z" />
    <path d="M11.5 14h5" />
    <path d="M11.5 18h3.5" />
  </svg>
);

export const IconMoonBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21.5 16.8A8.5 8.5 0 0 1 11.2 6.5a8.5 8.5 0 1 0 10.3 10.3Z" />
    <path d="M18.5 5.5h3.5l-3.5 4h3.5" />
  </svg>
);

export const IconChatBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 14c0 4.4-4 8-9 8-1.4 0-2.8-.3-4-.8L5 22.8l1.4-3.7A7.5 7.5 0 0 1 5 14c0-4.4 4-8 9-8s9 3.6 9 8Z" />
    <circle cx="10.5" cy="14" r="1" fill="currentColor" />
    <circle cx="14" cy="14" r="1" fill="currentColor" />
    <circle cx="17.5" cy="14" r="1" fill="currentColor" />
  </svg>
);

export const IconSunDropBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="14" cy="14" r="4.5" />
    <path d="M14 4v2.5M14 21.5V24M4 14h2.5M21.5 14H24M6.9 6.9l1.8 1.8M19.3 19.3l1.8 1.8M21.1 6.9l-1.8 1.8M8.7 19.3l-1.8 1.8" />
  </svg>
);

export const IconSoundWaveBaloom: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4" />
  </svg>
);

export const IconPhoneCallBaloom: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
  </svg>
);

export const IconVrHeadsetBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="8" width="22" height="12" rx="5" />
    <path d="M10.5 20l2-3.2a1.8 1.8 0 0 1 3 0l2 3.2" />
    <circle cx="9.5" cy="14" r="2" />
    <circle cx="18.5" cy="14" r="2" />
  </svg>
);

export const IconBowlBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 14h19a9.5 9.5 0 0 1-19 0Z" />
    <path d="M9.5 23.5h9" />
    <path d="M10.5 9.5c0-1.6 1-2.4 1-4" />
    <path d="M14.5 9.5c0-1.6 1-2.4 1-4" />
    <path d="M18.5 9.5c0-1.6 1-2.4 1-4" />
  </svg>
);

export const IconBagBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6.5 10.5h15l1.3 11.2a2.5 2.5 0 0 1-2.5 2.8H7.7a2.5 2.5 0 0 1-2.5-2.8l1.3-11.2Z" />
    <path d="M10.2 10.5V8.2a3.8 3.8 0 0 1 7.6 0v2.3" />
    <path d="M11.5 15.5h5" />
  </svg>
);

export const IconSosSirenBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 19v-5a6 6 0 0 1 12 0v5" />
    <rect x="5.5" y="19" width="17" height="4" rx="2" />
    <path d="M14 3.5v2.2M5.5 7.5l1.6 1.5M22.5 7.5l-1.6 1.5" />
    <path d="M14 11.5v3.5M12.2 13.2h3.6" />
  </svg>
);

export const IconStudyBookBaloom: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 7.5A3 3 0 0 1 7.5 4.5H13a2 2 0 0 1 1 .3 2 2 0 0 1 1-.3h5.5a3 3 0 0 1 3 3V21a1.5 1.5 0 0 1-1.5 1.5H15a2 2 0 0 0-1 .5 2 2 0 0 0-1-.5H6A1.5 1.5 0 0 1 4.5 21V7.5Z" />
    <path d="M14 5v16.5" />
    <path d="M8 10h3.5M8 14h3.5M16.5 10H20M16.5 14H20" />
  </svg>
);

/* ==================== NURSERY ART ILLUSTRATIONS (BALOOM CASE STUDY STYLE) ==================== */

export const BabyBunnySticker: React.FC<{ gender: GenderTheme; className?: string }> = ({
  gender,
  className = 'w-16 h-16',
}) => {
  const onesie = gender === 'BOY' ? '#A8D1E7' : '#EB8DB5';
  const bg = gender === 'BOY' ? '#E8F5FC' : '#FFF0F5';
  return (
    <svg className={className} viewBox="0 0 90 90">
      <path d="M14,48 C8,22 30,8 52,12 C74,16 86,32 82,56 C78,80 54,86 34,82 C14,78 20,74 14,48 Z" fill={bg} />
      <ellipse cx="50" cy="64" rx="20" ry="15" fill={onesie} />
      <circle cx="52" cy="38" r="17" fill="#FCD5C5" />
      <path d="M50,22 Q54,16 58,23 Q53,27 51,23" fill="none" stroke="#4A353B" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M46,37 Q49,34 51,37" fill="none" stroke="#4A353B" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="59" cy="37" r="1.9" fill="#4A353B" />
      <circle cx="44" cy="41" r="3.2" fill="#F497B6" opacity="0.6" />
      <circle cx="62" cy="41" r="3.2" fill="#F497B6" opacity="0.6" />
      <path d="M51,42 Q53.5,45.5 57,42" fill="none" stroke="#D96B8A" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M26,22 C22,10 30,8 32,24" fill="#FFFFFF" stroke="#B6C4D0" strokeWidth="1.5" />
      <path d="M34,23 C35,10 42,12 39,25" fill="#FFFFFF" stroke="#B6C4D0" strokeWidth="1.5" />
      <circle cx="32" cy="38" r="11.5" fill="#FFFFFF" stroke="#B6C4D0" strokeWidth="1.5" />
      <ellipse cx="31" cy="58" rx="11.5" ry="13.5" fill="#FFFFFF" stroke="#B6C4D0" strokeWidth="1.5" />
      <circle cx="32" cy="39" r="1.7" fill="#EB8DB5" />
      <path d="M42,51 C33,49 29,54 36,59" fill={onesie} stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};

export const TeddyBearNurseryArt: React.FC<{ gender: GenderTheme; className?: string }> = ({
  gender,
  className = 'w-44 h-36',
}) => {
  const bearMain = gender === 'BOY' ? '#95C6E0' : '#F29AC0';
  const bearEar = gender === 'BOY' ? '#6FA8C7' : '#EB8DB5';
  const belly = gender === 'BOY' ? '#FFE8F0' : '#D9EFFA';
  const bowDot = gender === 'BOY' ? '#EB8DB5' : '#A8D1E7';

  return (
    <svg className={className} viewBox="0 0 240 175">
      <path d="M36,94 C16,50 68,16 118,24 C168,32 218,18 214,72 C210,126 182,154 118,154 C54,154 56,138 36,94 Z" fill="#FFE8F0" />
      <path d="M142,22 C188,16 224,48 210,92 C196,136 154,118 134,85 C114,52 98,28 142,22 Z" fill="#DAF0FB" opacity="0.8" />
      <ellipse cx="115" cy="154" rx="72" ry="11" fill="#E8C6D8" opacity="0.55" />

      {/* Hand-drawn floating 3D toy cubes */}
      <g transform="translate(18,82) rotate(-12)" stroke="#3D353B" strokeWidth="1.3" strokeLinejoin="round">
        <polygon points="0,10 14,2 28,10 14,18" fill="#F2FAFF" />
        <polygon points="0,10 14,18 14,34 0,26" fill="#C7E6F8" />
        <polygon points="28,10 14,18 14,34 28,26" fill="#A8D1E7" />
      </g>
      <g transform="translate(178,18) rotate(10)" stroke="#3D353B" strokeWidth="1.3" strokeLinejoin="round">
        <polygon points="0,9 15,1 30,9 15,17" fill="#FFF7FA" />
        <polygon points="0,9 15,17 15,34 0,26" fill="#FFD6E2" />
        <polygon points="30,9 15,17 15,34 30,26" fill="#FFBFC5" />
      </g>

      <path d="M52,24 L54,29 L59,31 L54,33 L52,38 L50,33 L45,31 L50,29 Z" fill="#A8D1E7" />
      <circle cx="46" cy="52" r="3.5" fill="none" stroke="#6CA9C9" strokeWidth="1.4" />
      <circle cx="164" cy="48" r="3.2" fill="none" stroke="#EB8DB5" strokeWidth="1.4" />

      {/* Cute Nursery Plant */}
      <g transform="translate(160,92)">
        <path d="M18,28 C18,12 26,2 26,2 C26,2 32,14 24,28" fill="#A8D1E7" stroke="#332C30" strokeWidth="1.3" />
        <path d="M15,28 C6,16 4,6 4,6 C4,6 16,12 18,26" fill="#EB8DB5" stroke="#332C30" strokeWidth="1.3" />
        <polygon points="4,28 32,28 28,52 8,52" fill="#FFFFFF" stroke="#332C30" strokeWidth="1.4" strokeLinejoin="round" />
      </g>

      {/* Stitched Teddy Bear */}
      <g transform="translate(62,32)">
        <circle cx="20" cy="20" r="13" fill={bearEar} stroke="#332C30" strokeWidth="1.5" />
        <circle cx="20" cy="20" r="6.8" fill="#FFFFFF" opacity="0.55" />
        <circle cx="72" cy="18" r="13" fill={bearEar} stroke="#332C30" strokeWidth="1.5" />
        <circle cx="72" cy="18" r="6.8" fill="#FFFFFF" opacity="0.55" />
        <ellipse cx="46" cy="84" rx="28" ry="32" fill={bearMain} stroke="#332C30" strokeWidth="1.5" />
        <ellipse cx="46" cy="88" rx="16" ry="19" fill={belly} stroke="#7A8D9A" strokeWidth="1.2" strokeDasharray="3,2" />
        <path d="M22,64 C8,74 10,98 22,102 C30,104 32,86 28,74" fill={bearEar} stroke="#332C30" strokeWidth="1.5" />
        <path d="M70,64 C84,74 82,98 70,102 C62,104 60,86 64,74" fill={bearEar} stroke="#332C30" strokeWidth="1.5" />
        <circle cx="46" cy="36" r="26" fill={bearMain} stroke="#332C30" strokeWidth="1.5" />
        <path d="M45,11 C47,18 46,24 46,28" stroke="#332C30" strokeWidth="1.2" strokeDasharray="2,2" />
        <ellipse cx="46" cy="43" rx="10" ry="7.5" fill="#FFF7FA" stroke="#332C30" strokeWidth="1.3" />
        <ellipse cx="46" cy="40" rx="3.5" ry="2.5" fill="#332C30" />
        <path d="M46,43 L46,47 M42,47 Q46,50 50,47" fill="none" stroke="#332C30" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="35" cy="34" r="2.3" fill="#332C30" />
        <circle cx="57" cy="34" r="2.3" fill="#332C30" />
        <polygon points="46,61 33,55 35,67" fill="#2F272E" stroke="#332C30" strokeWidth="1.2" />
        <polygon points="46,61 59,55 57,67" fill="#2F272E" stroke="#332C30" strokeWidth="1.2" />
        <path d="M46,61 L39,76 M46,61 L52,76" stroke="#2F272E" strokeWidth="4" strokeLinecap="round" />
        <circle cx="46" cy="61" r="3.4" fill={bowDot} stroke="#332C30" strokeWidth="1.2" />
        <ellipse cx="22" cy="108" rx="13" ry="15" fill={bearEar} stroke="#332C30" strokeWidth="1.5" />
        <ellipse cx="22" cy="109" rx="8" ry="9.5" fill={bowDot} stroke="#332C30" strokeWidth="1.2" />
        <ellipse cx="70" cy="108" rx="13" ry="15" fill={bearEar} stroke="#332C30" strokeWidth="1.5" />
        <ellipse cx="70" cy="109" rx="8" ry="9.5" fill={bowDot} stroke="#332C30" strokeWidth="1.2" />
      </g>
    </svg>
  );
};

export const MomCribRainbowArt: React.FC<{ className?: string }> = ({ className = 'w-44 h-32' }) => (
  <svg className={className} viewBox="0 0 220 155">
    <path d="M32,86 C16,44 62,16 112,24 C162,32 204,26 198,78 C192,130 158,146 106,144 C54,142 48,128 32,86 Z" fill="#FCE2EC" />
    <path d="M26,64 C34,26 88,12 126,34 C164,56 196,44 188,88 C180,132 124,138 78,124 C32,110 18,102 26,64 Z" fill="#D9EFFA" opacity="0.65" />
    <path d="M88,28 A26,26 0 0,1 138,28" fill="none" stroke="#EB8DB5" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M92,31 A22,22 0 0,1 134,31" fill="none" stroke="#A8D1E7" strokeWidth="2.8" strokeLinecap="round" />
    <path d="M72,33 C66,33 64,27 69,25 C71,20 79,20 82,25 C87,26 86,33 80,33 Z" fill="#FFFFFF" stroke="#B8B0B5" strokeWidth="1.1" />
    <polygon points="144,18 146,23 152,23 147,27 149,32 144,29 139,32 141,27 136,23 142,23" fill="#EB8DB5" />
    <polygon points="134,34 135.5,37.5 139,37.5 136,40 137,43.5 134,41.5 131,43.5 132,40 129,37.5 132.5,37.5" fill="#A8D1E7" />

    <g stroke="#4A4248" strokeWidth="1.3" fill="none">
      <rect x="48" y="84" width="124" height="44" rx="3" fill="#FFFFFF" fillOpacity="0.82" />
      <rect x="52" y="108" width="116" height="10" fill="#FFBFC5" stroke="none" />
      <line x1="60" y1="84" x2="60" y2="128" /><line x1="72" y1="84" x2="72" y2="128" />
      <line x1="84" y1="84" x2="84" y2="128" /><line x1="96" y1="84" x2="96" y2="128" />
      <line x1="124" y1="84" x2="124" y2="128" /><line x1="136" y1="84" x2="136" y2="128" />
      <line x1="148" y1="84" x2="148" y2="128" /><line x1="160" y1="84" x2="160" y2="128" />
      <line x1="48" y1="78" x2="48" y2="138" strokeWidth="2.1" />
      <line x1="172" y1="78" x2="172" y2="138" strokeWidth="2.1" />
      <path d="M58,84 L58,52 Q58,42 70,42 L78,42" stroke="#332C30" strokeWidth="1.8" />
      <line x1="70" y1="42" x2="70" y2="58" />
      <polygon points="70,58 72,62 76,62 73,65 74,69 70,67 66,69 67,65 64,62 68,62" fill="#EB8DB5" stroke="none" />
    </g>

    <g transform="translate(88,36)">
      <path d="M22,6 C34,6 38,18 36,30 C34,42 42,48 36,56 C30,62 18,56 18,44 Z" fill="#2F292E" />
      <circle cx="20" cy="18" r="8.5" fill="#F7D5C8" stroke="#332C30" strokeWidth="1.3" />
      <path d="M12,30 C24,28 32,36 32,62 L10,62 C8,46 8,32 12,30 Z" fill="#A8D1E7" stroke="#332C30" strokeWidth="1.3" />
      <path d="M12,62 L15,104 L22,104 L24,62 L28,104 L34,104 L31,62 Z" fill="#EB8DB5" stroke="#332C30" strokeWidth="1.3" />
      <ellipse cx="10" cy="44" rx="11" ry="7.5" transform="rotate(-20 10 44)" fill="#FFFFFF" stroke="#332C30" strokeWidth="1.3" />
      <circle cx="4" cy="38" r="5" fill="#FFE0D4" stroke="#332C30" strokeWidth="1.2" />
    </g>
  </svg>
);
