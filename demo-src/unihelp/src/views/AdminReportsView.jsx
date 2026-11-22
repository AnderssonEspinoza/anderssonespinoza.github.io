// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/views/AdminReportsView.jsx
// ---------------------------------------------------------------------------
import React, { useMemo, useState } from 'react';
import { ArrowLeft, ShieldAlert, EyeOff, CheckCircle, RotateCcw, MessageSquareOff, Filter, Trash2, UserX, ExternalLink } from 'lucide-react';

export default function AdminReportsView({ reports, onBack, onOpenTarget, onHidePost, onMarkSolved, onRestorePost, onHideComment, onRestoreComment, onDeleteComment, onDeleteUser, isDarkMode }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const [filter, setFilter] = useState('all');
  const [reportStatusFilter, setReportStatusFilter] = useState('all');
  const [busyActionKey, setBusyActionKey] = useState('');

  const runSingleAction = async (actionKey, action) => {
    if (busyActionKey) return;
    setBusyActionKey(actionKey);
    try {
      await action?.();
    } finally {
      setBusyActionKey('');
    }
  };

  const isBusy = Boolean(busyActionKey);

  const filtered = useMemo(() => {
    let rows = reports;

    if (reportStatusFilter === 'open') {
      rows = rows.filter((r) => (r.status || 'open') === 'open');
    } else if (reportStatusFilter === 'resolved') {
      rows = rows.filter((r) => r.status === 'resolved');
    }

    if (filter === 'all') return rows;
    if (filter === 'hidden') {
      return rows.filter((r) => (r.post && r.post.status === 'hidden') || (r.comment && r.comment.status === 'hidden'));
    }
    if (filter === 'open') {
      return rows.filter((r) => (r.post && r.post.status === 'open') || (r.comment && r.comment.status === 'open'));
    }
    if (filter === 'solved') {
      return rows.filter((r) => r.post && r.post.status === 'solved');
    }
    return rows;
  }, [reports, filter, reportStatusFilter]);

  return (
    <div className={`h-full ${bgClass} flex flex-col relative max-w-4xl mx-auto md:border-x ${borderClass} min-h-screen transition-colors duration-300`}>
      <div className={`flex items-center gap-4 p-6 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
        <button type="button" onClick={onBack} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className={`text-2xl font-semibold  flex items-center gap-2 ${textClass}`}>
          <ShieldAlert className="w-6 h-6" /> Reportes
        </h1>
        <div className="ml-auto flex items-center gap-2">
          <Filter className={`w-4 h-4 ${textClass}`} />
          <select
            value={reportStatusFilter}
            onChange={(e) => setReportStatusFilter(e.target.value)}
            className={`border ${borderClass} rounded-lg px-2 py-1 text-xs font-semibold  ${bgClass} ${textClass}`}
          >
            <option value="all">Todos reportes</option>
            <option value="open">Pendientes</option>
            <option value="resolved">Resueltos</option>
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={`border ${borderClass} rounded-lg px-2 py-1 text-xs font-semibold  ${bgClass} ${textClass}`}
          >
            <option value="all">Todos</option>
            <option value="open">Activos</option>
            <option value="hidden">Ocultos</option>
            <option value="solved">Resueltos</option>
          </select>
        </div>
      </div>

      <div className="p-6 md:p-10 space-y-4 pb-32">
        {filtered.length === 0 && (
          <div className={`text-center py-10 border ${borderClass} border-dashed rounded-2xl ${isDarkMode ? 'bg-zinc-900' : 'bg-[#fdfbf7]'}`}>
            <p className={`font-semibold text-xl mb-2 ${textClass}`}>Sin reportes</p>
            <p className="font-bold text-slate-500">Todo está limpio por ahora.</p>
          </div>
        )}

        {filtered.map((r) => (
          <div key={r.id} className={`${isDarkMode ? 'bg-zinc-800' : 'bg-white'} border ${borderClass} p-5 rounded-2xl shadow-sm`}>
            <p className={`font-semibold  text-xs mb-2 ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
              {r.post ? 'Post' : 'Comentario'} reportado
            </p>
            <p className={`font-bold ${textClass}`}>{r.reason}</p>
            <p className={`text-xs font-bold mt-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Reportado por: {r.reporter?.name || 'Usuario'} ({r.reporter?.maskedEmail || r.reporter?.email || 'email'})
            </p>
            <p className={`text-xs font-semibold  mt-2 ${r.status === 'resolved' ? 'text-emerald-600' : 'text-amber-600'}`}>
              Estado del reporte: {r.status === 'resolved' ? 'Resuelto' : 'Pendiente'}
            </p>
            {r.status === 'resolved' && (
              <p className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Resuelto por: {r.resolvedBy?.name || 'Admin'} · Acción: {r.actionTaken || 'moderación'}{r.resolvedAt ? ` · ${new Date(r.resolvedAt).toLocaleString()}` : ''}
              </p>
            )}
            {r.post && (
              <p className={`text-xs font-bold mt-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Post: {r.post.title} ({r.post.id}) · Estado: {r.post.status}
              </p>
            )}
            {r.comment && (
              <p className={`text-xs font-bold mt-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Comentario: {r.comment.content} · Estado: {r.comment.status}
              </p>
            )}
            {r.targetUser && (
              <p className={`text-xs font-bold mt-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                Autor: {r.targetUser.name} (@{r.targetUser.username}) · {r.targetUser.maskedEmail}
              </p>
            )}
            {r.post && (
              <div className="flex gap-2 mt-4 flex-wrap">
                <button type="button" onClick={() => void runSingleAction(`open-post-${r.id}`, () => onOpenTarget?.(r))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#dbeafe] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                  <ExternalLink className="w-4 h-4" /> Ver post
                </button>
                <button type="button" onClick={() => void runSingleAction(`hide-post-${r.id}`, () => onHidePost(r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fecaca] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                  <EyeOff className="w-4 h-4" /> Ocultar post
                </button>
                <button type="button" onClick={() => void runSingleAction(`solve-post-${r.id}`, () => onMarkSolved(r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#f4fbf7] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                  <CheckCircle className="w-4 h-4" /> Marcar resuelto
                </button>
                {r.post.status === 'hidden' && (
                  <button type="button" onClick={() => void runSingleAction(`restore-post-${r.id}`, () => onRestorePost(r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#eff6ff] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                    <RotateCcw className="w-4 h-4" /> Restaurar
                  </button>
                )}
                {r.targetUser?.id && (
                  <button type="button" onClick={() => void runSingleAction(`delete-user-post-${r.id}`, () => onDeleteUser(r.targetUser.id, r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fca5a5] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                    <UserX className="w-4 h-4" /> Eliminar usuario
                  </button>
                )}
              </div>
            )}
            {r.comment && (
              <div className="flex gap-2 mt-4 flex-wrap">
                <button type="button" onClick={() => void runSingleAction(`open-comment-${r.id}`, () => onOpenTarget?.(r))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#dbeafe] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                  <ExternalLink className="w-4 h-4" /> Ver comentario
                </button>
                <button type="button" onClick={() => void runSingleAction(`hide-comment-${r.id}`, () => onHideComment(r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fecaca] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                  <MessageSquareOff className="w-4 h-4" /> Ocultar comentario
                </button>
                {r.comment?.id && (
                  <button type="button" onClick={() => void runSingleAction(`delete-comment-${r.id}`, () => onDeleteComment(r.comment.id, r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fca5a5] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                    <Trash2 className="w-4 h-4" /> Eliminar comentario
                  </button>
                )}
                {r.comment.status === 'hidden' && (
                  <button type="button" onClick={() => void runSingleAction(`restore-comment-${r.id}`, () => onRestoreComment(r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#eff6ff] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                    <RotateCcw className="w-4 h-4" /> Restaurar comentario
                  </button>
                )}
                {r.targetUser?.id && (
                  <button type="button" onClick={() => void runSingleAction(`delete-user-comment-${r.id}`, () => onDeleteUser(r.targetUser.id, r.id))} disabled={isBusy} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fca5a5] text-black'} shadow-sm ${isBusy ? 'opacity-70 cursor-not-allowed' : ''}`}>
                    <UserX className="w-4 h-4" /> Eliminar usuario
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
// ✂️-------------------------------------------------------------------------

