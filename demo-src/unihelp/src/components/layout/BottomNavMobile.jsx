// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/components/layout/BottomNavMobile.jsx
// 💡 IMPORTS NECESARIOS:
import React from 'react';
import { Home, Trophy, PlusSquare, User, Sun, Moon, Bell, Store, GraduationCap, Users, ShoppingBag, X, LogOut } from 'lucide-react';
// 💡 NOTA: Agrega "export default" antes de "function"
// ---------------------------------------------------------------------------
export default function BottomNavMobile({ currentView, onChangeView, isDarkMode, toggleDarkMode, notificationsCount = 0, menuOpen = false, onMenuClose = () => {}, onLogout }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const inactiveColor = isDarkMode ? 'text-zinc-500' : 'text-slate-400';
  const mobileSections = [
    { id: 'feed', label: 'Inicio', icon: Home },
    { id: 'academic', label: 'Académico', icon: GraduationCap },
    { id: 'market', label: 'Campus Market', icon: Store },
    { id: 'community', label: 'Comunidad', icon: Users },
    { id: 'shop', label: 'Tienda', icon: ShoppingBag },
    { id: 'create', label: 'Crear', icon: PlusSquare },
    { id: 'notifications', label: 'Notificaciones', icon: Bell },
    { id: 'profile', label: 'Perfil', icon: User },
    { id: 'leaderboardMobile', label: 'Ranking', icon: Trophy }
  ];

  return (
    <>
      <div className={`md:hidden fixed inset-0 z-[70] transition-opacity duration-200 ${menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={onMenuClose}
          className="absolute inset-0 bg-black/40"
        />
        <div className={`absolute left-0 top-0 h-full w-[82%] max-w-[320px] border-r ${borderClass} ${bgClass} shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className={`flex items-center justify-between p-4 border-b ${borderClass}`}>
            <p className={`text-base font-semibold ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>Menú</p>
            <button type="button" onClick={onMenuClose} className={`p-2 rounded-lg border ${borderClass}`}>
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 space-y-2">
            {mobileSections.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChangeView(item.id);
                    onMenuClose();
                  }}
                  className={`w-full inline-flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? (isDarkMode ? 'bg-white text-black border-white' : 'bg-[#5a123f] text-white border-[#5a123f]')
                      : `${bgClass} ${borderClass} ${isDarkMode ? 'text-zinc-200' : 'text-slate-700'}`
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                toggleDarkMode();
                onMenuClose();
              }}
              className={`w-full inline-flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium ${
                isDarkMode
                  ? `${bgClass} ${borderClass} text-zinc-200`
                  : `${bgClass} ${borderClass} text-slate-700`
              }`}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-yellow-500" /> : <Moon className="w-4 h-4" />}
              Tema {isDarkMode ? 'claro' : 'oscuro'}
            </button>
            {typeof onLogout === 'function' && (
              <button
                type="button"
                onClick={() => {
                  onMenuClose();
                  onLogout();
                }}
                className={`w-full inline-flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium ${
                  isDarkMode
                    ? 'border-red-900/50 bg-red-950/30 text-red-200'
                    : 'border-red-200 bg-red-50 text-red-700'
                }`}
              >
                <LogOut className="w-4 h-4" />
                Cerrar sesión
              </button>
            )}
          </div>
        </div>
      </div>
    <div className={`md:hidden fixed bottom-0 left-0 right-0 ${bgClass} border-t ${borderClass} px-3 py-3 flex justify-between items-center z-50 rounded-t-2xl pb-5 transition-colors duration-300 shadow-[0_-10px_30px_rgba(15,23,42,0.06)]`}>
      <button
        type="button"
        onClick={() => onChangeView('feed')}
        className={`p-2.5 rounded-xl border border-transparent transition-all ${currentView === 'feed' ? `bg-[#5a123f] border-[#5a123f] text-white shadow-sm` : inactiveColor}`}
      >
        <Home className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => onChangeView('market')}
        className={`p-2.5 rounded-xl border border-transparent transition-all ${currentView === 'market' ? `bg-[#5a123f] border-[#5a123f] text-white shadow-sm` : inactiveColor}`}
      >
        <Store className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => onChangeView('create')}
        className={`p-2.5 rounded-xl border transition-all ${currentView === 'create' ? `bg-[#5a123f] border-[#5a123f] text-white shadow-sm` : `${bgClass} ${inactiveColor} border-transparent`}`}
      >
        <PlusSquare className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={() => onChangeView('notifications')}
        className={`relative p-2.5 rounded-xl border border-transparent transition-all ${currentView === 'notifications' ? `bg-[#5a123f] border-[#5a123f] text-white shadow-sm` : inactiveColor}`}
      >
        <Bell className="w-5 h-5" />
        {notificationsCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full border border-slate-200 bg-[#f87171] text-white text-[10px] leading-none font-semibold flex items-center justify-center">
            {notificationsCount > 99 ? '99+' : notificationsCount}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => onChangeView('profile')}
        className={`p-2.5 rounded-xl border border-transparent transition-all ${currentView === 'profile' ? `bg-[#5a123f] border-[#5a123f] text-white shadow-sm` : inactiveColor}`}
      >
        <User className="w-5 h-5" />
      </button>
    </div>
    </>
  );
}
// 🏁 FIN DEL ARCHIVO: src/components/layout/BottomNavMobile.jsx
// ✂️-------------------------------------------------------------------------

