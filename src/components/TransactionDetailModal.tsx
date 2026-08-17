import React, { useState, useEffect } from 'react';
import { X, Trash2, ArrowDown, ArrowUp, Edit3, Check, Calendar, CreditCard, Tag } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrencyBRL } from '../utils/formatters';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onToggleStatus: (id: string) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateTransaction?: (updatedTx: Transaction) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onToggleStatus,
  onDeleteTransaction,
  onUpdateTransaction,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editType, setEditType] = useState<'income' | 'expense'>('income');
  const [editCategory, setEditCategory] = useState('');
  const [editPaymentMethod, setEditPaymentMethod] = useState('');
  const [editStatus, setEditStatus] = useState<'completed' | 'processing' | 'pending'>('completed');
  const [editDate, setEditDate] = useState('');

  useEffect(() => {
    if (transaction) {
      setEditTitle(transaction.title);
      setEditAmount(transaction.amount.toString());
      setEditType(transaction.type);
      setEditCategory(transaction.category);
      setEditPaymentMethod(transaction.paymentMethod);
      setEditStatus(transaction.status);
      setEditDate(transaction.date || '');
      setIsEditing(false);
    }
  }, [transaction]);

  if (!transaction) return null;

  const isIncome = transaction.type === 'income';

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(editAmount.replace(',', '.')) || 0;
    if (!editTitle.trim() || val <= 0) return;

    let iconType: Transaction['iconType'] = transaction.iconType;
    if (editType === 'income') {
      iconType = 'client';
    } else if (editCategory.toLowerCase().includes('imposto')) {
      iconType = 'tax';
    } else if (editCategory.toLowerCase().includes('software') || editCategory.toLowerCase().includes('ti')) {
      iconType = 'software';
    } else if (editCategory.toLowerCase().includes('aluguel')) {
      iconType = 'rent';
    }

    const updated: Transaction = {
      ...transaction,
      title: editTitle.trim(),
      amount: val,
      type: editType,
      category: editCategory,
      paymentMethod: editPaymentMethod,
      date: editDate.trim() || transaction.date,
      status: editStatus,
      iconType,
    };

    if (onUpdateTransaction) {
      onUpdateTransaction(updated);
    }
    setIsEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-slate-900 text-lg">
              {isEditing ? 'Editar Lançamento' : 'Detalhes do Lançamento'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {!isEditing && onUpdateTransaction && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors"
                title="Editar lançamento"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSaveEdit} className="py-4 space-y-3.5">
            {/* Tipo */}
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setEditType('income')}
                className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  editType === 'income'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <ArrowDown className="w-3.5 h-3.5 text-emerald-600" />
                <span>Entrada (Receita)</span>
              </button>

              <button
                type="button"
                onClick={() => setEditType('expense')}
                className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  editType === 'expense'
                    ? 'bg-white text-rose-600 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <ArrowUp className="w-3.5 h-3.5 text-rose-500" />
                <span>Saída (Despesa)</span>
              </button>
            </div>

            {/* Título */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Descrição</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Valor */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Valor (R$)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  R$
                </span>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full text-sm font-bold pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                * Alterações no valor ou tipo ajustam o Saldo Total instantaneamente.
              </p>
            </div>

            {/* Categoria e Data */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Categoria</label>
                <input
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Data / Período</label>
                <input
                  type="text"
                  placeholder="YYYY-MM-DD ou texto"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Forma de Pagto e Status */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Forma de Pagto</label>
                <input
                  type="text"
                  value={editPaymentMethod}
                  onChange={(e) => setEditPaymentMethod(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="completed">Concluído</option>
                  <option value="processing">Processando / Agendado</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="flex-1 py-2.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 text-xs font-bold text-white bg-[#046a38] hover:bg-[#03582e] rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs"
              >
                <Check className="w-4 h-4" />
                <span>Salvar Alterações</span>
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="py-5 space-y-4">
              <div className="text-center pb-2">
                <span
                  className={`text-3xl font-black ${
                    isIncome ? 'text-[#006747]' : 'text-slate-900'
                  }`}
                >
                  {isIncome ? '+ ' : '- '}
                  {formatCurrencyBRL(transaction.amount)}
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-1">
                  {transaction.title}
                </h4>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block ${
                      isIncome ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {isIncome ? 'Entrada / Receita' : 'Saída / Despesa'}
                  </span>
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full inline-block ${
                      transaction.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {transaction.status === 'completed' ? 'Concluído' : 'Processando'}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Categoria</span>
                  <span className="font-bold text-slate-800">{transaction.category}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Método de Pagamento</span>
                  <span className="font-bold text-slate-800">{transaction.paymentMethod}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Data Registrada</span>
                  <span className="font-bold text-slate-800">{transaction.date}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Identificador</span>
                  <span className="font-mono text-slate-600 text-[11px]">{transaction.id}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  onDeleteTransaction(transaction.id);
                  onClose();
                }}
                className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold p-2 hover:bg-rose-50 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Excluir</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => onToggleStatus(transaction.id)}
                  className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Alternar Status
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-xl shadow-xs"
                >
                  Fechar
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
