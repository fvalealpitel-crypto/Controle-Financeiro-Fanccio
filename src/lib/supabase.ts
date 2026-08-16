import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Default / fallback credentials (or configured via localStorage / env)
const metaEnv = (import.meta as any).env || {};
const DEFAULT_SUPABASE_URL = (metaEnv.VITE_SUPABASE_URL as string) || 'https://xyzcompany.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = (metaEnv.VITE_SUPABASE_ANON_KEY as string) || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy_anon_key';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
}

export const getStoredSupabaseConfig = (): SupabaseConfig => {
  const url = localStorage.getItem('supabase_url') || DEFAULT_SUPABASE_URL;
  const anonKey = localStorage.getItem('supabase_anon_key') || DEFAULT_SUPABASE_ANON_KEY;
  const isConnected = localStorage.getItem('supabase_connected') === 'true';
  return { url, anonKey, isConnected };
};

export const saveSupabaseConfig = (url: string, anonKey: string): void => {
  localStorage.setItem('supabase_url', url);
  localStorage.setItem('supabase_anon_key', anonKey);
};

let clientInstance: SupabaseClient | null = null;

export const getSupabaseClient = (customUrl?: string, customKey?: string): SupabaseClient => {
  const config = getStoredSupabaseConfig();
  const targetUrl = customUrl || config.url;
  const targetKey = customKey || config.anonKey;

  if (!clientInstance || customUrl || customKey) {
    clientInstance = createClient(targetUrl, targetKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return clientInstance;
};

// Check if credentials are valid & can query Supabase
export const testSupabaseConnection = async (url: string, anonKey: string): Promise<{ success: boolean; message: string }> => {
  try {
    if (!url.startsWith('https://') || !url.includes('.supabase.co')) {
      return {
        success: false,
        message: 'A URL do Supabase deve ser no formato https://<project-ref>.supabase.co',
      };
    }
    if (!anonKey || anonKey.length < 20) {
      return {
        success: false,
        message: 'A anon key do Supabase é inválida ou muito curta.',
      };
    }

    const testClient = createClient(url, anonKey);
    // Simple ping check
    const { error } = await testClient.from('user_profiles').select('count', { count: 'exact', head: true });
    
    // Even if table doesn't exist yet (before migrations), auth token check / 404 vs 401 tells us connectivity
    if (error && error.code === 'PGRST301') {
      return { success: false, message: `Erro de autorização (JWT/Key): ${error.message}` };
    }
    
    return {
      success: true,
      message: 'Conexão com o Supabase estabelecida com sucesso!',
    };
  } catch (err: any) {
    return {
      success: false,
      message: err.message || 'Falha ao conectar com o Supabase.',
    };
  }
};
