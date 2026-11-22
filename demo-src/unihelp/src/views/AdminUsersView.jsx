import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, MessageCircle, RefreshCw, Search, Shield, Trash2 } from 'lucide-react';

export default function AdminUsersView({ onBack, onSearchUsers, onListWhatsappWelcomeUsers, onDeleteUser, isDarkMode }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState('');
  const [error, setError] = useState('');
  const [rows, setRows] = useState([]);
  const [welcomeRows, setWelcomeRows] = useState([]);
  const [welcomeLoading, setWelcomeLoading] = useState(false);
  const [welcomeError, setWelcomeError] = useState('');
  const requestIdRef = useRef(0);
  const trimmedQuery = query.trim();

  const getWhatsappPhone = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return '';

    try {
      const candidate = raw.startsWith('http://') || raw.startsWith('https://') ? raw : `https://${raw}`;
      const url = new URL(candidate);
      const host = url.hostname.replace(/^www\./, '').toLowerCase();
      if (host === 'wa.me') {
        return url.pathname.replace(/\D/g, '');
      }
      if (host.endsWith('whatsapp.com')) {
        return (url.searchParams.get('phone') || '').replace(/\D/g, '');
      }
    } catch {
      // Fallback below supports raw phone numbers pasted directly.
    }

    const digits = raw.replace(/\D/g, '');
    if (digits.length >= 8 && digits.length <= 15) return digits;
    return '';
  };

  const toWhatsappBaseUrl = (value) => {
    const phone = getWhatsappPhone(value);
    return phone ? `https://wa.me/${phone}` : '';
  };

  const getWhatsappPreview = (value) => {
    const phone = getWhatsappPhone(value);
    if (!phone) return 'WhatsApp sin formato válido';
    return `WhatsApp termina en ${phone.slice(-4)}`;
  };

  const getWhatsappWelcomeUrl = (user) => {
    const baseUrl = toWhatsappBaseUrl(user?.whatsappLink);
    if (!baseUrl) return '';
    const firstName = String(user?.name || '').trim().split(/\s+/)[0] || 'crack';
    const message = `Hola ${firstName}, soy el creador de Sherly. Gracias por registrarte y ser parte de esta comunidad UTP. Ya tienes tu regalo activo en Sherly. Cualquier duda o sugerencia me escribes por aquí.`;
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}text=${encodeURIComponent(message)}`;
  };

  const loadWelcomeContacts = useCallback(async () => {
    if (!onListWhatsappWelcomeUsers) return;
    setWelcomeLoading(true);
    setWelcomeError('');
    try {
      const users = await onListWhatsappWelcomeUsers();
      setWelcomeRows(users || []);
    } catch (err) {
      setWelcomeError(err?.message || 'No se pudo cargar usuarios con WhatsApp.');
      setWelcomeRows([]);
    } finally {
      setWelcomeLoading(false);
    }
  }, [onListWhatsappWelcomeUsers]);

  const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const highlightMatch = (value, rawNeedle) => {
    const text = String(value || '');
    const needle = String(rawNeedle || '').trim();
    if (!needle || needle.length < 2) return text;

    const regex = new RegExp(`(${escapeRegExp(needle)})`, 'ig');
    const parts = text.split(regex);
    return parts.map((part, index) => {
      const isHit = part.toLowerCase() === needle.toLowerCase();
      if (!isHit) return <React.Fragment key={`${part}-${index}`}>{part}</React.Fragment>;
      return (
        <mark
          key={`${part}-${index}`}
          className={`px-0.5 rounded ${isDarkMode ? 'bg-yellow-500/30 text-yellow-100' : 'bg-yellow-200 text-black'}`}
        >
          {part}
        </mark>
      );
    });
  };

  const runSearch = useCallback(async (rawQuery) => {
    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) {
      setError('');
      setRows([]);
      return;
    }
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    try {
      const users = await onSearchUsers(trimmed, { limit: 20 });
      if (requestId !== requestIdRef.current) return;
      setRows(users || []);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      setError(err?.message || 'No se pudo buscar usuarios.');
      setRows([]);
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [onSearchUsers]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setError('');
      setRows([]);
      setLoading(false);
      return;
    }
    const timer = setTimeout(() => {
      runSearch(trimmed);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  useEffect(() => {
    loadWelcomeContacts();
  }, [loadWelcomeContacts]);

  const handleDelete = async (user) => {
    if (!user?.id || deletingUserId) return;
    const ok = window.confirm(`¿Eliminar al usuario @${user.username}? Esta acción no se puede deshacer.`);
    if (!ok) return;
    try {
      setDeletingUserId(user.id);
      await onDeleteUser(user.id);
      setRows((prev) => prev.filter((u) => u.id !== user.id));
      setWelcomeRows((prev) => prev.filter((u) => u.id !== user.id));
    } catch (err) {
      setError(err?.message || 'No se pudo eliminar el usuario.');
    } finally {
      setDeletingUserId('');
    }
  };

  return (
    <div className={`h-full ${bgClass} flex flex-col relative max-w-4xl mx-auto md:border-x ${borderClass} min-h-screen transition-colors duration-300`}>
      <div className={`flex items-center gap-4 p-6 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
        <button type="button" onClick={onBack} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className={`text-2xl font-semibold  flex items-center gap-2 ${textClass}`}>
          <Shield className="w-6 h-6" /> Gestionar Usuarios
        </h1>
      </div>

      <div className="p-6 md:p-10 space-y-5 pb-28">
        <div className={`border ${borderClass} rounded-2xl p-4 ${isDarkMode ? 'bg-zinc-800' : 'bg-[#ecfccb]'} shadow-sm`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className={`font-semibold  text-sm ${textClass}`}>Primeros 70 con WhatsApp</p>
              <p className={`mt-1 text-xs font-bold ${isDarkMode ? 'text-zinc-400' : 'text-slate-700'}`}>
                Botón manual: abre WhatsApp con mensaje listo, tú decides si presionas enviar.
              </p>
            </div>
            <button
              type="button"
              onClick={loadWelcomeContacts}
              disabled={welcomeLoading}
              className={`inline-flex items-center justify-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold  text-xs ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-white text-black'} shadow-sm ${welcomeLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <RefreshCw className={`w-4 h-4 ${welcomeLoading ? 'animate-spin' : ''}`} /> Actualizar
            </button>
          </div>

          {welcomeError && <p className="mt-3 text-xs font-semibold  text-red-600">{welcomeError}</p>}

          {!welcomeLoading && welcomeRows.length === 0 && !welcomeError && (
            <p className={`mt-4 text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
              Aún no hay usuarios con WhatsApp registrado.
            </p>
          )}

          {welcomeRows.length > 0 && (
            <div className="mt-4 max-h-[360px] overflow-y-auto pr-1 space-y-3">
              {welcomeRows.map((u, index) => {
                const whatsappUrl = getWhatsappWelcomeUrl(u);
                return (
                  <div key={u.id} className={`border ${borderClass} rounded-xl p-3 ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">
                          #{index + 1} {u.name} <span className={`${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>@{u.username}</span>
                        </p>
                        <p className={`text-[11px] font-bold truncate ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>{u.maskedEmail || u.email}</p>
                        <p className={`text-[11px] font-semibold  truncate ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                          {u.contactBonusClaimedAt ? 'Bono WSP reclamado' : 'WhatsApp registrado'} · {getWhatsappPreview(u.whatsappLink)}
                        </p>
                      </div>
                      <a
                        href={whatsappUrl || undefined}
                        target="_blank"
                        rel="noreferrer"
                        aria-disabled={!whatsappUrl}
                        onClick={(e) => {
                          if (!whatsappUrl) e.preventDefault();
                        }}
                        className={`inline-flex items-center justify-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold  text-xs shadow-sm ${whatsappUrl ? 'bg-[#86efac] text-black' : 'bg-slate-300 text-slate-600 cursor-not-allowed'}`}
                      >
                        <MessageCircle className="w-4 h-4" /> Enviar WSP
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className={`border ${borderClass} rounded-2xl p-4 ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fdfbf7]'} shadow-sm`}>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') runSearch(query);
              }}
              placeholder="Buscar por nombre, @usuario o correo"
              className={`flex-1 p-3 border ${borderClass} rounded-xl font-bold ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}
            />
            <button
              type="button"
              onClick={() => runSearch(query)}
              disabled={loading}
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 border ${borderClass} px-4 py-3 rounded-xl font-semibold  text-sm ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#eff6ff] text-black'} shadow-sm ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              <Search className="w-4 h-4" /> {loading ? 'Buscando' : 'Buscar'}
            </button>
          </div>
          <p className={`mt-2 text-[11px] font-semibold  ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
            Filtra en vivo desde 2 letras.
          </p>
          {error && <p className="mt-3 text-xs font-semibold  text-red-600">{error}</p>}
        </div>

        {rows.length === 0 && !loading && (
          <div className={`text-center py-10 border ${borderClass} border-dashed rounded-2xl ${isDarkMode ? 'bg-zinc-900 text-zinc-300' : 'bg-[#fdfbf7] text-slate-600'}`}>
            {trimmedQuery.length < 2 ? (
              <>
                <p className="font-semibold">Escribe al menos 2 letras para buscar.</p>
                <p className={`mt-2 text-xs font-bold ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Puedes buscar por nombre, @usuario o correo.</p>
              </>
            ) : (
              <>
                <p className="font-semibold">No encontramos usuarios para “{trimmedQuery}”.</p>
                <p className={`mt-2 text-xs font-bold ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Prueba con menos letras o con el @usuario.</p>
              </>
            )}
          </div>
        )}

        {rows.length > 0 && !loading && trimmedQuery.length >= 2 && (
          <p className={`text-xs font-semibold  ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
            Mostrando {rows.length} resultado{rows.length === 1 ? '' : 's'} para “{trimmedQuery}”
          </p>
        )}

        {rows.map((u) => (
          <div key={u.id} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-4 rounded-2xl shadow-sm`}>
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-semibold truncate">{highlightMatch(u.name, trimmedQuery)} <span className={`${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>@{highlightMatch(u.username, trimmedQuery)}</span></p>
                <p className={`text-xs font-bold truncate ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>{highlightMatch(u.maskedEmail || u.email, trimmedQuery)}</p>
                <p className={`text-xs font-semibold  mt-1 ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>Puntos: {u.points || 0}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(u)}
                disabled={Boolean(deletingUserId)}
                className={`inline-flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold  text-xs ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fca5a5] text-black'} shadow-sm ${deletingUserId ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                <Trash2 className="w-4 h-4" /> {deletingUserId === u.id ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

