import React from 'react';

const RING_MASK = {
  WebkitMask: 'radial-gradient(circle, transparent 60%, #000 62%)',
  mask: 'radial-gradient(circle, transparent 60%, #000 62%)'
};

const GLOW_RING_MASK = {
  WebkitMask: 'radial-gradient(circle, transparent 58%, #000 63%)',
  mask: 'radial-gradient(circle, transparent 58%, #000 63%)'
};

const OUTER_FLAME_MASK = {
  WebkitMask: 'radial-gradient(circle, transparent 58%, #000 62%, #000 86%, transparent 92%)',
  mask: 'radial-gradient(circle, transparent 58%, #000 62%, #000 86%, transparent 92%)'
};

function GoldFrame({ insetClass }) {
  return (
    <div
      className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-pulse`}
      style={{
        ...RING_MASK,
        background: 'conic-gradient(from 20deg, #fef3c7, #f59e0b, #facc15, #fef3c7)',
        filter: 'drop-shadow(0 0 4px rgba(245, 158, 11, 0.45))'
      }}
    />
  );
}

function SolidFrame({ insetClass, color }) {
  return (
    <div
      className={`pointer-events-none absolute ${insetClass} rounded-full`}
      style={{
        ...RING_MASK,
        background: color
      }}
    />
  );
}

function NeonFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-flicker`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 8px rgba(34, 211, 238, 0.8), 0 0 16px rgba(34, 211, 238, 0.55)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-spin`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #22d3ee, #06b6d4, #22c55e, #22d3ee)'
        }}
      />
    </>
  );
}

function PixelFrame({ insetClass }) {
  return (
    <div
      className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-pixel`}
      style={{
        ...RING_MASK,
        background:
          'repeating-conic-gradient(from 0deg, #8b5cf6 0deg 16deg, #6366f1 16deg 32deg, #06b6d4 32deg 48deg, #8b5cf6 48deg 64deg)',
        imageRendering: 'pixelated'
      }}
    />
  );
}

function InfernoFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-flare`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 8px rgba(251, 146, 60, 0.9), 0 0 18px rgba(239, 68, 68, 0.6)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-flames`}
        style={{
          ...OUTER_FLAME_MASK,
          background:
            'repeating-conic-gradient(from 0deg, rgba(0,0,0,0) 0deg 8deg, rgba(251,146,60,0.98) 8deg 15deg, rgba(239,68,68,0.92) 15deg 22deg, rgba(0,0,0,0) 22deg 30deg)',
          filter: 'drop-shadow(0 0 6px rgba(251,146,60,0.75))'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-flames-reverse`}
        style={{
          ...OUTER_FLAME_MASK,
          background:
            'repeating-conic-gradient(from 12deg, rgba(0,0,0,0) 0deg 10deg, rgba(253,186,116,0.95) 10deg 18deg, rgba(249,115,22,0.78) 18deg 26deg, rgba(0,0,0,0) 26deg 36deg)',
          opacity: 0.85
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-inferno`}
        style={{
          ...RING_MASK,
          background:
            'conic-gradient(from 0deg, #f97316, #ef4444, #f59e0b, #dc2626, #f97316)'
        }}
      />
    </>
  );
}

function PrismFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-spin`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #22d3ee, #818cf8, #e879f9, #22d3ee)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 10px rgba(129, 140, 248, 0.55)'
        }}
      />
    </>
  );
}

function CyberFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-flicker`}
        style={{
          ...RING_MASK,
          background: 'repeating-conic-gradient(from 0deg, #22d3ee 0deg 10deg, #0f172a 10deg 18deg, #22c55e 18deg 28deg, #0f172a 28deg 36deg)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 10px rgba(34, 211, 238, 0.6), 0 0 16px rgba(34, 197, 94, 0.35)'
        }}
      />
    </>
  );
}

function EmberFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-pulse`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #f97316, #ef4444, #f59e0b, #f97316)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-flare`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 8px rgba(249, 115, 22, 0.8), 0 0 16px rgba(239, 68, 68, 0.45)'
        }}
      />
    </>
  );
}

function VoidFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-void-spin`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #0f172a, #4c1d95, #111827, #7c3aed, #0f172a)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-void-pulse`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 10px rgba(124, 58, 237, 0.75), 0 0 18px rgba(15, 23, 42, 0.7)'
        }}
      />
    </>
  );
}

function StormFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-storm-spin`}
        style={{
          ...RING_MASK,
          background: 'repeating-conic-gradient(from 0deg, #0f172a 0deg 8deg, #38bdf8 8deg 16deg, #22d3ee 16deg 24deg, #0f172a 24deg 34deg)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-storm-flash`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 8px rgba(56, 189, 248, 0.8), 0 0 16px rgba(99, 102, 241, 0.55)'
        }}
      />
    </>
  );
}

function QuantumFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-quantum-orbit`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #06b6d4, #818cf8, #e879f9, #06b6d4)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-quantum-orbit-reverse`}
        style={{
          ...OUTER_FLAME_MASK,
          background: 'repeating-conic-gradient(from 8deg, rgba(0,0,0,0) 0deg 10deg, rgba(34,211,238,0.85) 10deg 16deg, rgba(167,139,250,0.8) 16deg 22deg, rgba(0,0,0,0) 22deg 32deg)'
        }}
      />
    </>
  );
}

function RoyalFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-royal-shine`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #f59e0b, #fef3c7, #a78bfa, #f59e0b)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-pulse`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 8px rgba(245, 158, 11, 0.72), 0 0 14px rgba(167, 139, 250, 0.5)'
        }}
      />
    </>
  );
}

function MythicEclipseFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-eclipse-spin`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #0f172a, #7c3aed, #a855f7, #111827, #0f172a)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-eclipse-pulse`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 10px rgba(168, 85, 247, 0.85), 0 0 20px rgba(15, 23, 42, 0.75)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-eclipse-ring`}
        style={{
          ...OUTER_FLAME_MASK,
          background: 'repeating-conic-gradient(from 0deg, rgba(0,0,0,0) 0deg 9deg, rgba(216,180,254,0.92) 9deg 14deg, rgba(168,85,247,0.78) 14deg 20deg, rgba(0,0,0,0) 20deg 30deg)'
        }}
      />
    </>
  );
}

function MythicReactorFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-reactor-spin`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #0f172a, #06b6d4, #22d3ee, #312e81, #0f172a)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-reactor-flash`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 10px rgba(6, 182, 212, 0.9), 0 0 18px rgba(99, 102, 241, 0.65)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-reactor-core`}
        style={{
          ...OUTER_FLAME_MASK,
          background: 'repeating-conic-gradient(from 10deg, rgba(0,0,0,0) 0deg 8deg, rgba(103,232,249,0.95) 8deg 14deg, rgba(99,102,241,0.85) 14deg 20deg, rgba(0,0,0,0) 20deg 30deg)'
        }}
      />
    </>
  );
}

function MythicPhoenixFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-phoenix-core`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #f97316, #fb7185, #facc15, #dc2626, #f97316)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-phoenix-wings`}
        style={{
          ...OUTER_FLAME_MASK,
          background:
            'repeating-conic-gradient(from 4deg, rgba(0,0,0,0) 0deg 9deg, rgba(254,215,170,0.95) 9deg 14deg, rgba(251,146,60,0.88) 14deg 20deg, rgba(244,63,94,0.82) 20deg 25deg, rgba(0,0,0,0) 25deg 34deg)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-phoenix-aura`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 10px rgba(249, 115, 22, 0.95), 0 0 20px rgba(244, 63, 94, 0.7)'
        }}
      />
    </>
  );
}

function MythicGlacierFrame({ insetClass }) {
  return (
    <>
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-glacier-core`}
        style={{
          ...RING_MASK,
          background: 'conic-gradient(from 0deg, #e0f2fe, #67e8f9, #38bdf8, #c4b5fd, #e0f2fe)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-glacier-shards`}
        style={{
          ...OUTER_FLAME_MASK,
          background:
            'repeating-conic-gradient(from 10deg, rgba(0,0,0,0) 0deg 10deg, rgba(186,230,253,0.96) 10deg 14deg, rgba(125,211,252,0.88) 14deg 19deg, rgba(199,210,254,0.82) 19deg 24deg, rgba(0,0,0,0) 24deg 34deg)'
        }}
      />
      <div
        className={`pointer-events-none absolute ${insetClass} rounded-full sherly-frame-mythic-glacier-glow`}
        style={{
          ...GLOW_RING_MASK,
          boxShadow: '0 0 10px rgba(56, 189, 248, 0.95), 0 0 18px rgba(165, 180, 252, 0.68)'
        }}
      />
    </>
  );
}

export default function AvatarFrameOverlay({ frame, insetClass = '-inset-1' }) {
  if (!frame?.visual) return null;

  const variant = frame.visual.frameVariant;
  if (variant === 'solid_sky') return <SolidFrame insetClass={insetClass} color="#38bdf8" />;
  if (variant === 'solid_mint') return <SolidFrame insetClass={insetClass} color="#34d399" />;
  if (variant === 'solid_rose') return <SolidFrame insetClass={insetClass} color="#fb7185" />;
  if (variant === 'solid_slate') return <SolidFrame insetClass={insetClass} color="#64748b" />;
  if (variant === 'gold') return <GoldFrame insetClass={insetClass} />;
  if (variant === 'neon') return <NeonFrame insetClass={insetClass} />;
  if (variant === 'pixel') return <PixelFrame insetClass={insetClass} />;
  if (variant === 'inferno') return <InfernoFrame insetClass={insetClass} />;
  if (variant === 'prism') return <PrismFrame insetClass={insetClass} />;
  if (variant === 'cyber') return <CyberFrame insetClass={insetClass} />;
  if (variant === 'ember') return <EmberFrame insetClass={insetClass} />;
  if (variant === 'void') return <VoidFrame insetClass={insetClass} />;
  if (variant === 'storm') return <StormFrame insetClass={insetClass} />;
  if (variant === 'quantum') return <QuantumFrame insetClass={insetClass} />;
  if (variant === 'royal') return <RoyalFrame insetClass={insetClass} />;
  if (variant === 'mythic_eclipse') return <MythicEclipseFrame insetClass={insetClass} />;
  if (variant === 'mythic_reactor') return <MythicReactorFrame insetClass={insetClass} />;
  if (variant === 'mythic_phoenix') return <MythicPhoenixFrame insetClass={insetClass} />;
  if (variant === 'mythic_glacier') return <MythicGlacierFrame insetClass={insetClass} />;

  if (!frame.visual.frameImageUrl) return null;
  return (
    <div
      className={`pointer-events-none absolute ${insetClass} z-10`}
      style={RING_MASK}
    >
      <img
        src={frame.visual.frameImageUrl}
        alt="Marco equipado"
        className="w-full h-full object-cover"
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

