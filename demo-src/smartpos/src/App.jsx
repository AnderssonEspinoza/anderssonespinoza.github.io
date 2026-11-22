import React, { useMemo, useState, useEffect } from 'react';
import { db, collection, onSnapshot, doc, updateDoc, addDoc, deleteDoc, getDoc, setDoc, runTransaction, callGeminiAPI } from './local-store';
import {
  Store, Home, Wallet, BookOpen, Package, Plus, Search, Mic,
  User, X, ChevronRight, TrendingUp, TrendingDown, Clock, LogOut, ArrowLeft, MessageCircle, Lock, Sparkles, Loader2
} from 'lucide-react';


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte va en el archivo `firebase.js` en la carpeta `src/services/`
// -----------------------------------------------------------------------------
const appId = 'demo';
function formatName(value = '') {
  const clean = value.trim().replace(/\s+/g, ' ');
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

function findCustomerByName(fiados = [], customerName = '') {
  const target = customerName.trim().toLowerCase();
  if (!target) return null;
  return fiados.find((f) => (f.customerName || '').trim().toLowerCase() === target) || null;
}

function safeAmount(value) {
  const numeric = Number.parseFloat(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function normalizeText(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

function customerDocIdFromName(customerName = '') {
  const base = normalizeText(customerName).replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, '-');
  return base || 'cliente-sin-nombre';
}

function getPeruDayKey(dateLike) {
  const date = dateLike ? new Date(dateLike) : new Date();
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(date);
}

async function commitLedgerMovement({
  fiados = [],
  customerName = '',
  deltaOwed = 0,
  deltaEnvases = 0,
  garantia = 0,
  historyType = '',
  historyNote = '',
  historyAmount = 0,
  profileName = '',
  cajaEntries = []
}) {
  const nowIso = new Date().toISOString();
  const customerLabel = formatName(customerName);
  await runTransaction(db, async (tx) => {
    if (customerLabel) {
      const existingCustomer = findCustomerByName(fiados, customerLabel);
      const customerRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'fiados',
        existingCustomer?.id || customerDocIdFromName(customerLabel)
      );
      const customerSnap = await tx.get(customerRef);
      const currentOwed = Number(customerSnap.data()?.totalOwed) || 0;
      const currentEnvases = Number(customerSnap.data()?.envasesOwed) || 0;

      tx.set(customerRef, {
        customerName: customerLabel,
        totalOwed: currentOwed + deltaOwed - garantia,
        envasesOwed: currentEnvases + deltaEnvases,
        updatedAt: nowIso,
        ...(customerSnap.exists() ? {} : { createdAt: nowIso })
      }, { merge: true });

      if (historyType || historyAmount !== 0 || deltaEnvases !== 0 || garantia !== 0) {
        const historyRef = doc(collection(customerRef, 'history'));
        tx.set(historyRef, {
          amount: historyAmount,
          type: historyType || 'envase',
          note: historyNote || 'Movimiento registrado',
          envasesDelta: deltaEnvases,
          garantia,
          date: nowIso,
          dayKey: getPeruDayKey(nowIso),
          registeredBy: profileName
        });
      }
    }

    for (const entry of cajaEntries) {
      if (!entry || Number(entry.amount) <= 0) continue;
      const cajaRef = doc(collection(db, 'artifacts', appId, 'public', 'data', 'caja'));
      tx.set(cajaRef, {
        amount: Number(entry.amount),
        type: entry.type,
        note: entry.note || (entry.type === 'ingreso' ? 'Venta' : 'Gasto'),
        date: nowIso,
        dayKey: getPeruDayKey(nowIso),
        registeredBy: profileName
      });
    }
  });
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`gemini.js`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte va en el archivo `useVoiceRecognition.js` en la carpeta `src/hooks/`
// -----------------------------------------------------------------------------
function useVoiceRecognition(onResult) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');

  const listen = (e) => {
    if(e) e.preventDefault();
    setError('');
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Tu navegador no soporta dictado por voz. Puedes escribir manualmente.');
      return;
    }
    
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'es-PE';
      
      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        onResult(event.results[0][0].transcript);
        setError('');
        setIsListening(false);
      };
      recognition.onerror = (e) => {
        setIsListening(false);
        console.error("Error del micrófono:", e.error);
        setError('No se pudo captar el audio. Intenta de nuevo o escribe manualmente.');
      };
      recognition.onend = () => setIsListening(false);
      
      recognition.start();
    } catch(err) {
      setIsListening(false);
      console.error(err);
      setError('No se pudo iniciar el micrófono en este dispositivo.');
    }
  };

  return { isListening, listen, error };
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`useVoiceRecognition.js`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte es el componente principal que se queda en `src/App.jsx`
// -----------------------------------------------------------------------------
export default function App() {
  const profileName = 'Visitante demo';
  const [activeTab, setActiveTab] = useState('home');
  const [loadingMsg, setLoadingMsg] = useState('');

  const [products, setProducts] = useState([]);
  const [fiados, setFiados] = useState([]);
  const [caja, setCaja] = useState([]);
  const [smartResult, setSmartResult] = useState(null);
  const [dataError, setDataError] = useState('');
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    const unsubProducts = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'products'),
      (snapshot) => {
        setDataError('');
        setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.name.localeCompare(b.name)));
      },
      () => setDataError('No se pudo sincronizar productos. Revisa tu conexión o permisos.')
    );

    const unsubFiados = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'fiados'),
      (snapshot) => {
        setDataError('');
        setFiados(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.customerName.localeCompare(b.customerName)));
      },
      () => setDataError('No se pudo sincronizar fiados. Revisa tu conexión o permisos.')
    );

    const unsubCaja = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'caja'),
      (snapshot) => {
        setDataError('');
        setCaja(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.date) - new Date(a.date)));
      },
      () => setDataError('No se pudo sincronizar caja. Revisa tu conexión o permisos.')
    );

    return () => { unsubProducts(); unsubFiados(); unsubCaja(); };
  }, []);

  const handleLogout = () => { location.href = '../../index.html#portfolios'; };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans pb-24 selection:bg-emerald-200">
      <main className="max-w-md mx-auto min-h-screen relative">
        {activeTab === 'home' && (
          <HomeView 
            fiados={fiados} 
            caja={caja} 
            onNavigate={setActiveTab} 
            profileName={profileName} 
            onLogout={() => setIsLogoutConfirmOpen(true)} 
            onSmartAction={setSmartResult}
          />
        )}
        {activeTab === 'caja' && (
          <CajaView 
            caja={caja} 
            fiados={fiados}
            profileName={profileName} 
          />
        )}
        {activeTab === 'fiados' && (
          <FiadosView 
            fiados={fiados} 
            profileName={profileName} 
          />
        )}
        {activeTab === 'products' && (
          <ProductsView 
            products={products} 
          />
        )}
      </main>

      <nav className="fixed bottom-0 w-full bg-white border-t border-gray-100 z-20 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.03)]">
        <div className="max-w-md mx-auto flex justify-around items-center px-4 py-2">
          <NavItem 
            icon={<Home size={24} />} 
            label="Inicio" 
            isActive={activeTab === 'home'} 
            onClick={() => setActiveTab('home')} 
          />
          <NavItem 
            icon={<Wallet size={24} />} 
            label="Caja" 
            isActive={activeTab === 'caja'} 
            onClick={() => setActiveTab('caja')} 
          />
          <NavItem 
            icon={<BookOpen size={24} />} 
            label="Fiados" 
            isActive={activeTab === 'fiados'} 
            onClick={() => setActiveTab('fiados')} 
          />
          <NavItem 
            icon={<Package size={24} />} 
            label="Precios" 
            isActive={activeTab === 'products'} 
            onClick={() => setActiveTab('products')} 
          />
        </div>
      </nav>

      {dataError && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 w-[92%] max-w-md bg-rose-50 text-rose-700 border border-rose-200 rounded-xl px-4 py-2 text-sm font-semibold z-30">
          {dataError}
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE LA IA */}
      {smartResult && (
        <SmartConfirmModal 
          aiData={smartResult} 
          fiados={fiados} 
          products={products}
          profileName={profileName} 
          onClose={() => setSmartResult(null)} 
        />
      )}

      {isLogoutConfirmOpen && (
        <Modal overlay onClose={() => setIsLogoutConfirmOpen(false)} title="Cambiar de usuario">
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Se cerrará el acceso en este celular para este usuario. ¿Deseas continuar?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsLogoutConfirmOpen(false)}
                className="w-full py-3 rounded-xl bg-gray-100 text-gray-700 font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-3 rounded-xl bg-rose-500 text-white font-bold"
              >
                Sí, salir
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`App.jsx`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte va en el archivo `SmartConfirmModal.jsx` en la carpeta `src/components/`
// -----------------------------------------------------------------------------
function SmartConfirmModal({ aiData, fiados, products, profileName, onClose }) {
  const [intent, setIntent] = useState(aiData.intent || 'desconocido');
  const [customerName, setCustomerName] = useState(aiData.customerName || '');
  const [amount, setAmount] = useState(aiData.amount || '');
  const [detail, setDetail] = useState(aiData.detail || '');
  const [envasesDelta, setEnvasesDelta] = useState(aiData.envasesDelta || 0);
  const [garantia, setGarantia] = useState(aiData.garantia || 0);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const existingCustomer = useMemo(
    () => findCustomerByName(fiados, customerName),
    [fiados, customerName]
  );
  const existingProduct = useMemo(
    () => products?.find(p => p.name.toLowerCase() === detail.toLowerCase()),
    [products, detail]
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if ((!amount || Number(amount) < 0) && envasesDelta === 0 && garantia === 0) {
      setFormError("Debes ingresar un monto, envases o una garantía.");
      return;
    }
    setLoading(true);

    const valAmount = safeAmount(amount);
    const valGarantia = safeAmount(garantia);

    try {
      if (intent === 'producto') {
        if (!detail.trim()) { 
          setFormError("Falta el nombre del producto"); 
          setLoading(false); 
          return; 
        }
        const productName = formatName(detail);
        const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
        const productData = { 
          name: productName, 
          price: valAmount, 
          updatedAt: new Date().toISOString() 
        };

        if (existingProduct) {
          await updateDoc(doc(colRef, existingProduct.id), productData);
        } else { 
          productData.cost = 0; 
          await addDoc(colRef, productData); 
        }
      }
      else {
        if ((intent === 'fiado' || intent === 'abono') || envasesDelta !== 0 || valGarantia !== 0) {
          if (!customerName.trim()) {
           setFormError("Debes especificar el nombre del cliente para registrar deudas, botellas o garantías.");
           setLoading(false); 
           return;
          }
        }

        let cajaIngreso = 0;
        let cajaGasto = 0;

        if (intent === 'venta' || intent === 'abono') cajaIngreso += valAmount;
        if (intent === 'gasto') cajaGasto += valAmount;

        if (valGarantia > 0) cajaIngreso += valGarantia;
        if (valGarantia < 0) cajaGasto += Math.abs(valGarantia);

        await commitLedgerMovement({
          fiados,
          customerName,
          deltaOwed: intent === 'fiado' ? valAmount : intent === 'abono' ? -valAmount : 0,
          deltaEnvases: envasesDelta,
          garantia: valGarantia,
          historyType: intent === 'fiado' ? 'debt' : (intent === 'abono' ? 'payment' : 'envase'),
          historyNote: detail.trim() || 'Movimiento registrado',
          historyAmount: (intent === 'fiado' || intent === 'abono') ? valAmount : 0,
          profileName,
          cajaEntries: [
            cajaIngreso > 0 ? {
              amount: cajaIngreso,
              type: 'ingreso',
              note: detail.trim() + (intent === 'abono' && customerName ? ` (Abono de ${customerName})` : '') + (valGarantia > 0 ? ` (Inc. Garantía)` : '')
            } : null,
            cajaGasto > 0 ? {
              amount: cajaGasto,
              type: 'gasto',
              note: detail.trim() + (valGarantia < 0 ? ' (Devolución de Garantía)' : '')
            } : null
          ]
        });
      }
      onClose();
    } catch { 
      setFormError("Ocurrió un error al guardar.");
    }
    setLoading(false);
  };

  const isDebtOrPayment = intent === 'fiado' || intent === 'abono';
  const isProduct = intent === 'producto';

  return (
    <Modal overlay onClose={onClose} title="✨ Revisar y Guardar">
      <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl mb-5 flex gap-3 items-start">
        <Sparkles className="text-indigo-500 mt-0.5 flex-shrink-0" size={20} />
        <div>
          <p className="text-xs font-bold text-indigo-700 uppercase tracking-wide mb-1">Lo que analicé:</p>
          <p className="text-sm text-indigo-900 font-medium italic">"{aiData.originalText}"</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div className="grid grid-cols-3 gap-2 mb-2">
           <button 
             type="button" 
             onClick={() => setIntent('venta')} 
             className={`py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${intent === 'venta' || intent === 'gasto' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
           >
             Caja
           </button>
           <button 
             type="button" 
             onClick={() => setIntent('fiado')} 
             className={`py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${isDebtOrPayment ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
           >
             Fiados
           </button>
           <button 
             type="button" 
             onClick={() => setIntent('producto')} 
             className={`py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${isProduct ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}
           >
             Catálogo
           </button>
        </div>

        {!isProduct && (
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">Cliente (Opcional en Ventas)</label>
            <input 
              type="text" 
              value={customerName} 
              onChange={e => setCustomerName(e.target.value)} 
              required={intent === 'fiado' || intent === 'abono' || envasesDelta !== 0 || garantia !== 0} 
              className="w-full p-3 rounded-xl bg-white border border-gray-200 focus:border-indigo-500 font-bold text-gray-900 outline-none placeholder-gray-300" 
              placeholder="Ej. Ana (Requerido si debe envase)" 
            />
            {customerName && !existingCustomer && (
              <p className="text-xs text-amber-600 font-bold mt-1">⚠️ Se creará como cliente nuevo.</p>
            )}
            {existingCustomer && (
              <p className="text-xs text-emerald-600 font-bold mt-1">✓ Cliente registrado.</p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-1">
            <label className="block text-sm font-semibold text-gray-600 mb-1">
              {isProduct ? 'Precio de Venta' : 'Monto S/'}
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-bold text-gray-400">S/</span>
              <input 
                type="number" 
                step="0.01" 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                required={(envasesDelta === 0 && garantia === 0)} 
                className="w-full py-3 pl-8 pr-3 rounded-xl bg-white border border-gray-200 focus:border-indigo-500 font-black text-xl text-gray-900 outline-none" 
              />
            </div>
          </div>
          <div className="col-span-1">
             <label className="block text-sm font-semibold text-gray-600 mb-1">Acción / Tipo</label>
             <select 
               value={intent} 
               onChange={e => setIntent(e.target.value)} 
               className="w-full p-3 rounded-xl bg-white border border-gray-200 focus:border-indigo-500 font-bold text-gray-700 outline-none"
             >
                <option value="fiado">Dar Fiado (-)</option>
                <option value="abono">Recibir Abono (+)</option>
                <option value="venta">Venta Caja (+)</option>
                <option value="gasto">Gasto Caja (-)</option>
                <option value="producto">Catálogo (+)</option>
             </select>
          </div>
        </div>

        {!isProduct && (
          <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
            <div>
               <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Envases (🍾)</label>
               <div className="flex gap-1 items-center bg-white border border-gray-200 rounded-xl p-1">
                 <button type="button" onClick={() => setEnvasesDelta(prev => prev - 1)} className="flex-1 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[10px] sm:text-xs active:bg-emerald-100">- Devuelve</button>
                 <input type="number" value={envasesDelta} onChange={e => setEnvasesDelta(parseInt(e.target.value)||0)} className="w-8 h-8 bg-transparent font-black text-center text-sm text-gray-900 outline-none p-0" placeholder="0" />
                 <button type="button" onClick={() => setEnvasesDelta(prev => prev + 1)} className="flex-1 h-8 rounded-lg bg-rose-50 text-rose-700 font-bold text-[10px] sm:text-xs active:bg-rose-100">+ Debe</button>
               </div>
            </div>
            <div>
               <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Garantía S/</label>
               <div className="flex gap-1 items-center bg-white border border-gray-200 rounded-xl p-1">
                 <button type="button" onClick={() => setGarantia(prev => prev - 1)} className="flex-1 h-8 rounded-lg bg-rose-50 text-rose-700 font-bold text-[10px] sm:text-xs active:bg-rose-100">- Damos</button>
                 <input type="number" step="0.5" value={garantia} onChange={e => setGarantia(safeAmount(e.target.value))} className="w-10 h-8 bg-transparent font-black text-center text-sm text-gray-900 outline-none p-0" placeholder="0" />
                 <button type="button" onClick={() => setGarantia(prev => prev + 1)} className="flex-1 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[10px] sm:text-xs active:bg-emerald-100">+ Deja</button>
               </div>
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-1">
            {isProduct ? 'Nombre del Producto' : 'Detalle / Nota'}
          </label>
          <input 
            type="text" 
            value={detail} 
            onChange={e => setDetail(e.target.value)} 
            className="w-full p-3 rounded-xl bg-white border border-gray-200 focus:border-indigo-500 font-medium text-gray-900 outline-none" 
            placeholder={isProduct ? "Ej. Arroz paisana" : "Ej. Gaseosa inka"} 
          />
          {isProduct && existingProduct && (
            <p className="text-xs text-blue-600 font-bold mt-1">ℹ️ Ya existe. Se actualizará su precio a S/ {amount}.</p>
          )}
        </div>

        {formError && (
          <p className="text-rose-500 text-sm font-bold text-center mt-2">{formError}</p>
        )}

        <button 
          type="submit" 
          disabled={loading} 
          className={`w-full text-white font-bold py-4 rounded-xl text-lg mt-4 transition-all shadow-sm ${isProduct ? 'bg-blue-600 hover:bg-blue-700' : 'bg-indigo-600 hover:bg-indigo-700'} active:scale-[0.98]`}
        >
          {loading ? 'Guardando...' : (isProduct ? 'Guardar Precio' : 'Confirmar y Guardar')}
        </button>
      </form>
    </Modal>
  );
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`SmartConfirmModal.jsx`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte va en el archivo `LoginView.jsx` en la carpeta `src/views/`
// -----------------------------------------------------------------------------
function HomeView({ fiados, caja, onNavigate, profileName, onLogout, onSmartAction }) {
  const [quickAddType, setQuickAddType] = useState(null);
  const [isThinking, setIsThinking] = useState(false);
  const [aiError, setAiError] = useState('');
  const [manualInstruction, setManualInstruction] = useState('');

  const processInstruction = async (text) => {
    if (!text.trim()) return;
    setAiError('');
    setIsThinking(true);
    try {
      const parsed = await callGeminiAPI(text);
      onSmartAction({ ...parsed, originalText: text });
      setManualInstruction('');
    } catch (err) {
      setAiError(err.message || 'No se pudo analizar la instrucción.');
    }
    setIsThinking(false);
  };

  const { isListening, listen, error } = useVoiceRecognition(async (text) => {
    await processInstruction(text);
  });

  const totalFiado = useMemo(
    () => fiados.reduce((sum, f) => sum + (Number(f.totalOwed) || 0), 0),
    [fiados]
  );
  const clientesDeudores = useMemo(
    () => fiados.filter((f) => f.totalOwed > 0).length,
    [fiados]
  );
  const totalEnvases = useMemo(
    () => fiados.reduce((sum, f) => sum + (Number(f.envasesOwed) || 0), 0),
    [fiados]
  );
  const cajaHoy = useMemo(() => {
    const todayKey = getPeruDayKey();
    return caja.filter((c) => getPeruDayKey(c.date) === todayKey);
  }, [caja]);
  const balanceCajaHoy = useMemo(
    () => cajaHoy.reduce((sum, c) => c.type === 'ingreso' ? sum + Number(c.amount) : sum - Number(c.amount), 0),
    [cajaHoy]
  );
  const ingresosHoy = useMemo(
    () => cajaHoy.filter((c) => c.type === 'ingreso').reduce((sum, c) => sum + Number(c.amount), 0),
    [cajaHoy]
  );

  return (
    <div className="pb-8">
      <div className="bg-emerald-700 pt-10 pb-20 px-6 rounded-b-[2rem] shadow-sm relative">
        <div className="flex justify-between items-center relative z-10">
          <div>
            <p className="text-emerald-100 text-sm font-medium">Bienvenida,</p>
            <h1 className="text-2xl font-bold text-white">{profileName}</h1>
          </div>
          <button onClick={onLogout} className="bg-white/10 p-2.5 rounded-full text-white hover:bg-white/20 transition-colors" title="Cerrar sesión">
            <LogOut size={20} />
          </button>
        </div>
      </div>

      <div className="px-6 -mt-12 space-y-6 relative z-10">
        <button 
          onClick={listen} 
          disabled={isListening || isThinking} 
          className={`w-full relative overflow-hidden rounded-2xl p-5 shadow-lg border transition-all duration-300 transform active:scale-[0.98] ${isListening ? 'bg-red-500 border-red-400 text-white animate-pulse' : isThinking ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-gradient-to-r from-indigo-500 to-purple-600 border-indigo-400 text-white hover:shadow-indigo-200'}`}
        >
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-3 rounded-full backdrop-blur-sm">
                {isThinking ? <Loader2 size={28} className="animate-spin" /> : <Mic size={28} />}
              </div>
              <div className="text-left">
                <h3 className="font-black text-lg flex items-center gap-1">
                  {isListening ? 'Escuchando...' : isThinking ? 'Analizando orden...' : 'Asistente · Simulación local'} 
                  {!isListening && !isThinking && <Sparkles size={18} className="text-amber-300" />}
                </h3>
                <p className="text-white/80 text-xs font-medium mt-0.5">Ej: "Fiado a Ana por 20"</p>
              </div>
            </div>
          </div>
        </button>
        
        {error && <p className="text-red-500 text-center text-sm font-bold">{error}</p>}
        {aiError && <p className="text-rose-600 text-center text-sm font-bold">{aiError}</p>}

        <div className="bg-white rounded-2xl border border-gray-200 p-3 shadow-sm">
          <div className="flex gap-2">
            <input
              type="text"
              value={manualInstruction}
              onChange={(e) => setManualInstruction(e.target.value)}
              placeholder="O escribe la orden aquí..."
              className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-indigo-400"
            />
            <button
              type="button"
              disabled={isThinking || !manualInstruction.trim()}
              onClick={() => processInstruction(manualInstruction)}
              className="px-3 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm disabled:opacity-40"
            >
              Analizar
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
          <div className="flex justify-between items-center mb-1">
            <h2 className="text-sm font-semibold text-gray-500 flex items-center gap-2">
              <Wallet size={18} className="text-emerald-500" /> Dinero en Caja (Hoy)
            </h2>
          </div>
          <p className="text-4xl font-black text-gray-900 tracking-tight my-2 whitespace-nowrap">
            S/ {balanceCajaHoy.toFixed(2)}
          </p>
          <div className="pt-3 mt-3 border-t border-gray-50 flex items-center text-sm font-medium text-gray-500">
            <TrendingUp size={16} className="text-emerald-500 mr-1.5" /> Ingresos hoy: <span className="text-gray-900 ml-1 whitespace-nowrap">S/ {ingresosHoy.toFixed(2)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={() => setQuickAddType('venta')} 
            className="bg-white border border-emerald-100 p-4 rounded-2xl flex flex-col items-start gap-3 active:bg-emerald-50 transition-colors shadow-sm group"
          >
            <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-600 group-active:bg-emerald-100">
              <TrendingUp size={24} />
            </div>
            <div className="text-left">
              <span className="block font-bold text-gray-900">Venta Manual</span>
              <span className="text-xs text-gray-500 font-medium">Registrar ingreso</span>
            </div>
          </button>
          <button 
            onClick={() => onNavigate('fiados')} 
            className="bg-white border border-amber-100 p-4 rounded-2xl flex flex-col items-start gap-3 active:bg-amber-50 transition-colors shadow-sm group"
          >
            <div className="bg-amber-50 p-2.5 rounded-xl text-amber-600 group-active:bg-amber-100">
              <BookOpen size={24} />
            </div>
            <div className="text-left">
              <span className="block font-bold text-gray-900">Fiados</span>
              <span className="text-xs text-gray-500 font-medium">Anotar cuenta</span>
            </div>
          </button>
        </div>

        <div 
          onClick={() => onNavigate('fiados')} 
          className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex justify-between items-center cursor-pointer active:bg-gray-50 transition-colors"
        >
          <div>
            <h3 className="text-base font-bold text-gray-800">Cuentas por Cobrar</h3>
            <p className="text-sm text-gray-500 font-medium mt-0.5">{clientesDeudores} clientes activos</p>
          </div>
          <div className="text-right flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
              <p className="text-2xl font-black text-amber-600 whitespace-nowrap">S/ {totalFiado.toFixed(2)}</p>
              <ChevronRight size={20} className="text-gray-300 flex-shrink-0" />
            </div>
            {totalEnvases > 0 && (
              <div className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                🍾 {totalEnvases} envases en calle
              </div>
            )}
          </div>
        </div>
      </div>
      
      {quickAddType === 'venta' && (
        <CajaModal 
          type="ingreso" 
          profileName={profileName} 
          fiados={fiados}
          onClose={() => setQuickAddType(null)} 
        />
      )}
    </div>
  );
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`HomeView.jsx`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte va en el archivo `CajaView.jsx` en la carpeta `src/views/`
// (Incluye CajaView y CajaModal)
// -----------------------------------------------------------------------------
function CajaView({ caja, profileName, fiados }) {
  const [isAdding, setIsAdding] = useState(false);
  const [transactionType, setTransactionType] = useState('ingreso');
  const [viewMode, setViewMode] = useState('today');

  const cajaHoy = useMemo(() => {
    const todayKey = getPeruDayKey();
    return caja.filter((c) => getPeruDayKey(c.date) === todayKey);
  }, [caja]);

  const sortedGroups = useMemo(() => {
    const groupedCaja = caja.reduce((acc, item) => {
      const dateStr = new Date(item.date).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
      if (!acc[dateStr]) acc[dateStr] = { items: [], total: 0, rawDate: new Date(item.date).setHours(0,0,0,0) };
      acc[dateStr].items.push(item);
      acc[dateStr].total += item.type === 'ingreso' ? Number(item.amount) : -Number(item.amount);
      return acc;
    }, {});
    return Object.entries(groupedCaja).sort((a, b) => b[1].rawDate - a[1].rawDate);
  }, [caja]);

  return (
    <div className="px-6 py-8 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Caja Diaria</h2>
        <p className="text-sm text-gray-500 font-medium mt-1">Registra todos los movimientos de hoy</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => { setTransactionType('ingreso'); setIsAdding(true); }} 
          className="bg-emerald-600 text-white p-4 rounded-2xl font-semibold flex flex-col items-start gap-2 active:bg-emerald-700 shadow-sm transition-colors"
        >
          <div className="bg-white/20 p-2 rounded-lg">
            <TrendingUp size={20} />
          </div>
          <span>Entrada de dinero</span>
        </button>
        <button 
          onClick={() => { setTransactionType('gasto'); setIsAdding(true); }} 
          className="bg-rose-500 text-white p-4 rounded-2xl font-semibold flex flex-col items-start gap-2 active:bg-rose-600 shadow-sm transition-colors"
        >
          <div className="bg-white/20 p-2 rounded-lg">
            <TrendingDown size={20} />
          </div>
          <span>Salida / Gasto</span>
        </button>
      </div>
      
      <div className="pt-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
            <Clock size={16} /> {viewMode === 'today' ? 'Movimientos de Hoy' : 'Historial de Caja'}
          </h3>
          <button 
            onClick={() => setViewMode(viewMode === 'today' ? 'history' : 'today')} 
            className="text-emerald-600 text-sm font-bold hover:underline"
          >
            {viewMode === 'today' ? 'Ver historial' : 'Ver solo hoy'}
          </button>
        </div>

        <div className="space-y-4">
          {viewMode === 'today' ? (
            cajaHoy.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-200">
                <p className="text-gray-400 font-medium">Aún no hay registros hoy.</p>
              </div>
            ) : cajaHoy.map(item => (
                <div key={item.id} className="bg-white p-4 rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl flex-shrink-0 ${item.type === 'ingreso' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'}`}>
                      {item.type === 'ingreso' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                    </div>
                    <div className="pr-2">
                      <p className="font-bold text-gray-900 text-[15px]">{item.note || (item.type === 'ingreso' ? 'Venta General' : 'Gasto General')}</p>
                      <p className="text-gray-400 text-xs mt-0.5 font-medium">
                        {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • Por {item.registeredBy}
                      </p>
                    </div>
                  </div>
                  <span className={`font-bold text-lg whitespace-nowrap ${item.type === 'ingreso' ? 'text-emerald-600' : 'text-gray-900'}`}>
                    {item.type === 'ingreso' ? '+' : '-'} S/ {Number(item.amount).toFixed(2)}
                  </span>
                </div>
              ))
          ) : (
            sortedGroups.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-200">
                <p className="text-gray-400 font-medium">No hay registros anteriores.</p>
              </div>
            ) : sortedGroups.map(([dateStr, data]) => (
              <div key={dateStr} className="bg-white rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 overflow-hidden">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-100 flex justify-between items-center">
                  <span className="font-bold text-gray-600 text-xs uppercase tracking-wider">{dateStr}</span>
                  <span className={`font-black text-sm ${data.total >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    Balance: {data.total >= 0 ? '+' : '-'} S/ {Math.abs(data.total).toFixed(2)}
                  </span>
                </div>
                <div className="p-2 space-y-1">
                  {data.items.map(item => (
                    <div key={item.id} className="flex justify-between items-center p-2 rounded-xl hover:bg-gray-50">
                      <div className="pr-2">
                        <p className="font-bold text-gray-900 text-sm truncate max-w-[200px]">{item.note || (item.type === 'ingreso' ? 'Venta' : 'Gasto')}</p>
                        <p className="text-gray-400 text-[10px] font-medium">{new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      </div>
                      <span className={`font-bold text-sm whitespace-nowrap ${item.type === 'ingreso' ? 'text-emerald-600' : 'text-gray-900'}`}>
                        {item.type === 'ingreso' ? '+' : '-'} S/ {Number(item.amount).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {isAdding && (
        <CajaModal 
          type={transactionType} 
          profileName={profileName} 
          fiados={fiados}
          onClose={() => setIsAdding(false)} 
        />
      )}
    </div>
  );
}

function CajaModal({ type, profileName, fiados, onClose }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [envasesDelta, setEnvasesDelta] = useState(0);
  const [garantia, setGarantia] = useState(0);

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const isIngreso = type === 'ingreso';
  
  const { isListening, listen, error } = useVoiceRecognition((text) => setNote(text));
  const existingCustomer = useMemo(
    () => findCustomerByName(fiados, customerName),
    [fiados, customerName]
  );

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if ((!amount || Number(amount) <= 0) && envasesDelta === 0 && garantia === 0) {
      setFormError("Debes ingresar un monto, envases o garantía.");
      return;
    }

    if ((envasesDelta !== 0 || garantia !== 0) && !customerName.trim()) {
      setFormError("Debes especificar el nombre del cliente si dejas envases o garantía.");
      return;
    }

    setLoading(true);
    const valAmount = safeAmount(amount);
    const valGarantia = safeAmount(garantia);

    try {
      let cajaIngreso = isIngreso ? valAmount : 0;
      let cajaGasto = !isIngreso ? valAmount : 0;

      if (valGarantia > 0) cajaIngreso += valGarantia;
      if (valGarantia < 0) cajaGasto += Math.abs(valGarantia);

      await commitLedgerMovement({
        fiados,
        customerName: customerName.trim(),
        deltaOwed: 0,
        deltaEnvases: envasesDelta,
        garantia: valGarantia,
        historyType: customerName.trim() ? 'envase' : '',
        historyNote: note.trim() || 'Venta al contado y envases',
        historyAmount: 0,
        profileName,
        cajaEntries: [
          cajaIngreso > 0 ? {
            amount: cajaIngreso,
            type: 'ingreso',
            note: note.trim() + (!note.trim() ? 'Venta' : '') + (customerName.trim() ? ` (${formatName(customerName)})` : '') + (valGarantia > 0 ? ' (Inc. Garantía)' : '')
          } : null,
          cajaGasto > 0 ? {
            amount: cajaGasto,
            type: 'gasto',
            note: note.trim() + (!note.trim() ? 'Gasto' : '') + (valGarantia < 0 ? ` (Devolución Garantía a ${formatName(customerName)})` : '')
          } : null
        ]
      });

      onClose();
    } catch { 
      setFormError("Ocurrió un error al guardar.");
    }
    setLoading(false);
  };

  return (
    <Modal overlay onClose={onClose} title={isIngreso ? "Registrar Venta" : "Registrar Gasto"}>
      <form onSubmit={handleSave} className="space-y-5">
        {isIngreso && (
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1">Cliente (Opcional)</label>
            <input 
              type="text" 
              value={customerName} 
              onChange={e => setCustomerName(e.target.value)} 
              required={envasesDelta !== 0 || garantia !== 0} 
              className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 text-base font-bold text-gray-900 outline-none transition-all placeholder-gray-400" 
              placeholder="Ej. Ana (Requerido si hay envases)" 
            />
            {customerName && !existingCustomer && (
              <p className="text-xs text-amber-600 font-bold mt-1">⚠️ Se creará como cliente nuevo.</p>
            )}
            {existingCustomer && (
              <p className="text-xs text-emerald-600 font-bold mt-1">✓ Cliente registrado.</p>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Monto</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-gray-400">S/</span>
            <input 
              type="number" 
              step="0.01" 
              required={(envasesDelta === 0 && garantia === 0)} 
              autoFocus 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
              className="w-full py-4 pl-12 pr-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 text-3xl font-black text-gray-900 outline-none transition-all" 
              placeholder="0.00" 
            />
          </div>
        </div>

        {isIngreso && (
          <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
            <div>
               <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Envases (🍾)</label>
               <div className="flex gap-1 items-center bg-white border border-gray-200 rounded-xl p-1">
                 <button type="button" onClick={() => setEnvasesDelta(prev => prev - 1)} className="flex-1 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[10px] sm:text-xs active:bg-emerald-100">- Devuelve</button>
                 <input type="number" value={envasesDelta} onChange={e => setEnvasesDelta(parseInt(e.target.value)||0)} className="w-8 h-8 bg-transparent font-black text-center text-sm text-gray-900 outline-none p-0" placeholder="0" />
                 <button type="button" onClick={() => setEnvasesDelta(prev => prev + 1)} className="flex-1 h-8 rounded-lg bg-rose-50 text-rose-700 font-bold text-[10px] sm:text-xs active:bg-rose-100">+ Debe</button>
               </div>
            </div>
            
            <div>
               <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Garantía S/</label>
               <div className="flex gap-1 items-center bg-white border border-gray-200 rounded-xl p-1">
                 <button type="button" onClick={() => setGarantia(prev => prev - 1)} className="flex-1 h-8 rounded-lg bg-rose-50 text-rose-700 font-bold text-[10px] sm:text-xs active:bg-rose-100">- Damos</button>
                 <input type="number" step="0.5" value={garantia} onChange={e => setGarantia(safeAmount(e.target.value))} className="w-10 h-8 bg-transparent font-black text-center text-sm text-gray-900 outline-none p-0" placeholder="0" />
                 <button type="button" onClick={() => setGarantia(prev => prev + 1)} className="flex-1 h-8 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[10px] sm:text-xs active:bg-emerald-100">+ Deja</button>
               </div>
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Detalle (Opcional)</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={note} 
              onChange={e => setNote(e.target.value)} 
              className="w-full p-4 rounded-xl bg-white border border-gray-200 focus:border-emerald-500 text-base font-medium text-gray-900 outline-none transition-all" 
              placeholder={isIngreso ? "Ej. Arroz y leche" : "Ej. Pago a proveedor"} 
            />
            <button 
              type="button" 
              onClick={listen} 
              className={`w-14 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-md' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
            >
              <Mic size={20} />
            </button>
          </div>
          {error && <p className="text-red-500 text-xs font-medium mt-1">{error}</p>}
        </div>

        {formError && <p className="text-rose-500 text-sm font-bold text-center">{formError}</p>}

        <button 
          type="submit" 
          disabled={loading} 
          className={`w-full text-white font-bold py-4 rounded-xl text-lg mt-2 transition-all shadow-sm ${isIngreso ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-500 hover:bg-rose-600'}`}
        >
          {loading ? 'Procesando...' : 'Confirmar'}
        </button>
      </form>
    </Modal>
  );
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`CajaView.jsx`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte va en el archivo `ProductsView.jsx` en la carpeta `src/views/`
// (Incluye ProductsView y ProductModal)
// -----------------------------------------------------------------------------
function ProductsView({ products }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  const { isListening, listen } = useVoiceRecognition((text) => setSearchTerm(text));
  const filteredProducts = useMemo(
    () => products.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [products, searchTerm]
  );

  return (
    <div className="px-6 py-8 space-y-5 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Precios</h2>
          <p className="text-sm text-gray-500 font-medium">Catálogo de productos</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)} aria-label="Agregar producto"
          className="bg-emerald-600 text-white p-3 rounded-xl shadow-sm hover:bg-emerald-700 transition-colors"
        >
          <Plus size={24} />
        </button>
      </div>
      
      <div className="flex gap-2">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
            <Search className="text-gray-400" size={20} />
          </div>
          <input 
            type="text" 
            placeholder="Buscar producto..." 
            value={searchTerm} 
            onChange={(e) => setSearchTerm(e.target.value)} 
            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white border border-gray-200 focus:border-emerald-500 text-base font-medium placeholder-gray-400 shadow-sm outline-none transition-all" 
          />
        </div>
        <button 
          type="button" 
          onClick={listen} 
          className={`w-14 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-md' : 'bg-white border border-gray-200 text-emerald-600 hover:bg-gray-50'}`}
        >
          <Mic size={20} />
        </button>
      </div>
      
      <div className="space-y-3 pb-4">
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
            <Package className="mx-auto text-gray-300 mb-3" size={40} />
            <p className="text-sm font-semibold text-gray-500">No se encontraron productos.</p>
          </div>
        ) : filteredProducts.map(p => (
            <div 
              key={p.id} 
              onClick={() => setEditingProduct(p)} 
              className="bg-white p-4 rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 flex justify-between items-center cursor-pointer hover:border-emerald-100 transition-colors"
            >
              <div className="pr-4">
                <h3 className="font-bold text-gray-900 text-base">{p.name}</h3>
                {p.cost > 0 && <p className="text-xs text-gray-400 font-medium mt-0.5">Costo ref: S/ {p.cost}</p>}
              </div>
              <span className="text-lg font-black text-emerald-700 whitespace-nowrap">S/ {Number(p.price).toFixed(2)}</span>
            </div>
          ))
        }
      </div>
      
      {(isAdding || editingProduct) && (
        <ProductModal 
          product={editingProduct} 
          onClose={() => { setIsAdding(false); setEditingProduct(null); }} 
        />
      )}
    </div>
  );
}

function ProductModal({ product, onClose }) {
  const [name, setName] = useState(product ? product.name : '');
  const [price, setPrice] = useState(product ? product.price : '');
  const [cost, setCost] = useState(product ? (product.cost || '') : '');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  
  const { isListening, listen, error } = useVoiceRecognition((text) => setName(text));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim() || !price) return;
    setFormError('');
    setLoading(true);
    
    const productData = { 
      name: formatName(name), 
      price: safeAmount(price), 
      cost: cost ? safeAmount(cost) : 0, 
      updatedAt: new Date().toISOString() 
    };
    
    try { 
      const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'products'); 
      if (product) {
        await updateDoc(doc(colRef, product.id), productData); 
      } else {
        await addDoc(colRef, productData); 
      }
      onClose(); 
    } catch {
      setFormError("No se pudo guardar el producto.");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    setFormError('');
    if (!product) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', product.id));
      onClose();
    } catch {
      setFormError('No se pudo eliminar el producto.');
      setLoading(false);
    }
  };

  return (
    <Modal overlay onClose={onClose} title={product ? "Editar Producto" : "Nuevo Producto"}>
      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Nombre del producto</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              required 
              autoFocus={!isListening} 
              value={name} 
              onChange={e => setName(e.target.value)} 
              className="flex-1 p-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 text-base font-medium text-gray-900 outline-none transition-all" 
              placeholder="Ej. Leche Evaporada" 
            />
            <button 
              type="button" 
              onClick={listen} 
              className={`w-14 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-md' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
            >
              <Mic size={20} />
            </button>
          </div>
          {error && <p className="text-red-500 text-xs font-medium mt-1">{error}</p>}
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-emerald-700 mb-2">Precio de Venta</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">S/</span>
              <input 
                type="number" 
                step="0.01" 
                required 
                value={price} 
                onChange={e => setPrice(e.target.value)} 
                className="w-full py-4 pl-10 pr-3 rounded-xl bg-white border border-emerald-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 text-xl font-bold text-gray-900 outline-none transition-all" 
                placeholder="0.00" 
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-500 mb-2">Costo (Compra)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-gray-400">S/</span>
              <input 
                type="number" 
                step="0.01" 
                value={cost} 
                onChange={e => setCost(e.target.value)} 
                className="w-full py-4 pl-10 pr-3 rounded-xl bg-gray-50 border border-gray-400 text-lg font-medium text-gray-700 outline-none transition-all" 
                placeholder="0.00" 
              />
            </div>
          </div>
        </div>
        
        <div className="pt-2 flex gap-3">
          {product && (
            <>
              {!isConfirmingDelete ? (
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(true)}
                  disabled={loading}
                  className="px-5 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 transition-colors"
                >
                  <X size={24} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={loading}
                  className="px-4 bg-rose-600 text-white rounded-xl font-bold"
                >
                  Confirmar borrado
                </button>
              )}
            </>
          )}
          <button 
            type="submit" 
            disabled={loading} 
            className="flex-1 bg-emerald-600 text-white font-bold py-4 rounded-xl text-lg hover:bg-emerald-700 transition-all shadow-sm"
          >
            Guardar
          </button>
        </div>
        {formError && <p className="text-rose-500 text-sm font-semibold text-center">{formError}</p>}
      </form>
    </Modal>
  );
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`ProductsView.jsx`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Esta parte va en el archivo `FiadosView.jsx` en la carpeta `src/views/`
// (Incluye FiadosView, AddCustomerModal, CustomerDetailView y TransactionModal)
// -----------------------------------------------------------------------------
function FiadosView({ fiados, profileName }) {
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(null); 
  const [searchTerm, setSearchTerm] = useState('');
  
  const { isListening, listen } = useVoiceRecognition((text) => setSearchTerm(text));
  const filteredFiados = useMemo(
    () => fiados.filter((f) => f.customerName.toLowerCase().includes(searchTerm.toLowerCase())),
    [fiados, searchTerm]
  );
  const selectedCustomer = useMemo(
    () => (selectedCustomerId ? fiados.find((f) => f.id === selectedCustomerId) : null),
    [fiados, selectedCustomerId]
  );
  
  const totalEnvases = fiados.reduce((sum, f) => sum + (Number(f.envasesOwed) || 0), 0);

  return (
    <div className="px-6 py-8 space-y-5 min-h-screen">
      {!selectedCustomer ? (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Directorio de clientes</h2>
              <p className="text-sm text-gray-500 font-medium mt-1">
                Deudas y envases {totalEnvases > 0 && <span className="text-amber-600 font-bold">({totalEnvases} 🍾 en calle)</span>}
              </p>
            </div>
            <button 
              onClick={() => setIsAddingUser(true)} 
              className="bg-amber-500 text-white p-3 rounded-xl shadow-sm hover:bg-amber-600 transition-colors"
            >
              <Plus size={24} />
            </button>
          </div>
          
          <div className="flex gap-2">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <Search className="text-gray-400" size={20} />
              </div>
              <input 
                type="text" 
                placeholder="Buscar cliente..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white border border-gray-200 focus:border-amber-500 text-base font-medium placeholder-gray-400 shadow-sm outline-none transition-all" 
              />
            </div>
            <button 
              type="button" 
              onClick={listen} 
              className={`w-14 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-md' : 'bg-white border border-gray-200 text-amber-600 hover:bg-gray-50'}`}
            >
              <Mic size={20} />
            </button>
          </div>
          
          <div className="space-y-3">
            {filteredFiados.length === 0 ? (
               <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
                  <User className="mx-auto text-gray-300 mb-3" size={40} />
                  <p className="text-sm font-semibold text-gray-500">No hay clientes en la lista.</p>
               </div>
            ) : filteredFiados.map(f => (
                <div 
                  key={f.id} 
                  onClick={() => setSelectedCustomerId(f.id)} 
                  className={`bg-white p-4 rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] border flex justify-between items-center cursor-pointer hover:border-amber-200 transition-colors ${f.totalOwed > 0 ? 'border-amber-100' : 'border-gray-100'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-xl font-bold ${f.totalOwed > 0 ? 'bg-amber-50 text-amber-600' : 'bg-gray-50 text-gray-400'}`}>
                      {f.customerName.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="font-bold text-gray-900 text-base">{f.customerName}</h3>
                  </div>
                  <div className="text-right pl-3">
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Deuda</p>
                    <span className={`text-lg font-black whitespace-nowrap ${f.totalOwed > 0 ? 'text-rose-500' : f.totalOwed < 0 ? 'text-emerald-500' : 'text-gray-400'}`}>
                      {f.totalOwed < 0 ? `A favor: S/ ${Math.abs(f.totalOwed).toFixed(2)}` : `S/ ${Number(f.totalOwed).toFixed(2)}`}
                    </span>
                    {(f.envasesOwed > 0) && (
                      <p className="text-xs font-black text-amber-500 mt-1">🍾 {f.envasesOwed}</p>
                    )}
                  </div>
                </div>
              ))
            }
          </div>
          
          {isAddingUser && (
            <AddCustomerModal 
              fiados={fiados}
              onClose={() => setIsAddingUser(false)} 
            />
          )}
        </>
      ) : (
        <CustomerDetailView 
          customer={selectedCustomer} 
          profileName={profileName} 
          onBack={() => setSelectedCustomerId(null)} 
          fiados={fiados} 
        />
      )}
    </div>
  );
}

function AddCustomerModal({ fiados, onClose }) {
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const { isListening, listen, error } = useVoiceRecognition((text) => setName(text));

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setFormError('');
    setLoading(true);
    try {
      const formattedName = formatName(name);
      const existing = findCustomerByName(fiados, formattedName);
      if (existing) {
        setFormError('Ese cliente ya existe en la lista.');
        setLoading(false);
        return;
      }

      const customerRef = doc(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'fiados',
        customerDocIdFromName(formattedName)
      );

      await setDoc(customerRef, {
        customerName: formattedName,
        totalOwed: 0,
        envasesOwed: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }, { merge: true });
      onClose();
    } catch {
      setFormError("No se pudo crear el cliente.");
    }
    setLoading(false);
  };

  return (
    <Modal overlay onClose={onClose} title="Nuevo Cliente">
      <form onSubmit={handleSave} className="space-y-5">
        <div>
           <label className="block text-sm font-semibold text-gray-600 mb-2">Nombre del Cliente</label>
           <div className="flex gap-2">
            <input 
              type="text" 
              required 
              autoFocus={!isListening} 
              value={name} 
              onChange={e => setName(e.target.value)} 
              className="flex-1 p-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-100 text-base font-medium text-gray-900 outline-none transition-all" 
              placeholder="Ej. Sra. Carmen" 
            />
            <button 
              type="button" 
              onClick={listen} 
              className={`w-14 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-md' : 'bg-amber-50 text-amber-600 hover:bg-amber-100'}`}
            >
              <Mic size={20} />
            </button>
          </div>
          {error && <p className="text-red-500 text-xs font-medium mt-1">{error}</p>}
          {formError && <p className="text-rose-500 text-xs font-semibold mt-1">{formError}</p>}
        </div>
        <button 
          type="submit" 
          disabled={loading} 
          className="w-full bg-amber-500 text-white font-bold py-4 rounded-xl text-lg hover:bg-amber-600 transition-colors shadow-sm"
        >
          {loading ? 'Guardando...' : 'Crear Cliente'}
        </button>
      </form>
    </Modal>
  );
}

function CustomerDetailView({ customer, profileName, onBack }) {
  const [actionType, setActionType] = useState(null); 
  const [history, setHistory] = useState([]);
  const [historyError, setHistoryError] = useState('');
  
  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'artifacts', appId, 'public', 'data', 'fiados', customer.id, 'history'),
      (snapshot) => {
        setHistoryError('');
        setHistory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).sort((a, b) => new Date(b.date) - new Date(a.date)));
      },
      () => setHistoryError('No se pudo cargar el historial.')
    );
    return () => unsub();
  }, [customer.id]);

  const handleShareWhatsApp = () => {
    let text = `Hola *${customer.customerName}*, le saludo de *Tienda Doña Martha* 🏪.\n\nMe comunico para compartirle el detalle actualizado de su cuenta con nosotros:\n\n`;
    
    if (customer.totalOwed > 0) {
      text += `💰 *Deuda pendiente: S/ ${Number(customer.totalOwed).toFixed(2)}*\n`;
    } else if (customer.totalOwed < 0) {
      text += `💚 *Saldo a su favor: S/ ${Math.abs(customer.totalOwed).toFixed(2)}*\n`;
    } else {
      text += `✅ *Cuenta al día (S/ 0.00)*\n`;
    }
    
    if (customer.envasesOwed > 0) {
      text += `🍾 *Envases pendientes: ${customer.envasesOwed}*\n`;
    }

    text += `\nAgradecemos mucho su preferencia y confianza. Quedamos a su entera disposición ante cualquier consulta. ¡Que tenga un excelente día! ✨`;
    navigator.clipboard?.writeText(text).then(() => alert('Resumen de ejemplo copiado.')).catch(() => alert(text));
  };

  return (
    <div className="space-y-6 pb-10">
      <button 
        onClick={onBack} 
        className="text-gray-500 hover:text-gray-900 flex items-center gap-1 font-medium transition-colors"
      >
        <ArrowLeft size={20} /> Volver a la lista
      </button>

      <div className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 text-center">
        <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-3 text-amber-600 text-2xl font-bold">
          {customer.customerName.charAt(0)}
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{customer.customerName}</h2>
        
        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex justify-between items-center text-left">
           <div>
             <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">
               {customer.totalOwed < 0 ? 'Saldo a Favor' : 'Deuda Actual'}
             </p>
             <p className={`text-4xl font-black tracking-tight whitespace-nowrap ${customer.totalOwed > 0 ? 'text-rose-500' : customer.totalOwed < 0 ? 'text-emerald-500' : 'text-gray-400'}`}>
               S/ {Math.abs(customer.totalOwed).toFixed(2)}
             </p>
           </div>
           {customer.envasesOwed > 0 && (
             <div className="text-right pl-4 border-l border-gray-200">
               <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-1">Envases</p>
               <p className="text-3xl font-black tracking-tight text-amber-500">🍾 {customer.envasesOwed}</p>
             </div>
           )}
        </div>
        
        <button 
          onClick={handleShareWhatsApp} 
          className="w-full mt-4 bg-[#25D366] text-white p-4 rounded-2xl font-bold flex justify-center items-center gap-2 hover:bg-[#20bd5a] shadow-sm transition-colors"
        >
          <MessageCircle size={22} /> Copiar resumen de ejemplo
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => setActionType('add_debt')} 
          className="bg-white border border-rose-100 text-gray-900 p-4 rounded-2xl font-semibold flex flex-col items-center gap-2 hover:bg-rose-50 shadow-sm transition-colors"
        >
          <div className="bg-rose-50 p-2.5 rounded-xl">
            <Plus size={20} className="text-rose-500" />
          </div>
          Anotar Fiado
        </button>
        <button 
          onClick={() => setActionType('pay_debt')} 
          className="bg-emerald-600 text-white p-4 rounded-2xl font-semibold flex flex-col items-center gap-2 hover:bg-emerald-700 shadow-sm transition-colors"
        >
          <div className="bg-white/20 p-2.5 rounded-xl">
            <TrendingDown size={20} className="text-white" />
          </div>
          Recibir Pago
        </button>
      </div>

      <div className="pt-2">
        <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 px-1">Historial</h3>
        {historyError && <p className="text-rose-500 text-sm font-semibold px-1 mb-3">{historyError}</p>}
        <div className="space-y-3">
          {history.length === 0 ? (
            <div className="text-center py-8 bg-white rounded-2xl border border-dashed border-gray-200">
               <p className="text-gray-400 font-medium text-sm">Sin movimientos.</p>
            </div>
          ) : history.map(item => (
              <div key={item.id} className="bg-white p-4 rounded-2xl shadow-[0_2px_10px_rgb(0,0,0,0.02)] border border-gray-100 flex justify-between items-center">
                <div className="pr-2">
                  <p className="font-bold text-gray-900 text-[15px]">{item.note || (item.type === 'debt' ? 'Compra Fiada' : 'Abono')}</p>
                  <p className="text-gray-400 text-xs mt-0.5 font-medium">
                    {new Date(item.date).toLocaleDateString()} • {new Date(item.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    <br/><span className="text-gray-500">Por {item.registeredBy}</span>
                  </p>
                </div>
                <div className="text-right">
                  {item.amount > 0 && (
                    <span className={`block font-bold text-lg whitespace-nowrap ${item.type === 'debt' ? 'text-rose-500' : 'text-emerald-600'}`}>
                      {item.type === 'debt' ? '+' : '-'} S/ {Number(item.amount).toFixed(2)}
                    </span>
                  )}
                  {item.envasesDelta && item.envasesDelta !== 0 ? (
                    <span className="block text-xs font-bold text-amber-500 mt-1">
                      {item.envasesDelta > 0 ? '+ ' : ''}{item.envasesDelta} Envases
                    </span>
                  ) : null}
                  {item.garantia && item.garantia !== 0 ? (
                    <span className="block text-[10px] font-bold text-blue-500 mt-1 uppercase tracking-wider">
                      Garantía: {item.garantia > 0 ? '+' : ''}S/{item.garantia}
                    </span>
                  ) : null}
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {actionType && (
        <TransactionModal 
          type={actionType} 
          customer={customer} 
          profileName={profileName} 
          onClose={() => setActionType(null)} 
        />
      )}
    </div>
  );
}

function TransactionModal({ type, customer, profileName, onClose }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [envasesDelta, setEnvasesDelta] = useState(0); 
  const [garantia, setGarantia] = useState(0); 
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');
  
  const isDebt = type === 'add_debt';

  const { isListening, listen, error } = useVoiceRecognition((text) => setNote(text));

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError('');

    if ((!amount || Number(amount) <= 0) && envasesDelta === 0 && garantia === 0) {
      setFormError("Debes ingresar un monto, envases o una garantía.");
      return;
    }
    setLoading(true);

    const valAmount = safeAmount(amount);
    const valGarantia = safeAmount(garantia);

    try {
      let cajaIngreso = 0;
      let cajaGasto = 0;

      if (!isDebt) cajaIngreso += valAmount; 
      if (valGarantia > 0) cajaIngreso += valGarantia; 
      if (valGarantia < 0) cajaGasto += Math.abs(valGarantia); 

      await commitLedgerMovement({
        fiados: [customer],
        customerName: customer.customerName,
        deltaOwed: isDebt ? valAmount : -valAmount,
        deltaEnvases: envasesDelta,
        garantia: valGarantia,
        historyType: isDebt ? 'debt' : 'payment',
        historyNote: note.trim() || (isDebt ? 'Compra fiada' : 'Abono'),
        historyAmount: valAmount,
        profileName,
        cajaEntries: [
          cajaIngreso > 0 ? {
            amount: cajaIngreso,
            type: 'ingreso',
            note: `Abono de ${customer.customerName}${note.trim() ? ` (${note.trim()})` : ''}` + (valGarantia > 0 ? ' (Inc. Garantía)' : '')
          } : null,
          cajaGasto > 0 ? {
            amount: cajaGasto,
            type: 'gasto',
            note: `Devolución de Garantía a ${customer.customerName}`
          } : null
        ]
      });

      onClose();
    } catch { 
      setFormError("Ocurrió un error al guardar.");
    }
    setLoading(false);
  };

  return (
    <Modal overlay onClose={onClose} title={isDebt ? "Anotar Fiado" : "Recibir Abono"}>
      <form onSubmit={handleSave} className="space-y-5">
        <div className="text-center mb-4 bg-gray-50 p-3 rounded-xl border border-gray-100">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Cliente</p>
          <p className="font-bold text-lg text-gray-900">{customer.customerName}</p>
        </div>
        
        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Monto del Fiado / Pago</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl font-bold text-gray-400">S/</span>
            <input 
              type="number" 
              step="0.01" 
              autoFocus 
              required={(envasesDelta === 0 && garantia === 0)} 
              value={amount} 
              onChange={e => setAmount(e.target.value)} 
              className={`w-full py-3 pl-10 pr-3 rounded-xl bg-gray-50 border border-gray-200 focus:ring-2 outline-none transition-all text-2xl font-black ${isDebt ? 'focus:border-rose-500 focus:ring-rose-200 text-rose-600' : 'focus:border-emerald-500 focus:ring-emerald-200 text-emerald-600'}`} 
              placeholder="0.00" 
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
          <div>
             <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Envases (🍾)</label>
             <div className="flex gap-1 items-center bg-white border border-gray-200 rounded-xl p-1">
               <button type="button" onClick={() => setEnvasesDelta(prev => prev - 1)} className="flex-1 h-10 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[10px] sm:text-xs active:bg-emerald-100">- Devuelve</button>
               <input type="number" value={envasesDelta} onChange={e => setEnvasesDelta(parseInt(e.target.value)||0)} className="w-8 h-10 bg-transparent font-black text-center text-sm text-gray-900 outline-none p-0" placeholder="0" />
               <button type="button" onClick={() => setEnvasesDelta(prev => prev + 1)} className="flex-1 h-10 rounded-lg bg-rose-50 text-rose-700 font-bold text-[10px] sm:text-xs active:bg-rose-100">+ Debe</button>
             </div>
          </div>
          <div>
             <label className="block text-[11px] font-bold text-gray-500 mb-1 uppercase tracking-wider">Garantía S/</label>
             <div className="flex gap-1 items-center bg-white border border-gray-200 rounded-xl p-1">
               <button type="button" onClick={() => setGarantia(prev => prev - 1)} className="flex-1 h-10 rounded-lg bg-rose-50 text-rose-700 font-bold text-[10px] sm:text-xs active:bg-rose-100">- Damos</button>
               <input type="number" step="0.5" value={garantia} onChange={e => setGarantia(safeAmount(e.target.value))} className="w-10 h-10 bg-transparent font-black text-center text-sm text-gray-900 outline-none p-0" placeholder="0" />
               <button type="button" onClick={() => setGarantia(prev => prev + 1)} className="flex-1 h-10 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-[10px] sm:text-xs active:bg-emerald-100">+ Deja</button>
             </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Detalle (Opcional)</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={note} 
              onChange={e => setNote(e.target.value)} 
              className="w-full p-4 rounded-xl bg-white border border-gray-200 focus:border-gray-400 text-base font-medium text-gray-900 outline-none transition-all" 
              placeholder={isDebt ? "Ej. Gaseosa inka" : "Pago y devuelve botella"} 
            />
            <button 
              type="button" 
              onClick={listen} 
              className={`w-14 rounded-xl flex items-center justify-center transition-all ${isListening ? 'bg-red-500 text-white animate-pulse shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              <Mic size={20} />
            </button>
          </div>
          {error && <p className="text-red-500 text-xs font-medium mt-1">{error}</p>}
        </div>

        {formError && <p className="text-rose-500 text-sm font-bold text-center">{formError}</p>}

        <button 
          type="submit" 
          disabled={loading} 
          className={`w-full text-white font-bold py-4 rounded-xl text-lg mt-2 transition-all shadow-sm ${isDebt ? 'bg-rose-500 hover:bg-rose-600' : 'bg-emerald-600 hover:bg-emerald-700'}`}
        >
          {loading ? 'Procesando...' : 'Confirmar'}
        </button>
      </form>
    </Modal>
  );
}
// -----------------------------------------------------------------------------
// 📁 FIN: hasta aca (`FiadosView.jsx`)
// -----------------------------------------------------------------------------


// -----------------------------------------------------------------------------
// 📁 INICIO: Componentes Compartidos. Van en archivos separados en `src/components/`
// -----------------------------------------------------------------------------
function NavItem({ icon, label, isActive, onClick }) {
  return (
    <button 
      onClick={onClick} 
      className={`flex flex-col items-center justify-center w-20 py-2 rounded-2xl transition-all duration-200 ${isActive ? 'text-[#2E7D32] bg-[#E8F5E9] border-2 border-[#A5D6A7]' : 'text-gray-400 border-2 border-transparent'}`}
    >
      <div className={`mb-1 ${isActive ? 'scale-110' : ''}`}>
        {icon}
      </div>
      <span className={`text-sm ${isActive ? 'font-black' : 'font-bold'}`}>
        {label}
      </span>
    </button>
  );
}

function Modal({ children, title, onClose, overlay }) {
  const modalRef = React.useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const panel = modalRef.current;
    const controls = () => [...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea,select,a[href]')];
    const keydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); onClose(); }
      if (event.key === 'Tab') {
        const items = controls(), first = items[0], last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    if (!panel.contains(document.activeElement)) controls()[0]?.focus();
    document.addEventListener('keydown', keydown);
    return () => { document.removeEventListener('keydown', keydown); previous?.focus(); };
  }, []);
  return (
    <div ref={modalRef} role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-4 animate-fade-in">
      {overlay && (
        <div 
          className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
          onClick={onClose}
        ></div>
      )}
      <div className="relative bg-white w-full max-w-md rounded-t-[40px] sm:rounded-3xl p-6 sm:p-8 shadow-2xl pb-16 sm:pb-8 transform transition-transform slide-up border-t-4 border-gray-200 max-h-[85dvh] overflow-y-auto overscroll-contain flex flex-col">
        <div className="w-16 h-2 flex-shrink-0 bg-gray-300 rounded-full mx-auto mb-6 sm:hidden"></div>
        <div className="flex justify-between items-center mb-8 border-b-2 border-gray-100 pb-4 flex-shrink-0">
          <h2 className="text-2xl font-black text-gray-900">{title}</h2>
          <button 
            onClick={onClose} aria-label="Cerrar diálogo"
            className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 active:bg-gray-300"
          >
            <X size={28} />
          </button>
        </div>
        {children}
      </div>
      <style>{`
        .slide-up { animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; } 
        @keyframes slideUp { 0% { transform: translateY(100%); opacity: 0; } 100% { transform: translateY(0); opacity: 1; } } 
        .animate-fade-in { animation: fadeIn 0.2s ease-out forwards; } 
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } } 
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
      `}</style>
    </div>
  );
}
// -----------------------------------------------------------------------------
// 📁 FIN: Componentes Compartidos (`NavItem.jsx` y `Modal.jsx`)
// -----------------------------------------------------------------------------

