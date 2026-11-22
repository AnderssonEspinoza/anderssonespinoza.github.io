import React, { useMemo } from 'react';
import { Trophy, Star, TrendingUp, Store, CalendarClock, Users, MessageSquareText, CircleDot } from 'lucide-react';
import { isAvatarImage } from '../lib/avatar';

export default function RightPanel({ posts, topUsers, onUserClick, isDarkMode }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const subtleTextClass = isDarkMode ? 'text-zinc-400' : 'text-slate-500';

  const trendingTopics = useMemo(() => {
    const map = new Map();
    posts.forEach((post) => {
      const key = post.course || post.type || 'General';
      map.set(key, (map.get(key) || 0) + 1);
    });
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([name, total]) => ({ name, total }));
  }, [posts]);

  const marketNearby = useMemo(() => {
    const map = new Map();
    posts.filter((post) => post.type === 'Busco Grupo').forEach((post) => {
      const zone = post.campusZone || post.course || 'Campus';
      map.set(zone, (map.get(zone) || 0) + 1);
    });
    return [...map.entries()].slice(0, 3).map(([name, total]) => ({ name, total }));
  }, [posts]);

  const events = useMemo(
    () => posts.filter((post) => /evento|charla|hackathon|feria/i.test(`${post.title} ${post.description}`)).slice(0, 3),
    [posts]
  );

  return (
    <aside className={`hidden xl:flex flex-col w-[320px] h-screen sticky top-0 border-l ${borderClass} ${isDarkMode ? 'bg-zinc-950' : 'bg-[#faf9fc]'} z-10 transition-colors duration-300`}>
      <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hide p-5 space-y-4">
        <section className={`rounded-2xl border ${borderClass} ${bgClass} p-4`}>
          <div className="flex items-center justify-between mb-3">
            <h3 className={`text-lg font-semibold tracking-tight inline-flex items-center gap-2 ${textClass}`}>
              <Trophy className="w-5 h-5 text-yellow-500 fill-yellow-400" />
              Top Helpers
            </h3>
            <button type="button" className={`text-xs font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>Ver ranking</button>
          </div>
          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1 scrollbar-hide">
            {topUsers.map((u, i) => (
              <button
                key={u.id || `${u.username}-${i}`}
                type="button"
                onClick={() => onUserClick(u)}
                className={`w-full text-left rounded-xl border ${borderClass} px-2.5 py-2 ${isDarkMode ? 'bg-zinc-900 hover:bg-zinc-800' : 'bg-slate-50 hover:bg-white'} transition-colors`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-5 text-center text-sm font-semibold ${i === 0 ? 'text-yellow-500' : textClass}`}>{i + 1}</span>
                  <div className={`w-8 h-8 rounded-full border ${borderClass} overflow-hidden flex items-center justify-center ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
                    {isAvatarImage(u.avatar) ? (
                      <img src={u.avatar} alt={u.name || 'Avatar'} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                    ) : (
                      <span className="text-sm">{u.avatar}</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`font-semibold text-sm truncate ${textClass}`}>{u.name}</p>
                    <p className={`text-[11px] truncate ${subtleTextClass}`}>@{u.username}</p>
                  </div>
                  <span className={`shrink-0 text-xs font-semibold inline-flex items-center gap-1 px-2 py-1 rounded-lg border ${borderClass} ${isDarkMode ? 'bg-zinc-900 text-yellow-300' : 'bg-white text-black'}`}>
                    <Star className="w-3 h-3 text-yellow-500 fill-yellow-400" />
                    {u.points}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className={`rounded-2xl border ${borderClass} ${bgClass} p-4`}>
          <h3 className={`text-base font-semibold mb-3 inline-flex items-center gap-2 ${textClass}`}>
            <TrendingUp className="w-4 h-4" />
            Temas en tendencia
          </h3>
          <div className="space-y-2">
            {trendingTopics.map((topic) => (
              <div key={topic.name} className={`rounded-xl border ${borderClass} px-3 py-2 ${isDarkMode ? 'bg-zinc-900' : 'bg-slate-50'}`}>
                <p className={`font-semibold text-sm truncate ${textClass}`}>{topic.name}</p>
                <p className={`text-xs ${subtleTextClass}`}>{topic.total} publicaciones</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`rounded-2xl border ${borderClass} ${bgClass} p-4`}>
          <h3 className={`text-base font-semibold mb-3 inline-flex items-center gap-2 ${textClass}`}>
            <Store className="w-4 h-4" />
            Market cerca de ti
          </h3>
          <div className="space-y-2">
            {marketNearby.map((zone) => (
              <div key={zone.name} className={`rounded-xl border ${borderClass} px-3 py-2 ${isDarkMode ? 'bg-zinc-900' : 'bg-slate-50'}`}>
                <p className={`font-semibold text-sm truncate ${textClass}`}>{zone.name}</p>
                <p className={`text-xs ${subtleTextClass}`}>{zone.total} vendedores activos</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`rounded-2xl border ${borderClass} ${bgClass} p-4`}>
          <h3 className={`text-base font-semibold mb-3 inline-flex items-center gap-2 ${textClass}`}>
            <CalendarClock className="w-4 h-4" />
            Próximos eventos
          </h3>
          <div className="space-y-2">
            {events.map((event) => (
              <div key={event.id} className={`rounded-xl border ${borderClass} px-3 py-2 ${isDarkMode ? 'bg-zinc-900' : 'bg-slate-50'}`}>
                <p className={`font-semibold text-sm truncate ${textClass}`}>{event.title}</p>
                <p className={`text-xs ${subtleTextClass}`}>{event.course || 'Evento'}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className={`p-4 border-t ${borderClass}`}>
        <h4 className={`text-sm font-semibold mb-2 ${textClass}`}>Comunidad en números</h4>
        <div className="grid grid-cols-3 gap-2">
          <div className={`rounded-xl border ${borderClass} p-2 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-black'}`}>
            <p className="text-[10px] font-bold  inline-flex items-center gap-1"><Users className="w-3 h-3" />Usuarios</p>
            <p className="text-lg font-semibold leading-none mt-1">{topUsers.length}</p>
          </div>
          <div className={`rounded-xl border ${borderClass} p-2 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-black'}`}>
            <p className="text-[10px] font-bold  inline-flex items-center gap-1"><MessageSquareText className="w-3 h-3" />Posts</p>
            <p className="text-lg font-semibold leading-none mt-1">{posts.length}</p>
          </div>
          <div className={`rounded-xl border ${borderClass} p-2 ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-white text-black'}`}>
            <p className="text-[10px] font-bold  inline-flex items-center gap-1"><CircleDot className="w-3 h-3" />Activos</p>
            <p className="text-lg font-semibold leading-none mt-1">{Math.max(1, Math.floor(posts.length / 3))}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

