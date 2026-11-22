// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/views/CreatePostView.jsx
// 💡 IMPORTS NECESARIOS:
import React, { useEffect, useState } from 'react';
import { ArrowLeft, ImagePlus, Image as ImageIcon, X } from 'lucide-react';
import { optimizeImageForUpload } from '../lib/imageUpload';
// 💡 NOTA: Agrega "export default" antes de "function"
// ---------------------------------------------------------------------------
const FORUM_TOPICS = ['Profesores', 'Cursos', 'Sede', 'Consejos', 'Eventos', 'Trámites', 'Vida universitaria', 'Random universitario'];

const getInitialFormData = (initialData = null) => ({
  course: initialData?.course || '',
  type: initialData?.type || '',
  title: initialData?.title || '',
  description: initialData?.description || '',
  tried: initialData?.tried || '',
  blocked: initialData?.blocked || '',
  isAnonymous: Boolean(initialData?.isAnonymous),
  imageUrl: initialData?.imageUrl || null,
  imageName: initialData?.imageUrl ? 'Imagen actual' : '',
  groupObjective: initialData?.groupObjective || '',
  groupSpots: initialData?.groupSpots ?? '',
  groupMode: initialData?.groupMode || '',
  groupContactChannel: initialData?.groupContactChannel || '',
  groupContactValue: initialData?.groupContactValue || ''
});

export default function CreatePostView({ onCancel, onSubmit, onUploadImage, onSearchUsers, isDarkMode, initialData = null, submitLabel, viewTitle }) {
  const [formData, setFormData] = useState(() => getInitialFormData(initialData));
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(initialData?.imageUrl || '');
  const [inviteQuery, setInviteQuery] = useState('');
  const [inviteResults, setInviteResults] = useState([]);
  const [selectedInviteUsers, setSelectedInviteUsers] = useState([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [searchUsersError, setSearchUsersError] = useState('');

  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const bgClass = isDarkMode ? 'bg-zinc-900' : 'bg-white';
  const textClass = isDarkMode ? 'text-white' : 'text-black';
  const inputBgClass = isDarkMode ? 'bg-zinc-800 text-white focus:text-black' : 'bg-white text-black';
  const isGroupPost = formData.type === 'Busco Grupo';
  const isForumPost = formData.type === 'Foro / Opinión';
  const isHelpPost = !isGroupPost && !isForumPost;
  const isEditing = Boolean(initialData?.id);
  const courseLabel = isForumPost ? 'Tema / Etiqueta' : 'Curso / Tema';
  const coursePlaceholder = isForumPost ? 'Ej. Profesores, Cursos, Sede...' : 'Ej. Algoritmos';
  const titleLabel = isGroupPost ? 'Título del grupo' : isForumPost ? 'Título de la conversación' : 'Título del problema';
  const titlePlaceholder = isGroupPost
    ? 'Ej. Grupo para Hackathon IA UTP'
    : isForumPost
      ? 'Ej. ¿Qué profe recomiendan para Base de Datos?'
      : 'Ej. Error 500 al conectar DB';
  const descriptionLabel = isGroupPost ? 'Descripción del grupo' : isForumPost ? 'Qué quieres conversar' : 'Contexto General';
  const descriptionPlaceholder = isGroupPost
    ? 'Cuéntales qué buscan y qué esperan del equipo...'
    : isForumPost
      ? 'Cuenta tu opinión, experiencia o pregunta para que la comunidad comente...'
      : 'Explica de qué trata...';

  useEffect(() => {
    setFormData(getInitialFormData(initialData));
    setPreviewUrl(initialData?.imageUrl || '');
    setInviteQuery('');
    setInviteResults([]);
    setSelectedInviteUsers([]);
    setSearchUsersError('');
  }, [initialData]);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploading(true);
    try {
      const optimizedFile = await optimizeImageForUpload(file);
      const localPreview = URL.createObjectURL(optimizedFile);
      setPreviewUrl(localPreview);
      const imageUrl = await onUploadImage(optimizedFile);
      setFormData((prev) => ({
        ...prev,
        imageUrl,
        imageName: optimizedFile.name
      }));
    } catch (err) {
      setUploadError(err.message || 'Error al subir la imagen');
      setPreviewUrl('');
      setFormData((prev) => ({
        ...prev,
        imageUrl: null,
        imageName: ''
      }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = () => {
    setFormData((prev) => ({
      ...prev,
      imageUrl: null,
      imageName: ''
    }));
    setPreviewUrl('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submitting || uploading) return;
    setSubmitError('');
    setSubmitting(true);
    Promise.resolve(
      onSubmit({
        ...formData,
        invitedUserIds: selectedInviteUsers.map((u) => u.id)
      })
    )
      .catch((err) => {
        setSubmitError(err?.message || 'No se pudo publicar el post');
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const addInviteUser = (user) => {
    setSelectedInviteUsers((prev) => {
      if (prev.some((u) => u.id === user.id)) return prev;
      return [...prev, user];
    });
    setInviteQuery('');
    setInviteResults([]);
  };

  const removeInviteUser = (userId) => {
    setSelectedInviteUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  useEffect(() => {
    let cancelled = false;
    const doSearch = async () => {
      if (!isGroupPost || typeof onSearchUsers !== 'function') {
        setInviteResults([]);
        setSearchingUsers(false);
        return;
      }

      const query = inviteQuery.trim();
      if (query.length < 2) {
        setInviteResults([]);
        setSearchUsersError('');
        setSearchingUsers(false);
        return;
      }

      setSearchingUsers(true);
      setSearchUsersError('');
      try {
        const users = await onSearchUsers(query);
        if (cancelled) return;
        const selectedIds = new Set(selectedInviteUsers.map((u) => u.id));
        setInviteResults((users || []).filter((u) => !selectedIds.has(u.id)));
      } catch (err) {
        if (cancelled) return;
        setSearchUsersError(err?.message || 'No se pudo buscar estudiantes');
      } finally {
        if (!cancelled) setSearchingUsers(false);
      }
    };

    const t = setTimeout(doSearch, 280);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [inviteQuery, isGroupPost, selectedInviteUsers, onSearchUsers]);

  return (
    <div className={`h-full w-full ${bgClass} flex flex-col md:border-x ${borderClass} min-h-screen transition-colors duration-300`}>
      <div className={`flex justify-between items-center p-6 border-b ${borderClass} sticky top-0 ${bgClass} z-20`}>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className={`p-2 rounded-xl border ${borderClass} ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className={`text-[22px] md:text-[24px] font-semibold tracking-tight ${textClass}`}>{viewTitle || (isEditing ? 'Editar Post' : 'Crear Post')}</h1>
        </div>
        <button type="button" onClick={onCancel} className={`font-semibold  border ${borderClass} px-4 py-2 rounded-xl shadow-sm hover:bg-[#f7eef3] hover:text-black ${isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black'}`}>
          Cancelar
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-10 pb-32">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className={`block text-sm font-semibold  mb-2 ${textClass}`}>{courseLabel}</label>
              <input required name="course" value={formData.course} onChange={handleChange} placeholder={coursePlaceholder} className={`w-full p-4 border ${borderClass} rounded-2xl font-medium shadow-sm focus:outline-none focus:bg-[#fff8df] ${inputBgClass}`} />
              {isForumPost && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {FORUM_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, course: topic }))}
                      className={`border ${borderClass} px-3 py-1 rounded-full text-xs font-semibold  shadow-sm ${formData.course === topic ? 'bg-[#fff8df] text-black' : (isDarkMode ? 'bg-zinc-800 text-white' : 'bg-white text-black')}`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className={`block text-sm font-semibold  mb-2 ${textClass}`}>Tipo</label>
              <select required disabled={isEditing} name="type" value={formData.type} onChange={handleChange} className={`w-full p-4 border ${borderClass} rounded-2xl font-medium shadow-sm focus:outline-none focus:bg-[#fff8df] appearance-none ${inputBgClass} ${isEditing ? 'opacity-70 cursor-not-allowed' : ''}`}>
                <option value="">Seleccionar...</option>
                <option value="Proyecto Final">Proyecto Final</option>
                <option value="Laboratorio">Laboratorio / Tarea</option>
                <option value="Duda General">Duda General</option>
                <option value="Foro / Opinión">Foro / Opinión</option>
                <option value="Busco Grupo">Busco Grupo</option>
              </select>
            </div>
          </div>

          {isForumPost && (
            <div className={`bg-[#ddd6fe] text-black p-5 rounded-2xl border ${borderClass} shadow-sm`}>
              <p className="text-lg font-semibold ">Modo foro universitario</p>
              <p className="mt-1 font-bold text-sm">
                Úsalo para conversar sobre cursos, profes, sede, consejos, trámites, eventos o vida universitaria. Estos posts no se marcan como resueltos.
              </p>
            </div>
          )}

          {formData.type === 'Busco Grupo' && (
            <div className={`bg-[#eff6ff] text-black p-6 rounded-2xl border ${borderClass} shadow-sm space-y-4`}>
              <p className="text-lg font-semibold ">Datos del grupo</p>
              <div>
                <label className="block text-sm font-semibold  mb-2">Objetivo (opcional)</label>
                <input
                  name="groupObjective"
                  value={formData.groupObjective}
                  onChange={handleChange}
                  placeholder="Estudio, hackathon, proyecto..."
                  className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none`}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold  mb-1">Cupos</label>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    name="groupSpots"
                    value={formData.groupSpots}
                    onChange={handleChange}
                    placeholder="2"
                    className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold  mb-1">Modalidad</label>
                  <select
                    name="groupMode"
                    value={formData.groupMode}
                    onChange={handleChange}
                    className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none`}
                  >
                    <option value="">Seleccionar</option>
                    <option value="Presencial">Presencial</option>
                    <option value="Virtual">Virtual</option>
                    <option value="Mixto">Mixto</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold  mb-1">Canal</label>
                  <select
                    name="groupContactChannel"
                    value={formData.groupContactChannel}
                    onChange={handleChange}
                    className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none`}
                  >
                    <option value="">Seleccionar</option>
                    <option value="Discord">Discord</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>
              <div>
                  <label className="block text-sm font-semibold  mb-2">Link del grupo (privado, opcional)</label>
                  <input
                    name="groupContactValue"
                    value={formData.groupContactValue}
                    onChange={handleChange}
                    placeholder="Discord o WhatsApp (solo miembros aceptados lo verán)"
                    className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none`}
                  />
              </div>
              <div>
                <label className="block text-sm font-semibold  mb-2">Invitar estudiantes (opcional)</label>
                <input
                  value={inviteQuery}
                  onChange={(e) => setInviteQuery(e.target.value)}
                  placeholder="Busca por nombre, @username o correo"
                  className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none`}
                />
                {searchingUsers && (
                  <p className="text-xs font-semibold  mt-2 text-slate-700">Buscando...</p>
                )}
                {searchUsersError && (
                  <p className="text-xs font-semibold  mt-2 text-red-600">{searchUsersError}</p>
                )}
                {inviteResults.length > 0 && (
                  <div className={`mt-2 border ${borderClass} rounded-xl bg-white max-h-44 overflow-y-auto`}>
                    {inviteResults.map((user) => (
                      <button
                        type="button"
                        key={user.id}
                        onClick={() => addInviteUser(user)}
                        className={`w-full text-left px-3 py-2 border-b last:border-b-0 border-slate-200 hover:bg-[#fff8df] transition-colors`}
                      >
                        <p className="font-semibold text-sm">{user.name} <span className="opacity-70">@{user.username}</span></p>
                        {user.maskedEmail && <p className="text-xs font-bold text-slate-600">{user.maskedEmail}</p>}
                      </button>
                    ))}
                  </div>
                )}
                {selectedInviteUsers.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedInviteUsers.map((user) => (
                      <span key={user.id} className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${borderClass} bg-white text-black font-semibold text-xs`}>
                        {user.name}
                        <button
                          type="button"
                          onClick={() => removeInviteUser(user.id)}
                          className={`w-5 h-5 rounded-full border border-slate-200 flex items-center justify-center`}
                          aria-label={`Quitar a ${user.name}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          <div>
            <label className={`block text-sm font-semibold  mb-2 ${textClass}`}>
              {titleLabel}
            </label>
            <input
              required
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={titlePlaceholder}
              className={`w-full p-4 border ${borderClass} rounded-2xl font-medium shadow-sm focus:outline-none focus:bg-[#fff8df] text-lg ${inputBgClass}`}
            />
          </div>

          <div>
            <label className={`block text-sm font-semibold  mb-2 ${textClass}`}>
              {descriptionLabel}
            </label>
            <textarea
              required
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder={descriptionPlaceholder}
              className={`w-full p-4 border ${borderClass} rounded-2xl font-medium shadow-sm focus:outline-none focus:bg-[#fff8df] resize-none ${inputBgClass}`}
            ></textarea>
          </div>

          {isHelpPost && (
            <div className={`bg-[#fff8df] text-black p-6 rounded-2xl border ${borderClass} shadow-sm relative`}>
               <div className={`absolute -top-3 -right-3 bg-white border ${borderClass} rounded-full p-2 rotate-12`}>🛠️</div>
              <label className="block text-xl font-semibold  mb-2">Qué has intentado (opcional)</label>
              <textarea name="tried" value={formData.tried} onChange={handleChange} rows="2" placeholder="Leí la doc, probé X función..." className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none resize-none shadow-inner`}></textarea>
            </div>
          )}

          {isHelpPost && (
            <div className={`bg-[#f7eef3] text-black p-6 rounded-2xl border ${borderClass} shadow-sm relative`}>
              <div className={`absolute -top-3 -right-3 bg-white border ${borderClass} rounded-full p-2 -rotate-12`}>🛑</div>
              <label className="block text-xl font-semibold  mb-2">Dónde estás bloqueado (opcional)</label>
              <textarea name="blocked" value={formData.blocked} onChange={handleChange} rows="2" placeholder="Consola arroja el error..." className={`w-full p-3 bg-white text-black border ${borderClass} rounded-xl font-bold focus:outline-none resize-none shadow-inner`}></textarea>
            </div>
          )}

          <div className={`border border-dashed ${formData.imageUrl ? 'border-blue-500 bg-blue-50' : (isDarkMode ? 'border-zinc-600 bg-zinc-800' : 'border-slate-300 bg-slate-50')} rounded-2xl p-6 flex flex-col items-center justify-center text-center transition-colors group`}>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              id="imageUpload"
              onChange={handleFileChange}
            />
            {formData.imageUrl ? (
              <div className="w-full">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 text-blue-600 font-semibold  text-sm">
                    <ImagePlus className="w-5 h-5" /> Imagen adjunta
                  </div>
                  <button type="button" onClick={removeImage} className="text-xs font-semibold  flex items-center gap-1">
                    <X className="w-4 h-4" /> Quitar
                  </button>
                </div>
                {previewUrl ? (
                  <img src={previewUrl} alt="preview" className="w-full max-h-64 object-contain rounded-xl border border-slate-200" />
                ) : (
                  <p className="text-sm font-bold">{formData.imageName}</p>
                )}
              </div>
            ) : (
              <label htmlFor="imageUpload" className="w-full cursor-pointer">
                <ImageIcon className={`w-10 h-10 mb-2 mx-auto ${isDarkMode ? 'text-zinc-500' : 'text-slate-400'} group-hover:text-black`} />
                <p className={`font-semibold  text-sm ${isDarkMode ? 'text-zinc-300' : 'text-slate-700'} group-hover:text-black`}>{isForumPost ? 'Añadir imagen opcional' : 'Añadir Captura del Error'}</p>
                <p className={`text-xs font-bold mt-1 ${isDarkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Opcional (max 1MB)</p>
              </label>
            )}
          </div>

          {uploading && (
            <div className="text-xs font-semibold  text-blue-600">Subiendo imagen...</div>
          )}
          {uploadError && (
            <div className="text-xs font-semibold  text-red-600">{uploadError}</div>
          )}
          {submitError && (
            <div className="text-xs font-semibold  text-red-600">{submitError}</div>
          )}

          <div className={`bg-slate-800 text-white p-5 rounded-2xl border ${borderClass} flex items-center gap-4 shadow-sm`}>
            <input
              type="checkbox"
              name="isAnonymous"
              id="isAnonymous"
              checked={formData.isAnonymous}
              onChange={handleChange}
              className={`w-8 h-8 rounded-lg border ${borderClass} accent-[#a7f3d0] cursor-pointer`}
            />
            <label htmlFor="isAnonymous" className="flex-1 cursor-pointer">
              <span className="block font-semibold  text-lg">Publicar como Anónimo 🥷</span>
              <span className="block text-sm opacity-80 font-medium">{isForumPost ? 'Nadie verá tu nombre en la conversación.' : 'Nadie verá tu nombre, pero podrás marcar la solución.'}</span>
            </label>
          </div>

          <button type="submit" disabled={uploading || submitting} className={`w-full ${isDarkMode ? 'bg-white text-black' : 'bg-[#5a123f] text-white'} text-2xl font-semibold p-5 rounded-2xl border ${borderClass} hover:bg-[#eff6ff] hover:text-black hover:-translate-y-1 shadow-sm hover:shadow-sm transition-all mt-6  ${(uploading || submitting) ? 'opacity-70 cursor-not-allowed' : ''}`}>
            {submitting ? (isEditing ? 'Guardando...' : 'Publicando...') : (submitLabel || (isEditing ? 'Guardar cambios' : 'Publicar al mundo'))}
          </button>
        </form>
      </div>
    </div>
  );
}
// 🏁 FIN DEL ARCHIVO: src/views/CreatePostView.jsx
// ✂️-------------------------------------------------------------------------

