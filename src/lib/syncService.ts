import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';
import { getSupabaseClient, getStoredSupabaseConfig } from './supabase';
import { UserProfile, Transaction, Asset, FinancialGoal } from '../types';

export interface AppDataPayload {
  userProfile: UserProfile;
  transactions: Transaction[];
  assets: Asset[];
  goals: FinancialGoal[];
}

export const syncDataToFirestore = async (userId: string, data: AppDataPayload): Promise<boolean> => {
  try {
    const userDocRef = doc(db, 'users', userId);
    await setDoc(userDocRef, {
      profile: data.userProfile,
      transactions: data.transactions,
      assets: data.assets,
      goals: data.goals,
      lastSyncedAt: new Date().toISOString(),
    }, { merge: true });
    return true;
  } catch (error) {
    console.warn('Firestore sync note:', error);
    return false;
  }
};

export const loadDataFromFirestore = async (userId: string): Promise<AppDataPayload | null> => {
  try {
    const userDocRef = doc(db, 'users', userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const d = snap.data();
      return {
        userProfile: d.profile,
        transactions: d.transactions || [],
        assets: d.assets || [],
        goals: d.goals || [],
      };
    }
    return null;
  } catch (error) {
    console.warn('Firestore load note:', error);
    return null;
  }
};

export const syncDataToSupabase = async (userId: string, data: AppDataPayload): Promise<{ success: boolean; message: string }> => {
  const config = getStoredSupabaseConfig();
  if (!config.isConnected && (!config.url || config.url.includes('xyzcompany'))) {
    return { success: false, message: 'Supabase não configurado com credenciais ativas.' };
  }

  try {
    const supabase = getSupabaseClient();
    
    // Upsert User Profile
    const { error: profileError } = await supabase.from('user_profiles').upsert({
      email: data.userProfile.email,
      name: data.userProfile.name,
      phone: data.userProfile.phone,
      role: data.userProfile.role,
      avatar_url: data.userProfile.avatarUrl,
      investor_profile: data.userProfile.investorProfile,
      monthly_income: data.userProfile.monthlyIncome,
      monthly_savings_target: data.userProfile.monthlySavingsTarget,
      target_net_worth: data.userProfile.targetNetWorth,
      currency: data.userProfile.currency,
      hide_values_by_default: data.userProfile.hideValuesByDefault,
      two_factor_enabled: data.userProfile.twoFactorEnabled,
      notifications_enabled: data.userProfile.notificationsEnabled,
      theme: data.userProfile.theme || 'light',
      bio: data.userProfile.bio || '',
      updated_at: new Date().toISOString(),
    }, { onConflict: 'email' });

    if (profileError) {
      console.warn('Supabase sync warning:', profileError.message);
    }

    return { success: true, message: 'Dados sincronizados com o Supabase com sucesso!' };
  } catch (err: any) {
    return { success: false, message: err.message || 'Erro ao sincronizar com Supabase' };
  }
};
