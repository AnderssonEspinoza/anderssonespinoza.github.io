import { storage } from '../../../shared/storage';
const demoStorage = storage('unihelp');
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Ban,
  BellRing,
  Coffee,
  Edit3,
  ExternalLink,
  Flag,
  ImagePlus,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Package,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  UserRound,
  X,
  Zap
} from 'lucide-react';
import { apiFetch } from '../lib/api';

const CATEGORIES = [
  'Todo',
  'Comida',
  'Bebidas',
  'Separatas',
  'Servicios',
  'Asesorías',
  'Proyectos',
  'Maquetas',
  'Emprendimientos',
  'Accesorios',
  'Stickers'
];
const CATEGORY_CHIPS = {
  Todo: '⬚',
  Comida: '🍔',
  Bebidas: '🥤',
  Separatas: '📚',
  Servicios: '🛠️',
  Asesorías: '🎓',
  Proyectos: '🚀',
  Maquetas: '🏗️',
  Emprendimientos: '✨',
  Accesorios: '💻',
  Stickers: '🏷️'
};

const CATEGORY_VISUALS = {
  Comida: { emoji: '🍫', photoClass: 'from-[#fef3c7] via-[#fed7aa] to-[#7c2d12]' },
  Bebidas: { emoji: '☕', photoClass: 'from-[#e0f2fe] via-[#bae6fd] to-[#78350f]' },
  Separatas: { emoji: '📚', photoClass: 'from-[#dbeafe] via-[#bfdbfe] to-[#1d4ed8]' },
  Servicios: { emoji: '🧠', photoClass: 'from-[#dcfce7] via-[#a7f3d0] to-[#0f766e]' },
  Asesorías: { emoji: '🎓', photoClass: 'from-[#eef2ff] via-[#c7d2fe] to-[#3730a3]' },
  Proyectos: { emoji: '🚀', photoClass: 'from-[#f5f3ff] via-[#ddd6fe] to-[#6d28d9]' },
  Maquetas: { emoji: '🏗️', photoClass: 'from-[#fff7ed] via-[#fed7aa] to-[#9a3412]' },
  Emprendimientos: { emoji: '✨', photoClass: 'from-[#fdf2f8] via-[#fbcfe8] to-[#9d174d]' },
  Accesorios: { emoji: '🔌', photoClass: 'from-[#f8fafc] via-[#cbd5e1] to-[#475569]' },
  Stickers: { emoji: '💻', photoClass: 'from-[#fce7f3] via-[#ddd6fe] to-[#67e8f9]' }
};

const INITIAL_PRODUCT_FORM = {
  name: '',
  category: 'Comida',
  price: '',
  stock: '5',
  location: '',
  eta: 'Entrega inmediata',
  description: '',
  emoji: '🍫',
  imageUrl: '',
  imageBlob: null,
  imageSizeKb: 0,
  originalImageSizeKb: 0,
  contactMode: 'reserve',
  activeNow: true,
  status: 'active'
};

const statusStyles = {
  'Disponible ahora': 'bg-[#f4fbf7] text-black',
  'Ultimas unidades': 'bg-[#fff8df] text-black',
  'En camino': 'bg-[#eff6ff] text-black',
  Agotado: 'bg-[#fecaca] text-black'
};

const normalize = (value) => String(value || '').trim().toLowerCase();

const canUseLimitedMarketAction = (actionLogRef, key, limit = 6, windowMs = 60000) => {
  const now = Date.now();
  const recent = (actionLogRef.current[key] || []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) return false;
  actionLogRef.current[key] = [...recent, now];
  return true;
};

const loadImageFromFile = (file) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('No se pudo leer la imagen.'));
    };
    image.src = objectUrl;
  });

const canvasToBlob = (canvas, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));

const compressMarketImage = async (file) => {
  if (!file?.type?.startsWith('image/')) {
    throw new Error('Selecciona una imagen valida.');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('La imagen original debe pesar menos de 10 MB.');
  }

  const image = await loadImageFromFile(file);
  let maxSide = 1200;
  let quality = 0.84;
  let bestBlob = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const ratio = Math.min(1, maxSide / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * ratio));
    const height = Math.max(1, Math.round(image.height * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, width, height);

    const blob = await canvasToBlob(canvas, quality);
    if (!blob) throw new Error('No se pudo optimizar la imagen.');
    bestBlob = blob;
    if (blob.size <= 340 * 1024) break;
    maxSide = Math.max(680, Math.round(maxSide * 0.82));
    quality = Math.max(0.64, quality - 0.07);
  }

  return {
    blob: bestBlob,
    url: URL.createObjectURL(bestBlob),
    sizeKb: Math.round(bestBlob.size / 1024),
    originalSizeKb: Math.round(file.size / 1024)
  };
};

const sellerInitials = (seller) => {
  const source = seller?.name || seller?.username || 'Vendedor';
  return source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'V';
};

const getProductVisual = (productOrForm) => {
  const visual = CATEGORY_VISUALS[productOrForm?.category] || CATEGORY_VISUALS.Comida;
  return {
    emoji: productOrForm?.emoji || visual.emoji,
    photoClass: productOrForm?.photoClass || visual.photoClass
  };
};

const getContactModeLabel = (mode) => {
  if (mode === 'whatsapp') return 'Contacto directo';
  if (mode === 'discord') return 'Discord preferido';
  return 'Reserva primero';
};

const getMarketActionLabel = (item) => {
  const category = item?.category;
  if (category === 'Comida' || category === 'Bebidas') return 'Pedir';
  if (['Servicios', 'Asesorías', 'Proyectos', 'Maquetas', 'Emprendimientos'].includes(category)) return 'Consultar';
  return 'Reservar';
};

const INITIAL_RESERVATION_FORM = {
  quantity: '1',
  buyerLocation: '',
  message: ''
};

const ACTIVE_RESERVATION_STATUSES = ['pending', 'accepted', 'ready'];
const RESERVATION_STATUS_LABELS = {
  pending: 'Pendiente',
  accepted: 'Aceptada',
  ready: 'Listo / en camino',
  rejected: 'Rechazada',
  delivered: 'Entregada',
  cancelled: 'Cancelada'
};

const sanitizePriceInput = (value) => {
  const normalized = String(value || '')
    .replace(/^s\/\.?\s*/i, '')
    .replace(',', '.')
    .replace(/[^\d.]/g, '');
  const [integer = '', ...decimalParts] = normalized.split('.');
  const decimals = decimalParts.join('').slice(0, 2);
  const cleanInteger = integer.replace(/^0+(?=\d)/, '').slice(0, 4);
  if (!decimalParts.length) return cleanInteger;
  return `${cleanInteger || '0'}.${decimals}`;
};

const formatMarketPrice = (value) => {
  const clean = String(value || '').trim();
  if (!clean) return 'S/ 0';
  return /^s\/\.?\s*/i.test(clean) ? clean : `S/ ${clean}`;
};

const getProductPriceNumber = (value) => {
  const clean = String(value || '')
    .replace(/^s\/\.?\s*/i, '')
    .replace(',', '.')
    .replace(/[^\d.]/g, '');
  const amount = Number(clean);
  return Number.isFinite(amount) ? amount : 0;
};

const handleModalBackdropClose = (event, onClose) => {
  if (event.target !== event.currentTarget) return;
  onClose();
};

const readBlockedSellers = (key) => {
  if (typeof window === 'undefined' || !key) return new Set();
  try {
    const parsed = JSON.parse(demoStorage.getItem(key) || '[]');
    return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
};

const writeBlockedSellers = (key, ids) => {
  if (typeof window === 'undefined' || !key) return;
  try {
    demoStorage.setItem(key, JSON.stringify(Array.from(ids).slice(0, 200)));
  } catch {
    // demoStorage can fail in private mode; hiding still works for the current session.
  }
};

function ModalCloseButton({ onClose, className = '', label = 'Cerrar ventana' }) {
  const handleClose = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onClose?.();
  };

  return (
    <button
      type="button"
      onPointerDown={handleClose}
      onMouseDown={handleClose}
      onTouchStart={handleClose}
      onClick={handleClose}
      className={`absolute right-4 top-4 z-30 border border-slate-200 bg-white text-black rounded-2xl p-2 shadow-sm ${className}`}
      aria-label={label}
    >
      <X className="w-5 h-5" />
    </button>
  );
}

export default function CampusMarketView({
  onBack,
  isDarkMode,
  token,
  user,
  isAdmin = false,
  onUploadImage,
  focusProductId,
  onFocusHandled,
  onRefreshNotifications
}) {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Todo');
  const [locationFilter] = useState('Todo campus');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [sortMode, setSortMode] = useState('recent');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedSellerId, setSelectedSellerId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [isPublishOpen, setIsPublishOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState('');
  const [productForm, setProductForm] = useState(INITIAL_PRODUCT_FORM);
  const [imageCompressing, setImageCompressing] = useState(false);
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [reservingIds, setReservingIds] = useState(() => new Set());
  const [reservationProductId, setReservationProductId] = useState('');
  const [reservationForm, setReservationForm] = useState(INITIAL_RESERVATION_FORM);
  const [reservationActionIds, setReservationActionIds] = useState(() => new Set());
  const [chatContext, setChatContext] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const [reportedProductIds, setReportedProductIds] = useState(() => new Set());
  const [blockedSellerIds, setBlockedSellerIds] = useState(() => new Set());
  const actionLogRef = useRef({});
  const blockedSellersStorageKey = user?.id ? `sherly_market_blocked_sellers_${user.id}` : 'sherly_market_blocked_sellers_guest';

  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const softBgClass = isDarkMode ? 'bg-zinc-800' : 'bg-[#fffaf0]';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const mutedClass = isDarkMode ? 'text-zinc-300' : 'text-slate-600';

  const loadProducts = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const data = await apiFetch('/market/products?limit=100', { token });
      setProducts(Array.isArray(data.products) ? data.products : []);
      setError('');
    } catch (err) {
      if (!silent) setError(err?.message || 'No se pudo cargar Campus Market.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadProducts();
    const interval = window.setInterval(() => loadProducts({ silent: true }), 25000);
    return () => window.clearInterval(interval);
  }, [loadProducts]);

  useEffect(() => {
    setBlockedSellerIds(readBlockedSellers(blockedSellersStorageKey));
  }, [blockedSellersStorageKey]);

  useEffect(() => {
    if (!focusProductId || products.length === 0) return;
    const exists = products.some((product) => product.id === focusProductId);
    if (exists) {
      setSelectedProductId(focusProductId);
      onFocusHandled?.();
    }
  }, [focusProductId, onFocusHandled, products]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const closePublishFlow = useCallback(() => {
    setIsPublishOpen(false);
    setEditingProductId('');
    setProductForm((prev) => {
      if (prev.imageUrl?.startsWith('blob:')) URL.revokeObjectURL(prev.imageUrl);
      return INITIAL_PRODUCT_FORM;
    });
  }, []);

  useEffect(() => {
    if (!isPublishOpen && !selectedProductId && !selectedSellerId && !reservationProductId && !chatContext) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (chatContext) setChatContext(null);
      else if (reservationProductId) setReservationProductId('');
      else if (selectedSellerId) setSelectedSellerId('');
      else if (selectedProductId) setSelectedProductId('');
      else closePublishFlow();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [chatContext, closePublishFlow, isPublishOpen, reservationProductId, selectedProductId, selectedSellerId]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalize(query);
    const normalizedLocation = normalize(locationFilter);
    const next = products.filter((item) => {
      const matchesCategory = category === 'Todo' || item.category === category;
      const matchesAvailability = !onlyAvailable || item.stock > 0;
      const matchesLocation =
        normalizedLocation === 'todo campus' ||
        normalize(item.location).includes(normalizedLocation) ||
        normalize(item.seller?.faculty).includes(normalizedLocation);
      const matchesQuery =
        !normalizedQuery ||
        [
          item.name,
          item.category,
          item.location,
          item.description,
          item.seller?.name,
          item.seller?.username,
          ...(Array.isArray(item.tags) ? item.tags : [])
        ]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);

      return !blockedSellerIds.has(item.seller?.id) && matchesCategory && matchesAvailability && matchesLocation && matchesQuery;
    });

    return [...next].sort((a, b) => {
      if (sortMode === 'price_asc') return getProductPriceNumber(a.price) - getProductPriceNumber(b.price);
      if (sortMode === 'price_desc') return getProductPriceNumber(b.price) - getProductPriceNumber(a.price);
      if (sortMode === 'stock') return Number(b.stock || 0) - Number(a.stock || 0);
      const at = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const bt = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return bt - at;
    });
  }, [blockedSellerIds, category, locationFilter, onlyAvailable, products, query, sortMode]);

  const selectedProduct = useMemo(() => {
    if (!selectedProductId) return null;
    return products.find((item) => item.id === selectedProductId) || null;
  }, [products, selectedProductId]);

  const reservationProduct = useMemo(() => {
    if (!reservationProductId) return null;
    return products.find((item) => item.id === reservationProductId) || null;
  }, [products, reservationProductId]);

  const selectedSeller = useMemo(() => {
    if (!selectedSellerId) return null;
    return products.find((item) => item.seller?.id === selectedSellerId)?.seller || null;
  }, [products, selectedSellerId]);

  const selectedSellerProducts = useMemo(() => {
    if (!selectedSellerId) return [];
    return products.filter((item) => item.seller?.id === selectedSellerId);
  }, [products, selectedSellerId]);

  const canShowMarketContact = (item) =>
    item?.myReservationStatus === 'pending' ||
    item?.myReservationStatus === 'accepted' ||
    item?.myReservationStatus === 'ready' ||
    item?.contactMode === 'whatsapp' ||
    item?.contactMode === 'discord' ||
    item?.canEdit;
  const hasProfileWhatsapp = Boolean(String(user?.whatsappLink || '').trim());
  const hasProfileDiscord = Boolean(String(user?.discordHandle || '').trim());
  const canManageProduct = (item) => Boolean(item?.canEdit || (user?.id && item?.seller?.id === user.id));
  const canDeleteProduct = (item) => Boolean(item?.canDelete || canManageProduct(item) || isAdmin);

  const replaceProduct = (nextProduct) => {
    if (!nextProduct) return;
    setProducts((prev) => {
      const exists = prev.some((item) => item.id === nextProduct.id);
      if (!exists) return [nextProduct, ...prev];
      return prev.map((item) => (item.id === nextProduct.id ? nextProduct : item));
    });
  };

  const openPublishFlow = () => {
    setEditingProductId('');
    setProductForm(INITIAL_PRODUCT_FORM);
    setIsPublishOpen(true);
  };

  const openEditFlow = (product) => {
    const visual = getProductVisual(product);
    setEditingProductId(product.id);
    setProductForm({
      ...INITIAL_PRODUCT_FORM,
      name: product.name || '',
      category: product.category || 'Comida',
      price: sanitizePriceInput(product.price || ''),
      stock: String(product.stock ?? 0),
      location: product.location || '',
      eta: product.eta || 'Entrega inmediata',
      description: product.description || '',
      emoji: product.emoji || visual.emoji,
      imageUrl: product.imageUrl || '',
      imageBlob: null,
      contactMode: product.contactMode || 'reserve',
      activeNow: Boolean(product.activeNow),
      status: product.rawStatus || 'active'
    });
    setSelectedProductId('');
    setIsPublishOpen(true);
  };

  const updateProductForm = (field, value) => {
    setProductForm((prev) => {
      if (field === 'category') {
        const visual = CATEGORY_VISUALS[value] || CATEGORY_VISUALS.Comida;
        return { ...prev, category: value, emoji: visual.emoji };
      }
      if (field === 'price') {
        return { ...prev, price: sanitizePriceInput(value) };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleProductImageChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setImageCompressing(true);
    try {
      const optimized = await compressMarketImage(file);
      setProductForm((prev) => {
        if (prev.imageUrl?.startsWith('blob:')) URL.revokeObjectURL(prev.imageUrl);
        return {
          ...prev,
          imageUrl: optimized.url,
          imageBlob: optimized.blob,
          imageSizeKb: optimized.sizeKb,
          originalImageSizeKb: optimized.originalSizeKb
        };
      });
      setNotice(`Foto optimizada: ${optimized.originalSizeKb} KB a ${optimized.sizeKb} KB WebP.`);
    } catch (err) {
      setNotice(err?.message || 'No se pudo optimizar la foto.');
    } finally {
      setImageCompressing(false);
    }
  };

  const clearProductImage = () => {
    setProductForm((prev) => {
      if (prev.imageUrl?.startsWith('blob:')) URL.revokeObjectURL(prev.imageUrl);
      return {
        ...prev,
        imageUrl: '',
        imageBlob: null,
        imageSizeKb: 0,
        originalImageSizeKb: 0
      };
    });
  };

  const publishProduct = async (event) => {
    event.preventDefault();
    if (submittingProduct) return;
    if (!token) {
      setNotice('Inicia sesion para publicar en Campus Market.');
      return;
    }

    const name = productForm.name.trim();
    const price = sanitizePriceInput(productForm.price);
    const location = productForm.location.trim();
    if (!name || !price || !location) {
      setNotice('Completa qué ofreces, precio y ubicacion para publicar.');
      return;
    }
    if (!/^\d{1,4}(\.\d{1,2})?$/.test(price) || Number(price) <= 0) {
      setNotice('El precio debe ser un numero valido, por ejemplo 4 o 4.50.');
      return;
    }

    setSubmittingProduct(true);
    try {
      let imageUrl = productForm.imageUrl?.startsWith('blob:') ? '' : productForm.imageUrl;
      if (productForm.imageBlob && onUploadImage) {
        const imageFile = new File([productForm.imageBlob], `market-${Date.now()}.webp`, {
          type: 'image/webp'
        });
        imageUrl = await onUploadImage(imageFile);
      }

      const payload = {
        name,
        category: productForm.category,
        price,
        stock: Number.parseInt(productForm.stock, 10) || 0,
        location,
        eta: productForm.eta.trim(),
        description: productForm.description.trim(),
        emoji: productForm.emoji.trim(),
        imageUrl,
        contactMode: productForm.contactMode,
        activeNow: productForm.activeNow,
        status: productForm.status,
        tags: [productForm.category, ...name.split(/\s+/).slice(0, 3)]
      };

      const data = await apiFetch(editingProductId ? `/market/products/${editingProductId}` : '/market/products', {
        method: editingProductId ? 'PATCH' : 'POST',
        token,
        body: payload
      });

      replaceProduct(data.product);
      closePublishFlow();
      setNotice(editingProductId ? 'Publicación actualizada.' : 'Publicado en Campus Market.');
    } catch (err) {
      setNotice(err?.message || 'No se pudo guardar la publicación.');
    } finally {
      setSubmittingProduct(false);
    }
  };

  const openReservationFlow = (item) => {
    if (!item || !token) {
      setNotice('Inicia sesion para reservar en Campus Market.');
      return;
    }
    setReservationProductId(item.id);
    setReservationForm({
      quantity: '1',
      buyerLocation: '',
      message: ''
    });
  };

  const closeReservationFlow = () => {
    setReservationProductId('');
    setReservationForm(INITIAL_RESERVATION_FORM);
  };

  const submitReservation = async (event) => {
    event.preventDefault();
    const item = reservationProduct;
    if (!token || !item || reservingIds.has(item.id)) return;
    if (!canUseLimitedMarketAction(actionLogRef, `reserve:${item.id}`, 4, 60000)) {
      setNotice('Demasiadas solicitudes seguidas. Espera un momento antes de volver a reservar.');
      return;
    }
    const quantity = Math.trunc(Number(reservationForm.quantity || 1));
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > Math.min(item.stock, 50)) {
      setNotice(`Cantidad invalida. Puedes reservar de 1 a ${Math.min(item.stock, 50)}.`);
      return;
    }

    setReservingIds((prev) => new Set(prev).add(item.id));
    try {
      const data = await apiFetch(`/market/products/${item.id}/reservations`, {
        method: 'POST',
        token,
        body: {
          quantity,
          buyerLocation: reservationForm.buyerLocation.trim(),
          message: reservationForm.message.trim()
        }
      });
      replaceProduct(data.product);
      closeReservationFlow();
      setNotice(`${getMarketActionLabel(item)} enviado: ${quantity} x ${item.name}.`);
      onRefreshNotifications?.();
    } catch (err) {
      setNotice(err?.message || 'No se pudo procesar la reserva.');
    } finally {
      setReservingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  const cancelReservation = async (item) => {
    if (!token || !item || reservingIds.has(item.id)) return;
    setReservingIds((prev) => new Set(prev).add(item.id));
    try {
      const data = await apiFetch(`/market/products/${item.id}/reservations/me`, {
        method: 'DELETE',
        token
      });
      replaceProduct(data.product);
      setNotice(`Reserva liberada: ${item.name}`);
    } catch (err) {
      setNotice(err?.message || 'No se pudo cancelar la reserva.');
    } finally {
      setReservingIds((prev) => {
        const next = new Set(prev);
        next.delete(item.id);
        return next;
      });
    }
  };

  const updateReservationStatus = async (product, reservation, status) => {
    if (!token || !product || !reservation || reservationActionIds.has(reservation.id)) return;
    setReservationActionIds((prev) => new Set(prev).add(reservation.id));
    try {
      const data = await apiFetch(`/market/products/${product.id}/reservations/${reservation.id}`, {
        method: 'PATCH',
        token,
        body: { status }
      });
      replaceProduct(data.product);
      const labels = {
        accepted: 'Reserva aceptada. El comprador fue notificado.',
        rejected: 'Reserva rechazada. El comprador fue notificado.',
        ready: 'Avisaste que estás listo o en camino.',
        delivered: 'Pedido marcado como entregado.'
      };
      setNotice(labels[status] || 'Reserva actualizada.');
      onRefreshNotifications?.();
    } catch (err) {
      setNotice(err?.message || 'No se pudo actualizar la reserva.');
    } finally {
      setReservationActionIds((prev) => {
        const next = new Set(prev);
        next.delete(reservation.id);
        return next;
      });
    }
  };

  const loadChatMessages = useCallback(async (reservationId, { silent = false } = {}) => {
    if (!token || !reservationId) return;
    if (!silent) {
      setChatLoading(true);
      setChatError('');
    }
    try {
      const data = await apiFetch(`/market/reservations/${reservationId}/messages`, { token });
      setChatMessages(Array.isArray(data.messages) ? data.messages : []);
      setChatError('');
    } catch (err) {
      if (!silent) setChatError(err?.message || 'No se pudo cargar el chat.');
    } finally {
      if (!silent) setChatLoading(false);
    }
  }, [token]);

  const openReservationChat = (product, reservation) => {
    if (!token) {
      setNotice('Inicia sesion para usar el chat interno.');
      return;
    }
    if (!product || !reservation?.id) {
      setNotice('Primero debe existir una reserva para abrir el chat.');
      return;
    }
    setChatContext({
      reservationId: reservation.id,
      productId: product.id,
      productName: product.name,
      reservationStatus: reservation.status,
      otherName: product.canEdit
        ? reservation.buyer?.name || reservation.buyer?.username || 'Comprador'
        : product.seller?.name || product.seller?.username || 'Vendedor'
    });
    setChatMessages([]);
    setChatText('');
    setChatError('');
    loadChatMessages(reservation.id);
  };

  const closeReservationChat = () => {
    setChatContext(null);
    setChatMessages([]);
    setChatText('');
    setChatError('');
    setChatSending(false);
  };

  useEffect(() => {
    if (!chatContext?.reservationId) return undefined;
    const interval = window.setInterval(() => {
      loadChatMessages(chatContext.reservationId, { silent: true });
    }, 4500);
    return () => window.clearInterval(interval);
  }, [chatContext?.reservationId, loadChatMessages]);

  const sendChatMessage = async (event) => {
    event?.preventDefault();
    const content = chatText.trim();
    if (!token || !chatContext?.reservationId || chatSending || !content) return;
    if (content.length > 700) {
      setChatError('Mensaje demasiado largo. Máximo 700 caracteres.');
      return;
    }
    setChatSending(true);
    setChatError('');
    try {
      const data = await apiFetch(`/market/reservations/${chatContext.reservationId}/messages`, {
        method: 'POST',
        token,
        body: { content }
      });
      if (data.message) {
        setChatMessages((prev) => [...prev.filter((message) => message.id !== data.message.id), data.message]);
      }
      setChatText('');
      onRefreshNotifications?.();
    } catch (err) {
      setChatError(err?.message || 'No se pudo enviar el mensaje.');
    } finally {
      setChatSending(false);
    }
  };

  const contactSeller = async (item, preferredChannel = '') => {
    if (!token || !item) return;
    const privacyChannels = item.seller?.privacy?.channels || [];
    const channel =
      preferredChannel ||
      (item.contactMode === 'whatsapp' || privacyChannels.includes('whatsapp')
        ? 'whatsapp'
        : 'discord');

    if (!['whatsapp', 'discord'].includes(channel)) {
      setSelectedProductId(item.id);
      return;
    }
    if (!canUseLimitedMarketAction(actionLogRef, `contact:${item.id}`, 5, 60000)) {
      setNotice('Pausa anti-spam activada. Intenta contactar de nuevo en un momento.');
      return;
    }

    try {
      const data = await apiFetch(`/market/products/${item.id}/contact`, {
        method: 'POST',
        token,
        body: { channel }
      });
      if (data.channel === 'whatsapp' && data.url) {
        setNotice('Aviso: al abrir WhatsApp, tu numero podria ser visible para el vendedor.');
        window.open(data.url, '_blank', 'noopener,noreferrer');
      } else if (data.channel === 'discord' && data.handle) {
        try {
          await navigator.clipboard.writeText(data.handle);
          setNotice(`Discord copiado: ${data.handle}`);
        } catch {
          setNotice(`Discord del vendedor: ${data.handle}`);
        }
      }
    } catch (err) {
      setNotice(err?.message || 'No se pudo obtener el contacto.');
    }
  };

  const reportProduct = async (product) => {
    if (!token || !product) {
      setNotice('Inicia sesion para reportar esta publicación.');
      return;
    }
    if (canManageProduct(product)) {
      setNotice('No puedes reportar tu propia publicación. Puedes editarla o eliminarla.');
      return;
    }
    try {
      await apiFetch(`/market/products/${product.id}/reports`, {
        method: 'POST',
        token,
        body: { reason: 'Publicación sospechosa o fuera de lugar en Campus Market.' }
      });
      setReportedProductIds((prev) => new Set(prev).add(product.id));
      setNotice('Reporte recibido. Lo revisaremos desde moderacion.');
    } catch (err) {
      if (err?.status === 409) {
        setReportedProductIds((prev) => new Set(prev).add(product.id));
        setNotice('Ya reportaste esta publicación. Lo tenemos registrado.');
        return;
      }
      setNotice(err?.message || 'No se pudo reportar la publicación.');
    }
  };

  const deleteProduct = async (product) => {
    if (!token || !canDeleteProduct(product)) {
      setNotice('Solo el vendedor o un administrador puede eliminar esta publicación.');
      return;
    }
    const confirmed = window.confirm(`Eliminar "${product.name}" de Campus Market?`);
    if (!confirmed) return;

    try {
      await apiFetch(`/market/products/${product.id}`, { method: 'DELETE', token });
      setProducts((prev) => prev.filter((item) => item.id !== product.id));
      setSelectedProductId('');
      setNotice('Publicación eliminada.');
    } catch (err) {
      setNotice(err?.message || 'No se pudo eliminar la publicación.');
    }
  };

  const blockSeller = (seller) => {
    if (!seller) return;
    if (user?.id && seller.id === user.id) {
      setNotice('No puedes ocultar tus propias publicaciones. Puedes editarlas o eliminarlas.');
      return;
    }
    setBlockedSellerIds((prev) => {
      const next = new Set(prev);
      next.add(seller.id);
      writeBlockedSellers(blockedSellersStorageKey, next);
      return next;
    });
    setSelectedSellerId('');
    setSelectedProductId('');
    setNotice(`Ocultamos publicaciones de ${seller.name}.`);
  };

  const ProductPhoto = ({ item, large = false }) => {
    const visual = getProductVisual(item);
    if (item.imageUrl && large) {
      return (
        <div className="relative z-0 w-full max-w-2xl h-[255px] md:h-[330px] rounded-[28px] border border-white/60 bg-white/20 p-3 flex items-center justify-center overflow-hidden shadow-sm">
          <img src={item.imageUrl} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-55" />
          <div className="absolute inset-0 bg-white/20" />
          <img src={item.imageUrl} alt={item.name} className="relative z-10 max-w-full max-h-full object-contain rounded-2xl shadow-sm" />
        </div>
      );
    }
    return item.imageUrl ? (
      <>
        <img src={item.imageUrl} alt={item.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10" />
      </>
    ) : (
      <span className={`${large ? 'text-8xl md:text-9xl' : 'text-7xl md:text-8xl'} drop-shadow-[5px_5px_0px_rgba(0,0,0,0.18)] group-hover:scale-110 transition-transform`}>
        {visual.emoji}
      </span>
    );
  };

  return (
    <div className="min-h-screen">
      <div className={`md:hidden flex justify-between items-center p-5 border-b ${borderClass} ${bgClass} sticky top-0 z-20`}>
        <button type="button" onClick={onBack} className={`p-2 rounded-xl border ${borderClass} ${softBgClass} shadow-sm`}>
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className={`text-xs font-semibold  ${mutedClass}`}>Campus</p>
          <h1 className={`text-xl font-semibold tracking-tight ${textClass}`}>Market</h1>
        </div>
        <button type="button" onClick={openPublishFlow} className="p-2 rounded-xl border border-slate-200 bg-[#f4fbf7] text-black shadow-sm">
          <ShoppingBag className="w-5 h-5" />
        </button>
      </div>

      <div className="p-4 md:px-6 md:py-6 xl:px-8 2xl:px-10">
        <section className="mb-6">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
            <div>
              <h2 className={`text-[24px] md:text-[27px] font-semibold tracking-tight ${textClass}`}>Campus Market</h2>
              <p className={`mt-1 text-lg ${mutedClass}`}>Compra, reserva y apoya a emprendedores de tu campus.</p>
            </div>
            <div className="w-full xl:max-w-[760px]">
              <label className={`flex items-center gap-3 border ${isDarkMode ? 'border-zinc-700 bg-zinc-900' : 'border-slate-200 bg-white'} rounded-2xl px-4 py-3`}>
                <Search className={`w-5 h-5 ${mutedClass}`} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar ofertas, vendedores, categorías..."
                  className={`w-full bg-transparent outline-none font-medium ${textClass} placeholder:text-slate-400`}
                />
              </label>
            </div>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium transition-all ${category === item
                  ? 'bg-[#7c1d58] text-white border-[#7c1d58]'
                  : `${isDarkMode ? 'bg-zinc-900 border-zinc-700 text-zinc-200' : 'bg-white border-slate-200 text-slate-700'} hover:border-[#7c1d58]/50`}`}
              >
                <span>{CATEGORY_CHIPS[item] || '•'}</span>
                <span>{item}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setOnlyAvailable((prev) => !prev)} className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-medium ${onlyAvailable ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : (isDarkMode ? 'border-zinc-700 bg-zinc-900 text-zinc-200' : 'border-slate-200 bg-white text-slate-700')}`}>
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Disponibles ahora
            </button>
            <label className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border font-medium ${isDarkMode ? 'border-zinc-700 bg-zinc-900 text-zinc-200' : 'border-slate-200 bg-white text-slate-700'}`}>
              <span className="text-sm">Ordenar</span>
              <select
                value={sortMode}
                onChange={(event) => setSortMode(event.target.value)}
                className="bg-transparent outline-none text-sm font-semibold"
              >
                <option value="recent">Recientes</option>
                <option value="price_asc">Menor precio</option>
                <option value="price_desc">Mayor precio</option>
                <option value="stock">Más stock</option>
              </select>
            </label>
            <button type="button" onClick={openPublishFlow} className="ml-auto px-5 py-2 rounded-xl border border-[#6d28d9] bg-[#7c3aed] text-white font-medium hover:bg-[#6d28d9]">
              Publicar en Market
            </button>
          </div>
        </section>

        {(notice || error) && (
          <div className="fixed top-4 left-1/2 z-[120] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 pointer-events-none">
            <div className={`pointer-events-auto border ${borderClass} ${error ? 'bg-[#fecaca]' : 'bg-[#f4fbf7]'} text-black rounded-2xl px-4 py-3 font-semibold shadow-sm flex items-center justify-between gap-3`}>
              <span>{error || notice}</span>
              <button type="button" onClick={() => { setNotice(''); setError(''); }} className="text-xs  underline">
                cerrar
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <div key={item} className={`border ${borderClass} ${bgClass} rounded-xl overflow-hidden shadow-sm animate-pulse`}>
                <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-[180px]`} />
                <div className="p-5 space-y-3">
                  <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-5 w-2/3 rounded-full`} />
                  <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-4 w-1/2 rounded-full`} />
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-10 rounded-xl`} />
                    <div className={`${isDarkMode ? 'bg-zinc-800' : 'bg-slate-100'} h-10 rounded-xl`} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
              {filteredProducts.map((item) => {
                const reserved = ACTIVE_RESERVATION_STATUSES.includes(item.myReservationStatus);
                const privacy = item.seller?.privacy || {};
                const visual = getProductVisual(item);
                const canManage = canManageProduct(item);
              return (
                <article
                  key={item.id}
                  className={`group overflow-hidden border ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'} ${bgClass} rounded-xl shadow-sm hover:-translate-y-0.5 transition-all`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProductId(item.id)}
                    className={`w-full relative min-h-[180px] bg-gradient-to-br ${visual.photoClass} border-b ${borderClass} p-5 flex items-center justify-center text-left overflow-hidden`}
                  >
                    <div className="absolute top-4 left-4 flex gap-2 flex-wrap z-10">
                      <span className={`px-3 py-1 rounded-full border border-slate-200 font-semibold text-xs  ${statusStyles[item.status] || 'bg-white text-black'} shadow-sm`}>
                        {item.status}
                      </span>
                      <span className="px-3 py-1 rounded-full border border-slate-200 bg-white text-black font-semibold text-xs  shadow-sm">
                        {item.category}
                      </span>
                    </div>
                    <ProductPhoto item={item} />
                    <div className="absolute bottom-4 right-4 z-10 border border-slate-200 bg-white text-black rounded-2xl px-4 py-2 font-semibold text-2xl shadow-sm">
	                      {formatMarketPrice(item.price)}
                    </div>
                  </button>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <h3 className={`text-2xl font-semibold leading-tight ${textClass}`}>{item.name}</h3>
                        <p className={`mt-1 flex items-center gap-1.5 text-sm font-bold ${mutedClass}`}>
                          <MapPin className="w-4 h-4" /> {item.location}
                        </p>
                      </div>
                      <div className={`shrink-0 rounded-2xl border ${borderClass} ${softBgClass} px-3 py-2 text-center`}>
                        <p className={`text-xl font-semibold ${textClass}`}>{item.stock}</p>
                        <p className={`text-[10px] font-semibold  ${mutedClass}`}>stock</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedSellerId(item.seller?.id)}
                      className={`w-full text-left rounded-2xl border ${borderClass} ${softBgClass} p-3 mb-4 hover:-translate-y-0.5 transition-all`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="shrink-0 w-11 h-11 rounded-2xl border border-slate-200 bg-[#fff8df] text-black font-semibold flex items-center justify-center shadow-sm">
                            {sellerInitials(item.seller)}
                          </div>
                          <div className="min-w-0">
                            <p className={`font-semibold truncate ${textClass}`}>
                              {item.seller?.name || 'Vendedor'}
                              {item.seller?.verified && (
                                <ShieldCheck className="inline-block w-4 h-4 ml-1 text-emerald-500" />
                              )}
                            </p>
                            <p className={`text-xs font-bold ${mutedClass}`}>@{item.seller?.username || 'seller'}</p>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              <span className={`text-[10px] font-semibold  px-2 py-0.5 rounded-full border ${borderClass} ${privacy.activeNow ? 'bg-[#f4fbf7] text-black' : `${bgClass} ${mutedClass}`}`}>
                                {privacy.activeNow ? 'Activo ahora' : 'Responde luego'}
                              </span>
                              <span className={`text-[10px] font-semibold  px-2 py-0.5 rounded-full border ${borderClass} ${bgClass} ${mutedClass}`}>
                                {privacy.contactMode || getContactModeLabel(item.contactMode)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-slate-200 bg-[#fff8df] text-black font-semibold text-sm">
                          <Star className="w-4 h-4 fill-yellow-500 text-yellow-600" /> {item.seller?.rating || 5}
                        </div>
                      </div>
                    </button>

                    <div className="flex flex-wrap gap-2 mb-5">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-zinc-100' : 'bg-white text-black'} font-semibold text-xs`}>
                        <Package className="w-4 h-4" /> {item.eta}
                      </span>
                      {(item.tags || []).slice(0, 3).map((tag) => (
                        <span key={tag} className={`px-3 py-1 rounded-full border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-zinc-200' : 'bg-[#f8fafc] text-slate-700'} font-semibold text-xs`}>
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={item.stock <= 0 || canManage || reservingIds.has(item.id)}
                        onClick={() => (reserved ? cancelReservation(item) : openReservationFlow(item))}
                        className={`border rounded-xl px-3 py-2.5 font-medium transition-all ${item.stock <= 0 || canManage
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : reserved
                            ? 'bg-[#fef3c7] text-[#92400e] border-amber-200'
                            : 'bg-[#7c3aed] text-white border-[#6d28d9] hover:bg-[#6d28d9]'}`}
                      >
                        {reservingIds.has(item.id) ? 'Enviando...' : reserved ? (
                          <span className="inline-flex items-center gap-2 justify-center">
                            <BadgeCheck className="w-5 h-5" /> {item.myReservationStatus === 'pending' ? 'Cancelar' : RESERVATION_STATUS_LABELS[item.myReservationStatus]}
                          </span>
                        ) : canManage ? 'Tu publicación' : getMarketActionLabel(item)}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (canManage) {
                            setSelectedProductId(item.id);
                            return;
                          }
                          if (canShowMarketContact(item)) contactSeller(item);
                          else setSelectedProductId(item.id);
                        }}
                        className={`border ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'} rounded-xl px-3 py-2.5 font-medium ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} transition-colors hover:bg-slate-50`}
                      >
                        {canManage ? 'Gestionar' : canShowMarketContact(item) ? 'Contactar' : 'Detalle'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
            </div>
            <aside className="space-y-4">
              <section className={`border ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'} rounded-2xl ${bgClass} p-4`}>
                <h4 className={`text-xl font-semibold ${textClass}`}>Cómo funciona</h4>
                <div className="mt-3 space-y-3">
                  {[
                    ['1', 'Publica', 'Sube producto, servicio, proyecto, maqueta o emprendimiento.'],
                    ['2', 'Reserva', 'El comprador te dice cantidad y dónde está.'],
                    ['3', 'Coordina', 'Acepta, avisa que vas en camino o usa contacto directo.']
                  ].map(([step, title, description]) => (
                    <div key={step} className={`flex gap-3 rounded-xl border ${borderClass} ${softBgClass} p-3`}>
                      <span className="shrink-0 w-7 h-7 rounded-full bg-[#5a123f] text-white text-sm font-semibold flex items-center justify-center">{step}</span>
                      <div>
                        <p className={`font-semibold ${textClass}`}>{title}</p>
                        <p className={`text-xs ${mutedClass}`}>{description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <section className={`border ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'} rounded-2xl ${bgClass} p-4`}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className={`text-xl font-semibold ${textClass}`}>Mis pedidos</h4>
                </div>
                <div className="space-y-3">
                  {filteredProducts.filter((p) => p.myReservationStatus).slice(0, 4).map((p) => (
                    <button key={`order-${p.id}`} type="button" onClick={() => setSelectedProductId(p.id)} className={`w-full text-left p-2 rounded-xl border ${isDarkMode ? 'border-zinc-700 hover:bg-zinc-800' : 'border-slate-200 hover:bg-slate-50'} transition-colors`}>
                      <p className={`font-bold truncate ${textClass}`}>{p.name}</p>
                      <p className={`text-xs ${mutedClass}`}>{p.myReservationStatus === 'accepted' ? 'Aceptado' : 'Pendiente'}</p>
                    </button>
                  ))}
                  {filteredProducts.filter((p) => p.myReservationStatus).length === 0 && (
                    <p className={`text-sm ${mutedClass}`}>Aún no tienes reservas activas.</p>
                  )}
                </div>
              </section>
            </aside>
          </div>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className={`text-center py-16 border ${borderClass} border-dashed rounded-2xl ${bgClass} mt-6`}>
            <Coffee className={`w-16 h-16 mx-auto mb-4 ${mutedClass}`} />
            <h3 className={`text-2xl font-semibold  mb-2 ${textClass}`}>Nada encontrado</h3>
            <p className={`font-bold ${mutedClass}`}>Prueba otra categoría o publica la primera oferta real del campus.</p>
          </div>
        )}

        <section className={`mt-8 border ${borderClass} ${isDarkMode ? 'bg-zinc-950' : 'bg-black'} text-white rounded-2xl p-6 md:p-7 shadow-sm`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <p className="text-xs font-semibold  text-[#a7f3d0] flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> market seguro
              </p>
              <h3 className="text-[22px] md:text-[24px] font-semibold mt-1">Vende sin perseguir compradores por los pasillos.</h3>
              <p className="text-sm md:text-base font-bold text-zinc-300 mt-2 max-w-3xl">
                Publica lo que tienes, muestra tu zona del campus y coordina de la forma que prefieras.
              </p>
            </div>
            <button
              type="button"
              onClick={openPublishFlow}
              className="shrink-0 border border-white bg-[#fff8df] text-black rounded-2xl px-5 py-3 font-semibold  shadow-sm hover:-translate-y-1 transition-all"
            >
              Quiero vender
            </button>
          </div>
        </section>
      </div>

      {isPublishOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end md:items-center justify-center p-0 md:p-6 bg-black/55 backdrop-blur-sm"
          onPointerDown={(event) => handleModalBackdropClose(event, closePublishFlow)}
          onClick={(event) => handleModalBackdropClose(event, closePublishFlow)}
        >
          <section className={`relative z-10 w-full md:max-w-3xl max-h-[92vh] overflow-y-auto border ${borderClass} ${bgClass} rounded-t-[34px] md:rounded-2xl shadow-sm`}>
            <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#a7f3d0] via-[#fef08a] to-[#fed7aa] p-5 md:p-6 text-black">
              <div className="absolute inset-0 opacity-30 pointer-events-none bg-[linear-gradient(to_right,#00000020_1px,transparent_1px),linear-gradient(to_bottom,#00000020_1px,transparent_1px)] bg-[size:22px_22px]" />
              <ModalCloseButton onClose={closePublishFlow} label="Cerrar formulario de venta" />
              <div className="relative z-10 pr-14">
                <p className="text-xs font-semibold  mb-2 inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" /> vender en campus
                </p>
                <h3 className="text-[24px] md:text-[32px] font-semibold leading-none">
                  {editingProductId ? 'Edita tu publicación.' : 'Publica en menos de un minuto.'}
                </h3>
                <p className="mt-3 max-w-2xl text-sm md:text-base font-bold">
                  Vende comida, separatas, asesorías, proyectos, maquetas o cualquier emprendimiento universitario.
                </p>
              </div>
            </div>

            <form onSubmit={publishProduct} className="p-5 md:p-6">
              <div className={`mb-5 border ${borderClass} ${softBgClass} rounded-2xl p-4`}>
                <div className="grid md:grid-cols-[220px_1fr] gap-4 items-center">
                  <div className={`relative min-h-[180px] rounded-2xl border ${borderClass} overflow-hidden bg-gradient-to-br ${getProductVisual(productForm).photoClass} flex items-center justify-center`}>
                    {productForm.imageUrl ? (
                      <>
                        <img src={productForm.imageUrl} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-50" />
                        <div className="absolute inset-0 bg-white/20" />
                        <img src={productForm.imageUrl} alt="Preview de la publicación" className="relative z-10 max-w-full max-h-[170px] object-contain rounded-xl shadow-sm" />
                      </>
                    ) : (
                      <span className="text-7xl">{productForm.emoji}</span>
                    )}
                    {productForm.imageSizeKb > 0 && (
                      <div className="absolute left-3 bottom-3 rounded-full border border-slate-200 bg-white text-black px-2 py-1 text-[11px] font-semibold">
                        WebP {productForm.imageSizeKb} KB
                      </div>
                    )}
                  </div>
                  <div>
                    <p className={`text-xs font-semibold  mb-2 ${mutedClass}`}>Foto o portada</p>
                    <h4 className={`text-2xl font-semibold ${textClass}`}>Que se entienda a primera vista</h4>
                    <p className={`mt-2 text-sm font-bold ${mutedClass}`}>
                      Sirve para comida, trabajos, maquetas, proyectos, servicios o tu emprendimiento. Si no subes foto, Sherly usa un icono por categoría.
                    </p>
                    <div className="mt-4 flex flex-col sm:flex-row gap-3">
                      <label className={`inline-flex items-center justify-center gap-2 border ${borderClass} rounded-2xl px-4 py-3 font-semibold  cursor-pointer ${isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white'} shadow-sm`}>
                        <ImagePlus className="w-5 h-5" /> {imageCompressing ? 'Optimizando...' : 'Elegir foto'}
                        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleProductImageChange} disabled={imageCompressing} className="hidden" />
                      </label>
                      {productForm.imageUrl && (
                        <button type="button" onClick={clearProductImage} className={`border ${borderClass} ${bgClass} ${textClass} rounded-2xl px-4 py-3 font-semibold  shadow-sm`}>
                          Quitar foto
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Qué ofreces</span>
                  <input value={productForm.name} onChange={(event) => updateProductForm('name', event.target.value)} placeholder="Brownies, maqueta, landing, asesoría, separata..." className={`w-full p-3 border ${borderClass} rounded-2xl font-bold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`} />
                </label>
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Precio</span>
                  <div className={`flex items-center border ${borderClass} rounded-2xl overflow-hidden ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'} shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.05)]`}>
                    <span className={`px-3 py-2 text-sm font-semibold border-r ${borderClass} ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-[#fff8df] text-black'}`}>S/</span>
                    <input
                      value={productForm.price}
                      onChange={(event) => updateProductForm('price', event.target.value)}
                      inputMode="decimal"
                      placeholder="4.50"
                      className="w-full min-w-0 px-3 py-2.5 bg-transparent outline-none font-semibold text-lg"
                    />
                  </div>
                </label>
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Categoría</span>
                  <select value={productForm.category} onChange={(event) => updateProductForm('category', event.target.value)} className={`w-full p-3 border ${borderClass} rounded-2xl font-semibold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`}>
                    {CATEGORIES.filter((item) => item !== 'Todo').map((item) => (
                      <option key={item} value={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Stock</span>
                  <input type="number" min="0" max="999" value={productForm.stock} onChange={(event) => updateProductForm('stock', event.target.value)} className={`w-full p-3 border ${borderClass} rounded-2xl font-bold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`} />
                </label>
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Ubicacion aproximada</span>
                  <input value={productForm.location} onChange={(event) => updateProductForm('location', event.target.value)} placeholder="FIEE piso 2, Patio central..." className={`w-full p-3 border ${borderClass} rounded-2xl font-bold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`} />
                </label>
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Entrega / referencia</span>
                  <input value={productForm.eta} onChange={(event) => updateProductForm('eta', event.target.value)} placeholder="Entrega en 5 min, mesa naranja..." className={`w-full p-3 border ${borderClass} rounded-2xl font-bold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`} />
                </label>
              </div>

              <label className="block mt-4">
                <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Descripción breve</span>
                <textarea value={productForm.description} onChange={(event) => updateProductForm('description', event.target.value)} rows={3} placeholder="Qué incluye, horarios, condiciones, entrega, demo o materiales..." className={`w-full p-3 border ${borderClass} rounded-2xl font-bold resize-none ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`} />
              </label>

              <div className={`mt-5 border ${borderClass} ${softBgClass} rounded-2xl p-4`}>
                <p className={`text-xs font-semibold  mb-3 ${mutedClass}`}>Modo de venta</p>
                <div className="grid md:grid-cols-3 gap-3">
                  {[
                    { id: 'reserve', title: 'Reserva primero', icon: LockKeyhole, description: 'Mas privado. El comprador reserva dentro de Sherly.' },
                    {
                      id: 'whatsapp',
                      title: 'Rapido WhatsApp',
                      icon: MessageCircle,
                      description: hasProfileWhatsapp
                        ? 'Usara el WhatsApp que guardaste en tu perfil.'
                        : 'Primero agrega tu WhatsApp en perfil.'
                    },
                    {
                      id: 'discord',
                      title: 'Discord',
                      icon: ExternalLink,
                      description: hasProfileDiscord
                        ? 'Usara el Discord que guardaste en tu perfil.'
                        : 'Primero agrega tu Discord en perfil.'
                    }
                  ].map((option) => {
                    const Icon = option.icon;
                    const active = productForm.contactMode === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          if (option.id === 'whatsapp' && !hasProfileWhatsapp) {
                            setNotice('Agrega tu WhatsApp en tu perfil antes de usar WhatsApp rapido.');
                            return;
                          }
                          if (option.id === 'discord' && !hasProfileDiscord) {
                            setNotice('Agrega tu Discord en tu perfil antes de usar contacto por Discord.');
                            return;
                          }
                          updateProductForm('contactMode', option.id);
                        }}
                        className={`text-left border ${borderClass} rounded-2xl p-3 transition-all ${active ? 'bg-[#f4fbf7] text-black shadow-sm' : `${bgClass} ${textClass}`}`}
                      >
                        <div className="flex items-center gap-2 font-semibold  text-sm">
                          <Icon className="w-5 h-5" /> {option.title}
                        </div>
                        <p className={`mt-2 text-xs font-bold ${active ? 'text-slate-800' : mutedClass}`}>{option.description}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid sm:grid-cols-2 gap-3">
                <label className="flex items-start gap-3">
                  <input id="marketActiveNow" type="checkbox" checked={productForm.activeNow} onChange={(event) => updateProductForm('activeNow', event.target.checked)} className="mt-1 w-5 h-5 accent-[#a7f3d0]" />
                  <span className={`font-bold ${textClass}`}>
                    Estoy disponible ahora.
                    <span className={`block text-xs font-bold mt-1 ${mutedClass}`}>Aparece como activo en el radar del campus.</span>
                  </span>
                </label>
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Estado</span>
                  <select value={productForm.status} onChange={(event) => updateProductForm('status', event.target.value)} className={`w-full p-3 border ${borderClass} rounded-2xl font-semibold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`}>
                    <option value="active">Activo</option>
                    <option value="paused">Pausado / en camino</option>
                  </select>
                </label>
              </div>

              <div className="mt-6 grid sm:grid-cols-2 gap-3">
                <button type="button" onClick={closePublishFlow} className={`border ${borderClass} ${bgClass} ${textClass} rounded-2xl px-4 py-3 font-semibold  shadow-sm`}>
                  Cancelar
                </button>
                <button type="submit" disabled={submittingProduct || imageCompressing} className={`border border-slate-200 bg-[#f4fbf7] text-black rounded-2xl px-4 py-3 font-semibold  shadow-sm hover:-translate-y-1 transition-all ${(submittingProduct || imageCompressing) ? 'opacity-70 cursor-not-allowed' : ''}`}>
                  {submittingProduct ? 'Guardando...' : editingProductId ? 'Guardar cambios' : 'Publicar en Market'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedProduct && (
        <div
          className="fixed inset-0 z-[75] flex items-end md:items-center justify-center p-0 md:p-6 bg-black/55 backdrop-blur-sm"
          onPointerDown={(event) => handleModalBackdropClose(event, () => setSelectedProductId(''))}
          onClick={(event) => handleModalBackdropClose(event, () => setSelectedProductId(''))}
        >
          <section className={`relative z-10 w-full md:max-w-4xl max-h-[92vh] overflow-y-auto border ${borderClass} ${bgClass} rounded-t-[34px] md:rounded-2xl shadow-sm`}>
            <div className={`relative min-h-[220px] bg-gradient-to-br ${getProductVisual(selectedProduct).photoClass} border-b border-slate-200 p-6 flex items-center justify-center overflow-hidden`}>
              <ModalCloseButton onClose={() => setSelectedProductId('')} label="Cerrar detalle de la publicación" />
              <div className="absolute left-5 top-5 flex flex-wrap gap-2 pr-16 z-10">
                <span className={`px-3 py-1 rounded-full border border-slate-200 font-semibold text-xs  ${statusStyles[selectedProduct.status] || 'bg-white text-black'} shadow-sm`}>
                  {selectedProduct.status}
                </span>
                <span className="px-3 py-1 rounded-full border border-slate-200 bg-white text-black font-semibold text-xs  shadow-sm">
                  {selectedProduct.category}
                </span>
              </div>
              <ProductPhoto item={selectedProduct} large />
              <div className="absolute bottom-5 right-5 z-10 border border-slate-200 bg-white text-black rounded-2xl px-4 py-2 font-semibold text-3xl shadow-sm">
	                {formatMarketPrice(selectedProduct.price)}
              </div>
            </div>

            <div className="p-5 md:p-6">
              <div className="grid lg:grid-cols-[1fr_280px] gap-5">
                <div>
                  <p className={`text-xs font-semibold  mb-2 ${mutedClass}`}>Detalle de la publicación</p>
                  <h3 className={`text-[24px] md:text-[30px] font-semibold leading-none ${textClass}`}>{selectedProduct.name}</h3>
                  <p className={`mt-3 font-bold leading-relaxed ${mutedClass}`}>
                    {selectedProduct.description || 'Publicación creada por un estudiante dentro de Campus Market.'}
                  </p>
                  <div className="grid sm:grid-cols-3 gap-3 mt-5">
                    <div className={`border ${borderClass} ${softBgClass} rounded-2xl p-3`}>
                      <p className={`text-[11px] font-semibold  ${mutedClass}`}>Ubicacion</p>
                      <p className={`font-semibold ${textClass}`}>{selectedProduct.location}</p>
                    </div>
                    <div className={`border ${borderClass} ${softBgClass} rounded-2xl p-3`}>
                      <p className={`text-[11px] font-semibold  ${mutedClass}`}>Entrega</p>
                      <p className={`font-semibold ${textClass}`}>{selectedProduct.eta}</p>
                    </div>
                    <div className={`border ${borderClass} ${softBgClass} rounded-2xl p-3`}>
                      <p className={`text-[11px] font-semibold  ${mutedClass}`}>Stock</p>
                      <p className={`font-semibold ${textClass}`}>{selectedProduct.stock} unidades</p>
                    </div>
                  </div>
                  <button type="button" onClick={() => setSelectedSellerId(selectedProduct.seller?.id)} className={`mt-5 w-full text-left border ${borderClass} ${softBgClass} rounded-2xl p-4 hover:-translate-y-1 transition-all`}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-14 h-14 rounded-2xl border border-slate-200 bg-[#fff8df] text-black font-semibold flex items-center justify-center shadow-sm">
                          {sellerInitials(selectedProduct.seller)}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-semibold truncate ${textClass}`}>{selectedProduct.seller?.name}</p>
                          <p className={`text-xs font-bold ${mutedClass}`}>@{selectedProduct.seller?.username}</p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-slate-200 bg-[#fff8df] text-black font-semibold text-sm">
                        <Star className="w-4 h-4 fill-yellow-500 text-yellow-600" /> {selectedProduct.seller?.rating || 5}
                      </span>
                    </div>
                  </button>
                </div>

                <aside className={`border ${borderClass} ${isDarkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-4 h-fit`}>
                  <p className={`text-xs font-semibold  mb-3 ${mutedClass}`}>Acciones</p>
                  <div className={`border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fefce8]'} rounded-2xl p-3 mb-4`}>
                    <p className={`font-semibold text-sm ${textClass}`}>{selectedProduct.seller?.privacy?.contactMode || getContactModeLabel(selectedProduct.contactMode)}</p>
                    <p className={`text-xs font-bold mt-1 ${mutedClass}`}>
                      Puedes reservar primero o contactar según el modo elegido por el vendedor.
                    </p>
                  </div>

	                  {canManageProduct(selectedProduct) ? (
	                    <div className="space-y-3">
	                      <button type="button" onClick={() => openEditFlow(selectedProduct)} className="w-full border border-slate-200 bg-[#eff6ff] text-black rounded-2xl px-4 py-3 font-semibold  shadow-sm hover:-translate-y-1 transition-all inline-flex items-center justify-center gap-2">
	                        <Edit3 className="w-5 h-5" /> Editar
	                      </button>
	                      <button type="button" onClick={() => deleteProduct(selectedProduct)} className="w-full border border-slate-200 bg-[#fecaca] text-black rounded-2xl px-4 py-3 font-semibold  shadow-sm hover:-translate-y-1 transition-all inline-flex items-center justify-center gap-2">
	                        <Trash2 className="w-5 h-5" /> Eliminar
	                      </button>
                      <div className={`border ${borderClass} ${softBgClass} rounded-2xl p-3`}>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div>
                            <p className={`text-[11px] font-semibold  ${mutedClass}`}>Reservas recibidas</p>
                            <p className={`text-sm font-bold ${mutedClass}`}>Acepta, rechaza o avisa que estás yendo.</p>
                          </div>
                          <span className="shrink-0 border border-slate-200 bg-[#fff8df] text-black rounded-full px-2 py-0.5 text-xs font-semibold">
                            {selectedProduct.sellerReservations?.length || 0}
                          </span>
                        </div>
                        {!selectedProduct.sellerReservations?.length && (
                          <p className={`text-xs font-bold ${mutedClass}`}>Aún no hay reservas pendientes para esta publicación.</p>
                        )}
                        <div className="space-y-3">
                          {(selectedProduct.sellerReservations || []).map((reservation) => {
                            const busy = reservationActionIds.has(reservation.id);
                            return (
                              <div key={reservation.id} className={`border ${borderClass} ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} rounded-2xl p-3`}>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className={`font-semibold text-sm truncate ${textClass}`}>{reservation.buyer?.name || 'Comprador'}</p>
                                    <p className={`text-xs font-bold ${mutedClass}`}>@{reservation.buyer?.username || 'usuario'} · {reservation.quantity || 1} unidad(es)</p>
                                  </div>
                                  <span className="shrink-0 border border-slate-200 bg-[#eff6ff] text-black rounded-full px-2 py-0.5 text-[10px] font-semibold ">
                                    {RESERVATION_STATUS_LABELS[reservation.status] || reservation.status}
                                  </span>
                                </div>
                                {reservation.buyerLocation && (
                                  <p className={`mt-2 text-xs font-bold ${mutedClass}`}>Zona: {reservation.buyerLocation}</p>
                                )}
                                {reservation.message && (
                                  <p className={`mt-1 text-xs font-bold ${mutedClass}`}>Mensaje: {reservation.message}</p>
                                )}
                                <div className="mt-3 flex flex-wrap gap-2">
                                  {ACTIVE_RESERVATION_STATUSES.includes(reservation.status) && (
                                    <button type="button" onClick={() => openReservationChat(selectedProduct, reservation)} className={`border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#eff6ff] text-black'} rounded-xl px-3 py-1.5 font-semibold text-[11px] inline-flex items-center gap-1`}>
                                      <MessageCircle className="w-3.5 h-3.5" /> Chat
                                    </button>
                                  )}
                                  {reservation.status === 'pending' && (
                                    <>
                                      <button type="button" disabled={busy} onClick={() => updateReservationStatus(selectedProduct, reservation, 'accepted')} className="border border-slate-200 bg-[#f4fbf7] text-black rounded-xl px-3 py-1.5 font-semibold text-[11px]  disabled:opacity-60">
                                        Aceptar
                                      </button>
                                      <button type="button" disabled={busy} onClick={() => updateReservationStatus(selectedProduct, reservation, 'rejected')} className="border border-slate-200 bg-[#fecaca] text-black rounded-xl px-3 py-1.5 font-semibold text-[11px]  disabled:opacity-60">
                                        Rechazar
                                      </button>
                                    </>
                                  )}
                                  {reservation.status === 'accepted' && (
                                    <>
                                      <button type="button" disabled={busy} onClick={() => updateReservationStatus(selectedProduct, reservation, 'ready')} className="border border-slate-200 bg-[#fff8df] text-black rounded-xl px-3 py-1.5 font-semibold text-[11px]  disabled:opacity-60">
                                        Estoy yendo
                                      </button>
                                      <button type="button" disabled={busy} onClick={() => updateReservationStatus(selectedProduct, reservation, 'rejected')} className="border border-slate-200 bg-[#fecaca] text-black rounded-xl px-3 py-1.5 font-semibold text-[11px]  disabled:opacity-60">
                                        Rechazar
                                      </button>
                                    </>
                                  )}
                                  {reservation.status === 'ready' && (
                                    <button type="button" disabled={busy} onClick={() => updateReservationStatus(selectedProduct, reservation, 'delivered')} className="border border-slate-200 bg-[#5a123f] text-white rounded-xl px-3 py-1.5 font-semibold text-[11px]  disabled:opacity-60">
                                      Entregado
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
	                    </div>
	                  ) : (
	                    <div className="space-y-3">
                      {selectedProduct.myReservation && (
                        <div className={`border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fefce8]'} rounded-2xl p-3`}>
                          <p className={`text-[11px] font-semibold  ${mutedClass}`}>Tu reserva</p>
                          <p className={`font-semibold ${textClass}`}>
                            {selectedProduct.myReservation.quantity || 1} unidad(es) · {RESERVATION_STATUS_LABELS[selectedProduct.myReservation.status] || selectedProduct.myReservation.status}
                          </p>
                          {selectedProduct.myReservation.buyerLocation && (
                            <p className={`text-xs font-bold mt-1 ${mutedClass}`}>Tu zona: {selectedProduct.myReservation.buyerLocation}</p>
                          )}
                          {ACTIVE_RESERVATION_STATUSES.includes(selectedProduct.myReservation.status) && (
                            <button
                              type="button"
                              onClick={() => openReservationChat(selectedProduct, selectedProduct.myReservation)}
                              className={`mt-3 w-full border ${borderClass} ${isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-black'} rounded-xl px-3 py-2 font-semibold text-xs inline-flex items-center justify-center gap-2`}
                            >
                              <MessageCircle className="w-4 h-4" /> Chat con vendedor
                            </button>
                          )}
                        </div>
                      )}
	                      <button
                        type="button"
                        disabled={selectedProduct.stock <= 0 || reservingIds.has(selectedProduct.id)}
                        onClick={() => (
                          ACTIVE_RESERVATION_STATUSES.includes(selectedProduct.myReservationStatus)
                            ? cancelReservation(selectedProduct)
                            : openReservationFlow(selectedProduct)
                        )}
                        className={`w-full border ${borderClass} rounded-2xl px-4 py-3 font-semibold  shadow-sm ${selectedProduct.stock <= 0 ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : selectedProduct.myReservationStatus === 'pending' ? 'bg-[#fff8df] text-black' : 'bg-[#f4fbf7] text-black hover:-translate-y-1 transition-all'}`}
                      >
	                        {reservingIds.has(selectedProduct.id)
                          ? 'Enviando...'
                          : ACTIVE_RESERVATION_STATUSES.includes(selectedProduct.myReservationStatus)
                            ? selectedProduct.myReservationStatus === 'pending'
                              ? 'Cancelar reserva'
                              : RESERVATION_STATUS_LABELS[selectedProduct.myReservationStatus]
                            : `${getMarketActionLabel(selectedProduct)} ahora`}
	                      </button>
                      {canShowMarketContact(selectedProduct) && (selectedProduct.contactMode === 'whatsapp' || selectedProduct.seller?.privacy?.channels?.includes('whatsapp')) && (
                        <button type="button" onClick={() => contactSeller(selectedProduct, 'whatsapp')} className="w-full border border-slate-200 bg-[#5a123f] text-white rounded-2xl px-4 py-3 font-semibold  shadow-sm hover:-translate-y-1 transition-all inline-flex items-center justify-center gap-2">
                          <MessageCircle className="w-5 h-5" /> WhatsApp
                        </button>
                      )}
                      {canShowMarketContact(selectedProduct) && (selectedProduct.contactMode === 'discord' || selectedProduct.seller?.privacy?.channels?.includes('discord')) && (
                        <button type="button" onClick={() => contactSeller(selectedProduct, 'discord')} className={`w-full border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} rounded-2xl px-4 py-3 font-semibold  shadow-sm hover:-translate-y-1 transition-all inline-flex items-center justify-center gap-2`}>
                          <ExternalLink className="w-5 h-5" /> Discord
                        </button>
                      )}
                      {!canShowMarketContact(selectedProduct) && (
                        <p className={`text-xs font-bold ${mutedClass}`}>Reserva primero para desbloquear contacto si el vendedor no usa contacto directo.</p>
                      )}
                      {canDeleteProduct(selectedProduct) && (
                        <div className={`border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fff1f2]'} rounded-2xl p-3`}>
                          <p className={`text-[11px] font-semibold ${mutedClass}`}>Moderacion admin</p>
                          <button type="button" onClick={() => deleteProduct(selectedProduct)} className="mt-2 w-full border border-rose-200 bg-[#fecaca] text-black rounded-2xl px-4 py-3 font-semibold shadow-sm hover:-translate-y-1 transition-all inline-flex items-center justify-center gap-2">
                            <Trash2 className="w-5 h-5" /> Eliminar publicación
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {!canManageProduct(selectedProduct) && !canDeleteProduct(selectedProduct) && (
                    <div className="grid grid-cols-2 gap-2 mt-4">
                      <button type="button" onClick={() => reportProduct(selectedProduct)} className={`border ${borderClass} ${reportedProductIds.has(selectedProduct.id) ? 'bg-[#fecaca] text-black' : `${softBgClass} ${textClass}`} rounded-xl px-3 py-2 font-semibold text-xs  inline-flex items-center justify-center gap-1`}>
                        <Flag className="w-4 h-4" /> Reportar
                      </button>
                      <button type="button" onClick={() => blockSeller(selectedProduct.seller)} className={`border ${borderClass} ${softBgClass} ${textClass} rounded-xl px-3 py-2 font-semibold text-xs  inline-flex items-center justify-center gap-1`}>
                        <Ban className="w-4 h-4" /> Ocultar
                      </button>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </section>
        </div>
      )}

      {reservationProduct && (
        <div
          className="fixed inset-0 z-[85] flex items-end md:items-center justify-center p-0 md:p-6 bg-black/55 backdrop-blur-sm"
          onPointerDown={(event) => handleModalBackdropClose(event, closeReservationFlow)}
          onClick={(event) => handleModalBackdropClose(event, closeReservationFlow)}
        >
          <section className={`relative z-10 w-full md:max-w-xl max-h-[92vh] overflow-y-auto border ${borderClass} ${bgClass} rounded-t-[34px] md:rounded-2xl shadow-sm`}>
            <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#a7f3d0] via-[#fef08a] to-[#bfdbfe] p-5 text-black">
              <ModalCloseButton onClose={closeReservationFlow} label="Cerrar reserva" />
              <div className="relative z-10 pr-14">
                <p className="text-xs font-semibold  mb-2 inline-flex items-center gap-2">
                  <BadgeCheck className="w-4 h-4" /> {getMarketActionLabel(reservationProduct).toLowerCase()} rápido
                </p>
                <h3 className="text-[24px] font-semibold leading-none">{reservationProduct.name}</h3>
                <p className="mt-2 text-sm font-bold">
                  Dile al vendedor cuántos quieres y por dónde estás para coordinar más rápido.
                </p>
              </div>
            </div>

            <form onSubmit={submitReservation} className="p-5 space-y-4">
              <div className={`grid grid-cols-[120px_1fr] gap-3 border ${borderClass} ${softBgClass} rounded-2xl p-4`}>
                <label>
                  <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Cantidad</span>
                  <input
                    type="number"
                    min="1"
                    max={Math.min(reservationProduct.stock, 50)}
                    value={reservationForm.quantity}
                    onChange={(event) => setReservationForm((prev) => ({ ...prev, quantity: event.target.value.replace(/[^\d]/g, '').slice(0, 2) }))}
                    className={`w-full p-3 border ${borderClass} rounded-2xl font-semibold text-center ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
                  />
                </label>
                <div>
                  <p className={`text-xs font-semibold  mb-1 ${textClass}`}>Resumen</p>
                  <div className={`min-h-[52px] border ${borderClass} rounded-2xl px-3 py-2 ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}>
                    <p className="font-semibold">{reservationForm.quantity || 1} x {reservationProduct.name}</p>
                    <p className={`text-xs font-bold ${mutedClass}`}>Stock visible: {reservationProduct.stock}</p>
                  </div>
                </div>
              </div>

              <label className="block">
                <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>¿Dónde estás? opcional</span>
                <input
                  value={reservationForm.buyerLocation}
                  onChange={(event) => setReservationForm((prev) => ({ ...prev, buyerLocation: event.target.value.slice(0, 140) }))}
                  placeholder="Patio central, puerta de biblioteca, pabellón..."
                  className={`w-full p-3 border ${borderClass} rounded-2xl font-bold ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`}
                />
              </label>

              <label className="block">
                <span className={`block text-xs font-semibold  mb-1 ${textClass}`}>Mensaje opcional</span>
                <textarea
                  value={reservationForm.message}
                  onChange={(event) => setReservationForm((prev) => ({ ...prev, message: event.target.value.slice(0, 280) }))}
                  rows={3}
                  placeholder="Ej: guárdame dos, estoy saliendo de clase..."
                  className={`w-full p-3 border ${borderClass} rounded-2xl font-bold resize-none ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-[#fdfbf7] text-black'}`}
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={closeReservationFlow} className={`border ${borderClass} ${bgClass} ${textClass} rounded-2xl px-4 py-3 font-semibold  shadow-sm`}>
                  Cancelar
                </button>
                <button type="submit" disabled={reservingIds.has(reservationProduct.id)} className="border border-slate-200 bg-[#f4fbf7] text-black rounded-2xl px-4 py-3 font-semibold  shadow-sm hover:-translate-y-1 transition-all disabled:opacity-60">
                  {reservingIds.has(reservationProduct.id) ? 'Enviando...' : `Enviar ${getMarketActionLabel(reservationProduct).toLowerCase()}`}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {chatContext && (
        <div
          className="fixed inset-0 z-[90] flex items-end md:items-center justify-center p-0 md:p-6 bg-black/55 backdrop-blur-sm"
          onPointerDown={(event) => handleModalBackdropClose(event, closeReservationChat)}
          onClick={(event) => handleModalBackdropClose(event, closeReservationChat)}
        >
          <section className={`relative z-10 w-full md:max-w-xl max-h-[92vh] border ${borderClass} ${bgClass} rounded-t-[34px] md:rounded-2xl shadow-sm overflow-hidden flex flex-col`}>
            <div className={`relative border-b ${borderClass} ${isDarkMode ? 'bg-zinc-950' : 'bg-[#fffaf0]'} p-5 pr-16`}>
              <ModalCloseButton onClose={closeReservationChat} label="Cerrar chat" />
              <p className={`text-xs font-semibold mb-2 ${mutedClass}`}>Chat interno de Campus Market</p>
              <h3 className={`text-xl font-semibold leading-tight ${textClass}`}>{chatContext.productName}</h3>
              <p className={`mt-1 text-sm font-bold ${mutedClass}`}>Conversas con {chatContext.otherName} sobre esta reserva.</p>
            </div>

            <div className={`min-h-[260px] max-h-[48vh] overflow-y-auto p-4 space-y-3 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
              {chatLoading && (
                <p className={`text-sm font-semibold text-center ${mutedClass}`}>Cargando mensajes...</p>
              )}
              {!chatLoading && chatMessages.length === 0 && (
                <div className={`border ${borderClass} border-dashed rounded-2xl p-4 text-center ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fdfbf7]'}`}>
                  <MessageCircle className={`w-8 h-8 mx-auto mb-2 ${mutedClass}`} />
                  <p className={`text-sm font-semibold ${textClass}`}>Aún no hay mensajes.</p>
                  <p className={`text-xs font-bold mt-1 ${mutedClass}`}>Coordina cantidad, punto de encuentro o tiempo de entrega.</p>
                </div>
              )}
              {chatMessages.map((message) => {
                const sentAt = message.createdAt ? new Date(message.createdAt) : null;
                return (
                  <div key={message.id} className={`flex ${message.isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[82%] rounded-2xl border ${borderClass} px-3 py-2 ${
                      message.isMine
                        ? 'bg-[#5a123f] text-white'
                        : isDarkMode
                          ? 'bg-zinc-800 text-white'
                          : 'bg-[#fdfbf7] text-black'
                    }`}>
                      {!message.isMine && (
                        <p className={`text-[10px] font-semibold mb-1 ${isDarkMode ? 'text-zinc-300' : 'text-slate-500'}`}>
                          {message.sender?.name || message.sender?.username || 'Usuario'}
                        </p>
                      )}
                      <p className="text-sm font-semibold whitespace-pre-wrap break-words">{message.content}</p>
                      <p className={`mt-1 text-[10px] font-semibold text-right ${message.isMine ? 'text-white/70' : mutedClass}`}>
                        {sentAt && !Number.isNaN(sentAt.getTime()) ? sentAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={sendChatMessage} className={`border-t ${borderClass} ${bgClass} p-4`}>
              {chatError && (
                <p className="mb-3 rounded-xl border border-red-200 bg-[#fecaca] px-3 py-2 text-xs font-semibold text-black">{chatError}</p>
              )}
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <textarea
                  value={chatText}
                  onChange={(event) => setChatText(event.target.value.slice(0, 700))}
                  rows={2}
                  placeholder="Escribe un mensaje para coordinar..."
                  className={`min-h-[52px] resize-none rounded-2xl border ${borderClass} px-3 py-2 text-sm font-semibold outline-none ${isDarkMode ? 'bg-zinc-800 text-white placeholder:text-zinc-500' : 'bg-[#fdfbf7] text-black placeholder:text-slate-500'}`}
                />
                <button
                  type="submit"
                  disabled={chatSending || !chatText.trim()}
                  className={`h-[52px] w-[52px] rounded-2xl border ${borderClass} bg-[#5a123f] text-white inline-flex items-center justify-center shadow-sm disabled:opacity-50`}
                  aria-label="Enviar mensaje"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <p className={`mt-2 text-[11px] font-bold ${mutedClass}`}>{chatText.length}/700</p>
            </form>
          </section>
        </div>
      )}

      {selectedSeller && (
        <div
          className="fixed inset-0 z-[80] flex items-end md:items-center justify-center p-0 md:p-6 bg-black/55 backdrop-blur-sm"
          onPointerDown={(event) => handleModalBackdropClose(event, () => setSelectedSellerId(''))}
          onClick={(event) => handleModalBackdropClose(event, () => setSelectedSellerId(''))}
        >
          <section className={`relative z-10 w-full md:max-w-3xl max-h-[92vh] overflow-y-auto border ${borderClass} ${bgClass} rounded-t-[34px] md:rounded-2xl shadow-sm`}>
            <div className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-br from-[#fef08a] via-[#a7f3d0] to-[#bfdbfe] p-5 md:p-6 text-black">
              <ModalCloseButton onClose={() => setSelectedSellerId('')} label="Cerrar perfil del vendedor" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-end gap-4 pr-14">
                <div className="w-20 h-20 rounded-[24px] border border-slate-200 bg-white flex items-center justify-center text-2xl font-semibold shadow-sm rotate-[-2deg]">
                  {sellerInitials(selectedSeller)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-white text-black font-semibold text-xs ">
                      <UserRound className="w-4 h-4" /> Vendedor campus
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-slate-200 bg-[#f4fbf7] text-black font-semibold text-xs ">
                      <ShieldCheck className="w-4 h-4" /> Estudiante Sherly
                    </span>
                  </div>
                  <h3 className="text-[24px] md:text-[30px] font-semibold leading-none">{selectedSeller.name}</h3>
                  <p className="font-semibold text-sm mt-1">@{selectedSeller.username} · {selectedSeller.faculty || 'Campus'}</p>
                </div>
              </div>
            </div>

            <div className="p-5 md:p-6">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                  <p className={`text-xs font-semibold  ${mutedClass}`}>Ofertas del vendedor</p>
                  <h4 className={`text-2xl font-semibold ${textClass}`}>Publicaciones activas</h4>
                </div>
                <span className={`shrink-0 border ${borderClass} ${softBgClass} ${textClass} rounded-full px-3 py-1 font-semibold text-sm`}>
                  {selectedSellerProducts.length}
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {selectedSellerProducts.map((product) => (
                  <button key={product.id} type="button" onClick={() => { setSelectedSellerId(''); setSelectedProductId(product.id); }} className={`text-left border ${borderClass} ${softBgClass} rounded-2xl p-3 hover:-translate-y-1 transition-all`}>
                    <div className="flex gap-3 items-center">
                      <div className={`relative w-16 h-16 rounded-2xl border border-slate-200 bg-gradient-to-br ${getProductVisual(product).photoClass} flex items-center justify-center text-3xl overflow-hidden`}>
                        {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" /> : getProductVisual(product).emoji}
                      </div>
                      <div className="min-w-0">
                        <p className={`font-semibold truncate ${textClass}`}>{product.name}</p>
                        <p className={`text-xs font-bold ${mutedClass}`}>{product.location}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="font-semibold text-black bg-[#fff8df] border border-slate-200 rounded-full px-2 py-0.5 text-xs">
	                            {formatMarketPrice(product.price)}
                          </span>
                          <span className={`font-semibold border border-slate-200 rounded-full px-2 py-0.5 text-xs ${statusStyles[product.status] || 'bg-white text-black'}`}>
                            {product.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className={`mt-5 border ${borderClass} ${isDarkMode ? 'bg-zinc-800' : 'bg-[#fefce8]'} rounded-2xl p-3`}>
                <p className={`text-xs font-bold ${mutedClass}`}>
                  Para evitar spam, contacta desde cada publicación y respeta el modo elegido por el vendedor.
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

