import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Coins, Gem, ShoppingBag, CheckCircle2, Sparkles, SlidersHorizontal, X, Search, ChevronRight } from 'lucide-react';
import { isAvatarImage } from '../lib/avatar';
import AvatarFrameOverlay from '../components/ui/AvatarFrameOverlay';
import BannerDecorLayer from '../components/ui/BannerDecorLayer';
import ProfileEffectLayer from '../components/ui/ProfileEffectLayer';
import ProfileThemeLayer from '../components/ui/ProfileThemeLayer';
import PostCoverLayer from '../components/ui/PostCoverLayer';

const SLOT_LABELS = {
  all: 'Todo',
  frame: 'Marcos',
  banner: 'Banners',
  profileTheme: 'Temas Perfil',
  postCover: 'Portadas Post',
  boost: 'Boost',
  title: 'Títulos',
  avatar: 'Avatares',
  sticker: 'Stickers',
  effect: 'Efectos'
};
const HIDDEN_SLOTS = new Set(['badge', 'signature']);

const RARITY_CLASSES = {
  normal: 'bg-[#e5e7eb] text-black',
  rare: 'bg-[#bfdbfe] text-black',
  epic: 'bg-[#e9d5ff] text-black',
  legendary: 'bg-[#fde68a] text-black',
  mythic: 'bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-400 text-black'
};

export default function ShopView({ user, items, ownedItemIds, equippedSlots, onBack, onBuy, onEquip, onUnequip, isDarkMode }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [slotFilter, setSlotFilter] = useState('all');
  const [shopQuery, setShopQuery] = useState('');
  const [previewSlots, setPreviewSlots] = useState({});
  const [pendingPurchase, setPendingPurchase] = useState(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const previewCardRef = useRef(null);
  const previewScrollRafRef = useRef(null);

  const filteredItems = useMemo(() => {
    const visibleItems = (items || []).filter((item) => !HIDDEN_SLOTS.has(item.slot));
    const bySlot = slotFilter === 'all' ? visibleItems : visibleItems.filter((item) => item.slot === slotFilter);
    const q = shopQuery.trim().toLowerCase();
    if (!q) return bySlot;
    return bySlot.filter((item) => `${item.name || ''} ${item.description || ''} ${SLOT_LABELS[item.slot] || ''}`.toLowerCase().includes(q));
  }, [items, slotFilter, shopQuery]);
  const itemsById = useMemo(() => {
    const map = new Map();
    for (const item of items) map.set(item.id, item);
    return map;
  }, [items]);
  const effectiveSlots = useMemo(
    () => ({ ...equippedSlots, ...previewSlots }),
    [equippedSlots, previewSlots]
  );

  const clearPreviewSlot = (slot) => {
    if (!slot) return;
    setPreviewSlots((prev) => {
      if (!(slot in prev)) return prev;
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  };

  useEffect(() => () => {
    if (previewScrollRafRef.current) {
      cancelAnimationFrame(previewScrollRafRef.current);
      previewScrollRafRef.current = null;
    }
  }, []);

  const scrollToPreview = () => {
    const card = previewCardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const topSafeZone = 96;
    const bottomSafeZone = 24;
    const isAlreadyVisible = rect.top >= topSafeZone && rect.bottom <= (window.innerHeight - bottomSafeZone);
    if (isAlreadyVisible) return;
    if (previewScrollRafRef.current) {
      cancelAnimationFrame(previewScrollRafRef.current);
      previewScrollRafRef.current = null;
    }
    previewScrollRafRef.current = requestAnimationFrame(() => {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
      previewScrollRafRef.current = null;
    });
  };

  const handleAction = async (item, paymentMethod) => {
    setFeedback('');
    setError('');
    try {
      if (equippedSlots?.[item.slot] === item.id) {
        onUnequip?.(item.slot);
        clearPreviewSlot(item.slot);
        setFeedback(`Desequipaste ${item.name}.`);
        return;
      }
      if (ownedItemIds.includes(item.id)) {
        onEquip(item.id);
        clearPreviewSlot(item.slot);
        setFeedback(`Equipaste ${item.name}.`);
        scrollToPreview();
        return;
      }
      await onBuy(item.id, paymentMethod);
      clearPreviewSlot(item.slot);
      const isFreeItem = Number(item.priceCoins || 0) === 0 && Number(item.priceGems || 0) === 0;
      setFeedback(`${isFreeItem ? 'Obtuviste' : 'Compraste'} ${item.name}.`);
    } catch (err) {
      setError(err?.message || 'No se pudo completar la compra.');
    }
  };

  const handleTryItem = (item) => {
    if (!item?.slot) return;
    setPreviewSlots((prev) => ({ ...prev, [item.slot]: item.id }));
    setFeedback(`Probando ${item.name}.`);
    setError('');
    scrollToPreview();
  };

  const clearTrySlot = (slot) => clearPreviewSlot(slot);

  const openPurchaseConfirm = (item, method) => {
    if (!item || ownedItemIds.includes(item.id)) return;
    if (method !== 'coins' && method !== 'gems') return;
    const hasPrice = method === 'coins'
      ? Number(item.priceCoins || 0) > 0
      : Number(item.priceGems || 0) > 0;
    if (!hasPrice) return;
    setPendingPurchase({ item, method });
    setError('');
    setFeedback('');
  };

  const confirmPurchase = async () => {
    if (!pendingPurchase || isPurchasing) return;
    setIsPurchasing(true);
    try {
      await handleAction(pendingPurchase.item, pendingPurchase.method);
      setPendingPurchase(null);
    } finally {
      setIsPurchasing(false);
    }
  };

  const previewBannerStyle = effectiveSlots?.banner
    ? { backgroundImage: itemsById.get(effectiveSlots.banner)?.visual?.gradient }
    : undefined;
  const previewFrame = effectiveSlots?.frame ? itemsById.get(effectiveSlots.frame) : null;
  const previewBanner = effectiveSlots?.banner ? itemsById.get(effectiveSlots.banner) : null;
  const previewAvatarItem = effectiveSlots?.avatar ? itemsById.get(effectiveSlots.avatar) : null;
  const previewSticker = effectiveSlots?.sticker ? itemsById.get(effectiveSlots.sticker) : null;
  const previewEffect = effectiveSlots?.effect ? itemsById.get(effectiveSlots.effect) : null;
  const previewProfileTheme = effectiveSlots?.profileTheme ? itemsById.get(effectiveSlots.profileTheme) : null;
  const previewPostCover = effectiveSlots?.postCover ? itemsById.get(effectiveSlots.postCover) : null;
  const previewBoost = effectiveSlots?.boost ? itemsById.get(effectiveSlots.boost) : null;
  const previewAvatarValue = previewAvatarItem?.visual?.imageUrl || user?.avatar || '🕵️';
  const previewBannerTextTone = previewBanner?.visual?.textTone || null;
  const previewTextStyle = previewBannerTextTone === 'light'
    ? { textShadow: '0 1px 2px rgba(0, 0, 0, 0.75)' }
    : undefined;

  return (
    <div className="p-4 md:px-6 md:py-6 xl:px-8 2xl:px-10">
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-5">
        <section className="space-y-4">
          <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-6">
            <div className="flex items-start gap-3">
              <button type="button" onClick={onBack} className={`p-2 rounded-xl border ${borderClass} ${bgClass}`}>
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="pt-0.5">
                <h1 className={`text-[24px] md:text-[27px] leading-[1.1] font-semibold tracking-tight inline-flex items-center gap-2.5 ${textClass}`}>
                  <ShoppingBag className="w-7 h-7 md:w-8 md:h-8" /> Tienda Sherly
                </h1>
                <p className={`mt-2 text-[13px] md:text-sm leading-relaxed max-w-[560px] ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Personaliza tu perfil con cosméticos y mejoras visuales.
                </p>
              </div>
            </div>
            <div className="w-full xl:max-w-[560px] xl:pt-1">
              <label className={`flex items-center gap-3 border rounded-2xl px-4 py-3 ${bgClass} ${borderClass}`}>
                <Search className={`w-5 h-5 ${isDarkMode ? 'text-zinc-400' : 'text-slate-400'}`} />
                <input
                  value={shopQuery}
                  onChange={(e) => setShopQuery(e.target.value)}
                  placeholder="Buscar cosméticos, colecciones..."
                  className={`w-full bg-transparent outline-none font-medium ${textClass} placeholder:text-slate-400`}
                />
              </label>
            </div>
          </div>

          <div className={`border ${borderClass} rounded-2xl p-4 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} flex flex-wrap gap-4 items-center`}>
          <div className={`inline-flex items-center gap-2 border ${borderClass} rounded-full px-3 py-1 font-semibold ${isDarkMode ? 'bg-zinc-900 text-yellow-300' : 'bg-[#fef08a] text-black'}`}>
            <Coins className="w-4 h-4" /> {user?.coins ?? 0} coins
          </div>
          <div className={`inline-flex items-center gap-2 border ${borderClass} rounded-full px-3 py-1 font-semibold ${isDarkMode ? 'bg-zinc-900 text-cyan-300' : 'bg-[#bfdbfe] text-black'}`}>
            <Gem className="w-4 h-4" /> {user?.gems ?? 0} gems
          </div>
          <p className={`text-xs font-medium ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>Catálogo cosmético sin pay-to-win</p>
        </div>

        <div
          ref={previewCardRef}
          className={`relative overflow-hidden border ${borderClass} rounded-2xl p-5 ${effectiveSlots?.banner ? 'bg-transparent' : (isDarkMode ? 'bg-zinc-900' : 'bg-white')}`}
          style={previewBannerStyle}
        >
          <BannerDecorLayer
            key={`${isDarkMode ? 'dark' : 'light'}-${previewBanner?.id || 'none'}`}
            banner={previewBanner}
          />
          <ProfileThemeLayer theme={previewProfileTheme} />
          <ProfileEffectLayer effect={previewEffect} compact />
          <div className="relative z-10">
            <p className={`text-xs font-semibold  mb-2 ${previewBannerTextTone === 'light' ? 'text-zinc-100' : previewBannerTextTone === 'dark' ? 'text-slate-800' : (isDarkMode ? 'text-zinc-400' : 'text-slate-600')}`} style={previewTextStyle}>Preview equipado</p>
            <div className="flex items-center gap-3">
            <div
              className={`relative w-14 h-14 rounded-full flex items-center justify-center text-2xl ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} ${previewFrame ? 'border-0' : `border ${borderClass}`}`}
              style={effectiveSlots?.frame ? {
                borderColor: 'transparent',
                boxShadow: `0 0 18px ${itemsById.get(effectiveSlots.frame)?.visual?.glowColor || 'transparent'}`
              } : undefined}
            >
              {isAvatarImage(previewAvatarValue) ? (
                <img
                  src={previewAvatarValue}
                  alt="Avatar equipado"
                  className="w-full h-full rounded-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (previewAvatarValue || '🕵️')}
              <AvatarFrameOverlay
                key={`${isDarkMode ? 'dark' : 'light'}-${previewFrame?.id || 'none'}`}
                frame={previewFrame}
                insetClass="-inset-1"
              />
              {(previewSticker?.visual?.emoji || previewSticker?.visual?.imageUrl) && (
                <span className={`absolute -bottom-1 -left-1 border ${borderClass} rounded-full ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} w-5 h-5 flex items-center justify-center text-[10px] shadow-sm`}>
                  {previewSticker.visual.imageUrl ? (
                    <img
                      src={previewSticker.visual.imageUrl}
                      alt={previewSticker.name}
                      className="w-full h-full rounded-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    previewSticker.visual.emoji
                  )}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className={`font-semibold ${previewBannerTextTone === 'light' ? 'text-white' : previewBannerTextTone === 'dark' ? 'text-black' : textClass}`} style={previewTextStyle}>{user?.name || 'Usuario'}</p>
              <p className={`text-xs font-bold ${previewBannerTextTone === 'light' ? 'text-zinc-100' : previewBannerTextTone === 'dark' ? 'text-slate-800' : (isDarkMode ? 'text-zinc-400' : 'text-slate-600')}`} style={previewTextStyle}>@{user?.username || 'usuario'}</p>
              <div className="flex gap-2 mt-1 flex-wrap">
                {effectiveSlots?.title && (
                  <span className={`border ${borderClass} text-[10px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1 ${itemsById.get(effectiveSlots.title)?.visual?.badgeClass || 'bg-[#fef08a] text-black'}`}>
                    <span>{itemsById.get(effectiveSlots.title)?.visual?.icon || '🏷️'}</span>
                    {itemsById.get(effectiveSlots.title)?.visual?.text || 'Título'}
                  </span>
                )}
                {effectiveSlots?.badge && (
                  <span className={`border ${borderClass} text-[10px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1 ${itemsById.get(effectiveSlots.badge)?.visual?.badgeClass || 'bg-[#bfdbfe] text-black'}`}>
                    <span>{itemsById.get(effectiveSlots.badge)?.visual?.icon || '⭐'}</span>
                    {itemsById.get(effectiveSlots.badge)?.visual?.text || 'Badge'}
                  </span>
                )}
                {previewBoost && (
                  <span className={`border ${borderClass} text-[10px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1 bg-[#fef08a] text-black sherly-boost-pulse`}>
                    <span>🚀</span>
                    {previewBoost.visual?.text || 'Boost'}
                  </span>
                )}
              </div>
            </div>
          </div>
            {previewSticker && (
              <div className={`mt-4 border ${borderClass} rounded-2xl p-3 ${isDarkMode ? 'bg-zinc-900/90' : 'bg-white/95'} shadow-sm`}>
                <p className={`text-[10px] font-semibold  mb-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Vista en comentario
                </p>
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fdfbf7]'} flex items-center justify-center text-lg shrink-0 overflow-hidden`}>
                    {isAvatarImage(previewAvatarValue) ? (
                      <img
                        src={previewAvatarValue}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (previewAvatarValue || '🕵️')}
                  </div>
                  <div className={`min-w-0 max-w-[220px] border ${borderClass} rounded-2xl px-4 py-3 ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fdfbf7]'}`}>
                    <p className={`text-[10px] font-semibold  mb-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Sticker comprado</p>
                    {previewSticker.visual?.imageUrl ? (
                      <img
                        src={previewSticker.visual.imageUrl}
                        alt={previewSticker.name}
                        className="w-32 h-32 object-contain rounded-xl"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="block text-6xl leading-none">{previewSticker.visual?.emoji || '📌'}</span>
                    )}
                  </div>
                </div>
              </div>
            )}
            {previewPostCover && (
              <div className={`mt-3 relative h-16 rounded-xl border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
                <div className={`absolute inset-0 ${isDarkMode ? 'bg-zinc-800' : 'bg-[#bfdbfe]'}`} />
                <PostCoverLayer cover={previewPostCover} />
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold ">
                  Vista portada de post
                </div>
              </div>
            )}
            <div className="mt-3 flex gap-2 flex-wrap">
              {['frame', 'banner', 'profileTheme', 'postCover', 'boost', 'title', 'avatar', 'sticker', 'effect'].map((slot) => {
                const itemId = effectiveSlots?.[slot];
                if (!itemId) return null;
                const equippedItem = itemsById.get(itemId);
                if (!equippedItem) return null;
                const isTriedOnly =
                  previewSlots?.[slot] &&
                  previewSlots?.[slot] === itemId &&
                  equippedSlots?.[slot] !== itemId;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      if (isTriedOnly) {
                        clearTrySlot(slot);
                        return;
                      }
                      onUnequip?.(slot);
                    }}
                    className={`text-[10px] font-semibold  border ${borderClass} rounded-full px-2 py-1 inline-flex items-center gap-1 ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'} shadow-sm`}
                    title={isTriedOnly ? `Quitar prueba de ${equippedItem.name}` : `Desequipar ${equippedItem.name}`}
                  >
                    {SLOT_LABELS[slot]}: {equippedItem.name} {isTriedOnly ? '(Prueba)' : ''} ✕
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className={`border ${borderClass} rounded-2xl p-3 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
          <div className="flex items-center gap-2 flex-wrap">
            <div className={`inline-flex items-center gap-1.5 text-[10px] font-semibold  ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Categoría
            </div>
            <div className="relative min-w-[180px]">
              <select
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value)}
                className={`w-full border ${borderClass} rounded-xl pl-3 pr-8 py-2 text-xs font-medium appearance-none focus:outline-none ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`}
              >
                {Object.entries(SLOT_LABELS).map(([slot, label]) => (
                  <option key={slot} value={slot}>
                    {label}
                  </option>
                ))}
              </select>
              <span className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>▼</span>
            </div>
            {slotFilter !== 'all' && (
              <button
                type="button"
                onClick={() => setSlotFilter('all')}
                className={`inline-flex items-center gap-1 border ${borderClass} rounded-xl px-2.5 py-2 text-[10px] font-medium ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}
                title="Limpiar filtro"
              >
                <X className="w-3.5 h-3.5" />
                Limpiar
              </button>
            )}
          </div>
        </div>

        {feedback && <p className={`text-xs font-medium ${isDarkMode ? 'text-emerald-300' : 'text-emerald-700'}`}>{feedback}</p>}
        {error && <p className="text-xs font-medium text-red-600">{error}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.length === 0 ? (
            <div className={`md:col-span-2 rounded-2xl border border-dashed ${borderClass} ${bgClass} p-8 text-center`}>
              <ShoppingBag className={`w-10 h-10 mx-auto mb-3 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
              <h3 className={`text-lg font-semibold ${textClass}`}>No hay cosméticos con ese filtro</h3>
              <p className={`mt-1 text-sm ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Prueba otra categoría o busca por otro nombre.</p>
            </div>
          ) : filteredItems.map((item) => {
            const owned = ownedItemIds.includes(item.id);
            const equipped = equippedSlots?.[item.slot] === item.id;
            const trying = !owned && previewSlots?.[item.slot] === item.id;
            const hasCoinPrice = Number(item.priceCoins || 0) > 0;
            const hasGemPrice = Number(item.priceGems || 0) > 0;
            const hasDualPrice = hasCoinPrice && hasGemPrice;
            const isFree = !hasCoinPrice && !hasGemPrice;
            return (
              <div key={item.id} className={`${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'} border ${borderClass} rounded-2xl p-4`}>
                <div className={`h-2 rounded-full bg-gradient-to-r ${item.accentClass || 'from-slate-200 to-slate-300'} border ${borderClass}`} />
                <div className="flex items-center justify-between mt-2 gap-2">
                  <p className="font-semibold text-lg">{item.name}</p>
                  <div className="flex items-center gap-1.5">
                    {item.visual?.seasonTag && (
                      <span className={`text-[9px] font-semibold  px-2 py-0.5 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-900 text-fuchsia-300' : 'bg-[#f5d0fe] text-black'}`}>
                        {item.visual.seasonTag}
                      </span>
                    )}
                    <span className={`text-[10px] font-semibold  px-2 py-0.5 rounded-full border ${borderClass} ${RARITY_CLASSES[item.rarity] || 'bg-[#e2e8f0] text-black'}`}>
                      {item.rarity || 'rare'}
                    </span>
                  </div>
                </div>
                <p className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>{item.description}</p>
                <p className={`text-[10px] font-semibold  mt-2 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                  Slot: {SLOT_LABELS[item.slot] || item.slot}
                </p>
                {item.slot === 'avatar' && item.visual?.imageUrl && (
                  <div className={`mt-3 w-14 h-14 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} overflow-hidden`}>
                    <img
                      src={item.visual.imageUrl}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                )}
                {item.slot === 'frame' && (
                  <div className={`mt-3 w-14 h-14 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} relative`}>
                    <span className="absolute inset-[6px] rounded-full border border-dashed border-slate-400 opacity-70" />
                    <AvatarFrameOverlay frame={item} insetClass="-inset-1" />
                  </div>
                )}
                {item.slot === 'banner' && (
                  <div
                    className={`relative overflow-hidden mt-3 h-12 rounded-xl border ${borderClass} ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}
                    style={item.visual?.gradient ? { backgroundImage: item.visual.gradient } : undefined}
                  >
                    <BannerDecorLayer banner={item} />
                  </div>
                )}
                    {item.slot === 'title' && (
                      <div className="mt-3">
                        <span className={`inline-flex items-center gap-1 border ${borderClass} rounded-full px-2.5 py-1 text-[11px] font-semibold  shadow-sm ${item.visual?.badgeClass || 'bg-[#fef08a] text-black'}`}>
                          <span className="text-xs">{item.visual?.icon || '🏷️'}</span>
                          {item.visual?.text || item.name}
                        </span>
                      </div>
                    )}
                    {item.slot === 'profileTheme' && (
                      <div className={`relative mt-3 h-12 rounded-xl border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
                        <ProfileThemeLayer theme={item} />
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold ">
                          Tema de perfil
                        </div>
                      </div>
                    )}
                    {item.slot === 'postCover' && (
                      <div className={`relative mt-3 h-12 rounded-xl border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
                        <PostCoverLayer cover={item} />
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold ">
                          Portada de post
                        </div>
                      </div>
                    )}
                    {item.slot === 'boost' && (
                      <div className="mt-3">
                        <span className={`inline-flex items-center gap-1 border ${borderClass} rounded-full px-2.5 py-1 text-[11px] font-semibold  shadow-sm bg-[#fef08a] text-black sherly-boost-pulse`}>
                          <span className="text-xs">🚀</span>
                          {item.visual?.text || item.name}
                        </span>
                      </div>
                )}
                {item.slot === 'sticker' && (
                  <div className={`mt-3 border ${borderClass} rounded-2xl p-3 min-h-[150px] flex flex-col items-center justify-center shadow-sm ${item.visual?.badgeClass || 'bg-[#fecaca] text-black'}`}>
                    <p className="self-start text-[10px] font-semibold  opacity-70 mb-2">Vista comentario</p>
                    {item.visual?.imageUrl ? (
                      <img
                        src={item.visual.imageUrl}
                        alt={item.name}
                        className="w-32 h-32 rounded-xl object-contain"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span className="text-6xl leading-none">{item.visual?.emoji || '📌'}</span>
                    )}
                  </div>
                )}
                {item.slot === 'effect' && (
                  <div className={`relative mt-3 h-12 rounded-xl border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
                    <ProfileEffectLayer effect={item} compact />
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold ">
                      {item.visual?.text || item.name}
                    </div>
                  </div>
                )}
                <div className="flex gap-2 mt-3">
                  {isFree && (
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold border ${borderClass} rounded-full px-2 py-1 ${isDarkMode ? 'bg-zinc-900 text-emerald-300' : 'bg-[#a7f3d0] text-black'}`}>
                      Gratis
                    </span>
                  )}
                  {hasCoinPrice && (
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold border ${borderClass} rounded-full px-2 py-1 ${isDarkMode ? 'bg-zinc-900 text-yellow-300' : 'bg-[#fef08a] text-black'}`}>
                      <Coins className="w-3.5 h-3.5" /> {item.priceCoins}
                    </span>
                  )}
                  {hasGemPrice && (
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold border ${borderClass} rounded-full px-2 py-1 ${isDarkMode ? 'bg-zinc-900 text-cyan-300' : 'bg-[#bfdbfe] text-black'}`}>
                      <Gem className="w-3.5 h-3.5" /> {item.priceGems}
                    </span>
                  )}
                </div>
                <div className="mt-4 space-y-2">
                  {(equipped || owned) && (
                    <button
                      type="button"
                      onClick={() => handleAction(item)}
                      className={`w-full border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${equipped ? (isDarkMode ? 'bg-emerald-700 text-white' : 'bg-emerald-200 text-black') : (isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#bfdbfe] text-black')}`}
                    >
                      {equipped ? (
                        <span className="inline-flex items-center gap-1 justify-center"><CheckCircle2 className="w-4 h-4" /> Desequipar</span>
                      ) : 'Equipar'}
                    </button>
                  )}
                  {!owned && isFree && (
                    <button
                      type="button"
                      onClick={() => handleAction(item, 'free')}
                      className={`w-full border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${isDarkMode ? 'bg-zinc-900 text-emerald-300' : 'bg-[#a7f3d0] text-black'}`}
                    >
                      Obtener gratis
                    </button>
                  )}
                  {!owned && hasDualPrice && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openPurchaseConfirm(item, 'coins')}
                        className={`w-full border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${isDarkMode ? 'bg-zinc-900 text-yellow-300' : 'bg-[#fef08a] text-black'}`}
                      >
                        <span className="inline-flex items-center gap-1 justify-center"><Coins className="w-4 h-4" /> Comprar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openPurchaseConfirm(item, 'gems')}
                        className={`w-full border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${isDarkMode ? 'bg-zinc-900 text-cyan-300' : 'bg-[#bfdbfe] text-black'}`}
                      >
                        <span className="inline-flex items-center gap-1 justify-center"><Gem className="w-4 h-4" /> Comprar</span>
                      </button>
                    </div>
                  )}
                  {!owned && !hasDualPrice && !isFree && (
                    <button
                      type="button"
                      onClick={() => openPurchaseConfirm(item, hasCoinPrice ? 'coins' : 'gems')}
                      className={`w-full border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#a7f3d0] text-black'}`}
                    >
                      {hasCoinPrice ? (
                        <span className="inline-flex items-center gap-1 justify-center"><Coins className="w-4 h-4" /> Comprar</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 justify-center"><Gem className="w-4 h-4" /> Comprar</span>
                      )}
                    </button>
                  )}
                  {!owned && (
                    <button
                      type="button"
                      onClick={() => (trying ? clearTrySlot(item.slot) : handleTryItem(item))}
                      className={`w-full border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${trying ? (isDarkMode ? 'bg-zinc-700 text-white' : 'bg-[#ddd6fe] text-black') : (isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fef08a] text-black')}`}
                    >
                      {trying ? 'Quitar prueba' : 'Probar'}
                    </button>
                  )}
                </div>
                {!owned && (
                  <p className={`mt-2 text-[10px] font-semibold  inline-flex items-center gap-1 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    <Sparkles className="w-3.5 h-3.5" /> Cosmético permanente
                  </p>
                )}
              </div>
            );
          })}
        </div>
        </section>

        <aside className="space-y-4">
          <section className={`border ${borderClass} rounded-2xl p-4 ${bgClass}`}>
            <h3 className={`text-xl font-semibold mb-3 ${textClass}`}>Tus objetos equipados</h3>
            <div className="space-y-2">
              {Object.entries(SLOT_LABELS)
                .filter(([slot]) => slot !== 'all' && equippedSlots?.[slot])
                .map(([slot, label]) => {
                  const item = itemsById.get(equippedSlots[slot]);
                  if (!item) return null;
                  return (
                    <div key={slot} className={`flex items-center justify-between p-2 rounded-xl border ${borderClass}`}>
                      <div>
                        <p className={`text-xs ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{label}</p>
                        <p className={`font-medium ${textClass}`}>{item.name}</p>
                      </div>
                      <ChevronRight className={`w-4 h-4 ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'}`} />
                    </div>
                  );
                })}
            </div>
          </section>
          <section className={`border ${borderClass} rounded-2xl p-4 ${bgClass}`}>
            <h3 className={`text-xl font-semibold mb-3 ${textClass}`}>¿Cómo ganar coins?</h3>
            <div className="space-y-2 text-sm">
              <p className={textClass}>Publica en la comunidad <span className="float-right text-amber-500 font-medium">+10</span></p>
              <p className={textClass}>Responde preguntas <span className="float-right text-amber-500 font-medium">+15</span></p>
              <p className={textClass}>Crea un proyecto <span className="float-right text-amber-500 font-medium">+25</span></p>
              <p className={textClass}>Invita a un amigo <span className="float-right text-amber-500 font-medium">+200</span></p>
            </div>
          </section>
        </aside>
      </div>

      {pendingPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/45">
          <div className={`w-full max-w-md border ${borderClass} rounded-2xl p-5 shadow-sm ${bgClass}`}>
            <h3 className={`text-lg font-semibold  ${textClass}`}>Confirmar compra</h3>
            <p className={`mt-2 text-sm font-bold ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
              Vas a comprar <span className={textClass}>{pendingPurchase.item.name}</span> por{' '}
              <span className={textClass}>
                {pendingPurchase.method === 'coins' ? pendingPurchase.item.priceCoins : pendingPurchase.item.priceGems}{' '}
                {pendingPurchase.method === 'coins' ? 'coins' : 'gems'}
              </span>.
            </p>
            <p className={`mt-1 text-xs font-semibold  ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
              Esta acción no se puede deshacer.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => !isPurchasing && setPendingPurchase(null)}
                className={`border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                disabled={isPurchasing}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmPurchase}
                className={`border ${borderClass} rounded-xl px-3 py-2 font-semibold  text-xs shadow-sm ${pendingPurchase.method === 'coins' ? (isDarkMode ? 'bg-zinc-900 text-yellow-300' : 'bg-[#fef08a] text-black') : (isDarkMode ? 'bg-zinc-900 text-cyan-300' : 'bg-[#bfdbfe] text-black')} ${isPurchasing ? 'opacity-60 cursor-not-allowed' : ''}`}
                disabled={isPurchasing}
              >
                {isPurchasing ? 'Comprando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

