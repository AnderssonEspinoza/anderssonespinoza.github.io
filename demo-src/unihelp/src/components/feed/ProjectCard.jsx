// ✂️-------------------------------------------------------------------------
// 📁 RUTA DEL ARCHIVO: src/components/feed/ProjectCard.jsx
// 💡 IMPORTS NECESARIOS:
import React from 'react';
import { CheckCircle, Zap, Ghost, Image as ImageIcon, MessageSquare, Rocket } from 'lucide-react';
import PostCoverLayer from '../ui/PostCoverLayer';
import { isAvatarImage } from '../../lib/avatar';
// 💡 NOTA: Agrega "export default" antes de "function"
// ---------------------------------------------------------------------------
export default function ProjectCard({ post, onClick, onUserClick, isDarkMode, isAdmin = false }) {
  const showAnonymousMask = post.isAnonymous && !isAdmin;
  const displayAuthor = showAnonymousMask ? 'Estudiante Anónimo' : post.author.name;
  const displayAvatar = showAnonymousMask ? '🥷' : post.author.avatar;
  const isForumPost = post.type === 'Foro / Opinión';
  const borderClass = isDarkMode ? 'border-zinc-700' : 'border-slate-200';
  const typeBadgeClass =
    post.type === 'Busco Grupo'
      ? 'bg-[#fff4e5] text-[#9a3412] border-[#fed7aa]'
      : isForumPost
        ? 'bg-[#f7eef3] text-[#7c1d58] border-[#ead7e4]'
      : post.type === 'Duda General'
        ? 'bg-[#f5f3ff] text-[#5b21b6] border-[#ddd6fe]'
        : post.type === 'Laboratorio' || post.type === 'Laboratorio / Tarea'
          ? 'bg-[#ecfdf5] text-[#166534] border-[#bbf7d0]'
          : 'bg-[#eff6ff] text-[#1d4ed8] border-[#bfdbfe]';
  const typeLabel =
    post.type === 'Busco Grupo'
      ? 'Busco Grupo · Colaboración'
      : isForumPost
        ? 'Foro · Opinión'
        : post.type;
  const hasCover = Boolean(post?.postCover?.visual?.postCoverVariant);

  const handleAuthorClick = (e) => {
    e.stopPropagation(); 
    if (!showAnonymousMask) {
      onUserClick(post.author);
    }
  };

  return (
    <div
      onClick={onClick}
      className={`border ${borderClass} rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-0.5 hover:shadow-md transition-all ${isDarkMode ? 'bg-zinc-900' : 'bg-white'} flex flex-col relative`}
    >
      <div className={`${post.bgColor} text-black p-4 border-b ${borderClass} relative min-h-[128px] flex flex-col justify-between ${hasCover ? 'overflow-hidden' : ''}`}>
         {hasCover && <PostCoverLayer cover={post.postCover} />}
         {post.solved && !isForumPost ? (
            <div className={`absolute top-4 right-4 bg-white border ${borderClass} rounded-full px-3 py-1 flex items-center gap-2 z-10`}>
              <CheckCircle className="w-4 h-4 text-black fill-[#a7f3d0]" /> 
              <span className="font-medium text-xs">Resuelto</span>
            </div>
         ) : (
            <div className={`absolute top-4 right-4 bg-white border ${borderClass} rounded-full w-9 h-9 flex items-center justify-center z-10`}>
              {isForumPost ? <MessageSquare className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
            </div>
         )}

         {showAnonymousMask && (
            <div className={`absolute top-4 left-4 bg-[#5a123f] text-white border ${borderClass} rounded-full w-8 h-8 flex items-center justify-center z-10`}>
             <Ghost className="w-4 h-4" />
            </div>
         )}

         <div className="mt-auto pt-6">
            {post.isBoosted && (
              <span className={`bg-[#fff7d6] border border-[#f1df9a] text-[#78350f] text-[11px] font-medium px-3 py-1 rounded-full inline-flex items-center gap-1 mb-2 mr-2 sherly-boost-pulse relative z-10`}>
                <Rocket className="w-3.5 h-3.5" />
                Boost
              </span>
            )}
              <span className={`${typeBadgeClass} border text-[11px] font-medium px-3 py-1 rounded-full inline-block mb-2 relative z-10`}>
              {typeLabel}
            </span>
            <span className={`bg-white border ${borderClass} text-black text-xs font-medium px-3 py-1 rounded-full inline-block mb-3 relative z-10`}>
              {post.course}
            </span>
            <h3 className="text-[20px] md:text-[21px] font-semibold leading-[1.18] tracking-normal relative z-10 line-clamp-2">{post.title}</h3>
         </div>
      </div>

      <div className={`p-4 flex-1 flex flex-col justify-between ${isDarkMode ? 'bg-zinc-900 text-zinc-100' : 'bg-[#fdfdff] text-black'}`}>
        <p className="text-[14px] font-normal mb-3 line-clamp-3 text-black dark:text-zinc-100" style={{ color: isDarkMode ? '#f4f4f5' : '#000000' }}>{post.description}</p>
        
        {post.hasImage && (
          <div className="flex items-center gap-2 mb-4 text-xs font-bold text-blue-500 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 p-2 rounded-lg self-start">
            <ImageIcon className="w-4 h-4" /> Contiene imagen adjunta
          </div>
        )}
        
        <div className={`flex justify-between items-center pt-4 border-t ${isDarkMode ? 'border-zinc-700' : 'border-slate-200'}`}>
          <div 
            className={`flex items-center gap-3 ${showAnonymousMask ? '' : 'hover:opacity-80 transition-opacity z-10'}`}
            onClick={handleAuthorClick}
            title={showAnonymousMask ? '' : 'Ver perfil'}
          >
            <div className={`relative w-10 h-10 rounded-full border ${borderClass} flex items-center justify-center text-lg ${showAnonymousMask ? 'bg-slate-800 text-white' : (isDarkMode ? 'bg-zinc-800' : 'bg-[#fdfbf7]')}`}>
              {isAvatarImage(displayAvatar) ? (
                <img
                  src={displayAvatar}
                  alt={displayAuthor}
                  className="w-full h-full rounded-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                displayAvatar
              )}
              <span className={`absolute -top-1 -right-1 w-5 h-5 md:w-4 md:h-4 rounded-full border ${borderClass} bg-emerald-400 flex items-center justify-center`}>
                <span className="block w-2 h-2 rounded-full bg-black md:hidden"></span>
                <span className="hidden md:block text-black text-[9px] font-semibold leading-none">S</span>
              </span>
            </div>
            <div className="flex flex-col">
              <p className={`text-sm font-semibold leading-tight ${showAnonymousMask ? 'italic text-slate-500' : 'hover:underline'}`}>{displayAuthor}</p>
              {!showAnonymousMask && <p className="text-[10px] font-semibold text-slate-700">@{post.author.username}</p>}
              </div>
            </div>
          <div className={`${isDarkMode ? 'bg-zinc-800 text-zinc-100 border-zinc-700' : 'bg-slate-100 text-black border-slate-200'} px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2 border`}>
            <MessageSquare className="w-4 h-4" /> {post.commentsCount ?? post.comments?.length ?? 0}
          </div>
        </div>
      </div>
    </div>
  );
}
// 🏁 FIN DEL ARCHIVO: src/components/feed/ProjectCard.jsx
// ✂️-------------------------------------------------------------------------

