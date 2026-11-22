import React from 'react';

export default function PostCoverLayer({ cover }) {
  const variant = cover?.visual?.postCoverVariant;
  if (!variant) return null;

  if (variant === 'study_glow') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-8 left-6 w-40 h-40 rounded-full blur-2xl opacity-45 sherly-banner-drift"
          style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.48) 0%, rgba(251,191,36,0) 72%)' }}
        />
        <div
          className="absolute bottom-0 right-0 w-36 h-28 rounded-full blur-2xl opacity-35 sherly-banner-drift-reverse"
          style={{ background: 'radial-gradient(circle, rgba(244,114,182,0.42) 0%, rgba(244,114,182,0) 72%)' }}
        />
      </div>
    );
  }

  if (variant === 'code_stripes') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              'repeating-linear-gradient(95deg, rgba(34,197,94,0.36) 0px, rgba(34,197,94,0.36) 1px, transparent 1px, transparent 12px)'
          }}
        />
        <div className="absolute -left-8 right-0 top-3 h-1 sherly-post-cover-scan bg-lime-300/75" />
      </div>
    );
  }

  if (variant === 'radar_grid') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-26"
          style={{
            background:
              'repeating-radial-gradient(circle at 80% 20%, rgba(34,211,238,0.32) 0px, rgba(34,211,238,0.32) 2px, transparent 2px, transparent 18px)'
          }}
        />
        <div
          className="absolute inset-0 opacity-22"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 65%)'
          }}
        />
      </div>
    );
  }

  return null;
}

