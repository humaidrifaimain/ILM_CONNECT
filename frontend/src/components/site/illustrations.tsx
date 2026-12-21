/**
 * Ilmbit spot illustrations. One flat style, one palette, drawn in code.
 * Every illustration is decorative (aria-hidden); the copy next to it carries the meaning.
 */

export const ink = {
  deep: '#0E2A22',
  green: '#095F46',
  greenSoft: '#3E8E72',
  gold: '#EAD08A',
  goldDeep: '#C9A44B',
  sky: '#9CCFEA',
  skySoft: '#D7EEF9',
  peach: '#F6A982',
  peachSoft: '#FFE1CF',
  cream: '#FFF9EF',
  white: '#FFFFFF',
} as const;

const amiri = 'var(--font-amiri), Amiri, serif';

type Props = { className?: string };

function star(cx: number, cy: number, outer: number, inner: number, points = 5) {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / points) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join('L')}Z`;
}

function Sparkle({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return (
    <path
      d={`M${x} ${y - s} Q${x + s * 0.18} ${y - s * 0.18} ${x + s} ${y} Q${x + s * 0.18} ${y + s * 0.18} ${x} ${y + s} Q${x - s * 0.18} ${y + s * 0.18} ${x - s} ${y} Q${x - s * 0.18} ${y - s * 0.18} ${x} ${y - s}Z`}
      fill={fill}
    />
  );
}

function Block({ x, y, s, face, top, side, letter }: { x: number; y: number; s: number; face: string; top: string; side: string; letter: string }) {
  const d = s * 0.22;
  return (
    <g>
      <path d={`M${x + s} ${y} L${x + s + d} ${y - d} L${x + s + d} ${y + s - d} L${x + s} ${y + s}Z`} fill={side} />
      <path d={`M${x} ${y} L${x + d} ${y - d} L${x + s + d} ${y - d} L${x + s} ${y}Z`} fill={top} />
      <rect x={x} y={y} width={s} height={s} rx={5} fill={face} />
      <rect x={x + 6} y={y + 6} width={s - 12} height={s - 12} rx={3} fill="none" stroke={ink.white} strokeOpacity={0.55} strokeWidth={2} />
      <text x={x + s / 2} y={y + s * 0.7} textAnchor="middle" fontFamily={amiri} fontSize={s * 0.56} fill={ink.deep}>
        {letter}
      </text>
    </g>
  );
}

/** Three toy blocks with Arabic letters. */
export function LetterBlocks({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 180 160" className={className} aria-hidden="true">
      <ellipse cx="90" cy="152" rx="76" ry="6" fill={ink.deep} opacity="0.08" />
      <Block x={20} y={88} s={60} face={ink.gold} top="#F4E3B4" side={ink.goldDeep} letter="ب" />
      <Block x={86} y={88} s={60} face={ink.sky} top="#C6E5F5" side="#6FB3D9" letter="ت" />
      <Block x={53} y={28} s={60} face={ink.peach} top="#FBC9AE" side="#DE8A62" letter="ا" />
      <Sparkle x={160} y={36} s={9} fill={ink.gold} />
      <Sparkle x={22} y={50} s={6} fill={ink.green} />
    </svg>
  );
}

/** A medal with a star. */
export function Medal({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <path d="M58 18 L80 70 L62 78 L40 26Z" fill={ink.green} />
      <path d="M102 18 L80 70 L98 78 L120 26Z" fill={ink.greenSoft} />
      <circle cx="80" cy="100" r="44" fill={ink.goldDeep} />
      <circle cx="80" cy="97" r="44" fill={ink.gold} />
      <circle cx="80" cy="97" r="32" fill="none" stroke={ink.goldDeep} strokeWidth="3" strokeDasharray="1 7" strokeLinecap="round" />
      <path d={star(80, 98, 22, 10)} fill={ink.white} />
      <Sparkle x={138} y={64} s={8} fill={ink.white} />
      <Sparkle x={24} y={110} s={6} fill={ink.white} />
    </svg>
  );
}

/** A quiz card: "which one is Ta?" */
export function QuizCard({ className = '' }: Props) {
  const rows = [
    { letter: 'ب', y: 72, right: false },
    { letter: 'ت', y: 102, right: true },
    { letter: 'ث', y: 132, right: false },
  ];
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden="true">
      <rect x="22" y="14" width="156" height="150" rx="18" fill={ink.white} />
      <rect x="40" y="30" width="72" height="9" rx="4.5" fill={ink.deep} opacity="0.85" />
      <rect x="40" y="45" width="48" height="7" rx="3.5" fill={ink.deep} opacity="0.2" />
      <circle cx="152" cy="40" r="14" fill={ink.gold} />
      <text x="152" y="46" textAnchor="middle" fontFamily="var(--font-bricolage), sans-serif" fontWeight="700" fontSize="17" fill={ink.deep}>?</text>
      {rows.map((row) => (
        <g key={row.letter}>
          <rect x="36" y={row.y - 12} width="128" height="24" rx="12" fill={row.right ? ink.green : ink.cream} />
          <text x="58" y={row.y + 6} textAnchor="middle" fontFamily={amiri} fontSize="20" fill={row.right ? ink.white : ink.deep}>{row.letter}</text>
          {row.right ? (
            <path d={`M136 ${row.y} l5 5 l10 -10`} fill="none" stroke={ink.gold} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <circle cx="146" cy={row.y} r="6" fill="none" stroke={ink.deep} strokeOpacity="0.2" strokeWidth="2" />
          )}
        </g>
      ))}
    </svg>
  );
}

/** Memory-match game: two cards turned over. */
export function MatchGame({ className = '' }: Props) {
  const cards = [
    { x: 18, y: 20, open: 'ج' },
    { x: 74, y: 20 },
    { x: 130, y: 20 },
    { x: 18, y: 92 },
    { x: 74, y: 92, open: 'ج' },
    { x: 130, y: 92 },
  ];
  return (
    <svg viewBox="0 0 186 170" className={className} aria-hidden="true">
      {cards.map((c, i) => (
        <g key={i} transform={`rotate(${i % 2 === 0 ? -3 : 3} ${c.x + 19} ${c.y + 30})`}>
          <rect x={c.x} y={c.y} width="38" height="60" rx="8" fill={c.open ? ink.white : ink.green} />
          {c.open ? (
            <text x={c.x + 19} y={c.y + 40} textAnchor="middle" fontFamily={amiri} fontSize="28" fill={ink.green}>{c.open}</text>
          ) : (
            <path d={star(c.x + 19, c.y + 30, 9, 4)} fill={ink.gold} opacity="0.9" />
          )}
        </g>
      ))}
      <Sparkle x={170} y={14} s={7} fill={ink.white} />
    </svg>
  );
}

/** Tablet showing a live lesson. */
export function TabletLesson({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden="true">
      <rect x="14" y="14" width="192" height="142" rx="20" fill={ink.deep} />
      <rect x="26" y="26" width="168" height="118" rx="10" fill={ink.cream} />
      <text x="96" y="104" textAnchor="middle" fontFamily={amiri} fontSize="64" fill={ink.green}>ج</text>
      <rect x="138" y="36" width="46" height="46" rx="10" fill={ink.skySoft} />
      <circle cx="161" cy="54" r="9" fill={ink.peach} />
      <path d="M145 82 C145 68 177 68 177 82Z" fill={ink.green} />
      <circle cx="44" cy="44" r="5" fill="#E5534B" />
      <rect x="54" y="40" width="26" height="8" rx="4" fill={ink.deep} opacity="0.15" />
      <rect x="40" y="128" width="140" height="6" rx="3" fill={ink.deep} opacity="0.1" />
      <rect x="40" y="128" width="86" height="6" rx="3" fill={ink.gold} />
    </svg>
  );
}

/** A certificate with a seal: verified teachers. */
export function Certificate({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
      <rect x="16" y="18" width="168" height="120" rx="12" fill={ink.white} />
      <rect x="28" y="30" width="144" height="96" rx="6" fill="none" stroke={ink.gold} strokeWidth="2.5" />
      <text x="100" y="66" textAnchor="middle" fontFamily={amiri} fontSize="22" fill={ink.green}>إجازة</text>
      <rect x="54" y="80" width="92" height="6" rx="3" fill={ink.deep} opacity="0.18" />
      <rect x="66" y="94" width="68" height="6" rx="3" fill={ink.deep} opacity="0.12" />
      <path d="M140 118 L134 152 L146 144 L154 154 L156 120Z" fill={ink.green} />
      <circle cx="148" cy="116" r="20" fill={ink.goldDeep} />
      <circle cx="148" cy="114" r="20" fill={ink.gold} />
      <path d="M139 114 l6 6 l11 -12" fill="none" stroke={ink.deep} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Two speech bubbles: taught in clear English. */
export function SpeechBubbles({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
      <path d="M20 30 h104 a14 14 0 0 1 14 14 v40 a14 14 0 0 1 -14 14 h-70 l-20 18 v-18 h-14 a14 14 0 0 1 -14 -14 v-40 a14 14 0 0 1 14 -14Z" fill={ink.white} />
      <text x="72" y="74" textAnchor="middle" fontFamily="var(--font-bricolage), sans-serif" fontWeight="700" fontSize="26" fill={ink.deep}>Hello!</text>
      <path d="M86 78 h86 a12 12 0 0 1 12 12 v34 a12 12 0 0 1 -12 12 h-8 v16 l-18 -16 h-60 a12 12 0 0 1 -12 -12 v-34 a12 12 0 0 1 12 -12Z" fill={ink.green} />
      <text x="128" y="118" textAnchor="middle" fontFamily={amiri} fontSize="24" fill={ink.white}>مَرْحَبًا</text>
    </svg>
  );
}

/** Rising bars and a star: progress you can see. */
export function ProgressChart({ className = '' }: Props) {
  const bars = [34, 52, 46, 72, 96];
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
      <rect x="16" y="16" width="168" height="130" rx="16" fill={ink.white} />
      {bars.map((h, i) => (
        <rect key={i} x={38 + i * 26} y={128 - h} width="16" height={h} rx="5" fill={i === bars.length - 1 ? ink.green : ink.sky} />
      ))}
      <path d={star(150, 28, 15, 7)} fill={ink.gold} stroke={ink.goldDeep} strokeWidth="2" strokeLinejoin="round" />
      <rect x="30" y="134" width="140" height="3" rx="1.5" fill={ink.deep} opacity="0.12" />
    </svg>
  );
}

/** Calendar with two lessons booked. */
export function Calendar({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
      <rect x="24" y="22" width="152" height="124" rx="16" fill={ink.white} />
      <path d="M24 38 a16 16 0 0 1 16 -16 h120 a16 16 0 0 1 16 16 v14 h-152Z" fill={ink.peach} />
      <rect x="56" y="12" width="8" height="22" rx="4" fill={ink.deep} />
      <rect x="136" y="12" width="8" height="22" rx="4" fill={ink.deep} />
      {Array.from({ length: 12 }).map((_, i) => {
        const cx = 50 + (i % 4) * 33;
        const cy = 76 + Math.floor(i / 4) * 24;
        const booked = i === 1 || i === 6;
        return booked ? (
          <circle key={i} cx={cx} cy={cy} r="10" fill={ink.green} />
        ) : (
          <circle key={i} cx={cx} cy={cy} r="4" fill={ink.deep} opacity="0.15" />
        );
      })}
    </svg>
  );
}

/** Open Qur'an on a modern stand. */
export function OpenBook({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
      <path d="M50 150 L100 96 L150 150" fill="none" stroke={ink.goldDeep} strokeWidth="9" strokeLinecap="round" />
      <path d="M100 52 C76 40 46 40 22 48 V112 C46 104 76 104 100 116Z" fill={ink.white} />
      <path d="M100 52 C124 40 154 40 178 48 V112 C154 104 124 104 100 116Z" fill={ink.cream} />
      <path d="M100 52 V116" stroke={ink.deep} strokeOpacity="0.15" strokeWidth="2" />
      {[62, 74, 86].map((y) => (
        <g key={y}>
          <rect x="36" y={y} width="50" height="4" rx="2" fill={ink.green} opacity="0.55" />
          <rect x="114" y={y} width="50" height="4" rx="2" fill={ink.green} opacity="0.55" />
        </g>
      ))}
      <Sparkle x={100} y={22} s={10} fill={ink.gold} />
    </svg>
  );
}

/** Twenty seats, one child heard. */
export function ClassroomSeats({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true">
      {Array.from({ length: 20 }).map((_, i) => {
        const cx = 28 + (i % 5) * 36;
        const cy = 26 + Math.floor(i / 5) * 36;
        const me = i === 12;
        return <circle key={i} cx={cx} cy={cy} r={me ? 13 : 11} fill={me ? ink.peach : ink.deep} opacity={me ? 1 : 0.13} />;
      })}
    </svg>
  );
}

/** A phone with a teacher's note arriving after class. */
export function PhoneNote({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <rect x="44" y="10" width="72" height="140" rx="16" fill={ink.deep} />
      <rect x="50" y="22" width="60" height="116" rx="9" fill={ink.cream} />
      <rect x="70" y="15" width="20" height="3.5" rx="1.75" fill={ink.white} opacity="0.35" />
      <circle cx="62" cy="38" r="7" fill={ink.gold} />
      <rect x="73" y="34" width="26" height="4" rx="2" fill={ink.deep} opacity="0.6" />
      <rect x="73" y="41" width="16" height="3.5" rx="1.75" fill={ink.deep} opacity="0.2" />
      <path d="M56 56 h42 a6 6 0 0 1 6 6 v24 a6 6 0 0 1 -6 6 h-36 a6 6 0 0 1 -6 -6 v-30 z" fill={ink.green} />
      <rect x="62" y="64" width="34" height="4.5" rx="2.25" fill={ink.white} />
      <rect x="62" y="73" width="26" height="4.5" rx="2.25" fill={ink.white} opacity="0.7" />
      <path d="M84 84 l3 3 l6 -6" fill="none" stroke={ink.gold} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="56" y="100" width="40" height="18" rx="6" fill={ink.white} />
      <path d={star(66, 109, 5, 2.2)} fill={ink.goldDeep} />
      <path d={star(76, 109, 5, 2.2)} fill={ink.goldDeep} />
      <path d={star(86, 109, 5, 2.2)} fill={ink.goldDeep} />
      <circle cx="122" cy="34" r="14" fill={ink.peach} />
      <text x="122" y="40" textAnchor="middle" fontFamily="var(--font-bricolage), sans-serif" fontWeight="700" fontSize="16" fill={ink.white}>1</text>
    </svg>
  );
}

/** A teacher card with five stars from the student. */
export function TeacherRating({ className = '' }: Props) {
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true">
      <rect x="18" y="20" width="124" height="120" rx="20" fill={ink.white} />
      <circle cx="80" cy="62" r="26" fill={ink.skySoft} />
      <path d="M80 44 c-9 0 -15 7 -15 16 c0 4 1 7 3 9 h24 c2 -2 3 -5 3 -9 c0 -9 -6 -16 -15 -16z" fill={ink.green} />
      <circle cx="80" cy="62" r="9" fill={ink.peachSoft} />
      <path d="M62 86 c4 -8 11 -11 18 -11 s14 3 18 11z" fill={ink.green} />
      {[38, 59, 80, 101, 122].map((x) => (
        <path key={x} d={star(x, 112, 9, 4)} fill={ink.gold} stroke={ink.goldDeep} strokeWidth="1.5" strokeLinejoin="round" />
      ))}
      <Sparkle x={140} y={24} s={7} fill={ink.gold} />
    </svg>
  );
}
