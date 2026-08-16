import React, { useState } from 'react';
import { Bell, User, Check, X, Shield, Sparkles, LogOut } from 'lucide-react';
import { AppNotification } from '../types';

interface HeaderProps {
  title?: string;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onClearAllNotifications: () => void;
  userName?: string;
  userAvatarUrl?: string;
  onUpdateUserAvatar?: (url: string) => void;
  onNavigateToProfile?: () => void;
  onLogout?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'Controle Financeiro',
  notifications,
  onMarkNotificationRead,
  onClearAllNotifications,
  userName = 'Ana Silva',
  userAvatarUrl = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  onUpdateUserAvatar,
  onNavigateToProfile,
  onLogout,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [customAvatarInput, setCustomAvatarInput] = useState('');

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleAvatarSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customAvatarInput.trim() && onUpdateUserAvatar) {
      onUpdateUserAvatar(customAvatarInput.trim());
      setShowProfileModal(false);
      setCustomAvatarInput('');
    }
  };

  const sampleAvatars = [
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  ];

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 py-3.5 flex items-center justify-between transition-all">
        {/* Left: Avatar & Title */}
        <div className="flex items-center space-x-3">
          <button
            id="user-avatar-btn"
            onClick={() => setShowProfileModal(true)}
            className="relative group focus:outline-none"
            title="Alterar perfil / foto"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-slate-200 group-hover:border-emerald-500 transition-colors bg-slate-100 flex items-center justify-center shadow-xs">
              {userAvatarUrl ? (
                <img
                  src={userAvatarUrl}
                  alt="Avatar"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-5 h-5 text-slate-500" />
              )}
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full"></span>
          </button>

          <div className="flex flex-col">
            <h1 className="text-lg font-bold text-slate-900 tracking-tight leading-tight flex items-center gap-1.5">
              {title}
            </h1>
            <span className="text-xs text-slate-500 font-medium hidden sm:inline-block">
              {userName} • Gestão Premium
            </span>
          </div>
        </div>

        {/* Right: Notifications & Quick Badge */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <button
              id="notifications-bell-btn"
              onClick={() => setShowNotifications(!showNotifications)}
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-700 hover:text-slate-900 hover:bg-slate-100 active:bg-slate-200 transition-colors relative"
              aria-label="Notificações"
            >
              <Bell className="w-5 h-5 text-slate-700" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white animate-pulse" />
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900 text-sm">Notificações</h3>
                    {unreadCount > 0 && (
                      <span className="text-[11px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                        {unreadCount} nova{unreadCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={onClearAllNotifications}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-medium cursor-pointer"
                    >
                      Marcar lidas
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 text-sm">
                      Nenhuma notificação no momento.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => onMarkNotificationRead(n.id)}
                        className={`p-3.5 hover:bg-slate-50/80 transition-colors cursor-pointer flex gap-3 items-start ${
                          !n.read ? 'bg-emerald-50/30' : ''
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                            !n.read ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                          <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Profile / Avatar Modal */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-lg">Perfil do Usuário</h3>
              <button
                onClick={() => setShowProfileModal(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-emerald-500 shadow-sm shrink-0">
                  <img
                    src={userAvatarUrl}
                    alt="Current Avatar"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">{userName}</h4>
                  <p className="text-xs text-slate-500">Conta Executiva Premium</p>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1">
                    <Shield className="w-3 h-3" /> Verificado
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-2">
                  Escolher avatar rápido:
                </label>
                <div className="flex gap-3">
                  {sampleAvatars.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onUpdateUserAvatar && onUpdateUserAvatar(url)}
                      className={`w-12 h-12 rounded-full overflow-hidden border-2 transition-transform hover:scale-105 ${
                        userAvatarUrl === url ? 'border-emerald-500 ring-2 ring-emerald-200' : 'border-slate-200'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`Sample ${idx}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Perfil & Sessão</span>
                  <span className="text-[11px] text-slate-500">Configurações, dados pessoais e metas</span>
                </div>
                <div className="flex items-center gap-2">
                  {onNavigateToProfile && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileModal(false);
                        onNavigateToProfile();
                      }}
                      className="text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg transition-colors shadow-2xs whitespace-nowrap cursor-pointer"
                    >
                      Abrir Perfil
                    </button>
                  )}
                  {onLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileModal(false);
                        onLogout();
                      }}
                      title="Sair da Conta"
                      className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200/80 px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sair</span>
                    </button>
                  )}
                </div>
              </div>

              <form onSubmit={handleAvatarSubmit} className="space-y-3 pt-2">
                <label className="text-xs font-semibold text-slate-700 block">
                  Ou insira a URL de uma imagem personalizada:
                </label>
                <input
                  type="url"
                  placeholder="https://exemplo.com/minha-foto.jpg"
                  value={customAvatarInput}
                  onChange={(e) => setCustomAvatarInput(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowProfileModal(false)}
                    className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition-colors shadow-xs"
                  >
                    Salvar Imagem
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
