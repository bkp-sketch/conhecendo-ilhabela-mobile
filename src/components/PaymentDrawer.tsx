'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CreditCard,
  DollarSign,
  FileText,
  History,
  Landmark,
  RotateCcw,
  X,
  Check,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { PaymentMethod } from '@/types/erp';
import { cn, formatBRL, formatDateBR, getTodayISO } from '@/lib/utils';

const QUICK_METHODS: { label: string; value: PaymentMethod }[] = [
  { label: 'PIX', value: 'PIX' },
  { label: 'Crédito', value: 'Cartão de Crédito' },
  { label: 'Débito', value: 'Cartão de Débito' },
  { label: 'Dinheiro', value: 'Dinheiro' },
  { label: 'Link', value: 'Link de Pagamento' },
];

export function PaymentDrawer() {
  const {
    state,
    paymentDrawerEntryId,
    setPaymentDrawerEntryId,
    setMirrorEntryId,
    registerEntryPayment,
    reverseEntryMovement,
  } = useErp();

  const entry = useMemo(
    () => state.financialEntries.find((f) => f.id === paymentDrawerEntryId) || null,
    [state.financialEntries, paymentDrawerEntryId]
  );

  const [amount, setAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [bankAccount, setBankAccount] = useState(state.bankAccounts[0] || '');
  const [cashierName, setCashierName] = useState(state.currentUser.name);
  const [showMore, setShowMore] = useState(false);
  const [interest, setInterest] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [date, setDate] = useState(getTodayISO());
  const [useForeign, setUseForeign] = useState(false);
  const [foreignCode, setForeignCode] = useState<'USD' | 'EUR'>('USD');
  const [foreignAmount, setForeignAmount] = useState(0);
  const [foreignRate, setForeignRate] = useState(5.8);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!entry) return;
    setAmount(entry.balanceDue);
    const defaultMethod =
      entry.paymentMethod === 'Não informado' ? 'PIX' : entry.paymentMethod;
    setPaymentMethod(defaultMethod);
    setBankAccount(
      defaultMethod === 'Dinheiro' && state.bankAccounts[1]
        ? state.bankAccounts[1]
        : entry.bankAccount || state.bankAccounts[0]
    );
    setCashierName(entry.sellerName || state.currentUser.name);
    setInterest(0);
    setDiscount(0);
    setDate(getTodayISO());
    setUseForeign(false);
    setForeignAmount(0);
    setNotes('');
    setShowMore(false);
  }, [entry, state.bankAccounts, state.currentUser.name]);

  useEffect(() => {
    if (useForeign && foreignAmount > 0 && foreignRate > 0) {
      setAmount(Number((foreignAmount * foreignRate).toFixed(2)));
    }
  }, [useForeign, foreignAmount, foreignRate]);

  if (!entry) return null;

  const handleSelectMethod = (method: PaymentMethod) => {
    setPaymentMethod(method);
    if (method === 'Dinheiro' && state.bankAccounts[1]) {
      setBankAccount(state.bankAccounts[1]);
    } else if (state.bankAccounts[0]) {
      setBankAccount(state.bankAccounts[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;
    registerEntryPayment(entry.id, {
      amount,
      interest,
      discount,
      date,
      paymentMethod,
      bankAccount,
      cashierName,
      notes: notes.trim() || undefined,
      foreignCurrency: useForeign
        ? { code: foreignCode, amount: foreignAmount, rate: foreignRate }
        : undefined,
    });
  };

  const movements = entry.movements || [];

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm">
      <div
        className="flex-1"
        onClick={() => setPaymentDrawerEntryId(null)}
        aria-hidden="true"
      />
      <aside className="w-full max-w-lg bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl">
        {/* Cabeçalho */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#33AFDE]/15 text-[#33AFDE]">
                {entry.osCode ? `OS #${entry.osCode}` : `Parcela ${entry.installmentLabel}`}
              </span>
              <span
                className={cn(
                  'text-[11px] font-semibold px-2 py-0.5 rounded-md',
                  entry.status === 'Quitado'
                    ? 'bg-emerald-500/15 text-emerald-500'
                    : 'bg-amber-500/15 text-amber-500'
                )}
              >
                {entry.status}
              </span>
            </div>
            <h2 className="font-heading font-bold text-base mt-1 truncate">
              {entry.counterparty}
            </h2>
            <p className="text-xs text-slate-500 truncate">{entry.description}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMirrorEntryId(entry.id);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
              title="Abrir Espelho de Conta a Receber (PDF)"
            >
              <FileText className="w-3.5 h-3.5 text-[#33AFDE]" />
              Espelho
            </button>
            <button
              type="button"
              onClick={() => setPaymentDrawerEntryId(null)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Fechar gaveta"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Resumo da parcela */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 p-3">
              <span className="text-[11px] text-slate-500 block">Valor Parcela</span>
              <span className="font-mono font-bold text-sm">{formatBRL(entry.amount)}</span>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 p-3">
              <span className="text-[11px] text-slate-500 block">Já Pago</span>
              <span className="font-mono font-bold text-sm text-emerald-500">
                {formatBRL(entry.paidAmount)}
              </span>
            </div>
            <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3">
              <span className="text-[11px] text-amber-600 dark:text-amber-400 block">
                Saldo Devedor
              </span>
              <span className="font-mono font-bold text-sm text-amber-500">
                {formatBRL(entry.balanceDue)}
              </span>
            </div>
          </div>

          {/* Bloco 1: Baixa rápida em 2 toques */}
          {entry.balanceDue > 0 ? (
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Registrar Pagamento (Total ou Parcial)
                </span>
                <button
                  type="button"
                  onClick={() => setAmount(entry.balanceDue)}
                  className="text-[11px] font-semibold text-[#33AFDE] hover:underline cursor-pointer"
                >
                  Usar saldo ({formatBRL(entry.balanceDue)})
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  Valor Pago em Real Brasileiro (R$)
                </label>
                <div className="relative">
                  <DollarSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={amount || ''}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-base font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1.5">
                  Forma de Pagamento
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {QUICK_METHODS.map((m) => (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => handleSelectMethod(m.value)}
                      className={cn(
                        'py-2 px-1 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer',
                        paymentMethod === m.value
                          ? 'bg-[#33AFDE] border-[#33AFDE] text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Conta Bancária
                  </label>
                  <select
                    value={bankAccount}
                    onChange={(e) => setBankAccount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    {state.bankAccounts.map((acc) => (
                      <option key={acc} value={acc}>
                        {acc}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">
                    Caixa (Responsável)
                  </label>
                  <select
                    value={cashierName}
                    onChange={(e) => setCashierName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    {state.sellers.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bloco 2: Mais opções (Juros, Desconto, Data, Moeda estrangeira, Obs) */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMore((v) => !v)}
                  className="flex items-center justify-between w-full py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  <span>Mais opções (Juros, Desconto, Data, Moeda Estrangeira, Obs.)</span>
                  {showMore ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showMore && (
                  <div className="pt-3 space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Juros (R$)</label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={interest}
                          onChange={(e) => setInterest(Math.max(0, Number(e.target.value)))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Desconto (R$)</label>
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          value={discount}
                          onChange={(e) => setDiscount(Math.max(0, Number(e.target.value)))}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-slate-500 mb-1">Data</label>
                        <input
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-xs cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useForeign}
                          onChange={(e) => setUseForeign(e.target.checked)}
                        />
                        Utilizar moeda estrangeira para pagamento
                      </label>
                      {useForeign && (
                        <div className="grid grid-cols-3 gap-2">
                          <select
                            value={foreignCode}
                            onChange={(e) => setForeignCode(e.target.value as 'USD' | 'EUR')}
                            className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                          >
                            <option value="USD">USD ($)</option>
                            <option value="EUR">EUR (€)</option>
                          </select>
                          <input
                            type="number"
                            placeholder="Valor"
                            value={foreignAmount || ''}
                            onChange={(e) => setForeignAmount(Number(e.target.value))}
                            className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                          />
                          <input
                            type="number"
                            step="0.01"
                            placeholder="Cotação"
                            value={foreignRate}
                            onChange={(e) => setForeignRate(Number(e.target.value))}
                            className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                          />
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-500 mb-1">Observação</label>
                      <textarea
                        rows={2}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Observação opcional deste lançamento..."
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Confirmar Pagamento ({formatBRL(amount)})
              </button>
            </form>
          ) : (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-between">
              <span>Título integralmente quitado. Caso tenha sido baixado por engano, estorne abaixo.</span>
            </div>
          )}

          {/* Bloco 3: Histórico de Pagamentos & Estornos */}
          <div className="space-y-2.5">
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <History className="w-3.5 h-3.5" />
              Histórico de Movimentações ({movements.length})
            </h3>
            {movements.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-2">
                Nenhum pagamento ou estorno registrado nesta parcela ainda.
              </p>
            ) : (
              <div className="space-y-2">
                {movements.map((mov) => (
                  <div
                    key={mov.id}
                    className={cn(
                      'rounded-xl border p-3 text-xs flex items-start justify-between gap-3',
                      mov.type === 'Estorno'
                        ? 'border-amber-500/30 bg-amber-500/5'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    )}
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded font-bold text-[10px]',
                            mov.type === 'Pagamento'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-amber-500/15 text-amber-500'
                          )}
                        >
                          {mov.type}
                        </span>
                        <span className="font-mono text-slate-500">{formatDateBR(mov.date)}</span>
                        <span className="font-mono font-bold">{formatBRL(mov.amount)}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <CreditCard className="w-3 h-3 shrink-0" />
                        {mov.paymentMethod} · <Landmark className="w-3 h-3 shrink-0" />{' '}
                        <span className="truncate">{mov.bankAccount}</span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Caixa: <strong>{mov.cashierName}</strong> · Operador:{' '}
                        <strong>{mov.operatorName}</strong>
                      </p>
                      {mov.notes && (
                        <p className="text-[11px] text-slate-500 italic">Obs: {mov.notes}</p>
                      )}
                    </div>

                    {mov.type === 'Pagamento' && !mov.reversedById && (
                      <button
                        type="button"
                        onClick={() => reverseEntryMovement(entry.id, mov.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-slate-950 text-amber-500 font-semibold shrink-0 cursor-pointer"
                        title="Estornar este pagamento"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Estornar
                      </button>
                    )}
                    {mov.reversedById && (
                      <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                        Estornado
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
