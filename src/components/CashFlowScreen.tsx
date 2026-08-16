import React, { useState, useMemo } from 'react';
import { Search, ArrowUp, ArrowDown, Download, CheckCircle, Clock, Laptop, Building, CreditCard, Sparkles, TrendingUp, Store } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrencyBRL, exportTransactionsToCSV } from '../utils/formatters';

interface CashFlowScreenProps {
  transactions: Transaction[];
  onOpenNewTransaction?: () => void;
  onSelectTransaction?: (tx: Transaction) => void;
}

export const CashFlowScreen: React.FC<CashFlowScreenProps> = ({
  transactions,
  onOpenNewTransaction,
  onSelectTransaction,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | 'month'>('month');
  const [visibleCount, setVisibleCount] = useState(6);
  const [copiedExport, setCopiedExport] = useState(false);

  // Filter transactions
  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const matchSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSearch;
    });
  }, [transactions, searchQuery]);

  // Compute metric totals based on current list
  const totalIncome = filtered
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = filtered
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const periodBalance = totalIncome - totalExpense;

  const handleExport = () => {
    exportTransactionsToCSV(filtered);
    setCopiedExport(true);
    setTimeout(() => setCopiedExport(false), 2000);
  };

  // Group by date
  const groupedTransactions = useMemo<Record<string, Transaction[]>>(() => {
    const displayed = filtered.slice(0, visibleCount);
    const groups: Record<string, Transaction[]> = {};

    displayed.forEach((tx) => {
      const groupKey = tx.date;
      if (!groups[groupKey]) {
        groups[groupKey] = [];
      }
      groups[groupKey].push(tx);
    });

    return groups;
  }, [filtered, visibleCount]);

  return (
    <div className="space-y-5 pb-24 animate-in fade-in duration-200">
      {/* Title & Subtitle */}
      <div className="pt-2 px-1">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Fluxo de Caixa
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Visão detalhada de entradas e saídas.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="cashflow-search-input"
            type="text"
            placeholder="Buscar transações..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white text-sm pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs placeholder:text-slate-400"
          />
        </div>

        {/* Time Filters */}
        <div className="flex bg-slate-100/90 p-1 rounded-xl border border-slate-200/60 max-w-sm">
          {[
            { id: '7d', label: '7 Dias' },
            { id: '30d', label: '30 Dias' },
            { id: 'month', label: 'Este Mês' },
          ].map((t) => {
            const isActive = timeRange === t.id;
            return (
              <button
                key={t.id}
                id={`filter-${t.id}-btn`}
                onClick={() => setTimeRange(t.id as any)}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Metric Cards: Total Entradas, Total Saídas, Saldo do Período */}
      <div className="space-y-3">
        {/* Entradas */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">
              Total Entradas
            </span>
            <p className="text-2xl font-black text-slate-900 mt-1">
              R$ {Math.round(totalIncome).toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <ArrowUp className="w-5 h-5" />
          </div>
        </div>

        {/* Saídas */}
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">
              Total Saídas
            </span>
            <p className="text-2xl font-black text-slate-900 mt-1">
              R$ {Math.round(totalExpense).toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
            <ArrowDown className="w-5 h-5" />
          </div>
        </div>

        {/* Saldo do Período (Dark Solid Card) */}
        <div className="bg-[#121820] text-white rounded-2xl p-5 shadow-md flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Saldo do Período
            </span>
            <p className="text-3xl font-black text-white mt-1">
              R$ {Math.round(periodBalance).toLocaleString('pt-BR')}
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-300">
            +12% vs mês ant.
          </span>
        </div>
      </div>

      {/* Extrato Detalhado */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-bold text-slate-900">Extrato Detalhado</h3>
          <button
            id="export-csv-btn"
            onClick={handleExport}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-slate-50 transition-colors"
          >
            <span>{copiedExport ? 'Baixado!' : 'Exportar'}</span>
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Grouped Transaction Lists */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-8 text-center shadow-xs">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-3">
              <Search className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              {searchQuery ? 'Nenhum resultado para a busca' : 'Nenhum lançamento no extrato'}
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {searchQuery
                ? 'Tente buscar com outros termos ou limpe o filtro.'
                : 'Cadastre suas receitas e despesas para acompanhar seu fluxo de caixa detalhado.'}
            </p>
            {onOpenNewTransaction && !searchQuery && (
              <button
                onClick={onOpenNewTransaction}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-xl transition-colors"
              >
                <span>Novo Lançamento</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {(Object.entries(groupedTransactions) as [string, Transaction[]][]).map(([dateGroup, items]) => (
              <div key={dateGroup} className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-400 px-1 uppercase tracking-wide">
                  {dateGroup}
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
                  {items.map((item) => {
                    const isIncome = item.type === 'income';

                    return (
                      <div
                        key={item.id}
                        onClick={() => onSelectTransaction && onSelectTransaction(item)}
                        className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5">
                          {/* Icon */}
                          {isIncome ? (
                            <div className="w-10 h-10 rounded-xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center shrink-0">
                              <ArrowDown className="w-5 h-5" />
                            </div>
                          ) : item.iconType === 'rent' ? (
                            <div className="w-10 h-10 rounded-xl bg-rose-100/70 text-rose-600 flex items-center justify-center shrink-0">
                              <Store className="w-5 h-5" />
                            </div>
                          ) : item.iconType === 'software' ? (
                            <div className="w-10 h-10 rounded-xl bg-rose-100/70 text-rose-600 flex items-center justify-center shrink-0">
                              <Laptop className="w-5 h-5" />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-rose-100/70 text-rose-600 flex items-center justify-center shrink-0">
                              <ArrowUp className="w-5 h-5" />
                            </div>
                          )}

                          <div>
                            <h4 className="text-sm font-bold text-slate-900 leading-tight">
                              {item.title}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {item.paymentMethod}
                            </p>
                          </div>
                        </div>

                        <div className="text-right flex flex-col items-end">
                          <span
                            className={`text-sm font-bold block ${
                              isIncome ? 'text-[#006747]' : 'text-rose-600'
                            }`}
                          >
                            {isIncome ? '+ ' : '- '}
                            {formatCurrencyBRL(item.amount)}
                          </span>

                          {/* Status Badge */}
                          <span
                            className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-sm mt-1 inline-block ${
                              item.status === 'completed'
                                ? 'bg-emerald-100/90 text-emerald-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {item.status === 'completed' ? 'Concluído' : 'Processando'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Button Carregar Mais */}
        {visibleCount < filtered.length && (
          <button
            id="load-more-tx-btn"
            onClick={() => setVisibleCount((prev) => prev + 4)}
            className="w-full bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 text-xs font-bold py-3 rounded-xl border border-slate-200 shadow-2xs transition-colors mt-2"
          >
            Carregar Mais
          </button>
        )}
      </div>
    </div>
  );
};
