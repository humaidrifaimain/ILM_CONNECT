// Small, accurate SVG flags. Emoji flags don't render on Windows, so we draw them.
import type { SVGProps } from 'react';

/** `cover` fills its box like a photo would (cropping the edges) instead of keeping its own shape. */
type FlagProps = SVGProps<SVGSVGElement> & { title?: string; cover?: boolean };

/** Points for a regular star centred on (cx, cy). */
function star(cx: number, cy: number, outer: number, points = 5, inner = outer * 0.4) {
  const step = Math.PI / points;
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + i * step;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

/** Union Jack drawn in a 60 x 30 box; `id` keeps clip paths unique per flag. */
function UnionJack({ id }: { id: string }) {
  return (
    <>
      <clipPath id={`${id}-s`}>
        <path d="M0,0 v30 h60 v-30 z" />
      </clipPath>
      <clipPath id={`${id}-t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <g clipPath={`url(#${id}-s)`}>
        <path d="M0,0 v30 h60 v-30 z" fill="#012169" />
        <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
        <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}-t)`} stroke="#C8102E" strokeWidth="4" />
        <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
        <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
      </g>
    </>
  );
}

function Frame({ viewBox, title, children, style, cover, anchor = 'xMidYMid', ...props }: FlagProps & { viewBox: string; anchor?: string }) {
  // Lock the flag's real proportions so a CSS height alone sizes it correctly,
  // or, with `cover`, fill the box and crop from `anchor` (the hoist side for flags with a canton)
  const [, , w, h] = viewBox.split(' ').map(Number);
  return (
    <svg
      viewBox={viewBox}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      preserveAspectRatio={cover ? `${anchor} slice` : undefined}
      style={cover ? { display: 'block', width: '100%', height: '100%', ...style } : { aspectRatio: `${w} / ${h}`, flexShrink: 0, ...style }}
      {...props}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}

export function FlagUAE(props: FlagProps) {
  return (
    <Frame viewBox="0 0 12 6" {...props}>
      <rect width="12" height="2" fill="#00732F" />
      <rect y="2" width="12" height="2" fill="#fff" />
      <rect y="4" width="12" height="2" fill="#000" />
      <rect width="3" height="6" fill="#FF0000" />
    </Frame>
  );
}

export function FlagQatar(props: FlagProps) {
  // White band with nine serrations, maroon field
  const h = 11;
  const step = h / 9;
  let d = 'M0,0 H8';
  for (let i = 0; i < 9; i++) {
    d += ` L11,${(i * step + step / 2).toFixed(3)} L8,${((i + 1) * step).toFixed(3)}`;
  }
  d += ' H0 Z';
  return (
    <Frame viewBox="0 0 28 11" {...props}>
      <rect width="28" height="11" fill="#8A1538" />
      <path d={d} fill="#fff" />
    </Frame>
  );
}

export function FlagUSA(props: FlagProps) {
  const stripes = Array.from({ length: 13 });
  const stars: [number, number][] = [];
  for (let row = 0; row < 9; row++) {
    const count = row % 2 === 0 ? 6 : 5;
    for (let col = 0; col < count; col++) {
      stars.push([row % 2 === 0 ? 0.633 + col * 1.267 : 1.267 + col * 1.267, 0.538 + row * 0.538]);
    }
  }
  return (
    <Frame viewBox="0 0 19 10" anchor="xMinYMid" {...props}>
      {stripes.map((_, i) => (
        <rect key={i} y={(i * 10) / 13} width="19" height={10 / 13} fill={i % 2 === 0 ? '#B22234' : '#fff'} />
      ))}
      <rect width="7.6" height={(10 * 7) / 13} fill="#3C3B6E" />
      {stars.map(([x, y], i) => (
        <polygon key={i} points={star(x, y, 0.22)} fill="#fff" />
      ))}
    </Frame>
  );
}

export function FlagUK(props: FlagProps) {
  return (
    <Frame viewBox="0 0 60 30" {...props}>
      <UnionJack id="flag-uk" />
    </Frame>
  );
}

export function FlagAustralia(props: FlagProps) {
  return (
    <Frame viewBox="0 0 60 30" anchor="xMinYMid" {...props}>
      <rect width="60" height="30" fill="#012169" />
      <g transform="scale(0.5)">
        <UnionJack id="flag-au" />
      </g>
      {/* Commonwealth Star */}
      <polygon points={star(15, 22.5, 4.2, 7, 1.9)} fill="#fff" />
      {/* Southern Cross */}
      <polygon points={star(45, 25, 2.1, 7, 0.95)} fill="#fff" />
      <polygon points={star(37.5, 13.4, 2.1, 7, 0.95)} fill="#fff" />
      <polygon points={star(45, 5.2, 2.1, 7, 0.95)} fill="#fff" />
      <polygon points={star(51.2, 11.7, 2.1, 7, 0.95)} fill="#fff" />
      <polygon points={star(47.6, 16.2, 1.2, 5, 0.5)} fill="#fff" />
    </Frame>
  );
}

export function FlagJapan(props: FlagProps) {
  return (
    <Frame viewBox="0 0 30 20" {...props}>
      <rect width="30" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#BC002D" />
    </Frame>
  );
}
