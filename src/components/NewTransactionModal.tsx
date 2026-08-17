import React, { useState } from 'react';
import { X, ArrowDown, ArrowUp, Check } from 'lucide-react';
import { Transaction } from '../types';

interface NewTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (tx: Transaction) => void;
}

export const NewTransactionModal: React.FC<NewTransactionModalProps> = ({
  isOpen,
  onClose,
  onAddTransaction,
}) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Receitas Operacionais');
  const [paymentMethod, setPaymentMethod] = useState('Transferência Bancária');
  const [status, setStatus] = useState<'completed' | 'processing'>('completed');
  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10));

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount.replace(',', '.')) || 0;
    if (!title.trim() || parsedAmount <= 0) return;

    let iconType: Transaction['iconType'] = 'other';
    if (type === 'income') {
      iconType = 'client';
    } else if (category.toLowerCase().includes('imposto')) {
      iconType = 'tax';
    } else if (category.toLowerCase().includes('software') || category.toLowerCase().includes('ti')) {
      iconType = 'software';
    } else if (category.toLowerCase().includes('aluguel') || category.toLowerCase().includes('escritório')) {
      iconType = 'rent';
    }

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      title: title.trim(),
      category,
      type,
      amount: parsedAmount,
      paymentMethod,
      date: txDate || new Date().toISOString().slice(0, 10),
      status,
      iconType,
    };

    onAddTransaction(newTx);
    onClose();
    // Reset form
    setTitle('');
    setAmount('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <h3 className="font-bold text-slate-900 text-lg">Novo Lançamento</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Income vs Expense selector */}
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategory('Receitas Operacionais');
              }}
              className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                type === 'income'
                  ? 'bg-white text-emerald-700 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <ArrowDown className="w-4 h-4 text-emerald-600" />
              <span>Receita (Entrada)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setType('expense');
                setCategory('TI & Ferramentas');
              }}
              className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                type === 'expense'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <ArrowUp className="w-4 h-4 text-rose-500" />
              <span>Despesa (Saída)</span>
            </button>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Descrição do Lançamento
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Fatura Cliente Beta, Aluguel, AWS..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Valor */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Valor (R$)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                R$
              </span>
              <input
                type="number"
                step="0.01"
                required
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-sm pl-11 pr-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
              />
            </div>
          </div>

          {/* Categoria e Data */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Categoria
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                {type === 'income' ? (
                  <>
                    <option value="Receitas Operacionais">Receitas Operacionais</option>
                    <option value="Salário & Pró-Labore">Salário & Pró-Labore</option>
                    <option value="Dividendos & Rendimentos">Dividendos & Rendimentos</option>
                    <option value="Vendas & Clientes">Vendas & Clientes</option>
                    <option value="Serviços Prestados">Serviços Prestados</option>
                    <option value="Outras Receitas">Outras Receitas</option>
                  </>
                ) : (
                  <>
                    <option value="TI & Ferramentas">TI & Ferramentas</option>
                    <option value="Moradia & Aluguel">Moradia & Aluguel</option>
                    <option value="Impostos & Tributos">Impostos & Tributos</option>
                    <option value="Alimentação & Mercado">Alimentação & Mercado</option>
                    <option value="Transporte & Veículo">Transporte & Veículo</option>
                    <option value="Lazer & Viagens">Lazer & Viagens</option>
                    <option value="Saúde & Bem-estar">Saúde & Bem-estar</option>
                    <option value="Outras Despesas">Outras Despesas</option>
                  </>
                )}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Data do Lançamento
              </label>
              <input
                type="date"
                required
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white font-medium"
              />
            </div>
          </div>

          {/* Método de Pagamento */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Método de Pagamento
            </label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="Transferência Bancária">Transferência Bancária</option>
              <option value="PIX Institucional">PIX Institucional</option>
              <option value="Débito Automático">Débito Automático</option>
              <option value="Cartão de Crédito final 4092">Cartão de Crédito final 4092</option>
              <option value="TED / DOC">TED / DOC</option>
              <option value="CDB Liquidez Diária">CDB Liquidez Diária</option>
            </select>
          </div>

          {/* Status */}
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              Status do Lançamento
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStatus('completed')}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl border ${
                  status === 'completed'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Concluído
              </button>
              <button
                type="button"
                onClick={() => setStatus('processing')}
                className={`flex-1 py-2 text-xs font-semibold rounded-xl border ${
                  status === 'processing'
                    ? 'border-amber-500 bg-amber-50 text-amber-800'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Processando / Agendado
              </button>
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-all shadow-xs"
            >
              Confirmar Lançamento
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
