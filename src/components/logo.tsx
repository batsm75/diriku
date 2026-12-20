export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      <defs>
        <linearGradient id="diriku-mark" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2E6E57" />
          <stop offset="1" stopColor="#12352B" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill="url(#diriku-mark)" />
      <rect
        x="0.75"
        y="0.75"
        width="46.5"
        height="46.5"
        rx="13.25"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />
      {/* tunas: dua daun memeluk satu titik api kecil */}
      <path
        d="M24 34c0-7 4.4-12.4 11-14-1 7.6-5 12.6-11 14Z"
        fill="#B9DCC9"
        fillOpacity="0.92"
      />
      <path
        d="M24 34c0-7-4.4-12.4-11-14 1 7.6 5 12.6 11 14Z"
        fill="#7FC8A0"
        fillOpacity="0.75"
      />
      <path
        d="M24 34V22"
        stroke="#EAF2EC"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="15.5" r="3.4" fill="#E9A23B" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span
        className="display text-[1.35rem] leading-none"
        style={{ letterSpacing: "-0.03em" }}
      >
        Diriku
      </span>
    </span>
  );
}
