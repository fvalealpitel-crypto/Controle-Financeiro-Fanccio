import { Asset, FinancialGoal, MonthlyReportData, PricingProduct, Transaction, AppNotification } from '../types';

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_ASSETS: Asset[] = [];

export const INITIAL_GOALS: FinancialGoal[] = [];

export const INITIAL_MONTHLY_REPORTS: MonthlyReportData[] = [
  { month: 'Jan', receitas: 0, despesas: 0 },
  { month: 'Fev', receitas: 0, despesas: 0 },
  { month: 'Mar', receitas: 0, despesas: 0 },
  { month: 'Abr', receitas: 0, despesas: 0 },
  { month: 'Mai', receitas: 0, despesas: 0 },
  { month: 'Jun', receitas: 0, despesas: 0 },
];

export const INITIAL_SAVED_PRODUCTS: PricingProduct[] = [];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-welcome',
    title: 'Bem-vindo ao Lumina Financial',
    message: 'Seus dados começam zerados e prontos para você cadastrar seus saldos, ativos, lucros e transações.',
    time: 'Agora',
    read: false,
    type: 'info',
  },
];

