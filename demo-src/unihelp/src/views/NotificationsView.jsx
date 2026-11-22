// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/views/NotificationsView.jsx
// ---------------------------------------------------------------------------
import React from 'react';
import { ArrowLeft, Bell, CheckCircle, ExternalLink, Trash2 } from 'lucide-react';

const MARKET_NOTIFICATION_TYPES = [
  'market_reservation',
  'market_reservation_accepted',
  'market_reservation_rejected',
  'market_reservation_ready',
  'market_reservation_delivered',
  'market_product_new',
  'market_message'
];

export default function NotificationsView({ notifications, onBack, onMarkRead, onDeleteNotifications, onOpenPost, onOpenMarket, isDarkMode }) {
  const [selectedIds, setSelectedIds] = React.useState(() => new Set());
  const [deleting, setDeleting] = React.useState(false);
  const [actionError, setActionError] = React.useState('');

  React.useEffect(() => {
    setSelectedIds((prev) => {
      const next = new Set();
      for (const id of prev) {
        if (notifications.some((n) => n.id === id)) next.add(id);
      }
      return next;
    });
  }, [notifications]);

  React.useEffect(() => {
    if (!actionError) return undefined;
    const timer = setTimeout(() => setActionError(''), 3200);
    return () => clearTimeout(timer);
  }, [actionError]);

  const formatTimeAgo = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    const diffMs = Date.now() - date.getTime();
    const minutes = Math.floor(diffMs / (1000 * 60));
    if (minutes < 1) return 'Hace un momento';
    if (minutes < 60) return `Hace ${minutes} min`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Hace ${hours} h`;

    const days = Math.floor(hours / 24);
    if (days < 7) return `Hace ${days} d`;

    return date.toLocaleDateString();
  };

  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const selectedCount = selectedIds.size;

  const getNotificationLabel = (n) => {
    if (n.type === 'comment') return 'Comentario';
    if (n.type === 'solved') return 'Resuelto';
    if (n.type === 'group_added') return 'Grupo';
    if (n.type === 'group_join_accepted') return 'Grupo';
    if (n.type === 'group_removed') return 'Grupo';
    if (n.type === 'group_join_request') return 'Solicitud';
    if (n.type === 'welcome') return 'Bienvenida';
    if (n.type === 'contact_bonus') return 'Recompensa';
    if (n.type === 'user_registered') return 'Nuevo miembro';
    if (n.type === 'market_product_new') return 'Nuevo en Market';
    if (n.type === 'market_message') return 'Mensaje de Market';
    if (MARKET_NOTIFICATION_TYPES.includes(n.type)) return 'Campus Market';
    return 'Actividad';
  };

  const getNotificationMessage = (n) => {
    if (n.type === 'comment') {
      return `Alguien comentó tu post${n.postTitle ? `: "${n.postTitle}"` : ''}`;
    }
    if (n.type === 'solved') {
      return `Tu post${n.postTitle ? ` "${n.postTitle}"` : ''} fue marcado como resuelto`;
    }
    if (n.type === 'group_added') {
      return `Fuiste agregado a un grupo${n.postTitle ? `: "${n.postTitle}"` : ''}`;
    }
    if (n.type === 'group_join_accepted') {
      return `Tu solicitud para unirte${n.postTitle ? ` al post "${n.postTitle}"` : ' a un grupo'} fue aceptada`;
    }
    if (n.type === 'group_removed') {
      return `Fuiste retirado de un grupo${n.postTitle ? `: "${n.postTitle}"` : ''}`;
    }
    if (n.type === 'group_join_request') {
      return `${n.actorName || 'Alguien'} quiere unirse a tu grupo${n.postTitle ? `: "${n.postTitle}"` : ''}`;
    }
    if (n.type === 'welcome') {
      return 'Bienvenido a Sherly. Publica dudas, opina en el foro, busca grupos, ayuda a otros y usa tu regalo de 1000 monedas y 200 gemas en la tienda.';
    }
    if (n.type === 'contact_bonus') {
      return 'Gracias por registrar tu WhatsApp en Sherly. Sumamos 100 monedas y 10 gemas a tu cuenta.';
    }
    if (n.type === 'user_registered') {
      const username = n.actorUsername ? `@${n.actorUsername}` : n.actorEmail || 'nuevo usuario';
      return `${n.actorName || 'Un nuevo estudiante'} se acaba de unir a Sherly (${username}).`;
    }
    if (n.type === 'market_reservation') {
      const quantity = n.marketReservationQuantity ? `${n.marketReservationQuantity} x ` : '';
      const location = n.marketReservationLocation ? ` Está cerca de: ${n.marketReservationLocation}.` : '';
      return `${n.actorName || 'Alguien'} quiere reservar ${quantity}${n.marketProductName || 'una oferta de Campus Market'}.${location}`;
    }
    if (n.type === 'market_reservation_accepted') {
      return `Aceptaron tu reserva${n.marketProductName ? ` de "${n.marketProductName}"` : ' en Campus Market'}.`;
    }
    if (n.type === 'market_reservation_rejected') {
      return `No pudieron aceptar tu reserva${n.marketProductName ? ` de "${n.marketProductName}"` : ' en Campus Market'}.`;
    }
    if (n.type === 'market_reservation_ready') {
      return `El vendedor marcó como listo o en camino${n.marketProductName ? `: "${n.marketProductName}"` : ''}.`;
    }
    if (n.type === 'market_reservation_delivered') {
      return `Tu pedido fue marcado como entregado${n.marketProductName ? `: "${n.marketProductName}"` : ''}.`;
    }
    if (n.type === 'market_product_new') {
      return `${n.actorName || 'Un vendedor'} publicó${n.marketProductName ? ` "${n.marketProductName}"` : ' algo nuevo'} en Campus Market.`;
    }
    if (n.type === 'market_message') {
      return `${n.actorName || 'Un estudiante'} te escribió${n.marketProductName ? ` sobre "${n.marketProductName}"` : ' en Campus Market'}.`;
    }
    return n.message || 'Tienes una notificación';
  };

  const toggleSelected = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleDeleteSelected = async () => {
    if (selectedCount === 0 || deleting) return;
    const confirmed = window.confirm(`¿Eliminar ${selectedCount} notificación(es)?`);
    if (!confirmed) return;

    setDeleting(true);
    setActionError('');
    try {
      await onDeleteNotifications?.(Array.from(selectedIds));
      setSelectedIds(new Set());
    } catch (err) {
      setActionError(err?.message || 'No se pudo eliminar las notificaciones.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={`h-full ${bgClass} flex flex-col relative max-w-4xl mx-auto md:border-x ${borderClass} min-h-screen transition-colors duration-300`}>
      <div className={`flex items-center justify-between gap-4 p-6 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
        <div className="flex items-center gap-4">
        <button type="button" onClick={onBack} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className={`text-2xl font-semibold  flex items-center gap-2 ${textClass}`}>
          <Bell className="w-6 h-6" /> Notificaciones
        </h1>
        </div>
        <button
          type="button"
          onClick={handleDeleteSelected}
          disabled={selectedCount === 0 || deleting}
          className={`border ${borderClass} p-2 rounded-xl shadow-sm ${selectedCount === 0 || deleting ? 'opacity-50 cursor-not-allowed' : ''} ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fecaca] text-black'}`}
          title={selectedCount > 0 ? `Eliminar ${selectedCount} seleccionadas` : 'Selecciona notificaciones'}
        >
          <Trash2 className="w-6 h-6" />
        </button>
      </div>

      <div className="p-6 md:p-10 space-y-4 pb-32">
        {actionError && (
          <div className={`border ${borderClass} rounded-2xl px-4 py-3 font-semibold text-sm shadow-sm ${isDarkMode ? 'bg-red-900 text-white' : 'bg-[#fecaca] text-black'}`}>
            {actionError}
          </div>
        )}
        {notifications.length === 0 && (
          <div className={`text-center py-10 border ${borderClass} border-dashed rounded-2xl ${isDarkMode ? 'bg-zinc-900' : 'bg-[#fdfbf7]'}`}>
            <p className={`font-semibold text-xl mb-2 ${textClass}`}>Sin notificaciones</p>
            <p className="font-bold text-slate-500">Aún no tienes actividad.</p>
          </div>
        )}

        {notifications.map((n) => (
          <div key={n.id} className={`${isDarkMode ? 'bg-zinc-800' : 'bg-white'} border ${borderClass} p-5 rounded-2xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4`}>
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <input
                type="checkbox"
                checked={selectedIds.has(n.id)}
                onChange={() => toggleSelected(n.id)}
                className={`mt-1 w-5 h-5 rounded border ${borderClass} accent-[#f87171]`}
              />
              <div className="min-w-0">
              <p className={`font-semibold  text-xs mb-1 ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>{getNotificationLabel(n)}</p>
              <p className={`font-bold break-words ${textClass}`}>
                {getNotificationMessage(n)}
              </p>
              <p className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                {(n.type === 'comment' || n.type === 'group_join_request') && n.actorName ? `${n.actorName} · ` : ''}
                {formatTimeAgo(n.createdAt)}
              </p>
              </div>
            </div>
            <div className="w-full md:w-auto flex flex-wrap md:flex-nowrap items-center justify-end gap-2 md:shrink-0">
              {n.postId && (
                <button type="button" onClick={() => onOpenPost(n)} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#eff6ff] text-black'} shadow-sm`}>
                  <ExternalLink className="w-4 h-4" /> Ver
                </button>
              )}
              {n.marketProductId && (
                <button type="button" onClick={() => onOpenMarket?.(n)} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fff8df] text-black'} shadow-sm`}>
                  <ExternalLink className="w-4 h-4" /> Market
                </button>
              )}
              {!n.isRead && (
                <button type="button" onClick={() => onMarkRead(n.id)} className={`flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#f4fbf7] text-black'} shadow-sm`}>
                  <CheckCircle className="w-4 h-4" /> Leído
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
// ✂️-------------------------------------------------------------------------

