/**
 * Loader shown while a page is on its way. An eight-point star fills up with gold
 * like water rising, around a cream disc holding "علم" (ilm, knowledge).
 * CSS-only, so it renders straight from the server with no extra script.
 */
export function PageLoader({ label = 'Getting your page ready' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[70vh] w-full flex-col items-center justify-center bg-[#FFF7E8] px-6">
      <div className="ilm-loader-pop relative h-[120px] w-[120px]">
        <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
          <defs>
            <clipPath id="ilm-loader-star">
              <rect x="22" y="22" width="76" height="76" rx="8" />
              <rect x="22" y="22" width="76" height="76" rx="8" transform="rotate(45 60 60)" />
            </clipPath>
          </defs>
          <g clipPath="url(#ilm-loader-star)">
            {/* Empty star */}
            <rect width="120" height="120" fill="#095F46" />
            {/* Rising gold, with a soft wave on top */}
            <g className="ilm-loader-rise">
              <path
                className="ilm-loader-wave"
                d="M-120 14 Q-90 4 -60 14 T0 14 T60 14 T120 14 T180 14 T240 14 V140 H-120 Z"
                fill="#EAD08A"
              />
            </g>
          </g>
          {/* Centre disc */}
          <circle cx="60" cy="60" r="25" fill="#FFF7E8" />
        </svg>
        <span
          className="absolute inset-0 flex items-center justify-center pb-1 text-[22px] font-bold leading-none text-[#095F46]"
          style={{ fontFamily: 'var(--font-amiri), "Amiri", "Noto Naskh Arabic", serif' }}
          aria-hidden="true"
        >
          علم
        </span>
      </div>

      <p className="mt-6 flex items-center gap-2 font-bricolage text-[16px] font-bold text-[#04241B]">
        {label}
        <span className="flex items-end gap-1" aria-hidden="true">
          <span className="ilm-loader-dot h-1.5 w-1.5 rounded-full bg-[#095F46]" />
          <span className="ilm-loader-dot h-1.5 w-1.5 rounded-full bg-[#EAD08A] [animation-delay:0.15s]" />
          <span className="ilm-loader-dot h-1.5 w-1.5 rounded-full bg-[#F4A97F] [animation-delay:0.3s]" />
        </span>
      </p>
    </div>
  );
}
