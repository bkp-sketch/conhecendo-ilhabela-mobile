'use client';

import React, { useState } from 'react';
import { Globe, Map, Plus, Tag, Search } from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { cn, formatBRL, formatDateBR, getTodayISO, addDaysISO } from '@/lib/utils';
import { TourTrajectory } from '@/types/erp';

export default function CatalogoPage() {
  const { state, addTour, toggleTourEcommerce, toggleTourStatus, addCoupon } = useErp();

  const [tab, setTab] = useState<'passeios' | 'cupons'>('passeios');
  const [search, setSearch] = useState('');
  const [trajFilter, setTrajFilter] = useState<'Todos' | TourTrajectory>('Todos');
  const [showNewTour, setShowNewTour] = useState(false);

  // Novo passeio form
  const [name, setName] = useState('');
  const [trajectory, setTrajectory] = useState<TourTrajectory>('Regular');
  const [adtPrice, setAdtPrice] = useState(250);
  const [chdPrice, setChdPrice] = useState(125);
  const [itemsText, setItemsText] = useState('Colete Salva Vidas, Boias espaguetes, Máscara e snorkel');

  // Novo cupom form
  const [couponCode, setCouponCode] = useState('');
  const [couponPct, setCouponPct] = useState(10);

  const filteredTours = state.tours.filter((t) => {
    if (trajFilter !== 'Todos' && t.trajectory !== trajFilter) return false;
    if (!search.trim()) return true;
    return (
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.code.includes(search.trim())
    );
  });

  const handleCreateTour = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addTour({
      code: String(26000 + state.tours.length),
      name: name.trim(),
      serviceKind: 'Passeio',
      trajectory,
      controlledBySchedule: trajectory === 'Regular',
      frequencyDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'],
      departureTimes: ['09:30'],
      boardingLocations: ['Praia do Perequê'],
      prices: {
        adt: adtPrice,
        chd: trajectory === 'Regular' ? chdPrice : 0,
        inf: 0,
        sen: trajectory === 'Regular' ? adtPrice : 0,
        privateCharter: trajectory === 'Privativo' ? adtPrice : undefined,
      },
      includedItems: itemsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      acceptsCoupon: true,
      ecommerceEnabled: true,
      calendarColor: '#0ea5e9',
      city: 'ILHABELA',
      state: 'SP',
      status: 'Ativo',
      voucherNotes: 'Chegar 20 minutos antes do embarque.',
    });
    setName('');
    setShowNewTour(false);
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    addCoupon({
      code: couponCode.trim().toUpperCase(),
      discountPercent: couponPct,
      maxUses: 100,
      validUntil: addDaysISO(getTodayISO(), 90),
      status: 'Ativo',
    });
    setCouponCode('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-2xl tracking-tight flex items-center gap-2">
            <Map className="w-6 h-6 text-ocean-500" />
            Catálogo de Passeios, Tarifas & Cupons
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Roteiros reais da Conhecendo Ilhabela (Regular por faixa etária e Privativo por lancha)
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('passeios')}
            className={cn(
              'px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer',
              tab === 'passeios'
                ? 'bg-ocean-500 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            )}
          >
            Catálogo ({state.tours.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('cupons')}
            className={cn(
              'px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer',
              tab === 'cupons'
                ? 'bg-ocean-500 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            )}
          >
            Cupons de Desconto ({state.coupons.length})
          </button>
        </div>
      </div>

      {tab === 'passeios' ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrar passeio ou código..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
              {(['Todos', 'Regular', 'Privativo'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTrajFilter(t)}
                  className={cn(
                    'px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer',
                    trajFilter === t
                      ? 'bg-ocean-500/15 text-ocean-500 border border-ocean-500/30'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowNewTour((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Cadastrar Passeio
            </button>
          </div>

          {showNewTour && (
            <form
              onSubmit={handleCreateTour}
              className="rounded-2xl border border-ocean-500/30 bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-4 gap-4"
            >
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">Nome do Passeio *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Volta à Ilha Completo"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Trajeto</label>
                <select
                  value={trajectory}
                  onChange={(e) => setTrajectory(e.target.value as TourTrajectory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="Regular">Regular</option>
                  <option value="Privativo">Privativo</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">
                  {trajectory === 'Privativo' ? 'Valor Lancha (R$)' : 'Valor ADT (R$)'}
                </label>
                <input
                  type="number"
                  value={adtPrice}
                  onChange={(e) => setAdtPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                />
              </div>
              {trajectory === 'Regular' && (
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Valor CHD (R$)</label>
                  <input
                    type="number"
                    value={chdPrice}
                    onChange={(e) => setChdPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
                  />
                </div>
              )}
              <div className="sm:col-span-3">
                <label className="block text-xs text-slate-500 mb-1">
                  Itens Inclusos (separados por vírgula)
                </label>
                <input
                  type="text"
                  value={itemsText}
                  onChange={(e) => setItemsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <div className="sm:col-span-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewTour(false)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Salvar Passeio
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredTours.map((t) => (
              <div
                key={t.id}
                className={cn(
                  'rounded-2xl border bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4',
                  t.status === 'Ativo'
                    ? 'border-slate-200 dark:border-slate-800'
                    : 'border-slate-200 dark:border-slate-800 opacity-60'
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-[11px] text-slate-500">
                        #{t.code} · {t.serviceKind} · {t.city}/{t.state}
                      </span>
                      <h3 className="font-heading font-bold text-base mt-0.5">{t.name}</h3>
                    </div>
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-md text-[11px] font-semibold',
                        t.trajectory === 'Privativo'
                          ? 'bg-indigo-500/15 text-indigo-400'
                          : 'bg-ocean-500/15 text-ocean-500'
                      )}
                    >
                      {t.trajectory}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-mono bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                    {t.trajectory === 'Privativo' ? (
                      <div className="col-span-2 flex justify-between">
                        <span className="text-slate-500">Valor Lancha:</span>
                        <span className="font-bold text-ocean-500">
                          {formatBRL(t.prices.privateCharter ?? t.prices.adt)}
                        </span>
                      </div>
                    ) : (
                      <>
                        <div>ADT: {formatBRL(t.prices.adt)}</div>
                        <div>CHD: {formatBRL(t.prices.chd)}</div>
                        <div>INF: {formatBRL(t.prices.inf)}</div>
                        <div>SEN: {formatBRL(t.prices.sen)}</div>
                      </>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    Inclusos: {t.includedItems.join(' · ')}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => toggleTourEcommerce(t.id)}
                    className={cn(
                      'inline-flex items-center gap-1 font-medium cursor-pointer',
                      t.ecommerceEnabled ? 'text-emerald-500' : 'text-slate-400'
                    )}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    {t.ecommerceEnabled ? 'No E-commerce' : 'Interno'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTourStatus(t.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-lg font-semibold cursor-pointer',
                      t.status === 'Ativo'
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    )}
                  >
                    {t.status}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleCreateCoupon}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
          >
            <h3 className="font-heading font-bold text-base flex items-center gap-2">
              <Tag className="w-4 h-4 text-ocean-500" />
              Novo Cupom de Desconto
            </h3>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Código do Cupom</label>
              <input
                type="text"
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Ex: ILHABELA15"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Desconto (%)</label>
              <input
                type="number"
                min={1}
                max={90}
                value={couponPct}
                onChange={(e) => setCouponPct(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
            >
              Criar Cupom
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Desconto</th>
                  <th className="px-4 py-3">Usos</th>
                  <th className="px-4 py-3">Validade</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.coupons.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-mono font-bold text-ocean-500">{c.code}</td>
                    <td className="px-4 py-3 font-mono">{c.discountPercent}%</td>
                    <td className="px-4 py-3 font-mono">
                      {c.usedCount} / {c.maxUses}
                    </td>
                    <td className="px-4 py-3 font-mono">{formatDateBR(c.validUntil)}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 font-semibold">
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
