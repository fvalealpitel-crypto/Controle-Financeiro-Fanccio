export type ScreenType = 'dashboard' | 'portfolio' | 'cashflow' | 'reports' | 'pricing' | 'profile';
export type ThemeMode = 'light' | 'dark';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: string;
  avatarUrl: string;
  investorProfile: 'conservative' | 'moderate' | 'aggressive';
  monthlyIncome: number;
  monthlySavingsTarget: number;
  targetNetWorth: number;
  currency: string;
  hideValuesByDefault: boolean;
  twoFactorEnabled: boolean;
  notificationsEnabled: boolean;
  theme?: ThemeMode;
  bio?: string;
}

export interface Transaction {
  id: string;
  title: string;
  category: string;
  type: 'income' | 'expense';
  amount: number;
  paymentMethod: string;
  date: string; // YYYY-MM-DD or formatted string
  status: 'completed' | 'processing' | 'pending';
  iconType: 'alpha' | 'tax' | 'software' | 'client' | 'rent' | 'investment' | 'card' | 'other';
}

export interface Asset {
  id: string;
  name: string;
  ticker?: string;
  type: 'fixed' | 'stocks' | 'fiis' | 'crypto';
  typeName: string; // e.g. "Renda Fixa", "Ações", "FIIs"
  portfolioPercentage: number;
  value: number;
  changePercentage: number;
  iconType: 'bank' | 'building' | 'stock-up' | 'stock-down';
}

export interface FinancialGoal {
  id: string;
  title: string;
  currentAmount: number;
  targetAmount: number;
  deadline?: string;
  category: string;
  color?: string;
}

export interface MonthlyReportData {
  month: string;
  receitas: number;
  despesas: number;
}

export interface PricingProduct {
  id: string;
  name: string;
  unitCost: number;
  taxPercent: number;
  fixedCostPercent: number;
  marginPercent: number;
  suggestedPrice: number;
  markup: number;
  breakEvenUnits: number;
  date: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'success' | 'alert' | 'info';
}
