/** Shared 24px stroke icon set — one source of truth for every glyph in the app. */

type IconProps = { className?: string };

function Base({ className = "h-5 w-5", d }: IconProps & { d: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export const IconGauge = (p: IconProps) => <Base {...p} d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 12l4-4M12 12v.01" />;
export const IconBolt = (p: IconProps) => <Base {...p} d="M13 2L4.5 13.5H11l-1 8.5L18.5 10.5H12l1-8.5z" />;
export const IconShield = (p: IconProps) => <Base {...p} d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />;
export const IconGenerator = (p: IconProps) => <Base {...p} d="M4 8h16v10a2 2 0 01-2 2H6a2 2 0 01-2-2V8zM8 8V5a2 2 0 012-2h4a2 2 0 012 2v3M9 13h6M12 13v4" />;
export const IconReport = (p: IconProps) => <Base {...p} d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM14 2v6h6M8 13h8M8 17h5" />;
export const IconDownload = (p: IconProps) => <Base {...p} d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16" />;
export const IconPlus = (p: IconProps) => <Base {...p} d="M12 5v14M5 12h14" />;
export const IconTrash = (p: IconProps) => <Base {...p} d="M4 7h16M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M6 7l1 13a1 1 0 001 1h8a1 1 0 001-1l1-13M10 11v6M14 11v6" />;
export const IconArrowLeft = (p: IconProps) => <Base {...p} d="M19 12H5m0 0l6-6m-6 6l6 6" />;
export const IconClock = (p: IconProps) => <Base {...p} d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2" />;
export const IconFuel = (p: IconProps) => <Base {...p} d="M4 20V5a2 2 0 012-2h6a2 2 0 012 2v15M3 20h12M7 8h4M14 9h3a2 2 0 012 2v5a1.5 1.5 0 003 0v-6l-2.5-3" />;
export const IconMenu = (p: IconProps) => <Base {...p} d="M4 6h16M4 12h16M4 18h16" />;
export const IconClose = (p: IconProps) => <Base {...p} d="M18 6L6 18M6 6l12 12" />;
export const IconLogout = (p: IconProps) => <Base {...p} d="M15 17l5-5-5-5M20 12H9M12 3H6a1 1 0 00-1 1v16a1 1 0 001 1h6" />;
export const IconCheck = (p: IconProps) => <Base {...p} d="M20 6L9 17l-5-5" />;
export const IconWarning = (p: IconProps) => <Base {...p} d="M12 9v5m0 3v.01M10.3 3.9L2.4 17.1A1.9 1.9 0 004 20h16a1.9 1.9 0 001.6-2.9L13.7 3.9a1.9 1.9 0 00-3.4 0z" />;
export const IconUsers = (p: IconProps) => <Base {...p} d="M17 20v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM22 20v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8" />;
export const IconSolar = (p: IconProps) => <Base {...p} d="M12 3v2M5.6 5.6l1.4 1.4M3 12h2M18.4 5.6L17 7M21 12h-2M12 16a4 4 0 100-8 4 4 0 000 8zM4 21h16" />;
export const IconBattery = (p: IconProps) => <Base {...p} d="M3 8h14a1 1 0 011 1v6a1 1 0 01-1 1H3a1 1 0 01-1-1V9a1 1 0 011-1zM21 11v2M6 11v2M10 11v2" />;
