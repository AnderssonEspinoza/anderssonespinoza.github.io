// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/views/PostDetailView.jsx
// 💡 IMPORTS NECESARIOS:
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Share2, Image as ImageIcon, CheckCircle, Lock, MessageSquare, Star, Send, Flag, Trash2, Pencil, MessageCircle, MessagesSquare, Link as LinkIcon, ShoppingBag, SmilePlus, X } from 'lucide-react';
import PostCoverLayer from '../components/ui/PostCoverLayer';
import { isAvatarImage } from '../lib/avatar';
import { renderCommentMarkdown } from '../lib/commentMarkdown';
// 💡 NOTA: Agrega "export default" antes de "function"
// ---------------------------------------------------------------------------
const stripLegacySealPrefix = (content) => {
  const raw = String(content || '');
  const match = raw.match(/^\[\[SEAL:([a-z_]+)\]\]\s*/i);
  if (!match) return raw;
  return raw.replace(match[0], '');
};

export default function PostDetailView({ post, highlightCommentId, onBack, onAddComment, onToggleSolved, onHelpfulVote, votingCommentIds, onReportPost, onReportComment, onEditComment, onDeleteComment, onDeletePost, onEditPost, onRequestJoinGroup, onCancelJoinGroup, onReviewJoinRequest, onRemoveGroupMember, onMarkSolution, onToggleGroupStatus, currentUser, onUserClick, onOpenShop, onBuySticker, isDarkMode, isAdmin = false, loading = false, solutionAction = { postId: null, commentId: null }, stickerItems = [], ownedStickerIds = [] }) {
  const COMMENT_MAX_LENGTH = 2000;
  const COMMENT_COLLAPSE_LENGTH = 900;
  const [commentText, setCommentText] = useState('');
  const [selectedStickerId, setSelectedStickerId] = useState('');
  const [stickerPickerOpen, setStickerPickerOpen] = useState(false);
  const [expandedCommentIds, setExpandedCommentIds] = useState(() => new Set());
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editCommentText, setEditCommentText] = useState('');
  const [commentActionId, setCommentActionId] = useState(null);
  const [pendingDeleteCommentId, setPendingDeleteCommentId] = useState(null);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [editCommentError, setEditCommentError] = useState('');
  const [joinMessage, setJoinMessage] = useState('');
  const [loadingJoinAction, setLoadingJoinAction] = useState(false);
  const [joinSuccess, setJoinSuccess] = useState('');
  const [joinError, setJoinError] = useState('');
  const [reportModal, setReportModal] = useState({ open: false, type: null, targetId: null });
  const [reportReason, setReportReason] = useState('');
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);
  const [shareToast, setShareToast] = useState({ open: false, message: '' });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletingPost, setDeletingPost] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [freshCommentIds, setFreshCommentIds] = useState(() => new Set());
  const [showSolvedBurst, setShowSolvedBurst] = useState(false);
  const [pendingStickerPurchase, setPendingStickerPurchase] = useState(null);
  const [buyingSticker, setBuyingSticker] = useState(false);
  const commentInputRef = useRef(null);
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-[#f8f9fc]';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const ownedStickerSet = new Set(ownedStickerIds || []);
  const stickerOptions = [...(stickerItems || [])].sort((a, b) => {
    const aOwned = ownedStickerSet.has(a.id);
    const bOwned = ownedStickerSet.has(b.id);
    if (aOwned !== bOwned) return aOwned ? -1 : 1;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
  const selectedSticker = ownedStickerSet.has(selectedStickerId)
    ? stickerOptions.find((item) => item.id === selectedStickerId) || null
    : null;
  const findSticker = (id) => (stickerItems || []).find((item) => item.id === id) || null;
  const composerSpaceClass = stickerPickerOpen
    ? 'pb-[30rem] sm:pb-72'
    : selectedSticker
      ? 'pb-[24rem] sm:pb-60'
      : 'pb-[18rem] sm:pb-44';
  const renderStickerVisual = (sticker, variant = 'picker') => {
    if (!sticker) return null;
    const variantClass = {
      picker: {
        shell: `w-14 h-14 rounded-2xl border ${borderClass} ${sticker.visual?.badgeClass || (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black')} shadow-sm`,
        image: 'w-11 h-11',
        emoji: 'text-3xl'
      },
      selected: {
        shell: `w-14 h-14 rounded-2xl border ${borderClass} ${sticker.visual?.badgeClass || (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black')} shadow-sm`,
        image: 'w-11 h-11',
        emoji: 'text-3xl'
      },
      comment: {
        shell: `w-28 h-28 sm:w-32 sm:h-32 rounded-2xl ${isDarkMode ? 'bg-zinc-900/40' : 'bg-[#fdfbf7]'} border-0 shadow-none`,
        image: 'w-24 h-24 sm:w-28 sm:h-28',
        emoji: 'text-7xl'
      }
    }[variant] || {
      shell: `w-10 h-10 rounded-xl border ${borderClass} ${sticker.visual?.badgeClass || (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black')} shadow-sm`,
      image: 'w-8 h-8',
      emoji: 'text-2xl'
    };

    return (
      <span className={`inline-flex items-center justify-center ${variantClass.shell}`}>
        {sticker.visual?.imageUrl ? (
          <img
            src={sticker.visual.imageUrl}
            alt={sticker.name}
            className={`${variantClass.image} object-contain`}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className={`${variantClass.emoji} leading-none`}>{sticker.visual?.emoji || '★'}</span>
        )}
      </span>
    );
  };

  const formatStickerPrice = (sticker) => {
    const coinPrice = Math.max(0, Number(sticker?.priceCoins || 0));
    const gemPrice = Math.max(0, Number(sticker?.priceGems || 0));
    if (coinPrice === 0 && gemPrice === 0) return 'Gratis';
    if (coinPrice > 0 && gemPrice > 0) return `${coinPrice} coins o ${gemPrice} gemas`;
    if (coinPrice > 0) return `${coinPrice} coins`;
    return `${gemPrice} gemas`;
  };

  const getStickerPaymentOptions = (sticker) => {
    const coinPrice = Math.max(0, Number(sticker?.priceCoins || 0));
    const gemPrice = Math.max(0, Number(sticker?.priceGems || 0));
    const options = [];
    if (coinPrice > 0) options.push({ method: 'coins', label: `${coinPrice} coins`, value: coinPrice });
    if (gemPrice > 0) options.push({ method: 'gems', label: `${gemPrice} gemas`, value: gemPrice });
    if (coinPrice === 0 && gemPrice === 0) options.push({ method: 'free', label: 'Gratis', value: 0 });
    return options;
  };

  const openStickerPurchase = (sticker) => {
    if (!sticker || ownedStickerSet.has(sticker.id)) return;
    const options = getStickerPaymentOptions(sticker);
    const currentCoins = Number(currentUser?.coins || 0);
    const currentGems = Number(currentUser?.gems || 0);
    const affordable =
      options.find((option) => option.method === 'coins' && currentCoins >= option.value) ||
      options.find((option) => option.method === 'gems' && currentGems >= option.value) ||
      options.find((option) => option.method === 'free');
    setPendingStickerPurchase({
      sticker,
      method: affordable?.method || options[0]?.method || 'coins'
    });
    setCommentError('');
  };

  const confirmStickerPurchase = async () => {
    if (!pendingStickerPurchase || buyingSticker) return;
    setBuyingSticker(true);
    setCommentError('');
    try {
      await onBuySticker?.(pendingStickerPurchase.sticker.id, pendingStickerPurchase.method);
      setSelectedStickerId(pendingStickerPurchase.sticker.id);
      setPendingStickerPurchase(null);
    } catch (err) {
      setCommentError(err?.message || 'No se pudo comprar el sticker.');
    } finally {
      setBuyingSticker(false);
    }
  };

  const submitComment = async () => {
    if (commentSubmitting) return;
    if (commentText.trim() === '' && !selectedStickerId) return;
    if (commentText.trim().length > COMMENT_MAX_LENGTH) {
      setCommentError(`Comentario demasiado largo (máx ${COMMENT_MAX_LENGTH}).`);
      return;
    }
    setCommentError('');
    setCommentSubmitting(true);
    try {
      const created = await onAddComment(post.id, commentText, selectedStickerId);
      setCommentText('');
      setSelectedStickerId('');
      setStickerPickerOpen(false);
      if (created?.id) {
        setFreshCommentIds((prev) => {
          const next = new Set(prev);
          next.add(created.id);
          return next;
        });
        setTimeout(() => {
          setFreshCommentIds((prev) => {
            const next = new Set(prev);
            next.delete(created.id);
            return next;
          });
        }, 1200);
      }
    } catch (err) {
      setCommentError(err?.message || 'No se pudo enviar el comentario.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const startEditComment = (comment) => {
    setPendingDeleteCommentId(null);
    setEditingCommentId(comment.id);
    setEditCommentText(stripLegacySealPrefix(comment.content || comment.text || ''));
    setEditCommentError('');
  };

  const cancelEditComment = () => {
    setEditingCommentId(null);
    setEditCommentText('');
    setEditCommentError('');
  };

  const saveEditedComment = async (comment) => {
    if (commentActionId) return;
    if (editCommentText.trim() === '' && !comment.stickerId) {
      setEditCommentError('El comentario no puede quedar vacío.');
      return;
    }
    if (editCommentText.trim().length > COMMENT_MAX_LENGTH) {
      setEditCommentError(`Comentario demasiado largo (máx ${COMMENT_MAX_LENGTH}).`);
      return;
    }
    setCommentActionId(comment.id);
    setEditCommentError('');
    try {
      await onEditComment?.(comment.id, editCommentText);
      cancelEditComment();
    } catch (err) {
      setEditCommentError(err?.message || 'No se pudo editar el comentario.');
    } finally {
      setCommentActionId(null);
    }
  };

  const confirmDeleteComment = async (commentId) => {
    if (commentActionId) return;
    setCommentActionId(commentId);
    setEditCommentError('');
    try {
      await onDeleteComment?.(commentId, null, { skipConfirm: true });
      setPendingDeleteCommentId(null);
      if (editingCommentId === commentId) cancelEditComment();
    } catch (err) {
      setEditCommentError(err?.message || 'No se pudo eliminar el comentario.');
    } finally {
      setCommentActionId(null);
    }
  };

  const triggerSolvedBurst = () => {
    setShowSolvedBurst(true);
    setTimeout(() => setShowSolvedBurst(false), 900);
  };

  const handleToggleSolvedClick = async () => {
    const wasSolved = Boolean(post?.solved);
    await onToggleSolved(post.id);
    if (!wasSolved) triggerSolvedBurst();
  };

  const handleMarkSolutionClick = async (commentId) => {
    const wasSolved = Boolean(post?.solved);
    await onMarkSolution(commentId);
    if (!wasSolved) triggerSolvedBurst();
  };

  useEffect(() => {
    if (!highlightCommentId) return;
    const el = document.getElementById(`comment-${highlightCommentId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightCommentId, post?.id]);

  useEffect(() => {
    setEditingCommentId(null);
    setEditCommentText('');
    setEditCommentError('');
    setPendingDeleteCommentId(null);
  }, [post?.id]);

  useEffect(() => {
    if (!shareToast.open) return;
    const t = setTimeout(() => setShareToast({ open: false, message: '' }), 1800);
    return () => clearTimeout(t);
  }, [shareToast]);

  useEffect(() => {
    const el = commentInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, 220);
    el.style.height = `${nextHeight}px`;
  }, [commentText]);

  const toggleCommentExpanded = (commentId) => {
    setExpandedCommentIds((prev) => {
      const next = new Set(prev);
      if (next.has(commentId)) next.delete(commentId);
      else next.add(commentId);
      return next;
    });
  };

  if (!post) {
    return (
      <div className={`h-full ${bgClass} flex flex-col relative max-w-4xl mx-auto md:border-x ${borderClass} min-h-screen transition-colors duration-300`}>
        <div className={`flex justify-between items-center p-6 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
          <button type="button" onClick={onBack} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
            <ArrowLeft className="w-6 h-6" />
          </button>
          <span className={`font-semibold  text-xl ${textClass}`}>Detalle</span>
          <div className="w-10" />
        </div>
        <div className="p-6">
          <div className={`inline-flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-800 text-zinc-200' : 'bg-[#fff8df] text-black'}`}>
            Cargando post...
          </div>
        </div>
      </div>
    );
  }

  const showAnonymousMask = post.isAnonymous && !isAdmin;
  const displayAuthor = showAnonymousMask ? 'Estudiante Anónimo' : post.author.name;
  const displayAvatar = showAnonymousMask ? '🥷' : post.author.avatar;
  const isAuthor = post.author?.id && currentUser?.id ? post.author.id === currentUser.id : post.author?.name === currentUser?.name;
  const isGroupPost = post.type === 'Busco Grupo';
  const isDiscussionPost = post.type === 'Foro / Opinión';
  const canUseSolutionFlow = !isGroupPost && !isDiscussionPost;
  const solvingPost = Boolean(solutionAction?.postId && solutionAction.postId === post.id);
  const pendingRequests = post.groupJoinRequests || [];
  const groupMembers = post.groupMembers || [];
  const myGroupRequestStatus = post.myGroupRequestStatus || null;
  const isGroupMember = Boolean(post.isGroupMember);
  const groupMembersCount = post.groupMembersCount ?? groupMembers.length ?? 0;
  const normalizedGroupChannel = (post.groupContactChannel || '').toLowerCase();

  const toWhatsappUrl = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return null;
    if (raw.startsWith('https://wa.me/') || raw.startsWith('http://wa.me/')) {
      return raw.replace('http://', 'https://');
    }
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    const digits = raw.replace(/\D/g, '');
    if (!digits) return null;
    return `https://wa.me/${digits}`;
  };

  const toDiscordUrl = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return null;
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    if (raw.startsWith('discord.gg/')) return `https://${raw}`;
    if (raw.startsWith('www.discord.gg/')) return `https://${raw}`;
    const normalized = raw.replace(/^@/, '');
    return `https://discord.com/users/${encodeURIComponent(normalized)}`;
  };

  const toGenericUrl = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return null;
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    return `https://${raw}`;
  };

  const groupLinkUrl =
    normalizedGroupChannel === 'whatsapp'
      ? toWhatsappUrl(post.groupContactValue)
      : normalizedGroupChannel === 'discord'
        ? toDiscordUrl(post.groupContactValue)
        : toGenericUrl(post.groupContactValue);

  const handleAuthorClick = () => {
    if (!showAnonymousMask) {
      onUserClick(post.author);
    }
  };

  const openReportModal = (type, targetId) => {
    setReportModal({ open: true, type, targetId });
    setReportReason('');
    setReportError('');
    setReportSuccess('');
  };

  const closeReportModal = () => {
    if (submittingReport) return;
    setReportModal({ open: false, type: null, targetId: null });
    setReportReason('');
    setReportError('');
  };

  const submitReport = async () => {
    const trimmed = reportReason.trim();
    if (trimmed.length < 5) {
      setReportError('Escribe un motivo con al menos 5 caracteres.');
      return;
    }

    setSubmittingReport(true);
    setReportError('');
    try {
      if (reportModal.type === 'post') {
        await onReportPost(post.id, trimmed);
      } else if (reportModal.type === 'comment' && reportModal.targetId) {
        await onReportComment(reportModal.targetId, trimmed);
      }
      setReportSuccess('Reporte enviado correctamente.');
      setTimeout(() => {
        setReportModal({ open: false, type: null, targetId: null });
        setReportReason('');
        setReportSuccess('');
      }, 800);
    } catch (err) {
      setReportError(err?.message || 'No se pudo enviar el reporte.');
    } finally {
      setSubmittingReport(false);
    }
  };

  const handleDeletePost = async () => {
    if (deletingPost) return;
    setDeletingPost(true);
    setDeleteError('');
    try {
      await onDeletePost(post.id);
      setDeleteModalOpen(false);
    } catch (err) {
      setDeleteError(err?.message || 'No se pudo eliminar el post.');
    } finally {
      setDeletingPost(false);
    }
  };

  const handleRequestJoin = async () => {
    setLoadingJoinAction(true);
    setJoinError('');
    setJoinSuccess('');
    try {
      await onRequestJoinGroup(post.id, joinMessage);
      setJoinMessage('');
      setJoinSuccess('Solicitud enviada. Esperando aprobación del creador.');
    } catch (err) {
      setJoinError(err?.message || 'No se pudo enviar la solicitud.');
    } finally {
      setLoadingJoinAction(false);
    }
  };

  const handleCancelJoin = async () => {
    setLoadingJoinAction(true);
    setJoinError('');
    setJoinSuccess('');
    try {
      await onCancelJoinGroup(post.id);
      setJoinSuccess('Solicitud cancelada.');
    } catch (err) {
      setJoinError(err?.message || 'No se pudo cancelar la solicitud.');
    } finally {
      setLoadingJoinAction(false);
    }
  };

  const handleReviewRequest = async (requestId, action) => {
    setLoadingJoinAction(true);
    setJoinError('');
    setJoinSuccess('');
    try {
      await onReviewJoinRequest(post.id, requestId, action);
      setJoinSuccess(action === 'accept' ? 'Solicitud aceptada.' : 'Solicitud rechazada.');
    } catch (err) {
      setJoinError(err?.message || 'No se pudo procesar la solicitud.');
    } finally {
      setLoadingJoinAction(false);
    }
  };

  const handleRemoveMember = async (memberUserId) => {
    if (loadingJoinAction) return;
    const confirmed = window.confirm('¿Quitar a este integrante del grupo?');
    if (!confirmed) return;
    setLoadingJoinAction(true);
    setJoinError('');
    try {
      await onRemoveGroupMember(post.id, memberUserId);
    } catch (err) {
      setJoinError(err?.message || 'No se pudo quitar al integrante.');
    } finally {
      setLoadingJoinAction(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?post=${post.id}`;
    const sharePayload = {
      title: post.title || 'Post en Sherly',
      text: `Mira este post en Sherly: ${post.title || 'Post'}`,
      url: shareUrl
    };

    try {
      if (navigator.share) {
        await navigator.share(sharePayload);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        setShareToast({ open: true, message: 'Enlace copiado al portapapeles' });
        return;
      }

      window.prompt('Copia este enlace:', shareUrl);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setShareToast({ open: true, message: 'No se pudo compartir este post' });
      }
    }
  };

  return (
    <div className={`h-full w-full ${bgClass} flex flex-col relative md:border-x ${borderClass} min-h-screen transition-colors duration-300`}>
      <div className={`flex justify-between items-center p-6 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
        <button type="button" onClick={onBack} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm hover:bg-[#f7eef3] transition-colors`}>
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className={`font-semibold  text-xl ${textClass}`}>Detalle</span>
        <div className="flex items-center gap-2">
          {isAuthor && (
            <button type="button" onClick={() => onEditPost?.(post)} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
              <Pencil className="w-6 h-6" />
            </button>
          )}
          {(isAuthor || isAdmin) && (
            <button type="button" onClick={() => setDeleteModalOpen(true)} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
              <Trash2 className="w-6 h-6" />
            </button>
          )}
          <button type="button" onClick={handleShare} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
            <Share2 className="w-6 h-6" />
          </button>
          {!isAuthor && (
            <button type="button" onClick={() => openReportModal('post', post.id)} className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} border ${borderClass} p-2 rounded-xl shadow-sm`}>
              <Flag className="w-6 h-6" />
            </button>
          )}
        </div>
      </div>

      <div className={`flex-1 overflow-y-auto ${composerSpaceClass}`}>
        <div className={`${post.bgColor} text-black p-8 md:p-12 border-b ${borderClass} relative overflow-hidden`}>
          {post?.postCover && <PostCoverLayer cover={post.postCover} />}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`bg-white border ${borderClass} font-semibold text-xs  px-3 py-1 rounded-full shadow-sm`}>
              {post.course}
            </span>
            <span className={`bg-[#5a123f] text-white border ${borderClass} font-semibold text-xs  px-3 py-1 rounded-full shadow-[2px_2px_0px_0px_rgba(0,0,0,0.2)]`}>
              {post.type}
            </span>
            {post.isBoosted && (
              <span className={`bg-[#fff8df] border ${borderClass} font-semibold text-xs  px-3 py-1 rounded-full shadow-sm sherly-boost-pulse`}>
                🚀 Boost de visibilidad
              </span>
            )}
          </div>

          <h1 className="text-[26px] md:text-[32px] font-semibold leading-tight tracking-tight mb-6">{post.title}</h1>

          <div
            className={`flex items-center gap-3 border ${borderClass} rounded-2xl p-3 inline-flex shadow-sm ${showAnonymousMask ? 'bg-slate-800 text-white' : 'bg-white text-black cursor-pointer hover:-translate-y-1 transition-transform'}`}
            onClick={handleAuthorClick}
            title={showAnonymousMask ? '' : 'Ver Perfil'}
          >
            <div className={`relative w-12 h-12 rounded-xl border ${borderClass} flex items-center justify-center text-2xl ${showAnonymousMask ? 'bg-slate-700' : 'bg-slate-100'}`}>
              {isAvatarImage(displayAvatar) ? (
                <img
                  src={displayAvatar}
                  alt={displayAuthor}
                  className="w-full h-full rounded-xl object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                displayAvatar
              )}
              <span className={`absolute -top-1 -right-1 w-5 h-5 md:w-4 md:h-4 rounded-full border ${borderClass} bg-[#f4fbf7] flex items-center justify-center`}>
                <span className="block w-2 h-2 rounded-full bg-black md:hidden"></span>
                <span className="hidden md:block text-black text-[9px] font-semibold leading-none">S</span>
              </span>
            </div>
            <div className="pr-4">
              <p className="text-xs font-bold  opacity-70">{isDiscussionPost ? 'Autor de la conversación' : 'Autor del post'}</p>
              <p className={`font-semibold text-lg ${!showAnonymousMask && 'hover:underline'} leading-tight`}>{displayAuthor}</p>
              {!showAnonymousMask && <p className="text-xs font-bold opacity-60">@{post.author.username}</p>}
            </div>
          </div>
        </div>

        <div className={`p-6 md:p-8 space-y-7 ${textClass}`}>
          <div>
            <h3 className={`text-xl font-semibold  mb-3 flex items-center gap-2 ${isDarkMode ? 'text-zinc-300' : 'text-black'}`}>
              <div className={`w-3 h-3 ${isDarkMode ? 'bg-zinc-300' : 'bg-black'} rounded-full`}></div> {isDiscussionPost ? 'Conversación' : 'Contexto'}
            </h3>
            <p className={`text-[17px] font-medium leading-relaxed ${isDarkMode ? 'text-zinc-100' : 'text-slate-800'}`}>{post.description}</p>

            {post.imageUrl && (
              <div className={`mt-6 border ${borderClass} rounded-2xl p-2 bg-slate-100 dark:bg-zinc-800 shadow-sm`}>
                <img src={post.imageUrl} alt="imagen" className="w-full max-h-80 object-contain rounded-xl" />
              </div>
            )}

            {!post.imageUrl && post.hasImage && (
              <div className={`mt-6 border ${borderClass} rounded-2xl p-2 bg-slate-100 dark:bg-zinc-800 shadow-sm`}>
                <div className="w-full h-48 bg-slate-300 dark:bg-zinc-700 rounded-xl flex flex-col items-center justify-center text-slate-500 dark:text-zinc-400">
                  <ImageIcon className="w-10 h-10 mb-2 opacity-50" />
                  <p className="font-bold  text-sm">Captura de pantalla (Simulación)</p>
                </div>
              </div>
            )}
          </div>

          {post.tried && (
            <div className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-slate-900'} p-6 rounded-2xl border ${borderClass} shadow-sm relative`}>
              <div className={`absolute -top-4 left-6 bg-[#fff8df] text-black border ${borderClass} px-4 py-1 font-semibold  rounded-full rotate-[-2deg]`}>
                🛠️ Intenté
              </div>
              <p className="font-medium mt-2">{post.tried}</p>
            </div>
          )}

          {post.blocked && (
            <div className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fcf7fb] text-slate-900'} p-6 rounded-2xl border ${borderClass} shadow-sm relative`}>
              <div className={`absolute -top-4 left-6 bg-white text-black border ${borderClass} px-4 py-1 font-semibold  rounded-full rotate-[2deg]`}>
                🛑 Bloqueado en
              </div>
              <p className="font-semibold text-lg mt-2">{post.blocked}</p>
            </div>
          )}

          {isGroupPost && (
            <div className={`${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#f3f7ff] text-slate-900'} p-6 rounded-2xl border ${borderClass} shadow-sm`}>
              <p className="font-semibold  text-sm mb-3">Grupo de colaboración</p>
              <div className="space-y-2 text-sm font-bold">
                {post.groupObjective && <p><strong>Objetivo:</strong> {post.groupObjective}</p>}
                {post.groupSpots && <p><strong>Cupos:</strong> {post.groupSpots}</p>}
                <p><strong>Miembros:</strong> {groupMembersCount}{post.groupSpots ? ` / ${post.groupSpots}` : ''}</p>
                {post.groupMode && <p><strong>Modalidad:</strong> {post.groupMode}</p>}
                {post.groupContactChannel && post.groupContactValue && groupLinkUrl && (
                  <a
                    href={groupLinkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-2 mt-1 border ${borderClass} rounded-full px-3 py-1 font-semibold text-xs  shadow-sm ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}
                    title={post.groupContactValue}
                  >
                    {normalizedGroupChannel === 'whatsapp' ? (
                      <MessageCircle className="w-3.5 h-3.5" />
                    ) : normalizedGroupChannel === 'discord' ? (
                      <MessagesSquare className="w-3.5 h-3.5" />
                    ) : (
                      <LinkIcon className="w-3.5 h-3.5" />
                    )}
                    {normalizedGroupChannel === 'whatsapp'
                      ? 'WhatsApp'
                      : normalizedGroupChannel === 'discord'
                        ? 'Discord'
                        : post.groupContactChannel}
                  </a>
                )}
                {post.groupContactLocked && (
                  <p><strong>Link del grupo:</strong> Disponible cuando seas miembro aceptado.</p>
                )}
                <p><strong>Estado:</strong> {post.groupClosed ? 'Grupo completo' : 'Buscando integrantes'}</p>
              </div>

              {groupMembers.length > 0 && (
                <div className={`mt-4 p-3 rounded-xl border ${borderClass} ${isDarkMode ? 'bg-zinc-700' : 'bg-white'}`}>
                  <p className="font-semibold  text-xs mb-2">Miembros del grupo</p>
                  <div className="space-y-2">
                    {groupMembers.map((member) => (
                      (() => {
                        const user = member.user || {};
                        const memberComment = post.comments.find((c) => c.author?.id === user.id);
                        const canVoteMemberComment = Boolean(memberComment && currentUser?.id && currentUser.id !== user.id);
                        const voteLoading = canVoteMemberComment ? Boolean(votingCommentIds?.has?.(memberComment.id)) : false;

                        return (
                          <div key={member.id} className={`flex items-center justify-between gap-2 p-2 rounded-lg border ${borderClass} ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`}>
                            <button
                              type="button"
                              onClick={() => user?.id && onUserClick?.(user)}
                              className="text-left font-semibold text-xs  hover:underline"
                              title={user?.username ? `@${user.username}` : 'Ver perfil'}
                            >
                              {user?.name || 'Miembro'}
                            </button>
                            {canVoteMemberComment ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={voteLoading}
                                  onClick={() => onHelpfulVote(post.id, memberComment.id)}
                                  className={`flex items-center gap-1 border ${borderClass} px-2 py-1 rounded-full font-semibold text-[10px]  shadow-sm ${voteLoading ? 'opacity-70 cursor-not-allowed' : ''} ${memberComment.iVoted ? 'bg-[#fff8df] text-black' : (isDarkMode ? 'bg-zinc-700 text-white' : 'bg-white text-black')}`}
                                >
                                  <Star className={`w-3.5 h-3.5 ${memberComment.iVoted ? 'fill-black' : ''}`} />
                                  {voteLoading ? 'Votando...' : `Votar (${memberComment.helpfulCount ?? memberComment.helpedCount ?? 0})`}
                                </button>
                                {isAuthor && user?.id && (
                                  <button
                                    type="button"
                                    disabled={loadingJoinAction}
                                    onClick={() => handleRemoveMember(user.id)}
                                    className={`border ${borderClass} px-2 py-1 rounded-full font-semibold text-[10px]  ${isDarkMode ? 'bg-rose-700 text-white' : 'bg-[#fecaca] text-black'}`}
                                  >
                                    Quitar
                                  </button>
                                )}
                              </div>
                            ) : (
                              <div className="flex items-center gap-1">
                                <span className={`text-[10px] font-semibold  ${isDarkMode ? 'text-zinc-300' : 'text-slate-500'}`}>
                                  Sin comentario aún
                                </span>
                                {isAuthor && user?.id && (
                                  <button
                                    type="button"
                                    disabled={loadingJoinAction}
                                    onClick={() => handleRemoveMember(user.id)}
                                    className={`border ${borderClass} px-2 py-1 rounded-full font-semibold text-[10px]  ${isDarkMode ? 'bg-rose-700 text-white' : 'bg-[#fecaca] text-black'}`}
                                  >
                                    Quitar
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })()
                    ))}
                  </div>
                </div>
              )}

              {isAuthor && (
                <>
                  <button
                    type="button"
                    onClick={() => onToggleGroupStatus(post.id, !post.groupClosed)}
                    className={`mt-4 border ${borderClass} px-4 py-2 rounded-xl font-semibold  ${post.groupClosed ? 'bg-[#f4fbf7] text-black' : 'bg-[#fecaca] text-black'} shadow-sm`}
                  >
                    {post.groupClosed ? 'Reabrir grupo' : 'Marcar grupo completo'}
                  </button>

                  <div className={`mt-4 border ${borderClass} rounded-xl p-3 ${isDarkMode ? 'bg-zinc-700' : 'bg-white'}`}>
                    <p className="font-semibold  text-xs mb-2">Solicitudes pendientes</p>
                    {pendingRequests.length === 0 && (
                      <p className={`text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>No hay solicitudes por ahora.</p>
                    )}
                    <div className="space-y-2">
                      {pendingRequests.map((request) => (
                        <div key={request.id} className={`p-2 rounded-lg border ${borderClass} ${isDarkMode ? 'bg-zinc-900' : 'bg-[#fcfcff]'}`}>
                          <p className="font-semibold text-xs ">{request.user?.name || 'Estudiante'}</p>
                          <p className={`text-xs font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>@{request.user?.username || 'usuario'}</p>
                          {request.message && (
                            <p className={`mt-1 text-sm font-medium ${isDarkMode ? 'text-zinc-200' : 'text-black'}`}>{request.message}</p>
                          )}
                          <div className="flex gap-2 mt-2">
                            <button
                              type="button"
                              disabled={loadingJoinAction}
                              onClick={() => handleReviewRequest(request.id, 'accept')}
                              className={`border ${borderClass} px-3 py-1 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-emerald-700 text-white' : 'bg-[#f4fbf7] text-black'}`}
                            >
                              Aceptar
                            </button>
                            <button
                              type="button"
                              disabled={loadingJoinAction}
                              onClick={() => handleReviewRequest(request.id, 'reject')}
                              className={`border ${borderClass} px-3 py-1 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-rose-700 text-white' : 'bg-[#fecaca] text-black'}`}
                            >
                              Rechazar
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {!isAuthor && (
                <div className={`mt-4 border ${borderClass} rounded-xl p-3 ${isDarkMode ? 'bg-zinc-700' : 'bg-white'}`}>
                  <p className="font-semibold  text-xs mb-2">Unirme al grupo</p>
                  {isGroupMember ? (
                    <p className="text-sm font-semibold  text-emerald-600">Ya eres miembro de este grupo.</p>
                  ) : myGroupRequestStatus === 'pending' ? (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold  text-amber-600">Tu solicitud está pendiente.</p>
                      <button
                        type="button"
                        disabled={loadingJoinAction}
                        onClick={handleCancelJoin}
                        className={`border ${borderClass} px-3 py-2 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}
                      >
                        {loadingJoinAction ? 'Cancelando...' : 'Cancelar solicitud'}
                      </button>
                    </div>
                  ) : myGroupRequestStatus === 'accepted' ? (
                    <p className="text-sm font-semibold  text-emerald-600">Solicitud aceptada.</p>
                  ) : post.groupClosed ? (
                    <p className="text-sm font-semibold  text-rose-600">Grupo cerrado por ahora.</p>
                  ) : (
                    <div className="space-y-2">
                      <textarea
                        rows="2"
                        value={joinMessage}
                        onChange={(e) => setJoinMessage(e.target.value)}
                        placeholder="Mensaje opcional para el autor..."
                        className={`w-full p-2 rounded-lg border ${borderClass} font-medium ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}
                      />
                      <button
                        type="button"
                        disabled={loadingJoinAction}
                        onClick={handleRequestJoin}
                        className={`border ${borderClass} px-3 py-2 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fff8df] text-black'}`}
                      >
                        {loadingJoinAction ? 'Enviando solicitud...' : 'Solicitar unirme'}
                      </button>
                    </div>
                  )}
                  {joinError && (
                    <p className="text-xs font-semibold  text-red-600 mt-2">{joinError}</p>
                  )}
                  {joinSuccess && !joinError && (
                    <p className="text-xs font-semibold  text-emerald-600 mt-2">{joinSuccess}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {isAuthor && canUseSolutionFlow && (
             <button
                type="button"
                onClick={handleToggleSolvedClick}
                disabled={solvingPost}
                className={`w-full border ${borderClass} text-xl font-semibold p-5 rounded-2xl flex justify-center items-center gap-3 shadow-sm transition-all  ${solvingPost ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-1 hover:shadow-sm'} ${post.solved ? 'bg-[#fecaca] text-black' : 'bg-[#f4fbf7] text-black'}`}
              >
               {solvingPost ? (
                 <>Guardando... <CheckCircle className="w-6 h-6" /></>
               ) : post.solved ? (
                 <>Desmarcar Solución <ArrowLeft className="w-6 h-6 rotate-90" /></>
               ) : (
                 <><CheckCircle className="w-8 h-8 fill-white" /> Marcar como Resuelto</>
               )}
             </button>
          )}

          {post.solved && !isAuthor && canUseSolutionFlow && (
            <div className={`bg-[#f4fbf7] text-black border ${borderClass} p-5 rounded-2xl font-semibold text-xl  flex justify-center items-center gap-3 shadow-sm`}>
              <CheckCircle className="w-8 h-8 fill-white" /> Proyecto Resuelto
            </div>
          )}
        </div>

        <div className={`p-6 md:p-10 border-t ${borderClass} ${bgClass}`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className={`text-2xl font-semibold  flex items-center gap-3 ${textClass}`}>
              <MessageSquare className="w-8 h-8" /> {isDiscussionPost ? 'Comentarios' : 'Respuestas'} ({post.comments.length})
            </h3>
          </div>
          {loading && (
            <div className={`mb-4 inline-flex items-center gap-2 border ${borderClass} px-3 py-2 rounded-xl font-semibold text-xs  ${isDarkMode ? 'bg-zinc-800 text-zinc-200' : 'bg-[#fff8df] text-black'}`}>
              Cargando detalle...
            </div>
          )}

          <div className="space-y-6">
            {post.comments.map(c => {
              const isHighlighted = c.id === highlightCommentId;
              const isOwnComment = Boolean(currentUser?.id && c.author?.id && currentUser.id === c.author.id);
              const voteLoading = Boolean(votingCommentIds?.has?.(c.id));
              const parsedCommentText = stripLegacySealPrefix(c.content || c.text);
              const sticker = findSticker(c.stickerId);
              const isLongComment = parsedCommentText.length > COMMENT_COLLAPSE_LENGTH;
              const isExpanded = expandedCommentIds.has(c.id);
              const isEditing = editingCommentId === c.id;
              const isCommentBusy = commentActionId === c.id;
              const canManageComment = isOwnComment || isAdmin;
              const wasEdited = c.updatedAt && c.createdAt && (new Date(c.updatedAt).getTime() - new Date(c.createdAt).getTime() > 1500);
              return (
              <div
                key={c.id}
                id={`comment-${c.id}`}
                className={`${isDarkMode ? 'bg-zinc-800' : 'bg-white'} border ${borderClass} p-5 rounded-2xl shadow-sm ${isHighlighted ? 'ring-4 ring-yellow-400' : ''} ${freshCommentIds.has(c.id) ? 'sherly-comment-pop' : ''}`}
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                  <p
                    className={`font-semibold text-sm  ${isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white'} border ${borderClass} inline-block px-3 py-1 rounded-lg max-w-full sm:max-w-[18rem] truncate`}
                    title={c.author?.name || c.author || 'Usuario'}
                  >
                    {c.author?.name || c.author || 'Usuario'}
                  </p>
                  {wasEdited && (
                    <span className={`inline-block border ${borderClass} px-2 py-1 rounded-lg text-[10px] font-semibold  ${isDarkMode ? 'bg-zinc-700 text-zinc-200' : 'bg-[#e0f2fe] text-black'}`}>
                      Editado
                    </span>
                  )}

                  <div className="flex flex-wrap items-center sm:justify-end gap-2 max-w-full">
                    {isAuthor && !post.solved && canUseSolutionFlow && (
                      <button
                        type="button"
                        onClick={() => handleMarkSolutionClick(c.id)}
                        disabled={solvingPost || solutionAction?.commentId === c.id}
                        className={`inline-flex items-center gap-1 border ${borderClass} px-2 sm:px-3 py-1 rounded-full font-semibold text-xs  shadow-sm ${(solvingPost || solutionAction?.commentId === c.id) ? 'opacity-70 cursor-not-allowed' : ''} ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#f4fbf7] text-black'}`}
                        title={solutionAction?.commentId === c.id ? 'Marcando solución...' : 'Marcar como solución'}
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span className="hidden sm:inline">{solutionAction?.commentId === c.id ? 'Marcando...' : 'Solución'}</span>
                      </button>
                    )}
                    {!isOwnComment && (
                      <button
                        type="button"
                        disabled={voteLoading}
                        onClick={() => onHelpfulVote(post.id, c.id)}
                        className={`inline-flex items-center gap-1 border ${borderClass} px-2 sm:px-3 py-1 rounded-full font-semibold text-xs  shadow-sm transition-transform ${voteLoading ? 'opacity-70 cursor-not-allowed' : 'hover:-translate-y-1'} ${c.iVoted ? 'bg-[#fff8df] text-black' : (isDarkMode ? 'bg-zinc-700 text-white' : 'bg-white text-black')}`}
                        title={voteLoading ? 'Votando...' : 'Marcar como útil'}
                      >
                        <Star className={`w-4 h-4 ${c.iVoted ? 'fill-black' : ''}`} />
                        <span className="sm:hidden">{voteLoading ? '...' : `(${c.helpfulCount ?? c.helpedCount ?? 0})`}</span>
                        <span className="hidden sm:inline">{voteLoading ? 'Votando...' : `Útil (${c.helpfulCount ?? c.helpedCount ?? 0})`}</span>
                      </button>
                    )}
                    {!isOwnComment && (
                      <button
                        type="button"
                        onClick={() => openReportModal('comment', c.id)}
                        className={`inline-flex items-center gap-1 border ${borderClass} px-2 sm:px-3 py-1 rounded-full font-semibold text-xs  shadow-sm ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-white text-black'}`}
                        title="Reportar comentario"
                      >
                        <Flag className="w-4 h-4" />
                        <span className="hidden sm:inline">Reportar</span>
                      </button>
                    )}
                    {canManageComment && (
                      <>
                        <button
                          type="button"
                          onClick={() => (isEditing ? cancelEditComment() : startEditComment(c))}
                          disabled={isCommentBusy}
                          className={`inline-flex items-center gap-1 border ${borderClass} px-2 sm:px-3 py-1 rounded-full font-semibold text-xs  shadow-sm ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-white text-black'} ${isCommentBusy ? 'opacity-70 cursor-not-allowed' : ''}`}
                          title={isEditing ? 'Cancelar edición' : 'Editar comentario'}
                        >
                          {isEditing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                          <span className="hidden sm:inline">{isEditing ? 'Cancelar' : 'Editar'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCommentId(null);
                            setPendingDeleteCommentId(c.id);
                            setEditCommentError('');
                          }}
                          disabled={isCommentBusy}
                          className={`inline-flex items-center gap-1 border ${borderClass} px-2 sm:px-3 py-1 rounded-full font-semibold text-xs  shadow-sm ${isDarkMode ? 'bg-red-950 text-red-100' : 'bg-[#fecaca] text-black'} ${isCommentBusy ? 'opacity-70 cursor-not-allowed' : ''}`}
                          title="Eliminar comentario"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span className="hidden sm:inline">Eliminar</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
                {pendingDeleteCommentId === c.id && (
                  <div className={`mt-3 border ${borderClass} rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${isDarkMode ? 'bg-red-950 text-red-100' : 'bg-[#fee2e2] text-black'}`}>
                    <p className="text-xs font-semibold ">¿Eliminar este comentario de forma permanente?</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPendingDeleteCommentId(null)}
                        disabled={isCommentBusy}
                        className={`border ${borderClass} rounded-xl px-3 py-1 text-xs font-semibold  ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmDeleteComment(c.id)}
                        disabled={isCommentBusy}
                        className={`border ${borderClass} rounded-xl px-3 py-1 text-xs font-semibold  bg-red-600 text-white ${isCommentBusy ? 'opacity-70 cursor-not-allowed' : ''}`}
                      >
                        {isCommentBusy ? 'Eliminando...' : 'Eliminar'}
                      </button>
                    </div>
                    {editCommentError && (
                      <p className="text-xs font-semibold  text-red-600 sm:basis-full">{editCommentError}</p>
                    )}
                  </div>
                )}
                {isEditing ? (
                  <div className="mt-3 space-y-2">
                    <textarea
                      rows={4}
                      maxLength={COMMENT_MAX_LENGTH}
                      value={editCommentText}
                      onChange={(e) => {
                        setEditCommentText(e.target.value);
                        if (editCommentError) setEditCommentError('');
                      }}
                      className={`w-full ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'} p-4 border ${borderClass} rounded-2xl font-bold focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors shadow-inner resize-y min-h-[9rem] leading-relaxed`}
                    />
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <span className={`text-[10px] font-semibold  ${editCommentText.length > COMMENT_MAX_LENGTH ? 'text-red-600' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500')}`}>
                        {editCommentText.length}/{COMMENT_MAX_LENGTH}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={cancelEditComment}
                          disabled={isCommentBusy}
                          className={`border ${borderClass} rounded-xl px-3 py-2 text-xs font-semibold  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-white text-black'}`}
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEditedComment(c)}
                          disabled={isCommentBusy || editCommentText.trim().length > COMMENT_MAX_LENGTH || (editCommentText.trim() === '' && !c.stickerId)}
                          className={`border ${borderClass} rounded-xl px-3 py-2 text-xs font-semibold  bg-[#f4fbf7] text-black shadow-sm ${(isCommentBusy || (editCommentText.trim() === '' && !c.stickerId)) ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                          {isCommentBusy ? 'Guardando...' : 'Guardar'}
                        </button>
                      </div>
                    </div>
                    {editCommentError && (
                      <p className="text-xs font-semibold  text-red-600">{editCommentError}</p>
                    )}
                  </div>
                ) : parsedCommentText && (
                  <div className="relative">
                    <div
                      className={`sherly-markdown mt-3 font-medium text-base sm:text-lg ${textClass} ${isLongComment && !isExpanded ? 'max-h-72 overflow-hidden' : ''}`}
                      dangerouslySetInnerHTML={{ __html: renderCommentMarkdown(parsedCommentText) }}
                    />
                    {isLongComment && !isExpanded && (
                      <div className={`pointer-events-none absolute bottom-0 left-0 right-0 h-12 ${isDarkMode ? 'bg-gradient-to-t from-zinc-800 to-transparent' : 'bg-gradient-to-t from-white to-transparent'}`} />
                    )}
                  </div>
                )}
                {sticker && (
                  <div className="mt-3">
                    {renderStickerVisual(sticker, 'comment')}
                  </div>
                )}
                {isLongComment && (
                  <button
                    type="button"
                    onClick={() => toggleCommentExpanded(c.id)}
                    className={`mt-3 border ${borderClass} rounded-xl px-3 py-1 text-xs font-semibold  shadow-sm ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#eff6ff] text-black'}`}
                  >
                    {isExpanded ? 'Ver menos' : 'Ver más'}
                  </button>
                )}
                {c.isSolution && (
                  <div className={`mt-3 inline-flex items-center gap-2 border ${borderClass} px-3 py-1 rounded-full font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fff8df] text-black'}`}>
                    <CheckCircle className="w-4 h-4" /> Respuesta aceptada
                  </div>
                )}
              </div>
            );
            })}
            {post.comments.length === 0 && (
              <div className={`text-center py-10 border ${borderClass} border-dashed rounded-2xl ${isDarkMode ? 'bg-zinc-900' : 'bg-[#fdfbf7]'}`}>
                <p className={`font-semibold text-xl mb-2 ${textClass}`}>Aún no hay respuestas.</p>
                <p className="font-bold text-slate-500">Sé el primero y gana ⭐ Puntos.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {(!post.solved || isDiscussionPost) && (
        <div className={`absolute bottom-0 left-0 right-0 p-4 md:p-6 ${bgClass} border-t ${borderClass} z-30`}>
          <div className="w-full">
            {stickerPickerOpen && stickerOptions.length > 0 && (
              <div className={`mb-3 max-h-64 sm:max-h-72 overflow-y-auto border ${borderClass} rounded-2xl p-3 ${isDarkMode ? 'bg-zinc-800' : 'bg-white'} shadow-sm`}>
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className={`text-xs font-semibold  ${textClass}`}>Stickers para comentar</p>
                    <p className={`text-[10px] font-bold ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>Los bloqueados se desbloquean en tienda.</p>
                  </div>
                  {onOpenShop && (
                    <button
                      type="button"
                      onClick={onOpenShop}
                      className={`inline-flex items-center gap-1 border ${borderClass} px-2 py-1 rounded-lg text-[10px] font-semibold  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fff8df] text-black'}`}
                    >
                      <ShoppingBag className="w-3 h-3" /> Tienda
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {stickerOptions.map((sticker) => {
                    const isOwned = ownedStickerSet.has(sticker.id);
                    return (
                      <button
                        type="button"
                        key={sticker.id}
                        onClick={() => {
                          if (!isOwned) {
                            openStickerPurchase(sticker);
                            return;
                          }
                          setSelectedStickerId((current) => (current === sticker.id ? '' : sticker.id));
                        }}
                        className={`relative rounded-xl border ${borderClass} p-1.5 transition-transform ${selectedStickerId === sticker.id ? 'scale-105 ring-4 ring-yellow-400' : 'hover:-translate-y-1'} ${isOwned ? (isDarkMode ? 'bg-zinc-900' : 'bg-[#fdfbf7]') : (isDarkMode ? 'bg-zinc-900/80' : 'bg-slate-100')}`}
                        title={isOwned ? sticker.name : `${sticker.name} · ${formatStickerPrice(sticker)}`}
                      >
                        <span className={!isOwned ? 'opacity-45 grayscale' : ''}>
                          {renderStickerVisual(sticker, 'picker')}
                        </span>
                        {!isOwned && (
                          <span className="absolute inset-1 rounded-lg bg-black/50 text-white flex flex-col items-center justify-center gap-1 text-[9px] font-semibold ">
                            <Lock className="w-3 h-3" />
                            Comprar
                          </span>
                        )}
                        <span className={`mt-1 block truncate text-[9px] font-semibold  ${isOwned ? textClass : (isDarkMode ? 'text-zinc-400' : 'text-slate-600')}`}>
                          {isOwned ? 'Disponible' : formatStickerPrice(sticker)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {selectedSticker && (
              <div className="mb-2 flex items-center gap-2">
                {renderStickerVisual(selectedSticker, 'selected')}
                <button
                  type="button"
                  onClick={() => setSelectedStickerId('')}
                  className={`border ${borderClass} rounded-xl p-2 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                  title="Quitar sticker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="grid grid-cols-[auto_1fr_auto] gap-3 sm:flex sm:items-stretch">
            {stickerOptions.length > 0 && (
              <button
                type="button"
                onClick={() => setStickerPickerOpen((open) => !open)}
                className={`col-start-1 row-start-2 sm:row-auto sm:col-auto border ${borderClass} p-4 rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0 ${selectedStickerId ? 'bg-[#fff8df] text-black' : (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black')}`}
                title="Elegir sticker"
              >
                <SmilePlus className="w-6 h-6" />
              </button>
            )}
            <textarea
              ref={commentInputRef}
              rows={1}
              placeholder={isDiscussionPost ? 'Opina o responde a la conversación...' : 'Escribe tu consejo y gana puntos...'}
              className={`col-span-3 row-start-1 sm:row-auto sm:col-auto w-full sm:flex-1 min-w-0 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'} p-4 border ${borderClass} rounded-2xl font-bold focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors shadow-inner resize-none overflow-y-auto leading-relaxed`}
              value={commentText}
              maxLength={COMMENT_MAX_LENGTH}
              onChange={(e) => {
                setCommentText(e.target.value);
                if (commentError) setCommentError('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submitComment();
                }
              }}
            />
            <button
              type="button"
              onClick={submitComment} aria-label="Enviar respuesta"
              disabled={commentSubmitting || commentText.trim().length > COMMENT_MAX_LENGTH || (commentText.trim() === '' && !selectedStickerId)}
              className={`col-start-3 row-start-2 justify-self-end sm:row-auto sm:col-auto bg-[#5a123f] text-white p-4 rounded-2xl border ${borderClass} shadow-sm hover:bg-[#f4fbf7] hover:text-black transition-colors flex items-center justify-center flex-shrink-0 ${(commentSubmitting || (commentText.trim() === '' && !selectedStickerId)) ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {commentSubmitting ? <span className="text-xs font-semibold ">Enviando...</span> : <Send className="w-6 h-6" />}
            </button>
          </div>
            <div className={`mt-2 text-[10px] font-semibold  ${commentText.length > COMMENT_MAX_LENGTH ? 'text-red-600' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500')}`}>
              {commentText.length}/{COMMENT_MAX_LENGTH}
            </div>
            {commentError && (
              <p className="text-xs font-semibold  text-red-600 mt-2">{commentError}</p>
            )}
          </div>
        </div>
      )}

      {reportModal.open && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className={`w-full max-w-lg border ${borderClass} rounded-2xl shadow-sm ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}>
            <div className={`p-4 border-b ${borderClass}`}>
              <p className="font-semibold  text-lg">
                Reportar {reportModal.type === 'post' ? 'post' : 'comentario'}
              </p>
              <p className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                Cuéntanos por qué este contenido debería revisarse.
              </p>
            </div>
            <div className="p-4 space-y-3">
              <textarea
                rows="4"
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Escribe el motivo del reporte..."
                className={`w-full p-3 rounded-xl border ${borderClass} font-medium focus:outline-none focus:bg-[#fff8df] focus:text-black ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`}
              />
              {reportError && (
                <p className="text-xs font-semibold  text-red-600">{reportError}</p>
              )}
              {reportSuccess && (
                <p className="text-xs font-semibold  text-emerald-600">{reportSuccess}</p>
              )}
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={closeReportModal}
                  disabled={submittingReport}
                  className={`border ${borderClass} px-3 py-2 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={submitReport}
                  disabled={submittingReport}
                  className={`border ${borderClass} px-3 py-2 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#fff8df] text-black'}`}
                >
                  {submittingReport ? 'Enviando...' : 'Enviar reporte'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteModalOpen && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className={`w-full max-w-md border ${borderClass} rounded-2xl shadow-sm ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}>
            <div className={`p-4 border-b ${borderClass}`}>
              <p className="font-semibold  text-lg">Eliminar Post</p>
              <p className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>
                Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="p-4 space-y-3">
              <p className="text-sm font-medium">
                ¿Seguro que deseas eliminar este post?
              </p>
              {deleteError && (
                <p className="text-xs font-semibold  text-red-600">{deleteError}</p>
              )}
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (deletingPost) return;
                    setDeleteModalOpen(false);
                    setDeleteError('');
                  }}
                  disabled={deletingPost}
                  className={`border ${borderClass} px-3 py-2 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDeletePost}
                  disabled={deletingPost}
                  className={`border ${borderClass} px-3 py-2 rounded-lg font-semibold text-xs  ${isDarkMode ? 'bg-rose-700 text-white' : 'bg-[#fecaca] text-black'}`}
                >
                  {deletingPost ? 'Eliminando...' : 'Eliminar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showSolvedBurst && (
        <div className="pointer-events-none fixed inset-0 z-[120] flex items-center justify-center">
          <div className="relative w-64 h-64">
            <span className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-yellow-300 sherly-solved-burst" />
            <span className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-emerald-300 sherly-solved-burst" style={{ animationDelay: '0.05s' }} />
            <span className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-cyan-300 sherly-solved-burst" style={{ animationDelay: '0.1s' }} />
            <span className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-fuchsia-300 sherly-solved-burst" style={{ animationDelay: '0.15s' }} />
            <span className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full bg-rose-300 sherly-solved-burst" style={{ animationDelay: '0.2s' }} />
          </div>
        </div>
      )}

      {shareToast.open && (
        <div className="absolute top-20 right-4 z-50">
          <div className={`border ${borderClass} rounded-xl px-3 py-2 font-semibold text-xs  shadow-sm ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fff8df] text-black'}`}>
            {shareToast.message}
          </div>
        </div>
      )}

      {pendingStickerPurchase && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center px-4 bg-black/45">
          <div className={`w-full max-w-md border ${borderClass} rounded-2xl p-5 shadow-sm ${bgClass}`}>
            <div className="flex items-start gap-3">
              {renderStickerVisual(pendingStickerPurchase.sticker, 'selected')}
              <div className="min-w-0">
                <h3 className={`text-lg font-semibold  ${textClass}`}>Comprar sticker</h3>
                <p className={`text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                  {pendingStickerPurchase.sticker.name}
                </p>
                <p className={`mt-1 text-[11px] font-semibold  ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Se desbloquea para comentar al instante.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {getStickerPaymentOptions(pendingStickerPurchase.sticker).map((option) => {
                const insufficient =
                  option.method === 'coins'
                    ? Number(currentUser?.coins || 0) < option.value
                    : option.method === 'gems'
                      ? Number(currentUser?.gems || 0) < option.value
                      : false;
                return (
                  <button
                    type="button"
                    key={option.method}
                    onClick={() => setPendingStickerPurchase((prev) => prev ? { ...prev, method: option.method } : prev)}
                    disabled={buyingSticker || insufficient}
                    className={`border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${pendingStickerPurchase.method === option.method ? 'ring-4 ring-yellow-400' : ''} ${option.method === 'gems' ? (isDarkMode ? 'bg-zinc-900 text-cyan-300' : 'bg-[#eff6ff] text-black') : (isDarkMode ? 'bg-zinc-900 text-yellow-300' : 'bg-[#fff8df] text-black')} ${insufficient ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {insufficient ? `Faltan ${option.label}` : option.label}
                  </button>
                );
              })}
            </div>

            <p className={`mt-3 text-xs font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
              Saldo: {Number(currentUser?.coins || 0)} coins · {Number(currentUser?.gems || 0)} gemas
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => !buyingSticker && setPendingStickerPurchase(null)}
                disabled={buyingSticker}
                className={`border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmStickerPurchase}
                disabled={buyingSticker}
                className={`border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${isDarkMode ? 'bg-emerald-700 text-white' : 'bg-[#f4fbf7] text-black'} ${buyingSticker ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {buyingSticker ? 'Comprando...' : 'Confirmar'}
              </button>
            </div>

            {onOpenShop && (
              <button
                type="button"
                onClick={onOpenShop}
                className={`mt-3 w-full border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
              >
                Ver tienda completa
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
// 🏁 FIN DEL ARCHIVO: src/views/PostDetailView.jsx
// ✂️-------------------------------------------------------------------------

