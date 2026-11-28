'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { X, Users, CreditCard, Ship, Tag, Check } from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { PaymentMethod } from '@/types/erp';
import { cn, formatBRL, getTodayISO } from '@/lib/utils';

export function NewOrderModal() {
  const {
    state,
    newOrderModalOpen,
    setNewOrderModalOpen,
    orderDraft,
    setOrderDraft,
    createOrder,
    setVoucherOrder,
    notify,
  } = useErp();

  const [tab, setTab] = useState<'cliente' | 'servico' | 'pagamento'>('cliente');
  const [customerName, setCustomerName] = useState('');
  const [customerCpf, setCustomerCpf] = useState('');
  const [customerRg, setCustomerRg] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerHotel, setCustomerHotel] = useState('');
  const [sellerId, setSellerId] = useState(state.sellers[1]?.id || 'sel-luana');
  const [salesChannel, setSalesChannel] = useState('WhatsApp');

  const [tourId, setTourId] = useState(state.tours[4]?.id || state.tours[0]?.id || '');
  const [serviceDate, setServiceDate] = useState(getTodayISO());
  const [departureTime, setDepartureTime] = useState('09:30');
  const [boardingLocation, setBoardingLocation] = useState('Praia do Perequê');
  const [adt, setAdt] = useState(2);
  const [chd, setChd] = useState(0);
  const [inf, setInf] = useState(0);
  const [sen, setSen] = useState(0);
  const [free, setFree] = useState(0);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [paidAmount, setPaidAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [clientNotes, setClientNotes] = useState('');
  const [internalNotes, setInternalNotes] = useState('');

  useEffect(() => {
    if (!newOrderModalOpen || !orderDraft) return;
    if (orderDraft.serviceDate) setServiceDate(orderDraft.serviceDate);
    if (orderDraft.tourId) {
      setTourId(orderDraft.tourId);
      const found = state.tours.find((t) => t.id === orderDraft.tourId);
      if (found?.boardingLocations[0]) setBoardingLocation(found.boardingLocations[0]);
    }
    if (orderDraft.departureTime) setDepartureTime(orderDraft.departureTime);
  }, [newOrderModalOpen, orderDraft, state.tours]);

  const selectedTour = useMemo(
    () => state.tours.find((t) => t.id === tourId) ?? state.tours[0],
    [state.tours, tourId]
  );

  const selectedSeller = useMemo(
    () => state.sellers.find((s) => s.id === sellerId) ?? state.sellers[0],
    [state.sellers, sellerId]
  );

  const grossAmount = useMemo(() => {
    if (!selectedTour) return 0;
    if (selectedTour.trajectory === 'Privativo') {
      return selectedTour.prices.privateCharter ?? selectedTour.prices.adt;
    }
    return (
      adt * selectedTour.prices.adt +
      chd * selectedTour.prices.chd +
      inf * selectedTour.prices.inf +
      sen * selectedTour.prices.sen
    );
  }, [selectedTour, adt, chd, inf, sen]);

  const discountAmount = useMemo(() => {
    if (!appliedCoupon || !selectedTour?.acceptsCoupon) return 0;
    return Math.round((grossAmount * appliedCoupon.percent) / 100);
  }, [appliedCoupon, grossAmount, selectedTour]);

  const netTotal = Math.max(0, grossAmount - discountAmount);
  const balanceDue = Math.max(0, netTotal - paidAmount);

  if (!newOrderModalOpen) return null;

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    const found = state.coupons.find((c) => c.code === code && c.status === 'Ativo');
    if (!found) {
      notify('Cupom não encontrado ou inativo', 'warning');
      return;
    }
    setAppliedCoupon({ code: found.code, percent: found.discountPercent });
    notify(`Cupom ${found.code} (-${found.discountPercent}%) aplicado!`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setTab('cliente');
      notify('Informe o nome do titular da reserva', 'warning');
      return;
    }
    if (!selectedTour) return;

    const matchingSchedule = state.schedules.find(
      (s) => s.date === serviceDate && s.tourId === selectedTour.id
    );

    const created = createOrder({
      contractor: 'CONHECENDO ILHABELA',
      sellerId: selectedSeller.id,
      sellerName: selectedSeller.name,
      salesChannel,
      orderType: 'Venda',
      billingType: balanceDue > 0 && paidAmount > 0 ? 'Sinal + Embarque' : 'Direta cliente',
      customerName: customerName.trim().toUpperCase(),
      customerCpf: customerCpf.trim() || 'Não informado',
      customerRg: customerRg.trim() || 'Não informado',
      customerEmail: customerEmail.trim() || 'nao@informado.com',
      customerPhone: customerPhone.trim() || '(12) 99999-0000',
      customerHotel: customerHotel.trim() || 'Não informado',
      tourId: selectedTour.id,
      tourName: selectedTour.name,
      serviceKind: selectedTour.serviceKind,
      trajectory: selectedTour.trajectory,
      serviceDate,
      departureTime,
      boardingLocation,
      pax: { adt, chd, inf, sen, free },
      passengers: [
        {
          id: `pax-${Date.now()}`,
          name: customerName.trim().toUpperCase(),
          document: customerCpf.trim() || customerRg.trim() || 'A confirmar',
          birthDate: '',
          category: 'ADT',
        },
      ],
      grossAmount,
      discountAmount,
      couponCode: appliedCoupon?.code,
      paidAmount,
      balanceDue,
      paymentMethod,
      boardingStatus: 'Aguardando',
      orderStatus: 'Confirmada',
      scheduleId: matchingSchedule?.id,
      vesselId: matchingSchedule?.vesselId,
      clientNotes: clientNotes || selectedTour.voucherNotes,
      internalNotes,
    });

    setNewOrderModalOpen(false);
    setOrderDraft(null);
    setVoucherOrder(created);
    setCustomerName('');
    setCustomerCpf('');
    setCustomerPhone('');
    setPaidAmount(0);
    setAppliedCoupon(null);
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="font-heading font-bold text-lg">Cadastrar Ordem de Serviço</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Emissão instantânea de Voucher, reserva na agenda e lançamento no financeiro
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setNewOrderModalOpen(false);
              setOrderDraft(null);
            }}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex gap-2">
          {[
            { id: 'cliente', label: '1. Dados do Cliente', icon: Users },
            { id: 'servico', label: '2. Passeio & Embarque', icon: Ship },
            { id: 'pagamento', label: '3. Pagamento & Cupom', icon: CreditCard },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer',
                  tab === t.id
                    ? 'border-ocean-500 text-ocean-500'
                    : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {tab === 'cliente' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Nome Completo do Titular *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex: MARIANA OLIVEIRA SILVA"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  CPF
                </label>
                <input
                  type="text"
                  value={customerCpf}
                  onChange={(e) => setCustomerCpf(e.target.value)}
                  placeholder="000.000.000-00"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  RG
                </label>
                <input
                  type="text"
                  value={customerRg}
                  onChange={(e) => setCustomerRg(e.target.value)}
                  placeholder="00.000.000-0"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  WhatsApp / Telefone
                </label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  E-mail
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="cliente@email.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                  Hotel / Pousada em Ilhabela
                </label>
                <input
                  type="text"
                  value={customerHotel}
                  onChange={(e) => setCustomerHotel(e.target.value)}
                  placeholder="Ex: Pousada Barra do Piúva"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Vendedor
                  </label>
                  <select
                    value={sellerId}
                    onChange={(e) => setSellerId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                  >
                    {state.sellers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Canal de Venda
                  </label>
                  <select
                    value={salesChannel}
                    onChange={(e) => setSalesChannel(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                  >
                    {state.salesChannels.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {tab === 'servico' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Roteiro / Serviço *
                  </label>
                  <select
                    value={tourId}
                    onChange={(e) => {
                      const next = state.tours.find((t) => t.id === e.target.value);
                      setTourId(e.target.value);
                      if (next?.departureTimes[0]) setDepartureTime(next.departureTimes[0]);
                      if (next?.boardingLocations[0]) setBoardingLocation(next.boardingLocations[0]);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                  >
                    {state.tours
                      .filter((t) => t.status === 'Ativo')
                      .map((t) => (
                        <option key={t.id} value={t.id}>
                          #{t.code} · {t.name} ({t.trajectory} —{' '}
                          {t.trajectory === 'Privativo'
                            ? formatBRL(t.prices.privateCharter ?? t.prices.adt)
                            : `ADT ${formatBRL(t.prices.adt)}`}
                          )
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Data do Passeio *
                  </label>
                  <input
                    type="date"
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Horário Saída
                    </label>
                    <input
                      type="text"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Local de Embarque
                    </label>
                    <select
                      value={boardingLocation}
                      onChange={(e) => setBoardingLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                    >
                      {state.boardingLocations.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-800/40">
                <p className="text-xs font-semibold mb-3 text-slate-600 dark:text-slate-300">
                  Quantidade de Passageiros (PAX)
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {[
                    { label: 'ADT', val: adt, set: setAdt, price: selectedTour?.prices.adt },
                    { label: 'CHD', val: chd, set: setChd, price: selectedTour?.prices.chd },
                    { label: 'INF', val: inf, set: setInf, price: selectedTour?.prices.inf },
                    { label: 'SEN', val: sen, set: setSen, price: selectedTour?.prices.sen },
                    { label: 'FREE', val: free, set: setFree, price: 0 },
                  ].map((item) => (
                    <div key={item.label}>
                      <label className="block text-[11px] font-mono text-slate-500 mb-1">
                        {item.label}{' '}
                        {selectedTour?.trajectory === 'Regular' && item.price !== undefined
                          ? `(${formatBRL(item.price)})`
                          : ''}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={item.val}
                        onChange={(e) => item.set(Math.max(0, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'pagamento' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Cupom de Desconto
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Ex: ILHABELA5 ou VERAO10"
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-mono uppercase"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-ocean-500 hover:text-white text-xs font-semibold transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      Aplicar
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Forma de Pagamento
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm"
                  >
                    <option value="PIX">PIX</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Link de Pagamento">Link de Pagamento</option>
                    <option value="Transferência">Transferência</option>
                    <option value="Dinheiro">Dinheiro</option>
                    <option value="Não informado">Não informado (A cobrar)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Valor já Pago / Sinal (R$)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={netTotal}
                    value={paidAmount}
                    onChange={(e) => setPaidAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-sm font-mono"
                  />
                </div>
                <div className="flex flex-col gap-1.5 justify-end">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaidAmount(Math.round(netTotal * 0.5))}
                      className="py-1.5 px-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-semibold hover:bg-amber-500/20 cursor-pointer"
                    >
                      Sinal 50% ({formatBRL(Math.round(netTotal * 0.5))})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaidAmount(netTotal)}
                      className="py-1.5 px-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold hover:bg-emerald-500/20 cursor-pointer"
                    >
                      100% Quitado ({formatBRL(netTotal)})
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPaidAmount(0)}
                    className="py-1 px-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    A Cobrar 100% no Píer (R$ 0,00 de sinal)
                  </button>
                </div>
              </div>

              {/* Alerta didático de regra de negócio de sinal */}
              {paidAmount > 0 && balanceDue > 0 && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs flex items-start gap-2">
                  <span className="font-bold text-sm">⚠️</span>
                  <div>
                    <p className="font-semibold">Regra de Sinal de 50% Ativada:</p>
                    <p className="text-[11px] mt-0.5 opacity-90">
                      Serão geradas 2 parcelas no financeiro: <strong>1ª Parcela (Sinal: {formatBRL(paidAmount)})</strong> que será baixada, e <strong>2ª Parcela (Saldo: {formatBRL(balanceDue)})</strong> que continuará em aberto para ser cobrada no píer.
                      <strong className="block mt-0.5 text-amber-800 dark:text-amber-200">A Ordem de Serviço NÃO será marcada como quitada enquanto restar saldo devedor.</strong>
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Observação para o Cliente (Sai no Voucher)
                  </label>
                  <textarea
                    rows={2}
                    value={clientNotes}
                    onChange={(e) => setClientNotes(e.target.value)}
                    placeholder={selectedTour?.voucherNotes}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Observação Interna (Equipe / Píer)
                  </label>
                  <textarea
                    rows={2}
                    value={internalNotes}
                    onChange={(e) => setInternalNotes(e.target.value)}
                    placeholder="Instruções para o marinheiro ou cobrança..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Resumo financeiro ao vivo */}
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800/80 p-4 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-6 text-xs">
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Valor Bruto</span>
                <span className="font-mono font-bold text-sm">{formatBRL(grossAmount)}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Desconto</span>
                <span className="font-mono font-bold text-sm text-emerald-500">
                  -{formatBRL(discountAmount)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Total Líquido</span>
                <span className="font-mono font-bold text-sm text-ocean-500">
                  {formatBRL(netTotal)}
                </span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 block">Saldo a Cobrar no Píer</span>
                <span
                  className={cn(
                    'font-mono font-bold text-sm',
                    balanceDue > 0 ? 'text-amber-500' : 'text-emerald-500'
                  )}
                >
                  {formatBRL(balanceDue)}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {tab !== 'pagamento' ? (
                <button
                  type="button"
                  onClick={() => setTab(tab === 'cliente' ? 'servico' : 'pagamento')}
                  className="px-4 py-2 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Próxima Etapa
                </button>
              ) : null}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold shadow-sm cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Emitir Ordem & Voucher
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
