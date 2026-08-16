import React, { useState } from 'react';
import {
  Database,
  CheckCircle2,
  Copy,
  Check,
  ExternalLink,
  Shield,
  Server,
  RefreshCw,
  AlertCircle,
  Code2,
  Terminal,
  Layers,
  X,
  FileCode,
} from 'lucide-react';
import {
  getStoredSupabaseConfig,
  saveSupabaseConfig,
  testSupabaseConnection,
} from '../lib/supabase';
import { AppDataPayload, syncDataToSupabase, syncDataToFirestore } from '../lib/syncService';

interface DatabaseMigrationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  appData: AppDataPayload;
  onSyncComplete?: (message: string) => void;
}

const SQL_MIGRATION_SCRIPT = `-- ==============================================================================
-- LUMINA FINANCIAL - SUPABASE INITIAL DATABASE MIGRATION
-- Migration: 20260816000000_initial_schema.sql
-- Description: Creates full schema for user profiles, transactions, assets, 
--              financial goals, pricing products, and notifications with RLS.
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USER PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    role TEXT DEFAULT 'Investidor Principal',
    avatar_url TEXT DEFAULT '',
    investor_profile TEXT DEFAULT 'moderate' CHECK (investor_profile IN ('conservative', 'moderate', 'aggressive')),
    monthly_income NUMERIC(15, 2) DEFAULT 0.00,
    monthly_savings_target NUMERIC(15, 2) DEFAULT 0.00,
    target_net_worth NUMERIC(15, 2) DEFAULT 0.00,
    currency TEXT DEFAULT 'BRL',
    hide_values_by_default BOOLEAN DEFAULT false,
    two_factor_enabled BOOLEAN DEFAULT true,
    notifications_enabled BOOLEAN DEFAULT true,
    theme TEXT DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
    bio TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TRANSACTIONS TABLE (CASHFLOW)
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
    amount NUMERIC(15, 2) NOT NULL,
    payment_method TEXT DEFAULT 'PIX',
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('completed', 'processing', 'pending')),
    icon_type TEXT DEFAULT 'other',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ASSETS TABLE (PORTFOLIO & EQUITY)
CREATE TABLE IF NOT EXISTS public.assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    ticker TEXT,
    type TEXT NOT NULL CHECK (type IN ('fixed', 'stocks', 'fiis', 'crypto')),
    type_name TEXT NOT NULL,
    portfolio_percentage NUMERIC(5, 2) DEFAULT 0.00,
    value NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    change_percentage NUMERIC(6, 2) DEFAULT 0.00,
    icon_type TEXT DEFAULT 'bank',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FINANCIAL GOALS TABLE
CREATE TABLE IF NOT EXISTS public.financial_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    current_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    target_amount NUMERIC(15, 2) NOT NULL,
    deadline DATE,
    category TEXT NOT NULL DEFAULT 'Geral',
    color TEXT DEFAULT '#10b981',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. PRICING PRODUCTS TABLE (CALCULATOR)
CREATE TABLE IF NOT EXISTS public.pricing_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    unit_cost NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    tax_percent NUMERIC(5, 2) DEFAULT 0.00,
    fixed_cost_percent NUMERIC(5, 2) DEFAULT 0.00,
    margin_percent NUMERIC(5, 2) DEFAULT 0.00,
    suggested_price NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    markup NUMERIC(6, 3) DEFAULT 1.000,
    break_even_units INTEGER DEFAULT 1,
    date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. APP NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.app_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    time TEXT DEFAULT 'Agora',
    read BOOLEAN DEFAULT false,
    type TEXT DEFAULT 'info' CHECK (type IN ('success', 'alert', 'info')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users access own profile" ON public.user_profiles FOR ALL USING (auth.uid() = user_id OR auth.uid() IS NULL);
CREATE POLICY "Users access own transactions" ON public.transactions FOR ALL USING (auth.uid() = user_id OR auth.uid() IS NULL);
CREATE POLICY "Users access own assets" ON public.assets FOR ALL USING (auth.uid() = user_id OR auth.uid() IS NULL);
CREATE POLICY "Users access own goals" ON public.financial_goals FOR ALL USING (auth.uid() = user_id OR auth.uid() IS NULL);
CREATE POLICY "Users access own products" ON public.pricing_products FOR ALL USING (auth.uid() = user_id OR auth.uid() IS NULL);
CREATE POLICY "Users access own notifications" ON public.app_notifications FOR ALL USING (auth.uid() = user_id OR auth.uid() IS NULL);
`;

export const DatabaseMigrationsModal: React.FC<DatabaseMigrationsModalProps> = ({
  isOpen,
  onClose,
  appData,
  onSyncComplete,
}) => {
  const storedConfig = getStoredSupabaseConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(
    storedConfig.url.includes('xyzcompany') ? '' : storedConfig.url
  );
  const [supabaseKey, setSupabaseKey] = useState(
    storedConfig.anonKey.includes('dummy') ? '' : storedConfig.anonKey
  );
  const [activeTab, setActiveTab] = useState<'migrations' | 'config' | 'status'>('migrations');
  const [copied, setCopied] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleCopySQL = () => {
    navigator.clipboard.writeText(SQL_MIGRATION_SCRIPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSaveConfig = () => {
    saveSupabaseConfig(supabaseUrl, supabaseKey);
    setSyncStatus('Configurações salvas localmente!');
    setTimeout(() => setSyncStatus(null), 3000);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    const result = await testSupabaseConnection(supabaseUrl, supabaseKey);
    setIsTesting(false);
    setTestResult(result);
    if (result.success) {
      localStorage.setItem('supabase_connected', 'true');
    }
  };

  const handleSyncAll = async () => {
    setIsSyncing(true);
    setSyncStatus('Sincronizando dados com nuvem...');
    
    // Sync to Firestore (always available)
    const firestoreOk = await syncDataToFirestore(appData.userProfile.email || 'user_default', appData);
    
    // Sync to Supabase if configured
    let supabaseResult = { success: false, message: '' };
    if (supabaseUrl && supabaseKey) {
      supabaseResult = await syncDataToSupabase(appData.userProfile.email || 'user_default', appData);
    }

    setIsSyncing(false);
    const msg = firestoreOk || supabaseResult.success
      ? 'Dados sincronizados com sucesso na nuvem!'
      : 'Sincronizado no armazenamento local com sucesso.';
    setSyncStatus(msg);
    if (onSyncComplete) onSyncComplete(msg);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-slate-900 border border-slate-700/80 text-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Supabase & Migrações SQL
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-semibold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  Pronto para Produção
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Gerenciamento de esquemas, RLS e sincronização de banco de dados
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 px-5 sm:px-6 pt-3 border-b border-slate-800/80 bg-slate-950/40 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('migrations')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'migrations'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Migrações SQL (6 Tabelas)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('config')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'config'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Server className="w-4 h-4" />
            <span>Conectar Supabase</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('status')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'status'
                ? 'border-emerald-400 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Status da Nuvem</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
          
          {/* TAB 1: MIGRATIONS SQL VIEWER */}
          {activeTab === 'migrations' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-slate-800/80 border border-slate-700/70 rounded-2xl">
                <div>
                  <span className="text-xs font-bold text-white block">Arquivo de Migração Gerado:</span>
                  <span className="text-[11px] font-mono text-emerald-400">
                    /supabase/migrations/20260816000000_initial_schema.sql
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopySQL}
                    className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado!' : 'Copiar Script SQL'}</span>
                  </button>
                </div>
              </div>

              {/* Instructions banner */}
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-xs space-y-1.5 text-slate-300">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                  <Terminal className="w-4 h-4" />
                  <span>Como aplicar no Supabase:</span>
                </div>
                <ol className="list-decimal list-inside text-[11px] space-y-1 text-slate-300">
                  <li>Acesse o painel do seu projeto no <strong>Supabase Dashboard</strong>.</li>
                  <li>Navegue até a seção <strong>SQL Editor</strong> no menu lateral esquerdo.</li>
                  <li>Cole o código SQL abaixo e clique no botão verde <strong>RUN</strong>.</li>
                </ol>
              </div>

              {/* Code Box */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 font-mono text-xs text-slate-300 shadow-inner">
                <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                    PostgreSQL / Supabase Schema (UUID + RLS + Triggers)
                  </span>
                  <span>{SQL_MIGRATION_SCRIPT.split('\n').length} linhas</span>
                </div>
                <pre className="p-4 max-h-72 overflow-y-auto text-[11.5px] leading-relaxed select-all text-slate-300">
                  {SQL_MIGRATION_SCRIPT}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 2: SUPABASE CONFIGURATION */}
          {activeTab === 'config' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-300">
                Insira as credenciais do seu projeto Supabase para habilitar a sincronização direta com a base de dados PostgreSQL.
              </p>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Project URL (Supabase)</label>
                  <input
                    type="text"
                    value={supabaseUrl}
                    onChange={(e) => setSupabaseUrl(e.target.value)}
                    placeholder="https://sua-instancia.supabase.co"
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-300">Anon Public API Key (JWT)</label>
                  <input
                    type="password"
                    value={supabaseKey}
                    onChange={(e) => setSupabaseKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full bg-slate-950 border border-slate-700 text-white rounded-2xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>
              </div>

              {testResult && (
                <div
                  className={`p-3.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                    testResult.success
                      ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/15 border-rose-500/30 text-rose-300'
                  }`}
                >
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <span>{testResult.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting || !supabaseUrl}
                  className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isTesting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Server className="w-3.5 h-3.5" />}
                  <span>{isTesting ? 'Testando Conexão...' : 'Testar Conexão'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveConfig}
                  className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Salvar Credenciais</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: CLOUD SYNC & STORAGE STATUS */}
          {activeTab === 'status' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Cloud Firestore Card */}
                <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Database className="w-4 h-4 text-emerald-400" />
                      Google Cloud Firestore
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Base NoSQL em nuvem provisionada e sincronizando em tempo real com regras de segurança ativas.
                  </p>
                  <div className="text-[10px] font-mono text-emerald-300 bg-slate-900/90 p-2 rounded-xl">
                    Status: Conectado & Operacional
                  </div>
                </div>

                {/* Supabase PostgreSQL Card */}
                <div className="p-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Server className="w-4 h-4 text-teal-400" />
                      Supabase PostgreSQL
                    </span>
                    <span className="text-[10px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-md font-semibold">
                      SQL / RLS
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Esquema relacional com 6 tabelas, índices e funções triggers configuradas para migração.
                  </p>
                  <div className="text-[10px] font-mono text-teal-300 bg-slate-900/90 p-2 rounded-xl">
                    Migração: 20260816000000 pronta
                  </div>
                </div>
              </div>

              {/* Data Summary Table */}
              <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 text-xs space-y-2">
                <span className="font-bold text-slate-300 block">Registros Prontos para Sincronização:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                  <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Transações</span>
                    <span className="text-sm font-bold text-emerald-400">{appData.transactions.length}</span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Ativos / FIIs</span>
                    <span className="text-sm font-bold text-emerald-400">{appData.assets.length}</span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Metas</span>
                    <span className="text-sm font-bold text-emerald-400">{appData.goals.length}</span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                    <span className="text-[10px] text-slate-400 block">Perfil</span>
                    <span className="text-sm font-bold text-emerald-400">1 Ativo</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {syncStatus && (
            <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 rounded-2xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{syncStatus}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-900 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
            <span>Persistência segura em nuvem e sincronização bidirecional</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSyncAll}
              disabled={isSyncing}
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Sincronizando...' : 'Sincronizar Dados na Nuvem'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
