import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Target,
  Plus,
  Filter,
  Calendar,
  Layers,
  CheckCircle2,
  Clock,
  ArrowDown,
  ArrowUp,
  Download,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronDown,
  DollarSign,
  PieChart,
  BarChart3,
  Percent,
  Tag,
  Check,
  Zap,
  Info
} from 'lucide-react';
import { FinancialGoal, MonthlyReportData, Transaction } from '../types';
import { formatCurrencyBRL, formatUSD, formatPercentage, exportTransactionsToCSV } from '../utils/formatters';
import {
  parseTransactionDate,
  getDistinctYearsFromTransactions,
  calculateMonthlyReportForYear,
  calculateYearlyReport,
  MONTH_NAMES_SHORT,
  MONTH_NAMES_FULL,
  MonthReportItem,
  YearReportItem
} from '../utils/dateUtils';

interface ReportsScreenProps {
  reportsData?: MonthlyReportData[];
  transactions: Transaction[];
  goals: FinancialGoal[];
  onOpenNewGoal: () => void;
  onSelectGoal?: (goal: FinancialGoal) => void;
  onOpenNewTransaction?: () => void;
  onSelectTransaction?: (tx: Transaction) => void;
  onUpdateGoal?: (updatedGoal: FinancialGoal) => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  transactions,
  goals,
  onOpenNewGoal,
  onSelectGoal,
  onOpenNewTransaction,
  onSelectTransaction,
  onUpdateGoal,
}) => {
  // 1. View Mode: Mensal (12 meses) vs Anual (Ano a Ano)
  const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>('monthly');

  // 2. Year & Month Selection
  const currentSystemYear = new Date().getFullYear();
  const availableYears = useMemo(() => getDistinctYearsFromTransactions(transactions), [transactions]);
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    return availableYears.length > 0 ? availableYears[0] : currentSystemYear;
  });
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number | 'all'>('all');

  // 3. Advanced Filters State
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'processing'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [goalStatusFilter, setGoalStatusFilter] = useState<'all' | 'completed' | 'in_progress' | 'not_started'>('all');
  const [currencyView, setCurrencyView] = useState<'BRL' | 'USD'>('BRL');

  // 4. Interactive Hover / Selection state for charts
  const [hoveredBar, setHoveredBar] = useState<{
    label: string;
    receitas: number;
    despesas: number;
    saldo: number;
    count: number;
  } | null>(null);

  const [activeSelectedMonth, setActiveSelectedMonth] = useState<number | null>(null);
  const [quickDepositGoalId, setQuickDepositGoalId] = useState<string | null>(null);
  const [quickDepositValue, setQuickDepositValue] = useState<string>('500');

  // Extract all unique categories from transactions for dynamic filter dropdown
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((tx) => {
      if (tx.category) set.add(tx.category);
    });
    return Array.from(set).sort();
  }, [transactions]);

  // Check active filter count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedMonthIndex !== 'all') count++;
    if (statusFilter !== 'all') count++;
    if (categoryFilter !== 'all') count++;
    if (goalStatusFilter !== 'all') count++;
    return count;
  }, [selectedMonthIndex, statusFilter, categoryFilter, goalStatusFilter]);

  const handleResetFilters = () => {
    setSelectedMonthIndex('all');
    setStatusFilter('all');
    setCategoryFilter('all');
    setGoalStatusFilter('all');
    setActiveSelectedMonth(null);
  };

  // Helper formatting for currency
  const formatMoney = (val: number) => {
    return currencyView === 'USD' ? formatUSD(val) : formatCurrencyBRL(val);
  };

  // ----------------------------------------------------
  // REAL-TIME DATA CALCULATIONS FOR 12 MONTHS (MONTHLY VIEW)
  // ----------------------------------------------------
  const monthlyData: MonthReportItem[] = useMemo(() => {
    return calculateMonthlyReportForYear(
      transactions,
      selectedYear,
      statusFilter,
      categoryFilter
    );
  }, [transactions, selectedYear, statusFilter, categoryFilter]);

  // ----------------------------------------------------
  // REAL-TIME DATA CALCULATIONS FOR YEAR-OVER-YEAR (YEARLY VIEW)
  // ----------------------------------------------------
  const yearlyData: YearReportItem[] = useMemo(() => {
    return calculateYearlyReport(
      transactions,
      availableYears.slice(0, 5).reverse(), // chronologically ordered (e.g. 2024, 2025, 2026)
      statusFilter,
      categoryFilter
    );
  }, [transactions, availableYears, statusFilter, categoryFilter]);

  // Filtered transactions for the current selection
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const parsed = parseTransactionDate(tx.date);
      
      // Year check (in monthly view)
      if (viewMode === 'monthly' && parsed.year !== selectedYear) {
        return false;
      }
      // Month check if specific month selected
      if (selectedMonthIndex !== 'all' && parsed.month !== selectedMonthIndex) {
        return false;
      }
      // Active inspected month in chart
      if (activeSelectedMonth !== null && parsed.month !== activeSelectedMonth) {
        return false;
      }
      // Status check
      if (statusFilter === 'completed' && tx.status !== 'completed') return false;
      if (statusFilter === 'processing' && tx.status === 'completed') return false;

      // Category check
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;

      return true;
    });
  }, [transactions, viewMode, selectedYear, selectedMonthIndex, activeSelectedMonth, statusFilter, categoryFilter]);

  // Metric totals for the current report scope
  const summaryMetrics = useMemo(() => {
    const totalIncome = filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const netBalance = totalIncome - totalExpense;
    const savingsRate = totalIncome > 0 ? Math.max(0, Math.round(((totalIncome - totalExpense) / totalIncome) * 100)) : 0;

    return {
      totalIncome,
      totalExpense,
      netBalance,
      savingsRate,
      txCount: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  // Category breakdown calculations (Expenses & Incomes)
  const categoryBreakdown = useMemo(() => {
    const expenseMap: Record<string, number> = {};
    const incomeMap: Record<string, number> = {};

    filteredTransactions.forEach((tx) => {
      const cat = tx.category || 'Geral';
      if (tx.type === 'expense') {
        expenseMap[cat] = (expenseMap[cat] || 0) + tx.amount;
      } else {
        incomeMap[cat] = (incomeMap[cat] || 0) + tx.amount;
      }
    });

    const topExpenses = Object.entries(expenseMap)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: summaryMetrics.totalExpense > 0 ? Math.round((amount / summaryMetrics.totalExpense) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);

    const topIncomes = Object.entries(incomeMap)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: summaryMetrics.totalIncome > 0 ? Math.round((amount / summaryMetrics.totalIncome) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 4);

    return { topExpenses, topIncomes };
  }, [filteredTransactions, summaryMetrics]);

  // ----------------------------------------------------
  // GOALS CALCULATIONS & FILTERING
  // ----------------------------------------------------
  const filteredGoals = useMemo(() => {
    return goals.filter((g) => {
      const target = g.targetAmount || 1;
      const pct = Math.round((g.currentAmount / target) * 100);

      if (goalStatusFilter === 'completed') return pct >= 100;
      if (goalStatusFilter === 'in_progress') return pct > 0 && pct < 100;
      if (goalStatusFilter === 'not_started') return pct === 0;
      return true;
    });
  }, [goals, goalStatusFilter]);

  const consolidatedGoalsMetrics = useMemo(() => {
    const totalCurrent = goals.reduce((acc, g) => acc + g.currentAmount, 0);
    const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
    const totalRemaining = Math.max(0, totalTarget - totalCurrent);
    const overallPercentage = totalTarget > 0 ? Math.min(100, Math.round((totalCurrent / totalTarget) * 100)) : 0;
    const completedCount = goals.filter((g) => g.currentAmount >= g.targetAmount).length;

    return {
      totalCurrent,
      totalTarget,
      totalRemaining,
      overallPercentage,
      completedCount,
      totalGoals: goals.length,
    };
  }, [goals]);

  // Chart max value calculation for scaling
  const chartMaxVal = useMemo(() => {
    if (viewMode === 'monthly') {
      const max = Math.max(100, ...monthlyData.map((m) => Math.max(m.receitas, m.despesas)));
      return max * 1.15; // 15% headroom
    } else {
      const max = Math.max(100, ...yearlyData.map((y) => Math.max(y.receitas, y.despesas)));
      return max * 1.15;
    }
  }, [viewMode, monthlyData, yearlyData]);

  // Quick deposit handler for goal
  const handleQuickDeposit = (goal: FinancialGoal, valueToAdd: number) => {
    if (onUpdateGoal) {
      onUpdateGoal({
        ...goal,
        currentAmount: goal.currentAmount + valueToAdd,
      });
    }
    setQuickDepositGoalId(null);
  };

  // Export report
  const handleExportReport = () => {
    exportTransactionsToCSV(filteredTransactions);
  };

  return (
    <div className="space-y-5 pb-24 animate-in fade-in duration-200">
      {/* Top Header & Subtitle */}
      <div className="pt-2 px-1 flex items-start justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Relatórios e Metas
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Análise consolidada em tempo real, fluxo histórico e acompanhamento de objetivos.
          </p>
        </div>

        {/* Currency Switcher & Export */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            id="report-currency-toggle-btn"
            onClick={() => setCurrencyView(currencyView === 'BRL' ? 'USD' : 'BRL')}
            className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-2xs transition-colors"
            title="Alternar moeda de visualização"
          >
            {currencyView === 'BRL' ? 'R$ BRL' : '$ USD'}
          </button>

          <button
            id="report-export-csv-btn"
            onClick={handleExportReport}
            className="p-1.5 rounded-lg text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 shadow-2xs transition-colors"
            title="Exportar dados filtrados para CSV"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 1. VISÃO MENSAL & ANUAL SWITCHER + FILTROS AVANÇADOS TOGGLE */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        {/* Toggle Fluido: Mensal vs Anual */}
        <div className="flex bg-slate-200/80 p-1 rounded-xl max-w-sm">
          <button
            id="report-view-monthly-btn"
            onClick={() => {
              setViewMode('monthly');
              setActiveSelectedMonth(null);
            }}
            className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              viewMode === 'monthly'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Visão Mensal (12 Meses)</span>
          </button>

          <button
            id="report-view-yearly-btn"
            onClick={() => {
              setViewMode('yearly');
              setActiveSelectedMonth(null);
            }}
            className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              viewMode === 'yearly'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Visão Anual (Ano a Ano)</span>
          </button>
        </div>

        {/* Botão Filtros Avançados */}
        <button
          id="report-toggle-filters-btn"
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border transition-all shadow-2xs ${
            showFilters || activeFiltersCount > 0
              ? 'bg-slate-900 border-slate-900 text-white'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
        >
          <Filter className="w-3.5 h-3.5" />
          <span>Filtros Avançados</span>
          {activeFiltersCount > 0 && (
            <span className="ml-1 w-4 h-4 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-black flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* 2. PAINEL DE FILTROS AVANÇADOS EXPANSÍVEL */}
      {showFilters && (
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm space-y-4 animate-in fade-in zoom-in-98 duration-150">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-emerald-600" />
              Configurar Filtros de Análise
            </h4>
            {activeFiltersCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Limpar Filtros</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Seletor de Ano */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                Ano de Referência
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10))}
                className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {availableYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Ano {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Seletor de Mês Específico */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                Mês Específico
              </label>
              <select
                value={selectedMonthIndex}
                onChange={(e) => {
                  const val = e.target.value === 'all' ? 'all' : parseInt(e.target.value, 10);
                  setSelectedMonthIndex(val);
                  setActiveSelectedMonth(null);
                }}
                className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Todos os 12 Meses</option>
                {MONTH_NAMES_FULL.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status do Lançamento */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                Status dos Lançamentos
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Todos os Status</option>
                <option value="completed">Apenas Concluídos</option>
                <option value="processing">Pendentes / Processando</option>
              </select>
            </div>

            {/* Categoria */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                Categoria de Despesa/Receita
              </label>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Todas as Categorias</option>
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Filtro de Metas */}
          <div className="pt-1 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500">Status das Metas:</span>
              <div className="flex gap-1.5 flex-wrap">
                {[
                  { id: 'all', label: 'Todas' },
                  { id: 'completed', label: 'Concluídas (100%)' },
                  { id: 'in_progress', label: 'Em Andamento' },
                  { id: 'not_started', label: 'Não Iniciadas' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setGoalStatusFilter(item.id as any)}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      goalStatusFilter === item.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Filter Badges Bar */}
      {activeFiltersCount > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-1 text-xs">
          <span className="text-[11px] font-bold text-slate-400">Filtros Ativos:</span>
          {selectedMonthIndex !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
              Mês: {MONTH_NAMES_SHORT[selectedMonthIndex]}
              <button onClick={() => setSelectedMonthIndex('all')} className="hover:text-emerald-950 font-black">×</button>
            </span>
          )}
          {statusFilter !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 font-bold text-[11px]">
              Status: {statusFilter === 'completed' ? 'Concluídos' : 'Pendentes'}
              <button onClick={() => setStatusFilter('all')} className="hover:text-slate-950 font-black">×</button>
            </span>
          )}
          {categoryFilter !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold text-[11px]">
              {categoryFilter}
              <button onClick={() => setCategoryFilter('all')} className="hover:text-indigo-950 font-black">×</button>
            </span>
          )}
          {goalStatusFilter !== 'all' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
              Metas: {goalStatusFilter}
              <button onClick={() => setGoalStatusFilter('all')} className="hover:text-amber-950 font-black">×</button>
            </span>
          )}
        </div>
      )}

      {/* 3. CARDS DE MÉTRICAS CONSOLIDADAS EM TEMPO REAL */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Total Receitas */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Receitas
            </span>
            <div className="w-5 h-5 rounded-full bg-emerald-100 text-[#006747] flex items-center justify-center">
              <ArrowDown className="w-3 h-3" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-black text-[#006747] leading-tight">
            {formatMoney(summaryMetrics.totalIncome)}
          </p>
          <span className="text-[10px] font-semibold text-slate-400 block">
            {viewMode === 'monthly' ? `Ano ${selectedYear}` : 'Acumulado'}
          </span>
        </div>

        {/* Total Despesas */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Despesas
            </span>
            <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center">
              <ArrowUp className="w-3 h-3" />
            </div>
          </div>
          <p className="text-lg sm:text-xl font-black text-slate-900 leading-tight">
            {formatMoney(summaryMetrics.totalExpense)}
          </p>
          <span className="text-[10px] font-semibold text-slate-400 block">
            {summaryMetrics.txCount} lançamentos
          </span>
        </div>

        {/* Saldo Líquido */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Saldo Líquido
            </span>
            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
              summaryMetrics.netBalance >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}>
              <TrendingUp className="w-3 h-3" />
            </div>
          </div>
          <p className={`text-lg sm:text-xl font-black leading-tight ${
            summaryMetrics.netBalance >= 0 ? 'text-[#006747]' : 'text-rose-600'
          }`}>
            {summaryMetrics.netBalance >= 0 ? '+ ' : ''}
            {formatMoney(summaryMetrics.netBalance)}
          </p>
          <span className="text-[10px] font-semibold text-slate-400 block">
            Resultado do período
          </span>
        </div>

        {/* Taxa de Poupança */}
        <div className="bg-[#121820] text-white rounded-2xl p-4 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Poupança
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
              {summaryMetrics.savingsRate}%
            </span>
          </div>
          <p className="text-lg sm:text-xl font-black text-emerald-400 leading-tight">
            {summaryMetrics.savingsRate}%
          </p>
          <span className="text-[10px] font-semibold text-slate-400 block">
            Taxa de retenção
          </span>
        </div>
      </div>

      {/* 4. GRÁFICO INTERATIVO DE ENTRADAS VS SAÍDAS (BARRA DUPLA DINÂMICA) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4 relative">
        {/* Cabeçalho do Gráfico */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#006747]" />
              {viewMode === 'monthly'
                ? `Entradas vs Saídas (${selectedYear})`
                : 'Evolução Consolidada Ano a Ano'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {viewMode === 'monthly'
                ? 'Barras comparativas de 12 meses calculadas em tempo real.'
                : 'Histórico consolidado anual com base nos lançamentos.'}
            </p>
          </div>

          {/* Quick Year selector in Monthly View */}
          {viewMode === 'monthly' && (
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {availableYears.slice(0, 4).map((y) => (
                <button
                  key={y}
                  onClick={() => {
                    setSelectedYear(y);
                    setActiveSelectedMonth(null);
                  }}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
                    selectedYear === y
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tooltip Card / Status on Hover */}
        <div className="min-h-7 flex items-center justify-center">
          {hoveredBar ? (
            <div className="bg-slate-900 text-white px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-3 shadow-md animate-in fade-in duration-100">
              <span className="text-emerald-300 font-extrabold">{hoveredBar.label}</span>
              <span className="text-emerald-400 flex items-center gap-0.5">
                ● Receitas: {formatMoney(hoveredBar.receitas)}
              </span>
              <span className="text-slate-300 flex items-center gap-0.5">
                ● Despesas: {formatMoney(hoveredBar.despesas)}
              </span>
              <span className={`text-[11px] px-1.5 py-0.5 rounded font-black ${
                hoveredBar.saldo >= 0 ? 'bg-emerald-800 text-emerald-100' : 'bg-rose-800 text-rose-100'
              }`}>
                Saldo: {formatMoney(hoveredBar.saldo)}
              </span>
            </div>
          ) : (
            <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              Passe o cursor ou toque nas barras para inspecionar os valores
            </span>
          )}
        </div>

        {/* Bar Chart Area */}
        <div className="pt-2">
          {/* MONTHLY VIEW CHART (12 MONTHS) */}
          {viewMode === 'monthly' && (
            <div className="space-y-2">
              <div className="h-48 flex items-end justify-between gap-1 sm:gap-2 px-1 border-b border-slate-200 pb-2">
                {monthlyData.map((item) => {
                  const recPct = chartMaxVal > 0 ? Math.min(100, Math.max(3, (item.receitas / chartMaxVal) * 100)) : 3;
                  const despPct = chartMaxVal > 0 ? Math.min(100, Math.max(3, (item.despesas / chartMaxVal) * 100)) : 3;
                  const isSelected = activeSelectedMonth === item.monthIndex;

                  return (
                    <div
                      key={item.monthIndex}
                      onClick={() => {
                        setActiveSelectedMonth(isSelected ? null : item.monthIndex);
                        setHoveredBar({
                          label: `${item.monthFull} ${item.year}`,
                          receitas: item.receitas,
                          despesas: item.despesas,
                          saldo: item.saldo,
                          count: item.count,
                        });
                      }}
                      onMouseEnter={() =>
                        setHoveredBar({
                          label: `${item.monthFull} ${item.year}`,
                          receitas: item.receitas,
                          despesas: item.despesas,
                          saldo: item.saldo,
                          count: item.count,
                        })
                      }
                      onMouseLeave={() => setHoveredBar(null)}
                      className={`flex flex-col items-center gap-1.5 flex-1 cursor-pointer transition-all duration-200 p-1 rounded-xl ${
                        isSelected ? 'bg-emerald-50/90 ring-2 ring-emerald-500' : 'hover:bg-slate-50'
                      }`}
                    >
                      {/* Dual Bars: Verde (Receitas) & Grafite (Despesas) */}
                      <div className="flex items-end gap-1 h-36 w-full justify-center">
                        {/* Receitas (Verde) */}
                        <div
                          className="w-2.5 sm:w-3.5 bg-[#006747] hover:bg-[#005238] rounded-t-sm transition-all duration-300 shadow-2xs relative group"
                          style={{ height: item.receitas > 0 ? `${recPct}%` : '4px' }}
                          title={`Receitas: ${formatMoney(item.receitas)}`}
                        />

                        {/* Despesas (Grafite) */}
                        <div
                          className="w-2.5 sm:w-3.5 bg-[#121820] hover:bg-slate-800 rounded-t-sm transition-all duration-300 shadow-2xs relative group"
                          style={{ height: item.despesas > 0 ? `${despPct}%` : '4px' }}
                          title={`Despesas: ${formatMoney(item.despesas)}`}
                        />
                      </div>

                      {/* Month Label */}
                      <span className={`text-[11px] font-bold ${
                        isSelected ? 'text-emerald-900 font-extrabold' : 'text-slate-600'
                      }`}>
                        {item.monthShort}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* YEARLY VIEW CHART (ANO A ANO) */}
          {viewMode === 'yearly' && (
            <div className="space-y-2">
              <div className="h-48 flex items-end justify-around gap-4 px-4 border-b border-slate-200 pb-2">
                {yearlyData.map((item) => {
                  const recPct = chartMaxVal > 0 ? Math.min(100, Math.max(5, (item.receitas / chartMaxVal) * 100)) : 5;
                  const despPct = chartMaxVal > 0 ? Math.min(100, Math.max(5, (item.despesas / chartMaxVal) * 100)) : 5;

                  return (
                    <div
                      key={item.year}
                      onMouseEnter={() =>
                        setHoveredBar({
                          label: `Ano ${item.year}`,
                          receitas: item.receitas,
                          despesas: item.despesas,
                          saldo: item.saldo,
                          count: item.count,
                        })
                      }
                      onMouseLeave={() => setHoveredBar(null)}
                      onClick={() => {
                        setSelectedYear(item.year);
                        setViewMode('monthly');
                      }}
                      className="flex flex-col items-center gap-2 flex-1 max-w-[120px] cursor-pointer hover:bg-slate-50 p-2 rounded-xl transition-all"
                    >
                      {/* Bars */}
                      <div className="flex items-end gap-2 h-36 w-full justify-center">
                        <div
                          className="w-5 sm:w-7 bg-[#006747] hover:bg-[#005238] rounded-t-sm transition-all duration-300 shadow-2xs"
                          style={{ height: item.receitas > 0 ? `${recPct}%` : '6px' }}
                          title={`Receitas ${item.year}: ${formatMoney(item.receitas)}`}
                        />
                        <div
                          className="w-5 sm:w-7 bg-[#121820] hover:bg-slate-800 rounded-t-sm transition-all duration-300 shadow-2xs"
                          style={{ height: item.despesas > 0 ? `${despPct}%` : '6px' }}
                          title={`Despesas ${item.year}: ${formatMoney(item.despesas)}`}
                        />
                      </div>

                      {/* Year Label */}
                      <span className="text-xs font-black text-slate-800">
                        {item.year}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chart Legend */}
          <div className="flex items-center justify-center gap-6 mt-4 pt-1">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#006747]" />
              <span className="text-xs font-bold text-slate-700">Receitas (Verde)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-[#121820]" />
              <span className="text-xs font-bold text-slate-700">Despesas (Grafite)</span>
            </div>
          </div>
        </div>

        {/* Selected Month Inspector Card */}
        {activeSelectedMonth !== null && (
          <div className="bg-slate-50 border border-emerald-200 rounded-xl p-4 mt-3 animate-in fade-in zoom-in-98 duration-150">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <h4 className="text-xs font-black uppercase text-slate-900">
                  Detalhamento de {MONTH_NAMES_FULL[activeSelectedMonth]} / {selectedYear}
                </h4>
              </div>
              <button
                onClick={() => setActiveSelectedMonth(null)}
                className="text-[11px] font-bold text-slate-400 hover:text-slate-700"
              >
                Fechar Detalhes ×
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block">Receitas</span>
                <span className="font-black text-[#006747]">
                  {formatMoney(monthlyData[activeSelectedMonth]?.receitas || 0)}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block">Despesas</span>
                <span className="font-black text-slate-900">
                  {formatMoney(monthlyData[activeSelectedMonth]?.despesas || 0)}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block">Resultado</span>
                <span className={`font-black ${
                  (monthlyData[activeSelectedMonth]?.saldo || 0) >= 0 ? 'text-emerald-700' : 'text-rose-600'
                }`}>
                  {formatMoney(monthlyData[activeSelectedMonth]?.saldo || 0)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 5. DISTRIBUIÇÃO POR CATEGORIA (BREAKDOWN DE DESPESAS E RECEITAS) */}
      {(categoryBreakdown.topExpenses.length > 0 || categoryBreakdown.topIncomes.length > 0) && (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <PieChart className="w-4 h-4 text-slate-700" />
            Distribuição por Categoria no Período
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Top Despesas */}
            {categoryBreakdown.topExpenses.length > 0 && (
              <div className="bg-slate-50/80 rounded-xl p-3.5 space-y-2.5 border border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700 block">
                  Principais Despesas
                </span>
                <div className="space-y-2">
                  {categoryBreakdown.topExpenses.map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700">{cat.name}</span>
                        <span className="text-slate-900 font-bold">
                          {formatMoney(cat.amount)} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-slate-800 rounded-full transition-all duration-300"
                          style={{ width: `${cat.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Top Receitas */}
            {categoryBreakdown.topIncomes.length > 0 && (
              <div className="bg-slate-50/80 rounded-xl p-3.5 space-y-2.5 border border-slate-100">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#006747] block">
                  Principais Fontes de Receita
                </span>
                <div className="space-y-2">
                  {categoryBreakdown.topIncomes.map((cat) => (
                    <div key={cat.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700">{cat.name}</span>
                        <span className="text-slate-900 font-bold">
                          {formatMoney(cat.amount)} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#006747] rounded-full transition-all duration-300"
                          style={{ width: `${cat.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. GRÁFICOS E MEDIDORES DE METAS FINANCEIRAS */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#006747] flex items-center justify-center">
              <Target className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Metas Financeiras</h3>
              <p className="text-[11px] text-slate-500">Progresso consolidado e medidores circulares</p>
            </div>
          </div>

          <button
            id="reports-add-goal-top-btn"
            onClick={onOpenNewGoal}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-2xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Nova Meta</span>
          </button>
        </div>

        {/* Progresso Consolidado Geral de Todas as Metas */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Progresso Consolidado Geral
              </span>
              <p className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                {formatMoney(consolidatedGoalsMetrics.totalCurrent)}
              </p>
              <span className="text-xs font-medium text-slate-300">
                de {formatMoney(consolidatedGoalsMetrics.totalTarget)} acumulados
              </span>
            </div>

            <div className="text-right">
              <span className="text-2xl font-black text-emerald-400">
                {consolidatedGoalsMetrics.overallPercentage}%
              </span>
              <span className="text-[11px] text-slate-300 block font-medium">
                {consolidatedGoalsMetrics.completedCount} de {consolidatedGoalsMetrics.totalGoals} concluídas
              </span>
            </div>
          </div>

          {/* Barra Geral de Progresso */}
          <div className="w-full h-2.5 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${consolidatedGoalsMetrics.overallPercentage}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-xs text-slate-400 pt-1">
            <span>
              Restante para atingir todas as metas:{' '}
              <strong className="text-white">{formatMoney(consolidatedGoalsMetrics.totalRemaining)}</strong>
            </span>
            <span className="text-[11px] font-semibold text-emerald-400">
              {consolidatedGoalsMetrics.overallPercentage >= 100 ? 'Todas Atingidas!' : 'Em evolução'}
            </span>
          </div>
        </div>

        {/* Lista de Metas com Medidores Circulares Dinâmicos */}
        {filteredGoals.length === 0 ? (
          <div className="bg-slate-50/70 rounded-2xl p-6 text-center border border-dashed border-slate-200">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mx-auto text-slate-400 mb-2 shadow-2xs">
              <Target className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              {goals.length === 0 ? 'Nenhuma meta definida' : 'Nenhuma meta corresponde ao filtro'}
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Crie objetivos como Reserva de Emergência, Casa Própria ou Viagens para acompanhar com medidores circulares dinâmicos.
            </p>
            <button
              onClick={onOpenNewGoal}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 bg-[#006747] hover:bg-[#005238] text-white text-xs font-bold rounded-xl transition-all shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Criar Primeira Meta</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredGoals.map((goal) => {
              const target = goal.targetAmount || 1;
              const pct = Math.min(100, Math.round((goal.currentAmount / target) * 100));
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

              // Circular progress calculations
              const radius = 26;
              const circumference = 2 * Math.PI * radius;
              const strokeDashoffset = circumference - (pct / 100) * circumference;

              const isCompleted = pct >= 100;
              const statusColor = isCompleted
                ? '#006747' // Verde
                : pct >= 50
                ? '#0284c7' // Azul céu
                : '#f59e0b'; // Âmbar

              return (
                <div
                  key={goal.id}
                  className="bg-slate-50/80 hover:bg-slate-100/90 transition-all rounded-2xl p-4 border border-slate-100 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div
                      onClick={() => onSelectGoal && onSelectGoal(goal)}
                      className="flex items-center gap-3.5 flex-1 cursor-pointer"
                    >
                      {/* Medidor Circular SVG Dinâmico */}
                      <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                        <svg className="w-16 h-16 -rotate-90">
                          {/* Track */}
                          <circle
                            cx="32"
                            cy="32"
                            r={radius}
                            className="stroke-slate-200"
                            strokeWidth="5"
                            fill="transparent"
                          />
                          {/* Progress Meter */}
                          <circle
                            cx="32"
                            cy="32"
                            r={radius}
                            stroke={statusColor}
                            strokeWidth="5"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            fill="transparent"
                            className="transition-all duration-500"
                          />
                        </svg>
                        <span className="absolute text-xs font-black text-slate-900">
                          {pct}%
                        </span>
                      </div>

                      {/* Informações da Meta */}
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900 leading-tight">
                            {goal.title}
                          </h4>
                          {/* Status Badge */}
                          <span
                            className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm ${
                              isCompleted
                                ? 'bg-emerald-100 text-emerald-800'
                                : pct >= 50
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {isCompleted ? 'Concluída' : pct > 0 ? 'Em Andamento' : 'Iniciada'}
                          </span>
                        </div>

                        <p className="text-xs font-bold text-slate-700 mt-1">
                          {formatMoney(goal.currentAmount)}{' '}
                          <span className="text-slate-400 font-normal">
                            de {formatMoney(goal.targetAmount)}
                          </span>
                        </p>

                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          <span>
                            {remaining === 0 ? (
                              <strong className="text-emerald-700 font-bold">Meta atingida! 🎉</strong>
                            ) : (
                              <span>Faltam <strong>{formatMoney(remaining)}</strong></span>
                            )}
                          </span>
                          {goal.deadline && (
                            <span>• Prazo: {goal.deadline}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Botão Aportar Rápido / Ver Detalhes */}
                    <div className="flex flex-col gap-1 items-end shrink-0">
                      <button
                        onClick={() =>
                          setQuickDepositGoalId(quickDepositGoalId === goal.id ? null : goal.id)
                        }
                        className="px-2.5 py-1 text-xs font-bold bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg shadow-2xs transition-colors flex items-center gap-1"
                      >
                        <Zap className="w-3 h-3 text-emerald-600" />
                        <span>Aportar</span>
                      </button>

                      <button
                        onClick={() => onSelectGoal && onSelectGoal(goal)}
                        className="text-[10px] font-semibold text-slate-500 hover:text-slate-800 px-1"
                      >
                        Editar Meta
                      </button>
                    </div>
                  </div>

                  {/* Form de Aporte Rápido Expansível */}
                  {quickDepositGoalId === goal.id && (
                    <div className="bg-white p-3 rounded-xl border border-emerald-100 shadow-xs space-y-2 animate-in fade-in duration-100">
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span>Adicionar Aporte Rápido</span>
                        <button
                          onClick={() => setQuickDepositGoalId(null)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          ×
                        </button>
                      </div>

                      <div className="flex gap-2">
                        {['100', '500', '1000'].map((quickVal) => (
                          <button
                            key={quickVal}
                            onClick={() => handleQuickDeposit(goal, parseFloat(quickVal))}
                            className="flex-1 py-1.5 text-xs font-bold bg-slate-100 hover:bg-emerald-100 text-slate-800 hover:text-emerald-900 rounded-lg transition-colors"
                          >
                            + R$ {quickVal}
                          </button>
                        ))}
                      </div>

                      <div className="flex gap-2 pt-1">
                        <div className="relative flex-1">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                            R$
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="Outro valor..."
                            value={quickDepositValue}
                            onChange={(e) => setQuickDepositValue(e.target.value)}
                            className="w-full text-xs font-bold pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>
                        <button
                          onClick={() => {
                            const val = parseFloat(quickDepositValue) || 0;
                            if (val > 0) handleQuickDeposit(goal, val);
                          }}
                          className="px-3 py-1.5 bg-[#006747] hover:bg-[#005238] text-white text-xs font-bold rounded-lg transition-all"
                        >
                          Confirmar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Botão Inferior: + Nova Meta */}
        <button
          id="reports-new-goal-bottom-btn"
          onClick={onOpenNewGoal}
          className="w-full flex items-center justify-center gap-2 bg-[#121820] hover:bg-slate-800 active:scale-[0.98] text-white py-3.5 px-4 rounded-xl font-semibold text-sm transition-all shadow-xs mt-2"
        >
          <Plus className="w-4 h-4 text-slate-300" />
          <span>Nova Meta</span>
        </button>
      </div>

      {/* 7. LISTA DINÂMICA DE LANÇAMENTOS DO PERÍODO SELECIONADO */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Lançamentos Filtrados ({filteredTransactions.length})
            </h3>
            <p className="text-[11px] text-slate-500">
              Transações que compõem os relatórios do período atual
            </p>
          </div>
          {onOpenNewTransaction && (
            <button
              onClick={onOpenNewTransaction}
              className="flex items-center gap-1 text-xs font-bold text-[#006747] bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Novo</span>
            </button>
          )}
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="bg-slate-50 rounded-xl p-6 text-center border border-slate-200/60">
            <p className="text-xs text-slate-500">
              Nenhum lançamento encontrado para os filtros selecionados.
            </p>
            {onOpenNewTransaction && (
              <button
                onClick={onOpenNewTransaction}
                className="mt-2 text-xs font-bold text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-slate-100 transition-colors"
              >
                + Adicionar Lançamento
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTransactions.slice(0, 5).map((tx) => {
              const isIncome = tx.type === 'income';
              return (
                <div
                  key={tx.id}
                  onClick={() => onSelectTransaction && onSelectTransaction(tx)}
                  className="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-xl transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isIncome ? <ArrowDown className="w-4 h-4" /> : <ArrowUp className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">
                        {tx.title}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {tx.date} • {tx.category}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-xs font-bold block ${
                        isIncome ? 'text-[#006747]' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? '+ ' : '- '}
                      {formatMoney(tx.amount)}
                    </span>
                    <span
                      className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-sm ${
                        tx.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {tx.status === 'completed' ? 'Concluído' : 'Processando'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
