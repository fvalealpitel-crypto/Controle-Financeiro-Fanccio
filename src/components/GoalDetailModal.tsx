import React, { useState } from 'react';
import { X, Target, Plus, Check, Trash2, ArrowUpRight } from 'lucide-react';
import { FinancialGoal } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface GoalDetailModalProps {
  goal: FinancialGoal | null;
  onClose: () => void;
  onUpdateGoal: (updatedGoal: FinancialGoal) => void;
  onDeleteGoal: (goalId: string) => void;
}

export const GoalDetailModal: React.FC<GoalDetailModalProps> = ({
  goal,
  onClose,
  onUpdateGoal,
  onDeleteGoal,
}) => {
  const [depositAmount, setDepositAmount] = useState('');

  if (!goal) return null;

  const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(depositAmount.replace(',', '.')) || 0;
    if (val <= 0) return;

    onUpdateGoal({
      ...goal,
      currentAmount: goal.currentAmount + val,
    });
    setDepositAmount('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Target className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">{goal.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-4">
          <div className="bg-slate-50 p-4 rounded-xl space-y-2">
            <div className="flex justify-between text-xs font-semibold text-slate-500">
              <span>Progresso</span>
              <span className="text-slate-900 font-bold">{pct}%</span>
            </div>
            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#006747] rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="flex justify-between text-xs pt-1">
              <span className="font-bold text-emerald-700">
                {formatCurrencyBRL(goal.currentAmount)}
              </span>
              <span className="text-slate-500 font-medium">
                Meta: {formatCurrencyBRL(goal.targetAmount)}
              </span>
            </div>
          </div>

          {/* Form to add deposit */}
          <form onSubmit={handleDeposit} className="space-y-3">
            <label className="text-xs font-semibold text-slate-700 block">
              Adicionar Aporte para esta Meta (R$)
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  placeholder="500,00"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full text-sm pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#006747] hover:bg-[#005238] text-white font-bold text-xs rounded-xl transition-all shadow-xs"
              >
                Aportar
              </button>
            </div>
          </form>
        </div>

        <div className="flex justify-between items-center pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              onDeleteGoal(goal.id);
              onClose();
            }}
            className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold p-2 hover:bg-rose-50 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Excluir Meta</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
