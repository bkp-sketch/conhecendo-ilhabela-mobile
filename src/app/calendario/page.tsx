'use client';

import React, { useMemo, useState } from 'react';
import {
  Anchor,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  Printer,
  Ship,
  Users,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { cn, formatBRL, formatDateBR, getTodayISO } from '@/lib/utils';

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

function toISO(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function CalendarioPage() {
  const { state, createSchedule, openNewOrderWithDraft, setVoucherOrder } = useErp();

  const todayISO = getTodayISO();
  const [todayY, todayM] = todayISO.split('-').map(Number);

  const [viewYear, setViewYear] = useState(todayY || 2026);
  const [viewMonth, setViewMonth] = useState((todayM || 11) - 1);
  const [selectedDate, setSelectedDate] = useState(todayISO);

  const [vesselFilter, setVesselFilter] = useState('Todas');
  const [tourFilter, setTourFilter] = useState('Todos');
  const [showNewSlot, setShowNewSlot] = useState(false);

  const [slotTourId, setSlotTourId] = useState(state.tours[4]?.id || state.tours[0]?.id || '');
  const [slotVesselId, setSlotVesselId] = useState(
    state.vessels[1]?.id || state.vessels[0]?.id || ''
  );
  const [slotDeparture, setSlotDeparture] = useState('14:00');
  const [slotReturn, setSlotReturn] = useState('17:30');

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number | null; iso: string | null }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null, iso: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, iso: toISO(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const activeOrders = useMemo(
    () => state.orders.filter((o) => o.orderStatus !== 'Cancelada'),
    [state.orders]
  );

  const filteredSchedules = useMemo(() => {
    return state.schedules.filter((s) => {
      if (vesselFilter !== 'Todas' && s.vesselId !== vesselFilter) return false;
      if (tourFilter !== 'Todos' && s.tourId !== tourFilter) return false;
      return true;
    });
  }, [state.schedules, vesselFilter, tourFilter]);

  const daySchedules = useMemo(() => {
    return filteredSchedules
      .filter((s) => s.date === selectedDate)
      .sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  }, [filteredSchedules, selectedDate]);

  const dayUnassignedOrders = useMemo(() => {
    const scheduledIds = new Set(daySchedules.map((s) => s.id));
    return activeOrders.filter((o) => {
      if (o.serviceDate !== selectedDate) return false;
      if (tourFilter !== 'Todos' && o.tourId !== tourFilter) return false;
      if (vesselFilter !== 'Todas' && o.vesselId !== vesselFilter) return false;
      return !o.scheduleId || !scheduledIds.has(o.scheduleId);
    });
  }, [activeOrders, daySchedules, selectedDate, tourFilter, vesselFilter]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleGoToday = () => {
    const [y, m] = todayISO.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    setSelectedDate(todayISO);
  };

  const handleCreateSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const tour = state.tours.find((t) => t.id === slotTourId);
    const vessel = state.vessels.find((v) => v.id === slotVesselId);
    if (!tour || !vessel) return;
    createSchedule({
      date: selectedDate,
      departureTime: slotDeparture,
      returnTime: slotReturn,
      tourId: tour.id,
      tourName: tour.name,
      vesselId: vessel.id,
      vesselName: vessel.identification,
      capacity: vessel.capacity,
      captainName: vessel.captainName,
      status: 'Criado',
    });
    setShowNewSlot(false);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl tracking-tight flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-ocean-500" />
            Calendário de Agendamentos & Horários
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Grade mensal de saídas, ocupação por lancha/horário e abertura rápida de reservas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={vesselFilter}
            onChange={(e) => setVesselFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option value="Todas">Todas as Lanchas</option>
            {state.vessels.map((v) => (
              <option key={v.id} value={v.id}>
                {v.identification} ({v.capacity} pax)
              </option>
            ))}
          </select>

          <select
            value={tourFilter}
            onChange={(e) => setTourFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
          >
            <option value="Todos">Todos os Passeios</option>
            {state.tours.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowNewSlot((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Abrir Horário
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Imprimir
          </button>
        </div>
      </div>

      {/* Formulário rápido para abrir novo horário no dia selecionado */}
      {showNewSlot && (
        <form
          onSubmit={handleCreateSlot}
          className="no-print rounded-2xl border border-ocean-500/40 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs text-slate-500 mb-1">
              Passeio ({formatDateBR(selectedDate)})
            </label>
            <select
              value={slotTourId}
              onChange={(e) => setSlotTourId(e.target.value)}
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
            <label className="block text-xs text-slate-500 mb-1">Lancha</label>
            <select
              value={slotVesselId}
              onChange={(e) => setSlotVesselId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            >
              {state.vessels.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.identification}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-500 mb-1">Saída</label>
              <input
                type="text"
                required
                value={slotDeparture}
                onChange={(e) => setSlotDeparture(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Retorno</label>
              <input
                type="text"
                required
                value={slotReturn}
                onChange={(e) => setSlotReturn(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2 px-3 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
            >
              Salvar Horário
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Grade Mensal */}
        <div className="xl:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg">
              {MONTH_NAMES[viewMonth]} {viewYear}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Mês anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleGoToday}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Próximo mês"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-center text-[11px] font-semibold text-slate-500 py-2">
            {WEEKDAYS.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100 dark:divide-slate-800">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return (
                  <div
                    key={`empty-${idx}`}
                    className="min-h-[82px] sm:min-h-[104px] bg-slate-50/50 dark:bg-slate-950/30"
                  />
                );
              }

              const iso = cell.iso;
              const isToday = iso === todayISO;
              const isSelected = iso === selectedDate;
              const cellSchedules = filteredSchedules
                .filter((s) => s.date === iso)
                .sort((a, b) => a.departureTime.localeCompare(b.departureTime));
              const cellOrders = activeOrders.filter((o) => o.serviceDate === iso);

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={cn(
                    'min-h-[82px] sm:min-h-[104px] p-1.5 sm:p-2 text-left flex flex-col gap-1 transition-colors cursor-pointer align-top',
                    isSelected
                      ? 'bg-ocean-500/12 ring-2 ring-inset ring-ocean-500'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={cn(
                        'w-6 h-6 rounded-full text-xs font-mono font-bold flex items-center justify-center',
                        isToday
                          ? 'bg-ocean-500 text-white'
                          : isSelected
                            ? 'text-ocean-500'
                            : 'text-slate-700 dark:text-slate-300'
                      )}
                    >
                      {cell.day}
                    </span>
                    {cellOrders.length > 0 && (
                      <span className="text-[10px] font-mono text-slate-500">
                        {cellOrders.reduce(
                          (acc, o) => acc + o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen,
                          0
                        )}
                        p
                      </span>
                    )}
                  </div>

                  <div className="space-y-1 w-full overflow-hidden">
                    {cellSchedules.slice(0, 3).map((sch) => {
                      const tour = state.tours.find((t) => t.id === sch.tourId);
                      const paxCount = activeOrders
                        .filter((o) => o.scheduleId === sch.id)
                        .reduce(
                          (acc, o) => acc + o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen,
                          0
                        );
                      return (
                        <div
                          key={sch.id}
                          style={{
                            borderLeftColor: tour?.calendarColor || '#0ea5e9',
                          }}
                          className="border-l-2 bg-slate-100 dark:bg-slate-800/90 px-1.5 py-0.5 rounded-r text-[10px] truncate font-medium"
                        >
                          <span className="font-mono">{sch.departureTime}</span> {sch.tourName}{' '}
                          <span className="font-mono text-slate-500">
                            ({paxCount}/{sch.capacity})
                          </span>
                        </div>
                      );
                    })}
                    {cellSchedules.length > 3 && (
                      <div className="text-[10px] font-mono text-ocean-500 pl-1">
                        +{cellSchedules.length - 3} saídas
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Painel de Horários do Dia Selecionado */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ocean-500">
                Agenda & Horários do Dia
              </span>
              <h3 className="font-heading font-bold text-lg font-mono">
                {formatDateBR(selectedDate)}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => openNewOrderWithDraft({ serviceDate: selectedDate })}
              className="px-3 py-1.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
            >
              + Nova OS
            </button>
          </div>

          {daySchedules.length === 0 && dayUnassignedOrders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center space-y-3">
              <p className="text-xs text-slate-500">
                Nenhum horário ou agendamento cadastrado para {formatDateBR(selectedDate)}.
              </p>
              <button
                type="button"
                onClick={() => setShowNewSlot(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Abrir primeiro horário
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {daySchedules.map((sch) => {
                const allocated = activeOrders.filter((o) => o.scheduleId === sch.id);
                const paxCount = allocated.reduce(
                  (acc, o) => acc + o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen,
                  0
                );
                const freeSeats = Math.max(0, sch.capacity - paxCount);
                const pct = Math.min(100, Math.round((paxCount / sch.capacity) * 100));

                return (
                  <div
                    key={sch.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-ocean-500 font-bold">
                          <Clock className="w-3.5 h-3.5" />
                          <span>
                            {sch.departureTime} → {sch.returnTime}
                          </span>
                        </div>
                        <h4 className="font-heading font-bold text-sm mt-0.5">{sch.tourName}</h4>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Ship className="w-3 h-3" /> {sch.vesselName} · {sch.captainName}
                        </p>
                      </div>
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-md font-mono text-[11px] font-bold',
                          freeSeats > 0
                            ? 'bg-emerald-500/15 text-emerald-500'
                            : 'bg-rose-500/15 text-rose-500'
                        )}
                      >
                        {freeSeats} vagas
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" /> Ocupação
                        </span>
                        <span>
                          {paxCount}/{sch.capacity} PAX ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-ocean-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    {allocated.length > 0 && (
                      <div className="space-y-1">
                        {allocated.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => setVoucherOrder(o)}
                            className="w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/70 text-xs hover:border-ocean-500 cursor-pointer"
                          >
                            <span className="truncate font-medium">
                              #{o.osCode} · {o.customerName}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500 ml-2">
                              {o.pax.adt + o.pax.chd + o.pax.inf + o.pax.sen}p
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        openNewOrderWithDraft({
                          serviceDate: selectedDate,
                          tourId: sch.tourId,
                          departureTime: sch.departureTime,
                        })
                      }
                      className="w-full py-2 rounded-lg border border-ocean-500/40 text-ocean-500 hover:bg-ocean-500 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      + Reservar neste horário
                    </button>
                  </div>
                );
              })}

              {dayUnassignedOrders.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                  <p className="text-[11px] font-semibold uppercase text-amber-500 flex items-center gap-1">
                    <Anchor className="w-3.5 h-3.5" /> Reservas sem lancha vinculada
                  </p>
                  {dayUnassignedOrders.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setVoucherOrder(o)}
                      className="w-full text-left p-2.5 rounded-xl border border-amber-500/30 bg-amber-500/5 text-xs flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <p className="font-bold">{o.customerName}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          {o.departureTime} · {o.tourName}
                        </p>
                      </div>
                      <span className="font-mono font-bold">
                        {formatBRL(o.grossAmount - o.discountAmount)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
