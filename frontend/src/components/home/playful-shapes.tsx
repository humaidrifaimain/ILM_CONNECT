'use client';

import type { CSSProperties, ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Brand palette: green and gold lead; cream, sky and peach are soft accents. */
export const palette = {
  green: '#095F46',
  deep: '#04241B',
  gold: '#EAD08A',
  goldDeep: '#C9A44B',
  cream: '#FFF7E8',
  sky: '#CDE9F7',
  skyDeep: '#7DBFE3',
  peach: '#FFD8C2',
  peachDeep: '#F29A6E',
} as const;

export const arabicFont: CSSProperties = { fontFamily: 'var(--font-amiri), "Amiri", serif' };

/** Path for an eight-point star (the khatim / rub el hizb silhouette). */
export function starPath(cx: number, cy: number, outer: number, inner = outer * 0.765) {
  const points: string[] = [];
  for (let i = 0; i < 16; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 8) * i - Math.PI / 2;
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${points.join('L')}Z`;
}

export function IslamicStar({
  size = 64,
  fill = palette.gold,
  stroke,
  className = '',
  children,
}: {
  size?: number;
  fill?: string;
  stroke?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={starPath(50, 50, 48)} fill={fill} stroke={stroke} strokeWidth={stroke ? 3 : 0} strokeLinejoin="round" />
      </svg>
      {children && <span className="relative">{children}</span>}
    </span>
  );
}

/** Tiled outline-star pattern for colour blocks. */
export function StarPattern({ id, color = palette.gold, opacity = 0.1, size = 76 }: { id: string; color?: string; opacity?: number; size?: number }) {
  const half = size / 2;
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ opacity }}>
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <path d={starPath(half, half, size * 0.2)} fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="2" fill={color} />
          <circle cx={size} cy="0" r="2" fill={color} />
          <circle cx="0" cy={size} r="2" fill={color} />
          <circle cx={size} cy={size} r="2" fill={color} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Soft wave that blends one colour block into the next. Place at the bottom of a relative section. */
export function Wave({ fill, className = '', variant = 1 }: { fill: string; className?: string; variant?: 1 | 2 }) {
  const d = variant === 1
    ? 'M0,46 C220,92 460,4 720,36 C980,68 1210,12 1440,42 L1440,90 L0,90 Z'
    : 'M0,30 C260,4 520,80 760,52 C1000,24 1220,70 1440,36 L1440,90 L0,90 Z';
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-[-1px] block h-[36px] w-full sm:h-[56px] lg:h-[72px] ${className}`}>
      <path d={d} fill={fill} />
    </svg>
  );
}

/** Gentle bobbing, switched off for people who prefer reduced motion. */
export function Float({
  children,
  className = '',
  delay = 0,
  distance = 9,
  duration = 5.5,
  rotate = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  duration?: number;
  rotate?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      style={{ rotate }}
      animate={reduce ? undefined : { y: [0, -distance, 0] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      {children}
    </motion.div>
  );
}

/** Slowly turning star, used as a quiet accent. */
export function SpinningStar({ size = 56, fill = palette.gold, className = '' }: { size?: number; fill?: string; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden="true"
      className={`inline-flex ${className}`}
      animate={reduce ? undefined : { rotate: 360 }}
      transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
    >
      <IslamicStar size={size} fill={fill} />
    </motion.span>
  );
}

/** Chunky "pressable" buttons, sentence case. */
const chunkyBase =
  'inline-flex items-center justify-center gap-2 rounded-full px-7 h-[54px] text-[15.5px] font-bold transition-all duration-150 hover:-translate-y-0.5 active:translate-y-[3px] focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60';

export const chunky = {
  green: `${chunkyBase} bg-[#095F46] text-white shadow-[0_5px_0_#04241B] hover:shadow-[0_7px_0_#04241B] active:shadow-[0_2px_0_#04241B] focus-visible:ring-[#EAD08A]/60`,
  gold: `${chunkyBase} bg-[#EAD08A] text-[#04241B] shadow-[0_5px_0_#B38D35] hover:shadow-[0_7px_0_#B38D35] active:shadow-[0_2px_0_#B38D35] focus-visible:ring-white/60`,
  white: `${chunkyBase} bg-white text-[#04241B] shadow-[0_5px_0_rgba(4,36,27,0.35)] active:shadow-[0_2px_0_rgba(4,36,27,0.35)] focus-visible:ring-[#EAD08A]/60`,
  peach: `${chunkyBase} bg-[#FFD8C2] text-[#04241B] shadow-[0_5px_0_#E0A98A] hover:shadow-[0_7px_0_#E0A98A] active:shadow-[0_2px_0_#E0A98A] focus-visible:ring-white/60`,
} as const;

export const h2 = 'font-bricolage text-[32px] sm:text-[42px] lg:text-[52px] font-bold tracking-tight leading-[1.12]';

/** Small section kicker: a little star and sentence-case words. */
export function Kicker({ children, tone = 'green' }: { children: ReactNode; tone?: 'green' | 'gold' }) {
  return (
    <p className={`inline-flex items-center gap-2 font-bricolage text-[16px] font-bold ${tone === 'gold' ? 'text-[#EAD08A]' : 'text-[#095F46]'}`}>
      <IslamicStar size={16} fill={tone === 'gold' ? palette.gold : palette.green} />
      {children}
    </p>
  );
}

/** A row that scrolls sideways on small screens and runs right to the screen edge. */
export const edgeScroll =
  '-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-5 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-8 sm:px-8';
