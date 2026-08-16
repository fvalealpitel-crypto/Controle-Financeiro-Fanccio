import React, { useState, useMemo } from 'react';
import { RotateCcw, Save, Trash2, CheckCircle2, Calculator, Sparkles, HelpCircle } from 'lucide-react';
import { PricingProduct } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface PricingCalculatorScreenProps {
  savedProducts: PricingProduct[];
  onSaveProduct: (product: PricingProduct) => void;
  onDeleteProduct: (id: string) => void;
}

export const PricingCalculatorScreen: React.FC<PricingCalculatorScreenProps> = ({
  savedProducts,
  onSaveProduct,
  onDeleteProduct,
}) => {
  const [productName, setProductName] = useState('');
  const [unitCost, setUnitCost] = useState<string>('');
  const [taxPercent, setTaxPercent] = useState<string>('');
  const [fixedCostPercent, setFixedCostPercent] = useState<string>('');
  const [marginPercent, setMarginPercent] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Parse numerical inputs
  const costNum = parseFloat(unitCost.replace(',', '.')) || 0;
  const taxNum = parseFloat(taxPercent.replace(',', '.')) || 0;
  const fixedNum = parseFloat(fixedCostPercent.replace(',', '.')) || 0;
  const marginNum = parseFloat(marginPercent.replace(',', '.')) || 0;

  // Pricing calculations
  const calculation = useMemo(() => {
    const totalDeductionPercent = taxNum + fixedNum + marginNum;

    if (costNum <= 0) {
      return {
        suggestedPrice: 0,
        markup: 0,
        breakEvenUnits: 0,
        costShare: 0,
        taxShare: 0,
        profitShare: 0,
        isValid: true,
      };
    }

    if (totalDeductionPercent >= 100) {
      return {
        suggestedPrice: 0,
        markup: 0,
        breakEvenUnits: 0,
        costShare: 0,
        taxShare: 0,
        profitShare: 0,
        isValid: false,
        error: 'A soma das taxas, custos fixos e margem não pode ser ≥ 100%',
      };
    }

    const divisor = (100 - totalDeductionPercent) / 100;
    const suggestedPrice = costNum / divisor;
    const markup = suggestedPrice / costNum;

    // Estimated break-even units based on contribution margin
    const contributionMarginPerUnit = suggestedPrice * (marginNum / 100);
    const breakEvenUnits = contributionMarginPerUnit > 0
      ? Math.ceil((costNum * 5) / contributionMarginPerUnit)
      : 0;

    const costShare = (costNum / suggestedPrice) * 100;
    const taxShare = taxNum + fixedNum;
    const profitShare = marginNum;

    return {
      suggestedPrice,
      markup,
      breakEvenUnits,
      costShare,
      taxShare,
      profitShare,
      isValid: true,
    };
  }, [costNum, taxNum, fixedNum, marginNum]);

  const handleClear = () => {
    setProductName('');
    setUnitCost('');
    setTaxPercent('');
    setFixedCostPercent('');
    setMarginPercent('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim() || costNum <= 0 || !calculation.isValid) return;

    const newProd: PricingProduct = {
      id: `prod-${Date.now()}`,
      name: productName.trim(),
      unitCost: costNum,
      taxPercent: taxNum,
      fixedCostPercent: fixedNum,
      marginPercent: marginNum,
      suggestedPrice: calculation.suggestedPrice,
      markup: calculation.markup,
      breakEvenUnits: calculation.breakEvenUnits,
      date: new Date().toISOString().slice(0, 10),
    };

    onSaveProduct(newProd);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const loadProduct = (p: PricingProduct) => {
    setProductName(p.name);
    setUnitCost(p.unitCost.toString());
    setTaxPercent(p.taxPercent.toString());
    setFixedCostPercent(p.fixedCostPercent.toString());
    setMarginPercent(p.marginPercent.toString());
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in duration-200">
      {/* Header */}
      <div className="pt-2 px-1">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Precificação de Produtos
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Calcule preços de venda com base em custos e margens.
        </p>
      </div>

      {/* Form Card: PARÂMETROS DO PRODUTO */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Parâmetros do Produto
        </span>

        <form onSubmit={handleSave} className="space-y-3.5">
          {/* Produto */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Produto
            </label>
            <input
              id="pricing-product-name"
              type="text"
              placeholder="Ex: Software License A"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs placeholder:text-slate-400"
            />
          </div>

          {/* Unidade (R$) */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Unidade (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                R$
              </span>
              <input
                id="pricing-unit-cost"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className="w-full text-sm pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs"
              />
            </div>
          </div>

          {/* Taxa (%) */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Taxa (%)
            </label>
            <div className="relative">
              <input
                id="pricing-tax-percent"
                type="number"
                step="0.1"
                placeholder="0.0"
                value={taxPercent}
                onChange={(e) => setTaxPercent(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs pr-10"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                %
              </span>
            </div>
          </div>

          {/* Custo fixo (%) */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Custo fixo (%)
            </label>
            <div className="relative">
              <input
                id="pricing-fixed-cost"
                type="number"
                step="0.1"
                placeholder="0.0"
                value={fixedCostPercent}
                onChange={(e) => setFixedCostPercent(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs pr-10"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                %
              </span>
            </div>
          </div>

          {/* Margem (%) */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Margem (%)
            </label>
            <div className="relative">
              <input
                id="pricing-margin-percent"
                type="number"
                step="0.1"
                placeholder="0.0"
                value={marginPercent}
                onChange={(e) => setMarginPercent(e.target.value)}
                className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-2xs pr-10"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                %
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              id="pricing-clear-btn"
              type="button"
              onClick={handleClear}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs py-3 rounded-xl transition-colors shadow-2xs"
            >
              Limpar Calculadora
            </button>

            <button
              id="pricing-save-btn"
              type="submit"
              disabled={costNum <= 0 || !productName.trim() || !calculation.isValid}
              className="w-full bg-[#006747] hover:bg-[#005238] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none text-white font-semibold text-sm py-3 rounded-xl transition-all shadow-xs flex items-center justify-center gap-2"
            >
              {saveSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  <span>Salvo com Sucesso!</span>
                </>
              ) : (
                <span>Salvar Produto</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Card: RESULTADO DA PRECIFICAÇÃO */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Resultado da Precificação
        </span>

        {/* Preço Sugerido Box */}
        <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-4 text-center">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Preço Sugerido
          </span>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {formatCurrencyBRL(calculation.suggestedPrice)}
          </p>
        </div>

        {/* Grid 2 Columns: Markup & Ponto de Equilíbrio */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 text-center">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Markup
            </span>
            <p className="text-base font-black text-slate-900 mt-1">
              {calculation.markup.toFixed(1)}x
            </p>
          </div>

          <div className="bg-slate-50/80 border border-slate-100 rounded-xl p-3 text-center">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Ponto de Equilíbrio
            </span>
            <p className="text-base font-black text-slate-900 mt-1">
              {calculation.breakEvenUnits} un.
            </p>
          </div>
        </div>
      </div>

      {/* Card: COMPOSIÇÃO DO PREÇO */}
      <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
          Composição do Preço
        </span>

        <div className="space-y-3.5 pt-1">
          {/* Custos */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Custos</span>
              <span className="font-bold text-slate-900">
                {Math.round(calculation.costShare)}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-800 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, calculation.costShare)}%` }}
              />
            </div>
          </div>

          {/* Impostos & Taxas */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Impostos & Taxas</span>
              <span className="font-bold text-slate-900">
                {Math.round(calculation.taxShare)}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-slate-400 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, calculation.taxShare)}%` }}
              />
            </div>
          </div>

          {/* Lucro Líquido */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700">
              <span>Lucro Líquido</span>
              <span className="font-bold text-slate-900">
                {Math.round(calculation.profitShare)}%
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#52e89d] rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, calculation.profitShare)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Saved Products History */}
      {savedProducts.length > 0 && (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-3">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Produtos Salvos ({savedProducts.length})
          </span>

          <div className="divide-y divide-slate-100">
            {savedProducts.map((p) => (
              <div
                key={p.id}
                className="py-3 flex items-center justify-between hover:bg-slate-50/80 px-2 rounded-xl transition-colors"
              >
                <div
                  onClick={() => loadProduct(p)}
                  className="cursor-pointer flex-1"
                >
                  <h4 className="text-sm font-bold text-slate-900">{p.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Custo: {formatCurrencyBRL(p.unitCost)} • Margem: {p.marginPercent}%
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-emerald-700">
                    {formatCurrencyBRL(p.suggestedPrice)}
                  </span>
                  <button
                    onClick={() => onDeleteProduct(p.id)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                    title="Excluir"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
