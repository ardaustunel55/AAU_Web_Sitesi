/* Bespoke duotone vector icons crafted for AAU Kurulum Asistanı Features */

const baseProps = (size) => ({
  width: size,
  height: size,
  viewBox: '0 0 32 32',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': 'true',
  focusable: 'false',
});

/* 1. WinGet Batch App Installer — Isometric package cube + install check badge */
export function IconAppInstaller({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <path
        d="M15.2 4.3a1.6 1.6 0 0 1 1.6 0l8.2 4.6a1.6 1.6 0 0 1 .8 1.4v7.6a1.6 1.6 0 0 1-.8 1.4l-8.2 4.6a1.6 1.6 0 0 1-1.6 0L7 19.3a1.6 1.6 0 0 1-.8-1.4v-7.6A1.6 1.6 0 0 1 7 8.9l8.2-4.6Z"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path
        d="M6.6 9.8 16 15l9.4-5.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 15v9.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M25.6 15.2v-5a1.5 1.5 0 0 0-.8-1.3l-8-4.5a1.6 1.6 0 0 0-1.6 0l-8 4.5a1.5 1.5 0 0 0-.8 1.3v7.6a1.5 1.5 0 0 0 .8 1.3l8 4.5a1.6 1.6 0 0 0 1.4.1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.2 7.2 20.4 12.4"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <circle cx="23.2" cy="23.2" r="5.6" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="m20.8 23.2 1.6 1.6 3.3-3.3"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* 2. Post-Format Wizard — Ascending 5-step flow wand + crisp spark nodes */
export function IconPostFormatWizard({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <rect x="4" y="19" width="4.2" height="8.5" rx="1.4" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.4" />
      <rect x="10.2" y="15.5" width="4.2" height="12" rx="1.4" fill="currentColor" fillOpacity="0.24" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M6.4 14.5 22.8 5.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M17.2 22.6 25 14.8l2.2 2.2-7.8 7.8a1.4 1.4 0 0 1-2 0l-.2-.2a1.4 1.4 0 0 1 0-2Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m22.2 17.6 2.2 2.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path
        d="M24.2 4.5v3.4M22.5 6.2h3.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="9.2" cy="8.5" r="1.4" fill="currentColor" fillOpacity="0.7" />
      <circle cx="15" cy="5.8" r="1" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
}

/* 3. Privacy & Debloat — Sculpted double-layer shield + clean check core */
export function IconPrivacyShield({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <path
        d="M16 3.5 6.2 7.2v8.2c0 6.2 4.1 10.6 9.8 13.1 5.7-2.5 9.8-6.9 9.8-13.1V7.2L16 3.5Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16 6.8 9.2 9.4v5.8c0 4.4 2.8 7.6 6.8 9.6 4-2 6.8-5.2 6.8-9.6V9.4L16 6.8Z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeOpacity="0.45"
        strokeLinejoin="round"
      />
      <path
        d="m12.3 16 2.5 2.5 5-5.2"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="9.2" r="0.9" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

/* 4. System Maintenance & Tuning — Precision equalizer slider panel */
export function IconSystemTuning({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <rect
        x="4"
        y="4.5"
        width="24"
        height="23"
        rx="4.2"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M9.5 10.5h13M9.5 16h13M9.5 21.5h13" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.4" strokeLinecap="round" />
      <path d="M9.5 10.5H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.5 16h8.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9.5 21.5h4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="15" cy="10.5" r="2.3" fill="var(--bg-card-solid)" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="19.8" cy="16" r="2.3" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="13.8" cy="21.5" r="2.3" fill="var(--bg-card-solid)" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

/* 5. Preset Setup Profiles — Stacked isometric profile sheets */
export function IconProfileLayers({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <path
        d="M5.5 20.5 16 25.8l10.5-5.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.65"
      />
      <path
        d="M5.5 15.8 16 21.1l10.5-5.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.82"
      />
      <path
        d="m16 5.5 10.5 5.4L16 16.3 5.5 10.9 16 5.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="10.9" r="1.8" fill="currentColor" fillOpacity="0.65" />
    </svg>
  );
}

/* 6. Automatic WinGet Check — Framed terminal window with prompt & status */
export function IconWingetTerminal({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <rect
        x="3.5"
        y="5.5"
        width="25"
        height="21"
        rx="4"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M3.5 10.8h25" stroke="currentColor" strokeWidth="1.3" strokeOpacity="0.4" />
      <circle cx="7.4" cy="8.2" r="1" fill="currentColor" fillOpacity="0.65" />
      <circle cx="10.8" cy="8.2" r="1" fill="currentColor" fillOpacity="0.42" />
      <path
        d="m8.8 15.6 3.5 3.1-3.5 3.1"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M14.8 21.8h6.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="24" cy="8.2" r="1.2" fill="currentColor" />
    </svg>
  );
}

/* 7. Uninstaller & Leftover Cleanup — Architectural bin with sweep bits */
export function IconCleanTrash({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <path
        d="M8.5 10.5h15l-1.2 15a2.1 2.1 0 0 1-2.1 1.9h-8.4a2.1 2.1 0 0 1-2.1-1.9l-1.2-15Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinejoin="round"
      />
      <path d="M6.2 10.5h19.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path
        d="M12.5 10.5V7.8a1.8 1.8 0 0 1 1.8-1.8h3.4a1.8 1.8 0 0 1 1.8 1.8v2.7"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path d="M13 15.2v7.8M16 14.6v8.4M19 15.2v7.8" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.65" strokeLinecap="round" />
      <rect x="23" y="4.5" width="2.8" height="2.8" rx="0.7" fill="currentColor" fillOpacity="0.55" />
      <circle cx="6.2" cy="5.8" r="1.2" fill="currentColor" fillOpacity="0.4" />
    </svg>
  );
}

/* 8. Wi-Fi & Data Backup — Archive vault + signal waves + restore arc */
export function IconBackupVault({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <rect
        x="4.5"
        y="5.5"
        width="23"
        height="5.2"
        rx="1.8"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.5 10.7h19v13.2a2.6 2.6 0 0 1-2.6 2.6H9.1a2.6 2.6 0 0 1-2.6-2.6V10.7Z"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <path
        d="M11.6 17.8a6.2 6.2 0 0 1 8.8 0"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <path
        d="M13.8 20.2a3.1 3.1 0 0 1 4.4 0"
        stroke="currentColor"
        strokeWidth="1.55"
        strokeLinecap="round"
      />
      <circle cx="16" cy="22.4" r="1.2" fill="currentColor" />
    </svg>
  );
}

/* 9. Hardware Report & Repair — Precision silicon CPU chip + diagnostic pulse */
export function IconHardwareCpu({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <rect
        x="7.5"
        y="7.5"
        width="17"
        height="17"
        rx="3.2"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <rect
        x="12"
        y="12"
        width="8"
        height="8"
        rx="1.6"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M12.5 4.2v3.3M16 4.2v3.3M19.5 4.2v3.3M12.5 24.5v3.3M16 24.5v3.3M19.5 24.5v3.3M4.2 12.5h3.3M4.2 16h3.3M4.2 19.5h3.3M24.5 12.5h3.3M24.5 16h3.3M24.5 19.5h3.3"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" />
    </svg>
  );
}

/* 10. 13-Tool Admin Panel — Three-tier JSON catalog database cylinder */
export function IconAdminDatabase({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <ellipse
        cx="16"
        cy="8.2"
        rx="9.5"
        ry="3.7"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <path
        d="M6.5 8.2v15.6c0 2 4.3 3.7 9.5 3.7s9.5-1.7 9.5-3.7V8.2"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <path
        d="M6.5 15.8c0 2 4.3 3.7 9.5 3.7s9.5-1.7 9.5-3.7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.7"
      />
      <circle cx="21" cy="13.2" r="1" fill="currentColor" />
      <circle cx="21" cy="21" r="1" fill="currentColor" />
      <path d="M10.5 13.3h4.5M10.5 21h4.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.55" />
    </svg>
  );
}

/* 11. Windows 10/11 Appearance — Display frame + taskbar + mini precision gear */
export function IconAppearanceMonitor({ size = 24 }) {
  return (
    <svg {...baseProps(size)}>
      <rect
        x="3.5"
        y="5.5"
        width="25"
        height="17.5"
        rx="3.2"
        fill="currentColor"
        fillOpacity="0.1"
        stroke="currentColor"
        strokeWidth="1.55"
      />
      <path d="M11 26.8h10M16 23v3.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="7" y="9" width="7.5" height="6.8" rx="1.4" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 19.2h18" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.45" strokeLinecap="round" />
      <circle cx="21.4" cy="12.5" r="2.8" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="21.4" cy="12.5" r="0.9" fill="currentColor" />
      <path
        d="M21.4 8.6v1.1M21.4 15.3v1.1M17.5 12.5h1.1M24.2 12.5h1.1"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
    </svg>
  );
}
