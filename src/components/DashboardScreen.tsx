import React, { useState } from 'react';
import { Plus, TrendingUp, ArrowDown, ArrowUp, CreditCard, CheckCircle2, ChevronRight, Edit3 } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface DashboardScreenProps {
  totalBalance: number;
  monthlyProfit: number;
  profitPercentage: number;
  selectedMonth?: string;
  todayTransactions: Transaction[];
  onOpenNewTransaction: () => void;
  onOpenInvest: () => void;
  onSelectTransaction?: (tx: Transaction) => void;
  onEditBalance?: () => void;
  onEditProfit?: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  totalBalance,
  monthlyProfit,
  profitPercentage,
  selectedMonth = 'Novembro 2023',
  todayTransactions,
  onOpenNewTransaction,
  onOpenInvest,
  onSelectTransaction,
  onEditBalance,
  onEditProfit,
}) => {

  // SVG spline points for Lucro Mensal chart
  const points = [
    { x: 0, y: 55 },
    { x: 30, y: 52 },
    { x: 60, y: 54 },
    { x: 90, y: 48 },
    { x: 120, y: 35 },
    { x: 150, y: 22 },
    { x: 180, y: 25 },
    { x: 210, y: 32 },
    { x: 240, y: 30 },
    { x: 270, y: 18 },
    { x: 300, y: 8 },
  ];

  const svgPath = `M ${points.map((p) => `${p.x},${p.y}`).join(' L ')}`;
  const areaPath = `${svgPath} L 300,70 L 0,70 Z`;

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Saldo Total Header */}
      <div className="pt-2 px-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[12px] font-bold tracking-wider text-slate-500 uppercase">
            Saldo Total
          </span>
          {onEditBalance && (
            <button
              id="edit-dashboard-balance-btn"
              onClick={onEditBalance}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors"
              title="Editar valor do saldo total"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>
          )}
        </div>

        <div
          onClick={onEditBalance}
          className={`flex items-baseline gap-1.5 ${
            onEditBalance ? 'cursor-pointer group' : ''
          }`}
          title="Clique para editar"
        >
          <span className="text-xl sm:text-2xl font-bold text-slate-800">R$</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight group-hover:text-emerald-800 transition-colors">
            {formatCurrencyBRL(totalBalance).replace('R$', '').trim()}
          </h2>
        </div>
      </div>

      {/* Action Buttons: Novo Lançamento & Investir */}
      <div className="grid grid-cols-2 gap-3.5">
        <button
          id="dashboard-new-tx-btn"
          onClick={onOpenNewTransaction}
          className="flex items-center justify-center gap-2 bg-[#121820] hover:bg-slate-800 active:scale-[0.98] text-white py-3.5 px-4 rounded-xl font-semibold text-sm transition-all shadow-xs"
        >
          <Plus className="w-4 h-4 text-slate-300" />
          <div className="text-left leading-tight">
            <span>Novo</span>
            <br />
            <span className="text-xs text-slate-300 font-normal">Lançamento</span>
          </div>
        </button>

        <button
          id="dashboard-invest-btn"
          onClick={onOpenInvest}
          className="flex items-center justify-center gap-2 bg-[#046a38] hover:bg-[#03582e] active:scale-[0.98] text-white py-3.5 px-4 rounded-xl font-semibold text-sm transition-all shadow-xs"
        >
          <TrendingUp className="w-4 h-4 text-emerald-200" />
          <span>Investir</span>
        </button>
      </div>

      {/* Card: Lucro Mensal */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900">Lucro Mensal</h3>
              {onEditProfit && (
                <button
                  id="edit-monthly-profit-btn"
                  onClick={onEditProfit}
                  className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-md transition-colors"
                  title="Editar dados de lucro mensal"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Editar</span>
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{selectedMonth}</p>
          </div>
          <span
            onClick={onEditProfit}
            className={`inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full ${
              onEditProfit ? 'cursor-pointer hover:bg-emerald-200/90 transition-colors' : ''
            }`}
            title="Clique para editar porcentagem"
          >
            ↑ {profitPercentage}%
          </span>
        </div>

        <div
          onClick={onEditProfit}
          className={`mt-3 ${onEditProfit ? 'cursor-pointer group' : ''}`}
          title="Clique para editar valor"
        >
          <p className="text-2xl sm:text-3xl font-extrabold text-[#006747] tracking-tight group-hover:text-emerald-900 transition-colors">
            + {formatCurrencyBRL(monthlyProfit)}
          </p>
        </div>

        {/* Chart area */}
        <div className="mt-4 pt-2 relative h-20 w-full">
          <svg
            viewBox="0 0 300 70"
            className="w-full h-full overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="profitGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#059669" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#059669" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Gradient Fill under curve */}
            <path d={areaPath} fill="url(#profitGrad)" />

            {/* Main Smooth Line */}
            <path
              d={svgPath}
              fill="none"
              stroke="#046a38"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Peak End Point */}
            <circle cx="300" cy="8" r="3.5" fill="#046a38" />
          </svg>
        </div>
      </div>

      {/* Card: Contas a Pagar/Receber Hoje */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-base font-bold text-slate-900">
            Contas a Pagar/Receber Hoje
          </h3>
          <span className="text-xs text-slate-500 font-medium">
            {todayTransactions.length} {todayTransactions.length === 1 ? 'registro' : 'registros'}
          </span>
        </div>

        {todayTransactions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-6 text-center shadow-xs">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 mb-3">
              <Plus className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Nenhum lançamento hoje</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Seus registros começam zerados. Adicione uma receita ou despesa para movimentar seu fluxo.
            </p>
            <button
              onClick={onOpenNewTransaction}
              className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Lançamento</span>
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
            {todayTransactions.slice(0, 4).map((item) => {
              const isIncome = item.type === 'income';

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectTransaction && onSelectTransaction(item)}
                  className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Circle Icon Badge */}
                    {item.iconType === 'client' || (isIncome && item.iconType !== 'investment') ? (
                      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <ArrowDown className="w-5 h-5" />
                      </div>
                    ) : item.iconType === 'tax' ? (
                      <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                        <ArrowUp className="w-5 h-5" />
                      </div>
                    ) : item.iconType === 'software' ? (
                      <div className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                        <CreditCard className="w-5 h-5" />
                      </div>
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                          isIncome
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-rose-100 text-rose-600'
                        }`}
                      >
                        {isIncome ? <ArrowDown className="w-5 h-5" /> : <ArrowUp className="w-5 h-5" />}
                      </div>
                    )}

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">{item.paymentMethod}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-sm font-bold block ${
                        isIncome ? 'text-[#006747]' : 'text-slate-900'
                      }`}
                    >
                      {isIncome ? '+ ' : '- '}
                      {formatCurrencyBRL(item.amount)}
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
