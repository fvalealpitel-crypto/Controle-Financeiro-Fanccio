import React, { useState, useEffect } from 'react';
import { X, TrendingUp, Landmark, Building2, Trash2, Check, DollarSign, Percent, Tag, PlusCircle } from 'lucide-react';
import { Asset } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface EditInvestmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  asset: Asset | null;
  onSaveAsset: (updatedAsset: Asset) => void;
  onDeleteAsset: (assetId: string) => void;
  onQuickContribution?: (assetId: string, amount: number) => void;
}

export const EditInvestmentModal: React.FC<EditInvestmentModalProps> = ({
  isOpen,
  onClose,
  asset,
  onSaveAsset,
  onDeleteAsset,
  onQuickContribution,
}) => {
  const [name, setName] = useState('');
  const [ticker, setTicker] = useState('');
  const [type, setType] = useState<Asset['type']>('fixed');
  const [valueStr, setValueStr] = useState('');
  const [changePercentageStr, setChangePercentageStr] = useState('');
  const [portfolioPercentageStr, setPortfolioPercentageStr] = useState('');
  const [contributionAmount, setContributionAmount] = useState('');
  const [showContributionInput, setShowContributionInput] = useState(false);

  useEffect(() => {
    if (asset) {
      setName(asset.name);
      setTicker(asset.ticker || '');
      setType(asset.type);
      setValueStr(asset.value.toString());
      setChangePercentageStr(asset.changePercentage.toString());
      setPortfolioPercentageStr(asset.portfolioPercentage.toString());
      setContributionAmount('');
      setShowContributionInput(false);
    }
  }, [asset]);

  if (!isOpen || !asset) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(valueStr.replace(',', '.')) || 0;
    const change = parseFloat(changePercentageStr.replace(',', '.')) || 0;
    const portPct = parseFloat(portfolioPercentageStr.replace(',', '.')) || 0;

    if (!name.trim() || val < 0) return;

    const typeNames: Record<Asset['type'], string> = {
      fixed: 'Renda Fixa',
      stocks: 'Ações',
      fiis: 'FIIs',
      crypto: 'Criptoativos',
    };

    const iconType: Asset['iconType'] =
      type === 'fixed'
        ? 'bank'
        : type === 'fiis'
        ? 'building'
        : change >= 0
        ? 'stock-up'
        : 'stock-down';

    const updated: Asset = {
      ...asset,
      name: name.trim(),
      ticker: ticker.trim() ? ticker.trim().toUpperCase() : undefined,
      type,
      typeName: typeNames[type] || 'Outros',
      value: val,
      changePercentage: change,
      portfolioPercentage: portPct,
      iconType,
    };

    onSaveAsset(updated);
    onClose();
  };

  const handleApplyContribution = (e: React.FormEvent) => {
    e.preventDefault();
    const addVal = parseFloat(contributionAmount.replace(',', '.')) || 0;
    if (addVal <= 0) return;

    if (onQuickContribution) {
      onQuickContribution(asset.id, addVal);
    } else {
      const currentVal = parseFloat(valueStr) || 0;
      setValueStr((currentVal + addVal).toString());
    }
    setContributionAmount('');
    setShowContributionInput(false);
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm(`Deseja realmente remover o investimento "${asset.name}" da sua carteira?`)) {
      onDeleteAsset(asset.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Editar Investimento</h3>
              <p className="text-xs text-slate-500">Altere os dados, aporte ou remova da carteira</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Contribution Box */}
        <div className="mt-4 bg-emerald-50/60 border border-emerald-100 rounded-xl p-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                Valor Atual Investido
              </span>
              <p className="text-base font-extrabold text-[#006747]">
                {formatCurrencyBRL(asset.value)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowContributionInput(!showContributionInput)}
              className="flex items-center gap-1 text-xs font-bold text-white bg-[#006747] hover:bg-emerald-800 px-3 py-1.5 rounded-lg shadow-2xs transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{showContributionInput ? 'Ocultar' : 'Fazer Aporte'}</span>
            </button>
          </div>

          {showContributionInput && (
            <div className="mt-3 pt-3 border-t border-emerald-200/60">
              <label className="text-xs font-bold text-emerald-900 block mb-1">
                Valor do Novo Aporte (R$)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-700">
                    R$
                  </span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0,00"
                    value={contributionAmount}
                    onChange={(e) => setContributionAmount(e.target.value)}
                    className="w-full bg-white text-xs font-bold pl-8 pr-3 py-2 rounded-lg border border-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyContribution}
                  className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors"
                >
                  Adicionar
                </button>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          {/* Nome e Ticker */}
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Nome do Investimento
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Tesouro IPCA+, WEG..."
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Ticker / Cód.
              </label>
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value)}
                placeholder="Ex: WEGE3"
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Classe / Categoria */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Classe de Ativo
            </label>
            <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {[
                { id: 'fixed', label: 'Renda Fixa' },
                { id: 'stocks', label: 'Ações' },
                { id: 'fiis', label: 'FIIs' },
                { id: 'crypto', label: 'Cripto' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setType(t.id as Asset['type'])}
                  className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                    type === t.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Valor Atual e Rentabilidade */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Valor Total (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={valueStr}
                  onChange={(e) => setValueStr(e.target.value)}
                  className="w-full text-xs font-bold pl-8 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Rentabilidade (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  value={changePercentageStr}
                  onChange={(e) => setChangePercentageStr(e.target.value)}
                  placeholder="Ex: 12.5"
                  className="w-full text-xs font-bold pl-3 pr-7 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <Percent className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {/* Porcentagem da Carteira */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Participação Estimada na Carteira (%)
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.1"
                value={portfolioPercentageStr}
                onChange={(e) => setPortfolioPercentageStr(e.target.value)}
                placeholder="Ex: 15"
                className="w-full text-xs font-semibold pl-3 pr-7 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <Percent className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold p-2 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Excluir Ativo</span>
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold text-white bg-[#046a38] hover:bg-[#03582e] rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Salvar Investimento</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
