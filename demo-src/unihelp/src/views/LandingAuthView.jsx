// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/views/LandingAuthView.jsx
// 💡 IMPORTS NECESARIOS (Copia y descomenta esto en tu nuevo archivo):
import React, { useState } from 'react';
import { Zap, Ghost, Star, CheckCircle, Lightbulb, Users, Lock, ArrowLeft, MailOpen, Moon, Sun, Eye, EyeOff } from 'lucide-react';
// 💡 NOTA: Agrega la palabra "export default" antes de "function"
// ---------------------------------------------------------------------------
export default function LandingAuthView({ onLogin, onRegister, onRequestCode, onForgotPassword, onResetPassword, bgPattern, isDarkMode, toggleDarkMode }) {
  const normalizeEmail = (value) => value.trim().toLowerCase();
  const [isLoginView, setIsLoginView] = useState(true);
  const [showVerification, setShowVerification] = useState(false); 
  const [showReset, setShowReset] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  
  const [regName, setRegName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState(''); 
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    const normalizedEmail = normalizeEmail(loginEmail);
    if (!normalizedEmail.endsWith('@utp.edu.pe')) {
      setError('Solo se permiten correos @utp.edu.pe');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onLogin({ email: normalizedEmail, password: loginPassword });
    } catch (err) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    const normalizedEmail = normalizeEmail(regEmail);
    if (!normalizedEmail.endsWith('@utp.edu.pe')) {
      setError('Tu correo debe ser @utp.edu.pe');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onRequestCode({ email: normalizedEmail });
      setRegEmail(normalizedEmail);
      setShowVerification(true); 
    } catch (err) {
      setError(err.message || 'Error al solicitar código');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCodeSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    if (verificationCode.length !== 6) {
      setError('El código debe tener exactamente 6 dígitos.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await onRegister({
        name: regName,
        username: regUsername,
        email: regEmail,
        password: regPassword,
        code: verificationCode
      });
    } catch (err) {
      setError(err.message || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    const normalizedEmail = normalizeEmail(resetEmail);
    if (!normalizedEmail.endsWith('@utp.edu.pe')) {
      setError('Tu correo debe ser @utp.edu.pe');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await onForgotPassword({ email: normalizedEmail });
      setResetEmail(normalizedEmail);
      setResetStep(2);
    } catch (err) {
      setError(err.message || 'Error al solicitar código');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    if (resetCode.length !== 6) {
      setError('El código debe tener exactamente 6 dígitos.');
      return;
    }
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await onResetPassword({ email: normalizeEmail(resetEmail), code: resetCode, password: resetPassword });
      setSuccess('Contraseña actualizada. Ya puedes iniciar sesión.');
      setShowReset(false);
      setIsLoginView(true);
      setResetStep(1);
      setResetCode('');
      setResetPassword('');
    } catch (err) {
      setError(err.message || 'Error al actualizar contraseña');
    } finally {
      setLoading(false);
    }
  };

  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const cardBgClass = isDarkMode ? 'bg-zinc-800' : 'bg-white';
  const inputBgClass = isDarkMode ? 'bg-zinc-900 text-white' : 'bg-white text-slate-900';
  const textColor = isDarkMode ? 'text-zinc-100' : 'text-slate-700';

  return (
    <div className={`min-h-screen flex flex-col-reverse lg:flex-row items-center justify-center p-6 lg:p-12 xl:p-24 gap-12 lg:gap-20 ${bgPattern} selection:bg-[#ead7e4] selection:text-[#5a123f] font-sans overflow-hidden transition-colors duration-300 relative`}>
      
      <div className="w-full lg:w-1/2 max-w-2xl flex flex-col justify-center relative z-10 pb-10 lg:pb-0">
        
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <img src="./favicon2.png" alt="Sherly" className={`w-11 h-11 rounded-xl border ${borderClass} shadow-sm`} />
            <h1 className={`text-3xl font-semibold tracking-normal ${isDarkMode ? 'text-white' : 'text-[#5a123f]'}`}>Sherly.</h1>
          </div>
        </div>

        <div className="z-10">
          <h2 className={`text-5xl md:text-6xl lg:text-7xl font-semibold tracking-normal mb-6 leading-[0.98] ${isDarkMode ? 'text-white' : 'text-slate-950'}`}>
            Aprende. <br/>
            Comparte. <br/>
            <span className={`inline-block bg-[#5a123f] border border-[#5a123f] px-5 py-1 mt-4 rounded-2xl shadow-sm text-white`}>
              Destaca.
            </span>
          </h2>
          
          <p className={`text-base lg:text-lg font-medium mt-8 mb-8 max-w-lg leading-relaxed ${cardBgClass} border ${borderClass} p-5 rounded-2xl shadow-sm ${textColor}`}>
            La comunidad exclusiva para estudiantes. Pide ayuda sin vergüenza y gana status académico resolviendo problemas.
          </p>

          <div className="flex flex-wrap gap-4 max-w-lg">
            <div className={`bg-white/80 border ${borderClass} px-4 py-2 rounded-full shadow-sm flex items-center gap-2 font-medium text-slate-800`}>
              <Ghost className="w-5 h-5" /> Anónimo
            </div>
            <div className={`bg-white/80 border ${borderClass} px-4 py-2 rounded-full shadow-sm flex items-center gap-2 font-medium text-slate-800`}>
              <Star className="w-5 h-5" /> Gana Reputación
            </div>
            <div className={`bg-white/80 border ${borderClass} px-4 py-2 rounded-full shadow-sm flex items-center gap-2 font-medium text-slate-800`}>
              <CheckCircle className="w-5 h-5" /> 100% Universitario
            </div>
          </div>
        </div>

        <div className="absolute top-10 right-10 opacity-30 pointer-events-none -z-10">
          <Lightbulb className="w-40 h-40 text-yellow-500 fill-yellow-200" />
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center lg:justify-end relative z-10 pt-8 lg:pt-0">
        
        <button type="button" onClick={toggleDarkMode} className={`hidden lg:flex absolute top-0 right-0 p-3 rounded-full border ${borderClass} ${cardBgClass} shadow-sm hover:-translate-y-1 transition-all z-20`}>
          {isDarkMode ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6 text-slate-800" />}
        </button>

        <div className={`max-w-md w-full ${cardBgClass} border ${borderClass} rounded-2xl p-8 shadow-[0_18px_55px_rgba(15,23,42,0.08)] relative`}>
            <button
              type="button"
              onClick={toggleDarkMode}
              className={`lg:hidden absolute -top-4 -right-4 p-3 rounded-full border ${borderClass} ${cardBgClass} shadow-sm active:scale-95`}
            >
              {isDarkMode ? <Sun className="w-6 h-6 text-yellow-400" /> : <Moon className="w-6 h-6 text-slate-800" />}
            </button>
          
          <div className="absolute -top-5 -left-5 bg-[#5a123f] border border-[#5a123f] rounded-2xl w-14 h-14 flex items-center justify-center shadow-sm z-20 hidden md:flex">
            <Zap className="w-8 h-8 fill-yellow-400 text-yellow-400" />
          </div>
          
          {!showVerification && !showReset && (
            <div className={`flex border ${borderClass} rounded-2xl overflow-hidden mb-8 shadow-sm mt-2`}>
              <button 
                type="button"
                onClick={() => {setIsLoginView(true); setError(''); setSuccess(''); setShowReset(false);}}
                className={`flex-1 py-3 font-semibold text-sm transition-colors ${isLoginView ? (isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white') : `${inputBgClass} hover:opacity-80`}`}
              >
                Iniciar Sesión
              </button>
              <button 
                type="button"
                onClick={() => {setIsLoginView(false); setError(''); setSuccess(''); setShowReset(false);}}
                className={`flex-1 py-3 font-semibold text-sm transition-colors border-l ${borderClass} ${!isLoginView ? 'bg-[#5a123f] text-white' : `${inputBgClass} hover:opacity-80`}`}
              >
                Registrarse
              </button>
            </div>
          )}

          {error && <div className="mb-6 text-white bg-red-600 border border-slate-200 px-4 py-2 rounded-xl font-bold text-sm shadow-sm text-center">{error}</div>}
          {success && <div className="mb-6 text-black bg-[#f4fbf7] border border-slate-200 px-4 py-2 rounded-xl font-bold text-sm shadow-sm text-center">{success}</div>}

          {showVerification ? (
            <form onSubmit={handleVerifyCodeSubmit} className="space-y-6 animate-in fade-in zoom-in duration-300 flex flex-col items-center">
              <div className="w-20 h-20 bg-[#fff8df] border border-slate-200 rounded-full flex items-center justify-center shadow-sm mb-2">
                <MailOpen className="w-10 h-10 text-black" />
              </div>
              
              <div className="text-center w-full">
                <h3 className={`text-2xl font-semibold  mb-2 ${isDarkMode ? 'text-white' : 'text-black'}`}>Revisa tu Correo</h3>
                <p className={`text-sm font-bold ${textColor}`}>Hemos enviado un código de 6 dígitos a <br/><span className="bg-[#f7eef3] text-black px-2 py-0.5 rounded-md border border-slate-200 mt-1 inline-block">{regEmail}</span></p>
              </div>

              <div className={`w-full border ${borderClass} rounded-2xl p-3 sm:p-4 shadow-sm bg-[#fff8df] text-black`}>
                <div className="flex items-start gap-3">
                  <MailOpen className="w-5 h-5 mt-0.5 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold ">¿No aparece?</p>
                    <p className="text-xs sm:text-sm font-bold leading-relaxed">
                      Revisa también tu bandeja de <span className="font-semibold underline decoration-2">No deseados / Spam</span>. A veces el código llega ahí.
                    </p>
                  </div>
                </div>
              </div>

              <div className="w-full mt-4">
                <input 
                  type="text" 
                  maxLength={6}
                  placeholder="000000" 
                  className={`w-full p-4 border ${borderClass} rounded-2xl focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors font-semibold text-center text-4xl tracking-[0.5em] shadow-inner ${inputBgClass}`}
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, ''))}
                  required
                />
              </div>

              <button 
                type="submit" 
                className={`w-full bg-[#f4fbf7] border ${borderClass} text-black text-lg font-semibold p-4 rounded-2xl mt-2 hover:-translate-y-1 hover:shadow-sm shadow-sm active:translate-y-0 active:shadow-sm transition-all  ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                {loading ? 'Verificando...' : 'Verificar y Entrar'}
              </button>

              <button 
                type="button" 
                onClick={() => setShowVerification(false)}
                className={`text-xs font-semibold  mt-4 underline decoration-2 ${textColor} hover:text-blue-500`}
              >
                Volver o cambiar correo
              </button>
            </form>
          ) : showReset ? (
            <form onSubmit={resetStep === 1 ? handleForgotPasswordSubmit : handleResetPasswordSubmit} className="space-y-5 animate-in fade-in zoom-in duration-300">
              <div>
                <label className={`block text-sm font-semibold mb-2  ${textColor}`}>Correo Universitario</label>
                <input
                  type="email"
                  placeholder="alumno@utp.edu.pe"
                  className={`w-full p-4 border ${borderClass} rounded-2xl focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors font-bold shadow-inner ${inputBgClass}`}
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
              </div>

              {resetStep === 2 && (
                <>
                  <div>
                    <label className={`block text-sm font-semibold mb-2  ${textColor}`}>Código de 6 dígitos</label>
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="000000"
                      className={`w-full p-4 border ${borderClass} rounded-2xl focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors font-semibold text-center text-2xl tracking-[0.5em] shadow-inner ${inputBgClass}`}
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value.replace(/[^0-9]/g, ''))}
                      required
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-semibold mb-2  ${textColor}`}>Nueva Contraseña</label>
                    <div className="relative">
                      <input
                        type={showResetPassword ? 'text' : 'password'}
                        placeholder="Mínimo 8 caracteres"
                        className={`w-full p-4 pr-12 border ${borderClass} rounded-2xl focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors font-bold shadow-inner ${inputBgClass}`}
                        value={resetPassword}
                        onChange={(e) => setResetPassword(e.target.value)}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowResetPassword((prev) => !prev)}
                        className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 border ${borderClass} rounded-lg ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}
                        aria-label={showResetPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      >
                        {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              <button
                type="submit"
                className={`w-full bg-[#fff8df] border ${borderClass} text-black text-lg font-semibold p-4 rounded-2xl mt-6 hover:-translate-y-1 hover:shadow-sm shadow-sm active:translate-y-0 active:shadow-sm transition-all  ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                {loading ? 'Procesando...' : resetStep === 1 ? 'Enviar código' : 'Cambiar contraseña'}
              </button>

              <button
                type="button"
                onClick={() => { setShowReset(false); setError(''); setSuccess(''); setResetStep(1); }}
                className={`text-xs font-semibold  mt-2 underline decoration-2 ${textColor} hover:text-blue-500`}
              >
                Volver a iniciar sesión
              </button>
            </form>
          ) : isLoginView ? (
            <form onSubmit={handleLoginSubmit} className="space-y-5 animate-in fade-in zoom-in duration-300">
              <div>
                <label className={`block text-sm font-semibold mb-2  ${textColor}`}>Correo Universitario</label>
                <input 
                  type="email" 
                  placeholder="alumno@utp.edu.pe" 
                  className={`w-full p-4 border ${borderClass} rounded-2xl focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors font-bold shadow-inner ${inputBgClass}`}
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={`block text-sm font-semibold mb-2  ${textColor}`}>Contraseña</label>
                <div className="relative">
                  <input 
                    type={showLoginPassword ? 'text' : 'password'} 
                    placeholder="••••••••" 
                    className={`w-full p-4 pr-12 border ${borderClass} rounded-2xl focus:outline-none focus:bg-[#fff8df] focus:text-black transition-colors font-bold shadow-inner ${inputBgClass}`}
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 border ${borderClass} rounded-lg ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}
                    aria-label={showLoginPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <button 
                type="submit" 
                className={`w-full bg-[#f4fbf7] border ${borderClass} text-black text-lg font-semibold p-4 rounded-2xl mt-6 hover:-translate-y-1 hover:shadow-sm shadow-sm active:translate-y-0 active:shadow-sm transition-all flex items-center justify-center gap-2  ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                {loading ? 'Ingresando...' : <>Ingresar <ArrowLeft className="w-5 h-5 rotate-180" /></>}
              </button>
              <button
                type="button"
                onClick={() => { setShowReset(true); setResetStep(1); setError(''); setSuccess(''); setShowVerification(false); }}
                className={`text-xs font-semibold  mt-3 underline decoration-2 ${textColor} hover:text-blue-500`}
              >
                ¿Olvidaste tu contraseña?
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-semibold mb-1  ${textColor}`}>Nombre</label>
                  <input 
                    type="text" 
                    placeholder="Juan" 
                    className={`w-full p-3 border ${borderClass} rounded-xl focus:outline-none focus:bg-[#f7eef3] focus:text-black transition-colors font-bold shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.05)] ${inputBgClass}`}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={`block text-xs font-semibold mb-1  ${textColor}`}>Apellido</label>
                  <input 
                    type="text" 
                    placeholder="Pérez" 
                    className={`w-full p-3 border ${borderClass} rounded-xl focus:outline-none focus:bg-[#f7eef3] focus:text-black transition-colors font-bold shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.05)] ${inputBgClass}`}
                    value={regLastName}
                    onChange={(e) => setRegLastName(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className={`block text-xs font-semibold mb-1  ${textColor}`}>Usuario Único</label>
                <div className="relative">
                  <span className="absolute left-3 top-3.5 font-bold text-slate-500">@</span>
                  <input 
                    type="text" 
                    placeholder="juanperez" 
                    className={`w-full p-3 pl-8 border ${borderClass} rounded-xl focus:outline-none focus:bg-[#f7eef3] focus:text-black transition-colors font-bold shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.05)] ${inputBgClass}`}
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1  ${textColor}`}>Correo Institucional (@utp.edu.pe)</label>
                <input 
                  type="email" 
                  placeholder="alumno@utp.edu.pe" 
                  className={`w-full p-3 border ${borderClass} rounded-xl focus:outline-none focus:bg-[#f7eef3] focus:text-black transition-colors font-bold shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.05)] ${inputBgClass}`}
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className={`block text-xs font-semibold mb-1  ${textColor}`}>Contraseña Segura</label>
                <div className="relative">
                  <input 
                    type={showRegPassword ? 'text' : 'password'} 
                    placeholder="Mínimo 8 caracteres" 
                    className={`w-full p-3 pr-12 border ${borderClass} rounded-xl focus:outline-none focus:bg-[#f7eef3] focus:text-black transition-colors font-bold shadow-[inset_2px_2px_0px_0px_rgba(0,0,0,0.05)] ${inputBgClass}`}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword((prev) => !prev)}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 border ${borderClass} rounded-lg ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'} shadow-sm`}
                    aria-label={showRegPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-[#fff8df] text-black border border-slate-200 rounded-xl p-3 flex items-start gap-3 shadow-sm mt-4">
                <Lock className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <p className="text-xs font-bold leading-tight">
                  Al registrarte, enviaremos un <span className="font-semibold  underline decoration-2">código de 6 dígitos</span> a tu correo. Si no lo ves, revisa <span className="font-semibold ">No deseados / Spam</span>.
                </p>
              </div>

              <button 
                type="submit" 
                className={`w-full bg-[#f7eef3] border ${borderClass} text-black text-lg font-semibold p-4 rounded-2xl mt-4 hover:-translate-y-1 hover:shadow-sm shadow-sm active:translate-y-0 active:shadow-sm transition-all  ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                disabled={loading}
              >
                {loading ? 'Enviando...' : 'Crear mi Cuenta'}
              </button>
            </form>
          )}

        </div>
      </div>

      <footer className={`hidden md:block absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-bold tracking-wide ${isDarkMode ? 'text-zinc-400' : 'text-slate-600'} opacity-80`}>
        Creado y diseñado por Andersson Espinoza
      </footer>
    </div>
  );
}
// 🏁 FIN DEL ARCHIVO: src/views/LandingAuthView.jsx
// ✂️-------------------------------------------------------------------------

