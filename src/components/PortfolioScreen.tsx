import React, { useState } from 'react';
import { Compass, SlidersHorizontal, Landmark, Building2, TrendingUp, TrendingDown, Plus, PieChart, Edit3, Coins, Search, ShieldCheck } from 'lucide-react';
import { Asset } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface PortfolioScreenProps {
  assets: Asset[];
  totalEquity: number;
  annualYieldPercentage: number;
  onOpenExploreAssets: () => void;
  onOpenNewAsset: () => void;
  onSelectAsset?: (asset: Asset) => void;
  onEditEquity?: () => void;
  onEditYield?: () => void;
}

export const PortfolioScreen: React.FC<PortfolioScreenProps> = ({
  assets,
  totalEquity,
  annualYieldPercentage,
  onOpenExploreAssets,
  onOpenNewAsset,
  onSelectAsset,
  onEditEquity,
  onEditYield,
}) => {
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  // Compute category breakdown
  const totalVal = assets.reduce((acc, a) => acc + a.value, 0);
  const fixedTotal = assets.filter((a) => a.type === 'fixed').reduce((acc, a) => acc + a.value, 0);
  const stocksTotal = assets.filter((a) => a.type === 'stocks').reduce((acc, a) => acc + a.value, 0);
  const fiisTotal = assets.filter((a) => a.type === 'fiis').reduce((acc, a) => acc + a.value, 0);
  const cryptoTotal = assets.filter((a) => a.type === 'crypto').reduce((acc, a) => acc + a.value, 0);

  const fixedPct = totalVal > 0 ? Math.round((fixedTotal / totalVal) * 100) : 0;
  const stocksPct = totalVal > 0 ? Math.round((stocksTotal / totalVal) * 100) : 0;
  const fiisPct = totalVal > 0 ? Math.round((fiisTotal / totalVal) * 100) : 0;
  const cryptoPct = totalVal > 0 ? Math.max(0, 100 - fixedPct - stocksPct - fiisPct) : 0;

  const filteredAssets = assets.filter((a) => {
    const matchesFilter = filterType === 'all' || a.type === filterType;
    const matchesSearch =
      searchQuery.trim() === '' ||
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (a.ticker && a.ticker.toLowerCase().includes(searchQuery.toLowerCase())) ||
      a.typeName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Header: Investimentos & Patrimônio Total */}
      <div className="pt-2 px-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[12px] font-bold tracking-wider text-slate-500 uppercase">
            Patrimônio Total Investido
          </span>
          {onEditEquity && (
            <button
              id="edit-portfolio-equity-btn"
              onClick={onEditEquity}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors"
              title="Editar valor do patrimônio total investido"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar Patrimônio</span>
            </button>
          )}
        </div>

        <div
          onClick={onEditEquity}
          className={`flex items-baseline gap-1.5 ${
            onEditEquity ? 'cursor-pointer group' : ''
          }`}
          title="Clique para editar patrimônio"
        >
          <span className="text-xl sm:text-2xl font-bold text-slate-800">R$</span>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight group-hover:text-emerald-800 transition-colors">
            {formatCurrencyBRL(totalEquity).replace('R$', '').trim()}
          </h2>
        </div>

        {/* Rentabilidade Acumulada Box */}
        <div
          onClick={onEditYield}
          className={`mt-3.5 bg-white border border-slate-100 rounded-2xl p-4 shadow-xs flex items-center justify-between ${
            onEditYield ? 'cursor-pointer hover:border-emerald-200 transition-colors' : ''
          }`}
          title={onEditYield ? 'Clique para editar rentabilidade anual' : undefined}
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide block">
                Rentabilidade Acumulada
              </span>
              <p className="text-sm font-bold text-emerald-600 mt-0.5">
                +{annualYieldPercentage.toString().replace('.', ',')}%{' '}
                <span className="text-xs text-slate-500 font-normal">no ano</span>
              </p>
            </div>
          </div>
          {onEditYield && (
            <button
              id="edit-portfolio-yield-btn"
              onClick={onEditYield}
              className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editar</span>
            </button>
          )}
        </div>
      </div>

      {/* Card: Alocação de Investimentos */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Alocação de Investimentos</h3>
            <p className="text-xs text-slate-500 mt-0.5">Distribuição por classe de ativos</p>
          </div>
          <span className="text-xs text-slate-400 font-semibold bg-slate-100 px-2.5 py-1 rounded-full">
            {assets.length === 0 ? 'Sem alocação' : `${assets.length} ativos`}
          </span>
        </div>

        {/* Allocation Bars */}
        <div className="space-y-3.5 pt-1">
          {/* Renda Fixa */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-900" />
                <span>Renda Fixa</span>
              </div>
              <span className="font-bold text-slate-900">
                {fixedPct}% ({formatCurrencyBRL(fixedTotal)})
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-900 rounded-full transition-all duration-500"
                style={{ width: `${fixedPct}%` }}
              />
            </div>
          </div>

          {/* Ações */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#006747]" />
                <span>Ações & ETFs</span>
              </div>
              <span className="font-bold text-slate-900">
                {stocksPct}% ({formatCurrencyBRL(stocksTotal)})
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#006747] rounded-full transition-all duration-500"
                style={{ width: `${stocksPct}%` }}
              />
            </div>
          </div>

          {/* FIIs */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#52e89d]" />
                <span>Fundos Imobiliários (FIIs)</span>
              </div>
              <span className="font-bold text-slate-900">
                {fiisPct}% ({formatCurrencyBRL(fiisTotal)})
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#52e89d] rounded-full transition-all duration-500"
                style={{ width: `${fiisPct}%` }}
              />
            </div>
          </div>

          {cryptoTotal > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span>Criptoativos</span>
                </div>
                <span className="font-bold text-slate-900">
                  {cryptoPct}% ({formatCurrencyBRL(cryptoTotal)})
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${cryptoPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Buttons: Explorar + Novo Investimento */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            id="portfolio-explore-btn"
            onClick={onOpenExploreAssets}
            className="flex items-center justify-center gap-1.5 bg-[#121820] hover:bg-slate-800 active:scale-[0.98] text-white py-3 px-3 rounded-xl font-bold text-xs transition-all shadow-xs"
          >
            <Compass className="w-3.5 h-3.5 text-emerald-400" />
            <span>Explorar Oportunidades</span>
          </button>
          <button
            id="portfolio-new-asset-btn"
            onClick={onOpenNewAsset}
            className="flex items-center justify-center gap-1.5 bg-[#006747] hover:bg-emerald-800 active:scale-[0.98] text-white py-3 px-3 rounded-xl font-bold text-xs transition-all shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Investimento</span>
          </button>
        </div>
      </div>

      {/* Section: Meus Investimentos (Lista Editável) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1 relative">
          <div>
            <h3 className="text-base font-bold text-slate-900">Meus Investimentos</h3>
            <p className="text-xs text-slate-500">Clique em qualquer ativo para editar ou aportar</p>
          </div>

          <div className="relative">
            <button
              id="portfolio-filter-btn"
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shadow-2xs hover:bg-slate-50 transition-colors"
            >
              <span>Filtrar</span>
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>

            {showFilterDropdown && (
              <div className="absolute right-0 mt-1 w-44 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-20 text-xs">
                {[
                  { id: 'all', label: 'Todos os Investimentos' },
                  { id: 'fixed', label: 'Renda Fixa' },
                  { id: 'stocks', label: 'Ações & ETFs' },
                  { id: 'fiis', label: 'FIIs' },
                  { id: 'crypto', label: 'Criptoativos' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setFilterType(f.id);
                      setShowFilterDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors flex items-center justify-between ${
                      filterType === f.id ? 'font-bold text-emerald-700 bg-emerald-50/50' : 'text-slate-700'
                    }`}
                  >
                    <span>{f.label}</span>
                    {filterType === f.id && <span className="text-emerald-700">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Search input for investments */}
        {assets.length > 0 && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nome, ticker ou classe..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        )}

        {/* Investment Cards List */}
        {filteredAssets.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-100 p-7 text-center shadow-xs">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <PieChart className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">
              {searchQuery ? 'Nenhum investimento encontrado' : 'Nenhum investimento cadastrado'}
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {searchQuery
                ? 'Tente buscar com outro nome ou altere o filtro de categoria.'
                : 'Cadastre suas aplicações de Renda Fixa, Ações, Fundos Imobiliários ou Cripto para gerenciar sua carteira.'}
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <button
                onClick={onOpenExploreAssets}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 px-3.5 py-2 rounded-xl transition-colors"
              >
                <Compass className="w-4 h-4 text-emerald-400" />
                <span>Explorar Ativos</span>
              </button>
              <button
                onClick={onOpenNewAsset}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Investimento</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm divide-y divide-slate-100 overflow-hidden">
            {filteredAssets.map((asset) => {
              const isPositive = asset.changePercentage >= 0;

              return (
                <div
                  key={asset.id}
                  onClick={() => onSelectAsset && onSelectAsset(asset)}
                  className="p-4 flex items-center justify-between hover:bg-slate-50/80 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Icon */}
                    <div className="w-11 h-11 rounded-xl bg-slate-100 group-hover:bg-emerald-50 text-slate-700 group-hover:text-emerald-700 flex items-center justify-center shrink-0 transition-colors">
                      {asset.type === 'crypto' ? (
                        <Coins className="w-5 h-5" />
                      ) : asset.iconType === 'bank' || asset.type === 'fixed' ? (
                        <Landmark className="w-5 h-5" />
                      ) : asset.iconType === 'building' || asset.type === 'fiis' ? (
                        <Building2 className="w-5 h-5" />
                      ) : isPositive ? (
                        <TrendingUp className="w-5 h-5" />
                      ) : (
                        <TrendingDown className="w-5 h-5" />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 leading-tight">
                          {asset.name}
                        </h4>
                        {asset.ticker && (
                          <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                            {asset.ticker}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {asset.typeName}
                        {asset.portfolioPercentage > 0 && ` • ${asset.portfolioPercentage}% da carteira`}
                      </p>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-3">
                    <div>
                      <span className="text-sm font-bold text-slate-900 block">
                        {formatCurrencyBRL(asset.value)}
                      </span>
                      <span
                        className={`text-xs font-semibold inline-flex items-center gap-0.5 mt-0.5 ${
                          isPositive ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {isPositive ? '↑ +' : '↓ '}
                        {asset.changePercentage.toString().replace('.', ',')}%
                      </span>
                    </div>

                    {/* Edit button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectAsset) onSelectAsset(asset);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                      title="Editar investimento"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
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
