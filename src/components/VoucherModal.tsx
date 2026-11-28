'use client';

import React from 'react';
import { Printer, MessageCircle, X, Ship, MapPin, Calendar, Clock } from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { formatBRL, formatDateBR } from '@/lib/utils';

export function VoucherModal() {
  const { voucherOrder, setVoucherOrder, state } = useErp();

  if (!voucherOrder) return null;

  const tour = state.tours.find((t) => t.id === voucherOrder.tourId);
  const totalPax =
    voucherOrder.pax.adt +
    voucherOrder.pax.chd +
    voucherOrder.pax.inf +
    voucherOrder.pax.sen +
    voucherOrder.pax.free;

  const whatsappText = encodeURIComponent(
    `*VOUCHER ${voucherOrder.voucherNumber} — CONHECENDO ILHABELA*\n` +
      `Titular: ${voucherOrder.customerName}\n` +
      `Passeio: ${voucherOrder.tourName} (${voucherOrder.trajectory})\n` +
      `Data: ${formatDateBR(voucherOrder.serviceDate)} às ${voucherOrder.departureTime}\n` +
      `Embarque: ${voucherOrder.boardingLocation}\n` +
      `Passageiros: ${totalPax} PAX\n` +
      `Saldo a pagar no embarque: ${formatBRL(voucherOrder.balanceDue)}`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="no-print px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="font-heading font-bold text-sm">
            Voucher Oficial · OS {voucherOrder.osCode}
          </span>
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Enviar WhatsApp
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / PDF
            </button>
            <button
              type="button"
              onClick={() => setVoucherOrder(null)}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Corpo imprimível */}
        <div className="print-only-area p-6 space-y-5 bg-white text-slate-900">
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-ocean-500 text-white flex items-center justify-center">
                <Ship className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-slate-900">
                  {state.settings.tradeName}
                </h3>
                <p className="text-xs text-slate-500">
                  {state.settings.companyName} · CNPJ {state.settings.cnpj}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Voucher de Embarque
              </p>
              <p className="font-mono font-bold text-lg text-ocean-600">
                {voucherOrder.voucherNumber}
              </p>
              <p className="font-mono text-xs text-slate-500">OS #{voucherOrder.osCode}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div>
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Data
              </span>
              <span className="font-mono font-bold text-sm">
                {formatDateBR(voucherOrder.serviceDate)}
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Saída
              </span>
              <span className="font-mono font-bold text-sm">{voucherOrder.departureTime}</span>
            </div>
            <div className="col-span-2">
              <span className="text-[11px] text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> Local de Embarque
              </span>
              <span className="font-semibold text-sm">{voucherOrder.boardingLocation}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="border border-slate-200 rounded-xl p-3.5 space-y-1">
              <p className="font-semibold text-slate-500 uppercase text-[10px]">
                Titular da Reserva
              </p>
              <p className="font-bold text-sm">{voucherOrder.customerName}</p>
              <p className="text-slate-600 font-mono">CPF: {voucherOrder.customerCpf}</p>
              <p className="text-slate-600">Tel: {voucherOrder.customerPhone}</p>
              <p className="text-slate-600">Hospedagem: {voucherOrder.customerHotel}</p>
            </div>

            <div className="border border-slate-200 rounded-xl p-3.5 space-y-1">
              <p className="font-semibold text-slate-500 uppercase text-[10px]">
                Serviço Contratado
              </p>
              <p className="font-bold text-sm text-ocean-700">{voucherOrder.tourName}</p>
              <p className="text-slate-600">
                Modalidade: {voucherOrder.serviceKind} · {voucherOrder.trajectory}
              </p>
              <p className="font-mono text-slate-700">
                PAX: {totalPax} ({voucherOrder.pax.adt} ADT · {voucherOrder.pax.chd} CHD ·{' '}
                {voucherOrder.pax.inf} INF · {voucherOrder.pax.sen} SEN)
              </p>
              <p className="text-slate-600">Vendedor: {voucherOrder.sellerName}</p>
            </div>
          </div>

          {tour && tour.includedItems.length > 0 && (
            <div className="border border-slate-200 rounded-xl p-3.5 text-xs">
              <p className="font-semibold text-slate-500 uppercase text-[10px] mb-1">
                Itens Inclusos a Bordo
              </p>
              <p className="text-slate-700">{tour.includedItems.join(' · ')}</p>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl bg-slate-900 text-white p-4">
            <div className="text-xs space-y-0.5">
              <p className="text-slate-400">
                Total da Reserva: {formatBRL(voucherOrder.grossAmount - voucherOrder.discountAmount)}
              </p>
              <p className="text-emerald-400">
                Já Pago / Sinal: {formatBRL(voucherOrder.paidAmount)} ({voucherOrder.paymentMethod})
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase text-slate-400">Saldo a Pagar no Embarque</p>
              <p className="font-mono font-bold text-xl text-amber-400">
                {formatBRL(voucherOrder.balanceDue)}
              </p>
            </div>
          </div>

          {voucherOrder.clientNotes && (
            <p className="text-[11px] text-slate-600 border-t border-slate-200 pt-3">
              <strong>Observações importantes:</strong> {voucherOrder.clientNotes}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
