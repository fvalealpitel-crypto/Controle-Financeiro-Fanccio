import React, { useState } from 'react';
import { MoreHorizontal, Plus, Target, CheckCircle2, TrendingUp, Sparkles, DollarSign } from 'lucide-react';
import { FinancialGoal, MonthlyReportData } from '../types';
import { formatUSD, formatCurrencyBRL } from '../utils/formatters';

interface ReportsScreenProps {
  reportsData: MonthlyReportData[];
  goals: FinancialGoal[];
  onOpenNewGoal: () => void;
  onSelectGoal?: (goal: FinancialGoal) => void;
}

export const ReportsScreen: React.FC<ReportsScreenProps> = ({
  reportsData,
  goals,
  onOpenNewGoal,
  onSelectGoal,
}) => {
  const [hoveredBar, setHoveredBar] = useState<{ month: string; type: string; val: number } | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [currencyView, setCurrencyView] = useState<'USD' | 'BRL'>('USD');

  const maxVal = Math.max(
    1000,
    ...reportsData.map((item) => Math.max(item.receitas, item.despesas))
  );

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Title & Subtitle */}
      <div className="pt-2 px-1">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Relatórios e Metas
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Análise de fluxo de caixa e acompanhamento de objetivos financeiros.
        </p>
      </div>

      {/* Chart Card: Receitas vs Despesas (6 Meses) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4 relative">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800">
            Receitas vs Despesas (6 Meses)
          </h3>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {showMenu && (
              <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20 text-xs">
                <button
                  onClick={() => {
                    setCurrencyView(currencyView === 'USD' ? 'BRL' : 'USD');
                    setShowMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors"
                >
                  Alternar Moeda ({currencyView === 'USD' ? 'R$ BRL' : '$ USD'})
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bar Chart Area */}
        <div className="pt-2">
          {/* Tooltip display */}
          <div className="h-5 mb-1 text-center">
            {hoveredBar ? (
              <span className="text-xs font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-md">
                {hoveredBar.month} • {hoveredBar.type}:{' '}
                {currencyView === 'USD' ? formatUSD(hoveredBar.val) : formatCurrencyBRL(hoveredBar.val)}
              </span>
            ) : (
              <span className="text-[11px] text-slate-400">Toque nas barras para ver detalhes</span>
            )}
          </div>

          <div className="flex gap-2">
            {/* Y-Axis Labels */}
            <div className="flex flex-col justify-between text-[11px] font-medium text-slate-400 pb-6 pr-1 select-none">
              <span>{currencyView === 'USD' ? '$50k' : '50k'}</span>
              <span>{currencyView === 'USD' ? '$25k' : '25k'}</span>
              <span>{currencyView === 'USD' ? '$0' : '0'}</span>
            </div>

            {/* Bars Container */}
            <div className="flex-1 border-b border-slate-200 pb-2">
              <div className="h-44 flex items-end justify-between px-1">
                {reportsData.map((item) => {
                  const recHeight = Math.min(100, (item.receitas / maxVal) * 100);
                  const despHeight = Math.min(100, (item.despesas / maxVal) * 100);

                  return (
                    <div
                      key={item.month}
                      className="flex flex-col items-center gap-2 group flex-1"
                    >
                      {/* Dual Bars */}
                      <div className="flex items-end gap-1.5 h-36">
                        {/* Receitas Bar (Emerald Green) */}
                        <div
                          onMouseEnter={() =>
                            setHoveredBar({ month: item.month, type: 'Receitas', val: item.receitas })
                          }
                          onMouseLeave={() => setHoveredBar(null)}
                          onClick={() =>
                            setHoveredBar({ month: item.month, type: 'Receitas', val: item.receitas })
                          }
                          className="w-3.5 sm:w-4.5 bg-[#006747] hover:bg-[#005238] rounded-t-xs transition-all duration-300 cursor-pointer shadow-xs"
                          style={{ height: `${recHeight}%` }}
                        />

                        {/* Despesas Bar (Navy/Dark Blue) */}
                        <div
                          onMouseEnter={() =>
                            setHoveredBar({ month: item.month, type: 'Despesas', val: item.despesas })
                          }
                          onMouseLeave={() => setHoveredBar(null)}
                          onClick={() =>
                            setHoveredBar({ month: item.month, type: 'Despesas', val: item.despesas })
                          }
                          className="w-3.5 sm:w-4.5 bg-[#121820] hover:bg-slate-800 rounded-t-xs transition-all duration-300 cursor-pointer shadow-xs"
                          style={{ height: `${despHeight}%` }}
                        />
                      </div>

                      {/* Month label */}
                      <span className="text-xs font-semibold text-slate-700">
                        {item.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="flex items-center justify-center gap-6 mt-4 pt-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#006747]" />
              <span className="text-xs font-semibold text-slate-700">Receitas</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#121820]" />
              <span className="text-xs font-semibold text-slate-700">Despesas</span>
            </div>
          </div>
        </div>
      </div>

      {/* Card: Metas de Economia */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800">Metas de Economia</h3>

        {/* Goals List with Circular Ring Gauges */}
        {goals.length === 0 ? (
          <div className="bg-slate-50/70 rounded-2xl p-6 text-center border border-dashed border-slate-200">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mx-auto text-slate-400 mb-2 shadow-2xs">
              <Target className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">Nenhuma meta definida</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Crie objetivos como Reserva de Emergência, Viagens ou Compras para acompanhar seu progresso.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => {
              const target = goal.targetAmount || 1;
              const pct = Math.min(100, Math.round((goal.currentAmount / target) * 100));

              // Circular progress calculations
              const radius = 24;
              const circumference = 2 * Math.PI * radius;
              const strokeDashoffset = circumference - (pct / 100) * circumference;

              return (
                <div
                  key={goal.id}
                  onClick={() => onSelectGoal && onSelectGoal(goal)}
                  className="bg-slate-50/70 hover:bg-slate-100/70 transition-all rounded-2xl p-4 flex items-center justify-between border border-slate-100 cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    {/* Circular Gauge */}
                    <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                      <svg className="w-14 h-14 -rotate-90">
                        <circle
                          cx="28"
                          cy="28"
                          r={radius}
                          className="stroke-slate-200"
                          strokeWidth="4"
                          fill="transparent"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r={radius}
                          stroke={pct >= 70 ? '#006747' : pct >= 40 ? '#818cf8' : '#52e89d'}
                          strokeWidth="4"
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

                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight line-clamp-1">
                        {goal.title}
                      </h4>
                      <p className="text-xs font-semibold text-slate-500 mt-1">
                        {currencyView === 'USD'
                          ? `${formatUSD(goal.currentAmount)} / ${formatUSD(goal.targetAmount)}`
                          : `${formatCurrencyBRL(goal.currentAmount)} / ${formatCurrencyBRL(goal.targetAmount)}`}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Button: + Nova Meta */}
        <button
          id="reports-new-goal-btn"
          onClick={onOpenNewGoal}
          className="w-full flex items-center justify-center gap-2 bg-[#121820] hover:bg-slate-800 active:scale-[0.98] text-white py-3.5 px-4 rounded-xl font-semibold text-sm transition-all shadow-xs mt-2"
        >
          <Plus className="w-4 h-4 text-slate-300" />
          <span>Nova Meta</span>
        </button>
      </div>
    </div>
  );
};
