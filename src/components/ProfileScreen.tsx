import React, { useState, useRef } from 'react';
import {
  User,
  Mail,
  Phone,
  Briefcase,
  Shield,
  Sparkles,
  Save,
  CheckCircle2,
  TrendingUp,
  Target,
  DollarSign,
  Eye,
  EyeOff,
  Bell,
  Lock,
  Download,
  Image as ImageIcon,
  Edit3,
  Sun,
  Moon,
  Palette,
  LogOut,
  Database,
  Code2,
  Upload,
  Camera,
  Trash2,
  AlertCircle,
  FileImage,
} from 'lucide-react';
import { UserProfile, ThemeMode } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';
import { processImageFile } from '../utils/imageUtils';

interface ProfileScreenProps {
  profile: UserProfile;
  totalEquity: number;
  onUpdateProfile: (updatedProfile: UserProfile) => void;
  onOpenEditEquity: () => void;
  onExportData?: () => void;
  onLogout?: () => void;
  onOpenMigrationsModal?: () => void;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
];

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  totalEquity,
  onUpdateProfile,
  onOpenEditEquity,
  onExportData,
  onLogout,
  onOpenMigrationsModal,
}) => {
  const [formData, setFormData] = useState<UserProfile>(profile);
  const [customAvatarUrl, setCustomAvatarUrl] = useState(profile.avatarUrl);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize when profile prop updates externally
  React.useEffect(() => {
    setFormData(profile);
    setCustomAvatarUrl(profile.avatarUrl);
  }, [profile]);

  const handleInputChange = (field: keyof UserProfile, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleFileProcess = async (file: File) => {
    try {
      setUploadError(null);
      setIsProcessingImage(true);
      const dataUrl = await processImageFile(file, 450, 450, 0.9);
      setCustomAvatarUrl(dataUrl);
      setFormData((prev) => ({ ...prev, avatarUrl: dataUrl }));
      setIsProcessingImage(false);
    } catch (err: any) {
      setIsProcessingImage(false);
      setUploadError(err.message || 'Falha ao processar a imagem do dispositivo.');
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
    // reset value so the same file can be selected again if needed
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileProcess(file);
    }
  };

  const handleRemovePhoto = () => {
    const defaultPlaceholder = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
    setCustomAvatarUrl(defaultPlaceholder);
    setFormData((prev) => ({ ...prev, avatarUrl: defaultPlaceholder }));
  };

  const handleThemeChange = (newTheme: ThemeMode) => {
    const updated = {
      ...formData,
      theme: newTheme,
    };
    setFormData(updated);
    onUpdateProfile(updated);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      ...formData,
      avatarUrl: customAvatarUrl || formData.avatarUrl,
    };
    onUpdateProfile(updated);
    setShowSavedFeedback(true);
    setTimeout(() => {
      setShowSavedFeedback(false);
    }, 3000);
  };

  const progressToGoal = Math.min(
    100,
    Math.round((totalEquity / (formData.targetNetWorth || 1)) * 100)
  );

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-200">
      {/* Hidden file input for mobile / computer storage */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept="image/*"
        className="hidden"
        id="profile-avatar-file-input"
      />

      {/* Profile Banner Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        {/* Subtle decorative glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 relative z-10">
          <div className="relative group">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-3 border-emerald-400/80 shadow-lg bg-slate-800 shrink-0">
              <img
                src={customAvatarUrl || formData.avatarUrl}
                alt={formData.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Quick Upload Button directly on the avatar */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Trocar foto pelo dispositivo"
              className="absolute bottom-0 right-0 w-7 h-7 bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-2 border-slate-900 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-md cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-xl font-bold tracking-tight text-white">
                {formData.name || 'Nome do Usuário'}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                <Shield className="w-3 h-3" /> Membro VIP
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">{formData.role || 'Investidor'}</p>
            <p className="text-xs text-slate-400 mt-0.5">{formData.email}</p>

            <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
              <span className="bg-slate-800/80 border border-slate-700 px-3 py-1 rounded-xl text-slate-300">
                Perfil: <strong className="text-emerald-400 capitalize">{formData.investorProfile}</strong>
              </span>
              <button
                type="button"
                onClick={onOpenEditEquity}
                className="flex items-center gap-1 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-300 px-3 py-1 rounded-xl font-semibold transition-colors"
                title="Editar valor do patrimônio total"
              >
                <Edit3 className="w-3 h-3" />
                <span>Patrimônio: {formatCurrencyBRL(totalEquity)}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Target Net Worth Progress Bar */}
        <div className="mt-5 pt-4 border-t border-slate-700/60">
          <div className="flex justify-between text-xs text-slate-300 mb-1.5 font-medium">
            <span className="flex items-center gap-1.5 text-slate-200">
              <Target className="w-3.5 h-3.5 text-emerald-400" />
              Meta de Patrimônio: {formatCurrencyBRL(formData.targetNetWorth || 2000000)}
            </span>
            <span className="font-bold text-emerald-400">{progressToGoal}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-700/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${progressToGoal}%` }}
            />
          </div>
        </div>
      </div>

      {/* Save Success Alert Banner */}
      {showSavedFeedback && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="text-xs font-semibold">
            Perfil atualizado com sucesso! As alterações foram salvas.
          </div>
        </div>
      )}

      {/* Main Profile Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Avatar Customization Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ImageIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Foto do Perfil</h3>
                <p className="text-xs text-slate-500">
                  Carregue direto do armazenamento do seu celular ou computador
                </p>
              </div>
            </div>

            {customAvatarUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors"
                title="Remover foto personalizada"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remover</span>
              </button>
            )}
          </div>

          {/* Device Storage Upload Area & Drag-and-Drop */}
          <div className="space-y-3 pt-1">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-5 text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-2.5 ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-50/70 scale-[1.01]'
                  : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70 hover:border-emerald-400'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-slate-100 flex items-center justify-center text-emerald-600">
                {isProcessingImage ? (
                  <Sparkles className="w-6 h-6 animate-spin text-emerald-600" />
                ) : (
                  <Upload className="w-6 h-6" />
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-800">
                  {isProcessingImage
                    ? 'Processando imagem...'
                    : 'Clique para escolher do Computador ou Celular'}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Suporta Fotos da Galeria, Câmera, JPG, PNG e WEBP (ou arraste aqui)
                </p>
              </div>

              <div className="flex items-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Escolher Arquivo / Foto</span>
                </button>
              </div>
            </div>

            {uploadError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Quick Avatar Presets */}
            <div className="pt-2">
              <label className="text-xs font-semibold text-slate-700 block mb-2">
                Ou escolha um avatar predefinido:
              </label>
              <div className="flex flex-wrap gap-2.5">
                {PRESET_AVATARS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setCustomAvatarUrl(url);
                      setFormData((prev) => ({ ...prev, avatarUrl: url }));
                    }}
                    className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all hover:scale-105 ${
                      customAvatarUrl === url
                        ? 'border-emerald-500 ring-2 ring-emerald-200 scale-105'
                        : 'border-slate-200'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Avatar preset ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Personal Details Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Dados Pessoais</h3>
              <p className="text-xs text-slate-500">Informações de identificação do titular</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Nome Completo
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Ex: Ana Silva"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Cargo / Profissão
              </label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Ex: Engenheira de Software"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                E-mail
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="exemplo@email.com"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Telefone / Contato
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="+55 (11) 98765-4321"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Biografia / Observações
            </label>
            <textarea
              rows={2}
              value={formData.bio || ''}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              className="w-full text-xs px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Notas sobre sua estratégia financeira ou objetivos..."
            />
          </div>
        </div>

        {/* Financial Preferences & Investment Profile */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Planejamento & Perfil Financeiro</h3>
                <p className="text-xs text-slate-500">Parâmetros de renda, metas e perfil de risco</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenEditEquity}
              className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar Patrimônio</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Perfil de Investidor
              </label>
              <select
                value={formData.investorProfile}
                onChange={(e) => handleInputChange('investorProfile', e.target.value)}
                className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="conservative">Conservador (Foco em Renda Fixa / Segurança)</option>
                <option value="moderate">Moderado (Equilíbrio entre Renda Fixa e Ações)</option>
                <option value="aggressive">Arrojado (Foco em Rentabilidade e Renda Variável)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Moeda Padrão
              </label>
              <select
                value={formData.currency}
                onChange={(e) => handleInputChange('currency', e.target.value)}
                className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="BRL">Real Brasileiro (BRL - R$)</option>
                <option value="USD">Dólar Americano (USD - $)</option>
                <option value="EUR">Euro (EUR - €)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Renda Mensal Estimada (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monthlyIncome}
                  onChange={(e) => handleInputChange('monthlyIncome', parseFloat(e.target.value) || 0)}
                  className="w-full text-xs font-bold pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="15000"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Meta de Aporte Mensal (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.monthlySavingsTarget}
                  onChange={(e) => handleInputChange('monthlySavingsTarget', parseFloat(e.target.value) || 0)}
                  className="w-full text-xs font-bold pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="5000"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Meta de Patrimônio Total Alvo (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  value={formData.targetNetWorth}
                  onChange={(e) => handleInputChange('targetNetWorth', parseFloat(e.target.value) || 0)}
                  className="w-full text-xs font-bold pl-9 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="2000000"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Appearance & Theme Selector Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Aparência & Tema da Aplicação</h3>
              <p className="text-xs text-slate-500">
                Alterne entre o modo diurno e modo escuro para visualização noturna
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {/* Light Mode Option */}
            <button
              type="button"
              id="theme-light-btn"
              onClick={() => handleThemeChange('light')}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer relative text-left ${
                formData.theme !== 'dark'
                  ? 'border-emerald-500 bg-emerald-50/50 text-slate-900 shadow-xs ring-2 ring-emerald-200'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/60 text-slate-700 hover:bg-slate-100/60'
              }`}
            >
              {formData.theme !== 'dark' && (
                <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center mb-2.5">
                <Sun className={`w-5 h-5 ${formData.theme !== 'dark' ? 'text-amber-500' : 'text-slate-400'}`} />
              </div>
              <span className="text-xs font-bold text-slate-900">Tema Claro</span>
              <span className="text-[10.5px] text-slate-500 mt-0.5 font-medium">Modo Diurno Padrão</span>
            </button>

            {/* Dark Mode Option */}
            <button
              type="button"
              id="theme-dark-btn"
              onClick={() => handleThemeChange('dark')}
              className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all cursor-pointer relative text-left ${
                formData.theme === 'dark'
                  ? 'border-emerald-500 bg-slate-900 text-white shadow-xs ring-2 ring-emerald-400/40'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/60 text-slate-700 hover:bg-slate-100/60'
              }`}
            >
              {formData.theme === 'dark' && (
                <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-900" />
              )}
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 shadow-xs flex items-center justify-center mb-2.5">
                <Moon className={`w-5 h-5 ${formData.theme === 'dark' ? 'text-emerald-400' : 'text-slate-400'}`} />
              </div>
              <span className={`text-xs font-bold ${formData.theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                Tema Escuro
              </span>
              <span className={`text-[10.5px] ${formData.theme === 'dark' ? 'text-slate-300' : 'text-slate-500'} mt-0.5 font-medium`}>
                Visualização Noturna
              </span>
            </button>
          </div>
        </div>

        {/* Security & Preferences */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3.5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Segurança & Privacidade</h3>
              <p className="text-xs text-slate-500">Configurações de proteção e notificações</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100 pt-1">
            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Autenticação em 2 Etapas</span>
                <span className="text-[11px] text-slate-500">Adiciona uma camada extra de segurança ao entrar</span>
              </div>
              <button
                type="button"
                onClick={() => handleInputChange('twoFactorEnabled', !formData.twoFactorEnabled)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  formData.twoFactorEnabled ? 'bg-emerald-600' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full transition-transform absolute top-1 ${
                    formData.twoFactorEnabled ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>

            <div className="py-3 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Notificações Inteligentes</span>
                <span className="text-[11px] text-slate-500">Receber alertas de vencimento de contas e relatórios</span>
              </div>
              <button
                type="button"
                onClick={() => handleInputChange('notificationsEnabled', !formData.notificationsEnabled)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  formData.notificationsEnabled ? 'bg-emerald-600' : 'bg-slate-200'
                }`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full transition-transform absolute top-1 ${
                    formData.notificationsEnabled ? 'right-1' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Supabase & Cloud Database Integration Card */}
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  Supabase & Banco de Dados
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">
                    PostgreSQL / Cloud
                  </span>
                </h3>
                <p className="text-xs text-slate-500">
                  Migrações SQL geradas (6 tabelas, RLS e triggers) e sincronização na nuvem
                </p>
              </div>
            </div>

            {onOpenMigrationsModal && (
              <button
                type="button"
                id="open-migrations-modal-btn"
                onClick={onOpenMigrationsModal}
                className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition-all shadow-xs cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Ver Migrações & Conexão</span>
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="submit"
            id="save-profile-btn"
            className="flex-1 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 active:scale-[0.98] text-white py-3.5 px-5 rounded-2xl font-bold text-sm shadow-md transition-all cursor-pointer"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>Salvar Alterações do Perfil</span>
          </button>

          {onExportData && (
            <button
              type="button"
              onClick={onExportData}
              className="flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 py-3.5 px-4 rounded-2xl font-semibold text-xs transition-colors shadow-2xs cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Dados</span>
            </button>
          )}

          {onLogout && (
            <button
              type="button"
              id="logout-btn"
              onClick={onLogout}
              className="flex items-center justify-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200/80 py-3.5 px-4 rounded-2xl font-bold text-xs transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair da Conta</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
};
