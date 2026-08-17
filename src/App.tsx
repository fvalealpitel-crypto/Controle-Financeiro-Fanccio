/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { DashboardScreen } from './components/DashboardScreen';
import { PortfolioScreen } from './components/PortfolioScreen';
import { CashFlowScreen } from './components/CashFlowScreen';
import { ReportsScreen } from './components/ReportsScreen';
import { PricingCalculatorScreen } from './components/PricingCalculatorScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { LoginScreen } from './components/LoginScreen';

import { NewTransactionModal } from './components/NewTransactionModal';
import { InvestModal } from './components/InvestModal';
import { ExploreAssetsModal } from './components/ExploreAssetsModal';
import { NewGoalModal } from './components/NewGoalModal';
import { GoalDetailModal } from './components/GoalDetailModal';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { EditEquityModal } from './components/EditEquityModal';
import { EditProfitModal } from './components/EditProfitModal';
import { EditYieldModal } from './components/EditYieldModal';
import { EditInvestmentModal } from './components/EditInvestmentModal';
import { DatabaseMigrationsModal } from './components/DatabaseMigrationsModal';
import { syncDataToFirestore } from './lib/syncService';
import { Database } from 'lucide-react';

import {
  ScreenType,
  Transaction,
  Asset,
  FinancialGoal,
  MonthlyReportData,
  PricingProduct,
  AppNotification,
  UserProfile,
} from './types';

import {
  INITIAL_TRANSACTIONS,
  INITIAL_ASSETS,
  INITIAL_GOALS,
  INITIAL_MONTHLY_REPORTS,
  INITIAL_SAVED_PRODUCTS,
  INITIAL_NOTIFICATIONS,
} from './data/mockData';
import { Smartphone, Monitor, RotateCcw, Sparkles } from 'lucide-react';

const INITIAL_PROFILE: UserProfile = {
  name: 'Ana Silva',
  email: 'f.valealpitel@gmail.com',
  phone: '+55 (11) 98765-4321',
  role: 'Diretora Executiva & Investidora',
  avatarUrl:
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  investorProfile: 'moderate',
  monthlyIncome: 35000,
  monthlySavingsTarget: 12000,
  targetNetWorth: 2000000,
  currency: 'BRL',
  hideValuesByDefault: false,
  twoFactorEnabled: true,
  notificationsEnabled: true,
  theme: 'light',
  bio: 'Estratégia focada em diversificação inteligente: Renda Fixa de alta liquidez, FIIs com dividendos mensais e Ações de valor.',
};

export default function App() {
  // Authentication State (defaults to false for clean login screen on start or read from storage)
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('app_is_authenticated');
    return saved === 'true';
  });

  // Navigation & View Mode
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('dashboard');
  const [deviceFrameMode, setDeviceFrameMode] = useState<boolean>(false);

  // User Profile
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('app_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_PROFILE;
      }
    }
    return INITIAL_PROFILE;
  });

  // Apply theme dynamically to documentElement
  useEffect(() => {
    const isDark = userProfile.theme === 'dark';
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [userProfile.theme]);

  // Main Financial States
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('app_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [assets, setAssets] = useState<Asset[]>(() => {
    const saved = localStorage.getItem('app_assets');
    return saved ? JSON.parse(saved) : INITIAL_ASSETS;
  });

  const [totalBalance, setTotalBalance] = useState<number>(() => {
    const saved = localStorage.getItem('app_total_balance');
    return saved !== null ? parseFloat(saved) : 0.0;
  });

  const [customTotalEquity, setCustomTotalEquity] = useState<number | null>(() => {
    const saved = localStorage.getItem('app_custom_equity');
    return saved !== null ? parseFloat(saved) : 0.0;
  });

  const [monthlyProfit, setMonthlyProfit] = useState<number>(() => {
    const saved = localStorage.getItem('app_monthly_profit');
    return saved !== null ? parseFloat(saved) : 0.0;
  });

  const [profitPercentage, setProfitPercentage] = useState<number>(() => {
    const saved = localStorage.getItem('app_profit_percentage');
    return saved !== null ? parseFloat(saved) : 0.0;
  });

  const [profitMonth, setProfitMonth] = useState<string>(() => {
    const saved = localStorage.getItem('app_profit_month');
    return saved || 'Novembro 2023';
  });

  const [annualYield, setAnnualYield] = useState<number>(() => {
    const saved = localStorage.getItem('app_annual_yield');
    return saved !== null ? parseFloat(saved) : 0.0;
  });

  const [goals, setGoals] = useState<FinancialGoal[]>(() => {
    const saved = localStorage.getItem('app_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [monthlyReports] = useState<MonthlyReportData[]>(INITIAL_MONTHLY_REPORTS);

  const [savedProducts, setSavedProducts] = useState<PricingProduct[]>(() => {
    const saved = localStorage.getItem('app_saved_products');
    return saved ? JSON.parse(saved) : INITIAL_SAVED_PRODUCTS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('app_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  // Modals state
  const [isNewTxOpen, setIsNewTxOpen] = useState(false);
  const [isInvestOpen, setIsInvestOpen] = useState(false);
  const [isExploreOpen, setIsExploreOpen] = useState(false);
  const [isNewGoalOpen, setIsNewGoalOpen] = useState(false);
  const [isEditEquityOpen, setIsEditEquityOpen] = useState(false);
  const [isEditBalanceOpen, setIsEditBalanceOpen] = useState(false);
  const [isEditProfitOpen, setIsEditProfitOpen] = useState(false);
  const [isEditYieldOpen, setIsEditYieldOpen] = useState(false);
  const [isEditAssetOpen, setIsEditAssetOpen] = useState(false);
  const [isDatabaseModalOpen, setIsDatabaseModalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<FinancialGoal | null>(null);
  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  // Sync to LocalStorage & Cloud Firestore
  useEffect(() => {
    localStorage.setItem('app_user_profile', JSON.stringify(userProfile));
    if (userProfile.email) {
      syncDataToFirestore(userProfile.email, {
        userProfile,
        transactions,
        assets,
        goals,
      });
    }
  }, [userProfile, transactions, assets, goals]);

  useEffect(() => {
    localStorage.setItem('app_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('app_assets', JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem('app_total_balance', totalBalance.toString());
  }, [totalBalance]);

  useEffect(() => {
    if (customTotalEquity !== null) {
      localStorage.setItem('app_custom_equity', customTotalEquity.toString());
    } else {
      localStorage.removeItem('app_custom_equity');
    }
  }, [customTotalEquity]);

  useEffect(() => {
    localStorage.setItem('app_monthly_profit', monthlyProfit.toString());
  }, [monthlyProfit]);

  useEffect(() => {
    localStorage.setItem('app_profit_percentage', profitPercentage.toString());
  }, [profitPercentage]);

  useEffect(() => {
    localStorage.setItem('app_profit_month', profitMonth);
  }, [profitMonth]);

  useEffect(() => {
    localStorage.setItem('app_annual_yield', annualYield.toString());
  }, [annualYield]);

  useEffect(() => {
    localStorage.setItem('app_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('app_saved_products', JSON.stringify(savedProducts));
  }, [savedProducts]);

  useEffect(() => {
    localStorage.setItem('app_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Derived financial metrics
  const calculatedEquity = assets.reduce((acc, a) => acc + a.value, 0);
  const totalEquity = customTotalEquity !== null ? customTotalEquity : calculatedEquity;

  // Handlers
  const handleSaveProfit = (profit: number, percentage: number, month: string) => {
    setMonthlyProfit(profit);
    setProfitPercentage(percentage);
    setProfitMonth(month);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Lucro Mensal Atualizado',
      message: `Lucro mensal definido para R$ ${profit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (+${percentage}% em ${month}).`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleSaveYield = (newYield: number) => {
    setAnnualYield(newYield);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Rentabilidade Atualizada',
      message: `A rentabilidade acumulada no ano foi ajustada para +${newYield}%.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  // Handlers
  const handleSaveEquity = (newEquity: number, rebalanceAssets: boolean) => {
    setCustomTotalEquity(newEquity);

    if (rebalanceAssets && assets.length > 0) {
      const currentSum = assets.reduce((acc, a) => acc + a.value, 0) || 1;
      const ratio = newEquity / currentSum;

      const updatedAssets = assets.map((a) => ({
        ...a,
        value: Math.round(a.value * ratio * 100) / 100,
      }));
      setAssets(updatedAssets);
    }

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Patrimônio Total Atualizado',
      message: `O patrimônio total foi atualizado com sucesso para R$ ${newEquity.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleSaveBalance = (newBalance: number) => {
    setTotalBalance(newBalance);
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Saldo Total Atualizado',
      message: `O saldo total da conta foi ajustado para R$ ${newBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleUpdateProfile = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Perfil Salvo',
      message: 'Suas informações e preferências foram atualizadas com sucesso.',
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);

    // O valor de entrada e saida afeta o Saldo Total
    if (newTx.type === 'income') {
      setTotalBalance((prev) => prev + newTx.amount);
    } else {
      setTotalBalance((prev) => prev - newTx.amount);
    }

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: newTx.type === 'income' ? 'Entrada Registrada (+ Saldo)' : 'Saída Registrada (- Saldo)',
      message: `${newTx.title} no valor de R$ ${newTx.amount.toFixed(2)} foi adicionado. Saldo total atualizado.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    const oldTx = transactions.find((t) => t.id === updatedTx.id);
    if (oldTx) {
      let balanceDiff = 0;
      // Reverte efeito do anterior
      if (oldTx.type === 'income') {
        balanceDiff -= oldTx.amount;
      } else {
        balanceDiff += oldTx.amount;
      }
      // Aplica efeito do novo
      if (updatedTx.type === 'income') {
        balanceDiff += updatedTx.amount;
      } else {
        balanceDiff -= updatedTx.amount;
      }
      setTotalBalance((prev) => prev + balanceDiff);
    }

    setTransactions((prev) =>
      prev.map((t) => (t.id === updatedTx.id ? updatedTx : t))
    );
    setSelectedTx(updatedTx);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Lançamento Atualizado',
      message: `${updatedTx.title} foi atualizado e o saldo total recalculado.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleToggleTxStatus = (id: string) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === 'completed' ? 'processing' : 'completed' }
          : t
      )
    );
    if (selectedTx && selectedTx.id === id) {
      setSelectedTx((prev) =>
        prev
          ? { ...prev, status: prev.status === 'completed' ? 'processing' : 'completed' }
          : null
      );
    }
  };

  const handleDeleteTransaction = (id: string) => {
    const txToDelete = transactions.find((t) => t.id === id);
    if (txToDelete) {
      // Se era receita, subtrai do saldo; se era despesa, devolve ao saldo
      if (txToDelete.type === 'income') {
        setTotalBalance((prev) => prev - txToDelete.amount);
      } else {
        setTotalBalance((prev) => prev + txToDelete.amount);
      }
    }
    setTransactions((prev) => prev.filter((t) => t.id !== id));

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Lançamento Removido',
      message: 'O lançamento foi excluído e o saldo total foi recalculado.',
      time: 'Agora mesmo',
      read: false,
      type: 'info',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleAddInvestment = (assetId: string, amount: number) => {
    setAssets((prev) =>
      prev.map((a) =>
        a.id === assetId ? { ...a, value: a.value + amount } : a
      )
    );
    if (customTotalEquity !== null) {
      setCustomTotalEquity((prev) => (prev !== null ? prev + amount : null));
    }
    const asset = assets.find((a) => a.id === assetId);
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Aporte Realizado',
      message: `Aporte de R$ ${amount.toFixed(2)} confirmado em ${asset?.name || 'investimento'}.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleAddNewAsset = (newAsset: Asset) => {
    setAssets((prev) => [...prev, newAsset]);
    if (customTotalEquity !== null) {
      setCustomTotalEquity((prev) => (prev !== null ? prev + newAsset.value : null));
    }
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Novo Investimento Cadastrado',
      message: `${newAsset.name} foi adicionado à sua carteira de investimentos.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleUpdateAsset = (updatedAsset: Asset) => {
    const oldAsset = assets.find((a) => a.id === updatedAsset.id);
    if (oldAsset && customTotalEquity !== null) {
      const diff = updatedAsset.value - oldAsset.value;
      setCustomTotalEquity((prev) => (prev !== null ? prev + diff : null));
    }

    setAssets((prev) =>
      prev.map((a) => (a.id === updatedAsset.id ? updatedAsset : a))
    );
    setSelectedAsset(updatedAsset);

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Investimento Atualizado',
      message: `${updatedAsset.name} teve seus dados atualizados com sucesso.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleDeleteAsset = (assetId: string) => {
    const assetToDelete = assets.find((a) => a.id === assetId);
    if (assetToDelete && customTotalEquity !== null) {
      setCustomTotalEquity((prev) => (prev !== null ? Math.max(0, prev - assetToDelete.value) : null));
    }
    setAssets((prev) => prev.filter((a) => a.id !== assetId));

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Investimento Excluído',
      message: `${assetToDelete?.name || 'Investimento'} foi removido da sua carteira.`,
      time: 'Agora mesmo',
      read: false,
      type: 'info',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleAddGoal = (newGoal: FinancialGoal) => {
    setGoals((prev) => [...prev, newGoal]);
  };

  const handleUpdateGoal = (updatedGoal: FinancialGoal) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === updatedGoal.id ? updatedGoal : g))
    );
    setSelectedGoal(updatedGoal);
  };

  const handleDeleteGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
  };

  const handleSaveProduct = (newProd: PricingProduct) => {
    setSavedProducts((prev) => [newProd, ...prev.filter((p) => p.name !== newProd.name)]);
  };

  const handleDeleteProduct = (id: string) => {
    setSavedProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleClearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleExportData = () => {
    const backupData = {
      exportDate: new Date().toISOString(),
      userProfile,
      totalBalance,
      totalEquity,
      transactions,
      assets,
      goals,
      savedProducts,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumina_financeiro_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Authentication handlers
  const handleLoginSuccess = (userData: Partial<UserProfile>) => {
    setUserProfile((prev) => ({
      ...prev,
      ...userData,
    }));
    setIsAuthenticated(true);
    localStorage.setItem('app_is_authenticated', 'true');

    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'Sessão Iniciada',
      message: `Bem-vindo(a), ${userData.name || userProfile.name}! Seus dados foram carregados.`,
      time: 'Agora mesmo',
      read: false,
      type: 'success',
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('app_is_authenticated', 'false');
  };

  const handleResetData = () => {
    if (window.confirm('Deseja restaurar e zerar todos os dados para edição?')) {
      setUserProfile(INITIAL_PROFILE);
      setTransactions([]);
      setAssets([]);
      setGoals([]);
      setSavedProducts([]);
      setNotifications(INITIAL_NOTIFICATIONS);
      setTotalBalance(0.0);
      setCustomTotalEquity(0.0);
      setMonthlyProfit(0.0);
      setProfitPercentage(0.0);
      setProfitMonth('Novembro 2023');
      setAnnualYield(0.0);
      localStorage.clear();
    }
  };

  // Header Title based on screen
  const getHeaderTitle = () => {
    switch (currentScreen) {
      case 'portfolio':
        return 'Investimentos';
      case 'profile':
        return 'Perfil do Usuário';
      case 'pricing':
        return 'Calculadora de Preço';
      case 'cashflow':
        return 'Fluxo de Caixa';
      case 'reports':
        return 'Relatórios & Metas';
      default:
        return 'Controle Financeiro';
    }
  };

  if (!isAuthenticated) {
    return (
      <LoginScreen
        onLoginSuccess={handleLoginSuccess}
        defaultEmail={userProfile.email || 'f.valealpitel@gmail.com'}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 flex flex-col items-center justify-start antialiased selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Banner / Device Frame Switcher */}
      <div className="w-full bg-slate-900 text-slate-300 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3 shadow-md z-40">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-semibold text-white tracking-wide">
            Controle Financeiro & Lumina
          </span>
          <span className="hidden sm:inline-block text-slate-400">
            • 6 Ecrãs Interativos & Perfil
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDeviceFrameMode(!deviceFrameMode)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
              deviceFrameMode
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
            title="Alternar modo moldura de celular"
          >
            {deviceFrameMode ? (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                <span>Modo Celular Ativo</span>
              </>
            ) : (
              <>
                <Monitor className="w-3.5 h-3.5" />
                <span>Visualização Responsiva</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsDatabaseModalOpen(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/70 border border-emerald-700/60 text-emerald-300 hover:bg-emerald-900 text-[11px] font-semibold transition-colors cursor-pointer"
            title="Abrir configurações de Banco de Dados e Migrações Supabase"
          >
            <Database className="w-3 h-3 text-emerald-400" />
            <span>Supabase & SQL</span>
          </button>

          <button
            onClick={handleResetData}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white text-[11px] font-medium transition-colors"
            title="Restaurar dados iniciais dos ecrãs"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Restaurar Dados</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-800/60 text-rose-300 hover:bg-rose-900 text-[11px] font-semibold transition-colors cursor-pointer"
            title="Sair da conta e voltar para a tela de login"
          >
            <span>Sair / Login</span>
          </button>
        </div>
      </div>

      {/* Main Container Wrapper */}
      <main
        className={`w-full transition-all duration-300 my-0 sm:my-4 ${
          deviceFrameMode
            ? 'max-w-[430px] rounded-[36px] shadow-2xl border-[8px] border-slate-900 bg-white overflow-hidden min-h-[850px] relative'
            : 'max-w-md bg-white shadow-xl min-h-screen relative sm:rounded-3xl sm:border sm:border-slate-200/80 overflow-hidden'
        }`}
      >
        {/* App Top Header */}
        <Header
          title={getHeaderTitle()}
          userName={userProfile.name}
          userAvatarUrl={userProfile.avatarUrl}
          notifications={notifications}
          onMarkNotificationRead={handleMarkNotificationRead}
          onClearAllNotifications={handleClearAllNotifications}
          onUpdateUserAvatar={(url) =>
            setUserProfile((prev) => ({ ...prev, avatarUrl: url }))
          }
          onNavigateToProfile={() => setCurrentScreen('profile')}
          onLogout={handleLogout}
        />

        {/* Screen Content */}
        <div className="px-4 pt-3 pb-8">
          {currentScreen === 'dashboard' && (
            <DashboardScreen
              totalBalance={totalBalance}
              monthlyProfit={monthlyProfit}
              profitPercentage={profitPercentage}
              selectedMonth={profitMonth}
              todayTransactions={transactions}
              onOpenNewTransaction={() => setIsNewTxOpen(true)}
              onOpenInvest={() => setIsInvestOpen(true)}
              onSelectTransaction={(tx) => setSelectedTx(tx)}
              onEditBalance={() => setIsEditBalanceOpen(true)}
              onEditProfit={() => setIsEditProfitOpen(true)}
            />
          )}

          {currentScreen === 'portfolio' && (
            <PortfolioScreen
              assets={assets}
              totalEquity={totalEquity}
              annualYieldPercentage={annualYield}
              onOpenExploreAssets={() => setIsExploreOpen(true)}
              onOpenNewAsset={() => setIsInvestOpen(true)}
              onSelectAsset={(asset) => {
                setSelectedAsset(asset);
                setIsEditAssetOpen(true);
              }}
              onEditEquity={() => setIsEditEquityOpen(true)}
              onEditYield={() => setIsEditYieldOpen(true)}
            />
          )}

          {currentScreen === 'cashflow' && (
            <CashFlowScreen
              transactions={transactions}
              onOpenNewTransaction={() => setIsNewTxOpen(true)}
              onSelectTransaction={(tx) => setSelectedTx(tx)}
            />
          )}

          {currentScreen === 'reports' && (
            <ReportsScreen
              reportsData={monthlyReports}
              transactions={transactions}
              goals={goals}
              onOpenNewGoal={() => setIsNewGoalOpen(true)}
              onSelectGoal={(goal) => setSelectedGoal(goal)}
              onOpenNewTransaction={() => setIsNewTxOpen(true)}
              onSelectTransaction={(tx) => setSelectedTx(tx)}
              onUpdateGoal={handleUpdateGoal}
            />
          )}

          {currentScreen === 'pricing' && (
            <PricingCalculatorScreen
              savedProducts={savedProducts}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {currentScreen === 'profile' && (
            <ProfileScreen
              profile={userProfile}
              totalEquity={totalEquity}
              onUpdateProfile={handleUpdateProfile}
              onOpenEditEquity={() => setIsEditEquityOpen(true)}
              onExportData={handleExportData}
              onLogout={handleLogout}
              onOpenMigrationsModal={() => setIsDatabaseModalOpen(true)}
            />
          )}
        </div>

        {/* Bottom Navigation */}
        <Navigation
          currentScreen={currentScreen}
          onSelectScreen={setCurrentScreen}
        />
      </main>

      {/* Modals & Drawers */}
      <NewTransactionModal
        isOpen={isNewTxOpen}
        onClose={() => setIsNewTxOpen(false)}
        onAddTransaction={handleAddTransaction}
      />

      <InvestModal
        isOpen={isInvestOpen}
        onClose={() => setIsInvestOpen(false)}
        assets={assets}
        onAddInvestment={handleAddInvestment}
        onAddNewAsset={handleAddNewAsset}
      />

      <ExploreAssetsModal
        isOpen={isExploreOpen}
        onClose={() => setIsExploreOpen(false)}
        onSelectAndAddAsset={(asset) => {
          setAssets((prev) => [...prev, asset]);
          const notif: AppNotification = {
            id: `notif-${Date.now()}`,
            title: 'Ativo Adicionado à Carteira',
            message: `${asset.name} foi adicionado à sua alocação.`,
            time: 'Agora mesmo',
            read: false,
            type: 'success',
          };
          setNotifications((prev) => [notif, ...prev]);
        }}
      />

      <NewGoalModal
        isOpen={isNewGoalOpen}
        onClose={() => setIsNewGoalOpen(false)}
        onAddGoal={handleAddGoal}
      />

      <GoalDetailModal
        goal={selectedGoal}
        onClose={() => setSelectedGoal(null)}
        onUpdateGoal={handleUpdateGoal}
        onDeleteGoal={handleDeleteGoal}
      />

      <TransactionDetailModal
        transaction={selectedTx}
        onClose={() => setSelectedTx(null)}
        onToggleStatus={handleToggleTxStatus}
        onDeleteTransaction={handleDeleteTransaction}
        onUpdateTransaction={handleUpdateTransaction}
      />

      <EditInvestmentModal
        isOpen={isEditAssetOpen}
        onClose={() => setIsEditAssetOpen(false)}
        asset={selectedAsset}
        onSaveAsset={handleUpdateAsset}
        onDeleteAsset={handleDeleteAsset}
        onQuickContribution={handleAddInvestment}
      />

      <EditEquityModal
        isOpen={isEditEquityOpen}
        onClose={() => setIsEditEquityOpen(false)}
        currentEquity={totalEquity}
        onSaveEquity={handleSaveEquity}
        title="Editar Patrimônio Total"
        description="Ajuste o valor do seu patrimônio total consolidado. Você pode rebalancear a carteira de ativos proporcionalmente."
      />

      <EditEquityModal
        isOpen={isEditBalanceOpen}
        onClose={() => setIsEditBalanceOpen(false)}
        currentEquity={totalBalance}
        onSaveEquity={(newBal) => handleSaveBalance(newBal)}
        title="Editar Saldo Total"
        description="Ajuste o saldo total disponível em conta corrente / liquidez imediata."
      />

      <EditProfitModal
        isOpen={isEditProfitOpen}
        onClose={() => setIsEditProfitOpen(false)}
        monthlyProfit={monthlyProfit}
        profitPercentage={profitPercentage}
        selectedMonth={profitMonth}
        onSaveProfit={handleSaveProfit}
      />

      <EditYieldModal
        isOpen={isEditYieldOpen}
        onClose={() => setIsEditYieldOpen(false)}
        annualYieldPercentage={annualYield}
        onSaveYield={handleSaveYield}
      />

      <DatabaseMigrationsModal
        isOpen={isDatabaseModalOpen}
        onClose={() => setIsDatabaseModalOpen(false)}
        appData={{
          userProfile,
          transactions,
          assets,
          goals,
        }}
        onSyncComplete={(msg) => {
          const notif: AppNotification = {
            id: `notif-${Date.now()}`,
            title: 'Sincronização na Nuvem',
            message: msg,
            time: 'Agora mesmo',
            read: false,
            type: 'success',
          };
          setNotifications((prev) => [notif, ...prev]);
        }}
      />
    </div>
  );
}
