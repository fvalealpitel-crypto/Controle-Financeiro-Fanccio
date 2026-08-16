import React, { useState, useEffect } from 'react';
import { X, TrendingUp, Calendar, Percent, DollarSign, Check } from 'lucide-react';
import { formatCurrencyBRL } from '../utils/formatters';

interface EditProfitModalProps {
  isOpen: boolean;
  onClose: () => void;
  monthlyProfit: number;
  profitPercentage: number;
  selectedMonth?: string;
  onSaveProfit: (profit: number, percentage: number, month: string) => void;
}

export const EditProfitModal: React.FC<EditProfitModalProps> = ({
  isOpen,
  onClose,
  monthlyProfit,
  profitPercentage,
  selectedMonth = 'Mês Atual',
  onSaveProfit,
}) => {
  const [profitStr, setProfitStr] = useState('');
  const [percentStr, setPercentStr] = useState('');
  const [monthStr, setMonthStr] = useState('');

  useEffect(() => {
    if (isOpen) {
      setProfitStr(monthlyProfit.toString());
      setPercentStr(profitPercentage.toString());
      setMonthStr(selectedMonth);
    }
  }, [isOpen, monthlyProfit, profitPercentage, selectedMonth]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const pVal = parseFloat(profitStr.replace(',', '.')) || 0;
    const pctVal = parseFloat(percentStr.replace(',', '.')) || 0;

    onSaveProfit(pVal, pctVal, monthStr.trim() || 'Mês Atual');
    onClose();
  };

  const quickProfits = [
    { label: 'R$ 0,00', val: 0, pct: 0 },
    { label: 'R$ 5.000', val: 5000, pct: 5.5 },
    { label: 'R$ 15.000', val: 15000, pct: 8.2 },
    { label: 'R$ 45.200', val: 45200, pct: 12.4 },
    { label: 'R$ 100.000', val: 100000, pct: 15.0 },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">Editar Lucro Mensal</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Mês de Referência
            </label>
            <input
              type="text"
              required
              value={monthStr}
              onChange={(e) => setMonthStr(e.target.value)}
              placeholder="Ex: Novembro 2023, Janeiro 2025..."
              className="w-full text-xs font-medium px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Lucro Mensal (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={profitStr}
                  onChange={(e) => setProfitStr(e.target.value)}
                  className="w-full text-sm pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  placeholder="0.00"
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Variação / Rendimento (%)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  %
                </span>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={percentStr}
                  onChange={(e) => setPercentStr(e.target.value)}
                  className="w-full text-sm pl-8 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  placeholder="0.0"
                />
              </div>
            </div>
          </div>

          {/* Quick value buttons */}
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
              Valores rápidos sugeridos:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickProfits.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setProfitStr(item.val.toString());
                    setPercentStr(item.pct.toString());
                  }}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-all shadow-xs"
            >
              Salvar Lucro
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
