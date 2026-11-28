'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  FileText,
  Landmark,
  Link2,
  Plus,
  Percent,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { cn, formatBRL, formatDateBR, getTodayISO } from '@/lib/utils';
import { FinancialKind, PaymentMethod } from '@/types/erp';

function FinanceiroContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    state,
    addFinancialEntry,
    settleFinancialEntry,
    undoSettleFinancialEntry,
    reconcileStatementWithEntry,
    setPaymentDrawerEntryId,
    setMirrorEntryId,
  } = useErp();

  const paramTab = searchParams.get('tab');
  const paramEntry = searchParams.get('entry');

  const [tab, setTab] = useState<'titulos' | 'openfinance' | 'comissoes'>('titulos');
  const [kindFilter, setKindFilter] = useState<'Todos' | FinancialKind>('Todos');
  const [accountFilter, setAccountFilter] = useState('Todas');
  const [highlightedEntryId, setHighlightedEntryId] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);

  // Novo lançamento
  const [newKind, setNewKind] = useState<FinancialKind>('Despesa');
  const [newDesc, setNewDesc] = useState('');
  const [newCounterparty, setNewCounterparty] = useState('');
  const [newAmount, setNewAmount] = useState(0);
  const [newAccount, setNewAccount] = useState(state.bankAccounts[0]);
  const [newMethod, setNewMethod] = useState<PaymentMethod>('PIX');

  // Seleção para conciliação Open Finance
  const [selectedStmtId, setSelectedStmtId] = useState<string | null>(null);

  useEffect(() => {
    if (paramTab === 'openfinance' || paramTab === 'comissoes' || paramTab === 'titulos') {
      setTab(paramTab);
    }
    if (paramEntry) {
      setTab('titulos');
      setKindFilter('Receita');
      setHighlightedEntryId(paramEntry);
    }
  }, [paramTab, paramEntry]);

  const filteredEntries = useMemo(() => {
    return state.financialEntries.filter((e) => {
      if (kindFilter !== 'Todos' && e.kind !== kindFilter) return false;
      if (accountFilter !== 'Todas' && e.bankAccount !== accountFilter) return false;
      return true;
    });
  }, [state.financialEntries, kindFilter, accountFilter]);

  const summary = useMemo(() => {
    const subtotal = filteredEntries.reduce((acc, e) => acc + e.amount, 0);
    const openBalance = filteredEntries.reduce((acc, e) => acc + e.balanceDue, 0);
    const totalReceived = state.financialEntries
      .filter((e) => e.kind === 'Receita' && e.status === 'Quitado')
      .reduce((acc, e) => acc + e.amount, 0);
    const totalExpenses = state.financialEntries
      .filter((e) => e.kind === 'Despesa')
      .reduce((acc, e) => acc + e.amount, 0);
    return { subtotal, openBalance, totalReceived, totalExpenses };
  }, [filteredEntries, state.financialEntries]);

  const commissionReport = useMemo(() => {
    return state.sellers.map((s) => {
      const sellerOrders = state.orders.filter(
        (o) => o.sellerId === s.id && o.orderStatus !== 'Cancelada'
      );
      const totalSales = sellerOrders.reduce(
        (acc, o) => acc + (o.grossAmount - o.discountAmount),
        0
      );
      const commissionValue = (totalSales * s.commissionPercent) / 100;
      return {
        seller: s,
        orderCount: sellerOrders.length,
        totalSales,
        commissionValue,
      };
    });
  }, [state.sellers, state.orders]);

  const handleCreateEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim() || newAmount <= 0) return;
    addFinancialEntry({
      kind: newKind,
      description: newDesc.trim(),
      counterparty: newCounterparty.trim() || 'Lançamento Manual',
      installmentLabel: 'Única',
      bankAccount: newAccount,
      costCenter: newKind === 'Despesa' ? 'Operação Náutica' : 'Agência operacional',
      category: newKind === 'Despesa' ? 'Custos Operacionais' : 'Outras Receitas',
      paymentMethod: newMethod,
      dueDate: getTodayISO(),
      amount: newAmount,
      interest: 0,
      discount: 0,
      paidAmount: 0,
      balanceDue: newAmount,
      status: 'Em aberto',
      reconciled: false,
      movements: [],
    });
    setNewDesc('');
    setNewCounterparty('');
    setNewAmount(0);
    setShowNew(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl tracking-tight flex items-center gap-2">
            <Landmark className="w-6 h-6 text-ocean-500" />
            Financeiro, Fluxo de Caixa & Open Finance
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Contas a receber/pagar com estorno seguro, conciliação C6 Bank e comissões da equipe
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Lançar Receita / Despesa
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-900 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Receitas Liquidadas</p>
            <p className="font-mono font-bold text-xl text-emerald-500 mt-1">
              {formatBRL(summary.totalReceived)}
            </p>
          </div>
          <ArrowUpCircle className="w-7 h-7 text-emerald-500/70" />
        </div>
        <div className="rounded-2xl border border-amber-500/30 bg-white dark:bg-slate-900 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Saldo Devedor em Aberto</p>
            <p className="font-mono font-bold text-xl text-amber-500 mt-1">
              {formatBRL(summary.openBalance)}
            </p>
          </div>
          <Landmark className="w-7 h-7 text-amber-500/70" />
        </div>
        <div className="rounded-2xl border border-rose-500/30 bg-white dark:bg-slate-900 p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Despesas Lançadas</p>
            <p className="font-mono font-bold text-xl text-rose-500 mt-1">
              {formatBRL(summary.totalExpenses)}
            </p>
          </div>
          <ArrowDownCircle className="w-7 h-7 text-rose-500/70" />
        </div>
      </div>

      {showNew && (
        <form
          onSubmit={handleCreateEntry}
          className="rounded-2xl border border-ocean-500/30 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <select
            value={newKind}
            onChange={(e) => setNewKind(e.target.value as FinancialKind)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          >
            <option value="Despesa">Despesa (Conta a Pagar)</option>
            <option value="Receita">Receita (Conta a Receber)</option>
          </select>
          <input
            type="text"
            required
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Descrição do lançamento"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <input
            type="text"
            value={newCounterparty}
            onChange={(e) => setNewCounterparty(e.target.value)}
            placeholder="Fornecedor ou Cliente"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <input
            type="number"
            required
            min={1}
            value={newAmount || ''}
            onChange={(e) => setNewAmount(Number(e.target.value))}
            placeholder="Valor (R$)"
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
          />
          <select
            value={newAccount}
            onChange={(e) => setNewAccount(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          >
            {state.bankAccounts.map((acc) => (
              <option key={acc} value={acc}>
                {acc}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={newMethod}
              onChange={(e) => setNewMethod(e.target.value as PaymentMethod)}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              <option value="PIX">PIX</option>
              <option value="Dinheiro">Dinheiro</option>
              <option value="Cartão de Crédito">Cartão de Crédito</option>
              <option value="Transferência">Transferência</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
            >
              Salvar
            </button>
          </div>
        </form>
      )}

      {/* Abas */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'titulos', label: 'Contas a Receber & Pagar' },
          { id: 'openfinance', label: 'Conciliação Bancária (Open Finance C6 Bank)' },
          { id: 'comissoes', label: 'Contabilidade de Comissões' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer',
              tab === t.id
                ? 'bg-ocean-500 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'titulos' && (
        <div className="space-y-4">
          {highlightedEntryId && (
            <div className="rounded-xl border border-[#33AFDE]/40 bg-[#33AFDE]/10 px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
              <span>
                <strong>Contas a Receber:</strong> exibindo título selecionado diretamente da Home.
              </span>
              <button
                type="button"
                onClick={() => {
                  setHighlightedEntryId(null);
                  setKindFilter('Todos');
                  router.replace('/financeiro');
                }}
                className="font-semibold text-[#33AFDE] hover:underline cursor-pointer"
              >
                Limpar destaque
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            {(['Todos', 'Receita', 'Despesa'] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKindFilter(k)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer',
                  kindFilter === k
                    ? 'bg-ocean-500/15 text-ocean-500 border border-ocean-500/30'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                )}
              >
                {k === 'Receita' ? 'Contas a Receber' : k === 'Despesa' ? 'Contas a Pagar' : k}
              </button>
            ))}
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="Todas">Todas as Contas Bancárias</option>
              {state.bankAccounts.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800">
                  <tr>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Conta / Histórico</th>
                    <th className="px-4 py-3">Banco</th>
                    <th className="px-4 py-3">Vencimento</th>
                    <th className="px-4 py-3 text-right">Valor</th>
                    <th className="px-4 py-3 text-right">Saldo Devedor</th>
                    <th className="px-4 py-3 text-right">Status / Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEntries.map((item) => {
                    const isFocused = highlightedEntryId === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={cn(
                          'transition-colors',
                          isFocused && 'bg-[#33AFDE]/12 ring-1 ring-inset ring-[#33AFDE]'
                        )}
                      >
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              'px-2 py-0.5 rounded-md font-semibold text-[11px]',
                              item.kind === 'Receita'
                                ? 'bg-emerald-500/15 text-emerald-500'
                                : 'bg-rose-500/15 text-rose-500'
                            )}
                          >
                            {item.kind}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">{item.description}</p>
                          <p className="text-[11px] text-slate-500">
                            {item.costCenter} · {item.category}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-[11px] font-mono">{item.bankAccount}</td>
                        <td className="px-4 py-3 font-mono">{formatDateBR(item.dueDate)}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatBRL(item.amount)}</td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-amber-500">
                          {formatBRL(item.balanceDue)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setMirrorEntryId(item.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
                              title="Ver Espelho Oficial / Salvar PDF"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#33AFDE]" />
                              Espelho
                            </button>
                            <button
                              type="button"
                              onClick={() => setPaymentDrawerEntryId(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#33AFDE] hover:bg-[#2399c7] text-white text-xs font-semibold cursor-pointer"
                              title="Abrir gaveta de pagamento parcial, juros/desconto e estornos"
                            >
                              <Wallet className="w-3.5 h-3.5" />
                              Lançar / Histórico
                            </button>
                            {item.status === 'Quitado' ? (
                              <button
                                type="button"
                                onClick={() => undoSettleFinancialEntry(item.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-slate-950 text-amber-500 font-semibold transition-colors cursor-pointer"
                                title="Desfazer baixa se liquidado por engano"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Desfazer baixa
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  settleFinancialEntry(item.id, 'PIX', state.bankAccounts[0])
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Baixar
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-wrap justify-between gap-4 text-xs font-mono">
              <span>{filteredEntries.length} registros</span>
              <div className="flex gap-6">
                <span>SubTotal: {formatBRL(summary.subtotal)}</span>
                <span>Juros: R$ 0,00</span>
                <span>Desconto: R$ 0,00</span>
                <span className="font-bold text-amber-500">
                  Saldo Devedor: {formatBRL(summary.openBalance)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'openfinance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">
              1. Extrato Open Finance (C6 BANK · Ag 0001 / CC 41942027-4)
            </h3>
            <p className="text-xs text-slate-500">
              Selecione uma movimentação bancária não conciliada para parear com uma OS em aberto.
            </p>
            <div className="space-y-2">
              {state.bankStatements.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={s.reconciled}
                  onClick={() => setSelectedStmtId(s.id)}
                  className={cn(
                    'w-full text-left p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3',
                    s.reconciled
                      ? 'border-emerald-500/20 bg-emerald-500/5 opacity-70 cursor-default'
                      : selectedStmtId === s.id
                        ? 'border-ocean-500 bg-ocean-500/10 cursor-pointer'
                        : 'border-slate-200 dark:border-slate-800 hover:border-ocean-500/50 cursor-pointer'
                  )}
                >
                  <div>
                    <p className="font-semibold text-xs">{s.description}</p>
                    <p className="text-[11px] text-slate-500 font-mono">
                      {formatDateBR(s.date)} às {s.time} · {s.type}
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <p
                      className={cn(
                        'font-bold text-sm',
                        s.type === 'Crédito' ? 'text-emerald-500' : 'text-rose-500'
                      )}
                    >
                      {s.type === 'Crédito' ? '+' : '-'}
                      {formatBRL(s.amount)}
                    </p>
                    <span className="text-[10px]">
                      {s.reconciled ? 'Conciliado' : 'Aguardando baixa'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">
              2. Lançamentos em Aberto no Tindo para Pareamento
            </h3>
            <div className="space-y-2">
              {state.financialEntries
                .filter((f) => f.status !== 'Quitado')
                .map((f) => (
                  <div
                    key={f.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold">{f.description}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        Venc: {formatDateBR(f.dueDate)} · {formatBRL(f.balanceDue)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!selectedStmtId}
                      onClick={() => {
                        if (selectedStmtId) {
                          reconcileStatementWithEntry(selectedStmtId, f.id);
                          setSelectedStmtId(null);
                        }
                      }}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold',
                        selectedStmtId
                          ? 'bg-ocean-500 hover:bg-ocean-600 text-white cursor-pointer'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                      )}
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      Conciliar
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'comissoes' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Percent className="w-4 h-4 text-ocean-500" />
            <h3 className="font-heading font-bold text-base">
              Apuração de Comissões por Vendedor
            </h3>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3">Vendedor</th>
                <th className="px-4 py-3">Qtde. Ordens</th>
                <th className="px-4 py-3 text-right">Valor Serviços</th>
                <th className="px-4 py-3 text-right">% Comissão</th>
                <th className="px-4 py-3 text-right">Comissão a Contabilizar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {commissionReport.map((row) => (
                <tr key={row.seller.id}>
                  <td className="px-4 py-3 font-semibold">{row.seller.name}</td>
                  <td className="px-4 py-3 font-mono">{row.orderCount}</td>
                  <td className="px-4 py-3 text-right font-mono">
                    {formatBRL(row.totalSales)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    {row.seller.commissionPercent}%
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-emerald-500">
                    {formatBRL(row.commissionValue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function FinanceiroPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-500">
          Carregando módulo financeiro...
        </div>
      }
    >
      <FinanceiroContent />
    </Suspense>
  );
}
