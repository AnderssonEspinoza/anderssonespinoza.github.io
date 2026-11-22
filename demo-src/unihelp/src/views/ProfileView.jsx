// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/views/ProfileView.jsx
// ---------------------------------------------------------------------------
import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, BookOpen, GraduationCap, Star, Trophy, Crown, Save, MessageCircle, MessagesSquare, ShoppingBag, Coins, Gem, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { isAvatarImage } from '../lib/avatar';
import AvatarFrameOverlay from '../components/ui/AvatarFrameOverlay';
import BannerDecorLayer from '../components/ui/BannerDecorLayer';
import ProfileEffectLayer from '../components/ui/ProfileEffectLayer';
import ProfileThemeLayer from '../components/ui/ProfileThemeLayer';
import PostCoverLayer from '../components/ui/PostCoverLayer';

const INVENTORY_SLOT_LABELS = {
  all: 'Todo',
  avatar: 'Avatares',
  frame: 'Marcos',
  banner: 'Banners',
  profileTheme: 'Temas Perfil',
  postCover: 'Portadas Post',
  boost: 'Boost',
  title: 'Títulos',
  sticker: 'Stickers',
  effect: 'Efectos'
};
const HIDDEN_INVENTORY_SLOTS = new Set(['badge', 'signature']);

const INVENTORY_RARITY_CLASSES = {
  normal: 'bg-[#e5e7eb] text-black',
  rare: 'bg-[#eff6ff] text-black',
  epic: 'bg-[#e9d5ff] text-black',
  legendary: 'bg-[#fde68a] text-black',
  mythic: 'bg-gradient-to-r from-fuchsia-400 via-violet-400 to-cyan-400 text-black'
};

export default function ProfileView({ user, isCurrentUser, isAdmin, onBack, onLogout, onUpdateProfile, onAdminReports, onAdminUsers, onOpenShop, equippedCosmetics, isDarkMode, inventoryItems = [], ownedItemIds = [], equippedSlots = {}, onEquipInventoryItem, onUnequipInventorySlot, onEnablePushNotifications, pushPermission = 'default', pushActivationLoading = false, pushActivationError = '' }) {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const bannerStyle = equippedCosmetics?.banner?.visual?.gradient
    ? { backgroundImage: equippedCosmetics.banner.visual.gradient }
    : undefined;
  const avatarStyle = equippedCosmetics?.frame?.visual
    ? {
        borderColor: 'transparent',
        boxShadow: `inset 4px 4px 0 0 rgba(0,0,0,0.1), 0 0 16px ${equippedCosmetics.frame.visual.glowColor || 'transparent'}`
      }
    : undefined;
  const titleChip = equippedCosmetics?.title;
  const stickerChip = equippedCosmetics?.sticker;
  const effectLayer = equippedCosmetics?.effect;
  const profileTheme = equippedCosmetics?.profileTheme;
  const postCover = equippedCosmetics?.postCover;
  const boostCosmetic = equippedCosmetics?.boost;
  const bannerTextTone = equippedCosmetics?.banner?.visual?.textTone || null;
  const profileTextStyle = bannerTextTone === 'light'
    ? { textShadow: '0 1px 2px rgba(0, 0, 0, 0.75)' }
    : undefined;
  const profileInfoChipClass = bannerTextTone === 'light'
    ? 'bg-zinc-900/85 text-white'
    : bannerTextTone === 'dark'
      ? 'bg-white text-black'
      : 'bg-white text-black';

  const [editName, setEditName] = useState('');
  const [editFaculty, setEditFaculty] = useState('');
  const [editCycle, setEditCycle] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editDiscordHandle, setEditDiscordHandle] = useState('');
  const [editWhatsappLink, setEditWhatsappLink] = useState('');
  const [editShowContacts, setEditShowContacts] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [inventoryFilter, setInventoryFilter] = useState('all');
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const normalizeWhatsapp = (value) => {
    const raw = String(value || '').trim();
    if (!raw) return '';
    if (raw.startsWith('https://wa.me/')) return raw;
    if (raw.startsWith('http://wa.me/')) return raw.replace('http://', 'https://');
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    const digits = raw.replace(/\D/g, '');
    if (!digits) return raw;
    return `https://wa.me/${digits}`;
  };

  const normalizeDiscord = (value) => String(value || '').trim();

  useEffect(() => {
    if (!user) return;
    // Prevent background profile refresh from overwriting in-progress edits.
    if (isDirty) return;
    setEditName(user.name || '');
    setEditFaculty(user.faculty || '');
    setEditCycle(user.cycle || '');
    setEditAvatar(isAvatarImage(user.avatar) ? '' : (user.avatar || ''));
    setEditDiscordHandle(user.discordHandle || '');
    setEditWhatsappLink(user.whatsappLink || '');
    setEditShowContacts(Boolean(user.showContacts));
  }, [user, isDirty]);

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

  const normalizedDiscord = normalizeDiscord(editDiscordHandle);
  const normalizedWhatsapp = normalizeWhatsapp(editWhatsappLink);
  const discordValid =
    !normalizedDiscord ||
    normalizedDiscord.startsWith('@') ||
    normalizedDiscord.startsWith('http://') ||
    normalizedDiscord.startsWith('https://') ||
    normalizedDiscord.startsWith('discord.gg/') ||
    normalizedDiscord.startsWith('www.discord.gg/');
  const whatsappValid =
    !normalizedWhatsapp ||
    normalizedWhatsapp.startsWith('https://wa.me/') ||
    normalizedWhatsapp.startsWith('http://wa.me/') ||
    normalizedWhatsapp.startsWith('http://') ||
    normalizedWhatsapp.startsWith('https://');
  const canSaveContacts = discordValid && whatsappValid;
  const ownedInventoryItems = useMemo(() => {
    const ownedSet = new Set(ownedItemIds || []);
    const allOwned = (inventoryItems || []).filter((item) => ownedSet.has(item.id) && !HIDDEN_INVENTORY_SLOTS.has(item.slot));
    if (inventoryFilter === 'all') return allOwned;
    return allOwned.filter((item) => item.slot === inventoryFilter);
  }, [inventoryItems, ownedItemIds, inventoryFilter]);

  if (!user) return null;
  const profileCoins = Number.isFinite(user?.coins) ? user.coins : Math.max(0, Number(user?.points || 0) * 3);
  const profileGems = Number.isFinite(user?.gems) ? user.gems : 0;
  const canViewEconomy = isCurrentUser || isAdmin;
  const pushStatusText =
    pushPermission === 'granted'
      ? 'Activadas'
      : pushPermission === 'denied'
        ? 'Bloqueadas'
        : 'Pendientes';
  const hasProfileAside = isCurrentUser;

  const handleSave = async () => {
    if (!canSaveContacts) {
      setError('Revisa el formato de Discord o WhatsApp.');
      return;
    }
    const trimmedAvatar = String(editAvatar || '').trim();
    if (trimmedAvatar && (isAvatarImage(trimmedAvatar) || trimmedAvatar.includes('/') || trimmedAvatar.toLowerCase().includes('http'))) {
      setError('El avatar manual solo acepta emoji o texto corto. Los avatares de tienda se equipan desde Tienda.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onUpdateProfile({
        name: editName,
        faculty: editFaculty,
        cycle: editCycle,
        avatar: trimmedAvatar || undefined,
        discordHandle: normalizedDiscord,
        whatsappLink: normalizedWhatsapp,
        showContacts: editShowContacts
      });
      setIsDirty(false);
    } catch (err) {
      setError(err.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 md:px-6 md:py-6 xl:px-8 2xl:px-10">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4 mb-5">
        <div className="flex items-start gap-3">
          <button type="button" onClick={onBack} className={`p-2 rounded-xl border ${borderClass} ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className={`text-[24px] md:text-[27px] leading-[1.1] font-semibold tracking-tight ${textClass}`}>{isCurrentUser ? 'Mi perfil' : 'Perfil'}</h1>
            <p className={`${isDarkMode ? 'text-zinc-400' : 'text-slate-500'} text-base`}>Gestiona tu información, personaliza tu experiencia y revisa tu actividad.</p>
          </div>
        </div>
        <div className="hidden md:flex justify-end w-full xl:max-w-[320px]">
          {isCurrentUser ? (
            <button type="button" onClick={onLogout} className="hidden md:block px-4 py-3 rounded-2xl border border-[#7f1d1d] bg-[#b91c1c] text-white font-medium">
              Cerrar sesión
            </button>
          ) : <div />}
        </div>
      </div>

      <div className={`grid grid-cols-1 ${hasProfileAside ? 'xl:grid-cols-[1fr_320px]' : ''} gap-6`}>
        <section className="space-y-5">
        <div
          className={`${bannerTextTone === 'light' ? 'text-white' : textClass} border ${borderClass} rounded-2xl p-5 md:p-6 relative ${equippedCosmetics?.banner ? 'bg-transparent' : (isDarkMode ? 'bg-zinc-900' : 'bg-white')}`}
          style={bannerStyle}
        >
          <BannerDecorLayer
            key={`${isDarkMode ? 'dark' : 'light'}-${equippedCosmetics?.banner?.id || 'none'}`}
            banner={equippedCosmetics?.banner}
          />
          <ProfileThemeLayer theme={profileTheme} />
          <ProfileEffectLayer effect={effectLayer} />
          <div className="grid lg:grid-cols-[1fr_220px] gap-5 items-start relative z-10">
            <div className="flex items-start gap-4">
              <div className={`relative w-24 h-24 ${isDarkMode ? 'bg-zinc-800' : 'bg-white'} rounded-full flex items-center justify-center text-5xl ${equippedCosmetics?.frame ? 'border-0' : `border ${borderClass}`}`} style={avatarStyle}>
            {isAvatarImage(user.avatar) ? (
              <img
                src={user.avatar}
                alt={user?.name || 'Avatar'}
                className="w-full h-full rounded-full object-cover"
                loading="lazy"
                decoding="async"
              />
            ) : user.avatar}
            <AvatarFrameOverlay
              key={`${isDarkMode ? 'dark' : 'light'}-${equippedCosmetics?.frame?.id || 'none'}`}
              frame={equippedCosmetics?.frame}
              insetClass="-inset-1"
            />
            <span className={`absolute -top-2 -right-1 w-7 h-7 md:w-5 md:h-5 rounded-full border ${borderClass} bg-[#f4fbf7] flex items-center justify-center`}>
              <span className="block w-2.5 h-2.5 rounded-full bg-black md:hidden"></span>
              <span className="hidden md:block text-black text-[9px] font-semibold leading-none">S</span>
            </span>
            {(stickerChip?.visual?.emoji || stickerChip?.visual?.imageUrl) && (
              <span className={`absolute -bottom-2 -left-2 w-7 h-7 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} flex items-center justify-center text-sm shadow-sm`}>
                {stickerChip.visual.imageUrl ? (
                  <img
                    src={stickerChip.visual.imageUrl}
                    alt={stickerChip.name}
                    className="w-full h-full rounded-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  stickerChip.visual.emoji
                )}
              </span>
            )}
              </div>
              <div className="min-w-0">
                <h2 className={`text-[24px] md:text-[34px] leading-[1.08] font-semibold tracking-tight ${bannerTextTone === 'light' ? 'text-white' : textClass}`} style={profileTextStyle}>{user.name}</h2>
                <p className={`text-base mt-1 ${bannerTextTone === 'light' ? 'text-zinc-100 opacity-95' : (isDarkMode ? 'text-zinc-400' : 'text-slate-500')}`} style={profileTextStyle}>@{user.username}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {user.faculty && (
                    <span className={`${profileInfoChipClass} border ${borderClass} font-medium text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-1`} style={profileTextStyle}>
                      <BookOpen className="w-3 h-3" /> {user.faculty}
                    </span>
                  )}
                  {user.cycle && (
                    <span className={`${profileInfoChipClass} border ${borderClass} font-medium text-xs px-3 py-1.5 rounded-full inline-flex items-center gap-1`} style={profileTextStyle}>
                      <GraduationCap className="w-3 h-3" /> {user.cycle}
                    </span>
                  )}
                </div>
                {isCurrentUser && (
                  <p className={`mt-2 text-sm ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>{user.email}</p>
                )}
                {(isCurrentUser || user.showContacts) && (user.discordHandle || user.whatsappLink) && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {user.discordHandle && toDiscordUrl(user.discordHandle) && (
                      <a href={toDiscordUrl(user.discordHandle)} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 border ${borderClass} rounded-full px-3 py-1 font-medium text-xs ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}>
                        <MessagesSquare className="w-3.5 h-3.5" /> {user.discordHandle}
                      </a>
                    )}
                    {user.whatsappLink && toWhatsappUrl(user.whatsappLink) && (
                      <a href={toWhatsappUrl(user.whatsappLink)} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 border ${borderClass} rounded-full px-3 py-1 font-medium text-xs ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}>
                        <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className={`border ${borderClass} rounded-xl p-2.5 ${isDarkMode ? 'bg-zinc-800' : 'bg-slate-50'}`}>
              <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
                {canViewEconomy && (
                  <>
                    <div className="flex items-center justify-between border rounded-lg px-2.5 py-1.5 border-amber-200 bg-amber-50 text-amber-900">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium"><Coins className="w-3.5 h-3.5" /> Coins</span>
                      <span className="text-base md:text-xl font-semibold">{profileCoins}</span>
                    </div>
                    <div className="flex items-center justify-between border rounded-lg px-2.5 py-1.5 border-cyan-200 bg-cyan-50 text-cyan-900">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium"><Gem className="w-3.5 h-3.5" /> Gems</span>
                      <span className="text-base md:text-xl font-semibold">{profileGems}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
              {titleChip && (
                <span className={`inline-flex items-center gap-1 border ${borderClass} rounded-full px-3 py-1 text-[10px] font-medium ${titleChip.visual?.badgeClass || 'bg-[#fff8df] text-black'}`}>
                  <span className="text-xs">{titleChip.visual?.icon || '🏷️'}</span>
                  {titleChip.visual?.text || titleChip.name}
                </span>
              )}
              {boostCosmetic && (
                <span className={`inline-flex items-center gap-1 border ${borderClass} rounded-full px-3 py-1 text-[10px] font-medium bg-[#fff8df] text-black sherly-boost-pulse`}>
                  <span className="text-xs">🚀</span>
                  {boostCosmetic.visual?.text || boostCosmetic.name}
                </span>
              )}
          </div>
          {postCover && (
              <div className={`mt-3 relative h-14 max-w-sm rounded-xl border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-900' : 'bg-[#eff6ff]'}`}>
                <PostCoverLayer cover={postCover} />
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-medium">
                  Portada de tus posts
                </div>
              </div>
            )}
        </div>

        {isCurrentUser && (
          <div className={`border ${borderClass} rounded-2xl p-6 mb-10 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}>
            <h3 className={`text-lg font-semibold  mb-4 ${textClass}`}>Tienda y Cosméticos</h3>
            <button
              type="button"
              onClick={onOpenShop}
              className={`w-full border ${borderClass} px-4 py-3 rounded-2xl font-semibold  ${isDarkMode ? 'bg-[#ddd6fe] text-black' : 'bg-[#ddd6fe] text-black'} shadow-sm inline-flex items-center justify-center gap-2`}
            >
              <ShoppingBag className="w-4 h-4" /> Abrir Tienda
            </button>
          </div>
        )}

        {isCurrentUser && (
          <div className={`border ${borderClass} rounded-2xl p-6 mb-10 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}>
            <h3 className={`text-lg font-semibold  mb-4 ${textClass}`}>Mi Inventario</h3>
            <div className={`border ${borderClass} rounded-2xl p-3 mb-4 ${isDarkMode ? 'bg-zinc-900' : 'bg-[#fdfbf7]'} shadow-sm`}>
              <div className="flex items-center gap-2 flex-wrap">
                <div className={`inline-flex items-center gap-1.5 text-[10px] font-semibold  ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'}`}>
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Categoría
                </div>
                <div className="relative min-w-[180px]">
                  <select
                    value={inventoryFilter}
                    onChange={(e) => setInventoryFilter(e.target.value)}
                    className={`w-full border ${borderClass} rounded-xl pl-3 pr-8 py-2 text-xs font-semibold  appearance-none focus:outline-none ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                  >
                    {Object.entries(INVENTORY_SLOT_LABELS).map(([slot, label]) => (
                      <option key={slot} value={slot}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <span className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[10px] ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>▼</span>
                </div>
                {inventoryFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setInventoryFilter('all')}
                    className={`inline-flex items-center gap-1 border ${borderClass} rounded-xl px-2.5 py-2 text-[10px] font-semibold  ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                    title="Limpiar filtro"
                  >
                    <X className="w-3.5 h-3.5" />
                    Limpiar
                  </button>
                )}
              </div>
            </div>
            {ownedInventoryItems.length === 0 ? (
              <div className={`border border-dashed ${borderClass} rounded-2xl p-4 text-center text-xs font-semibold  ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                Aún no tienes ítems en este filtro.
              </div>
            ) : (
              <div className={`max-h-[28rem] overflow-y-auto pr-1 grid gap-3 ${inventoryFilter === 'sticker' ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5' : 'grid-cols-1 md:grid-cols-2'}`}>
                {ownedInventoryItems.map((item) => {
                  const isStickerCard = item.slot === 'sticker';
                  const equipped = equippedSlots?.[item.slot] === item.id;
                  const previewBannerStyle = item.slot === 'banner' && item.visual?.gradient
                    ? { backgroundImage: item.visual.gradient }
                    : undefined;
                  return (
                    <div key={item.id} className={`border ${borderClass} rounded-2xl ${isStickerCard ? 'p-2' : 'p-3'} ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`}>
                      <div className="flex items-center justify-between gap-2">
                        <p className={`font-semibold leading-tight ${isStickerCard ? 'text-[11px] truncate' : 'text-sm'}`}>{item.name}</p>
                        <div className="flex items-center gap-1.5">
                          {!isStickerCard && item.visual?.seasonTag && (
                            <span className={`text-[9px] font-semibold  px-2 py-0.5 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-fuchsia-300' : 'bg-[#f5d0fe] text-black'}`}>
                              {item.visual.seasonTag}
                            </span>
                          )}
                          <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border ${borderClass} ${INVENTORY_RARITY_CLASSES[item.rarity] || 'bg-[#e5e7eb] text-black'}`}>
                            {item.rarity || 'normal'}
                          </span>
                        </div>
                      </div>
                      {item.slot === 'avatar' && item.visual?.imageUrl && (
                        <div className={`mt-2 w-14 h-14 rounded-full border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-white'}`}>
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
                        <div className={`mt-2 w-14 h-14 rounded-full border ${borderClass} relative ${isDarkMode ? 'bg-zinc-800' : 'bg-white'}`}>
                          <span className="absolute inset-[6px] rounded-full border border-dashed border-slate-400 opacity-70" />
                          <AvatarFrameOverlay
                            key={`${isDarkMode ? 'dark' : 'light'}-inv-frame-${item.id}`}
                            frame={item}
                            insetClass="-inset-1"
                          />
                        </div>
                      )}
                      {item.slot === 'banner' && (
                        <div
                          className={`relative overflow-hidden mt-2 h-12 rounded-xl border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-white'}`}
                          style={previewBannerStyle}
                        >
                          <BannerDecorLayer
                            key={`${isDarkMode ? 'dark' : 'light'}-inv-banner-${item.id}`}
                            banner={item}
                          />
                        </div>
                      )}
                      {item.slot === 'title' && (
                        <div className="mt-2">
                          <span className={`inline-flex items-center gap-1 border ${borderClass} text-[10px] px-2 py-0.5 rounded-full font-semibold ${item.visual?.badgeClass || 'bg-[#fff8df] text-black'}`}>
                            <span>{item.visual?.icon || '🏷️'}</span>
                            {item.visual?.text || item.name}
                          </span>
                        </div>
                      )}
                      {item.slot === 'profileTheme' && (
                        <div className={`relative mt-2 h-10 rounded-lg border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-white'}`}>
                          <ProfileThemeLayer theme={item} />
                          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold ">
                            Tema perfil
                          </div>
                        </div>
                      )}
                      {item.slot === 'postCover' && (
                        <div className={`relative mt-2 h-10 rounded-lg border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-white'}`}>
                          <PostCoverLayer cover={item} />
                          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold ">
                            Portada post
                          </div>
                        </div>
                      )}
                      {item.slot === 'boost' && (
                        <div className="mt-2">
                          <span className={`inline-flex items-center gap-1 border ${borderClass} text-[10px] px-2 py-0.5 rounded-full font-semibold bg-[#fff8df] text-black sherly-boost-pulse`}>
                            <span>🚀</span>
                            {item.visual?.text || item.name}
                          </span>
                        </div>
                      )}
                      {item.slot === 'sticker' && (
                        <div className="mt-2 flex justify-center">
                          <span className={`inline-flex items-center justify-center border ${borderClass} w-20 h-20 rounded-2xl font-semibold ${item.visual?.badgeClass || 'bg-[#fecaca] text-black'}`}>
                            <span className="inline-flex items-center">
                              {item.visual?.imageUrl ? (
                                <img
                                  src={item.visual.imageUrl}
                                  alt={item.name}
                                  className="w-16 h-16 rounded-xl object-contain"
                                  loading="lazy"
                                  decoding="async"
                                />
                              ) : (
                                <span className="text-4xl leading-none">{item.visual?.emoji || '📌'}</span>
                              )}
                            </span>
                          </span>
                        </div>
                      )}
                      {item.slot === 'effect' && (
                        <div className={`relative mt-2 h-10 rounded-lg border ${borderClass} overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-white'}`}>
                          <ProfileEffectLayer effect={item} compact />
                          <div className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold ">
                            {item.visual?.text || item.name}
                          </div>
                        </div>
                      )}
                      {!isStickerCard && (
                        <>
                          <p className={`text-[10px] font-bold mt-1 ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>{item.description}</p>
                          <p className={`text-[10px] font-semibold  mt-1 ${isDarkMode ? 'text-zinc-500' : 'text-slate-500'}`}>
                            Slot: {INVENTORY_SLOT_LABELS[item.slot] || item.slot}
                          </p>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (equipped) {
                            onUnequipInventorySlot?.(item.slot);
                            return;
                          }
                          onEquipInventoryItem?.(item.id);
                        }}
                        className={`w-full border ${borderClass} rounded-xl py-2 font-semibold  text-xs ${equipped ? (isDarkMode ? 'bg-emerald-700 text-white' : 'bg-emerald-200 text-black') : (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#eff6ff] text-black')} shadow-sm ${isStickerCard ? 'mt-2' : 'mt-3'}`}
                      >
                        {equipped ? 'Desequipar' : 'Equipar'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {isCurrentUser && (
          <div className={`border ${borderClass} rounded-2xl p-6 mb-10 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-lg font-semibold ${textClass}`}>Editar Perfil</h3>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen((prev) => !prev)}
                className={`md:hidden inline-flex items-center justify-center w-8 h-8 rounded-lg border ${borderClass} ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'}`}
                aria-label={isEditProfileOpen ? 'Ocultar editar perfil' : 'Mostrar editar perfil'}
              >
                {isEditProfileOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            </div>
            <div className={`${isEditProfileOpen ? 'block' : 'hidden'} md:block`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className={`block text-xs font-semibold  mb-1 ${textClass}`}>Nombre</label>
                <input value={editName} onChange={(e) => { setEditName(e.target.value); setIsDirty(true); }} className={`w-full p-3 border ${borderClass} rounded-xl font-bold ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`} />
              </div>
              <div>
                <label className={`block text-xs font-semibold  mb-1 ${textClass}`}>Avatar (solo emoji)</label>
                <input value={editAvatar} onChange={(e) => { setEditAvatar(e.target.value); setIsDirty(true); }} className={`w-full p-3 border ${borderClass} rounded-xl font-bold ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`} />
                <p className={`mt-1 text-[10px] font-semibold  ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                  Los avatares de imagen se obtienen y equipan solo desde Tienda.
                </p>
              </div>
              <div>
                <label className={`block text-xs font-semibold  mb-1 ${textClass}`}>Facultad</label>
                <input value={editFaculty} onChange={(e) => { setEditFaculty(e.target.value); setIsDirty(true); }} className={`w-full p-3 border ${borderClass} rounded-xl font-bold ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`} />
              </div>
              <div>
                <label className={`block text-xs font-semibold  mb-1 ${textClass}`}>Ciclo</label>
                <input value={editCycle} onChange={(e) => { setEditCycle(e.target.value); setIsDirty(true); }} className={`w-full p-3 border ${borderClass} rounded-xl font-bold ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`} />
              </div>
              <div>
                <label className={`block text-xs font-semibold  mb-1 ${textClass}`}>Discord (opcional)</label>
                <input value={editDiscordHandle} onChange={(e) => { setEditDiscordHandle(e.target.value); setIsDirty(true); }} placeholder="@usuario o link de invitación" className={`w-full p-3 border ${borderClass} rounded-xl font-bold ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`} />
                {!discordValid && (
                  <p className="mt-1 text-[10px] font-semibold  text-red-600">Formato sugerido: @usuario o enlace de Discord.</p>
                )}
              </div>
              <div>
                <label className={`block text-xs font-semibold  mb-1 ${textClass}`}>WhatsApp link (opcional)</label>
                <input value={editWhatsappLink} onChange={(e) => { setEditWhatsappLink(e.target.value); setIsDirty(true); }} placeholder="https://wa.me/519XXXXXXXX o número" className={`w-full p-3 border ${borderClass} rounded-xl font-bold ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-[#fdfbf7] text-black'}`} />
                {!whatsappValid && (
                  <p className="mt-1 text-[10px] font-semibold  text-red-600">Usa número o URL válida (wa.me).</p>
                )}
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <input
                type="checkbox"
                id="showContacts"
                checked={editShowContacts}
                onChange={(e) => { setEditShowContacts(e.target.checked); setIsDirty(true); }}
                className={`w-5 h-5 rounded border ${borderClass} accent-[#a7f3d0]`}
              />
              <label htmlFor="showContacts" className={`text-sm font-semibold  ${textClass}`}>
                Mostrar contacto en perfil público
              </label>
            </div>
            {error && <p className="text-xs font-semibold  text-red-600 mt-3">{error}</p>}
            <button type="button" onClick={handleSave} disabled={saving || !canSaveContacts} className={`mt-4 flex items-center gap-2 border ${borderClass} px-4 py-2 rounded-xl font-semibold  ${(saving || !canSaveContacts) ? 'opacity-70 cursor-not-allowed' : ''} ${isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white'}`}>
              <Save className="w-4 h-4" /> Guardar
            </button>
            </div>
          </div>
        )}

        {isCurrentUser && isAdmin && (
          <div className={`border ${borderClass} rounded-2xl p-6 mb-10 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}>
            <h3 className={`text-lg font-semibold  mb-4 ${textClass}`}>Administración</h3>
            <button
              type="button"
              onClick={onAdminReports}
              className={`w-full border ${borderClass} px-4 py-3 rounded-2xl font-semibold  ${isDarkMode ? 'bg-[#fecaca] text-black' : 'bg-[#fecaca] text-black'} shadow-sm`}
            >
              Ver Reportes
            </button>
            <button
              type="button"
              onClick={onAdminUsers}
              className={`w-full mt-3 border ${borderClass} px-4 py-3 rounded-2xl font-semibold  ${isDarkMode ? 'bg-[#fff4e5] text-black' : 'bg-[#fff4e5] text-black'} shadow-sm`}
            >
              Gestionar Usuarios
            </button>
          </div>
        )}

        <h2 className={`text-xl font-semibold  mb-4 flex items-center gap-2 ${textClass}`}>
          <Star className="w-6 h-6 text-yellow-500" /> Estadísticas
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className={`bg-[#fff8df] text-black border ${borderClass} rounded-2xl p-6 shadow-sm flex items-center justify-between`}>
            <div>
              <p className="font-semibold  text-xs mb-1">Puntos / Ayudas</p>
              <p className="text-4xl font-semibold">{user.points || 0}</p>
            </div>
            <Star className="w-16 h-16 text-yellow-600 fill-yellow-500 opacity-50 rotate-12" />
          </div>

          <div className={`bg-[#f7eef3] text-black border ${borderClass} rounded-2xl p-6 shadow-sm flex items-center justify-between`}>
            <div>
              <p className="font-semibold  text-xs mb-1">Ranking Global</p>
              <p className="text-4xl font-semibold">#{user.rank || 'N/A'}</p>
            </div>
            <Trophy className="w-16 h-16 text-black fill-white opacity-50 -rotate-12" />
          </div>
        </div>

        {user.stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className={`bg-white text-black border ${borderClass} rounded-2xl p-4 shadow-sm`}>
              <p className="font-semibold  text-xs mb-1">Posts</p>
              <p className="text-2xl font-semibold">{user.stats.postsCount}</p>
            </div>
            <div className={`bg-white text-black border ${borderClass} rounded-2xl p-4 shadow-sm`}>
              <p className="font-semibold  text-xs mb-1">Comentarios</p>
              <p className="text-2xl font-semibold">{user.stats.commentsCount}</p>
            </div>
            <div className={`bg-white text-black border ${borderClass} rounded-2xl p-4 shadow-sm`}>
              <p className="font-semibold  text-xs mb-1">Resueltos</p>
              <p className="text-2xl font-semibold">{user.stats.solvedCount}</p>
            </div>
          </div>
        )}

        {user.posts && user.posts.length > 0 && (
          <div className="mb-10">
            <h3 className={`text-lg font-semibold  mb-3 ${textClass}`}>Últimos Posts</h3>
            <div className="space-y-3">
              {user.posts.map((p) => (
                <div key={p.id} className={`border ${borderClass} rounded-2xl p-4 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}>
                  <p className="font-semibold text-base">{p.title}</p>
                  <p className="text-xs font-bold opacity-70">{p.course} · {p.type} · {p.status}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {isCurrentUser && (
          <div className={`${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-white text-slate-600'} border border-dashed ${borderClass} rounded-2xl p-6 text-center`}>
            <Crown className={`w-10 h-10 mx-auto mb-3 ${isDarkMode ? 'opacity-50' : ''}`} />
            <h3 className={`text-lg font-semibold  mb-2 ${textClass}`}>¡Próximamente en V2!</h3>
            <p className="font-bold text-sm">
              Estamos preparando los Perfiles Públicos Avanzados y Rankings por Materia.
            </p>
          </div>
        )}
        </section>

        {hasProfileAside && (
        <aside className="space-y-4">
          {isCurrentUser && (
            <section className={`border ${borderClass} rounded-2xl p-4 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
              <h3 className={`text-xl font-semibold mb-2 ${textClass}`}>Notificaciones al celular</h3>
              <p className={`text-sm ${isDarkMode ? 'text-zinc-300' : 'text-slate-600'}`}>Estado: {pushStatusText}</p>
              <button
                type="button"
                onClick={onEnablePushNotifications}
                disabled={pushActivationLoading || pushPermission === 'granted'}
                className={`mt-3 w-full border ${borderClass} px-4 py-2 rounded-xl font-medium ${
                  pushPermission === 'granted' ? 'bg-[#bbf7d0] text-black' : (isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white')
                } ${(pushActivationLoading || pushPermission === 'granted') ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {pushPermission === 'granted' ? 'Activadas' : pushActivationLoading ? 'Activando...' : 'Gestionar notificaciones'}
              </button>
              {pushActivationError && (
                <p className="mt-2 text-xs text-red-600">{pushActivationError}</p>
              )}
            </section>
          )}
        </aside>
        )}
      </div>
    </div>
  );
}
// ✂️-------------------------------------------------------------------------

