'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Anchor,
  ArrowUpRight,
  Banknote,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Landmark,
  RotateCcw,
  Ship,
  TrendingUp,
  Users,
  AlertCircle,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { addDaysISO, cn, formatBRL, formatDateBR, getTodayISO } from '@/lib/utils';

export default function DashboardPage() {
  const {
    state,
    settleFinancialEntry,
    undoSettleFinancialEntry,
    setPaymentDrawerEntryId,
    setMirrorEntryId,
    setVoucherOrder,
  } = useErp();
  const [activeTab, setActiveTab] = useState<'operacional' | 'executivo'>('operacional');

  const today = getTodayISO();
  const tomorrow = addDaysISO(today, 1);

  const metrics = useMemo(() => {
    const activeOrders = state.orders.filter((o) => o.orderStatus !== 'Cancelada');
    const sumPax = (list: typeof activeOrders) =>
      list.reduce(
        (acc, o) => acc + o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen + o.pax.free,
        0
      );

    const todayOrders = activeOrders.filter((o) => o.serviceDate === today);
    const tomorrowOrders = activeOrders.filter((o) => o.serviceDate === tomorrow);

    const todayTours = todayOrders.filter((o) => o.serviceKind === 'Passeio');
    const todayTransfers = todayOrders.filter((o) => o.serviceKind === 'Traslado');
    const tomorrowTours = tomorrowOrders.filter((o) => o.serviceKind === 'Passeio');
    const tomorrowTransfers = tomorrowOrders.filter((o) => o.serviceKind === 'Traslado');

    const totalRevenue = activeOrders.reduce(
      (acc, o) => acc + (o.grossAmount - o.discountAmount),
      0
    );
    const totalPendingPier = todayOrders.reduce((acc, o) => acc + o.balanceDue, 0);

    const upcomingReceivables = state.financialEntries.filter(
      (f) => f.kind === 'Receita' && f.status !== 'Quitado'
    );
    const settledReceivables = state.financialEntries.filter(
      (f) => f.kind === 'Receita' && f.status === 'Quitado'
    );
    const receivablesSubtotal = upcomingReceivables.reduce((acc, f) => acc + f.amount, 0);
    const receivablesBalance = upcomingReceivables.reduce((acc, f) => acc + f.balanceDue, 0);

    // Top roteiros por faturamento
    const byTour: Record<string, { name: string; revenue: number; pax: number; count: number }> = {};
    activeOrders.forEach((o) => {
      if (!byTour[o.tourName]) {
        byTour[o.tourName] = { name: o.tourName, revenue: 0, pax: 0, count: 0 };
      }
      byTour[o.tourName].revenue += o.grossAmount - o.discountAmount;
      byTour[o.tourName].pax +=
        o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen + o.pax.free;
      byTour[o.tourName].count += 1;
    });
    const topTours = Object.values(byTour).sort((a, b) => b.revenue - a.revenue);

    // Perfil de passageiros
    const paxProfile = activeOrders.reduce(
      (acc, o) => ({
        adt: acc.adt + o.pax.adt,
        chd: acc.chd + o.pax.chd,
        inf: acc.inf + o.pax.inf,
        sen: acc.sen + o.pax.sen,
      }),
      { adt: 0, chd: 0, inf: 0, sen: 0 }
    );

    // Ranking vendedores
    const bySeller: Record<string, { name: string; revenue: number; orders: number }> = {};
    activeOrders.forEach((o) => {
      if (!bySeller[o.sellerName]) {
        bySeller[o.sellerName] = { name: o.sellerName, revenue: 0, orders: 0 };
      }
      bySeller[o.sellerName].revenue += o.grossAmount - o.discountAmount;
      bySeller[o.sellerName].orders += 1;
    });
    const topSellers = Object.values(bySeller).sort((a, b) => b.revenue - a.revenue);

    return {
      todayOrders,
      tomorrowOrders,
      todayToursCount: todayTours.length,
      todayToursPax: sumPax(todayTours),
      todayTransfersCount: todayTransfers.length,
      todayTransfersPax: sumPax(todayTransfers),
      tomorrowToursCount: tomorrowTours.length,
      tomorrowToursPax: sumPax(tomorrowTours),
      tomorrowTransfersCount: tomorrowTransfers.length,
      tomorrowTransfersPax: sumPax(tomorrowTransfers),
      totalRevenue,
      totalPendingPier,
      upcomingReceivables,
      settledReceivables,
      receivablesSubtotal,
      receivablesBalance,
      topTours,
      paxProfile,
      topSellers,
      unreconciledCount: state.bankStatements.filter((s) => !s.reconciled).length,
    };
  }, [state.orders, state.financialEntries, state.bankStatements, today, tomorrow]);

  return (
    <div className="space-y-6">
      {/* Header da página */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl tracking-tight">
            Painel Operacional · Conhecendo Ilhabela
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Fluxo de passageiros, cobranças no píer e indicadores executivos em tempo real
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setActiveTab('operacional')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              activeTab === 'operacional'
                ? 'bg-white dark:bg-slate-900 text-ocean-600 dark:text-ocean-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            )}
          >
            Operacional do Dia
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('executivo')}
            className={cn(
              'px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
              activeTab === 'executivo'
                ? 'bg-white dark:bg-slate-900 text-ocean-600 dark:text-ocean-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            )}
          >
            Painel Executivo (Top 10)
          </button>
        </div>
      </div>

      {/* Cards Hoje e Amanhã fiéis ao fluxo do Tindo Home */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ocean-500">
              Hoje · {formatDateBR(today)}
            </span>
            <CalendarDays className="w-4 h-4 text-ocean-500" />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Passeios / PAX</p>
              <p className="font-mono font-bold text-xl mt-0.5">
                {metrics.todayToursCount} / {metrics.todayToursPax}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Traslados / PAX</p>
              <p className="font-mono font-bold text-xl mt-0.5">
                {metrics.todayTransfersCount} / {metrics.todayTransfersPax}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Amanhã · {formatDateBR(tomorrow)}
            </span>
            <Ship className="w-4 h-4 text-slate-400" />
          </div>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Passeios / PAX</p>
              <p className="font-mono font-bold text-xl mt-0.5">
                {metrics.tomorrowToursCount} / {metrics.tomorrowToursPax}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Traslados / PAX</p>
              <p className="font-mono font-bold text-xl mt-0.5">
                {metrics.tomorrowTransfersCount} / {metrics.tomorrowTransfersPax}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 dark:bg-amber-500/10 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              A Cobrar no Embarque (Hoje)
            </span>
            <AlertCircle className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <p className="font-mono font-bold text-2xl text-amber-600 dark:text-amber-400">
              {formatBRL(metrics.totalPendingPier)}
            </p>
            <Link
              href="/operacao"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-300 hover:underline"
            >
              Abrir check-in do píer <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 dark:bg-emerald-500/10 p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Open Finance C6 Bank
            </span>
            <Landmark className="w-4 h-4 text-emerald-500" />
          </div>
          <div>
            <p className="font-mono font-bold text-2xl text-emerald-600 dark:text-emerald-400">
              {metrics.unreconciledCount} PIX pendentes
            </p>
            <Link
              href="/financeiro"
              className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-300 hover:underline"
            >
              Conciliar extrato agora <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {activeTab === 'operacional' ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Tabela Contas a Receber Próximos Dias (espelhando Home do Tindo) */}
          <div className="xl:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CircleDollarSign className="w-4 h-4 text-ocean-500" />
                <h2 className="font-heading font-bold text-base">
                  Contas a receber para os próximos dias
                </h2>
              </div>
              <Link
                href="/financeiro"
                className="text-xs font-semibold text-ocean-500 hover:underline"
              >
                Ir para contas a receber
              </Link>
            </div>

            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold">
                  <tr>
                    <th className="px-4 py-3">Cliente / Nº OS</th>
                    <th className="px-4 py-3">Parcela</th>
                    <th className="px-4 py-3 text-right">Saldo Devedor</th>
                    <th className="px-4 py-3">Vencimento</th>
                    <th className="px-4 py-3">Forma</th>
                    <th className="px-4 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {metrics.upcomingReceivables.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.counterparty}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          OS {item.osCode || '-'} · Vend: {item.sellerName || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono">{item.installmentLabel}</td>
                      <td className="px-4 py-3 text-right font-mono font-bold text-amber-500">
                        {formatBRL(item.balanceDue)}
                      </td>
                      <td className="px-4 py-3 font-mono">{formatDateBR(item.dueDate)}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px]">
                          {item.paymentMethod}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/financeiro?tab=titulos&entry=${item.id}`}
                            title="Ir para contas a receber"
                            aria-label="Ir para contas a receber"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#33AFDE] hover:bg-[#2399c7] text-white shadow-sm transition-colors"
                          >
                            <Banknote className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setPaymentDrawerEntryId(item.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                            title="Lançar pagamento parcial, juros/desconto ou ver histórico"
                          >
                            Lançar
                          </button>
                          <button
                            type="button"
                            onClick={() => setMirrorEntryId(item.id)}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                            title="Espelho de Conta a Receber (PDF)"
                          >
                            Espelho
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              settleFinancialEntry(
                                item.id,
                                item.paymentMethod === 'Não informado' ? 'PIX' : item.paymentMethod,
                                state.bankAccounts[0]
                              )
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500 hover:text-white text-emerald-600 dark:text-emerald-400 font-semibold transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Baixar
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {metrics.upcomingReceivables.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                        Todos os recebíveis dos próximos dias foram liquidados.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {metrics.settledReceivables.length > 0 && (
              <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-emerald-500/5 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Últimas baixas realizadas (estorno rápido)
                </p>
                <div className="flex flex-wrap gap-2">
                  {metrics.settledReceivables.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-emerald-500/25 bg-white dark:bg-slate-900 text-xs"
                    >
                      <span className="font-semibold truncate max-w-[160px]">
                        {item.counterparty}
                      </span>
                      <span className="font-mono text-emerald-500 font-bold">
                        {formatBRL(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => undoSettleFinancialEntry(item.id)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 hover:text-slate-950 text-amber-500 font-semibold transition-colors cursor-pointer"
                        title="Desfazer baixa deste título"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Desfazer
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <span>{metrics.upcomingReceivables.length} títulos em aberto</span>
              <div className="flex gap-4">
                <span>SubTotal: {formatBRL(metrics.receivablesSubtotal)}</span>
                <span className="font-bold text-amber-500">
                  Saldo devedor: {formatBRL(metrics.receivablesBalance)}
                </span>
              </div>
            </div>
          </div>

          {/* Saídas de Hoje */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-base flex items-center gap-2">
                <Anchor className="w-4 h-4 text-ocean-500" />
                Escala Náutica de Hoje
              </h2>
              <Link href="/operacao" className="text-xs text-ocean-500 hover:underline">
                Gerenciar
              </Link>
            </div>

            <div className="space-y-3">
              {state.schedules
                .filter((s) => s.date === today)
                .map((sch) => {
                  const allocatedOrders = state.orders.filter(
                    (o) => o.scheduleId === sch.id && o.orderStatus !== 'Cancelada'
                  );
                  const paxCount = allocatedOrders.reduce(
                    (acc, o) =>
                      acc + o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen + o.pax.free,
                    0
                  );
                  const pct = Math.min(100, Math.round((paxCount / sch.capacity) * 100));
                  return (
                    <div
                      key={sch.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2 bg-slate-50/70 dark:bg-slate-800/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm truncate">{sch.tourName}</span>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-ocean-500/15 text-ocean-500">
                          {sch.departureTime}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {sch.vesselName} · {sch.captainName}
                      </p>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span>Ocupação</span>
                          <span>
                            {paxCount}/{sch.capacity} PAX ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                          <div
                            className="h-full bg-ocean-500 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold mb-2">Reservas aguardando embarque hoje</p>
              <div className="space-y-2">
                {metrics.todayOrders.slice(0, 4).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setVoucherOrder(o)}
                    className="w-full text-left flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-ocean-500/10 text-xs transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{o.customerName}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {o.tourName} · {o.boardingLocation}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'font-mono font-bold shrink-0 ml-2',
                        o.balanceDue > 0 ? 'text-amber-500' : 'text-emerald-500'
                      )}
                    >
                      {o.balanceDue > 0 ? formatBRL(o.balanceDue) : 'Quitado'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Aba Painel Executivo (espelhando e modernizando /dashboard/painel.xhtml) */
        <div className="space-y-6">
          {/* 4 Cards didáticos de leitura rápida */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Situação dos Serviços</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-emerald-500">
                  {state.orders.filter((o) => o.boardingStatus === 'Embarcado').length}
                </span>
                <span className="text-xs text-slate-400">Embarcados</span>
                <span className="text-xs text-slate-300 dark:text-slate-600">/</span>
                <span className="text-sm font-bold font-mono text-ocean-500">
                  {state.orders.filter((o) => o.boardingStatus === 'Aguardando').length}
                </span>
                <span className="text-xs text-slate-400">Aguardando</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Taxa de no-show: {state.orders.filter((o) => o.boardingStatus === 'Não compareceu').length} PAX</p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Faturamento Total Ativo</span>
              <p className="text-2xl font-bold font-mono text-ocean-500 mt-2">{formatBRL(metrics.totalRevenue)}</p>
              <p className="text-[11px] text-slate-500 mt-1">Soma das OS confirmadas no período</p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total de Passageiros (PAX)</span>
              <p className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 mt-2">
                {metrics.paxProfile.adt + metrics.paxProfile.chd + metrics.paxProfile.inf + metrics.paxProfile.sen} PAX
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Ticket Médio: {formatBRL(metrics.totalRevenue / Math.max(1, (metrics.paxProfile.adt + metrics.paxProfile.chd + metrics.paxProfile.inf + metrics.paxProfile.sen)))} / PAX
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Saldo a Receber no Píer</span>
              <p className="text-2xl font-bold font-mono text-amber-500 mt-2">{formatBRL(metrics.receivablesBalance)}</p>
              <p className="text-[11px] text-slate-500 mt-1">2ª parcela das reservas com sinal de 50%</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading font-bold text-base flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-ocean-500" />
                    Top Roteiros Mais Vendidos & Faturamento
                  </h2>
                  <p className="text-xs text-slate-500">Ranking oficial dos passeios náuticos mais rentáveis da frota</p>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {metrics.topTours.length} roteiros ativos
                </span>
              </div>
              <div className="space-y-3 pt-2">
                {metrics.topTours.map((t, idx) => {
                  const maxRev = metrics.topTours[0]?.revenue || 1;
                  const width = Math.max(8, Math.round((t.revenue / maxRev) * 100));
                  return (
                    <div key={t.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium">
                          {idx + 1}. {t.name}
                        </span>
                        <span className="font-mono">
                          {t.pax} PAX · <strong>{formatBRL(t.revenue)}</strong>
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-ocean-500 to-cyan-400"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h2 className="font-heading font-bold text-base flex items-center gap-2">
                  <Users className="w-4 h-4 text-ocean-500" />
                  Perfil do Cliente (Distribuição PAX)
                </h2>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                    <span className="text-slate-500">Adultos (ADT)</span>
                    <p className="font-mono font-bold text-xl">{metrics.paxProfile.adt}</p>
                    <span className="text-[10px] text-slate-400">Tarifa 100%</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                    <span className="text-slate-500">Crianças (CHD)</span>
                    <p className="font-mono font-bold text-xl">{metrics.paxProfile.chd}</p>
                    <span className="text-[10px] text-slate-400">5 a 11 anos</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                    <span className="text-slate-500">Colo (INF)</span>
                    <p className="font-mono font-bold text-xl">{metrics.paxProfile.inf}</p>
                    <span className="text-[10px] text-slate-400">0 a 4 anos (Gratuito)</span>
                  </div>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                    <span className="text-slate-500">Melhor Idade (SEN)</span>
                    <p className="font-mono font-bold text-xl">{metrics.paxProfile.sen}</p>
                    <span className="text-[10px] text-slate-400">60+ anos</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
                <h2 className="font-heading font-bold text-base flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  Ranking de Vendedores
                </h2>
                <div className="space-y-2.5 text-xs">
                  {metrics.topSellers.map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center justify-between py-2 border-b last:border-0 border-slate-100 dark:border-slate-800"
                    >
                      <div>
                        <p className="font-semibold">{s.name}</p>
                        <p className="text-[11px] text-slate-500">{s.orders} ordens emitidas</p>
                      </div>
                      <span className="font-mono font-bold text-emerald-500">
                        {formatBRL(s.revenue)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
