'use client';

import React, { useMemo, useState } from 'react';
import {
  Anchor,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Plus,
  Printer,
  RotateCcw,
  Ship,
  AlertTriangle,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { cn, formatBRL, formatDateBR, getTodayISO } from '@/lib/utils';

export default function OperacaoPage() {
  const {
    state,
    updateOrderBoarding,
    assignOrderToSchedule,
    createSchedule,
    settleOrderBalance,
    setVoucherOrder,
  } = useErp();

  const [tab, setTab] = useState<'checkin' | 'escala' | 'agenda'>('checkin');
  const [selectedDate, setSelectedDate] = useState(getTodayISO());
  const [manifestScheduleId, setManifestScheduleId] = useState<string | null>(null);

  // Novo horário na agenda
  const [newTourId, setNewTourId] = useState(state.tours[4]?.id || state.tours[0]?.id || '');
  const [newVesselId, setNewVesselId] = useState(state.vessels[1]?.id || state.vessels[0]?.id || '');
  const [newTime, setNewTime] = useState('09:30');
  const [newReturnTime, setNewReturnTime] = useState('16:30');

  const dayOrders = useMemo(
    () =>
      state.orders.filter(
        (o) => o.serviceDate === selectedDate && o.orderStatus !== 'Cancelada'
      ),
    [state.orders, selectedDate]
  );

  const daySchedules = useMemo(
    () => state.schedules.filter((s) => s.date === selectedDate),
    [state.schedules, selectedDate]
  );

  const manifestSchedule = state.schedules.find((s) => s.id === manifestScheduleId) || null;
  const manifestOrders = manifestSchedule
    ? dayOrders.filter((o) => o.scheduleId === manifestSchedule.id)
    : [];

  const handleOpenSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const tour = state.tours.find((t) => t.id === newTourId);
    const vessel = state.vessels.find((v) => v.id === newVesselId);
    if (!tour || !vessel) return;
    createSchedule({
      date: selectedDate,
      departureTime: newTime,
      returnTime: newReturnTime,
      tourId: tour.id,
      tourName: tour.name,
      vesselId: vessel.id,
      vesselName: vessel.identification,
      capacity: vessel.capacity,
      captainName: vessel.captainName,
      status: 'Criado',
    });
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl tracking-tight flex items-center gap-2">
            <Anchor className="w-6 h-6 text-ocean-500" />
            Operação Náutica, Embarque & Itinerários
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Controle de píer em tempo real, alocação de lanchas e lista nominal para a Marinha
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
          />
        </div>
      </div>

      {/* Sub-abas */}
      <div className="no-print flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'checkin', label: 'Check-in de Embarque (Píer)', icon: CheckCircle2 },
          { id: 'escala', label: 'Escala de Lanchas & Marinha', icon: Ship },
          { id: 'agenda', label: 'Abrir Agenda de Saídas', icon: ClipboardList },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer',
                tab === item.id
                  ? 'bg-ocean-500 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              )}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* ABA 1: Check-in de Embarque */}
      {tab === 'checkin' && (
        <div className="no-print space-y-3">
          {dayOrders.map((o) => {
            const totalPax =
              o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen + o.pax.free;
            const vessel = state.vessels.find((v) => v.id === o.vesselId);
            return (
              <div
                key={o.id}
                className={cn(
                  'rounded-2xl border p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-900',
                  o.balanceDue > 0
                    ? 'border-amber-500/40'
                    : 'border-slate-200 dark:border-slate-800'
                )}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-ocean-500">
                      OS #{o.osCode}
                    </span>
                    <span className="font-bold text-sm">{o.customerName}</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono text-[11px]">
                      {totalPax} PAX
                    </span>
                    <span className="text-xs text-slate-500">
                      {o.tourName} · {o.departureTime} · {o.boardingLocation}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Embarcação:{' '}
                    <strong className="text-slate-700 dark:text-slate-200">
                      {vessel ? vessel.identification : 'Não alocada'}
                    </strong>{' '}
                    · Tel: {o.customerPhone} · Hotel: {o.customerHotel}
                  </p>
                  {o.balanceDue > 0 && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-500 pt-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Cobrar {formatBRL(o.balanceDue)} antes do embarque ({o.paymentMethod})
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {o.balanceDue > 0 && (
                    <button
                      type="button"
                      onClick={() => settleOrderBalance(o.id, 'PIX', state.bankAccounts[0])}
                      className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      Receber {formatBRL(o.balanceDue)} (PIX)
                    </button>
                  )}

                  {o.boardingStatus === 'Embarcado' ? (
                    <button
                      type="button"
                      onClick={() => updateOrderBoarding(o.id, 'Aguardando')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 text-xs font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Embarcado (Desconfirmar)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateOrderBoarding(o.id, 'Embarcado')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Confirmar Embarque
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setVoucherOrder(o)}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    title="Abrir Voucher"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
          {dayOrders.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500">
              Nenhuma reserva agendada para {formatDateBR(selectedDate)}.
            </div>
          )}
        </div>
      )}

      {/* ABA 2: Escala de Lanchas & Lista da Marinha */}
      {tab === 'escala' && (
        <div className="space-y-6">
          <div className="no-print grid grid-cols-1 lg:grid-cols-3 gap-5">
            {daySchedules.map((sch) => {
              const allocated = dayOrders.filter((o) => o.scheduleId === sch.id);
              const paxTotal = allocated.reduce(
                (acc, o) => acc + o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen + o.pax.free,
                0
              );
              const pct = Math.min(100, Math.round((paxTotal / sch.capacity) * 100));
              return (
                <div
                  key={sch.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[11px] text-ocean-500 font-semibold">
                          {sch.code} · {sch.departureTime} - {sch.returnTime}
                        </span>
                        <h3 className="font-heading font-bold text-base">{sch.tourName}</h3>
                        <p className="text-xs text-slate-500">
                          {sch.vesselName} · {sch.captainName}
                        </p>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-ocean-500/15 text-ocean-500 font-mono text-xs font-bold">
                        {paxTotal}/{sch.capacity}
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-ocean-500 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="space-y-1.5">
                      {allocated.map((o) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between text-xs px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/70"
                        >
                          <span className="truncate font-medium">{o.customerName}</span>
                          <span className="font-mono text-slate-500 ml-2">
                            {o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen} pax
                          </span>
                        </div>
                      ))}
                      {allocated.length === 0 && (
                        <p className="text-xs text-slate-500 italic">
                          Nenhuma OS alocada nesta lancha ainda.
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setManifestScheduleId(sch.id)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl border border-ocean-500/40 text-ocean-500 hover:bg-ocean-500 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Lista Nominal / Marinha
                  </button>
                </div>
              );
            })}
          </div>

          {/* Reservas sem lancha alocada */}
          <div className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="font-heading font-bold text-sm">
              Alocar Reservas do Dia nas Embarcações
            </h3>
            <div className="space-y-2">
              {dayOrders.map((o) => (
                <div
                  key={o.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-ocean-500 mr-2">#{o.osCode}</span>
                    <span className="font-semibold">{o.customerName}</span>
                    <span className="text-slate-500 ml-2">({o.tourName})</span>
                  </div>
                  <select
                    value={o.scheduleId || ''}
                    onChange={(e) => {
                      const target = daySchedules.find((s) => s.id === e.target.value);
                      if (target) assignOrderToSchedule(o.id, target.id, target.vesselId);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  >
                    <option value="">Selecionar Lancha / Saída...</option>
                    {daySchedules.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.vesselName} — {s.tourName} ({s.departureTime})
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Modal / Área de impressão Lista da Marinha */}
          {manifestSchedule && (
            <div className="rounded-2xl border border-ocean-500/40 bg-white text-slate-900 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-heading font-bold text-lg">
                    Manifesto de Passageiros (Lista da Marinha)
                  </h3>
                  <p className="text-xs text-slate-600">
                    {manifestSchedule.vesselName} · {manifestSchedule.captainName} ·{' '}
                    {manifestSchedule.tourName} · {formatDateBR(manifestSchedule.date)}{' '}
                    {manifestSchedule.departureTime}
                  </p>
                </div>
                <div className="no-print flex gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-lg bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
                  >
                    Imprimir Lista
                  </button>
                  <button
                    type="button"
                    onClick={() => setManifestScheduleId(null)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100">
                    <th className="p-2">#</th>
                    <th className="p-2">Nome Completo</th>
                    <th className="p-2">Documento (CPF/RG)</th>
                    <th className="p-2">Nascimento</th>
                    <th className="p-2">OS</th>
                    <th className="p-2">Categoria</th>
                  </tr>
                </thead>
                <tbody>
                  {manifestOrders.flatMap((ord) =>
                    ord.passengers.map((p, idx) => (
                      <tr key={p.id} className="border-b border-slate-200">
                        <td className="p-2 font-mono">{idx + 1}</td>
                        <td className="p-2 font-semibold">{p.name}</td>
                        <td className="p-2 font-mono">{p.document}</td>
                        <td className="p-2 font-mono">{formatDateBR(p.birthDate)}</td>
                        <td className="p-2 font-mono">#{ord.osCode}</td>
                        <td className="p-2 font-mono">{p.category}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ABA 3: Abrir Agenda */}
      {tab === 'agenda' && (
        <div className="no-print grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleOpenSchedule}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <h3 className="font-heading font-bold text-base">Abrir Nova Saída na Agenda</h3>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Passeio</label>
              <select
                value={newTourId}
                onChange={(e) => setNewTourId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              >
                {state.tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.trajectory})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Embarcação</label>
              <select
                value={newVesselId}
                onChange={(e) => setNewVesselId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
              >
                {state.vessels.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.identification} ({v.capacity} pax)
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Saída</label>
                <input
                  type="text"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Retorno</label>
                <input
                  type="text"
                  value={newReturnTime}
                  onChange={(e) => setNewReturnTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Abrir Agenda para {formatDateBR(selectedDate)}
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h3 className="font-heading font-bold text-base">
              Saídas Abertas em {formatDateBR(selectedDate)}
            </h3>
            <div className="space-y-2">
              {daySchedules.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs"
                >
                  <div>
                    <p className="font-bold text-sm">
                      {s.tourName}{' '}
                      <span className="font-mono text-ocean-500 text-xs">({s.code})</span>
                    </p>
                    <p className="text-slate-500">
                      {s.vesselName} · Saída {s.departureTime} / Retorno {s.returnTime} ·{' '}
                      {s.capacity} vagas
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-ocean-500/15 text-ocean-500 font-semibold">
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
