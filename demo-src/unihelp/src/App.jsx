import { storage } from '../../shared/storage';
const demoStorage = storage('unihelp');
import React, { Suspense, lazy, useState, useEffect, useEffectEvent, useMemo, useRef, useCallback } from 'react';
import { Search, MessageSquare, Home, PlusSquare, User, Share2, Send, CheckCircle, Zap, Star, LogOut, ArrowLeft, Trophy, Ghost, Medal, Crown, GraduationCap, BookOpen, Lightbulb, Users, Lock, Moon, Sun, Image as ImageIcon, ImagePlus, MailOpen, Menu, X } from 'lucide-react';

import BottomNavMobile from './components/layout/BottomNavMobile';
import DesktopSidebar from './components/layout/DesktopSidebar';
import RightPanel from './components/RightPanel';
import FeedView from './views/FeedView';
import LandingAuthView from './views/LandingAuthView';
import { apiFetch } from './lib/api';
import { resolveAvatar } from './lib/avatar';

const CreatePostView = lazy(() => import('./views/CreatePostView'));
const AcademicView = lazy(() => import('./views/AcademicView'));
const CommunityView = lazy(() => import('./views/CommunityView'));
const CampusMarketView = lazy(() => import('./views/CampusMarketView'));
const LeaderboardMobileView = lazy(() => import('./views/LeaderboardMobileView'));
const PostDetailView = lazy(() => import('./views/PostDetailView'));
const ProfileView = lazy(() => import('./views/ProfileView'));
const NotificationsView = lazy(() => import('./views/NotificationsView'));
const AdminReportsView = lazy(() => import('./views/AdminReportsView'));
const AdminUsersView = lazy(() => import('./views/AdminUsersView'));
const ShopView = lazy(() => import('./views/ShopView'));

const ViewLoading = ({ isDarkMode, label = 'Cargando sección...' }) => {
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const skeletonClass = isDarkMode ? 'bg-zinc-800' : 'bg-slate-100';

  return (
    <div className="p-5 md:px-7 md:py-8 space-y-4">
      <div className={`border ${borderClass} ${bgClass} rounded-2xl p-5 shadow-sm animate-pulse`}>
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-3 flex-1">
            <div className={`h-4 w-40 rounded-full ${skeletonClass}`} />
            <div className={`h-3 w-64 max-w-full rounded-full ${skeletonClass}`} />
          </div>
          <div className={`h-10 w-10 rounded-2xl ${skeletonClass}`} />
        </div>
        <p className={`mt-5 text-sm font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>{label}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className={`border ${borderClass} ${bgClass} rounded-2xl p-4 shadow-sm animate-pulse`}>
            <div className={`h-20 rounded-xl ${skeletonClass}`} />
            <div className={`mt-4 h-4 w-3/4 rounded-full ${skeletonClass}`} />
            <div className={`mt-3 h-3 w-full rounded-full ${skeletonClass}`} />
            <div className={`mt-2 h-3 w-2/3 rounded-full ${skeletonClass}`} />
          </div>
        ))}
      </div>
    </div>
  );
};


const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
};

const registerPushNotifications = async () => { throw new Error('La demo muestra notificaciones locales. No envía avisos push.'); };

const ROUTABLE_URL_VIEWS = new Set(['notifications']);

const readInitialAppView = () => {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  const queryView = url.searchParams.get('view');
  if (ROUTABLE_URL_VIEWS.has(queryView)) return queryView;
  if (url.pathname === '/notifications') return 'notifications';
  return '';
};

const SHOP_ITEMS = [
  {
    id: 'frame_classic_sky',
    slot: 'frame',
    rarity: 'normal',
    name: 'Marco Sky',
    description: 'Marco limpio de color celeste.',
    priceCoins: 120,
    priceGems: 0,
    accentClass: 'from-sky-200 to-blue-200',
    visual: {
      frameVariant: 'solid_sky',
      borderColor: '#38bdf8',
      glowColor: 'rgba(56, 189, 248, 0.2)'
    }
  },
  {
    id: 'frame_classic_mint',
    slot: 'frame',
    rarity: 'normal',
    name: 'Marco Mint',
    description: 'Marco estático verde menta.',
    priceCoins: 120,
    priceGems: 0,
    accentClass: 'from-emerald-200 to-teal-200',
    visual: {
      frameVariant: 'solid_mint',
      borderColor: '#34d399',
      glowColor: 'rgba(52, 211, 153, 0.2)'
    }
  },
  {
    id: 'frame_classic_rose',
    slot: 'frame',
    rarity: 'normal',
    name: 'Marco Rose',
    description: 'Marco estático rosa suave.',
    priceCoins: 120,
    priceGems: 0,
    accentClass: 'from-rose-200 to-pink-200',
    visual: {
      frameVariant: 'solid_rose',
      borderColor: '#fb7185',
      glowColor: 'rgba(251, 113, 133, 0.2)'
    }
  },
  {
    id: 'frame_classic_slate',
    slot: 'frame',
    rarity: 'normal',
    name: 'Marco Slate',
    description: 'Marco estático gris moderno.',
    priceCoins: 120,
    priceGems: 0,
    accentClass: 'from-slate-200 to-zinc-300',
    visual: {
      frameVariant: 'solid_slate',
      borderColor: '#64748b',
      glowColor: 'rgba(100, 116, 139, 0.2)'
    }
  },
  {
    id: 'frame_gold',
    slot: 'frame',
    rarity: 'rare',
    name: 'Marco Dorado',
    description: 'Marco premium para tu avatar.',
    priceCoins: 320,
    priceGems: 2,
    accentClass: 'from-amber-200 to-yellow-300',
    visual: {
      frameVariant: 'gold',
      borderColor: '#f59e0b',
      glowColor: 'rgba(245, 158, 11, 0.45)'
    }
  },
  {
    id: 'frame_neon',
    slot: 'frame',
    rarity: 'epic',
    name: 'Marco Neón',
    description: 'Brillo moderno para destacar en la comunidad.',
    priceCoins: 620,
    priceGems: 6,
    accentClass: 'from-cyan-200 to-emerald-200',
    visual: {
      frameVariant: 'neon',
      borderColor: '#22d3ee',
      glowColor: 'rgba(34, 211, 238, 0.55)'
    }
  },
  {
    id: 'frame_pixel',
    slot: 'frame',
    rarity: 'epic',
    name: 'Marco Pixel',
    description: 'Estilo retro limpio para tu perfil.',
    priceCoins: 520,
    priceGems: 5,
    accentClass: 'from-violet-200 to-sky-200',
    visual: {
      frameVariant: 'pixel',
      borderColor: '#8b5cf6',
      glowColor: 'rgba(139, 92, 246, 0.45)'
    }
  },
  {
    id: 'frame_inferno',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Inferno',
    description: 'Aro ardiente con pulso de fuego.',
    priceCoins: 920,
    priceGems: 12,
    accentClass: 'from-orange-300 to-red-400',
    visual: {
      frameVariant: 'inferno',
      borderColor: '#f97316',
      glowColor: 'rgba(249, 115, 22, 0.62)'
    }
  },
  {
    id: 'frame_prism',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Prism',
    description: 'Aro iridiscente con brillo dinámico.',
    priceCoins: 980,
    priceGems: 12,
    accentClass: 'from-cyan-200 to-fuchsia-300',
    visual: {
      frameVariant: 'prism',
      borderColor: '#818cf8',
      glowColor: 'rgba(129, 140, 248, 0.55)'
    }
  },
  {
    id: 'frame_cyber',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Cyber',
    description: 'Estilo digital con patrón tecnológico.',
    priceCoins: 1040,
    priceGems: 13,
    accentClass: 'from-cyan-200 to-emerald-300',
    visual: {
      frameVariant: 'cyber',
      borderColor: '#22d3ee',
      glowColor: 'rgba(34, 211, 238, 0.55)'
    }
  },
  {
    id: 'frame_ember',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Ember',
    description: 'Fuego elegante para perfiles de alto rango.',
    priceCoins: 1080,
    priceGems: 13,
    accentClass: 'from-orange-200 to-red-300',
    visual: {
      frameVariant: 'ember',
      borderColor: '#f97316',
      glowColor: 'rgba(249, 115, 22, 0.5)'
    }
  },
  {
    id: 'frame_void',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Void',
    description: 'Energía oscura con núcleo púrpura animado.',
    priceCoins: 1120,
    priceGems: 14,
    accentClass: 'from-violet-300 to-slate-800',
    visual: {
      frameVariant: 'void',
      borderColor: '#7c3aed',
      glowColor: 'rgba(124, 58, 237, 0.6)'
    }
  },
  {
    id: 'frame_storm',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Storm',
    description: 'Descargas eléctricas girando sobre tu avatar.',
    priceCoins: 1150,
    priceGems: 14,
    accentClass: 'from-sky-300 to-indigo-400',
    visual: {
      frameVariant: 'storm',
      borderColor: '#38bdf8',
      glowColor: 'rgba(56, 189, 248, 0.62)'
    }
  },
  {
    id: 'frame_quantum',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Quantum',
    description: 'Doble aro orbital con pulso cósmico.',
    priceCoins: 1180,
    priceGems: 15,
    accentClass: 'from-cyan-200 to-fuchsia-300',
    visual: {
      frameVariant: 'quantum',
      borderColor: '#06b6d4',
      glowColor: 'rgba(6, 182, 212, 0.62)'
    }
  },
  {
    id: 'frame_royal',
    slot: 'frame',
    rarity: 'legendary',
    name: 'Marco Royal',
    description: 'Acabado dorado-amatista con aura de élite.',
    priceCoins: 1200,
    priceGems: 15,
    accentClass: 'from-amber-200 to-violet-300',
    visual: {
      frameVariant: 'royal',
      borderColor: '#d97706',
      glowColor: 'rgba(217, 119, 6, 0.58)'
    }
  },
  {
    id: 'frame_mythic_eclipse',
    slot: 'frame',
    rarity: 'mythic',
    name: 'Marco Mythic Eclipse',
    description: 'Edición mythic: eclipse dinámico de temporada.',
    priceCoins: 1480,
    priceGems: 18,
    accentClass: 'from-fuchsia-300 via-violet-300 to-slate-800',
    visual: {
      frameVariant: 'mythic_eclipse',
      borderColor: '#a855f7',
      glowColor: 'rgba(168, 85, 247, 0.72)',
      seasonTag: 'S1'
    }
  },
  {
    id: 'frame_mythic_reactor',
    slot: 'frame',
    rarity: 'mythic',
    name: 'Marco Mythic Reactor',
    description: 'Edición mythic: núcleo reactor con pulsos de energía.',
    priceCoins: 1520,
    priceGems: 19,
    accentClass: 'from-cyan-300 via-sky-300 to-indigo-400',
    visual: {
      frameVariant: 'mythic_reactor',
      borderColor: '#06b6d4',
      glowColor: 'rgba(6, 182, 212, 0.78)',
      seasonTag: 'S1'
    }
  },
  {
    id: 'frame_mythic_phoenix',
    slot: 'frame',
    rarity: 'mythic',
    name: 'Marco Mythic Phoenix',
    description: 'Edición mythic: halo solar con estela ardiente.',
    priceCoins: 1580,
    priceGems: 20,
    accentClass: 'from-amber-300 via-orange-300 to-rose-400',
    visual: {
      frameVariant: 'mythic_phoenix',
      borderColor: '#f97316',
      glowColor: 'rgba(249, 115, 22, 0.82)',
      seasonTag: 'S2'
    }
  },
  {
    id: 'frame_mythic_glacier',
    slot: 'frame',
    rarity: 'mythic',
    name: 'Marco Mythic Glacier',
    description: 'Edición mythic: aura helada con destellos azules.',
    priceCoins: 1600,
    priceGems: 20,
    accentClass: 'from-cyan-300 via-sky-300 to-indigo-300',
    visual: {
      frameVariant: 'mythic_glacier',
      borderColor: '#38bdf8',
      glowColor: 'rgba(56, 189, 248, 0.84)',
      seasonTag: 'S2'
    }
  },
  {
    id: 'banner_canvas',
    slot: 'banner',
    rarity: 'normal',
    name: 'Banner Canvas',
    description: 'Base limpia para destacar tu perfil.',
    priceCoins: 140,
    priceGems: 0,
    accentClass: 'from-slate-100 to-zinc-200',
    visual: {
      gradient: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      bannerVariant: 'canvas',
      textTone: 'dark'
    }
  },
  {
    id: 'banner_mint',
    slot: 'banner',
    rarity: 'normal',
    name: 'Banner Mint',
    description: 'Fondo estático fresco y claro.',
    priceCoins: 160,
    priceGems: 0,
    accentClass: 'from-emerald-100 to-cyan-100',
    visual: {
      gradient: 'linear-gradient(135deg, #d1fae5 0%, #cffafe 100%)',
      bannerVariant: 'mint',
      textTone: 'dark'
    }
  },
  {
    id: 'banner_peach',
    slot: 'banner',
    rarity: 'normal',
    name: 'Banner Peach',
    description: 'Tonos cálidos para un perfil amigable.',
    priceCoins: 160,
    priceGems: 0,
    accentClass: 'from-orange-100 to-rose-100',
    visual: {
      gradient: 'linear-gradient(135deg, #ffedd5 0%, #ffe4e6 100%)',
      bannerVariant: 'peach',
      textTone: 'dark'
    }
  },
  {
    id: 'banner_ocean',
    slot: 'banner',
    rarity: 'rare',
    name: 'Banner Ocean',
    description: 'Diseño azul con sensación de profundidad.',
    priceCoins: 280,
    priceGems: 2,
    accentClass: 'from-sky-200 to-cyan-300',
    visual: {
      gradient: 'linear-gradient(135deg, #bae6fd 0%, #67e8f9 50%, #93c5fd 100%)',
      bannerVariant: 'ocean',
      textTone: 'dark'
    }
  },
  {
    id: 'banner_aurora',
    slot: 'banner',
    rarity: 'rare',
    name: 'Banner Aurora',
    description: 'Fondo vibrante para tu perfil.',
    priceCoins: 300,
    priceGems: 2,
    accentClass: 'from-fuchsia-200 to-sky-200',
    visual: {
      gradient: 'linear-gradient(135deg, #c4b5fd 0%, #67e8f9 45%, #86efac 100%)',
      bannerVariant: 'aurora',
      textTone: 'dark'
    }
  },
  {
    id: 'banner_midnight',
    slot: 'banner',
    rarity: 'epic',
    name: 'Banner Midnight',
    description: 'Estilo oscuro elegante con contraste alto.',
    priceCoins: 520,
    priceGems: 5,
    accentClass: 'from-slate-700 to-indigo-700',
    visual: {
      gradient: 'linear-gradient(135deg, #1f2937 0%, #312e81 60%, #0f766e 100%)',
      bannerVariant: 'midnight',
      textTone: 'light'
    }
  },
  {
    id: 'banner_nova',
    slot: 'banner',
    rarity: 'legendary',
    name: 'Banner Nova',
    description: 'Diseño premium con energía cósmica animada.',
    priceCoins: 860,
    priceGems: 10,
    accentClass: 'from-violet-300 to-fuchsia-300',
    visual: {
      gradient: 'linear-gradient(135deg, #312e81 0%, #6d28d9 45%, #be185d 100%)',
      bannerVariant: 'nova',
      textTone: 'light'
    }
  },
  {
    id: 'banner_nova_sunset',
    slot: 'banner',
    rarity: 'legendary',
    name: 'Banner Nova Sunset',
    description: 'Energía cósmica en tonos cálidos.',
    priceCoins: 860,
    priceGems: 10,
    accentClass: 'from-orange-300 to-rose-300',
    visual: {
      gradient: 'linear-gradient(135deg, #7c2d12 0%, #ea580c 45%, #f43f5e 100%)',
      bannerVariant: 'nova_sunset',
      textTone: 'light'
    }
  },
  {
    id: 'banner_nova_emerald',
    slot: 'banner',
    rarity: 'legendary',
    name: 'Banner Nova Emerald',
    description: 'Energía cósmica en tonos verde neón.',
    priceCoins: 860,
    priceGems: 10,
    accentClass: 'from-emerald-300 to-cyan-300',
    visual: {
      gradient: 'linear-gradient(135deg, #064e3b 0%, #0f766e 45%, #06b6d4 100%)',
      bannerVariant: 'nova_emerald',
      textTone: 'light'
    }
  },
  {
    id: 'banner_nova_crimson',
    slot: 'banner',
    rarity: 'legendary',
    name: 'Banner Nova Crimson',
    description: 'Energía cósmica en tonos rojo intenso.',
    priceCoins: 860,
    priceGems: 10,
    accentClass: 'from-rose-400 to-red-500',
    visual: {
      gradient: 'linear-gradient(135deg, #7f1d1d 0%, #b91c1c 45%, #be123c 100%)',
      bannerVariant: 'nova_crimson',
      textTone: 'light'
    }
  },
  {
    id: 'banner_circuit',
    slot: 'banner',
    rarity: 'epic',
    name: 'Banner Circuit',
    description: 'Trazos de circuito para modo builder.',
    priceCoins: 580,
    priceGems: 6,
    accentClass: 'from-cyan-200 to-teal-300',
    visual: {
      gradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 45%, #134e4a 100%)',
      bannerVariant: 'circuit',
      textTone: 'light'
    }
  },
  {
    id: 'banner_mesh',
    slot: 'banner',
    rarity: 'epic',
    name: 'Banner Mesh',
    description: 'Textura fluida con luces cruzadas.',
    priceCoins: 560,
    priceGems: 6,
    accentClass: 'from-indigo-200 to-emerald-200',
    visual: {
      gradient: 'linear-gradient(135deg, #312e81 0%, #0f766e 50%, #1d4ed8 100%)',
      bannerVariant: 'mesh',
      textTone: 'light'
    }
  },
  {
    id: 'banner_holo',
    slot: 'banner',
    rarity: 'legendary',
    name: 'Banner Holo',
    description: 'Efecto holográfico premium.',
    priceCoins: 920,
    priceGems: 11,
    accentClass: 'from-violet-300 to-cyan-300',
    visual: {
      gradient: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 45%, #0f766e 100%)',
      bannerVariant: 'holo',
      textTone: 'light'
    }
  },
  {
    id: 'banner_sakura_wave',
    slot: 'banner',
    rarity: 'rare',
    name: 'Banner Sakura Wave',
    description: 'Tonos suaves con contraste limpio.',
    priceCoins: 320,
    priceGems: 3,
    accentClass: 'from-pink-200 to-rose-200',
    visual: {
      gradient: 'linear-gradient(135deg, #fce7f3 0%, #fecdd3 55%, #fde68a 100%)',
      bannerVariant: 'peach',
      textTone: 'dark'
    }
  },
  {
    id: 'banner_mythic_nebula',
    slot: 'banner',
    rarity: 'mythic',
    name: 'Banner Mythic Nebula',
    description: 'Edición mythic S1 con nebula animada y estrellas.',
    priceCoins: 1380,
    priceGems: 17,
    accentClass: 'from-violet-300 via-fuchsia-300 to-cyan-300',
    visual: {
      gradient: 'linear-gradient(135deg, #1e1b4b 0%, #581c87 48%, #0f766e 100%)',
      bannerVariant: 'mythic_nebula',
      textTone: 'light',
      seasonTag: 'S1'
    }
  },
  {
    id: 'banner_mythic_solar',
    slot: 'banner',
    rarity: 'mythic',
    name: 'Banner Mythic Solar Crown',
    description: 'Edición mythic S1 con corona solar energética.',
    priceCoins: 1420,
    priceGems: 18,
    accentClass: 'from-amber-300 via-orange-300 to-rose-300',
    visual: {
      gradient: 'linear-gradient(135deg, #78350f 0%, #ea580c 45%, #be123c 100%)',
      bannerVariant: 'mythic_solar',
      textTone: 'light',
      seasonTag: 'S1'
    }
  },
  {
    id: 'banner_mythic_matrix',
    slot: 'banner',
    rarity: 'mythic',
    name: 'Banner Mythic Matrix',
    description: 'Edición mythic S1 con lluvia de código y escaneo digital.',
    priceCoins: 1460,
    priceGems: 18,
    accentClass: 'from-emerald-300 via-teal-300 to-lime-300',
    visual: {
      gradient: 'linear-gradient(135deg, #022c22 0%, #064e3b 45%, #0f172a 100%)',
      bannerVariant: 'mythic_matrix',
      textTone: 'light',
      seasonTag: 'S1'
    }
  },
  {
    id: 'banner_mythic_monolith',
    slot: 'banner',
    rarity: 'mythic',
    name: 'Banner Mythic Monolith',
    description: 'Edición mythic S1 con prismas oscuros y brillo de élite.',
    priceCoins: 1500,
    priceGems: 19,
    accentClass: 'from-slate-400 via-zinc-300 to-violet-300',
    visual: {
      gradient: 'linear-gradient(135deg, #0f172a 0%, #334155 45%, #1e1b4b 100%)',
      bannerVariant: 'mythic_monolith',
      textTone: 'light',
      seasonTag: 'S1'
    }
  },
  {
    id: 'banner_hacker_console',
    slot: 'banner',
    rarity: 'legendary',
    name: 'Banner Hacker Console',
    description: 'Terminal cyber con escaneo y glow verde.',
    priceCoins: 980,
    priceGems: 12,
    accentClass: 'from-emerald-300 via-lime-300 to-zinc-700',
    visual: {
      gradient: 'linear-gradient(135deg, #020617 0%, #052e16 45%, #0f172a 100%)',
      bannerVariant: 'hacker_console',
      textTone: 'light'
    }
  },
  {
    id: 'profile_theme_chalkboard',
    slot: 'profileTheme',
    rarity: 'rare',
    name: 'Tema Chalkboard',
    description: 'Tarjeta de perfil con textura de pizarra premium.',
    priceCoins: 340,
    priceGems: 3,
    accentClass: 'from-slate-300 to-zinc-400',
    visual: {
      profileThemeVariant: 'chalkboard',
      textTone: 'light'
    }
  },
  {
    id: 'profile_theme_neon_grid',
    slot: 'profileTheme',
    rarity: 'epic',
    name: 'Tema Neon Grid',
    description: 'Tarjeta con cuadrícula animada estilo cyber.',
    priceCoins: 620,
    priceGems: 6,
    accentClass: 'from-cyan-300 to-violet-300',
    visual: {
      profileThemeVariant: 'neon_grid',
      textTone: 'light'
    }
  },
  {
    id: 'profile_theme_glass',
    slot: 'profileTheme',
    rarity: 'legendary',
    name: 'Tema Glass Card',
    description: 'Acabado translúcido con brillos suaves.',
    priceCoins: 900,
    priceGems: 10,
    accentClass: 'from-sky-200 to-indigo-200',
    visual: {
      profileThemeVariant: 'glass_card',
      textTone: 'light'
    }
  },
  {
    id: 'post_cover_study_glow',
    slot: 'postCover',
    rarity: 'rare',
    name: 'Portada Study Glow',
    description: 'Iluminación suave para destacar tu post.',
    priceCoins: 300,
    priceGems: 3,
    accentClass: 'from-amber-200 to-rose-200',
    visual: {
      postCoverVariant: 'study_glow'
    }
  },
  {
    id: 'post_cover_code_stripes',
    slot: 'postCover',
    rarity: 'epic',
    name: 'Portada Code Stripes',
    description: 'Líneas de código con escaneo dinámico.',
    priceCoins: 540,
    priceGems: 5,
    accentClass: 'from-emerald-200 to-lime-300',
    visual: {
      postCoverVariant: 'code_stripes'
    }
  },
  {
    id: 'post_cover_radar',
    slot: 'postCover',
    rarity: 'legendary',
    name: 'Portada Radar Grid',
    description: 'Estilo táctico para posts de alto impacto.',
    priceCoins: 860,
    priceGems: 9,
    accentClass: 'from-cyan-200 to-sky-300',
    visual: {
      postCoverVariant: 'radar_grid'
    }
  },
  {
    id: 'boost_visibility_basic',
    slot: 'boost',
    rarity: 'epic',
    name: 'Boost Visibilidad',
    description: 'Tus posts se priorizan en el feed general.',
    priceCoins: 660,
    priceGems: 7,
    accentClass: 'from-yellow-200 to-amber-300',
    visual: {
      boostVariant: 'basic',
      text: 'Boost Activo'
    }
  },
  {
    id: 'boost_visibility_pulse',
    slot: 'boost',
    rarity: 'mythic',
    name: 'Boost Visibilidad+',
    description: 'Prioridad máxima con distintivo premium.',
    priceCoins: 980,
    priceGems: 12,
    accentClass: 'from-yellow-300 via-orange-300 to-fuchsia-300',
    visual: {
      boostVariant: 'pulse',
      text: 'Boost+'
    }
  },
  {
    id: 'title_legend',
    slot: 'title',
    rarity: 'legendary',
    name: 'Título Leyenda',
    description: 'Etiqueta visible debajo de tu usuario.',
    priceCoins: 520,
    priceGems: 6,
    accentClass: 'from-yellow-200 to-amber-300',
    visual: { text: 'Leyenda UTP', badgeClass: 'bg-[#fde68a] text-black border-black', icon: '👑' }
  },
  {
    id: 'title_mentor',
    slot: 'title',
    rarity: 'rare',
    name: 'Título Mentor',
    description: 'Muestra que ayudas constantemente.',
    priceCoins: 280,
    priceGems: 2,
    accentClass: 'from-emerald-200 to-lime-200',
    visual: { text: 'Mentor Activo', badgeClass: 'bg-[#bbf7d0] text-black border-black', icon: '🧠' }
  },
  {
    id: 'title_versatilidad',
    slot: 'title',
    rarity: 'legendary',
    name: 'Título Versatilidad',
    description: 'Para quienes dominan varios frentes.',
    priceCoins: 780,
    priceGems: 8,
    accentClass: 'from-fuchsia-200 to-cyan-200',
    visual: { text: 'Dios de la Versatilidad', badgeClass: 'bg-[#e9d5ff] text-black border-black', icon: '🧩' }
  },
  {
    id: 'title_bug_hunter',
    slot: 'title',
    rarity: 'epic',
    name: 'Título Bug Hunter',
    description: 'Detecta fallos antes que exploten.',
    priceCoins: 430,
    priceGems: 4,
    accentClass: 'from-rose-200 to-orange-200',
    visual: { text: 'Bug Hunter', badgeClass: 'bg-[#fecaca] text-black border-black', icon: '🕵️' }
  },
  {
    id: 'title_terminal_lord',
    slot: 'title',
    rarity: 'epic',
    name: 'Título Terminal Lord',
    description: 'Rey de comandos y atajos.',
    priceCoins: 420,
    priceGems: 4,
    accentClass: 'from-emerald-200 to-zinc-300',
    visual: { text: 'Terminal Lord', badgeClass: 'bg-[#bbf7d0] text-black border-black', icon: '⌨️' }
  },
  {
    id: 'title_api_architect',
    slot: 'title',
    rarity: 'epic',
    name: 'Título API Architect',
    description: 'Diseña integraciones sin fricción.',
    priceCoins: 450,
    priceGems: 4,
    accentClass: 'from-cyan-200 to-indigo-200',
    visual: { text: 'API Architect', badgeClass: 'bg-[#bfdbfe] text-black border-black', icon: '🔌' }
  },
  {
    id: 'title_stack_master',
    slot: 'title',
    rarity: 'legendary',
    name: 'Título Stack Master',
    description: 'Frontend, backend y datos en armonía.',
    priceCoins: 760,
    priceGems: 8,
    accentClass: 'from-amber-200 to-violet-200',
    visual: { text: 'Stack Master', badgeClass: 'bg-[#fde68a] text-black border-black', icon: '🧠' }
  },
  {
    id: 'title_team_captain',
    slot: 'title',
    rarity: 'rare',
    name: 'Título Team Captain',
    description: 'Liderazgo y colaboración activa.',
    priceCoins: 320,
    priceGems: 3,
    accentClass: 'from-sky-200 to-emerald-200',
    visual: { text: 'Team Captain', badgeClass: 'bg-[#bae6fd] text-black border-black', icon: '🫡' }
  },
  {
    id: 'badge_detective',
    slot: 'badge',
    rarity: 'rare',
    name: 'Badge Detective',
    description: 'Insignia especial junto a tu nombre.',
    priceCoins: 240,
    priceGems: 2,
    accentClass: 'from-sky-200 to-indigo-200',
    visual: { text: 'Detective', badgeClass: 'bg-[#bfdbfe] text-black border-black', icon: '🔎' }
  },
  {
    id: 'badge_builder',
    slot: 'badge',
    rarity: 'epic',
    name: 'Badge Builder',
    description: 'Para los que construyen y comparten.',
    priceCoins: 320,
    priceGems: 3,
    accentClass: 'from-orange-200 to-pink-200',
    visual: { text: 'Builder', badgeClass: 'bg-[#fed7aa] text-black border-black', icon: '🛠️' }
  },
  {
    id: 'sticker_lapiz',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Lápiz',
    description: 'Mini sticker de perfil con humor local.',
    priceCoins: 220,
    priceGems: 2,
    accentClass: 'from-yellow-200 to-amber-200',
    visual: { emoji: '✏️', badgeClass: 'bg-[#fef08a] text-black' }
  },
  {
    id: 'sticker_demuestren',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Demuéstrenlo',
    description: 'Para perfiles que no perdonan humo.',
    priceCoins: 360,
    priceGems: 3,
    accentClass: 'from-orange-200 to-rose-200',
    visual: { emoji: '📣', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_utp_doctor',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Doctor UTP',
    description: 'Perrito doctor para diagnósticos académicos urgentes.',
    priceCoins: 280,
    priceGems: 2,
    accentClass: 'from-rose-100 to-red-200',
    visual: { imageUrl: './shop/stickers/sticker1.png', badgeClass: 'bg-[#fee2e2] text-black' }
  },
  {
    id: 'sticker_meme_taper',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Taper K',
    description: 'Humor politico universitario para chats intensos.',
    priceCoins: 70,
    priceGems: 0,
    accentClass: 'from-rose-100 to-red-200',
    visual: { imageUrl: './shop/stickers/sticker2.png', badgeClass: 'bg-[#fee2e2] text-black' }
  },
  {
    id: 'sticker_meme_vamos_pueblo',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Vamos Pueblo',
    description: 'Para levantar el animo antes de parciales.',
    priceCoins: 60,
    priceGems: 0,
    accentClass: 'from-red-100 to-amber-200',
    visual: { imageUrl: './shop/stickers/sticker3.png', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_meme_politico_terno',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Terno Serio',
    description: 'Cuando el debate se pone formal.',
    priceCoins: 65,
    priceGems: 0,
    accentClass: 'from-slate-100 to-zinc-200',
    visual: { imageUrl: './shop/stickers/sticker4.png', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_meme_loco',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Loco No',
    description: 'Reaccion corta para momentos inexplicables.',
    priceCoins: 80,
    priceGems: 0,
    accentClass: 'from-blue-100 to-sky-200',
    visual: { imageUrl: './shop/stickers/image.png', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_meme_shocked_blue',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Impactado',
    description: 'Cara de no puede ser.',
    priceCoins: 45,
    priceGems: 0,
    accentClass: 'from-blue-100 to-indigo-200',
    visual: { imageUrl: './shop/stickers/image copy.png', badgeClass: 'bg-[#dbeafe] text-black' }
  },
  {
    id: 'sticker_meme_gatito',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Gatito',
    description: 'Primer sticker gratis para probar comentarios.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-slate-100 to-zinc-200',
    visual: { imageUrl: './shop/stickers/image copy 2.png', badgeClass: 'bg-[#f1f5f9] text-black' }
  },
  {
    id: 'sticker_meme_perrito_susto',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Perrito Susto',
    description: 'Cuando el profe dice practica sorpresa.',
    priceCoins: 45,
    priceGems: 0,
    accentClass: 'from-orange-100 to-amber-200',
    visual: { imageUrl: './shop/stickers/image copy 3.png', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_meme_quien_io',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Quien Io',
    description: 'Para esquivar responsabilidades con estilo.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-emerald-100 to-teal-200',
    visual: { imageUrl: './shop/stickers/image copy 4.png', badgeClass: 'bg-[#ccfbf1] text-black' }
  },
  {
    id: 'sticker_meme_delegado_chambea',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Delegado Chambea',
    description: 'Para exigir avance sin drama.',
    priceCoins: 60,
    priceGems: 0,
    accentClass: 'from-slate-100 to-zinc-200',
    visual: { imageUrl: './shop/stickers/image copy 5.png', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_meme_renuncia',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Renuncia',
    description: 'Para cuando el curso ya gano mentalmente.',
    priceCoins: 50,
    priceGems: 0,
    accentClass: 'from-zinc-100 to-slate-200',
    visual: { imageUrl: './shop/stickers/image copy 6.png', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_meme_dificil_carrera',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Carrera Dificil',
    description: 'Disponible para crisis academicas.',
    priceCoins: 55,
    priceGems: 0,
    accentClass: 'from-cyan-100 to-blue-200',
    visual: { imageUrl: './shop/stickers/image copy 7.png', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_meme_profe_delegado',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Rumor Aula',
    description: 'Humor picante de salon.',
    priceCoins: 130,
    priceGems: 0,
    accentClass: 'from-pink-100 to-rose-200',
    visual: { imageUrl: './shop/stickers/image copy 8.png', badgeClass: 'bg-[#fbcfe8] text-black' }
  },
  {
    id: 'sticker_meme_conero_kagada',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker K-Gada',
    description: 'Humor pesado para confianza maxima.',
    priceCoins: 150,
    priceGems: 0,
    accentClass: 'from-orange-100 to-red-200',
    visual: { imageUrl: './shop/stickers/image copy 9.png', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_meme_momento_raro',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Momento Raro',
    description: 'Para situaciones sin contexto.',
    priceCoins: 55,
    priceGems: 0,
    accentClass: 'from-stone-100 to-neutral-200',
    visual: { imageUrl: './shop/stickers/image copy 10.png', badgeClass: 'bg-[#e7e5e4] text-black' }
  },
  {
    id: 'sticker_meme_apus_abandonado',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Apus',
    description: 'Cuando ni el destino ayuda.',
    priceCoins: 90,
    priceGems: 0,
    accentClass: 'from-purple-100 to-fuchsia-200',
    visual: { imageUrl: './shop/stickers/image copy 11.png', badgeClass: 'bg-[#e9d5ff] text-black' }
  },
  {
    id: 'sticker_meme_utp_cap',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker UTP Cap',
    description: 'Para representar la gorrita academica.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-red-100 to-rose-200',
    visual: { imageUrl: './shop/stickers/image copy 12.png', badgeClass: 'bg-[#fee2e2] text-black' }
  },
  {
    id: 'sticker_meme_kbrazo',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Alto Ahi',
    description: 'Humor pesado para usar con cuidado.',
    priceCoins: 140,
    priceGems: 0,
    accentClass: 'from-lime-100 to-green-200',
    visual: { imageUrl: './shop/stickers/image copy 13.png', badgeClass: 'bg-[#d9f99d] text-black' }
  },
  {
    id: 'sticker_meme_recontra_sao',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Recontra',
    description: 'Meme intenso para bromas internas.',
    priceCoins: 140,
    priceGems: 0,
    accentClass: 'from-fuchsia-100 to-pink-200',
    visual: { imageUrl: './shop/stickers/image copy 14.png', badgeClass: 'bg-[#f5d0fe] text-black' }
  },
  {
    id: 'sticker_meme_face_politico',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Dolor Politico',
    description: 'Cara de final de ciclo.',
    priceCoins: 65,
    priceGems: 0,
    accentClass: 'from-rose-100 to-orange-200',
    visual: { imageUrl: './shop/stickers/image copy 15.png', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_meme_bailando',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Bailando',
    description: 'Cuando entregaste antes del deadline.',
    priceCoins: 50,
    priceGems: 0,
    accentClass: 'from-yellow-100 to-amber-200',
    visual: { imageUrl: './shop/stickers/image copy 16.png', badgeClass: 'bg-[#fef08a] text-black' }
  },
  {
    id: 'sticker_meme_mamita',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Por Favor',
    description: 'Para suplicar ayuda en el foro.',
    priceCoins: 55,
    priceGems: 0,
    accentClass: 'from-red-100 to-zinc-200',
    visual: { imageUrl: './shop/stickers/image copy 17.png', badgeClass: 'bg-[#fee2e2] text-black' }
  },
  {
    id: 'sticker_meme_no_ingeniero',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker No Ingeniero',
    description: 'Para dudas existenciales de carrera.',
    priceCoins: 80,
    priceGems: 0,
    accentClass: 'from-sky-100 to-blue-200',
    visual: { imageUrl: './shop/stickers/image copy 18.png', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_meme_otro_utp',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Otro UTP',
    description: 'Meme gratis para iniciar la coleccion.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-red-100 to-slate-200',
    visual: { imageUrl: './shop/stickers/image copy 19.png', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_meme_peruano_chamba',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker A Trabajar',
    description: 'Motivacion con presion social.',
    priceCoins: 60,
    priceGems: 0,
    accentClass: 'from-yellow-100 to-orange-200',
    visual: { imageUrl: './shop/stickers/image copy 20.png', badgeClass: 'bg-[#fef08a] text-black' }
  },
  {
    id: 'sticker_meme_cash_dog',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Cash Dog',
    description: 'Cuando toca cobrar por el proyecto.',
    priceCoins: 75,
    priceGems: 0,
    accentClass: 'from-green-100 to-emerald-200',
    visual: { imageUrl: './shop/stickers/image copy 21.png', badgeClass: 'bg-[#bbf7d0] text-black' }
  },
  {
    id: 'sticker_meme_perrito_feliz',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Perrito Feliz',
    description: 'Gratis para comentarios buena onda.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-amber-100 to-yellow-200',
    visual: { imageUrl: './shop/stickers/image copy 22.png', badgeClass: 'bg-[#fef3c7] text-black' }
  },
  {
    id: 'sticker_meme_perro_bar',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Perro Bar',
    description: 'Para cerrar la semana academica.',
    priceCoins: 55,
    priceGems: 0,
    accentClass: 'from-amber-100 to-orange-200',
    visual: { imageUrl: './shop/stickers/image copy 23.png', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_meme_largate_grupo',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Largate Grupo',
    description: 'Para grupos que no avanzan.',
    priceCoins: 85,
    priceGems: 0,
    accentClass: 'from-red-100 to-rose-200',
    visual: { imageUrl: './shop/stickers/image copy 24.png', badgeClass: 'bg-[#fecaca] text-black' }
  },
  {
    id: 'sticker_meme_mono_ok',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Mono OK',
    description: 'Aprobado con sospecha.',
    priceCoins: 45,
    priceGems: 0,
    accentClass: 'from-stone-100 to-zinc-200',
    visual: { imageUrl: './shop/stickers/image copy 25.png', badgeClass: 'bg-[#e7e5e4] text-black' }
  },
  {
    id: 'sticker_meme_hamster',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Hamster',
    description: 'Cuando el cerebro corre pero no compila.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-pink-100 to-rose-200',
    visual: { imageUrl: './shop/stickers/image copy 26.png', badgeClass: 'bg-[#fbcfe8] text-black' }
  },
  {
    id: 'sticker_meme_tiempo_muerto',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Tiempo Muerto',
    description: 'Pausa tecnica del equipo.',
    priceCoins: 55,
    priceGems: 0,
    accentClass: 'from-slate-100 to-zinc-200',
    visual: { imageUrl: './shop/stickers/image copy 27.png', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_meme_tecleando',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Tecleando',
    description: 'Cuando toca documentar a las 3am.',
    priceCoins: 45,
    priceGems: 0,
    accentClass: 'from-orange-100 to-amber-200',
    visual: { imageUrl: './shop/stickers/image copy 28.png', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_meme_barbie_confundida',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Confundida',
    description: 'Para cuando el enunciado no ayuda.',
    priceCoins: 50,
    priceGems: 0,
    accentClass: 'from-pink-100 to-fuchsia-200',
    visual: { imageUrl: './shop/stickers/image copy 29.png', badgeClass: 'bg-[#fbcfe8] text-black' }
  },
  {
    id: 'sticker_meme_dino_sus',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Dino Sus',
    description: 'Mirada sospechosa academica.',
    priceCoins: 50,
    priceGems: 0,
    accentClass: 'from-yellow-100 to-lime-200',
    visual: { imageUrl: './shop/stickers/image copy 30.png', badgeClass: 'bg-[#fef08a] text-black' }
  },
  {
    id: 'sticker_meme_perro_carro',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Perro Carro',
    description: 'Para mirar el problema desde lejos.',
    priceCoins: 45,
    priceGems: 0,
    accentClass: 'from-orange-100 to-rose-200',
    visual: { imageUrl: './shop/stickers/image copy 31.png', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_meme_polar_question',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Pregunta',
    description: 'Cuando nadie entiende la indicacion.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-blue-100 to-cyan-200',
    visual: { imageUrl: './shop/stickers/image copy 32.png', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_meme_perrito_rosa',
    slot: 'sticker',
    rarity: 'normal',
    name: 'Sticker Perrito Rosa',
    description: 'Meme suave para comentar sin gastar.',
    priceCoins: 0,
    priceGems: 0,
    accentClass: 'from-pink-100 to-rose-200',
    visual: { imageUrl: './shop/stickers/image copy 33.png', badgeClass: 'bg-[#fbcfe8] text-black' }
  },
  {
    id: 'sticker_meme_sueno_huevada',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Sueno',
    description: 'Humor pesado de cansancio universitario.',
    priceCoins: 120,
    priceGems: 0,
    accentClass: 'from-sky-100 to-blue-200',
    visual: { imageUrl: './shop/stickers/image copy 34.png', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_meme_otro_ciclo',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Otro Ciclo',
    description: 'Para prometer que ahora si el otro ciclo sera.',
    priceCoins: 65,
    priceGems: 0,
    accentClass: 'from-slate-100 to-cyan-200',
    visual: { imageUrl: './shop/stickers/image copy 35.png', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_github_cat',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Octocat',
    description: 'El gato oficial de GitHub para tu perfil.',
    priceCoins: 420,
    priceGems: 4,
    accentClass: 'from-zinc-200 to-slate-300',
    visual: { imageUrl: './shop/stickers/octocat.png', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_vscode',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker VS Code',
    description: 'Editor mode ON en tu perfil.',
    priceCoins: 390,
    priceGems: 4,
    accentClass: 'from-blue-200 to-cyan-200',
    visual: { imageUrl: './shop/stickers/vscode.svg', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_bugfix',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Bugfix',
    description: 'Para quienes viven corrigiendo bugs.',
    priceCoins: 240,
    priceGems: 2,
    accentClass: 'from-emerald-200 to-lime-200',
    visual: { emoji: '🐛', badgeClass: 'bg-[#bbf7d0] text-black' }
  },
  {
    id: 'sticker_terminal',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Terminal',
    description: 'Puro teclado, cero miedo.',
    priceCoins: 240,
    priceGems: 2,
    accentClass: 'from-zinc-200 to-slate-200',
    visual: { emoji: '💻', badgeClass: 'bg-[#e5e7eb] text-black' }
  },
  {
    id: 'sticker_leyes',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Leyes',
    description: 'Para estudiantes de derecho y justicia.',
    priceCoins: 240,
    priceGems: 2,
    accentClass: 'from-amber-200 to-orange-200',
    visual: { emoji: '⚖️', badgeClass: 'bg-[#fde68a] text-black' }
  },
  {
    id: 'sticker_linux',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Linux',
    description: 'Pingüino clásico para quienes aman terminal.',
    priceCoins: 260,
    priceGems: 2,
    accentClass: 'from-slate-200 to-zinc-300',
    visual: { emoji: '🐧', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_go',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Go',
    description: 'Velocidad y simplicidad para builders.',
    priceCoins: 430,
    priceGems: 4,
    accentClass: 'from-cyan-200 to-sky-300',
    visual: { imageUrl: './shop/stickers/go.svg', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_rust',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Rust',
    description: 'Seguridad y performance en una sola insignia.',
    priceCoins: 430,
    priceGems: 4,
    accentClass: 'from-orange-200 to-amber-300',
    visual: { imageUrl: './shop/stickers/rust.svg', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_medicina',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Medicina',
    description: 'Para mentes clínicas y guardias largas.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-rose-200 to-red-200',
    visual: { emoji: '🩺', badgeClass: 'bg-[#fecaca] text-black' }
  },
  {
    id: 'sticker_arquitectura',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Arquitectura',
    description: 'Planos, idea y estructura.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-stone-200 to-amber-200',
    visual: { emoji: '🏛️', badgeClass: 'bg-[#e7e5e4] text-black' }
  },
  {
    id: 'sticker_marketing',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Marketing',
    description: 'Estrategia, marca y campaña.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-fuchsia-200 to-pink-200',
    visual: { emoji: '📣', badgeClass: 'bg-[#fbcfe8] text-black' }
  },
  {
    id: 'sticker_contabilidad',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Contabilidad',
    description: 'Cuadre perfecto y cierre limpio.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-lime-200 to-emerald-200',
    visual: { emoji: '🧾', badgeClass: 'bg-[#d9f99d] text-black' }
  },
  {
    id: 'sticker_admin',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Administración',
    description: 'Gestión, liderazgo y ejecución.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-indigo-200 to-violet-200',
    visual: { emoji: '📊', badgeClass: 'bg-[#c7d2fe] text-black' }
  },
  {
    id: 'sticker_psicologia',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Psicología',
    description: 'Escucha activa y análisis profundo.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-purple-200 to-fuchsia-200',
    visual: { emoji: '🧠', badgeClass: 'bg-[#e9d5ff] text-black' }
  },
  {
    id: 'sticker_industrial',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Industrial',
    description: 'Optimización en modo continuo.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-amber-200 to-yellow-200',
    visual: { emoji: '⚙️', badgeClass: 'bg-[#fde68a] text-black' }
  },
  {
    id: 'sticker_civil',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Civil',
    description: 'Cálculo, obra y resistencia.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-orange-200 to-amber-300',
    visual: { emoji: '🏗️', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_economia',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Economía',
    description: 'Mercados, datos y decisiones.',
    priceCoins: 250,
    priceGems: 2,
    accentClass: 'from-emerald-200 to-teal-200',
    visual: { emoji: '💹', badgeClass: 'bg-[#bbf7d0] text-black' }
  },
  {
    id: 'sticker_php_elephant',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker PHP Elephant',
    description: 'El elefante clásico para backend lovers.',
    priceCoins: 420,
    priceGems: 4,
    accentClass: 'from-indigo-200 to-violet-300',
    visual: { emoji: '🐘', badgeClass: 'bg-[#c7d2fe] text-black' }
  },
  {
    id: 'sticker_gitlab_tanuki',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker GitLab Tanuki',
    description: 'Tanuki del pipeline siempre verde.',
    priceCoins: 430,
    priceGems: 4,
    accentClass: 'from-orange-200 to-amber-300',
    visual: { emoji: '🦊', badgeClass: 'bg-[#fed7aa] text-black' }
  },
  {
    id: 'sticker_clawbot',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Clawbot',
    description: 'Bot dev para perfiles en modo build.',
    priceCoins: 440,
    priceGems: 4,
    accentClass: 'from-slate-200 to-cyan-200',
    visual: { emoji: '🤖', badgeClass: 'bg-[#e2e8f0] text-black' }
  },
  {
    id: 'sticker_docker',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Docker',
    description: 'Contenedores listos para deploy.',
    priceCoins: 280,
    priceGems: 3,
    accentClass: 'from-sky-200 to-blue-300',
    visual: { emoji: '🐳', badgeClass: 'bg-[#bfdbfe] text-black' }
  },
  {
    id: 'sticker_kubernetes',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Kubernetes',
    description: 'Orquestación para perfiles pro.',
    priceCoins: 410,
    priceGems: 4,
    accentClass: 'from-blue-200 to-indigo-300',
    visual: { emoji: '☸️', badgeClass: 'bg-[#c7d2fe] text-black' }
  },
  {
    id: 'sticker_python',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Python',
    description: 'Código limpio y rápido para prototipos.',
    priceCoins: 300,
    priceGems: 3,
    accentClass: 'from-emerald-200 to-amber-200',
    visual: { emoji: '🐍', badgeClass: 'bg-[#bbf7d0] text-black' }
  },
  {
    id: 'sticker_java',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Java',
    description: 'Café, clases y backend robusto.',
    priceCoins: 300,
    priceGems: 3,
    accentClass: 'from-orange-200 to-red-200',
    visual: { emoji: '☕', badgeClass: 'bg-[#fdba74] text-black' }
  },
  {
    id: 'sticker_linux_tux',
    slot: 'sticker',
    rarity: 'epic',
    name: 'Sticker Linux Tux',
    description: 'Pingüino full kernel mode.',
    priceCoins: 430,
    priceGems: 4,
    accentClass: 'from-zinc-200 to-slate-300',
    visual: { emoji: '🐧', badgeClass: 'bg-[#e5e7eb] text-black' }
  },
  {
    id: 'sticker_sql_wizard',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker SQL Wizard',
    description: 'Select, joins y magia relacional.',
    priceCoins: 290,
    priceGems: 3,
    accentClass: 'from-teal-200 to-cyan-200',
    visual: { emoji: '🗃️', badgeClass: 'bg-[#99f6e4] text-black' }
  },
  {
    id: 'sticker_legal_eagle',
    slot: 'sticker',
    rarity: 'rare',
    name: 'Sticker Legal Eagle',
    description: 'Modo jurisprudencia activado.',
    priceCoins: 280,
    priceGems: 3,
    accentClass: 'from-amber-200 to-yellow-200',
    visual: { emoji: '🦅', badgeClass: 'bg-[#fde68a] text-black' }
  },
  {
    id: 'effect_aura_study',
    slot: 'effect',
    rarity: 'rare',
    name: 'Efecto Aura Study',
    description: 'Pulso suave que destaca tu card de perfil.',
    priceCoins: 260,
    priceGems: 2,
    accentClass: 'from-emerald-200 to-cyan-200',
    visual: { effectVariant: 'pulse', text: 'Aura Study' }
  },
  {
    id: 'effect_glitch_lab',
    slot: 'effect',
    rarity: 'epic',
    name: 'Efecto Glitch Lab',
    description: 'Toque digital animado para tu identidad.',
    priceCoins: 440,
    priceGems: 4,
    accentClass: 'from-violet-200 to-sky-200',
    visual: { effectVariant: 'glitch', text: 'Glitch Lab' }
  },
  {
    id: 'effect_snow_fall',
    slot: 'effect',
    rarity: 'rare',
    name: 'Efecto Snow Fall',
    description: 'Copos ligeros cayendo sobre tu card.',
    priceCoins: 320,
    priceGems: 3,
    accentClass: 'from-sky-200 to-cyan-200',
    visual: { effectVariant: 'snow', text: 'Snow Fall' }
  },
  {
    id: 'effect_leaf_drift',
    slot: 'effect',
    rarity: 'rare',
    name: 'Efecto Leaf Drift',
    description: 'Hojas suaves para un estilo natural.',
    priceCoins: 320,
    priceGems: 3,
    accentClass: 'from-amber-200 to-lime-200',
    visual: { effectVariant: 'leaves', text: 'Leaf Drift' }
  },
  {
    id: 'effect_rain_neon',
    slot: 'effect',
    rarity: 'epic',
    name: 'Efecto Rain Neon',
    description: 'Lluvia neón diagonal con glow cyber.',
    priceCoins: 460,
    priceGems: 4,
    accentClass: 'from-cyan-200 to-fuchsia-200',
    visual: { effectVariant: 'rain_neon', text: 'Rain Neon' }
  },
  {
    id: 'effect_meteor_shower',
    slot: 'effect',
    rarity: 'epic',
    name: 'Efecto Meteor Shower',
    description: 'Meteoroides rápidos cruzando tu card.',
    priceCoins: 480,
    priceGems: 5,
    accentClass: 'from-indigo-200 to-amber-200',
    visual: { effectVariant: 'meteor', text: 'Meteor Shower' }
  },
  {
    id: 'effect_aurora_soft',
    slot: 'effect',
    rarity: 'rare',
    name: 'Efecto Aurora Soft',
    description: 'Velos suaves de aurora elegante.',
    priceCoins: 340,
    priceGems: 3,
    accentClass: 'from-emerald-200 to-violet-200',
    visual: { effectVariant: 'aurora_soft', text: 'Aurora Soft' }
  },
  {
    id: 'effect_lightning_arc',
    slot: 'effect',
    rarity: 'epic',
    name: 'Efecto Lightning Arc',
    description: 'Arcos eléctricos breves en modo pro.',
    priceCoins: 500,
    priceGems: 5,
    accentClass: 'from-sky-200 to-indigo-300',
    visual: { effectVariant: 'lightning', text: 'Lightning Arc' }
  },
  {
    id: 'signature_nadie_me_hace_copy',
    slot: 'signature',
    rarity: 'rare',
    name: 'Firma Copy',
    description: 'Firma de perfil con actitud.',
    priceCoins: 260,
    priceGems: 2,
    accentClass: 'from-amber-200 to-yellow-200',
    visual: { text: 'Nadie me hace copy.', chipClass: 'bg-[#fef08a] text-black border-black' }
  },
  {
    id: 'signature_demuestrenlo',
    slot: 'signature',
    rarity: 'epic',
    name: 'Firma Demuéstrenlo',
    description: 'Versión perfil de la frase meme.',
    priceCoins: 420,
    priceGems: 4,
    accentClass: 'from-rose-200 to-orange-200',
    visual: { text: 'Demuéstrenlo pues.', chipClass: 'bg-[#fecaca] text-black border-black' }
  },
  {
    id: 'avatar_campus_1',
    slot: 'avatar',
    rarity: 'epic',
    name: 'Avatar Campus 1',
    description: 'Foto de perfil exclusiva de la tienda.',
    priceCoins: 900,
    priceGems: 6,
    accentClass: 'from-emerald-200 to-cyan-200',
    visual: { imageUrl: './shop/avatars/avatar1.jpeg' }
  },
  {
    id: 'avatar_campus_2',
    slot: 'avatar',
    rarity: 'epic',
    name: 'Avatar Campus 2',
    description: 'Foto de perfil exclusiva de la tienda.',
    priceCoins: 980,
    priceGems: 6,
    accentClass: 'from-pink-200 to-violet-200',
    visual: { imageUrl: './shop/avatars/avatar2.jpeg' }
  },
  {
    id: 'avatar_campus_3',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 3',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1400,
    priceGems: 10,
    accentClass: 'from-amber-200 to-orange-300',
    visual: { imageUrl: './shop/avatars/avatar3.jpeg' }
  },
  {
    id: 'avatar_campus_4',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 4',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1450,
    priceGems: 10,
    accentClass: 'from-sky-200 to-blue-300',
    visual: { imageUrl: './shop/avatars/avatar4.jpeg' }
  },
  {
    id: 'avatar_campus_5',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 5',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1500,
    priceGems: 11,
    accentClass: 'from-fuchsia-200 to-rose-200',
    visual: { imageUrl: './shop/avatars/avatar5.jpeg' }
  },
  {
    id: 'avatar_campus_6',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 6',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1600,
    priceGems: 12,
    accentClass: 'from-lime-200 to-emerald-200',
    visual: { imageUrl: './shop/avatars/avatar6.jpeg' }
  },
  {
    id: 'avatar_campus_7',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 7',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1650,
    priceGems: 12,
    accentClass: 'from-rose-200 to-fuchsia-200',
    visual: { imageUrl: './shop/avatars/avatar7.jpg' }
  },
  {
    id: 'avatar_campus_8',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 8',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1700,
    priceGems: 13,
    accentClass: 'from-teal-200 to-cyan-300',
    visual: { imageUrl: './shop/avatars/avatar8.jpg' }
  },
  {
    id: 'avatar_campus_10',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 10',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1750,
    priceGems: 13,
    accentClass: 'from-amber-200 to-lime-200',
    visual: { imageUrl: './shop/avatars/avatar10.jpg' }
  },
  {
    id: 'avatar_campus_11',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 11',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1800,
    priceGems: 14,
    accentClass: 'from-sky-200 to-indigo-200',
    visual: { imageUrl: './shop/avatars/avatar11.jpg' }
  },
  {
    id: 'avatar_campus_12',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 12',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1850,
    priceGems: 14,
    accentClass: 'from-emerald-200 to-teal-300',
    visual: { imageUrl: './shop/avatars/avatar12.jpg' }
  },
  {
    id: 'avatar_campus_13',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 13',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1900,
    priceGems: 15,
    accentClass: 'from-pink-200 to-rose-300',
    visual: { imageUrl: './shop/avatars/avatar13.jpg' }
  },
  {
    id: 'avatar_campus_14',
    slot: 'avatar',
    rarity: 'legendary',
    name: 'Avatar Campus 14',
    description: 'Foto de perfil premium de edición limitada.',
    priceCoins: 1950,
    priceGems: 15,
    accentClass: 'from-violet-200 to-fuchsia-300',
    visual: { imageUrl: './shop/avatars/avatar14.jpg' }
  }
];

const DEFAULT_SHOP_SLOTS = {
  frame: '',
  banner: '',
  title: '',
  badge: '',
  avatar: '',
  sticker: '',
  effect: '',
  signature: '',
  profileTheme: '',
  postCover: '',
  boost: ''
};
const LEGACY_SHOP_MIGRATED_KEY_PREFIX = 'shop_legacy_migrated_';
const ADMIN_BONUS_GRANTED_KEY_PREFIX = 'shop_admin_bonus_granted_';


// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/App.jsx
// ---------------------------------------------------------------------------
export default function App() {
  const readCachedUser = () => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = demoStorage.getItem('sherly_user_cache');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  };
  const [requestedInitialView] = useState(() => readInitialAppView());
  const [token, setToken] = useState(() => demoStorage.getItem('token') || 'demo-token');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    const stored = demoStorage.getItem('sherly_theme');
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches || false;
  });
  const [currentUser, setCurrentUser] = useState(() => (demoStorage.getItem('token') ? readCachedUser() : null));
  const [currentView, setCurrentView] = useState(() => {
    if (!demoStorage.getItem('token') || 'demo-token') return 'login';
    if (requestedInitialView && readCachedUser()) return requestedInitialView;
    return readCachedUser() ? 'feed' : 'boot';
  });
  const [selectedCommentId, setSelectedCommentId] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [viewedUser, setViewedUser] = useState(null);
  const [activeFilter, setActiveFilter] = useState('Todos');
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [topUsers, setTopUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reports, setReports] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [votingCommentIds, setVotingCommentIds] = useState(() => new Set());
  const [solutionAction, setSolutionAction] = useState({ postId: null, commentId: null });
  const [uiToast, setUiToast] = useState({ type: '', message: '' });
  const [pushPermission, setPushPermission] = useState(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );
  const [pushActivationLoading, setPushActivationLoading] = useState(false);
  const [pushActivationError, setPushActivationError] = useState('');
  const [editingPost, setEditingPost] = useState(null);
  const [createPostPreset, setCreatePostPreset] = useState(null);
  const [ownedShopItemIds, setOwnedShopItemIds] = useState([]);
  const [equippedShopSlots, setEquippedShopSlots] = useState(DEFAULT_SHOP_SLOTS);
  const [baseAvatar, setBaseAvatar] = useState('🕵️');
  const [shopSyncRetryKey, setShopSyncRetryKey] = useState(0);
  const [marketFocusProductId, setMarketFocusProductId] = useState('');
  const [backExitHint, setBackExitHint] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const showGlobalMobileMenuTrigger = ['academic', 'community', 'market', 'create', 'profile', 'publicProfile', 'leaderboardMobile', 'notifications', 'shop'].includes(currentView);
  const addPostInFlightRef = useRef(false);
  const updatePostInFlightRef = useRef(false);
  const pendingShopSyncRef = useRef(false);
  const historySeededRef = useRef(false);
  const applyingPopStateRef = useRef(false);
  const initialUrlViewAppliedRef = useRef(false);
  const backExitArmedRef = useRef(false);
  const backExitTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    if (!message) return;
    setUiToast({ message, type });
  }, []);

  const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = Boolean(currentUser?.email && adminEmails.includes(currentUser.email.toLowerCase()));

  const colorByType = useMemo(() => ({
    'Proyecto Final': 'bg-[#bfdbfe]',
    'Laboratorio': 'bg-[#a7f3d0]',
    'Laboratorio / Tarea': 'bg-[#a7f3d0]',
    'Duda General': 'bg-[#fbcfe8]',
    'Foro / Opinión': 'bg-[#ddd6fe]',
    'Busco Grupo': 'bg-[#fed7aa]'
  }), []);

  const mapPost = (post) => {
    const bgColor = colorByType[post.type] || 'bg-[#fbcfe8]';
    const rawAuthor = post.author || { name: 'Usuario', username: 'usuario', avatar: '' };
    let authorSlots = {};
    try {
      if (typeof rawAuthor?.shopEquippedSlots === 'string' && rawAuthor.shopEquippedSlots.trim()) {
        authorSlots = JSON.parse(rawAuthor.shopEquippedSlots);
      } else if (rawAuthor?.shopEquippedSlots && typeof rawAuthor.shopEquippedSlots === 'object') {
        authorSlots = rawAuthor.shopEquippedSlots;
      }
    } catch {
      authorSlots = {};
    }
    const postCoverItem =
      typeof authorSlots?.postCover === 'string'
        ? SHOP_ITEMS.find((item) => item.slot === 'postCover' && item.id === authorSlots.postCover) || null
        : null;
    const boostItem =
      typeof authorSlots?.boost === 'string'
        ? SHOP_ITEMS.find((item) => item.slot === 'boost' && item.id === authorSlots.boost) || null
        : null;
    const avatarItem =
      typeof authorSlots?.avatar === 'string'
        ? SHOP_ITEMS.find((item) => item.slot === 'avatar' && item.id === authorSlots.avatar) || null
        : null;
    return {
      id: post.id,
      course: post.course,
      type: post.type,
      title: post.title,
      description: post.description,
      tried: post.tried,
      blocked: post.blocked,
      author: {
        ...rawAuthor,
        avatar: resolveAvatar(
          avatarItem?.visual?.imageUrl || rawAuthor.avatar,
          rawAuthor.name,
          rawAuthor.username
        )
      },
      isAnonymous: post.isAnonymous,
      imageUrl: post.imageUrl || null,
      hasImage: Boolean(post.imageUrl),
      solved: post.status === 'solved',
      groupObjective: post.groupObjective || '',
      groupSpots: post.groupSpots ?? null,
      groupMode: post.groupMode || '',
      groupContactChannel: post.groupContactChannel || '',
      groupContactValue: post.groupContactValue || '',
      groupContactLocked: Boolean(post.groupContactLocked),
      groupClosed: Boolean(post.groupClosed),
      groupMembersCount: post.groupMembersCount ?? 0,
      groupMembers: post.groupMembers || [],
      groupJoinRequests: post.groupJoinRequests || [],
      myGroupRequestStatus: post.myGroupRequestStatus || null,
      isGroupMember: Boolean(post.isGroupMember),
      comments: post.comments || [],
      commentsCount: post.commentsCount ?? post.comments?.length ?? 0,
      createdAt: post.createdAt || null,
      postCover: postCoverItem,
      boost: boostItem,
      isBoosted: Boolean(boostItem),
      bgColor
    };
  };

  const resolveDisplayAvatar = (userLike) => {
    const rawSlots = userLike?.shopEquippedSlots;
    let equippedAvatarId = '';
    try {
      if (typeof rawSlots === 'string' && rawSlots.trim()) {
        const parsed = JSON.parse(rawSlots);
        equippedAvatarId = typeof parsed?.avatar === 'string' ? parsed.avatar : '';
      } else if (rawSlots && typeof rawSlots === 'object') {
        equippedAvatarId = typeof rawSlots.avatar === 'string' ? rawSlots.avatar : '';
      }
    } catch {
      equippedAvatarId = '';
    }

    const equippedAvatarItem = equippedAvatarId
      ? SHOP_ITEMS.find((item) => item.slot === 'avatar' && item.id === equippedAvatarId)
      : null;

    return resolveAvatar(
      equippedAvatarItem?.visual?.imageUrl || userLike?.avatar,
      userLike?.name,
      userLike?.username
    );
  };

  const updatePostQueryParam = useCallback((postId = null) => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.pathname = new URL('./', location.href).pathname;
    if (postId) {
      url.searchParams.set('post', postId);
      url.searchParams.delete('view');
    } else {
      url.searchParams.delete('post');
    }
    const currentState = window.history.state;
    if (currentState && typeof currentState === 'object') {
      window.history.replaceState(currentState, '', `${url.pathname}${url.search}${url.hash}`);
      return;
    }
    window.history.replaceState({ sherlyApp: true, view: 'feed', root: false }, '', `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const navigateToView = useCallback((view, { postId = null } = {}) => {
    setMobileMenuOpen(false);
    if (view === 'feed') {
      setSelectedPost(null);
      setSelectedCommentId(null);
      updatePostQueryParam(null);
    } else if (view === 'detail' && postId) {
      updatePostQueryParam(postId);
    }
    if (view !== 'create') {
      setCreatePostPreset(null);
    }
    setCurrentView(view);
  }, [updatePostQueryParam]);

  const openCreatePost = useCallback((preset = null) => {
    const safePreset = preset && typeof preset === 'object'
      ? {
          course: String(preset.course || '').trim(),
          type: String(preset.type || '').trim(),
          title: String(preset.title || '').trim(),
          description: String(preset.description || '').trim()
        }
      : null;
    setCreatePostPreset(safePreset);
    setCurrentView('create');
  }, []);

  const disarmBackExit = useCallback(() => {
    backExitArmedRef.current = false;
    if (backExitTimerRef.current) {
      clearTimeout(backExitTimerRef.current);
      backExitTimerRef.current = null;
    }
    setBackExitHint('');
  }, []);

  const goToFeed = useCallback(() => {
    setMobileMenuOpen(false);
    navigateToView('feed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [navigateToView]);

  const fetchPosts = async ({ silent = false } = {}) => {
    if (!silent) setLoadingPosts(true);
    try {
      const data = await apiFetch('/posts', { token });
      setPosts(data.posts.map(mapPost));
    } catch {
      setPosts([]);
    } finally {
      if (!silent) setLoadingPosts(false);
    }
  };

  const fetchPostDetail = async (id, { silent = false } = {}) => {
    if (!silent) setLoadingDetail(true);
    try {
      const data = await apiFetch(`/posts/${id}`, { token });
      setSelectedPost(mapPost(data.post));
    } finally {
      if (!silent) setLoadingDetail(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const data = await apiFetch('/users/leaderboard');
      setTopUsers(
        data.users.map((u, i) => {
          let parsedSlots = { ...DEFAULT_SHOP_SLOTS };
          try {
            if (typeof u.shopEquippedSlots === 'string' && u.shopEquippedSlots.trim()) {
              const parsed = JSON.parse(u.shopEquippedSlots);
              parsedSlots = {
                ...DEFAULT_SHOP_SLOTS,
                ...(parsed && typeof parsed === 'object' ? parsed : {})
              };
            } else if (u.shopEquippedSlots && typeof u.shopEquippedSlots === 'object') {
              parsedSlots = {
                ...DEFAULT_SHOP_SLOTS,
                ...u.shopEquippedSlots
              };
            }
          } catch {
            parsedSlots = { ...DEFAULT_SHOP_SLOTS };
          }

          const cosmetics = {
            frame: SHOP_ITEMS.find((item) => item.id === parsedSlots.frame) || null,
            banner: SHOP_ITEMS.find((item) => item.id === parsedSlots.banner) || null,
            title: SHOP_ITEMS.find((item) => item.id === parsedSlots.title) || null,
            badge: SHOP_ITEMS.find((item) => item.id === parsedSlots.badge) || null,
            avatar: SHOP_ITEMS.find((item) => item.id === parsedSlots.avatar) || null,
            sticker: SHOP_ITEMS.find((item) => item.id === parsedSlots.sticker) || null,
            profileTheme: SHOP_ITEMS.find((item) => item.id === parsedSlots.profileTheme) || null,
            postCover: SHOP_ITEMS.find((item) => item.id === parsedSlots.postCover) || null,
            boost: SHOP_ITEMS.find((item) => item.id === parsedSlots.boost) || null
          };

          return {
            ...u,
            avatar: resolveDisplayAvatar(u),
            rank: i + 1,
            cosmetics
          };
        })
      );
    } catch {
      setTopUsers([]);
    }
  };

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const data = await apiFetch('/notifications', { token });
      setNotifications(data.notifications || []);
    } catch (err) {
      if (!err?.isNetworkError) {
        console.error('No se pudo cargar notificaciones', err);
      }
    }
  };

  const fetchReports = async () => {
    if (!token || !isAdmin) return;
    const data = await apiFetch('/reports', { token });
    setReports(data.reports || []);
  };

  const parseOwnedIds = useCallback((raw) => {
    try {
      if (Array.isArray(raw)) {
        return raw.filter((id) => typeof id === 'string');
      }
      if (typeof raw !== 'string' || !raw.trim()) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((id) => typeof id === 'string');
    } catch {
      return [];
    }
  }, []);

  const parseEquippedSlots = useCallback((raw) => {
    try {
      if (!raw) return { ...DEFAULT_SHOP_SLOTS };
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_SHOP_SLOTS };
      return {
        ...DEFAULT_SHOP_SLOTS,
        frame: typeof parsed.frame === 'string' ? parsed.frame : '',
        banner: typeof parsed.banner === 'string' ? parsed.banner : '',
        title: typeof parsed.title === 'string' ? parsed.title : '',
        badge: typeof parsed.badge === 'string' ? parsed.badge : '',
        avatar: typeof parsed.avatar === 'string' ? parsed.avatar : '',
        sticker: typeof parsed.sticker === 'string' ? parsed.sticker : '',
        effect: typeof parsed.effect === 'string' ? parsed.effect : '',
        signature: typeof parsed.signature === 'string' ? parsed.signature : '',
        profileTheme: typeof parsed.profileTheme === 'string' ? parsed.profileTheme : '',
        postCover: typeof parsed.postCover === 'string' ? parsed.postCover : '',
        boost: typeof parsed.boost === 'string' ? parsed.boost : ''
      };
    } catch {
      return { ...DEFAULT_SHOP_SLOTS };
    }
  }, []);

  const normalizeUser = useCallback((user) => {
    const normalizedOwnedIds = parseOwnedIds(user?.shopOwnedIds);
    const normalizedEquippedSlots = parseEquippedSlots(user?.shopEquippedSlots);
    const equippedAvatarItem =
      normalizedEquippedSlots?.avatar
        ? SHOP_ITEMS.find((item) => item.id === normalizedEquippedSlots.avatar && item.slot === 'avatar')
        : null;
    const resolvedAvatarSource = equippedAvatarItem?.visual?.imageUrl || user.avatar;
    return {
      ...user,
      avatar: resolveAvatar(resolvedAvatarSource, user.name, user.username),
      rank: user.rank || 12,
      myCourses: user.myCourses || [],
      discordHandle: user.discordHandle || '',
      whatsappLink: user.whatsappLink || '',
      showContacts: Boolean(user.showContacts),
      coins: Number.isFinite(user?.coins)
        ? user.coins
        : Math.max(0, (user?.points || 0) * 3),
      gems: Number.isFinite(user?.gems)
        ? user.gems
        : 0,
      shopOwnedIds: normalizedOwnedIds,
      shopOwnedIdsSerialized: JSON.stringify(normalizedOwnedIds),
      shopEquippedSlots: normalizedEquippedSlots,
      shopEquippedSlotsSerialized: JSON.stringify(normalizedEquippedSlots)
    };
  }, [parseOwnedIds, parseEquippedSlots]);

  const refreshCurrentUser = async () => {
    if (!token) return;
    try {
      const data = await apiFetch('/auth/me', { token });
      const incoming = normalizeUser(data.user);
      setCurrentUser((prev) => {
        if (!prev) return incoming;
        if (!pendingShopSyncRef.current) return incoming;
        return {
          ...incoming,
          coins: Number(prev.coins || 0),
          gems: Number(prev.gems || 0),
          avatar: prev.avatar || incoming.avatar,
          shopOwnedIds: Array.isArray(prev.shopOwnedIds) ? prev.shopOwnedIds : incoming.shopOwnedIds,
          shopOwnedIdsSerialized: JSON.stringify(Array.isArray(prev.shopOwnedIds) ? prev.shopOwnedIds : incoming.shopOwnedIds),
          shopEquippedSlots: prev.shopEquippedSlots && typeof prev.shopEquippedSlots === 'object'
            ? prev.shopEquippedSlots
            : incoming.shopEquippedSlots,
          shopEquippedSlotsSerialized: JSON.stringify(
            prev.shopEquippedSlots && typeof prev.shopEquippedSlots === 'object'
              ? prev.shopEquippedSlots
              : incoming.shopEquippedSlots
          )
        };
      });
    } catch (err) {
      if (err?.isNetworkError) return;
      demoStorage.removeItem('token');
      setToken(null);
      setCurrentUser(null);
      setCurrentView('login');
    }
  };

  const fetchPostsEffect = useEffectEvent(fetchPosts);
  const fetchPostDetailEffect = useEffectEvent(fetchPostDetail);
  const fetchLeaderboardEffect = useEffectEvent(fetchLeaderboard);
  const fetchNotificationsEffect = useEffectEvent(fetchNotifications);
  const fetchReportsEffect = useEffectEvent(fetchReports);
  const refreshCurrentUserEffect = useEffectEvent(refreshCurrentUser);

  useEffect(() => {
    if (!token) {
      setCurrentUser(null);
      setCurrentView('login');
      return;
    }
    const loadMe = async () => {
      try {
        const data = await apiFetch('/auth/me', { token });
        setCurrentUser(normalizeUser(data.user));
        setCurrentView((prev) => {
          if (requestedInitialView && !initialUrlViewAppliedRef.current && ['boot', 'feed', 'login'].includes(prev)) {
            initialUrlViewAppliedRef.current = true;
            return requestedInitialView;
          }
          return ['boot', 'login'].includes(prev) ? 'feed' : prev;
        });
      } catch (err) {
        if (err?.isNetworkError) {
          if (readCachedUser()) {
            setCurrentView((prev) => (requestedInitialView && ['boot', 'feed', 'login'].includes(prev) ? requestedInitialView : 'feed'));
            return;
          }
          setCurrentView('login');
          return;
        }
        demoStorage.removeItem('token');
        demoStorage.removeItem('sherly_user_cache');
        setToken(null);
        setCurrentUser(null);
        setCurrentView('login');
      }
    };
    loadMe();
  }, [token, normalizeUser, requestedInitialView]);

  useEffect(() => {
    if (!currentUser?.id) return;
    if (pendingShopSyncRef.current) return;
    const serverOwned = Array.isArray(currentUser.shopOwnedIds) ? currentUser.shopOwnedIds : [];
    const serverSlots = {
      ...DEFAULT_SHOP_SLOTS,
      ...(currentUser.shopEquippedSlots && typeof currentUser.shopEquippedSlots === 'object'
        ? currentUser.shopEquippedSlots
        : {})
    };

    setOwnedShopItemIds((prev) => Array.from(new Set([...(prev || []), ...serverOwned])));
    setEquippedShopSlots((prev) => ({
      ...serverSlots,
      frame: serverSlots.frame || prev?.frame || '',
      banner: serverSlots.banner || prev?.banner || '',
      title: serverSlots.title || prev?.title || '',
      badge: serverSlots.badge || prev?.badge || '',
      avatar: serverSlots.avatar || prev?.avatar || '',
      sticker: serverSlots.sticker || prev?.sticker || '',
      effect: serverSlots.effect || prev?.effect || '',
      signature: serverSlots.signature || prev?.signature || '',
      profileTheme: serverSlots.profileTheme || prev?.profileTheme || '',
      postCover: serverSlots.postCover || prev?.postCover || '',
      boost: serverSlots.boost || prev?.boost || ''
    }));
  }, [currentUser?.id, currentUser?.shopOwnedIds, currentUser?.shopEquippedSlots, currentUser?.shopOwnedIdsSerialized, currentUser?.shopEquippedSlotsSerialized]);

  useEffect(() => {
    if (!currentUser?.id || typeof window === 'undefined') return;
    const migratedKey = `${LEGACY_SHOP_MIGRATED_KEY_PREFIX}${currentUser.id}`;
    if (demoStorage.getItem(migratedKey) === '1') return;
    // Legacy local migration is disabled to avoid client-side currency/item tampering.
    demoStorage.setItem(migratedKey, '1');
  }, [currentUser?.id, currentUser?.shopOwnedIds]);

  useEffect(() => {
    if (!currentUser?.id || !isAdmin) return;
    if (typeof window === 'undefined') return;
    const bonusKey = `${ADMIN_BONUS_GRANTED_KEY_PREFIX}${currentUser.id}`;
    if (demoStorage.getItem(bonusKey) === '1') return;
    pendingShopSyncRef.current = true;
    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            coins: Math.max(10000, Number(prev.coins || 0)),
            gems: Math.max(2000, Number(prev.gems || 0))
          }
        : prev
    );
    demoStorage.setItem(bonusKey, '1');
  }, [currentUser?.id, isAdmin]);

  useEffect(() => {
    if (!token || !currentUser?.id) return;
    if (!pendingShopSyncRef.current) return;
    const timer = setTimeout(async () => {
      try {
        await apiFetch('/users/me', {
          method: 'PATCH',
          token,
          body: {
            coins: Number(currentUser?.coins || 0),
            gems: Number(currentUser?.gems || 0),
            shopOwnedIds: ownedShopItemIds,
            shopEquippedSlots: equippedShopSlots
          }
        });
        pendingShopSyncRef.current = false;
      } catch {
        setTimeout(() => setShopSyncRetryKey((k) => k + 1), 1200);
      }
    }, 450);
    return () => clearTimeout(timer);
  }, [token, currentUser?.id, currentUser?.avatar, currentUser?.coins, currentUser?.gems, ownedShopItemIds, equippedShopSlots, shopSyncRetryKey]);

  useEffect(() => {
    if (!currentUser?.id) return;
    if (equippedShopSlots.avatar) return;
    setBaseAvatar((currentUser.avatar && String(currentUser.avatar).trim()) || '🕵️');
  }, [currentUser?.id, currentUser?.avatar, equippedShopSlots.avatar]);

  useEffect(() => {
    if (!currentUser?.id) return;
    const equippedAvatarId = equippedShopSlots.avatar;
    if (!equippedAvatarId) return;
    const equippedAvatarItem = SHOP_ITEMS.find(
      (item) => item.id === equippedAvatarId && item.slot === 'avatar'
    );
    const nextAvatar = equippedAvatarItem?.visual?.imageUrl;
    if (!nextAvatar) return;
    setCurrentUser((prev) => {
      if (!prev) return prev;
      if (prev.avatar === nextAvatar) return prev;
      return { ...prev, avatar: nextAvatar };
    });
  }, [currentUser?.id, equippedShopSlots.avatar]);

  useEffect(() => {
    if (!token) return;
    fetchPostsEffect();
    const leaderboardTimer = setTimeout(() => {
      fetchLeaderboardEffect();
    }, 280);
    return () => clearTimeout(leaderboardTimer);
  }, [token]);

  useEffect(() => {
    if (!token || currentView !== 'feed') return;
    const refreshFeed = () => {
      fetchPostsEffect({ silent: true });
    };
    const interval = setInterval(refreshFeed, 5000);
    const onFocus = () => refreshFeed();
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshFeed();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [token, currentView]);

  useEffect(() => {
    if (!token) return;
    const initialDelay = currentView === 'notifications' ? 0 : 900;
    const initialTimer = setTimeout(() => {
      fetchNotificationsEffect();
    }, initialDelay);
    const refreshNow = () => {
      if (document.visibilityState === 'hidden') return;
      fetchNotificationsEffect();
    };
    const intervalMs = currentView === 'notifications' ? 2200 : 3500;
    const interval = setInterval(() => {
      fetchNotificationsEffect();
    }, intervalMs);
    window.addEventListener('focus', refreshNow);
    document.addEventListener('visibilitychange', refreshNow);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener('focus', refreshNow);
      document.removeEventListener('visibilitychange', refreshNow);
    };
  }, [token, currentView]);

  useEffect(() => {
    if (!token) return;
    const interval = setInterval(() => {
      refreshCurrentUserEffect();
    }, 10000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    if (!token || !currentUser?.id) return;
    registerPushNotifications(token).catch(() => {});
  }, [token, currentUser?.id]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const refreshPermission = () => setPushPermission(Notification.permission);
    refreshPermission();
    window.addEventListener('focus', refreshPermission);
    document.addEventListener('visibilitychange', refreshPermission);
    return () => {
      window.removeEventListener('focus', refreshPermission);
      document.removeEventListener('visibilitychange', refreshPermission);
    };
  }, []);

  const handleEnablePushNotifications = async () => {
    if (!token) return;
    setPushActivationLoading(true);
    setPushActivationError('');
    try {
      await registerPushNotifications(token);
      if (typeof window !== 'undefined' && 'Notification' in window) {
        setPushPermission(Notification.permission);
      }
      await apiFetch('/push/test', { method: 'POST', token });
      setUiToast({ type: 'ok', message: 'Notificaciones activadas correctamente.' });
    } catch (err) {
      setPushActivationError(err?.message || 'No se pudo activar notificaciones.');
    } finally {
      setPushActivationLoading(false);
    }
  };

  useEffect(() => {
    if (currentView === 'notifications') fetchNotificationsEffect();
    if (currentView === 'adminReports') fetchReportsEffect();
  }, [currentView]);

  useEffect(() => {
    if (!token || currentView !== 'detail' || !selectedPost?.id) return;
    if (!currentUser?.id) return;

    const interval = setInterval(() => {
      fetchPostDetailEffect(selectedPost.id, { silent: true }).catch(() => {});
    }, 3500);

    return () => clearInterval(interval);
  }, [token, currentView, selectedPost?.id, currentUser?.id]);

  useEffect(() => {
    if (!uiToast.message) return undefined;
    const timer = setTimeout(() => {
      setUiToast({ type: '', message: '' });
    }, 3200);
    return () => clearTimeout(timer);
  }, [uiToast]);

  const handleLogin = async ({ email, password }) => {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    demoStorage.setItem('token', data.token);
    setToken(data.token);
    setCurrentUser(normalizeUser(data.user));
    navigateToView('feed');
    await fetchPosts();
  };

  const handleRequestCode = async ({ email }) => {
    await apiFetch('/auth/request-code', {
      method: 'POST',
      body: { email }
    });
  };

  const handleRegister = async ({ name, username, email, password, code }) => {
    await apiFetch('/auth/register', {
      method: 'POST',
      body: { name, username, email, password, code }
    });
    await handleLogin({ email, password });
  };

  const handleForgotPassword = async ({ email }) => {
    await apiFetch('/auth/forgot-password', {
      method: 'POST',
      body: { email }
    });
  };

  const handleResetPassword = async ({ email, code, password }) => {
    await apiFetch('/auth/reset-password', {
      method: 'POST',
      body: { email, code, password }
    });
  };

  const handleLogout = () => { location.href = '../../index.html#portfolios'; };

  const ensureAuthenticatedAction = () => {
    if (!token) {
      throw new Error('Modo preview: inicia sesión para ejecutar esta acción.');
    }
  };

  const handleUpdateProfile = async (payload) => {
    ensureAuthenticatedAction();
    const data = await apiFetch('/users/me', {
      method: 'PATCH',
      token,
      body: payload
    });
    if (data?.user) {
      setCurrentUser((prev) => ({
        ...(prev || {}),
        ...normalizeUser(data.user)
      }));
    }
    if (data?.contactBonusAwarded) {
      showToast('WhatsApp registrado: +100 monedas y +10 gemas.', 'success');
      fetchNotifications();
    }
  };

  const handleUploadImage = async (file, purpose = 'post') => {
    ensureAuthenticatedAction();
    if (!token) throw new Error('Debes iniciar sesión');
    const maxAllowedBytes = purpose === 'avatar' ? 2 * 1024 * 1024 : 1024 * 1024;
    const allowedMime = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowedMime.has(file.type)) {
      throw new Error('Solo se permiten imágenes JPG, PNG o WEBP.');
    }
    if (file.size > maxAllowedBytes) {
      throw new Error(purpose === 'avatar' ? 'Avatar demasiado grande (max 2MB).' : 'Imagen demasiado grande (max 1MB).');
    }
    return await new Promise((resolve, reject) => {
      const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('No se pudo leer la imagen.')); reader.readAsDataURL(file);
    });
  };

  const handleAddPost = async (newPost) => {
    ensureAuthenticatedAction();
    if (addPostInFlightRef.current) return;
    addPostInFlightRef.current = true;
    const idempotencyKey =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const payload = {
      course: newPost.course,
      type: newPost.type,
      title: newPost.title,
      description: newPost.description,
      tried: newPost.tried,
      blocked: newPost.blocked,
      isAnonymous: newPost.isAnonymous,
      imageUrl: newPost.imageUrl || null,
      groupObjective: newPost.groupObjective || null,
      groupSpots: newPost.groupSpots || null,
      groupMode: newPost.groupMode || null,
      groupContactChannel: newPost.groupContactChannel || null,
      groupContactValue: newPost.groupContactValue || null,
      invitedUserIds: newPost.invitedUserIds || []
    };

    try {
      const data = await apiFetch('/posts', {
        method: 'POST',
        token,
        body: payload,
        extraHeaders: { 'X-Idempotency-Key': idempotencyKey }
      });

      setPosts((prev) => [mapPost(data.post), ...prev]);
      goToFeed();
      await refreshCurrentUser();
      await fetchLeaderboard();
    } finally {
      addPostInFlightRef.current = false;
    }
  };

  const handleQuickAddPost = async (draftText, quickMode = {}) => {
    ensureAuthenticatedAction();
    if (draftText && typeof draftText === 'object') {
      const payload = draftText;
      const title = String(payload.title || '').trim();
      const description = String(payload.description || '').trim();
      if (!title || !description) {
        showToast('Completa título y descripción antes de publicar.', 'error');
        return;
      }
      await handleAddPost({
        course: String(payload.course || '').trim() || 'General',
        type: String(payload.type || '').trim() || 'Duda General',
        title,
        description,
        tried: String(payload.tried || '').trim(),
        blocked: String(payload.blocked || '').trim(),
        isAnonymous: Boolean(payload.isAnonymous),
        groupObjective: payload.groupObjective || null,
        groupSpots: payload.groupSpots || null,
        groupMode: payload.groupMode || null,
        groupContactChannel: payload.groupContactChannel || null,
        groupContactValue: payload.groupContactValue || null,
        imageUrl: payload.imageUrl || null
      });
      return;
    }

    const content = String(draftText || '').trim();
    if (!content) {
      showToast('Escribe algo antes de publicar.', 'error');
      return;
    }

    const trimmed = content.replace(/\s+/g, ' ');
    const title = trimmed.length > 80 ? `${trimmed.slice(0, 80)}...` : trimmed;
    const allowedTypes = new Set(['Laboratorio', 'Laboratorio / Tarea', 'Duda General', 'Busco Grupo', 'Foro / Opinión']);
    const type = allowedTypes.has(quickMode.type) ? quickMode.type : 'Duda General';
    const course = String(quickMode.course || '').trim() || 'General';
    const isGroupPost = type === 'Busco Grupo';

    await handleAddPost({
      course,
      type,
      title: title || 'Publicación rápida',
      description: content,
      tried: '',
      blocked: '',
      isAnonymous: false,
      groupObjective: isGroupPost ? content : null,
      groupMode: isGroupPost ? 'Abierto' : null
    });
  };

  const handleAddComment = async (postId, text, stickerId = '') => {
    ensureAuthenticatedAction();
    const data = await apiFetch(`/posts/${postId}/comments`, {
      method: 'POST',
      token,
      body: { content: text, stickerId: stickerId || null }
    });

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, commentsCount: (p.commentsCount || 0) + 1 }
          : p
      )
    );

    setSelectedPost((prev) =>
      prev && prev.id === postId
        ? { ...prev, comments: [...prev.comments, data.comment], commentsCount: (prev.commentsCount || 0) + 1 }
        : prev
    );

    await refreshCurrentUser();
    await fetchLeaderboard();
    return data.comment;
  };

  const handleEditComment = async (commentId, content) => {
    ensureAuthenticatedAction();
    if (!commentId) return null;

    const data = await apiFetch(`/posts/comments/${commentId}`, {
      method: 'PATCH',
      token,
      body: { content }
    });

    setSelectedPost((prev) =>
      prev
        ? {
            ...prev,
            comments: (prev.comments || []).map((comment) =>
              comment.id === commentId ? { ...comment, ...data.comment } : comment
            )
          }
        : prev
    );
    setPosts((prev) =>
      prev.map((post) =>
        Array.isArray(post.comments)
          ? {
              ...post,
              comments: post.comments.map((comment) =>
                comment.id === commentId ? { ...comment, ...data.comment } : comment
              )
            }
          : post
      )
    );

    return data.comment;
  };

  const handleToggleSolved = async (postId) => {
    ensureAuthenticatedAction();
    const isCurrentlySolved =
      Boolean(selectedPost?.id === postId ? selectedPost?.solved : posts.find((p) => p.id === postId)?.solved);

    const endpoint = isCurrentlySolved
      ? `/posts/${postId}/solution/clear`
      : `/posts/${postId}/solve`;
    setSolutionAction((prev) => ({ ...prev, postId }));
    try {
      const data = await apiFetch(endpoint, {
        method: 'PATCH',
        token
      });

      const nextSolved = isCurrentlySolved ? false : data.status === 'solved';

      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, solved: nextSolved } : p))
      );

      setSelectedPost((prev) =>
        prev && prev.id === postId
          ? {
              ...prev,
              solved: nextSolved,
              comments: isCurrentlySolved
                ? prev.comments.map((c) => ({ ...c, isSolution: false }))
                : prev.comments
            }
          : prev
      );

      await refreshCurrentUser();
      await fetchLeaderboard();
    } finally {
      setSolutionAction((prev) => ({ ...prev, postId: null }));
    }
  };

  const handleHelpfulVote = async (postId, commentId) => {
    ensureAuthenticatedAction();
    if (votingCommentIds.has(commentId)) return;
    setVotingCommentIds((prev) => {
      const next = new Set(prev);
      next.add(commentId);
      return next;
    });

    let data;
    try {
      data = await apiFetch(`/posts/comments/${commentId}/vote`, {
        method: 'POST',
        token
      });
    } catch (err) {
      showToast(err?.message || 'No se pudo votar.', 'error');
      return;
    } finally {
      setVotingCommentIds((prev) => {
        const next = new Set(prev);
        next.delete(commentId);
        return next;
      });
    }

    setSelectedPost((prev) =>
      prev && prev.id === postId
        ? {
            ...prev,
            comments: prev.comments.map((c) =>
              c.id === commentId ? { ...c, helpfulCount: data.helpfulCount, iVoted: data.iVoted } : c
            )
          }
        : prev
    );

    await refreshCurrentUser();
    await fetchLeaderboard();
  };

  const handleMarkSolution = async (commentId) => {
    ensureAuthenticatedAction();
    setSolutionAction((prev) => ({ ...prev, commentId }));
    try {
      await apiFetch(`/posts/comments/${commentId}/solution`, {
        method: 'PATCH',
        token
      });

      setSelectedPost((prev) =>
        prev
          ? {
              ...prev,
              solved: true,
              comments: prev.comments.map((c) =>
                c.id === commentId ? { ...c, isSolution: true } : { ...c, isSolution: false }
              )
            }
          : prev
      );

      await refreshCurrentUser();
      await fetchLeaderboard();
    } finally {
      setSolutionAction((prev) => ({ ...prev, commentId: null }));
    }
  };

  const handleToggleGroupStatus = async (postId, closed) => {
    ensureAuthenticatedAction();
    const data = await apiFetch(`/posts/${postId}/group/status`, {
      method: 'PATCH',
      token,
      body: { closed }
    });

    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, groupClosed: Boolean(data.post?.groupClosed) } : p))
    );

    setSelectedPost((prev) =>
      prev && prev.id === postId ? { ...prev, groupClosed: Boolean(data.post?.groupClosed) } : prev
    );
  };

  const handleReportPost = async (postId, reason) => {
    ensureAuthenticatedAction();
    return apiFetch('/reports', {
      method: 'POST',
      token,
      body: { postId, reason }
    });
  };

  const handleReportComment = async (commentId, reason) => {
    ensureAuthenticatedAction();
    return apiFetch('/reports', {
      method: 'POST',
      token,
      body: { commentId, reason }
    });
  };

  const handleDeletePost = async (postId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/posts/${postId}`, {
      method: 'DELETE',
      token
    });

    setPosts((prev) => prev.filter((p) => p.id !== postId));
    setSelectedPost((prev) => (prev?.id === postId ? null : prev));
    goToFeed();
    await fetchLeaderboard();
  };

  const handleStartEditPost = (post) => {
    if (!post) return;
    setEditingPost(post);
    navigateToView('edit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdatePost = async (payload) => {
    ensureAuthenticatedAction();
    if (updatePostInFlightRef.current) return;
    updatePostInFlightRef.current = true;
    if (!editingPost?.id) throw new Error('Post inválido para editar');
    try {
      const data = await apiFetch(`/posts/${editingPost.id}`, {
        method: 'PATCH',
        token,
        body: {
          course: payload.course,
          type: payload.type,
          title: payload.title,
          description: payload.description,
          tried: payload.tried,
          blocked: payload.blocked,
          isAnonymous: payload.isAnonymous,
          imageUrl: payload.imageUrl || null,
          groupObjective: payload.groupObjective || null,
          groupSpots: payload.groupSpots || null,
          groupMode: payload.groupMode || null,
          groupContactChannel: payload.groupContactChannel || null,
          groupContactValue: payload.groupContactValue || null,
          invitedUserIds: payload.invitedUserIds || []
        }
      });

      const mapped = mapPost(data.post);
      setPosts((prev) => prev.map((p) => (p.id === mapped.id ? { ...p, ...mapped } : p)));
      setSelectedPost((prev) =>
        prev?.id === mapped.id
          ? {
              ...prev,
              ...mapped,
              comments: prev.comments || [],
              groupMembers: prev.groupMembers || [],
              groupJoinRequests: prev.groupJoinRequests || [],
              myGroupRequestStatus: prev.myGroupRequestStatus || null,
              isGroupMember: Boolean(prev.isGroupMember)
            }
          : prev
      );
      setEditingPost((prev) => (prev?.id === mapped.id ? { ...prev, ...mapped } : mapped));
      updatePostQueryParam(mapped.id);
      navigateToView('detail', { postId: mapped.id });
    } finally {
      updatePostInFlightRef.current = false;
    }
  };

  const handleRequestJoinGroup = async (postId, message) => {
    ensureAuthenticatedAction();
    await apiFetch(`/posts/${postId}/group/join-request`, {
      method: 'POST',
      token,
      body: { message }
    });
    await fetchPostDetail(postId, { silent: true });
  };

  const handleCancelJoinGroup = async (postId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/posts/${postId}/group/join-request`, {
      method: 'DELETE',
      token
    });
    await fetchPostDetail(postId, { silent: true });
  };

  const handleReviewJoinRequest = async (postId, requestId, action) => {
    ensureAuthenticatedAction();
    await apiFetch(`/posts/${postId}/group/requests/${requestId}`, {
      method: 'PATCH',
      token,
      body: { action }
    });
    await fetchPostDetail(postId, { silent: true });
    await fetchPosts();
  };

  const handleRemoveGroupMember = async (postId, memberUserId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/posts/${postId}/group/members/${memberUserId}`, {
      method: 'DELETE',
      token
    });
    await fetchPostDetail(postId, { silent: true });
    await fetchPosts({ silent: true });
  };

  const handleMarkNotificationRead = async (id) => {
    ensureAuthenticatedAction();
    await apiFetch(`/notifications/${id}/read`, { method: 'PATCH', token });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleSearchUsers = async (query) => {
    ensureAuthenticatedAction();
    if (!token) return [];
    const data = await apiFetch(`/users/search?q=${encodeURIComponent(query)}`, { token });
    return data.users || [];
  };

  const handleAdminSearchUsers = async (query, options = {}) => {
    ensureAuthenticatedAction();
    if (!token || !isAdmin) return [];
    const limit = Number.isFinite(options?.limit) ? options.limit : 15;
    const data = await apiFetch(`/users/admin/search?q=${encodeURIComponent(query)}&limit=${encodeURIComponent(limit)}`, { token });
    return data.users || [];
  };

  const handleAdminListWhatsappWelcomeUsers = async () => {
    ensureAuthenticatedAction();
    if (!token || !isAdmin) return [];
    const data = await apiFetch('/users/admin/whatsapp-welcome', { token });
    return data.users || [];
  };

  const handleDeleteNotifications = async (ids) => {
    ensureAuthenticatedAction();
    if (!Array.isArray(ids) || ids.length === 0) return;
    await apiFetch('/notifications', {
      method: 'DELETE',
      token,
      body: { ids }
    });
    setNotifications((prev) => prev.filter((n) => !ids.includes(n.id)));
  };

  const openPostFromNotification = async (notification) => {
    if (!notification?.postId) return;
    if (!notification.isRead) {
      await handleMarkNotificationRead(notification.id);
    }
    await openPostDetail(notification.postId, notification.commentId || null);
  };

  const openMarketFromNotification = async (notification) => {
    if (!notification?.marketProductId) return;
    if (!notification.isRead) {
      await handleMarkNotificationRead(notification.id);
    }
    setMarketFocusProductId(notification.marketProductId);
    navigateToView('market');
  };

  const openPostFromReport = async (report) => {
    const postId = report?.post?.id || report?.comment?.postId || null;
    const commentId = report?.comment?.id || null;
    if (!postId) return;
    await openPostDetail(postId, commentId);
  };

  const handleHideReportedPost = async (reportId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/reports/${reportId}/hide-post`, { method: 'PATCH', token });
    await fetchReports();
    await fetchPosts();
  };

  const handleMarkReportedPostSolved = async (reportId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/reports/${reportId}/mark-solved`, { method: 'PATCH', token });
    await fetchReports();
    await fetchPosts();
  };

  const handleRestoreReportedPost = async (reportId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/reports/${reportId}/restore-post`, { method: 'PATCH', token });
    await fetchReports();
    await fetchPosts();
  };

  const handleHideReportedComment = async (reportId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/reports/${reportId}/hide-comment`, { method: 'PATCH', token });
    await fetchReports();
    await fetchPosts({ silent: true });
    if (selectedPost?.id) {
      await fetchPostDetail(selectedPost.id, { silent: true });
    }
  };

  const handleRestoreReportedComment = async (reportId) => {
    ensureAuthenticatedAction();
    await apiFetch(`/reports/${reportId}/restore-comment`, { method: 'PATCH', token });
    await fetchReports();
    await fetchPosts({ silent: true });
    if (selectedPost?.id) {
      await fetchPostDetail(selectedPost.id, { silent: true });
    }
  };

  const handleDeleteCommentAsAdmin = async (commentId, reportId = null, options = {}) => {
    ensureAuthenticatedAction();
    if (!commentId) return;
    if (!options.skipConfirm) {
      const confirmed = window.confirm('¿Eliminar este comentario de forma permanente?');
      if (!confirmed) return;
    }

    const query = reportId ? `?reportId=${encodeURIComponent(reportId)}` : '';
    await apiFetch(`/posts/comments/${commentId}${query}`, {
      method: 'DELETE',
      token
    });

    setSelectedPost((prev) =>
      prev
        ? {
            ...prev,
            comments: (prev.comments || []).filter((c) => c.id !== commentId),
            commentsCount: Math.max(0, (prev.commentsCount || 0) - (prev.comments?.some((c) => c.id === commentId) ? 1 : 0))
          }
        : prev
    );
    setPosts((prev) =>
      prev.map((p) => {
        const hasComment = (p.comments || []).some((c) => c.id === commentId);
        if (!hasComment) return p;
        return {
          ...p,
          comments: p.comments.filter((c) => c.id !== commentId),
          commentsCount: Math.max(0, (p.commentsCount || 0) - 1)
        };
      })
    );

    await fetchReports();
    await fetchPosts({ silent: true });
    if (selectedPost?.id) {
      await fetchPostDetail(selectedPost.id, { silent: true });
    }
  };

  const handleDeleteUserAsAdmin = async (userId, reportId = null) => {
    ensureAuthenticatedAction();
    if (!userId) return;
    if (currentUser?.id === userId) {
      showToast('No puedes eliminar tu propia cuenta admin.', 'error');
      return;
    }

    const confirmed = window.confirm('¿Eliminar este usuario y todo su contenido? Esta acción no se puede deshacer.');
    if (!confirmed) return;

    const query = reportId ? `?reportId=${encodeURIComponent(reportId)}` : '';
    await apiFetch(`/users/${userId}${query}`, {
      method: 'DELETE',
      token
    });

    setViewedUser((prev) => (prev?.id === userId ? null : prev));
    setSelectedPost((prev) => (prev?.author?.id === userId ? null : prev));
    await fetchReports();
    await fetchPosts();
    await fetchLeaderboard();
    if (currentView === 'publicProfile') {
      navigateToView('feed');
    }
  };

  const handleBuyShopItem = async (itemId, paymentMethod) => {
    const item = SHOP_ITEMS.find((candidate) => candidate.id === itemId);
    if (!item) throw new Error('Ítem no encontrado');
    if (ownedShopItemIds.includes(item.id)) {
      pendingShopSyncRef.current = true;
      setEquippedShopSlots((prev) => ({ ...prev, [item.slot]: item.id }));
      if (item.slot === 'avatar' && item.visual?.imageUrl) {
        setCurrentUser((prev) => (prev ? { ...prev, avatar: item.visual.imageUrl } : prev));
      }
      return;
    }

    const currentCoins = Number(currentUser?.coins || 0);
    const currentGems = Number(currentUser?.gems || 0);

    const coinCost = Math.max(0, Number(item.priceCoins || 0));
    const gemCost = Math.max(0, Number(item.priceGems || 0));
    const hasCoinPrice = coinCost > 0;
    const hasGemPrice = gemCost > 0;
    const isFree = !hasCoinPrice && !hasGemPrice;

    let method = paymentMethod;
    if (method !== 'coins' && method !== 'gems') {
      if (isFree) method = 'free';
      else if (hasCoinPrice && !hasGemPrice) method = 'coins';
      else if (hasGemPrice && !hasCoinPrice) method = 'gems';
      else if (hasCoinPrice && hasGemPrice) {
        if (currentCoins >= coinCost) method = 'coins';
        else if (currentGems >= gemCost) method = 'gems';
      }
    }

    if (!method) {
      throw new Error('No se pudo determinar el método de pago.');
    }

    if (method === 'coins' && (!hasCoinPrice || currentCoins < coinCost)) {
      throw new Error('Saldo insuficiente de monedas.');
    }
    if (method === 'gems' && (!hasGemPrice || currentGems < gemCost)) {
      throw new Error('Saldo insuficiente de diamantes.');
    }
    if (method === 'free' && !isFree) {
      throw new Error('Este ítem no es gratis.');
    }

    pendingShopSyncRef.current = true;
    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            coins: method === 'coins'
              ? Math.max(0, Number(prev.coins || 0) - coinCost)
              : Number(prev.coins || 0),
            gems: method === 'gems'
              ? Math.max(0, Number(prev.gems || 0) - gemCost)
              : Number(prev.gems || 0)
          }
        : prev
    );
    setOwnedShopItemIds((prev) => [...new Set([...prev, item.id])]);
  };

  const handleEquipShopItem = (itemId) => {
    const item = SHOP_ITEMS.find((candidate) => candidate.id === itemId);
    if (!item) return;
    if (!ownedShopItemIds.includes(item.id)) return;
    pendingShopSyncRef.current = true;
    setEquippedShopSlots((prev) => ({ ...prev, [item.slot]: item.id }));
    if (item.slot === 'avatar' && item.visual?.imageUrl) {
      setCurrentUser((prev) => (prev ? { ...prev, avatar: item.visual.imageUrl } : prev));
    }
  };

  const handleUnequipShopSlot = (slot) => {
    if (!slot || !(slot in DEFAULT_SHOP_SLOTS)) return;
    pendingShopSyncRef.current = true;
    setEquippedShopSlots((prev) => ({ ...prev, [slot]: '' }));
    if (slot === 'avatar') {
      setCurrentUser((prev) => (prev ? { ...prev, avatar: baseAvatar || '🕵️' } : prev));
    }
  };

  const openPostDetail = async (id, commentId = null) => {
    setSelectedCommentId(commentId);
    const cached = posts.find((p) => p.id === id);
    if (cached) {
      setSelectedPost(cached);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    navigateToView('detail', { postId: id });
    fetchPostDetail(id, { silent: Boolean(cached) }).catch(() => {});
  };

  useEffect(() => {
    if (!token || currentView !== 'feed' || posts.length === 0) return;
    const postIdFromUrl = new URLSearchParams(window.location.search).get('post');
    if (!postIdFromUrl) return;
    const exists = posts.some((p) => p.id === postIdFromUrl);
    if (!exists) {
      updatePostQueryParam(null);
      return;
    }
    setSelectedCommentId(null);
    const cached = posts.find((p) => p.id === postIdFromUrl);
    if (cached) {
      setSelectedPost(cached);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    navigateToView('detail', { postId: postIdFromUrl });
    fetchPostDetailEffect(postIdFromUrl, { silent: Boolean(cached) }).catch(() => {});
  }, [token, currentView, posts, navigateToView, updatePostQueryParam]);

  const openUserProfile = async (user) => {
    if (currentUser && user?.id && user.id === currentUser.id) {
      navigateToView('profile');
      return;
    }

    if (user) {
      setViewedUser((prev) => ({
        ...(prev || {}),
        ...user,
        avatar: resolveDisplayAvatar(user)
      }));
      navigateToView('publicProfile');
    }

    if (user?.id) {
      try {
        const data = await apiFetch(`/users/${user.id}`, { token });
        setViewedUser({
          ...data.user,
          avatar: resolveDisplayAvatar(data.user),
          stats: data.stats,
          posts: data.posts
        });
      } catch {
        setViewedUser({
          ...user,
          avatar: resolveDisplayAvatar(user)
        });
      }
    } else {
      setViewedUser({
        ...user,
        avatar: resolveDisplayAvatar(user)
      });
      navigateToView('publicProfile');
    }
  };

  const toggleDarkMode = () => setIsDarkMode(!isDarkMode);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    demoStorage.setItem('sherly_theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!token || !currentUser) {
      demoStorage.removeItem('sherly_user_cache');
      return;
    }
    try {
      demoStorage.setItem('sherly_user_cache', JSON.stringify(currentUser));
    } catch {
      // ignore cache write issues
    }
  }, [token, currentUser]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!token || currentView === 'boot' || currentView === 'login') {
      historySeededRef.current = false;
      return;
    }
    const url = new URL(window.location.href);
    url.pathname = new URL('./', location.href).pathname;
    if (currentView === 'detail' && selectedPost?.id) {
      url.searchParams.set('post', selectedPost.id);
      url.searchParams.delete('view');
    } else if (currentView !== 'detail') {
      url.searchParams.delete('post');
      if (currentView === 'notifications') {
        url.searchParams.set('view', 'notifications');
      } else {
        url.searchParams.delete('view');
      }
    }
    const href = `${url.pathname}${url.search}${url.hash}`;

    if (!historySeededRef.current) {
      window.history.replaceState({ sherlyApp: true, view: 'feed', root: true }, '', href);
      window.history.pushState({ sherlyApp: true, view: currentView, root: false }, '', href);
      historySeededRef.current = true;
      return;
    }

    if (applyingPopStateRef.current) {
      applyingPopStateRef.current = false;
      return;
    }

    const state = window.history.state || {};
    if (state?.sherlyApp && state.view === currentView) {
      window.history.replaceState({ ...state, view: currentView }, '', href);
      return;
    }

    window.history.pushState({ sherlyApp: true, view: currentView, root: false }, '', href);
  }, [token, currentView, selectedPost?.id]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = (event) => {
      const state = event.state;
      if (!state?.sherlyApp) return;

      const postIdFromUrl = new URLSearchParams(window.location.search).get('post');
      const nextView = state.view || (postIdFromUrl ? 'detail' : 'feed');

      if (state.root && nextView === 'feed') {
        if (!backExitArmedRef.current) {
          backExitArmedRef.current = true;
          setBackExitHint('Pulsa atrás otra vez para salir');
          if (backExitTimerRef.current) clearTimeout(backExitTimerRef.current);
          backExitTimerRef.current = setTimeout(() => {
            disarmBackExit();
          }, 1800);
          window.history.pushState({ sherlyApp: true, view: 'feed', root: false }, '', window.location.href);
          return;
        }
        disarmBackExit();
        window.history.go(-1);
        return;
      }

      applyingPopStateRef.current = true;
      disarmBackExit();
      if (nextView === 'detail' && postIdFromUrl) {
        setSelectedCommentId(null);
        const cached = posts.find((p) => p.id === postIdFromUrl);
        if (cached) setSelectedPost(cached);
        setCurrentView('detail');
        fetchPostDetailEffect(postIdFromUrl, { silent: Boolean(cached) }).catch(() => {});
        return;
      }
      if (nextView === 'feed') {
        setSelectedPost(null);
        setSelectedCommentId(null);
      }
      setCurrentView(nextView);
    };

    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (backExitTimerRef.current) clearTimeout(backExitTimerRef.current);
    };
  }, [posts, disarmBackExit]);

  const sortPostsByPriority = (a, b) => {
    if (a.isBoosted !== b.isBoosted) return a.isBoosted ? -1 : 1;
    const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return bt - at;
  };

  const isAcademicPost = (post) =>
    post.type === 'Duda General' ||
    post.type === 'Laboratorio' ||
    post.type === 'Laboratorio / Tarea' ||
    post.type === 'Busco Grupo';

  const isCommunityPost = (post) => post.type === 'Foro / Opinión';

  const academicPosts = posts.filter(isAcademicPost).sort(sortPostsByPriority);
  const communityPosts = posts.filter(isCommunityPost).sort(sortPostsByPriority);

  const filteredPosts = posts.filter((post) => {
    if (activeFilter === 'Todos') return true;
    if (activeFilter === 'Dudas') {
      return post.type === 'Duda General' || post.type === 'Laboratorio' || post.type === 'Laboratorio / Tarea';
    }
    if (activeFilter === 'Encuestas') {
      return post.type === 'Encuesta' || post.type === 'Sondeo' || post.course === 'Encuesta';
    }
    if (activeFilter === 'Foro') return post.type === 'Foro / Opinión';
    if (activeFilter === 'Grupos') return post.type === 'Busco Grupo';
    if (activeFilter === 'Mis Posts' && currentUser?.id) {
      return post.author?.id === currentUser.id;
    }
    return true;
  }).sort(sortPostsByPriority);
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;
  const stickerItems = useMemo(() => SHOP_ITEMS.filter((item) => item.slot === 'sticker'), []);
  const equippedCosmetics = useMemo(() => ({
    frame: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.frame) || null,
    banner: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.banner) || null,
    title: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.title) || null,
    badge: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.badge) || null,
    avatar: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.avatar) || null,
    sticker: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.sticker) || null,
    effect: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.effect) || null,
    signature: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.signature) || null,
    profileTheme: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.profileTheme) || null,
    postCover: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.postCover) || null,
    boost: SHOP_ITEMS.find((item) => item.id === equippedShopSlots.boost) || null
  }), [equippedShopSlots]);

  const viewedUserCosmetics = useMemo(() => {
    if (!viewedUser) {
      return { frame: null, banner: null, title: null, badge: null, avatar: null, sticker: null, effect: null, signature: null, profileTheme: null, postCover: null, boost: null };
    }
    const slots = parseEquippedSlots(viewedUser.shopEquippedSlots);
    return {
      frame: SHOP_ITEMS.find((item) => item.id === slots.frame) || null,
      banner: SHOP_ITEMS.find((item) => item.id === slots.banner) || null,
      title: SHOP_ITEMS.find((item) => item.id === slots.title) || null,
      badge: SHOP_ITEMS.find((item) => item.id === slots.badge) || null,
      avatar: SHOP_ITEMS.find((item) => item.id === slots.avatar) || null,
      sticker: SHOP_ITEMS.find((item) => item.id === slots.sticker) || null,
      effect: SHOP_ITEMS.find((item) => item.id === slots.effect) || null,
      signature: SHOP_ITEMS.find((item) => item.id === slots.signature) || null,
      profileTheme: SHOP_ITEMS.find((item) => item.id === slots.profileTheme) || null,
      postCover: SHOP_ITEMS.find((item) => item.id === slots.postCover) || null,
      boost: SHOP_ITEMS.find((item) => item.id === slots.boost) || null
    };
  }, [viewedUser, parseEquippedSlots]);

  useEffect(() => {
    if (!currentUser?.id) return;
    const liveAvatar = resolveAvatar(
      equippedCosmetics.avatar?.visual?.imageUrl || currentUser.avatar,
      currentUser.name,
      currentUser.username
    );
    setTopUsers((prev) =>
      prev.map((user) => {
        if (user.id !== currentUser.id) return user;
        const nextName = currentUser.name || user.name;
        const nextUsername = currentUser.username || user.username;
        const nextCosmetics = {
          frame: equippedCosmetics.frame,
          banner: equippedCosmetics.banner,
          title: equippedCosmetics.title,
          badge: equippedCosmetics.badge,
          avatar: equippedCosmetics.avatar,
          sticker: equippedCosmetics.sticker,
          profileTheme: equippedCosmetics.profileTheme,
          postCover: equippedCosmetics.postCover,
          boost: equippedCosmetics.boost
        };
        const cosmeticsUnchanged =
          user?.cosmetics?.frame?.id === nextCosmetics.frame?.id &&
          user?.cosmetics?.banner?.id === nextCosmetics.banner?.id &&
          user?.cosmetics?.title?.id === nextCosmetics.title?.id &&
          user?.cosmetics?.badge?.id === nextCosmetics.badge?.id &&
          user?.cosmetics?.avatar?.id === nextCosmetics.avatar?.id &&
          user?.cosmetics?.sticker?.id === nextCosmetics.sticker?.id &&
          user?.cosmetics?.profileTheme?.id === nextCosmetics.profileTheme?.id &&
          user?.cosmetics?.postCover?.id === nextCosmetics.postCover?.id &&
          user?.cosmetics?.boost?.id === nextCosmetics.boost?.id;
        if (
          user.name === nextName &&
          user.username === nextUsername &&
          user.avatar === liveAvatar &&
          cosmeticsUnchanged
        ) {
          return user;
        }
        return {
          ...user,
          name: nextName,
          username: nextUsername,
          avatar: liveAvatar,
          cosmetics: nextCosmetics
        };
      })
    );
  }, [
    currentUser?.id,
    currentUser?.name,
    currentUser?.username,
    currentUser?.avatar,
    equippedCosmetics.avatar,
    equippedCosmetics.badge,
    equippedCosmetics.banner,
    equippedCosmetics.frame,
    equippedCosmetics.profileTheme,
    equippedCosmetics.postCover,
    equippedCosmetics.boost,
    equippedCosmetics.sticker,
    equippedCosmetics.title
  ]);

  const bgPattern = isDarkMode
    ? 'bg-[#18181b] text-white'
    : 'bg-[#fcfafc] text-slate-950';

  if (currentView === 'boot') {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <div className={`min-h-screen ${bgPattern} flex items-center justify-center`}>
          <div className={`border ${isDarkMode ? 'border-zinc-700 bg-zinc-900 text-white' : 'border-black bg-white text-black'} rounded-2xl px-6 py-4 font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]`}>
            Cargando sesión...
          </div>
        </div>
        <footer className={`hidden md:block fixed bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-bold tracking-wide ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'} opacity-80 z-40`}>
          Creado y diseñado por Andersson Espinoza
        </footer>
      </div>
    );
  }

  if (currentView === 'login') {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <LandingAuthView
          onLogin={handleLogin}
          onRegister={handleRegister}
          onRequestCode={handleRequestCode}
          onForgotPassword={handleForgotPassword}
          onResetPassword={handleResetPassword}
          bgPattern={bgPattern}
          isDarkMode={isDarkMode}
          toggleDarkMode={toggleDarkMode}
        />
      </div>
    );
  }

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className={`min-h-screen font-sans selection:bg-[#ead7e4] selection:text-[#5a123f] ${bgPattern} flex justify-center transition-colors duration-300`}>
        <div className="w-full max-w-[1880px] flex flex-col md:flex-row relative">
          <DesktopSidebar
            currentView={currentView}
            onChangeView={(view) => (view === 'feed' ? goToFeed() : navigateToView(view))}
            user={currentUser}
            onLogout={handleLogout}
            isDarkMode={isDarkMode}
            toggleDarkMode={toggleDarkMode}
            isAdmin={isAdmin}
            notificationsCount={unreadNotificationsCount}
            cosmetics={equippedCosmetics}
          />

          <main className={`flex-1 min-h-screen bg-transparent md:border-l ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'} relative pb-24 md:pb-0 overflow-x-hidden`}>
            {showGlobalMobileMenuTrigger && (
              <div className={`md:hidden sticky top-0 z-30 border-b ${isDarkMode ? 'border-zinc-700 bg-zinc-900/95' : 'border-slate-200 bg-white/95'} backdrop-blur px-4 py-3`}>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((prev) => !prev)}
                  className={`inline-flex items-center justify-center p-2.5 rounded-xl border ${isDarkMode ? 'border-zinc-700 bg-zinc-900 text-zinc-100' : 'border-slate-200 bg-white text-slate-700'} shadow-sm`}
                  aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            )}
            <Suspense fallback={<ViewLoading isDarkMode={isDarkMode} />}>
            {currentView === 'feed' && (
              <FeedView
                posts={filteredPosts}
                onPostClick={openPostDetail}
                user={currentUser}
                isAdmin={isAdmin}
                activeFilter={activeFilter}
                setActiveFilter={setActiveFilter}
                onUserClick={openUserProfile}
                onHome={goToFeed}
                onCreatePost={openCreatePost}
                onOpenMarket={() => navigateToView('market')}
                onUploadImage={handleUploadImage}
                onQuickPublish={handleQuickAddPost}
                isDarkMode={isDarkMode}
                loading={loadingPosts}
                mobileMenuOpen={mobileMenuOpen}
                onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
              />
            )}
            {currentView === 'academic' && (
              <AcademicView
                posts={academicPosts}
                currentUser={currentUser}
                onPostClick={openPostDetail}
                onUserClick={openUserProfile}
                onCreatePost={openCreatePost}
                isDarkMode={isDarkMode}
              />
            )}
            {currentView === 'community' && (
              <CommunityView
                posts={communityPosts}
                onPostClick={openPostDetail}
                onUserClick={openUserProfile}
                onCreatePost={openCreatePost}
                isDarkMode={isDarkMode}
              />
            )}
            {currentView === 'create' && (
              <CreatePostView
                onCancel={goToFeed}
                onSubmit={handleAddPost}
                onUploadImage={handleUploadImage}
                onSearchUsers={handleSearchUsers}
                isDarkMode={isDarkMode}
                initialData={createPostPreset}
              />
            )}
            {currentView === 'edit' && (
              <CreatePostView
                onCancel={() => navigateToView('detail', { postId: editingPost?.id || selectedPost?.id || null })}
                onSubmit={handleUpdatePost}
                onUploadImage={handleUploadImage}
                onSearchUsers={handleSearchUsers}
                isDarkMode={isDarkMode}
                initialData={editingPost}
                viewTitle="Editar Post"
                submitLabel="Guardar cambios"
              />
            )}
            {currentView === 'detail' && (
              <PostDetailView
                post={selectedPost}
                highlightCommentId={selectedCommentId}
                onBack={goToFeed}
                onAddComment={handleAddComment}
                onToggleSolved={handleToggleSolved}
                onHelpfulVote={handleHelpfulVote}
                votingCommentIds={votingCommentIds}
                onReportPost={handleReportPost}
                onReportComment={handleReportComment}
                onEditComment={handleEditComment}
                onDeleteComment={handleDeleteCommentAsAdmin}
                onDeletePost={handleDeletePost}
                onEditPost={handleStartEditPost}
                onRequestJoinGroup={handleRequestJoinGroup}
                onCancelJoinGroup={handleCancelJoinGroup}
                onReviewJoinRequest={handleReviewJoinRequest}
                onRemoveGroupMember={handleRemoveGroupMember}
                onMarkSolution={handleMarkSolution}
                onToggleGroupStatus={handleToggleGroupStatus}
                currentUser={currentUser}
                onUserClick={openUserProfile}
                onOpenShop={() => navigateToView('shop')}
                onBuySticker={handleBuyShopItem}
                isDarkMode={isDarkMode}
                isAdmin={isAdmin}
                loading={loadingDetail}
                solutionAction={solutionAction}
                stickerItems={stickerItems}
                ownedStickerIds={ownedShopItemIds}
              />
            )}
            {currentView === 'notifications' && (
              <NotificationsView
                notifications={notifications}
                onBack={goToFeed}
                onMarkRead={handleMarkNotificationRead}
                onDeleteNotifications={handleDeleteNotifications}
                onOpenPost={openPostFromNotification}
                onOpenMarket={openMarketFromNotification}
                isDarkMode={isDarkMode}
              />
            )}
            {currentView === 'shop' && (
              <ShopView
                user={currentUser}
                items={SHOP_ITEMS}
                ownedItemIds={ownedShopItemIds}
                equippedSlots={equippedShopSlots}
                onBack={goToFeed}
                onBuy={handleBuyShopItem}
                onEquip={handleEquipShopItem}
                onUnequip={handleUnequipShopSlot}
                isDarkMode={isDarkMode}
              />
            )}
            {currentView === 'market' && (
              <CampusMarketView
                onBack={goToFeed}
                isDarkMode={isDarkMode}
                token={token}
                user={currentUser}
                isAdmin={isAdmin}
                onUploadImage={(file) => handleUploadImage(file, 'market')}
                focusProductId={marketFocusProductId}
                onFocusHandled={() => setMarketFocusProductId('')}
                onRefreshNotifications={fetchNotifications}
              />
            )}
            {currentView === 'adminReports' && (
              <AdminReportsView
                reports={reports}
                onBack={goToFeed}
                onOpenTarget={openPostFromReport}
                onHidePost={handleHideReportedPost}
                onMarkSolved={handleMarkReportedPostSolved}
                onRestorePost={handleRestoreReportedPost}
                onHideComment={handleHideReportedComment}
                onRestoreComment={handleRestoreReportedComment}
                onDeleteComment={handleDeleteCommentAsAdmin}
                onDeleteUser={handleDeleteUserAsAdmin}
                isDarkMode={isDarkMode}
              />
            )}
            {currentView === 'adminUsers' && (
              <AdminUsersView
                onBack={goToFeed}
                onSearchUsers={handleAdminSearchUsers}
                onListWhatsappWelcomeUsers={handleAdminListWhatsappWelcomeUsers}
                onDeleteUser={handleDeleteUserAsAdmin}
                isDarkMode={isDarkMode}
              />
            )}
            {currentView === 'profile' && (
              <ProfileView
                user={currentUser}
                isCurrentUser={true}
                isAdmin={isAdmin}
                onBack={goToFeed}
                onLogout={handleLogout}
                onUpdateProfile={handleUpdateProfile}
                onAdminReports={() => navigateToView('adminReports')}
                onAdminUsers={() => navigateToView('adminUsers')}
                onOpenShop={() => navigateToView('shop')}
                equippedCosmetics={equippedCosmetics}
                isDarkMode={isDarkMode}
                inventoryItems={SHOP_ITEMS}
                ownedItemIds={ownedShopItemIds}
                equippedSlots={equippedShopSlots}
                onEquipInventoryItem={handleEquipShopItem}
                onUnequipInventorySlot={handleUnequipShopSlot}
                onEnablePushNotifications={handleEnablePushNotifications}
                pushPermission={pushPermission}
                pushActivationLoading={pushActivationLoading}
                pushActivationError={pushActivationError}
              />
            )}
            {currentView === 'publicProfile' && (
              <ProfileView
                user={viewedUser}
                isCurrentUser={false}
                isAdmin={isAdmin}
                onBack={goToFeed}
                onAdminUsers={() => {}}
                onOpenShop={() => {}}
                equippedCosmetics={viewedUserCosmetics}
                isDarkMode={isDarkMode}
                inventoryItems={[]}
                ownedItemIds={[]}
                equippedSlots={{}}
                onEquipInventoryItem={() => {}}
                onUnequipInventorySlot={() => {}}
              />
            )}
            {currentView === 'leaderboardMobile' && (
              <LeaderboardMobileView
                topUsers={topUsers}
                onBack={goToFeed}
                onUserClick={openUserProfile}
                isDarkMode={isDarkMode}
              />
            )}
            </Suspense>
          </main>

          {['feed', 'detail'].includes(currentView) && (
            <RightPanel posts={posts} topUsers={topUsers} onUserClick={openUserProfile} isDarkMode={isDarkMode} />
          )}

          {['feed', 'academic', 'community', 'market', 'create', 'profile', 'publicProfile', 'leaderboardMobile', 'notifications', 'shop'].includes(currentView) && (
            <BottomNavMobile currentView={currentView} onChangeView={(view) => (view === 'feed' ? goToFeed() : navigateToView(view))} user={currentUser} isDarkMode={isDarkMode} toggleDarkMode={toggleDarkMode} notificationsCount={unreadNotificationsCount} menuOpen={mobileMenuOpen} onMenuClose={() => setMobileMenuOpen(false)} onLogout={handleLogout} />
          )}
        </div>
      </div>
      {backExitHint && (
        <div className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div className={`border ${isDarkMode ? 'border-zinc-700 bg-zinc-900 text-white' : 'border-black bg-white text-black'} rounded-2xl px-4 py-2 text-xs font-black uppercase shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]`}>
            {backExitHint}
          </div>
        </div>
      )}
      {uiToast.message && (
        <div className="fixed bottom-20 md:bottom-8 right-4 md:right-6 z-50 max-w-sm">
          <div className={`border rounded-2xl px-4 py-3 text-sm font-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] ${uiToast.type === 'error'
            ? (isDarkMode ? 'border-zinc-700 bg-red-900 text-white' : 'border-black bg-[#fecaca] text-black')
            : (isDarkMode ? 'border-zinc-700 bg-zinc-900 text-white' : 'border-black bg-white text-black')}`}>
            {uiToast.message}
          </div>
        </div>
      )}
      {currentView !== 'detail' && (
        <footer className={`hidden md:block fixed bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-bold tracking-wide ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'} opacity-80 z-40`}>
          Creado y diseñado por Andersson Espinoza
        </footer>
      )}
    </div>
  );
}
// 🏁 FIN DEL ARCHIVO: src/App.jsx
// ✂️-------------------------------------------------------------------------

