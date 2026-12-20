import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const IconCompass = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.5 8.5 13.7 13.7 8.5 15.5l1.8-5.2L15.5 8.5Z" />
  </svg>
);

export const IconCalendar = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" />
    <path d="M8.5 14.5l2.2 2.2 4.3-4.6" />
  </svg>
);

export const IconFlame = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M12 3.5c.6 3-1.7 4.4-3.4 6.3C6.7 11.9 6 13.7 6 15.6 6 18.7 8.7 21 12 21s6-2.3 6-5.4c0-2.6-1.4-4.4-2.8-6.1-.5 1-1.3 1.7-2.3 2.1.6-2.8-.2-6.1-2.9-8.1Z" />
  </svg>
);

export const IconQuote = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M9.5 6.5C7 7.7 5.5 10 5.5 13v4.5h5V12H8.4c.2-1.6 1-2.7 2.6-3.4l-1.5-2.1ZM19 6.5c-2.5 1.2-4 3.5-4 6.5v4.5h5V12h-2.1c.2-1.6 1-2.7 2.6-3.4L19 6.5Z" />
  </svg>
);

export const IconChat = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M20.5 12c0 4.1-3.8 7.4-8.5 7.4-1.2 0-2.4-.2-3.4-.6L4 20.5l1.4-3.9C4.2 15.4 3.5 13.8 3.5 12c0-4.1 3.8-7.4 8.5-7.4s8.5 3.3 8.5 7.4Z" />
    <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" strokeWidth="2.4" />
  </svg>
);

export const IconShield = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M12 3.5 5 6v5.5c0 4.3 2.9 7.4 7 9 4.1-1.6 7-4.7 7-9V6l-7-2.5Z" />
    <path d="M9.2 12.2l2 2 3.6-4" />
  </svg>
);

export const IconMoon = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M20 14.5A8.3 8.3 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
    <path d="M15.5 4.5v2M14.5 5.5h2" />
  </svg>
);

export const IconChart = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M4 19.5h16" />
    <path d="M6.5 16V9.5M11 16V5.5M15.5 16v-4M20 16V8" />
  </svg>
);

export const IconDownload = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M12 4v10.5M8 11l4 4 4-4" />
    <path d="M4.5 17.5v1a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1" />
  </svg>
);

export const IconOffline = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M3 8.5c2.3-1.8 5.1-2.8 8-2.8 1.4 0 2.7.2 4 .7M20.4 10.6c.5.4.9.8 1.3 1.4M6.5 12.4c.8-.7 1.8-1.3 2.8-1.7" />
    <path d="M10.8 15.6a3 3 0 0 1 4.2-.4" />
    <path d="M3.5 3.5l17 17" />
  </svg>
);

export const IconClock = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const IconHeart = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M12 19.5s-7-4.3-7-9.3A4 4 0 0 1 12 7.6a4 4 0 0 1 7 2.6c0 5-7 9.3-7 9.3Z" />
  </svg>
);

export const IconSpark = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M12 4.5c.7 3.4 2.6 5.3 6 6-3.4.7-5.3 2.6-6 6-.7-3.4-2.6-5.3-6-6 3.4-.7 5.3-2.6 6-6Z" />
    <path d="M18.5 15.5c.3 1.4 1.1 2.2 2.5 2.5-1.4.3-2.2 1.1-2.5 2.5-.3-1.4-1.1-2.2-2.5-2.5 1.4-.3 2.2-1.1 2.5-2.5Z" />
  </svg>
);

export const IconPhone = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" {...base} {...p}>
    <path d="M7 3.5h3l1.4 4-2 1.5a11.5 11.5 0 0 0 5.6 5.6l1.5-2 4 1.4v3c0 1.1-.9 2-2 2C10.6 19 5 13.4 5 5.5c0-1.1.9-2 2-2Z" />
  </svg>
);
