import React, { useState, useEffect } from 'react';
import { X, DollarSign, Sparkles, Check, TrendingUp, AlertCircle, RefreshCw } from 'lucide-react';
import { formatCurrencyBRL } from '../utils/formatters';

interface EditEquityModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentEquity: number;
  onSaveEquity: (newEquity: number, rebalanceAssets: boolean) => void;
  title?: string;
  description?: string;
}

export const EditEquityModal: React.FC<EditEquityModalProps> = ({
  isOpen,
  onClose,
  currentEquity,
  onSaveEquity,
  title = 'Editar Patrimônio Total',
  description = 'Ajuste o valor consolidado do seu patrimônio ou saldo total.',
}) => {
  const [amountStr, setAmountStr] = useState('');
  const [rebalanceAssets, setRebalanceAssets] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setAmountStr(currentEquity.toString());
    }
  }, [isOpen, currentEquity]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amountStr.replace(',', '.')) || 0;
    if (val < 0) return;

    onSaveEquity(val, rebalanceAssets);
    onClose();
  };

  const quickAdjusts = [
    { label: '+ R$ 10.000', add: 10000 },
    { label: '+ R$ 50.000', add: 50000 },
    { label: '+ R$ 100.000', add: 100000 },
    { label: 'R$ 1.500.000', set: 1500000 },
    { label: 'R$ 2.000.000', set: 2000000 },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            {description}
          </p>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1.5">
              Novo Valor do Patrimônio (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                R$
              </span>
              <input
                type="number"
                step="0.01"
                required
                min="0"
                value={amountStr}
                onChange={(e) => setAmountStr(e.target.value)}
                className="w-full text-base font-extrabold pl-11 pr-3.5 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-slate-900"
                placeholder="1254320.00"
                autoFocus
              />
            </div>
          </div>

          {/* Quick value buttons */}
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
              Ajustes rápidos:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {quickAdjusts.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    if (item.add) {
                      const cur = parseFloat(amountStr.replace(',', '.')) || currentEquity;
                      setAmountStr((cur + item.add).toString());
                    } else if (item.set) {
                      setAmountStr(item.set.toString());
                    }
                  }}
                  className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rebalance checkbox */}
          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex items-start gap-2.5">
            <input
              type="checkbox"
              id="rebalance-assets-check"
              checked={rebalanceAssets}
              onChange={(e) => setRebalanceAssets(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer w-4 h-4"
            />
            <label
              htmlFor="rebalance-assets-check"
              className="text-xs text-slate-700 cursor-pointer select-none leading-relaxed"
            >
              <strong className="text-slate-900 block font-semibold">
                Atualizar carteira de ativos proporcionalmente
              </strong>
              Ajusta o valor individual dos seus ativos para manter a mesma distribuição percentual.
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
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
              Salvar Alterações
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
