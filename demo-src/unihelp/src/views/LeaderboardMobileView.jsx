// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/views/LeaderboardMobileView.jsx
// 💡 IMPORTS NECESARIOS:
import React from 'react';
import { ArrowLeft, Trophy, Crown, Medal, Star, Rocket } from 'lucide-react';
import { isAvatarImage } from '../lib/avatar';
import ProfileThemeLayer from '../components/ui/ProfileThemeLayer';
// 💡 NOTA: Agrega "export default" antes de "function"
// ---------------------------------------------------------------------------
export default function LeaderboardMobileView({ topUsers, onBack, onUserClick, isDarkMode }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const mainBgClass = isDarkMode ? 'bg-zinc-950' : 'bg-[#fdfbf7]';

  const getMedal = (index) => {
    if (index === 0) return <Crown className="w-6 h-6 text-yellow-500 fill-yellow-500" />;
    if (index === 1) return <Medal className="w-6 h-6 text-slate-400 fill-slate-300" />;
    if (index === 2) return <Medal className="w-6 h-6 text-amber-600 fill-amber-500" />;
    return null;
  };

  const resolveRankCardStyles = (user, index) => {
    const banner = user?.cosmetics?.banner;
    const gradient = banner?.visual?.gradient;
    const tone = banner?.visual?.textTone;
    const textToneClass = tone === 'light' ? 'text-zinc-100' : tone === 'dark' ? 'text-slate-900' : textClass;
    const subToneClass = tone === 'light' ? 'text-zinc-200' : tone === 'dark' ? 'text-slate-700' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500');
    const baseCardClass = index === 0 ? 'bg-[#fff8df] text-black' : `${bgClass} ${textClass}`;
    return {
      cardClass: gradient ? `${isDarkMode ? 'bg-zinc-900' : 'bg-white'} ${textClass}` : baseCardClass,
      bannerStyle: gradient ? { backgroundImage: gradient } : undefined,
      textToneClass,
      subToneClass
    };
  };

  return (
    <div className={`h-full ${mainBgClass} flex flex-col relative min-h-screen xl:hidden transition-colors duration-300`}>
      <div className={`flex items-center gap-4 p-6 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
        <button type="button" onClick={onBack} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className={`text-2xl font-semibold  flex items-center gap-2 ${textClass}`}>
          <Trophy className="w-6 h-6 text-yellow-500 fill-yellow-500" /> Ranking
        </h1>
      </div>

      <div className="p-6 pb-32 flex-1">
        <div className="space-y-4">
          {topUsers.map((u, i) => {
            const cardStyles = resolveRankCardStyles(u, i);
            return (
            <div 
              key={u.id || i} 
              onClick={() => onUserClick(u)}
              className={`border ${borderClass} p-4 rounded-2xl shadow-sm cursor-pointer active:scale-95 transition-all overflow-hidden relative ${cardStyles.cardClass}`}
              style={cardStyles.bannerStyle}
            >
              <ProfileThemeLayer theme={u?.cosmetics?.profileTheme} />
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                <span className="font-semibold text-xl flex items-center justify-center w-8">
                  {getMedal(i) || `#${i+1}`}
                </span>
                <div
                  className={`relative w-12 h-12 border ${borderClass} rounded-full flex items-center justify-center text-xl shrink-0 ${isDarkMode ? 'bg-zinc-900' : 'bg-[#fdfbf7]'}`}
                  style={u?.cosmetics?.frame?.visual ? {
                    borderColor: u.cosmetics.frame.visual.borderColor || 'transparent',
                    boxShadow: `0 0 12px ${u.cosmetics.frame.visual.glowColor || 'transparent'}`
                  } : undefined}
                >
                  {isAvatarImage(u.avatar) ? (
                    <img
                      src={u.avatar}
                      alt={u.name || 'Avatar'}
                      className="w-full h-full rounded-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    u.avatar
                  )}
                  {(u?.cosmetics?.sticker?.visual?.emoji || u?.cosmetics?.sticker?.visual?.imageUrl) && (
                    <span className={`absolute -bottom-1 -left-1 w-5 h-5 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} flex items-center justify-center`}>
                      {u.cosmetics.sticker.visual.imageUrl ? (
                        <img
                          src={u.cosmetics.sticker.visual.imageUrl}
                          alt={u.cosmetics.sticker.name}
                          className="w-full h-full rounded-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <span className="text-[10px] leading-none">{u.cosmetics.sticker.visual.emoji}</span>
                      )}
                    </span>
                  )}
                </div>
                <div className="flex flex-col min-w-0">
                  <p className={`font-semibold text-lg leading-tight truncate ${cardStyles.textToneClass}`}>{u.name}</p>
                  <p className={`text-[10px] font-bold mt-0.5 truncate ${cardStyles.subToneClass}`}>@{u.username}</p>
                </div>
              </div>
              <div className={`flex items-center gap-1 font-semibold text-sm px-3 py-1.5 rounded-lg border ${borderClass} shrink-0 ${isDarkMode ? 'bg-zinc-900 text-yellow-200' : 'bg-slate-100 text-black'}`}>
                <Star className="w-4 h-4 text-yellow-600 fill-yellow-500" /> {u.points}
              </div>
              </div>
              {(u?.cosmetics?.title || u?.cosmetics?.boost) && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {u?.cosmetics?.title && (
                    <span className={`inline-flex items-center gap-1 border ${borderClass} text-[9px] px-2 py-0.5 rounded-full font-semibold  ${u.cosmetics.title.visual?.badgeClass || 'bg-[#fff8df] text-black'}`}>
                      <span>{u.cosmetics.title.visual?.icon || '🏷️'}</span>
                      {u.cosmetics.title.visual?.text || u.cosmetics.title.name}
                    </span>
                  )}
                  {u?.cosmetics?.boost && (
                    <span className={`inline-flex items-center gap-1 border ${borderClass} text-[9px] px-2 py-0.5 rounded-full font-semibold  bg-[#fff8df] text-black sherly-boost-pulse`}>
                      <Rocket className="w-3 h-3" />
                      {u.cosmetics.boost.visual?.text || 'Boost'}
                    </span>
                  )}
                </div>
              )}
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
// 🏁 FIN DEL ARCHIVO: src/views/LeaderboardMobileView.jsx
// ✂️-------------------------------------------------------------------------

