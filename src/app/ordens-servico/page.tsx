'use client';

import React, { useMemo, useState } from 'react';
import {
  FileText,
  Plus,
  Search,
  Printer,
  CheckCircle2,
  XCircle,
  DollarSign,
  Anchor,
  RotateCcw,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { cn, formatBRL, formatDateBR } from '@/lib/utils';
import { PaymentMethod } from '@/types/erp';

export default function OrdersPage() {
  const {
    state,
    setNewOrderModalOpen,
    setVoucherOrder,
    updateOrderBoarding,
    updateOrderStatus,
    settleOrderBalance,
    undoSettleOrderBalance,
  } = useErp();

  const [query, setQuery] = useState('');
  const [sellerFilter, setSellerFilter] = useState('Todos');
  const [channelFilter, setChannelFilter] = useState('Todos');
  const [boardingFilter, setBoardingFilter] = useState('Todos');
  const [payModalOrderId, setPayModalOrderId] = useState<string | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('PIX');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (sellerFilter !== 'Todos' && o.sellerName !== sellerFilter) return false;
      if (channelFilter !== 'Todos' && o.salesChannel !== channelFilter) return false;
      if (boardingFilter !== 'Todos' && o.boardingStatus !== boardingFilter) return false;
      if (!q) return true;
      return (
        o.osCode.toLowerCase().includes(q) ||
        o.voucherNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerCpf.toLowerCase().includes(q) ||
        o.tourName.toLowerCase().includes(q)
      );
    });
  }, [state.orders, query, sellerFilter, channelFilter, boardingFilter]);

  const totals = useMemo(() => {
    const valid = filtered.filter((o) => o.orderStatus !== 'Cancelada');
    return {
      count: valid.length,
      pax: valid.reduce(
        (acc, o) => acc + o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen + o.pax.free,
        0
      ),
      gross: valid.reduce((acc, o) => acc + (o.grossAmount - o.discountAmount), 0),
      balance: valid.reduce((acc, o) => acc + o.balanceDue, 0),
    };
  }, [filtered]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl tracking-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-ocean-500" />
            Ordens de Serviço & Vouchers
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Consulta operacional completa, geração de recibos/vouchers e baixa rápida de saldo
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewOrderModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-sm font-semibold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Nova Ordem de Serviço
        </button>
      </div>

      {/* Filtros equivalentes ao consultar-ordem.xhtml */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="OS, Voucher, Passageiro ou CPF..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs"
          />
        </div>
        <select
          value={sellerFilter}
          onChange={(e) => setSellerFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs"
        >
          <option value="Todos">Todos os Vendedores</option>
          {state.sellers.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs"
        >
          <option value="Todos">Todos os Canais de Venda</option>
          {state.salesChannels.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={boardingFilter}
          onChange={(e) => setBoardingFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs"
        >
          <option value="Todos">Status de Embarque: Todos</option>
          <option value="Aguardando">Aguardando</option>
          <option value="Embarcado">Embarcado</option>
          <option value="Não compareceu">Não compareceu</option>
        </select>
      </div>

      {/* KPIs do filtro */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Ordens Filtradas</p>
          <p className="font-mono font-bold text-xl mt-1">{totals.count}</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Total de Passageiros</p>
          <p className="font-mono font-bold text-xl mt-1">{totals.pax} PAX</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Valor Líquido Total</p>
          <p className="font-mono font-bold text-xl text-ocean-500 mt-1">
            {formatBRL(totals.gross)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500">Saldo Pendente</p>
          <p className="font-mono font-bold text-xl text-amber-500 mt-1">
            {formatBRL(totals.balance)}
          </p>
        </div>
      </div>

      {/* Tabela principal */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold">
              <tr>
                <th className="px-4 py-3">OS / Voucher</th>
                <th className="px-4 py-3">Cliente / Canal</th>
                <th className="px-4 py-3">Serviço & Data</th>
                <th className="px-4 py-3 text-center">PAX</th>
                <th className="px-4 py-3 text-right">Total / A Cobrar</th>
                <th className="px-4 py-3">Embarque</th>
                <th className="px-4 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((o) => {
                const totalPax =
                  o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen + o.pax.free;
                const net = o.grossAmount - o.discountAmount;
                return (
                  <tr
                    key={o.id}
                    className={cn(
                      'hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors',
                      o.orderStatus === 'Cancelada' && 'opacity-50'
                    )}
                  >
                    <td className="px-4 py-3 font-mono">
                      <p className="font-bold text-ocean-500">#{o.osCode}</p>
                      <p className="text-[11px] text-slate-500">{o.voucherNumber}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">
                        {o.customerName}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {o.salesChannel} · Vend: {o.sellerName}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{o.tourName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {formatDateBR(o.serviceDate)} {o.departureTime} · {o.boardingLocation}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-center font-mono">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-bold">
                        {totalPax}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      <p className="font-semibold">{formatBRL(net)}</p>
                      {o.balanceDue > 0 && o.paidAmount > 0 ? (
                        <div className="text-[11px] mt-0.5">
                          <span className="inline-block px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold">
                            Sinal: {formatBRL(o.paidAmount)}
                          </span>
                          <p className="text-rose-500 font-semibold mt-0.5">
                            Falta {formatBRL(o.balanceDue)} no píer
                          </p>
                        </div>
                      ) : o.balanceDue > 0 && o.paidAmount === 0 ? (
                        <p className="text-[11px] font-bold text-rose-500 mt-0.5">
                          A Pagar Integral ({formatBRL(o.balanceDue)})
                        </p>
                      ) : (
                        <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-[11px] mt-0.5">
                          ✓ 100% Quitado ({o.paymentMethod})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold',
                          o.boardingStatus === 'Embarcado' &&
                            'bg-emerald-500/15 text-emerald-500',
                          o.boardingStatus === 'Aguardando' && 'bg-ocean-500/15 text-ocean-500',
                          o.boardingStatus === 'Não compareceu' && 'bg-rose-500/15 text-rose-500'
                        )}
                      >
                        {o.boardingStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setVoucherOrder(o)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-ocean-500 hover:text-white cursor-pointer"
                          title="Gerar Voucher / Recibo"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        {o.balanceDue > 0 && o.orderStatus !== 'Cancelada' && (
                          <button
                            type="button"
                            onClick={() => setPayModalOrderId(o.id)}
                            className="p-1.5 rounded-lg border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-white cursor-pointer"
                            title="Receber Saldo"
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {o.balanceDue === 0 && o.paidAmount > 0 && o.orderStatus !== 'Cancelada' && (
                          <button
                            type="button"
                            onClick={() => undoSettleOrderBalance(o.id)}
                            className="p-1.5 rounded-lg border border-amber-500/40 text-amber-500 hover:bg-amber-500 hover:text-slate-950 cursor-pointer"
                            title="Desfazer baixa financeira"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {o.boardingStatus !== 'Embarcado' && o.orderStatus !== 'Cancelada' && (
                          <button
                            type="button"
                            onClick={() => updateOrderBoarding(o.id, 'Embarcado')}
                            className="p-1.5 rounded-lg border border-emerald-500/40 text-emerald-500 hover:bg-emerald-500 hover:text-white cursor-pointer"
                            title="Confirmar Embarque"
                          >
                            <Anchor className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {o.orderStatus !== 'Cancelada' && (
                          <button
                            type="button"
                            onClick={() => updateOrderStatus(o.id, 'Cancelada')}
                            className="p-1.5 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500 hover:text-white cursor-pointer"
                            title="Cancelar OS"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                    Nenhuma ordem de serviço encontrada para os filtros aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal rápido de recebimento */}
      {payModalOrderId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <h3 className="font-heading font-bold text-base">Receber Saldo da OS</h3>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Forma de Pagamento</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                <option value="PIX">PIX (C6 Bank)</option>
                <option value="Cartão de Crédito">Cartão de Crédito</option>
                <option value="Cartão de Débito">Cartão de Débito</option>
                <option value="Dinheiro">Dinheiro (Caixinha)</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPayModalOrderId(null)}
                className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  settleOrderBalance(
                    payModalOrderId,
                    payMethod,
                    payMethod === 'Dinheiro' ? state.bankAccounts[1] : state.bankAccounts[0]
                  );
                  setPayModalOrderId(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Confirmar Quitação
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
