import React from 'react';

/**
 * Calm, eye-friendly matte pine-slate backdrop with subtle sage & warm-sand rising chart watermark.
 */
export const CrimsonAmbientBg: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden cf-obsidian-canvas">
    {/* Upper ambient watermark so empty top space matches the lower backdrop */}
    <svg
      viewBox="0 0 420 520"
      preserveAspectRatio="xMinYMin slice"
      className="absolute top-0 left-0 h-[55%] w-full max-w-[680px] opacity-55"
    >
      <defs>
        <linearGradient id="cfBarGradTop" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#8CC7B0" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#2F5A4E" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="cfLineGradTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDE7DC" stopOpacity="0.52" />
          <stop offset="50%" stopColor="#C9A46B" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#8CC7B0" stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {/* Subtle upper circular rings */}
      <circle cx="96" cy="115" r="185" fill="none" stroke="#9FC4B5" strokeOpacity="0.14" strokeWidth="1.5" />
      <circle cx="96" cy="115" r="115" fill="none" stroke="#C9A46B" strokeOpacity="0.14" strokeWidth="1.5" />

      {/* Subtle descending-from-top chart bars */}
      <rect x="14" y="0" width="32" height="295" rx="4" fill="url(#cfBarGradTop)" />
      <rect x="59" y="0" width="30" height="250" rx="4" fill="url(#cfBarGradTop)" />
      <rect x="103" y="0" width="28" height="205" rx="4" fill="url(#cfBarGradTop)" />
      <rect x="146" y="0" width="28" height="165" rx="4" fill="url(#cfBarGradTop)" />
      <rect x="189" y="0" width="28" height="128" rx="4" fill="url(#cfBarGradTop)" />
      <rect x="232" y="0" width="28" height="96" rx="4" fill="url(#cfBarGradTop)" />
      <rect x="275" y="0" width="26" height="68" rx="4" fill="url(#cfBarGradTop)" />

      {/* Matching smooth trend curve */}
      <path
        d="M8 290 Q 125 185, 215 128 T 385 30"
        fill="none"
        stroke="url(#cfLineGradTop)"
        strokeWidth="2.1"
      />
      <circle cx="118" cy="196" r="5" fill="#293A37" stroke="#8CC7B0" strokeOpacity="0.7" strokeWidth="2" />
      <circle cx="242" cy="110" r="5.5" fill="#293A37" stroke="#C9A46B" strokeOpacity="0.78" strokeWidth="2" />
    </svg>

    <svg
      viewBox="0 0 420 760"
      preserveAspectRatio="xMaxYMax slice"
      className="absolute bottom-0 right-0 h-[85%] w-full max-w-[680px] opacity-65"
    >
      <defs>
        <linearGradient id="cfBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8CC7B0" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#2F5A4E" stopOpacity="0.03" />
        </linearGradient>
        <linearGradient id="cfLineGrad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#8CC7B0" stopOpacity="0.12" />
          <stop offset="55%" stopColor="#C9A46B" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#EDE7DC" stopOpacity="0.58" />
        </linearGradient>
      </defs>

      {/* Subtle circular rings */}
      <circle cx="320" cy="610" r="190" fill="none" stroke="#9FC4B5" strokeOpacity="0.14" strokeWidth="1.5" />
      <circle cx="320" cy="610" r="120" fill="none" stroke="#C9A46B" strokeOpacity="0.14" strokeWidth="1.5" />

      {/* Rising subtle chart bars */}
      <rect x="115" y="590" width="28" height="170" rx="4" fill="url(#cfBarGrad)" />
      <rect x="158" y="545" width="28" height="215" rx="4" fill="url(#cfBarGrad)" />
      <rect x="201" y="490" width="28" height="270" rx="4" fill="url(#cfBarGrad)" />
      <rect x="244" y="435" width="28" height="325" rx="4" fill="url(#cfBarGrad)" />
      <rect x="287" y="370" width="28" height="390" rx="4" fill="url(#cfBarGrad)" />
      <rect x="330" y="305" width="32" height="455" rx="4" fill="url(#cfBarGrad)" />
      <rect x="377" y="235" width="34" height="525" rx="4" fill="url(#cfBarGrad)" />

      {/* Rising smooth trend curve */}
      <path
        d="M55 720 Q 170 610, 260 510 T 418 220"
        fill="none"
        stroke="url(#cfLineGrad)"
        strokeWidth="2.2"
      />
      <circle cx="176" cy="600" r="5" fill="#293A37" stroke="#8CC7B0" strokeOpacity="0.72" strokeWidth="2" />
      <circle cx="299" cy="456" r="5.5" fill="#293A37" stroke="#C9A46B" strokeOpacity="0.8" strokeWidth="2" />
    </svg>
  </div>
);
