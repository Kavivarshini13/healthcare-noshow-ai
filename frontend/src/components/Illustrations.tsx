import React from "react";

export const HeartPulseLogo: React.FC<{ className?: string }> = ({ className = "w-11 h-11" }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="hcHeartGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6ea8fe" />
        <stop offset="100%" stopColor="#3b66df" />
      </linearGradient>
    </defs>
    <path
      d="M32 56C32 56 8 41.2 8 22.5C8 14.5 14.3 8.5 21.8 8.5C26.4 8.5 30.2 10.9 32 14.3C33.8 10.9 37.6 8.5 42.2 8.5C49.7 8.5 56 14.5 56 22.5C56 41.2 32 56 32 56Z"
      fill="url(#hcHeartGrad)"
    />
    <path
      d="M14 30H22L25.5 21L30.5 39L35 25L38 30H50"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const LeafDecor: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
    <path
      d="M24 40C24 40 12 31 12 18C12 11 18 6 24 6C30 6 36 11 36 18C36 31 24 40 24 40Z"
      fill="#b4e7d4"
      opacity="0.85"
    />
    <path
      d="M24 41C24 41 7 36 6 22C13 21 20 26 24 41Z"
      fill="#8fd9be"
      opacity="0.85"
    />
    <path
      d="M24 41C24 41 41 36 42 22C35 21 28 26 24 41Z"
      fill="#9fe2ca"
      opacity="0.9"
    />
    <path d="M24 12V41" stroke="#48a885" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const CalendarCheckBadge: React.FC<{ className?: string }> = ({ className = "w-12 h-12" }) => (
  <svg viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
    <rect x="8" y="12" width="34" height="32" rx="7" fill="#d9e9fc" stroke="#7aa9eb" strokeWidth="2" />
    <path d="M8 20C8 15.58 11.58 12 16 12H34C38.42 12 42 15.58 42 20V22H8V20Z" fill="#6396e6" />
    <rect x="16" y="7" width="4" height="8" rx="2" fill="#4b7bec" />
    <rect x="30" y="7" width="4" height="8" rx="2" fill="#4b7bec" />
    <circle cx="17" cy="29" r="2.2" fill="#6d99d8" />
    <circle cx="25" cy="29" r="2.2" fill="#6d99d8" />
    <circle cx="33" cy="29" r="2.2" fill="#6d99d8" />
    <circle cx="17" cy="36" r="2.2" fill="#6d99d8" />
    <circle cx="25" cy="36" r="2.2" fill="#6d99d8" />
    <circle cx="40" cy="39" r="10" fill="#52b788" stroke="white" strokeWidth="2.5" />
    <path d="M35.5 39L38.5 42L44.5 36" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DoctorClipboardIllustration: React.FC<{ className?: string }> = ({
  className = "w-32 h-32",
}) => (
  <svg viewBox="0 0 160 160" fill="none" className={className} aria-hidden="true">
    {/* Decorative soft leaves */}
    <path d="M24 134C14 114 18 96 32 88C34 106 32 120 24 134Z" fill="#a8e2cc" />
    <path d="M136 134C146 114 142 96 128 88C126 106 128 120 136 134Z" fill="#a8e2cc" />
    <ellipse cx="80" cy="144" rx="54" ry="8" fill="#dbe9fb" />
    {/* Hair back */}
    <path
      d="M55 50C55 32 67 22 80 22C93 22 105 32 105 50V76H55V50Z"
      fill="#1e2d4a"
    />
    {/* Coat / shoulders */}
    <path
      d="M44 138C44 108 58 94 80 94C102 94 116 108 116 138H44Z"
      fill="#ffffff"
      stroke="#c2d8f2"
      strokeWidth="2"
    />
    {/* Scrubs inner */}
    <path d="M68 94L80 116L92 94H68Z" fill="#6699e6" />
    {/* Neck & Head */}
    <rect x="74" y="79" width="12" height="16" rx="5" fill="#f7c8a6" />
    <circle cx="80" cy="59" r="20" fill="#fbd3b6" />
    {/* Hair bangs */}
    <path
      d="M60 55C62 41 72 35 83 36C92 37 99 44 100 55C93 48 84 46 74 49C67 51 63 53 60 55Z"
      fill="#1e2d4a"
    />
    {/* Face */}
    <circle cx="73" cy="59" r="2" fill="#1e2d4a" />
    <circle cx="87" cy="59" r="2" fill="#1e2d4a" />
    <path d="M75 67C78 70 82 70 85 67" stroke="#c77d63" strokeWidth="2" strokeLinecap="round" />
    {/* Stethoscope */}
    <path
      d="M64 96C62 110 67 119 76 119C85 119 94 112 94 96"
      stroke="#4b7bec"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <circle cx="95" cy="108" r="5" fill="#3b66df" stroke="white" strokeWidth="1.5" />
    {/* Clipboard */}
    <rect x="86" y="106" width="26" height="32" rx="4" fill="#2c4875" />
    <rect x="90" y="111" width="18" height="23" rx="2" fill="#f5f9ff" />
    <rect x="95" y="103" width="8" height="5" rx="2" fill="#7aa9eb" />
    <path d="M93 117H105M93 122H105M93 127H101" stroke="#6d99d8" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const DoctorPatientIllustration: React.FC<{ className?: string }> = ({
  className = "w-full h-36",
}) => (
  <svg viewBox="0 0 280 140" fill="none" className={className} aria-hidden="true">
    <rect x="10" y="18" width="260" height="110" rx="16" fill="#eef5fe" />
    <path d="M24 128C16 108 22 92 34 86C36 102 32 116 24 128Z" fill="#a8e2cc" />
    <path d="M254 128C262 108 256 92 244 86C242 102 246 116 254 128Z" fill="#a8e2cc" />
    {/* Medical cross card */}
    <rect x="126" y="34" width="34" height="28" rx="6" fill="white" stroke="#c8ddf7" strokeWidth="2" />
    <path d="M143 41V55M136 48H150" stroke="#4b7bec" strokeWidth="3.2" strokeLinecap="round" />
    {/* Doctor on left */}
    <circle cx="92" cy="54" r="16" fill="#fbd3b6" />
    <path d="M76 52C76 38 86 32 95 34C103 36 108 43 108 54C101 46 86 45 76 52Z" fill="#1e2d4a" />
    <path d="M68 128C68 98 76 82 92 82C108 82 116 98 116 128H68Z" fill="white" stroke="#c2d8f2" strokeWidth="2" />
    <path d="M84 82L92 98L100 82H84Z" fill="#5b8def" />
    <rect x="98" y="92" width="18" height="24" rx="3" fill="#2c4875" />
    {/* Patient on right */}
    <circle cx="192" cy="58" r="15" fill="#f6c7a5" />
    <path d="M177 56C177 42 187 36 196 38C204 40 208 48 207 68H178L177 56Z" fill="#293b5f" />
    <path d="M168 128C168 100 176 86 192 86C208 86 216 100 216 128H168Z" fill="#f08080" />
    <path d="M145 86L172 98" stroke="#f6c7a5" strokeWidth="6" strokeLinecap="round" />
  </svg>
);

export const AiRobotBadge: React.FC<{ className?: string }> = ({ className = "w-9 h-9" }) => (
  <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
    <rect x="6" y="11" width="32" height="24" rx="9" fill="#52b788" />
    <line x1="22" y1="5" x2="22" y2="11" stroke="#3c976d" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="22" cy="5" r="2.5" fill="#52b788" />
    <rect x="11" y="17" width="22" height="12" rx="5" fill="#e9f9f2" />
    <circle cx="17" cy="23" r="2.2" fill="#236b4b" />
    <circle cx="27" cy="23" r="2.2" fill="#236b4b" />
  </svg>
);

export const EmptyEnvelopeGraphic: React.FC<{ className?: string }> = ({ className = "w-24 h-24" }) => (
  <svg viewBox="0 0 110 100" fill="none" className={className} aria-hidden="true">
    <rect x="24" y="18" width="62" height="46" rx="8" fill="white" stroke="#bdd5f4" strokeWidth="2.5" />
    <path d="M36 30H74M36 39H66M36 48H58" stroke="#9ec0f0" strokeWidth="3" strokeLinecap="round" />
    <path d="M16 42H94V82C94 86.4 90.4 90 86 90H24C19.6 90 16 86.4 16 82V42Z" fill="#d9e9fc" stroke="#8cb6ee" strokeWidth="2.5" />
    <path d="M16 42L55 68L94 42" stroke="#6396e6" strokeWidth="2.5" strokeLinejoin="round" />
  </svg>
);

export const HeartPulseCardGraphic: React.FC<{ className?: string }> = ({ className = "w-24 h-20" }) => (
  <svg viewBox="0 0 110 90" fill="none" className={className} aria-hidden="true">
    <path d="M22 72C12 56 18 40 30 34C32 48 28 60 22 72Z" fill="#a8e2cc" />
    <path d="M88 72C98 56 92 40 80 34C78 48 82 60 88 72Z" fill="#a8e2cc" />
    <path
      d="M55 76C55 76 24 58 24 37C24 27.5 31.5 21 40.5 21C46.4 21 51.6 24.1 55 29C58.4 24.1 63.6 21 69.5 21C78.5 21 86 27.5 86 37C86 58 55 76 55 76Z"
      fill="#ef7a85"
    />
    <path
      d="M32 43H43L47 33L53 53L58 38L62 43H77"
      stroke="white"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
