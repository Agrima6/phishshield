'use client';

import React from 'react';

/**
 * Small self-drawn illustrations used on the flip-cards and the 3-step infographic.
 * Pure SVG/CSS so they stay crisp, theme-matched and need no image assets.
 */

const P = '#e11d48'; // glow accent
const W = 'rgba(255,255,255,';

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl bg-gradient-to-br from-[#1a0509] via-[#3a0a12] to-[#5c0f18]">
      <div className="absolute -top-10 -right-10 h-36 w-36 rounded-full bg-rose-500/40 blur-3xl" />
      <div className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-primary/60 blur-3xl" />
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: 'radial-gradient(rgba(255,255,255,.35) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      />
      <div className="relative h-full w-full flex items-center justify-center p-4">{children}</div>
    </div>
  );
}

/* ---------------- Feature illustrations ---------------- */

export function SimulationArt() {
  return (
    <Panel>
      <svg viewBox="0 0 220 120" className="w-full h-full drop-shadow-[0_0_18px_rgba(244,63,94,.55)]">
        <rect x="18" y="14" width="150" height="92" rx="10" fill={`${W}.08)`} stroke={`${W}.35)`} />
        <path d="M18 24 L93 68 L168 24" fill="none" stroke={`${W}.5)`} strokeWidth="2" />
        <rect x="34" y="78" width="70" height="6" rx="3" fill={`${W}.35)`} />
        <rect x="34" y="90" width="46" height="6" rx="3" fill={`${W}.2)`} />
        <g style={{ animation: 'lp-float 3s ease-in-out infinite' }}>
          <circle cx="170" cy="30" r="22" fill={P} opacity=".25" style={{ animation: 'lp-pulse 2s ease-out infinite' }} />
          <circle cx="170" cy="30" r="15" fill={P} />
          <path d="M163 30 q7 -9 14 0 M170 22 v16" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
        <rect x="150" y="76" width="52" height="20" rx="10" fill="#fff" opacity=".95" />
        <text x="176" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7a1220">URGENT</text>
      </svg>
    </Panel>
  );
}

export function TrackingArt() {
  const rows = [
    { l: 'Clicked link', d: 'Chrome · Mumbai', c: '#fb7185' },
    { l: 'Opened email', d: 'iPhone · Delhi', c: '#fbbf24' },
    { l: 'Reported it', d: 'Edge · Pune', c: '#4ade80' },
  ];
  return (
    <Panel>
      <div className="w-full max-w-[220px] space-y-2">
        {rows.map((r, i) => (
          <div
            key={r.l}
            className="flex items-center gap-2.5 rounded-lg bg-white/10 border border-white/20 px-3 py-2 backdrop-blur-sm"
            style={{ animation: `lp-slide-in .7s ${i * 0.25}s both` }}
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full opacity-70 animate-ping" style={{ background: r.c }} />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full" style={{ background: r.c }} />
            </span>
            <div className="leading-tight">
              <div className="text-[11px] font-bold text-white">{r.l}</div>
              <div className="text-[9px] text-white/60">{r.d}</div>
            </div>
            <span className="ml-auto text-[9px] text-white/50">now</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function AnalyticsArt() {
  const bars = [46, 72, 34, 88, 58, 64];
  return (
    <Panel>
      <svg viewBox="0 0 220 120" className="w-full h-full drop-shadow-[0_0_18px_rgba(244,63,94,.5)]">
        {bars.map((h, i) => (
          <rect
            key={i}
            x={20 + i * 22}
            y={104 - h}
            width="14"
            height={h}
            rx="4"
            fill={i === 3 ? '#fb7185' : `${W}.35)`}
            style={{ transformOrigin: `${27 + i * 22}px 104px`, animation: `lp-grow .9s ${i * 0.1}s both cubic-bezier(.22,1,.36,1)` }}
          />
        ))}
        <path d="M20 76 L42 52 L64 66 L86 24 L108 48 L130 40" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeDasharray="200" style={{ animation: 'lp-draw 1.6s .4s both ease-out' }} />
        <path d="M168 96 a30 30 0 1 1 30 -30" fill="none" stroke={`${W}.2)`} strokeWidth="7" strokeLinecap="round" transform="translate(-6 -20)" />
        <path d="M168 96 a30 30 0 0 1 -22 -30" fill="none" stroke="#4ade80" strokeWidth="7" strokeLinecap="round" transform="translate(-6 -20)" opacity=".0" />
        <text x="178" y="66" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">82</text>
        <text x="178" y="78" textAnchor="middle" fontSize="7" fill={`${W}.6)`}>VIGILANCE</text>
      </svg>
    </Panel>
  );
}

export function DirectoryArt() {
  const people = [
    { n: 'AS', d: 'Finance', c: '#f43f5e' },
    { n: 'RK', d: 'Engineering', c: '#fb923c' },
    { n: 'MP', d: 'HR', c: '#a78bfa' },
    { n: 'JD', d: 'Sales', c: '#38bdf8' },
  ];
  return (
    <Panel>
      <div className="grid grid-cols-2 gap-2 w-full max-w-[230px]">
        {people.map((p, i) => (
          <div
            key={p.n}
            className="flex items-center gap-2 rounded-lg bg-white/10 border border-white/20 px-2 py-2"
            style={{ animation: `lp-pop .6s ${i * 0.12}s both cubic-bezier(.34,1.56,.64,1)` }}
          >
            <span className="h-7 w-7 rounded-full text-[10px] font-bold text-white flex items-center justify-center shadow-lg" style={{ background: p.c, boxShadow: `0 0 14px ${p.c}99` }}>{p.n}</span>
            <span className="text-[10px] font-semibold text-white/90">{p.d}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function ScheduleArt() {
  return (
    <Panel>
      <svg viewBox="0 0 220 120" className="w-full h-full drop-shadow-[0_0_18px_rgba(244,63,94,.5)]">
        <rect x="28" y="14" width="116" height="92" rx="10" fill={`${W}.08)`} stroke={`${W}.35)`} />
        <rect x="28" y="14" width="116" height="22" rx="10" fill={P} />
        {Array.from({ length: 15 }).map((_, i) => (
          <circle key={i} cx={46 + (i % 5) * 20} cy={52 + Math.floor(i / 5) * 18} r="4" fill={i === 8 ? '#fff' : `${W}.3)`} />
        ))}
        <circle cx={46 + 3 * 20} cy={52 + 18} r="9" fill="none" stroke="#fff" strokeWidth="1.5" style={{ animation: 'lp-pulse 2s ease-out infinite', transformOrigin: '106px 70px' }} />
        <g transform="translate(176 66)">
          <circle r="26" fill="#1a0509" stroke="#fff" strokeWidth="2" />
          <line x1="0" y1="0" x2="0" y2="-15" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" style={{ transformOrigin: '0 0', animation: 'lp-spin 8s linear infinite' }} />
          <line x1="0" y1="0" x2="10" y2="0" stroke={P} strokeWidth="2.5" strokeLinecap="round" />
          <circle r="2.5" fill="#fff" />
        </g>
      </svg>
    </Panel>
  );
}

export function ReportArt() {
  return (
    <Panel>
      <svg viewBox="0 0 220 120" className="w-full h-full drop-shadow-[0_0_18px_rgba(244,63,94,.5)]">
        <g style={{ animation: 'lp-float 3.5s ease-in-out infinite' }}>
          <rect x="62" y="8" width="96" height="108" rx="8" fill="#fff" />
          <rect x="72" y="18" width="30" height="8" rx="2" fill={P} />
          <rect x="72" y="32" width="76" height="4" rx="2" fill="#e5e7eb" />
          <rect x="72" y="40" width="58" height="4" rx="2" fill="#e5e7eb" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={74 + i * 17} y={96 - [20, 34, 14, 28][i]} width="11" height={[20, 34, 14, 28][i]} rx="2" fill={i === 1 ? P : '#fca5a5'} />
          ))}
          <line x1="72" y1="96" x2="148" y2="96" stroke="#d1d5db" />
        </g>
        <g transform="translate(150 86)" style={{ animation: 'lp-pop .7s .3s both cubic-bezier(.34,1.56,.64,1)' }}>
          <rect width="38" height="20" rx="6" fill={P} />
          <text x="19" y="14" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">PDF</text>
        </g>
      </svg>
    </Panel>
  );
}

/* ---------------- Step illustrations (light cards) ---------------- */

export function StepImport({ active }: { active: boolean }) {
  const colors = ['#f43f5e', '#fb923c', '#a78bfa', '#38bdf8', '#34d399'];
  return (
    <svg viewBox="0 0 260 130" className="w-full h-full">
      <rect x="16" y="26" width="64" height="80" rx="8" fill="#fff" stroke="#fecdd3" strokeWidth="1.5" />
      <rect x="26" y="38" width="30" height="6" rx="3" fill="#7a1220" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="26" y={52 + i * 12} width={44 - (i % 2) * 10} height="5" rx="2.5" fill="#fecdd3" />
      ))}
      <text x="48" y="122" textAnchor="middle" fontSize="9" fontWeight="700" fill="#7a1220">team.csv</text>
      <path d="M92 66 H140" stroke="#fda4af" strokeWidth="2" strokeDasharray="4 5" style={active ? { animation: 'lp-dash 1s linear infinite' } : undefined} />
      <path d="M134 59 L144 66 L134 73" fill="none" stroke="#7a1220" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {colors.map((c, i) => (
        <g key={c} style={active ? { animation: `lp-pop .6s ${0.4 + i * 0.18}s both cubic-bezier(.34,1.56,.64,1)` } : { opacity: 0 }}>
          <circle cx={168 + (i % 3) * 30} cy={44 + Math.floor(i / 3) * 40} r="13" fill={c} />
          <circle cx={168 + (i % 3) * 30} cy={40 + Math.floor(i / 3) * 40} r="4" fill="#fff" opacity=".9" />
          <path d={`M${160 + (i % 3) * 30} ${55 + Math.floor(i / 3) * 40} q8 -9 16 0`} fill="#fff" opacity=".9" />
        </g>
      ))}
    </svg>
  );
}

export function StepLaunch({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 260 130" className="w-full h-full">
      <rect x="20" y="20" width="130" height="90" rx="10" fill="#fff" stroke="#fecdd3" strokeWidth="1.5" />
      <rect x="32" y="32" width="50" height="7" rx="3.5" fill="#7a1220" />
      <rect x="32" y="48" width="104" height="5" rx="2.5" fill="#fecdd3" />
      <rect x="32" y="59" width="84" height="5" rx="2.5" fill="#fecdd3" />
      <rect x="32" y="82" width="46" height="16" rx="8" fill="#7a1220" />
      <text x="55" y="93" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff">Launch</text>
      <g style={active ? { animation: 'lp-fly 2.6s ease-in-out infinite' } : undefined}>
        <path d="M176 84 L232 48 L206 98 L196 78 Z" fill="#7a1220" />
        <path d="M196 78 L232 48" stroke="#fff" strokeWidth="1.6" />
      </g>
      <path d="M164 100 Q 190 112 216 104" stroke="#fda4af" strokeWidth="2" strokeDasharray="3 5" fill="none" style={active ? { animation: 'lp-dash 1s linear infinite' } : undefined} />
    </svg>
  );
}

export function StepResults({ active }: { active: boolean }) {
  const bars = [30, 52, 40, 70, 58];
  return (
    <svg viewBox="0 0 260 130" className="w-full h-full">
      <rect x="20" y="14" width="150" height="102" rx="10" fill="#fff" stroke="#fecdd3" strokeWidth="1.5" />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={36 + i * 26}
          y={100 - h}
          width="16"
          height={h}
          rx="4"
          fill={i === 3 ? '#7a1220' : '#fda4af'}
          style={active ? { transformOrigin: `${44 + i * 26}px 100px`, animation: `lp-grow 1s ${0.2 + i * 0.12}s both cubic-bezier(.22,1,.36,1)` } : { opacity: 0 }}
        />
      ))}
      <g style={active ? { animation: 'lp-pop .7s 1s both cubic-bezier(.34,1.56,.64,1)' } : { opacity: 0 }}>
        <circle cx="214" cy="48" r="26" fill="#ecfdf5" stroke="#34d399" strokeWidth="2" />
        <path d="M202 48 l9 9 l17 -19" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(184 86)" style={active ? { animation: 'lp-pop .7s 1.3s both cubic-bezier(.34,1.56,.64,1)' } : { opacity: 0 }}>
        <rect width="60" height="22" rx="7" fill="#7a1220" />
        <text x="30" y="15" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">PDF · CSV</text>
      </g>
    </svg>
  );
}
