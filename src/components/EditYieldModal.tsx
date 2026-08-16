import React, { useState, useEffect } from 'react';
import { X, TrendingUp, Percent, Check } from 'lucide-react';

interface EditYieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  annualYieldPercentage: number;
  onSaveYield: (newYield: number) => void;
}

export const EditYieldModal: React.FC<EditYieldModalProps> = ({
  isOpen,
  onClose,
  annualYieldPercentage,
  onSaveYield,
}) => {
  const [yieldStr, setYieldStr] = useState('');

  useEffect(() => {
    if (isOpen) {
      setYieldStr(annualYieldPercentage.toString());
    }
  }, [isOpen, annualYieldPercentage]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(yieldStr.replace(',', '.')) || 0;
    onSaveYield(val);
    onClose();
  };

  const quickPresets = [0, 6.5, 10.75, 12.5, 15.0, 18.2];

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Editar Rentabilidade Acumulada
              </h3>
              <p className="text-xs text-slate-500">
                Taxa de retorno anual estimada do portfólio
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
              Rentabilidade no Ano (%)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.01"
                required
                value={yieldStr}
                onChange={(e) => setYieldStr(e.target.value)}
                placeholder="0.0"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none pr-10"
              />
              <Percent className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1.5">
              Atalhos rápidos:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {quickPresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setYieldStr(preset.toString())}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                    parseFloat(yieldStr) === preset
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 font-bold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  +{preset}%
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-[#046a38] hover:bg-[#03582e] text-white rounded-xl font-bold text-xs transition-colors shadow-xs flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Salvar Rentabilidade</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
