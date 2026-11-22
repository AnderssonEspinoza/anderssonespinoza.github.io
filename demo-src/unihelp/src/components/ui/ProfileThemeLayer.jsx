import React from 'react';

export default function ProfileThemeLayer({ theme }) {
  const variant = theme?.visual?.profileThemeVariant;
  if (!variant) return null;

  if (variant === 'chalkboard') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-22"
          style={{
            background:
              'repeating-linear-gradient(175deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 10px)'
          }}
        />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            background:
              'radial-gradient(circle at 18% 18%, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 48%), radial-gradient(circle at 80% 78%, rgba(148,163,184,0.22) 0%, rgba(148,163,184,0) 45%)'
          }}
        />
      </div>
    );
  }

  if (variant === 'neon_grid') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              'repeating-linear-gradient(90deg, rgba(56,189,248,0.35) 0px, rgba(56,189,248,0.35) 1px, transparent 1px, transparent 14px), repeating-linear-gradient(0deg, rgba(167,139,250,0.3) 0px, rgba(167,139,250,0.3) 1px, transparent 1px, transparent 14px)'
          }}
        />
        <div className="absolute inset-0 sherly-profile-theme-neon-scan" />
      </div>
    );
  }

  if (variant === 'glass_card') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-26"
          style={{
            background:
              'linear-gradient(140deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.12) 30%, rgba(255,255,255,0.06) 100%)'
          }}
        />
        <div
          className="absolute -top-10 -right-8 w-40 h-40 rounded-full blur-2xl opacity-40 sherly-banner-drift"
          style={{ background: 'radial-gradient(circle, rgba(125,211,252,0.6) 0%, rgba(125,211,252,0) 72%)' }}
        />
      </div>
    );
  }

  return null;
}

