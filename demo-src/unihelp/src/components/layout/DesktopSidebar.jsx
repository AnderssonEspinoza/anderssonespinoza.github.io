import React from 'react';
import { Home, LogOut, Sun, Moon, ShieldAlert, Users, ShoppingBag, Store, Coins, Gem, UserCircle2, MessageSquareText, Settings, GraduationCap } from 'lucide-react';
import { isAvatarImage } from '../../lib/avatar';
import AvatarFrameOverlay from '../ui/AvatarFrameOverlay';
import BannerDecorLayer from '../ui/BannerDecorLayer';
import ProfileEffectLayer from '../ui/ProfileEffectLayer';
import ProfileThemeLayer from '../ui/ProfileThemeLayer';

export default function DesktopSidebar({ currentView, onChangeView, user, onLogout, isDarkMode, toggleDarkMode, isAdmin, notificationsCount = 0, cosmetics }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const hoverClass = isDarkMode ? 'hover:bg-zinc-800' : 'hover:bg-slate-50';
  const avatarStyle = cosmetics?.frame?.visual
    ? {
        borderColor: 'transparent',
        boxShadow: `0 0 12px ${cosmetics.frame.visual.glowColor || 'transparent'}`
      }
    : undefined;
  const profileCardStyle = cosmetics?.banner?.visual?.gradient
    ? { backgroundImage: cosmetics.banner.visual.gradient }
    : undefined;
  const bannerTextTone = cosmetics?.banner?.visual?.textTone || null;
  const sidebarTextStyle = bannerTextTone === 'light'
    ? { textShadow: '0 1px 2px rgba(0, 0, 0, 0.7)' }
    : undefined;
  const titleChip = cosmetics?.title;
  const stickerChip = cosmetics?.sticker;
  const boostChip = cosmetics?.boost;

  const menuItems = [
    { id: 'feed', label: 'Inicio', icon: Home },
    { id: 'academic', label: 'Académico', icon: GraduationCap },
    { id: 'market', label: 'Campus Market', icon: Store },
    { id: 'community', label: 'Comunidad', icon: Users },
    { id: 'shop', label: 'Tienda', icon: ShoppingBag },
    { id: 'profile', label: 'Perfil', icon: UserCircle2 },
    { id: 'notifications', label: 'Notificaciones', icon: MessageSquareText }
  ];

  return (
    <aside className={`hidden md:flex flex-col w-[280px] h-screen sticky top-0 px-5 py-6 border-r ${borderClass} ${isDarkMode ? 'bg-zinc-950' : 'bg-[#fcfafc]'} z-10 transition-colors duration-300`}>
      <button type="button" className="flex items-center gap-2 mb-5 cursor-pointer text-left" onClick={() => onChangeView('feed')}>
        <img src="./favicon2.png" alt="Sherly" className="w-11 h-11 rounded-xl" />
        <h1 className={`text-[30px] leading-none font-semibold tracking-tight ${isDarkMode ? 'text-zinc-100' : 'text-[#5a123f]'}`}>Sherly.</h1>
      </button>

      <div
        onClick={() => onChangeView('profile')}
        className={`relative overflow-hidden rounded-2xl border ${borderClass} px-3 py-3 mb-4 cursor-pointer ${bgClass} ${hoverClass}`}
        style={profileCardStyle}
      >
        <BannerDecorLayer key={`${isDarkMode ? 'dark' : 'light'}-${cosmetics?.banner?.id || 'none'}`} banner={cosmetics?.banner} />
        <ProfileThemeLayer theme={cosmetics?.profileTheme} />
        <ProfileEffectLayer effect={cosmetics?.effect} compact />
        <div className="relative z-10 flex items-center gap-3">
          <div className={`relative w-11 h-11 ${bgClass} rounded-full flex items-center justify-center text-lg ${cosmetics?.frame ? 'border-0' : `border ${borderClass}`}`} style={avatarStyle}>
            {isAvatarImage(user?.avatar) ? (
              <img src={user.avatar} alt={user?.name || 'Avatar'} className="w-full h-full rounded-full object-cover" loading="lazy" decoding="async" />
            ) : (user?.avatar)}
            <AvatarFrameOverlay key={`${isDarkMode ? 'dark' : 'light'}-${cosmetics?.frame?.id || 'none'}`} frame={cosmetics?.frame} insetClass="-inset-1" />
            {(stickerChip?.visual?.emoji || stickerChip?.visual?.imageUrl) && (
              <span className={`absolute -bottom-1 -left-1 w-5 h-5 rounded-full border ${borderClass} ${bgClass} flex items-center justify-center`}>
                {stickerChip.visual.imageUrl ? (
                  <img src={stickerChip.visual.imageUrl} alt={stickerChip.name} className="w-full h-full rounded-full object-cover" loading="lazy" decoding="async" />
                ) : stickerChip.visual.emoji}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className={`font-semibold truncate text-[17px] leading-tight ${bannerTextTone === 'light' ? 'text-white' : textClass}`} style={sidebarTextStyle}>{user?.name}</p>
            <p className={`text-[12px] font-semibold truncate ${bannerTextTone === 'light' ? 'text-zinc-100' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500')}`} style={sidebarTextStyle}>@{user?.username}</p>
          </div>
          <span className="ml-auto w-3 h-3 rounded-full bg-emerald-400 border border-white" />
        </div>
        {(titleChip || boostChip) && (
          <div className="relative z-10 mt-2 flex gap-1.5 flex-wrap">
            {titleChip && (
              <span className={`border ${borderClass} text-[10px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1 ${titleChip.visual?.badgeClass || 'bg-[#fff8df] text-black'}`}>
                <span className="text-[10px]">{titleChip.visual?.icon || '🏷️'}</span>
                {titleChip.visual?.text || titleChip.name}
              </span>
            )}
            {boostChip && (
              <span className={`border ${borderClass} text-[10px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1 bg-[#fff8df] text-black sherly-boost-pulse`}>
                <span className="text-[10px]">🚀</span>
                {boostChip.visual?.text || boostChip.name}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className={`rounded-xl border ${borderClass} px-3 py-2 ${isDarkMode ? 'bg-zinc-900 text-yellow-300' : 'bg-[#fff7d3] text-black'}`}>
          <p className="text-[11px] font-bold  leading-none opacity-70">Coins</p>
          <p className="text-[21px] font-semibold leading-none mt-1 inline-flex items-center gap-1"><Coins className="w-4 h-4" />{user?.coins ?? 0}</p>
        </div>
        <div className={`rounded-xl border ${borderClass} px-3 py-2 ${isDarkMode ? 'bg-zinc-900 text-cyan-300' : 'bg-[#e9f3ff] text-black'}`}>
          <p className="text-[11px] font-bold  leading-none opacity-70">Gems</p>
          <p className="text-[21px] font-semibold leading-none mt-1 inline-flex items-center gap-1"><Gem className="w-4 h-4" />{user?.gems ?? 0}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto scrollbar-hide pr-1 pb-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl border text-[15px] font-semibold transition-all ${
                isActive
                  ? (isDarkMode ? 'border-zinc-600 bg-zinc-800 text-white' : 'border-[#ead7e4] bg-[#f7eef3] text-[#5a123f]')
                  : `${borderClass} ${bgClass} ${textClass} ${hoverClass}`
              }`}
            >
              <span className="relative inline-flex">
                <Icon className="w-4.5 h-4.5" />
                {item.id === 'notifications' && notificationsCount > 0 && (
                  <span className="absolute -top-2 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#e11d48] text-white text-[10px] font-semibold leading-none flex items-center justify-center">
                    {notificationsCount > 9 ? '9+' : notificationsCount}
                  </span>
                )}
              </span>
              {item.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={toggleDarkMode}
          className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl border ${borderClass} ${bgClass} ${textClass} ${hoverClass} text-[15px] font-semibold transition-all`}
        >
          {isDarkMode ? <Sun className="w-4.5 h-4.5 text-yellow-300" /> : <Moon className="w-4.5 h-4.5 text-slate-700" />}
          Tema
          <span className="ml-auto text-[12px] opacity-70">{isDarkMode ? 'Oscuro' : 'Claro'}</span>
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => onChangeView('adminReports')}
            className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl border ${borderClass} ${bgClass} ${textClass} ${hoverClass} text-[15px] font-semibold transition-all`}
          >
            <ShieldAlert className="w-4.5 h-4.5" />
            Reportes
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            onClick={() => onChangeView('adminUsers')}
            className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl border ${borderClass} ${bgClass} ${textClass} ${hoverClass} text-[15px] font-semibold transition-all`}
          >
            <Users className="w-4.5 h-4.5" />
            Usuarios
          </button>
        )}
      </nav>

      <div className="mt-4 space-y-2">
        <div className={`rounded-2xl border ${borderClass} p-3 ${isDarkMode ? 'bg-zinc-900' : 'bg-[#fff4e8]'}`}>
          <div className="flex items-center gap-2.5 mb-2">
            <img
              src="./sherlock.png"
              alt="Invita amigos"
              className="w-12 h-12 rounded-xl object-cover border border-slate-300"
              loading="lazy"
              decoding="async"
            />
            <div>
              <p className={`text-sm font-semibold ${textClass}`}>Personaliza Sherly</p>
              <p className={`text-xs font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>desbloquea cosméticos.</p>
            </div>
          </div>
          <button type="button" onClick={() => onChangeView('shop')} className={`mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl border ${borderClass} px-3 py-2 text-sm font-semibold ${isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white'}`}>
            <ShoppingBag className="w-4 h-4" />
            Ver tienda
          </button>
        </div>

        <button type="button" onClick={onLogout} className={`w-full flex items-center justify-center gap-2 ${bgClass} ${textClass} border ${borderClass} rounded-xl p-2.5 font-semibold ${hoverClass} transition-colors text-sm`}>
          <LogOut className="w-4 h-4" /> Cerrar sesión
        </button>
        <button type="button" onClick={() => onChangeView('profile')} className={`w-full flex items-center justify-center gap-2 ${bgClass} ${textClass} border ${borderClass} rounded-xl p-2.5 font-semibold ${hoverClass} transition-colors text-sm`}>
          <Settings className="w-4 h-4" /> Ajustes
        </button>
      </div>
    </aside>
  );
}

