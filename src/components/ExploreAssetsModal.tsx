import React, { useState } from 'react';
import { X, Compass, Search, Plus, TrendingUp, ShieldCheck, Check } from 'lucide-react';
import { Asset } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface ExploreAssetsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAndAddAsset: (asset: Asset) => void;
}

const MARKET_OPPORTUNITIES: Array<Omit<Asset, 'id'>> = [
  {
    name: 'Tesouro Selic 2029',
    type: 'fixed',
    typeName: 'Renda Fixa',
    portfolioPercentage: 10,
    value: 50000,
    changePercentage: 10.75,
    iconType: 'bank',
  },
  {
    name: 'LCI Banco Inter 95% CDI',
    type: 'fixed',
    typeName: 'Renda Fixa (Isento)',
    portfolioPercentage: 15,
    value: 75000,
    changePercentage: 11.2,
    iconType: 'bank',
  },
  {
    name: 'WEGE3 - WEG S.A.',
    ticker: 'WEGE3',
    type: 'stocks',
    typeName: 'Ações',
    portfolioPercentage: 10,
    value: 45000,
    changePercentage: 18.9,
    iconType: 'stock-up',
  },
  {
    name: 'ITUB4 - Itaú Unibanco',
    ticker: 'ITUB4',
    type: 'stocks',
    typeName: 'Ações',
    portfolioPercentage: 12,
    value: 60000,
    changePercentage: 14.5,
    iconType: 'stock-up',
  },
  {
    name: 'KNIP11 - Kinea Índices de Preços',
    ticker: 'KNIP11',
    type: 'fiis',
    typeName: 'FIIs de Papel',
    portfolioPercentage: 10,
    value: 35000,
    changePercentage: 9.8,
    iconType: 'building',
  },
  {
    name: 'XPML11 - XP Malls',
    ticker: 'XPML11',
    type: 'fiis',
    typeName: 'FIIs Shopping',
    portfolioPercentage: 8,
    value: 40000,
    changePercentage: 8.4,
    iconType: 'building',
  },
];

export const ExploreAssetsModal: React.FC<ExploreAssetsModalProps> = ({
  isOpen,
  onClose,
  onSelectAndAddAsset,
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  if (!isOpen) return null;

  const filtered = MARKET_OPPORTUNITIES.filter((item) => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.typeName.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleAdd = (item: Omit<Asset, 'id'>, idx: number) => {
    const newAsset: Asset = {
      ...item,
      id: `asset-exp-${Date.now()}-${idx}`,
    };
    onSelectAndAddAsset(newAsset);
    setAddedIds((prev) => ({ ...prev, [item.name]: true }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl border border-slate-100 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <Compass className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">Explorar Novos Ativos</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter */}
        <div className="py-3 space-y-2.5 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar título, ação ou FII..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs font-semibold">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'fixed', label: 'Renda Fixa' },
              { id: 'stocks', label: 'Ações' },
              { id: 'fiis', label: 'FIIs' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterType(f.id)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                  filterType === f.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* List of Opportunities */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 pr-1">
          {filtered.map((item, idx) => {
            const isAdded = !!addedIds[item.name];

            return (
              <div
                key={item.name}
                className="py-3.5 flex items-center justify-between hover:bg-slate-50/80 px-2 rounded-xl transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900">{item.name}</h4>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                      +{item.changePercentage}% a.a.
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{item.typeName}</p>
                </div>

                <button
                  type="button"
                  disabled={isAdded}
                  onClick={() => handleAdd(item, idx)}
                  className={`flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
                    isAdded
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-900 hover:bg-slate-800 text-white active:scale-95 shadow-xs'
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Adicionado</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Alocar</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
