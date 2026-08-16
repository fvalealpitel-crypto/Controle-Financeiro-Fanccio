import React, { useState } from 'react';
import { X, TrendingUp, Landmark, Building2, ShieldCheck, Check } from 'lucide-react';
import { Asset } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface InvestModalProps {
  isOpen: boolean;
  onClose: () => void;
  assets: Asset[];
  onAddInvestment: (assetId: string, amount: number) => void;
  onAddNewAsset: (asset: Asset) => void;
}

export const InvestModal: React.FC<InvestModalProps> = ({
  isOpen,
  onClose,
  assets,
  onAddInvestment,
  onAddNewAsset,
}) => {
  const [activeTab, setActiveTab] = useState<'existing' | 'new'>('existing');
  const [selectedAssetId, setSelectedAssetId] = useState(assets[0]?.id || '');
  const [investAmount, setInvestAmount] = useState('');

  // New asset form fields
  const [newAssetName, setNewAssetName] = useState('');
  const [newAssetType, setNewAssetType] = useState<'fixed' | 'stocks' | 'fiis'>('fixed');
  const [newAssetValue, setNewAssetValue] = useState('');
  const [newAssetChange, setNewAssetChange] = useState('');

  if (!isOpen) return null;

  const handleInvestExisting = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(investAmount.replace(',', '.')) || 0;
    if (val <= 0 || !selectedAssetId) return;

    onAddInvestment(selectedAssetId, val);
    onClose();
    setInvestAmount('');
  };

  const handleCreateNewAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(newAssetValue.replace(',', '.')) || 0;
    const change = parseFloat(newAssetChange.replace(',', '.')) || 0;
    if (!newAssetName.trim() || val <= 0) return;

    const typeNames: Record<string, string> = {
      fixed: 'Renda Fixa',
      stocks: 'Ações',
      fiis: 'FIIs',
    };

    const newAsset: Asset = {
      id: `asset-${Date.now()}`,
      name: newAssetName.trim(),
      type: newAssetType,
      typeName: typeNames[newAssetType],
      portfolioPercentage: 10,
      value: val,
      changePercentage: change,
      iconType: newAssetType === 'fixed' ? 'bank' : newAssetType === 'fiis' ? 'building' : change >= 0 ? 'stock-up' : 'stock-down',
    };

    onAddNewAsset(newAsset);
    onClose();
    setNewAssetName('');
    setNewAssetValue('');
    setNewAssetChange('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">Investir & Alocar</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch: Aporte em Ativo Existente vs Novo Ativo */}
        <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mt-4 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('existing')}
            className={`py-2 rounded-lg transition-all ${
              activeTab === 'existing'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Aporte em Carteira
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('new')}
            className={`py-2 rounded-lg transition-all ${
              activeTab === 'new'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Novo Ativo
          </button>
        </div>

        {activeTab === 'existing' ? (
          <form onSubmit={handleInvestExisting} className="mt-4 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Selecione o Ativo
              </label>
              <select
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                {assets.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.typeName}) - {formatCurrencyBRL(a.value)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Valor do Aporte (R$)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="5.000,00"
                  value={investAmount}
                  onChange={(e) => setInvestAmount(e.target.value)}
                  className="w-full text-sm pl-11 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                />
              </div>
            </div>

            {/* Quick buttons */}
            <div className="flex gap-2">
              {[1000, 5000, 10000, 25000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setInvestAmount(val.toString())}
                  className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 text-[11px] font-semibold text-slate-700 rounded-lg border border-slate-200 transition-colors"
                >
                  +{val >= 1000 ? `${val / 1000}k` : val}
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm bg-[#006747] hover:bg-[#005238] text-white font-bold rounded-xl transition-all shadow-xs"
              >
                Confirmar Aporte
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateNewAsset} className="mt-4 space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Nome do Ativo / Ticker
              </label>
              <input
                type="text"
                required
                placeholder="Ex: NTN-B 2045, ITUB4, KNCR11..."
                value={newAssetName}
                onChange={(e) => setNewAssetName(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Classe do Ativo
              </label>
              <select
                value={newAssetType}
                onChange={(e) => setNewAssetType(e.target.value as any)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="fixed">Renda Fixa (Tesouro, CDB, LCI)</option>
                <option value="stocks">Ações (Bolsa de Valores B3)</option>
                <option value="fiis">Fundos Imobiliários (FIIs)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Posição Total (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="50000"
                  value={newAssetValue}
                  onChange={(e) => setNewAssetValue(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Rentab. Ano (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="12.5"
                  value={newAssetChange}
                  onChange={(e) => setNewAssetChange(e.target.value)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3">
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
                Cadastrar Ativo
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
