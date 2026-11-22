import React, { useMemo, useRef, useState } from 'react';
import { Search, BookOpen, ChevronDown, MessageCircle, ArrowBigUp, CheckCircle2, Plus } from 'lucide-react';
import { isAvatarImage } from '../lib/avatar';

export default function AcademicView({ posts, currentUser, onPostClick, onUserClick, onCreatePost, isDarkMode }) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Todos');
  const searchInputRef = useRef(null);
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const cardBg = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-zinc-100' : 'text-slate-900';
  const mutedClass = isDarkMode ? 'text-zinc-400' : 'text-slate-500';

  const tabs = ['Todos', 'Dudas', 'Grupos', 'Respuestas', 'Mis publicaciones'];

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts
      .filter((post) => {
        if (activeTab === 'Dudas') {
          const isDuda = post.type === 'Duda General' || post.type === 'Laboratorio' || post.type === 'Laboratorio / Tarea';
          if (!isDuda) return false;
        }
        if (activeTab === 'Grupos' && post.type !== 'Busco Grupo') return false;
        if (activeTab === 'Respuestas') {
          const comments = post.commentsCount ?? post.comments?.length ?? 0;
          if (comments <= 0) return false;
        }
        if (activeTab === 'Mis publicaciones' && post.author?.id !== currentUser?.id) return false;
        if (!q) return true;
        const haystack = `${post.title || ''} ${post.description || ''} ${post.course || ''}`.toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bt - at;
      });
  }, [posts, query, activeTab, currentUser?.id]);

  const popularSubjects = useMemo(() => {
    const counts = new Map();
    list.forEach((post) => counts.set(post.course || 'General', (counts.get(post.course || 'General') || 0) + 1));
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  }, [list]);

  const resources = useMemo(
    () => list.filter((post) => post.hasImage || /pdf|resumen|guía|apunte/i.test(`${post.title} ${post.description}`)).slice(0, 4),
    [list]
  );

  const quickFilters = ['Mas recientes', 'Todas las materias', 'Todos los cursos', 'Tipo de publicacion'];

  const handleQuickFilter = (label) => {
    if (label === 'Tipo de publicacion') {
      setActiveTab('Dudas');
      return;
    }
    setQuery('');
    setActiveTab('Todos');
    if (label === 'Todas las materias') {
      searchInputRef.current?.focus();
    }
  };

  const formatDate = (value) => {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  const courseTone = (course) => {
    const val = String(course || '').toLowerCase();
    if (val.includes('program')) return 'bg-[#ede9fe] text-[#5b21b6] border-[#ddd6fe]';
    if (val.includes('base') || val.includes('dato')) return 'bg-[#dcfce7] text-[#166534] border-[#bbf7d0]';
    if (val.includes('cálculo') || val.includes('calculo')) return 'bg-[#ffedd5] text-[#9a3412] border-[#fed7aa]';
    if (val.includes('física') || val.includes('fisica')) return 'bg-[#dbeafe] text-[#1d4ed8] border-[#bfdbfe]';
    return 'bg-[#f1f5f9] text-[#334155] border-[#e2e8f0]';
  };

  return (
    <div className="p-5 md:px-7 md:py-8 xl:px-8 2xl:px-10">
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">
        <section className="space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-3 mb-1">
                <span className={`w-12 h-12 rounded-2xl border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-[#f3ecff]'} inline-flex items-center justify-center`}>
                  <BookOpen className={`w-6 h-6 ${isDarkMode ? 'text-zinc-100' : 'text-[#6d28d9]'}`} />
                </span>
                <h2 className={`text-[24px] md:text-[27px] leading-[1.08] font-semibold tracking-tight ${textClass}`}>Académico</h2>
              </div>
              <p className={`text-base font-medium ${mutedClass}`}>Encuentra respuestas, comparte conocimientos y mejora juntos.</p>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <div className={`w-[520px] border ${borderClass} rounded-2xl px-4 py-3 ${cardBg} flex items-center gap-3`}>
                <Search className={`w-4 h-4 ${mutedClass}`} />
                <input
                  ref={searchInputRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar preguntas, temas o materias..."
                  className={`w-full bg-transparent outline-none text-sm font-semibold ${textClass} placeholder:${mutedClass}`}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-zinc-700 pb-2">
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab ? (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#f7eef3] text-[#5a123f]') : (isDarkMode ? 'text-zinc-300' : 'text-slate-600')}`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onCreatePost}
              className={`hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium ${isDarkMode ? 'border-zinc-600 bg-zinc-800 text-white' : 'border-[#6c1b4f] bg-[#5a123f] text-white'}`}
            >
              <Plus className="w-4 h-4" />
              Nueva publicación
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {quickFilters.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => handleQuickFilter(label)}
                className={`inline-flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm font-semibold ${borderClass} ${cardBg} ${textClass}`}
              >
                {label}
                <ChevronDown className="w-4 h-4" />
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {list.length === 0 ? (
              <div className={`rounded-2xl border border-dashed ${borderClass} ${cardBg} p-8 text-center`}>
                <BookOpen className={`w-10 h-10 mx-auto mb-3 ${mutedClass}`} />
                <h3 className={`text-lg font-semibold ${textClass}`}>No hay publicaciones académicas con ese filtro</h3>
                <p className={`mt-1 text-sm ${mutedClass}`}>Cambia el filtro o publica una duda para que la comunidad te ayude.</p>
                <button
                  type="button"
                  onClick={onCreatePost}
                  className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium ${isDarkMode ? 'border-zinc-600 bg-zinc-800 text-white' : 'border-[#6c1b4f] bg-[#5a123f] text-white'}`}
                >
                  <Plus className="w-4 h-4" />
                  Nueva publicación
                </button>
              </div>
            ) : list.map((post) => {
              const comments = post.commentsCount ?? post.comments?.length ?? 0;
              return (
                <article key={post.id} onClick={() => onPostClick(post.id)} className={`rounded-2xl border ${borderClass} ${cardBg} px-5 py-4 cursor-pointer hover:shadow-md transition-shadow`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold border ${courseTone(post.course)}`}>{post.course || post.type}</span>
                        {post.solved && (
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold border ${isDarkMode ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Resuelto
                          </span>
                        )}
                      </div>
                      <h3 className={`text-[22px] md:text-[24px] leading-[1.15] font-semibold tracking-tight mb-1.5 ${textClass}`}>{post.title}</h3>
                      <p className={`text-[15px] ${mutedClass} line-clamp-2`}>{post.description}</p>
                    </div>
                      <span className={`text-xs font-medium whitespace-nowrap ${mutedClass}`}>{formatDate(post.createdAt)}</span>
                  </div>
                  <div className={`mt-3 pt-3 border-t ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'} flex items-center justify-between`}>
                    <button
                      type="button"
                      className="flex items-center gap-2 min-w-0"
                      onClick={(event) => {
                        event.stopPropagation();
                        onUserClick(post.author);
                      }}
                    >
                      <span className={`w-8 h-8 rounded-full border ${isDarkMode ? 'border-zinc-600 bg-zinc-800' : 'border-slate-300 bg-slate-50'} overflow-hidden inline-flex items-center justify-center`}>
                        {isAvatarImage(post.author?.avatar) ? (
                          <img src={post.author.avatar} alt={post.author.name || 'Autor'} className="w-full h-full object-cover" loading="lazy" decoding="async" />
                        ) : (
                          <span className="text-sm">{post.author?.avatar || '🙂'}</span>
                        )}
                      </span>
                      <span className={`text-sm font-medium truncate ${textClass}`}>{post.author?.name}</span>
                    </button>
                    <div className={`inline-flex items-center gap-5 text-sm ${mutedClass}`}>
                      <span className="inline-flex items-center gap-1.5"><MessageCircle className="w-4 h-4" />{comments}</span>
                      <span className="inline-flex items-center gap-1.5"><ArrowBigUp className="w-4 h-4" />{Math.max(0, Math.floor((post.points || 0) / 5))}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <aside className="hidden xl:block space-y-4">
          <section className={`rounded-2xl border ${borderClass} ${cardBg} p-4`}>
            <h3 className={`text-lg font-semibold mb-3 ${textClass}`}>Materias populares</h3>
            <div className="space-y-2">
              {popularSubjects.map(([name, total]) => (
                <div key={name} className={`rounded-xl border ${borderClass} px-3 py-2 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-50'}`}>
                  <p className={`font-medium text-sm truncate ${textClass}`}>{name}</p>
                  <p className={`text-xs ${mutedClass}`}>{total} publicaciones</p>
                </div>
              ))}
            </div>
          </section>

          <section className={`rounded-2xl border ${borderClass} ${cardBg} p-4`}>
            <h3 className={`text-lg font-semibold mb-3 ${textClass}`}>Recursos destacados</h3>
            <div className="space-y-2">
              {resources.map((resource) => (
                <div key={resource.id} className={`rounded-xl border ${borderClass} px-3 py-2 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-50'}`}>
                  <p className={`font-medium text-sm truncate ${textClass}`}>{resource.title}</p>
                  <p className={`text-xs ${mutedClass}`}>{resource.course || 'PDF'}</p>
                </div>
              ))}
            </div>
          </section>

        </aside>
      </div>
    </div>
  );
}

