import React from 'react';

export default function ProfileEffectLayer({ effect, compact = false }) {
  const variant = effect?.visual?.effectVariant;
  if (!variant) return null;

  const sparkleSize = compact ? 'w-1.5 h-1.5' : 'w-2 h-2';

  if (variant === 'sparkle') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div className={`absolute top-3 left-5 ${sparkleSize} rounded-full sherly-banner-twinkle bg-white/90`} />
        <div className={`absolute top-10 right-8 ${compact ? 'w-1 h-1' : 'w-1.5 h-1.5'} rounded-full sherly-banner-twinkle-delay bg-yellow-200`} />
        <div className={`absolute bottom-8 left-1/3 ${sparkleSize} rounded-full sherly-banner-twinkle bg-cyan-200`} />
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 sherly-banner-pulse"
          style={{
            background:
              'radial-gradient(circle at 50% 30%, rgba(167,243,208,0.24) 0%, rgba(167,243,208,0.08) 45%, rgba(0,0,0,0) 75%)'
          }}
        />
      </div>
    );
  }

  if (variant === 'glitch') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              'repeating-linear-gradient(180deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 1px, transparent 1px, transparent 9px)'
          }}
        />
        <div
          className="absolute inset-0 sherly-banner-drift"
          style={{
            background:
              'linear-gradient(100deg, rgba(59,130,246,0.08) 0%, rgba(236,72,153,0.12) 50%, rgba(34,197,94,0.08) 100%)'
          }}
        />
      </div>
    );
  }

  if (variant === 'snow') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <span className={`absolute left-[10%] -top-2 ${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full bg-white/90 sherly-effect-snow-fall`} />
        <span className={`absolute left-[28%] -top-4 ${compact ? 'w-1 h-1' : 'w-1.5 h-1.5'} rounded-full bg-cyan-100/90 sherly-effect-snow-fall-delay`} />
        <span className={`absolute left-[46%] -top-3 ${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full bg-white/85 sherly-effect-snow-fall-slow`} />
        <span className={`absolute left-[64%] -top-5 ${compact ? 'w-1 h-1' : 'w-1.5 h-1.5'} rounded-full bg-sky-100/90 sherly-effect-snow-fall`} />
        <span className={`absolute left-[82%] -top-2 ${compact ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full bg-white/90 sherly-effect-snow-fall-delay`} />
      </div>
    );
  }

  if (variant === 'leaves') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <span className={`absolute left-[14%] -top-3 ${compact ? 'w-2 h-1.5' : 'w-2.5 h-2'} rounded-full bg-amber-300/85 sherly-effect-leaf-fall`} />
        <span className={`absolute left-[36%] -top-4 ${compact ? 'w-2 h-1.5' : 'w-3 h-2'} rounded-full bg-orange-300/85 sherly-effect-leaf-fall-delay`} />
        <span className={`absolute left-[58%] -top-2 ${compact ? 'w-2 h-1.5' : 'w-2.5 h-2'} rounded-full bg-lime-300/85 sherly-effect-leaf-fall-slow`} />
        <span className={`absolute left-[80%] -top-5 ${compact ? 'w-2 h-1.5' : 'w-3 h-2'} rounded-full bg-yellow-300/85 sherly-effect-leaf-fall`} />
      </div>
    );
  }

  if (variant === 'rain_neon') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 opacity-30 sherly-effect-rain-neon-base" />
        <div className="absolute inset-0 sherly-effect-rain-neon-scan" />
        <span className="absolute left-[8%] -top-10 w-[1px] h-16 rounded-full bg-cyan-200/85 sherly-effect-rain-neon-drop" />
        <span className="absolute left-[14%] -top-8 w-[2px] h-16 rounded-full bg-cyan-300/95 sherly-effect-rain-neon-drop" />
        <span className="absolute left-[24%] -top-9 w-[1px] h-14 rounded-full bg-fuchsia-200/80 sherly-effect-rain-neon-drop-delay" />
        <span className="absolute left-[36%] -top-10 w-[2px] h-14 rounded-full bg-fuchsia-300/92 sherly-effect-rain-neon-drop-delay" />
        <span className="absolute left-[58%] -top-9 w-[2px] h-[3.75rem] rounded-full bg-sky-300/95 sherly-effect-rain-neon-drop" />
        <span className="absolute left-[70%] -top-10 w-[1px] h-[3.25rem] rounded-full bg-violet-200/80 sherly-effect-rain-neon-drop-delay" />
        <span className="absolute left-[80%] -top-10 w-[2px] h-14 rounded-full bg-violet-300/92 sherly-effect-rain-neon-drop-delay" />
        {!compact && <span className="absolute left-[48%] -top-12 w-[2px] h-[4.5rem] rounded-full bg-cyan-200/90 sherly-effect-rain-neon-drop-slow" />}
      </div>
    );
  }

  if (variant === 'meteor') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 sherly-effect-meteor-base" />
        <span className={`absolute -right-16 top-2 ${compact ? 'w-12 h-[2px]' : 'w-[4.5rem] h-[2px]'} rounded-full bg-white/95 sherly-effect-meteor-streak`} />
        <span className={`absolute -right-16 top-2 ${compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} rounded-full bg-white/95 sherly-effect-meteor-streak`} />
        <span className={`absolute -right-16 top-10 ${compact ? 'w-10 h-[2px]' : 'w-16 h-[2px]'} rounded-full bg-amber-200/92 sherly-effect-meteor-streak-delay`} />
        <span className={`absolute -right-16 top-10 ${compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} rounded-full bg-amber-200/95 sherly-effect-meteor-streak-delay`} />
        <span className={`absolute -right-16 top-[4.25rem] ${compact ? 'w-10 h-[2px]' : 'w-[3.5rem] h-[2px]'} rounded-full bg-cyan-200/92 sherly-effect-meteor-streak-slow`} />
        <span className={`absolute -right-16 top-[4.25rem] ${compact ? 'w-2 h-2' : 'w-2.5 h-2.5'} rounded-full bg-cyan-200/95 sherly-effect-meteor-streak-slow`} />
        {!compact && <span className="absolute -right-20 top-5 w-20 h-[2px] rounded-full bg-violet-200/88 sherly-effect-meteor-streak" />}
      </div>
    );
  }

  if (variant === 'aurora_soft') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 sherly-effect-aurora-soft-base" />
        <div className="absolute -left-12 top-2 w-32 h-[6.5rem] rounded-full blur-2xl bg-emerald-300/45 sherly-effect-aurora-soft-drift" />
        <div className="absolute right-0 bottom-0 w-32 h-[6.5rem] rounded-full blur-2xl bg-violet-300/38 sherly-effect-aurora-soft-drift-reverse" />
        <div className="absolute left-1/3 top-4 w-24 h-20 rounded-full blur-2xl bg-cyan-200/30 sherly-effect-aurora-soft-drift" />
        {!compact && <div className="absolute left-8 bottom-1 w-28 h-14 rounded-full blur-2xl bg-fuchsia-200/28 sherly-effect-aurora-soft-drift-reverse" />}
      </div>
    );
  }

  if (variant === 'lightning') {
    return (
      <div className="pointer-events-none absolute inset-0 rounded-2xl overflow-hidden">
        <div className="absolute inset-0 sherly-effect-lightning-ambient" />
        <div className="absolute inset-0 sherly-effect-lightning-cloud" />
        <span className={`absolute left-[26%] top-2 ${compact ? 'w-4 h-9' : 'w-5 h-12'} sherly-effect-lightning-zig`} />
        <span className={`absolute left-[56%] top-5 ${compact ? 'w-4 h-8' : 'w-5 h-10'} sherly-effect-lightning-zig-delay`} />
        {!compact && <span className="absolute left-[76%] top-1 w-5 h-11 sherly-effect-lightning-zig" />}
      </div>
    );
  }

  return null;
}

