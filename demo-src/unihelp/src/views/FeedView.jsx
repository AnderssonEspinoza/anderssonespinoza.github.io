import React, { useEffect, useMemo, useState } from 'react';
import { Star, Ghost, Coins, Search, HelpCircle, Users2, MessageSquareText, Store, Plus, BookOpen, ClipboardList, CalendarDays, FileText, ImagePlus, Menu, X } from 'lucide-react';
import ProjectCard from '../components/feed/ProjectCard';
import { optimizeImageForUpload } from '../lib/imageUpload';

const FORUM_TOPICS = ['Profesores', 'Cursos', 'Sede', 'Consejos', 'Eventos', 'Trámites', 'Vida universitaria', 'Random universitario'];

export default function FeedView({
  posts,
  onPostClick,
  user,
  activeFilter,
  setActiveFilter,
  onUserClick,
  onHome,
  onOpenMarket,
  onUploadImage,
  onQuickPublish,
  isDarkMode,
  loading,
  isAdmin = false,
  mobileMenuOpen = false,
  onToggleMobileMenu = () => {}
}) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-[#ffffff]';
  const textClass = isDarkMode ? 'text-zinc-100' : 'text-slate-900';
  const mutedTextClass = isDarkMode ? 'text-zinc-400' : 'text-slate-600';
  const [query, setQuery] = useState('');
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCourse, setQuickCourse] = useState('');
  const [quickDescription, setQuickDescription] = useState('');
  const [quickTried, setQuickTried] = useState('');
  const [quickBlocked, setQuickBlocked] = useState('');
  const [quickGroupObjective, setQuickGroupObjective] = useState('');
  const [quickGroupSpots, setQuickGroupSpots] = useState('');
  const [quickGroupMode, setQuickGroupMode] = useState('');
  const [quickGroupContactChannel, setQuickGroupContactChannel] = useState('');
  const [quickGroupContactValue, setQuickGroupContactValue] = useState('');
  const [quickPollOptions, setQuickPollOptions] = useState(['', '']);
  const [quickPollDuration, setQuickPollDuration] = useState('24h');
  const [quickEventDate, setQuickEventDate] = useState('');
  const [quickEventPlace, setQuickEventPlace] = useState('');
  const [quickImageUrl, setQuickImageUrl] = useState('');
  const [quickImageName, setQuickImageName] = useState('');
  const [quickImagePreviewUrl, setQuickImagePreviewUrl] = useState('');
  const [quickUploadingImage, setQuickUploadingImage] = useState(false);
  const [quickUploadError, setQuickUploadError] = useState('');
  const [quickPublishing, setQuickPublishing] = useState(false);
  const [quickModeId, setQuickModeId] = useState('foro');
  const [mobileComposerOpen, setMobileComposerOpen] = useState(false);

  const feedTabs = [
    { id: 'Todos', label: 'Todos', icon: HelpCircle },
    { id: 'Dudas', label: 'Dudas', icon: HelpCircle },
    { id: 'Grupos', label: 'Grupos', icon: Users2 },
    { id: 'Foro', label: 'Foros', icon: MessageSquareText },
    { id: 'Encuestas', label: 'Encuestas', icon: ClipboardList }
  ];

  const quickComposerModes = [
    {
      id: 'foro',
      label: 'Foro',
      shortLabel: 'Foro',
      icon: MessageSquareText,
      type: 'Foro / Opinión',
      course: 'Vida universitaria',
      helper: 'Comparte una opinión, pregunta o tema para conversar con la comunidad.',
      placeholder: 'Cuenta qué quieres conversar, opinar o preguntar a la comunidad...'
    },
    {
      id: 'duda',
      label: 'Duda académica',
      shortLabel: 'Duda',
      icon: HelpCircle,
      type: 'Duda General',
      course: 'Consulta académica',
      helper: 'Cuéntanos qué no te sale o qué necesitas entender.',
      placeholder: 'Describe tu duda, el curso o tema, y qué parte te está trabando...'
    },
    {
      id: 'proyecto',
      label: 'Buscar grupo',
      shortLabel: 'Grupo',
      icon: Users2,
      type: 'Busco Grupo',
      course: 'General',
      helper: 'Ideal para buscar equipo, ideas o apoyo en un proyecto.',
      placeholder: 'Cuenta de qué trata el proyecto, qué roles buscas y cómo pueden sumarse...'
    },
    {
      id: 'encuesta',
      label: 'Encuesta',
      shortLabel: 'Encuesta',
      icon: ClipboardList,
      type: 'Foro / Opinión',
      course: 'Encuesta',
      helper: 'Lanza una pregunta rápida para escuchar a la comunidad.',
      placeholder: 'Escribe tu pregunta y las opciones o contexto de la encuesta...'
    },
    {
      id: 'recurso',
      label: 'Recurso',
      shortLabel: 'Recurso',
      icon: FileText,
      type: 'Laboratorio / Tarea',
      course: 'Recurso',
      helper: 'Comparte apuntes, guías, links útiles o materiales de estudio.',
      placeholder: 'Comparte el recurso, para qué curso sirve y cómo puede ayudar...'
    },
    {
      id: 'evento',
      label: 'Evento',
      shortLabel: 'Evento',
      icon: CalendarDays,
      type: 'Foro / Opinión',
      course: 'Evento',
      helper: 'Anuncia actividades, reuniones, ferias o fechas importantes.',
      placeholder: 'Cuenta qué evento es, cuándo será y por qué deberían ir...'
    }
  ];

  const quickMode = quickComposerModes.find((mode) => mode.id === quickModeId) || quickComposerModes[0];
  const QuickModeIcon = quickMode.icon;
  const isQuickGroup = quickMode.type === 'Busco Grupo';
  const isQuickForum = quickMode.id === 'foro';
  const isQuickPoll = quickMode.id === 'encuesta';
  const isQuickEvent = quickMode.id === 'evento';
  const canPublishQuick = Boolean(quickTitle.trim() && quickDescription.trim());

  useEffect(() => () => {
    if (quickImagePreviewUrl?.startsWith('blob:')) URL.revokeObjectURL(quickImagePreviewUrl);
  }, [quickImagePreviewUrl]);

  const clearQuickImage = () => {
    setQuickImageUrl('');
    setQuickImageName('');
    setQuickUploadError('');
    setQuickImagePreviewUrl((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
      return '';
    });
  };

  const resetQuickComposer = () => {
    setQuickTitle('');
    setQuickCourse('');
    setQuickDescription('');
    setQuickTried('');
    setQuickBlocked('');
    setQuickGroupObjective('');
    setQuickGroupSpots('');
    setQuickGroupMode('');
    setQuickGroupContactChannel('');
    setQuickGroupContactValue('');
    setQuickPollOptions(['', '']);
    setQuickPollDuration('24h');
    setQuickEventDate('');
    setQuickEventPlace('');
    clearQuickImage();
  };

  const handleQuickImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setQuickUploadError('');
    if (!onUploadImage) {
      setQuickUploadError('La subida de imágenes no está disponible.');
      event.target.value = '';
      return;
    }

    setQuickUploadingImage(true);
    try {
      const optimizedFile = await optimizeImageForUpload(file);
      const localPreview = URL.createObjectURL(optimizedFile);
      setQuickImagePreviewUrl((prev) => {
        if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
        return localPreview;
      });
      const imageUrl = await onUploadImage(optimizedFile);
      setQuickImageUrl(imageUrl);
      setQuickImageName(optimizedFile.name);
    } catch (err) {
      setQuickUploadError(err?.message || 'No se pudo subir la imagen.');
      setQuickImageUrl('');
      setQuickImageName('');
      setQuickImagePreviewUrl((prev) => {
        if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
        return '';
      });
    } finally {
      setQuickUploadingImage(false);
      event.target.value = '';
    }
  };

  const publishQuickPost = async () => {
    if (!onQuickPublish || !canPublishQuick || quickPublishing || quickUploadingImage) return;

    const pollOptions = quickPollOptions.map((option) => option.trim()).filter(Boolean);
    const enrichedDescription = isQuickPoll
      ? `${quickDescription.trim()}\n\nOpciones:\n${pollOptions.map((option, index) => `${index + 1}. ${option}`).join('\n')}\nDuración: ${quickPollDuration}`
      : isQuickEvent
        ? `${quickDescription.trim()}\n\nFecha: ${quickEventDate || 'Por definir'}\nLugar: ${quickEventPlace || 'Por definir'}`
        : quickDescription.trim();

    setQuickPublishing(true);
    try {
      await onQuickPublish({
        course: quickCourse.trim() || quickMode.course || 'General',
        type: quickMode.type,
        title: quickTitle.trim(),
        description: enrichedDescription,
        tried: quickTried.trim(),
        blocked: quickBlocked.trim(),
        isAnonymous: false,
        imageUrl: quickImageUrl || null,
        groupObjective: isQuickGroup ? quickGroupObjective.trim() : '',
        groupSpots: isQuickGroup && quickGroupSpots ? Number(quickGroupSpots) : null,
        groupMode: isQuickGroup ? quickGroupMode : '',
        groupContactChannel: isQuickGroup ? quickGroupContactChannel : '',
        groupContactValue: isQuickGroup ? quickGroupContactValue.trim() : ''
      });
      resetQuickComposer();
      setMobileComposerOpen(false);
    } finally {
      setQuickPublishing(false);
    }
  };

  const filteredPostsByQuery = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return posts;
    return posts.filter((post) => {
      const haystack = `${post.title || ''} ${post.description || ''} ${post.course || ''} ${post.type || ''}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }, [posts, query]);

  return (
    <div className="h-full">
      <div className={`md:hidden flex justify-between items-center p-4 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMobileMenu}
            className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-slate-800'}`}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        <button type="button" onClick={onHome} className="flex items-center gap-2">
          <img src="./favicon2.png" alt="Sherly" className={`w-10 h-10 rounded-lg rotate-[-10deg] border ${borderClass}`} />
          <h1 className={`text-xl font-semibold tracking-tight ${textClass}`}>Sherly.</h1>
        </button>
        </div>
        <div className={`flex items-center gap-3 bg-[#fff8df] border ${borderClass} px-3 py-1 rounded-full shadow-sm`}>
            <span className="inline-flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-600 fill-yellow-500" />
              <span className="font-semibold text-sm text-black">{user?.points}</span>
            </span>
          <span className="inline-flex items-center gap-1">
            <Coins className="w-4 h-4 text-sky-700" />
              <span className="font-semibold text-sm text-black">{user?.coins ?? 0}</span>
            </span>
        </div>
      </div>

      <div className="p-5 md:px-8 md:py-8 xl:px-10 2xl:px-12 space-y-5">
        <div className="hidden md:flex items-start justify-between gap-5">
          <div>
            <h2 className={`text-[24px] md:text-[27px] leading-[1.1] font-semibold tracking-tight ${textClass}`}>Tu campus en un solo lugar</h2>
            <p className={`text-base font-medium mt-1 ${mutedTextClass}`}>Comparte, aprende y crece con tu comunidad.</p>
          </div>
          <div className={`w-[420px] border ${borderClass} rounded-2xl px-4 py-3 ${bgClass} flex items-center gap-3`}>
            <Search className={`w-4 h-4 ${mutedTextClass}`} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar en la comunidad, temas, personas..."
              className={`w-full bg-transparent outline-none text-sm font-semibold ${textClass} placeholder:${mutedTextClass}`}
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {feedTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl border ${borderClass} text-sm font-medium transition-all ${
                  activeFilter === tab.id
                    ? (isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white')
                    : `${bgClass} ${textClass} hover:${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'}`
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenMarket}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl border ${borderClass} text-sm font-medium ${bgClass} ${textClass} hover:${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'}`}
          >
            <Store className="w-4 h-4" />
            Market
          </button>
        </div>

        <div className="hidden md:block">
          <section className={`border ${borderClass} rounded-2xl ${bgClass} p-4 md:p-5`}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h3 className={`text-base md:text-lg font-semibold ${textClass}`}>Empieza en Sherly</h3>
                <p className={`text-xs md:text-sm font-medium ${mutedTextClass}`}>Una guía rápida para entender lo principal sin estorbar al publicar.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              {[
                {
                  icon: BookOpen,
                  title: 'Publica una duda',
                  desc: 'Usa Académico cuando necesites una respuesta concreta.',
                  accent: isDarkMode ? 'bg-zinc-800' : 'bg-[#f3fbf6]'
                },
                {
                  icon: MessageSquareText,
                  title: 'Opina en foro',
                  desc: 'Comparte temas de la universidad sin mezclarlo con tareas.',
                  accent: isDarkMode ? 'bg-zinc-800' : 'bg-[#fbf7fb]'
                },
                {
                  icon: Store,
                  title: 'Compra o vende',
                  desc: 'Campus Market centraliza lo que se mueve dentro del campus.',
                  accent: isDarkMode ? 'bg-zinc-800' : 'bg-[#f5f7fb]'
                },
                {
                  icon: Coins,
                  title: 'Tienda accesible',
                  desc: 'Personaliza tu perfil con stickers, marcos y banners usando monedas.',
                  accent: isDarkMode ? 'bg-zinc-800' : 'bg-[#fff8ef]'
                }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className={`rounded-xl border ${borderClass} ${item.accent} p-3`}>
                    <div className={`inline-flex items-center gap-2 text-sm font-semibold ${textClass}`}>
                      <Icon className="w-4 h-4" />
                      {item.title}
                    </div>
                    <p className={`mt-2 text-xs md:text-sm font-medium leading-relaxed ${mutedTextClass}`}>{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className={`md:hidden border ${borderClass} rounded-2xl ${bgClass} p-3`}>
          <div className="flex items-center gap-2">
            <div className={`w-9 h-9 rounded-full border ${borderClass} flex shrink-0 items-center justify-center ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} font-semibold ${textClass}`}>
              {user?.name?.slice(0, 1)?.toUpperCase() || 'S'}
            </div>
            <button
              type="button"
              onClick={() => setMobileComposerOpen(true)}
              className={`min-w-0 h-11 flex-1 rounded-full border ${borderClass} px-4 text-left text-sm font-medium cursor-text ${
                isDarkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-slate-50 text-slate-500'
              }`}
              aria-label="Escribir una publicación"
            >
              ¿Qué quieres compartir?
            </button>
            <button
              type="button"
              onClick={() => setMobileComposerOpen(true)}
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-zinc-100' : 'bg-white text-[#5a123f]'}`}
              aria-label="Añadir imagen"
            >
              <ImagePlus className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div
          className={`${mobileComposerOpen ? 'fixed inset-0 z-[80] flex items-end bg-black/50 p-0' : 'hidden'} md:block md:static md:bg-transparent md:p-0`}
          onClick={(event) => {
            if (event.target === event.currentTarget) setMobileComposerOpen(false);
          }}
        >
        <div className={`w-full max-h-[92vh] overflow-y-auto border ${borderClass} rounded-t-[28px] md:rounded-2xl ${bgClass} p-4 md:p-5 pb-0 md:pb-5 md:max-h-none md:overflow-visible`}>
          <div className={`md:hidden sticky top-0 z-10 -mx-4 -mt-4 mb-4 flex items-center justify-between border-b ${borderClass} ${bgClass} px-4 py-3`}>
            <div>
              <h3 className={`text-base font-semibold ${textClass}`}>Crear publicación</h3>
              <p className={`text-xs font-medium ${mutedTextClass}`}>{quickMode.helper}</p>
            </div>
            <button
              type="button"
              onClick={() => setMobileComposerOpen(false)}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-zinc-100' : 'bg-white text-slate-800'}`}
              aria-label="Cerrar publicador"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="md:hidden -mx-1 mb-3 overflow-x-auto pb-1 scrollbar-hide">
            <div className="flex gap-2 px-1">
              {quickComposerModes.map((item) => {
                const Icon = item.icon;
                const isSelected = item.id === quickModeId;
                return (
                  <button
                    key={`mobile-${item.label}`}
                    type="button"
                    onClick={() => setQuickModeId(item.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      isSelected
                        ? (isDarkMode ? 'border-white bg-white text-black' : 'border-[#5a123f] bg-[#5a123f] text-white')
                        : (isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-200' : 'border-slate-200 bg-slate-50 text-slate-700')
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="hidden md:flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className={`w-9 h-9 rounded-full border ${borderClass} flex items-center justify-center ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} font-semibold`}>
                {user?.name?.slice(0, 1)?.toUpperCase() || 'S'}
              </div>
              <p className={`text-base md:text-lg font-semibold truncate ${mutedTextClass}`}>¿Qué quieres compartir con la comunidad?</p>
            </div>
            <button
              type="button"
              onClick={publishQuickPost}
              className={`hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-xl border ${borderClass} text-sm font-medium ${
                isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white'
              }`}
              disabled={!canPublishQuick || quickPublishing || quickUploadingImage}
            >
              <Plus className="w-4 h-4" />
                {quickPublishing ? 'Publicando...' : quickUploadingImage ? 'Subiendo...' : 'Publicar'}
            </button>
          </div>
          <div className={`hidden md:flex mb-3 flex-wrap items-center gap-2 text-xs md:text-sm ${mutedTextClass}`}>
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-semibold ${
              isDarkMode
                ? 'border-zinc-700 bg-zinc-800 text-zinc-100'
                : 'border-[#ead7e4] bg-[#fbf7fb] text-[#5a123f]'
            }`}>
              <QuickModeIcon className="w-4 h-4" />
              {quickMode.label}
            </span>
            <span className="font-medium">{quickMode.helper}</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <input
              value={quickCourse}
              onChange={(event) => setQuickCourse(event.target.value)}
              placeholder={isQuickForum ? 'Tema / etiqueta' : isQuickGroup ? 'Curso o tema del grupo' : 'Curso o tema'}
              className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                isDarkMode
                  ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                  : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
              }`}
            />
            <input
              value={quickTitle}
              onChange={(event) => setQuickTitle(event.target.value)}
              placeholder={isQuickForum ? 'Título de la conversación' : isQuickGroup ? 'Título del grupo' : isQuickPoll ? 'Pregunta de la encuesta' : isQuickEvent ? 'Título del evento' : 'Título de la publicación'}
              className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                isDarkMode
                  ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                  : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
              }`}
            />
          </div>
          {isQuickForum && (
            <div className="mb-3 flex flex-wrap gap-2">
              {FORUM_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setQuickCourse(topic)}
                  className={`border ${borderClass} px-3 py-1 rounded-full text-xs font-semibold shadow-sm ${
                    quickCourse === topic
                      ? (isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white')
                      : (isDarkMode ? 'bg-zinc-800 text-zinc-100' : 'bg-white text-slate-700')
                  }`}
                >
                  {topic}
                </button>
              ))}
            </div>
          )}
          <textarea
            value={quickDescription}
            onChange={(event) => setQuickDescription(event.target.value)}
            placeholder={quickMode.placeholder}
            className={`w-full min-h-[88px] md:min-h-[104px] max-h-[360px] resize-none rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
              isDarkMode
                ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
              }`}
          />
          <div className={`mt-3 rounded-xl border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-50'} p-3`}>
            {quickImageUrl ? (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {quickImagePreviewUrl ? (
                  <img src={quickImagePreviewUrl} alt="Preview" className="w-full sm:w-32 h-28 object-cover rounded-xl border border-slate-200" />
                ) : (
                  <div className={`w-full sm:w-32 h-28 rounded-xl border ${borderClass} ${bgClass} flex items-center justify-center`}>
                    <ImagePlus className="w-6 h-6" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold truncate ${textClass}`}>{quickImageName || 'Imagen adjunta'}</p>
                  <p className={`text-xs font-medium ${mutedTextClass}`}>Lista para publicar.</p>
                </div>
                <button
                  type="button"
                  onClick={clearQuickImage}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border ${borderClass} ${bgClass} ${textClass} px-3 py-2 text-xs font-semibold`}
                >
                  <X className="w-4 h-4" />
                  Quitar
                </button>
              </div>
            ) : (
              <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed ${borderClass} ${bgClass} px-3 py-3`}>
                <span className="min-w-0">
                  <span className={`flex items-center gap-2 text-sm font-semibold ${textClass}`}>
                    <ImagePlus className="w-4 h-4" />
                    Añadir imagen
                  </span>
                </span>
                <span className={`shrink-0 rounded-lg border ${borderClass} px-3 py-1 text-xs font-semibold ${textClass}`}>Elegir</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleQuickImageChange} disabled={quickUploadingImage} />
              </label>
            )}
            {quickUploadingImage && <p className="mt-2 text-xs font-semibold text-blue-600">Optimizando y subiendo imagen...</p>}
            {quickUploadError && <p className="mt-2 text-xs font-semibold text-red-600">{quickUploadError}</p>}
          </div>
          {!isQuickForum && !isQuickGroup && !isQuickPoll && !isQuickEvent && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <textarea
                value={quickTried}
                onChange={(event) => setQuickTried(event.target.value)}
                placeholder="Qué intentaste (opcional)"
                className={`min-h-[84px] resize-none rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode
                    ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
                }`}
              />
              <textarea
                value={quickBlocked}
                onChange={(event) => setQuickBlocked(event.target.value)}
                placeholder="Dónde te bloqueaste (opcional)"
                className={`min-h-[84px] resize-none rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode
                    ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
                }`}
              />
            </div>
          )}
          {isQuickGroup && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <input
                value={quickGroupObjective}
                onChange={(event) => setQuickGroupObjective(event.target.value)}
                placeholder="Objetivo del grupo (opcional)"
                className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode
                    ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
                }`}
              />
              <input
                value={quickGroupSpots}
                type="number"
                min="1"
                max="50"
                onChange={(event) => setQuickGroupSpots(event.target.value)}
                placeholder="Cupos (1-50)"
                className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode
                    ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
                }`}
              />
              <select
                value={quickGroupMode}
                onChange={(event) => setQuickGroupMode(event.target.value)}
                className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-100 focus:border-zinc-500' : 'border-slate-200 bg-slate-50 text-slate-900 focus:border-[#9f6b8d]'
                }`}
              >
                <option value="">Modalidad</option>
                <option value="Presencial">Presencial</option>
                <option value="Virtual">Virtual</option>
                <option value="Mixto">Mixto</option>
              </select>
              <select
                value={quickGroupContactChannel}
                onChange={(event) => setQuickGroupContactChannel(event.target.value)}
                className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-100 focus:border-zinc-500' : 'border-slate-200 bg-slate-50 text-slate-900 focus:border-[#9f6b8d]'
                }`}
              >
                <option value="">Canal de contacto</option>
                <option value="Discord">Discord</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="Otro">Otro</option>
              </select>
              <input
                value={quickGroupContactValue}
                onChange={(event) => setQuickGroupContactValue(event.target.value)}
                placeholder="Link del grupo (opcional y privado)"
                className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode
                    ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
                }`}
              />
            </div>
          )}
          {isQuickPoll && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              {quickPollOptions.map((option, index) => (
                <input
                  key={`poll-option-${index}`}
                  value={option}
                  onChange={(event) => {
                    const next = [...quickPollOptions];
                    next[index] = event.target.value;
                    setQuickPollOptions(next);
                  }}
                  placeholder={`Opción ${index + 1}`}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                    isDarkMode
                      ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                      : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
                  }`}
                />
              ))}
              {quickPollOptions.length < 6 && (
                <button type="button" onClick={() => setQuickPollOptions((prev) => [...prev, ''])} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-100' : 'border-slate-200 bg-white text-slate-900'}`}>
                  + Agregar opción
                </button>
              )}
              {quickPollOptions.length > 2 && (
                <button type="button" onClick={() => setQuickPollOptions((prev) => prev.slice(0, -1))} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-100' : 'border-slate-200 bg-white text-slate-900'}`}>
                  - Quitar opción
                </button>
              )}
              <select
                value={quickPollDuration}
                onChange={(event) => setQuickPollDuration(event.target.value)}
                className={`md:col-span-2 rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-100 focus:border-zinc-500' : 'border-slate-200 bg-slate-50 text-slate-900 focus:border-[#9f6b8d]'
                }`}
              >
                <option value="12h">Duración: 12 horas</option>
                <option value="24h">Duración: 24 horas</option>
                <option value="48h">Duración: 48 horas</option>
                <option value="7d">Duración: 7 días</option>
              </select>
            </div>
          )}
          {isQuickEvent && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              <input
                type="datetime-local"
                value={quickEventDate}
                onChange={(event) => setQuickEventDate(event.target.value)}
                className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-100 focus:border-zinc-500' : 'border-slate-200 bg-slate-50 text-slate-900 focus:border-[#9f6b8d]'
                }`}
              />
              <input
                value={quickEventPlace}
                onChange={(event) => setQuickEventPlace(event.target.value)}
                placeholder="Lugar del evento"
                className={`rounded-xl border px-3 py-2 text-sm font-medium outline-none ${
                  isDarkMode
                    ? 'border-zinc-700 bg-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-500'
                    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-500 focus:border-[#9f6b8d]'
                }`}
              />
            </div>
          )}
          <div className={`hidden md:block mt-2 text-xs font-medium ${mutedTextClass}`}>
            Se publicará como <span className={textClass}>{quickMode.type}</span> en <span className={textClass}>{quickCourse.trim() || quickMode.course}</span>.
          </div>
          <div className={`mt-4 pt-4 border-t ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'} hidden md:grid md:grid-cols-5 gap-2`}>
            {quickComposerModes.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === quickModeId;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setQuickModeId(item.id);
                  }}
                  className={`shrink-0 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs md:text-sm font-medium transition-colors ${
                    isSelected
                      ? (isDarkMode ? 'border-white bg-white text-black' : 'border-[#5a123f] bg-[#5a123f] text-white')
                      : (isDarkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700' : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white')
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>
          <div className={`md:hidden sticky bottom-0 -mx-4 mt-4 border-t ${borderClass} ${bgClass} p-4`}>
            <button
              type="button"
              onClick={publishQuickPost}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-2xl border ${borderClass} px-4 py-3 text-sm font-semibold ${
                isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white'
              } disabled:opacity-50`}
              disabled={!canPublishQuick || quickPublishing || quickUploadingImage}
            >
              <Plus className="w-4 h-4" />
              {quickPublishing ? 'Publicando...' : quickUploadingImage ? 'Subiendo...' : 'Publicar'}
            </button>
          </div>
        </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className={`border ${borderClass} rounded-2xl overflow-hidden ${bgClass} animate-pulse`}>
                <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-32`} />
                <div className="p-4 space-y-3">
                  <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-4 w-3/4 rounded-full`} />
                  <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-3 w-full rounded-full`} />
                  <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-3 w-2/3 rounded-full`} />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPostsByQuery.length === 0 ? (
          <div className={`text-center py-20 border ${borderClass} border-dashed rounded-2xl ${bgClass}`}>
            <Ghost className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'opacity-20 text-white' : 'opacity-50 text-black'}`} />
            <h3 className={`text-2xl font-semibold mb-2 ${textClass}`}>Nada por aquí</h3>
            <p className="font-medium text-slate-500">No hay publicaciones en esta categoría.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
            {filteredPostsByQuery.map(post => (
              <ProjectCard
                key={post.id}
                post={post}
                onClick={() => onPostClick(post.id)}
                onUserClick={onUserClick}
                isDarkMode={isDarkMode}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

