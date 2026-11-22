import React, { useMemo, useRef, useState } from 'react';
import { MessageCircle, PlusCircle, Search, Users } from 'lucide-react';

const TABS = ['Para ti', 'Populares', 'Recientes'];

export default function CommunityView({
  posts = [],
  onPostClick,
  onCreatePost,
  onUserClick,
  isDarkMode
}) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('Para ti');
  const searchInputRef = useRef(null);

  const textClass = isDarkMode ? 'text-zinc-100' : 'text-slate-900';
  const mutedClass = isDarkMode ? 'text-zinc-400' : 'text-slate-500';
  const panelClass = isDarkMode ? 'bg-zinc-900 border-zinc-700' : 'bg-white border-slate-200';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let next = posts;
    if (q) {
      next = next.filter((post) =>
        `${post.title || ''} ${post.context || ''} ${post.description || ''} ${post.course || ''} ${post.author?.name || ''}`.toLowerCase().includes(q)
      );
    }
    if (tab === 'Populares') next = [...next].sort((a, b) => (b.points || 0) - (a.points || 0));
    if (tab === 'Recientes') next = [...next].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return next.slice(0, 20);
  }, [posts, query, tab]);

  const topicFilters = ['Profesores', 'Cursos', 'Sede', 'Consejos'];
  const recentAuthors = useMemo(() => {
    const seen = new Set();
    return posts
      .map((post) => post.author)
      .filter((author) => {
        if (!author?.id || seen.has(author.id)) return false;
        seen.add(author.id);
        return true;
      })
      .slice(0, 5);
  }, [posts]);

  return (
    <div className="p-4 md:px-6 md:py-6 xl:px-8 2xl:px-10">
      <section className="mb-5">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 rounded-2xl border ${panelClass} flex items-center justify-center`}>
              <Users className="w-6 h-6 text-[#5a123f]" />
            </div>
            <div>
              <h2 className={`text-[24px] md:text-[27px] font-semibold tracking-tight ${textClass}`}>Comunidad</h2>
              <p className={`mt-1 text-base ${mutedClass}`}>Conecta, colabora y crece junto a otros estudiantes.</p>
            </div>
          </div>
          <div className="w-full xl:max-w-[720px]">
            <label className={`flex items-center gap-3 border rounded-2xl px-4 py-3 ${panelClass}`}>
              <Search className={`w-5 h-5 ${mutedClass}`} />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar publicaciones, grupos, personas..."
                className={`w-full bg-transparent outline-none font-medium ${textClass} placeholder:text-slate-400`}
              />
            </label>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">
        <section className="space-y-4">
          <div className={`border rounded-2xl p-3 md:p-4 ${panelClass}`}>
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <button
                type="button"
                onClick={onCreatePost}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5a123f] px-4 py-2.5 text-sm font-medium text-white"
              >
                <PlusCircle className="w-4 h-4" />
                Crear post
              </button>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {topicFilters.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      setQuery(topic);
                      setTab('Populares');
                    }}
                    className={`shrink-0 rounded-full border px-3 py-2 text-xs font-medium ${panelClass} ${textClass}`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={`border rounded-2xl ${panelClass}`}>
            <div className={`flex flex-col md:flex-row md:items-center md:justify-between gap-3 px-3 md:px-4 pt-3 md:pt-4 ${mutedClass}`}>
              <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                {TABS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTab(item)}
                    className={`shrink-0 px-3 py-2 rounded-lg text-sm font-medium ${tab === item ? 'bg-[#f7eef3] text-[#5a123f]' : `${mutedClass}`}`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 space-y-3">
              {filtered.length === 0 ? (
                <div className={`rounded-xl border border-dashed p-8 text-center ${panelClass}`}>
                  <Users className={`w-10 h-10 mx-auto mb-3 ${mutedClass}`} />
                  <h3 className={`text-lg font-semibold ${textClass}`}>Aún no hay conversaciones aquí</h3>
                  <p className={`mt-1 text-sm ${mutedClass}`}>Crea el primer post o cambia de tema para ver más actividad.</p>
                  <button type="button" onClick={onCreatePost} className="mt-4 px-4 py-2 rounded-xl bg-[#5a123f] text-white font-medium">
                    Crear publicación
                  </button>
                </div>
              ) : filtered.map((post) => (
                <article key={post.id} className={`border rounded-xl p-4 ${panelClass} hover:shadow-sm transition-shadow`}>
                  <button type="button" onClick={() => onPostClick?.(post.id)} className="w-full text-left">
                    <p className="inline-flex text-xs font-semibold px-2 py-1 rounded-full bg-[#ede9fe] text-[#5b21b6]">
                      {post.type || 'Comunidad'}
                    </p>
                    <h3 className={`mt-2 text-[18px] md:text-[20px] font-semibold leading-tight ${textClass}`}>{post.title}</h3>
                    <p className={`mt-2 text-[15px] ${mutedClass}`}>{post.context?.slice(0, 170)}</p>
                  </button>
                  <div className="mt-3 flex items-center justify-between">
                    <button type="button" onClick={() => onUserClick?.(post.author)} className={`text-sm font-medium ${mutedClass}`}>
                      {post.author?.name || 'Anónimo'}
                    </button>
                    <div className={`text-sm ${mutedClass} inline-flex items-center gap-4`}>
                      <span className="inline-flex items-center gap-1"><MessageCircle className="w-4 h-4" /> {post.commentsCount || 0}</span>
                      <span>{post.points || 0} pts</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className={`border rounded-2xl p-4 ${isDarkMode ? 'border-zinc-700 bg-[#2a2144]' : 'border-slate-200 bg-[#f5f3ff]'}`}>
            <p className={`text-[20px] md:text-[22px] font-semibold ${isDarkMode ? 'text-violet-100' : 'text-[#4c1d95]'}`}>¿Tienes algo que compartir?</p>
            <p className={`mt-1 text-sm ${isDarkMode ? 'text-violet-200' : 'text-violet-700'}`}>Publica ideas, preguntas y recursos para la comunidad.</p>
            <button type="button" onClick={onCreatePost} className="mt-3 px-4 py-2 rounded-xl bg-[#5a123f] text-white font-medium">
              Crear publicación
            </button>
          </div>
        </section>

        <aside className="space-y-4">
          <section className={`border rounded-2xl p-4 ${panelClass}`}>
            <div className="flex items-center justify-between mb-3">
              <h4 className={`text-xl font-semibold ${textClass}`}>Temas recomendados</h4>
            </div>
            <div className="space-y-3">
              {topicFilters.map((topic) => (
                <div key={topic} className={`flex items-center justify-between p-2 rounded-xl border ${panelClass}`}>
                  <div>
                    <p className={`font-medium ${textClass}`}>{topic}</p>
                    <p className={`text-xs ${mutedClass}`}>Foros y opiniones</p>
                  </div>
                  <button type="button" onClick={() => { setQuery(topic); setTab('Populares'); }} className="px-3 py-1 rounded-full text-sm bg-[#ede9fe] text-[#5b21b6] font-semibold">Ver</button>
                </div>
              ))}
            </div>
          </section>

          <section className={`border rounded-2xl p-4 ${panelClass}`}>
            <h4 className={`text-xl font-semibold mb-3 ${textClass}`}>Participantes recientes</h4>
            <div className="space-y-2">
              {recentAuthors.map((author) => (
                <button key={`recent-author-${author.id}`} type="button" onClick={() => onUserClick?.(author)} className={`w-full text-left p-2 rounded-xl border ${panelClass}`}>
                  <p className={`font-medium ${textClass}`}>{author.name || 'Estudiante'}</p>
                  <p className={`text-xs ${mutedClass}`}>Publicó recientemente</p>
                </button>
              ))}
              {recentAuthors.length === 0 && (
                <p className={`text-sm ${mutedClass}`}>Aún no hay participantes recientes.</p>
              )}
            </div>
          </section>

          <section className={`border rounded-2xl p-4 ${panelClass}`}>
            <h4 className={`text-xl font-semibold mb-3 ${textClass}`}>Temas populares</h4>
            <div className="space-y-2">
              <p className={mutedClass}># Profesores</p>
              <p className={mutedClass}># Cursos</p>
              <p className={mutedClass}># Sede</p>
              <p className={mutedClass}># VidaUniversitaria</p>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

