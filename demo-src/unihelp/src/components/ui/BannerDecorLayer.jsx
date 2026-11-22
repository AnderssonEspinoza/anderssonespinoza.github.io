import React from 'react';

export default function BannerDecorLayer({ banner }) {
  const variant = banner?.visual?.bannerVariant;
  if (!variant) return null;

  if (variant === 'canvas') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-35"
          style={{ background: 'repeating-linear-gradient(90deg, rgba(15,23,42,0.08) 0px, rgba(15,23,42,0.08) 1px, transparent 1px, transparent 12px)' }}
        />
      </div>
    );
  }

  if (variant === 'mint') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -top-10 -left-10 w-40 h-40 rounded-full opacity-45 blur-xl"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.55) 0%, rgba(16,185,129,0) 72%)' }}
        />
        <div
          className="absolute bottom-0 right-0 w-36 h-36 rounded-full opacity-35 blur-xl"
          style={{ background: 'radial-gradient(circle, rgba(14,165,233,0.45) 0%, rgba(14,165,233,0) 70%)' }}
        />
      </div>
    );
  }

  if (variant === 'peach') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -top-8 right-6 w-36 h-36 rounded-full opacity-45 blur-xl"
          style={{ background: 'radial-gradient(circle, rgba(251,146,60,0.45) 0%, rgba(251,146,60,0) 72%)' }}
        />
        <div
          className="absolute bottom-0 -left-8 w-36 h-36 rounded-full opacity-35 blur-xl"
          style={{ background: 'radial-gradient(circle, rgba(244,114,182,0.45) 0%, rgba(244,114,182,0) 72%)' }}
        />
      </div>
    );
  }

  if (variant === 'ocean') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-28"
          style={{ background: 'repeating-linear-gradient(165deg, rgba(255,255,255,0.5) 0px, rgba(255,255,255,0.5) 2px, transparent 2px, transparent 16px)' }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-35 sherly-banner-drift"
          style={{ background: 'linear-gradient(180deg, rgba(2,132,199,0) 0%, rgba(2,132,199,0.3) 100%)' }}
        />
      </div>
    );
  }

  if (variant === 'aurora') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -top-8 -left-10 w-36 h-36 rounded-full opacity-60 blur-xl sherly-banner-drift"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)' }}
        />
        <div
          className="absolute -bottom-10 right-0 w-44 h-44 rounded-full opacity-55 blur-xl sherly-banner-drift-reverse"
          style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.5) 0%, rgba(16,185,129,0) 72%)' }}
        />
        <div
          className="absolute inset-0 opacity-40"
          style={{ background: 'repeating-linear-gradient(120deg, rgba(255,255,255,0.35) 0px, rgba(255,255,255,0.35) 2px, transparent 2px, transparent 14px)' }}
        />
      </div>
    );
  }

  if (variant === 'midnight') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -top-14 -right-8 w-48 h-48 rounded-full opacity-45 blur-2xl sherly-banner-pulse"
          style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.35) 0%, rgba(56,189,248,0) 72%)' }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-35"
          style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0) 0%, rgba(15,23,42,0.8) 100%)' }}
        />
        <div
          className="absolute inset-0 opacity-35"
          style={{ background: 'repeating-linear-gradient(160deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 1px, transparent 1px, transparent 10px)' }}
        />
      </div>
    );
  }

  if (variant === 'nova' || variant === 'nova_sunset' || variant === 'nova_emerald' || variant === 'nova_crimson') {
    let spinGradient = 'conic-gradient(from 0deg, rgba(255,255,255,0.05), rgba(251,191,36,0.28), rgba(236,72,153,0.24), rgba(59,130,246,0.2), rgba(255,255,255,0.05))';
    let starA = 'rgba(255, 255, 255, 0.8)';
    let starB = 'rgba(253, 230, 138, 0.8)';
    let starC = 'rgba(245, 208, 254, 0.7)';

    if (variant === 'nova_sunset') {
      spinGradient = 'conic-gradient(from 0deg, rgba(255,255,255,0.05), rgba(251,146,60,0.34), rgba(244,63,94,0.28), rgba(253,186,116,0.2), rgba(255,255,255,0.05))';
      starB = 'rgba(254, 215, 170, 0.85)';
      starC = 'rgba(254, 205, 211, 0.75)';
    } else if (variant === 'nova_emerald') {
      spinGradient = 'conic-gradient(from 0deg, rgba(255,255,255,0.05), rgba(16,185,129,0.34), rgba(6,182,212,0.28), rgba(45,212,191,0.22), rgba(255,255,255,0.05))';
      starA = 'rgba(209, 250, 229, 0.85)';
      starB = 'rgba(165, 243, 252, 0.8)';
      starC = 'rgba(153, 246, 228, 0.75)';
    } else if (variant === 'nova_crimson') {
      spinGradient = 'conic-gradient(from 0deg, rgba(255,255,255,0.05), rgba(248,113,113,0.34), rgba(244,63,94,0.28), rgba(239,68,68,0.22), rgba(255,255,255,0.05))';
      starA = 'rgba(255, 228, 230, 0.85)';
      starB = 'rgba(254, 202, 202, 0.82)';
      starC = 'rgba(251, 207, 232, 0.78)';
    }

    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-[-20%] sherly-banner-spin"
          style={{ background: spinGradient }}
        />
        <div
          className="absolute top-4 left-6 w-2 h-2 rounded-full sherly-banner-twinkle"
          style={{ backgroundColor: starA }}
        />
        <div
          className="absolute top-12 right-10 w-1.5 h-1.5 rounded-full sherly-banner-twinkle-delay"
          style={{ backgroundColor: starB }}
        />
        <div
          className="absolute bottom-8 left-1/3 w-2 h-2 rounded-full sherly-banner-twinkle"
          style={{ backgroundColor: starC }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-45"
          style={{ background: 'linear-gradient(180deg, rgba(17,24,39,0) 0%, rgba(17,24,39,0.75) 100%)' }}
        />
      </div>
    );
  }

  if (variant === 'circuit') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{ background: 'repeating-linear-gradient(90deg, rgba(148,163,184,0.25) 0px, rgba(148,163,184,0.25) 1px, transparent 1px, transparent 14px)' }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{ background: 'repeating-linear-gradient(0deg, rgba(148,163,184,0.2) 0px, rgba(148,163,184,0.2) 1px, transparent 1px, transparent 14px)' }}
        />
        <div className="absolute top-4 left-6 w-2 h-2 rounded-full bg-cyan-300/80 sherly-banner-twinkle" />
        <div className="absolute top-10 right-10 w-2 h-2 rounded-full bg-emerald-300/80 sherly-banner-twinkle-delay" />
        <div className="absolute bottom-6 left-1/3 w-2 h-2 rounded-full bg-sky-200/80 sherly-banner-twinkle" />
      </div>
    );
  }

  if (variant === 'mesh') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -top-10 -left-12 w-44 h-44 rounded-full opacity-45 blur-2xl sherly-banner-drift"
          style={{ background: 'radial-gradient(circle, rgba(129,140,248,0.7) 0%, rgba(129,140,248,0) 70%)' }}
        />
        <div
          className="absolute -bottom-10 right-0 w-44 h-44 rounded-full opacity-45 blur-2xl sherly-banner-drift-reverse"
          style={{ background: 'radial-gradient(circle, rgba(45,212,191,0.65) 0%, rgba(45,212,191,0) 70%)' }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{ background: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.26) 0px, rgba(255,255,255,0.26) 2px, transparent 2px, transparent 16px)' }}
        />
      </div>
    );
  }

  if (variant === 'holo') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-[-15%] sherly-banner-spin"
          style={{ background: 'conic-gradient(from 0deg, rgba(255,255,255,0.05), rgba(34,211,238,0.26), rgba(167,139,250,0.28), rgba(244,114,182,0.24), rgba(255,255,255,0.05))' }}
        />
        <div
          className="absolute inset-0 opacity-25"
          style={{ background: 'repeating-linear-gradient(160deg, rgba(255,255,255,0.24) 0px, rgba(255,255,255,0.24) 1px, transparent 1px, transparent 11px)' }}
        />
      </div>
    );
  }

  if (variant === 'mythic_nebula') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-[-20%] sherly-banner-mythic-nebula-spin"
          style={{ background: 'conic-gradient(from 0deg, rgba(255,255,255,0.06), rgba(139,92,246,0.35), rgba(217,70,239,0.3), rgba(34,211,238,0.26), rgba(255,255,255,0.06))' }}
        />
        <div className="absolute top-5 left-8 w-2 h-2 rounded-full bg-white/85 sherly-banner-mythic-star" />
        <div className="absolute top-12 right-10 w-1.5 h-1.5 rounded-full bg-fuchsia-200/90 sherly-banner-mythic-star-delay" />
        <div className="absolute bottom-8 left-1/3 w-2 h-2 rounded-full bg-cyan-200/90 sherly-banner-mythic-star" />
        <div
          className="absolute -top-6 left-0 w-24 h-1 rounded-full bg-white/70 blur-[1px] sherly-banner-mythic-comet"
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-55"
          style={{ background: 'linear-gradient(180deg, rgba(17,24,39,0) 0%, rgba(17,24,39,0.82) 100%)' }}
        />
      </div>
    );
  }

  if (variant === 'mythic_solar') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -top-10 -right-12 w-48 h-48 rounded-full opacity-70 blur-2xl sherly-banner-mythic-solar-pulse"
          style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.82) 0%, rgba(251,191,36,0) 72%)' }}
        />
        <div
          className="absolute inset-0 opacity-28"
          style={{ background: 'repeating-linear-gradient(145deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 15px)' }}
        />
        <div
          className="absolute inset-[-18%] sherly-banner-mythic-solar-spin"
          style={{ background: 'conic-gradient(from 0deg, rgba(255,255,255,0.04), rgba(251,146,60,0.33), rgba(244,63,94,0.28), rgba(250,204,21,0.24), rgba(255,255,255,0.04))' }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-56"
          style={{ background: 'linear-gradient(180deg, rgba(127,29,29,0) 0%, rgba(127,29,29,0.8) 100%)' }}
        />
      </div>
    );
  }

  if (variant === 'mythic_matrix') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-22"
          style={{ background: 'repeating-linear-gradient(90deg, rgba(16,185,129,0.26) 0px, rgba(16,185,129,0.26) 1px, transparent 1px, transparent 12px)' }}
        />
        <div
          className="absolute inset-0 opacity-38 sherly-banner-matrix-rain"
          style={{ background: 'repeating-linear-gradient(180deg, rgba(74,222,128,0.7) 0px, rgba(74,222,128,0.7) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 14px)' }}
        />
        <div
          className="absolute -left-6 right-0 top-4 h-0.5 bg-emerald-200/80 sherly-banner-matrix-scan"
        />
        <div className="absolute top-6 left-12 w-1.5 h-1.5 rounded-full bg-emerald-200/90 sherly-banner-mythic-star" />
        <div className="absolute bottom-8 right-8 w-1.5 h-1.5 rounded-full bg-lime-200/90 sherly-banner-mythic-star-delay" />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-60"
          style={{ background: 'linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.86) 100%)' }}
        />
      </div>
    );
  }

  if (variant === 'mythic_monolith') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute -left-4 top-0 h-full w-14 bg-white/8 skew-x-[-14deg] sherly-banner-monolith-shift"
        />
        <div
          className="absolute left-1/3 top-0 h-full w-10 bg-violet-300/16 skew-x-[-14deg] sherly-banner-monolith-shift-delay"
        />
        <div
          className="absolute right-8 top-0 h-full w-8 bg-cyan-200/14 skew-x-[-14deg] sherly-banner-monolith-shift"
        />
        <div
          className="absolute inset-0 opacity-26"
          style={{ background: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 1px, transparent 1px, transparent 13px)' }}
        />
        <div
          className="absolute inset-[-12%] sherly-banner-monolith-spin"
          style={{ background: 'conic-gradient(from 0deg, rgba(255,255,255,0.02), rgba(148,163,184,0.24), rgba(167,139,250,0.22), rgba(34,211,238,0.18), rgba(255,255,255,0.02))' }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-58"
          style={{ background: 'linear-gradient(180deg, rgba(15,23,42,0) 0%, rgba(15,23,42,0.88) 100%)' }}
        />
      </div>
    );
  }

  if (variant === 'hacker_console') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-24"
          style={{ background: 'repeating-linear-gradient(90deg, rgba(74,222,128,0.22) 0px, rgba(74,222,128,0.22) 1px, transparent 1px, transparent 12px)' }}
        />
        <div
          className="absolute inset-0 opacity-35 sherly-banner-hacker-rain"
          style={{ background: 'repeating-linear-gradient(180deg, rgba(74,222,128,0.72) 0px, rgba(74,222,128,0.72) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 13px)' }}
        />
        <div className="absolute top-5 left-6 right-6 h-[1px] bg-emerald-300/80 sherly-banner-hacker-scan" />
        <div className="absolute top-8 left-8 w-1.5 h-1.5 rounded-full bg-emerald-200/80 sherly-banner-mythic-star" />
        <div className="absolute bottom-8 right-9 w-1.5 h-1.5 rounded-full bg-lime-200/80 sherly-banner-mythic-star-delay" />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 opacity-62"
          style={{ background: 'linear-gradient(180deg, rgba(2,6,23,0) 0%, rgba(2,6,23,0.9) 100%)' }}
        />
      </div>
    );
  }

  return null;
}

