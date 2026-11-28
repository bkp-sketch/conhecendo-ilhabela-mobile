'use client';

import React from 'react';
import { MessageCircle, Printer, Ship, X } from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { formatBRL, formatDateBR } from '@/lib/utils';

export function MirrorReceiptModal() {
  const { state, mirrorEntryId, setMirrorEntryId } = useErp();

  const entry = state.financialEntries.find((f) => f.id === mirrorEntryId) || null;
  if (!entry) return null;

  const isPaid = entry.status === 'Quitado';
  const situacaoText = isPaid ? 'Paga' : 'Em aberto';
  const titleLabel = entry.kind === 'Receita' ? 'CONTA A RECEBER' : 'CONTA A PAGAR';

  const waText = encodeURIComponent(
    `*ESPELHO ${titleLabel} — ${state.settings.tradeName.toUpperCase()}*\n` +
      `Cliente: ${entry.counterparty}\n` +
      `Parcela: ${entry.installmentLabel} · Vencimento: ${formatDateBR(entry.dueDate)}\n` +
      `Valor Parcela: ${formatBRL(entry.amount)}\n` +
      `Já Pago: ${formatBRL(entry.paidAmount)}\n` +
      `Saldo: ${formatBRL(entry.balanceDue)}\n` +
      `Situação: ${situacaoText} (${entry.paymentMethod})`
  );

  return (
    <div className="fixed inset-0 z-[55] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-3xl max-h-[94vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        <div className="no-print px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="font-heading font-bold text-sm">
            Espelho de {entry.kind === 'Receita' ? 'Conta a Receber' : 'Conta a Pagar'}
          </span>
          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/?text=${waText}`}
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#33AFDE] hover:bg-[#2399c7] text-white text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / Salvar PDF
            </button>
            <button
              type="button"
              onClick={() => setMirrorEntryId(null)}
              className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Documento espelho fiel aos PDFs reais do Tindo */}
        <div className="print-only-area p-8 bg-white text-slate-900 space-y-8 text-sm">
          {/* Cabeçalho */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-300 pb-5">
            <div className="flex items-center gap-4">
              <div className="w-36 h-16 rounded bg-slate-950 text-amber-300 flex flex-col items-center justify-center px-2 text-center border border-slate-800 shrink-0">
                <Ship className="w-5 h-5 text-emerald-400 mb-0.5" />
                <span className="font-heading font-extrabold text-[10px] leading-tight tracking-wide uppercase">
                  Conhecendo Ilhabela SP
                </span>
              </div>
              <div className="border-l-2 border-slate-900 pl-3 text-xs leading-relaxed">
                <p className="font-semibold">CNPJ: {state.settings.cnpj}</p>
                <p>CADASTUR: {state.settings.cadastur || '-'}</p>
                <p>{state.settings.address}</p>
                <p>Tel: {state.settings.phone}</p>
              </div>
            </div>
            <h2 className="font-heading font-normal text-2xl tracking-wide text-slate-900">
              {titleLabel}
            </h2>
          </div>

          {/* Corpo 2 colunas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
            <div className="sm:col-span-2 space-y-5">
              <div>
                <p className="text-xs text-slate-500">Cliente</p>
                <p className="font-bold text-lg text-slate-900">{entry.counterparty}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-500">Forma de pagamento</p>
                  <p className="font-bold text-sm mt-0.5">{entry.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-slate-500">Centro de custo</p>
                  <p className="font-bold text-sm mt-0.5">{entry.costCenter}</p>
                </div>
                <div>
                  <p className="text-slate-500">Situação pagamento</p>
                  <p className="font-bold text-sm mt-0.5">{situacaoText}</p>
                </div>
                <div>
                  <p className="text-slate-500">Parcela</p>
                  <p className="font-bold text-sm mt-0.5 font-mono">
                    {entry.installmentLabel.replace('º', '')}
                  </p>
                </div>
              </div>

              <div className="text-xs">
                <p className="text-slate-500">Observação</p>
                <p className="mt-0.5 text-slate-700">
                  {entry.notes || entry.description}
                </p>
              </div>
            </div>

            {/* 3 Cards laterais */}
            <div className="space-y-3">
              {[
                { label: 'Valor Parcela', val: formatBRL(entry.amount) },
                { label: 'Saldo', val: formatBRL(entry.balanceDue) },
                { label: 'Vencimento', val: formatDateBR(entry.dueDate) },
              ].map((card) => (
                <div
                  key={card.label}
                  className="rounded-md border border-slate-900 overflow-hidden text-center"
                >
                  <div className="bg-slate-200/80 py-1 text-xs font-medium text-slate-700 border-b border-slate-400">
                    {card.label}
                  </div>
                  <div className="py-2.5 font-mono font-bold text-base text-slate-900">
                    {card.val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rodapé: Detalhamento + Assinaturas */}
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end">
            <div className="text-xs space-y-1.5">
              <p className="font-semibold text-slate-700 pb-1">Detalhamento da parcela</p>
              <div className="flex justify-between">
                <span>Parcela</span>
                <span className="font-mono font-bold">{formatBRL(entry.amount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Juros</span>
                <span className="font-mono font-bold">{formatBRL(entry.interest)}</span>
              </div>
              <div className="flex justify-between">
                <span>Desconto</span>
                <span className="font-mono font-bold">{formatBRL(entry.discount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Pago</span>
                <span className="font-mono font-bold">{formatBRL(entry.paidAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-300 pt-1">
                <span>Saldo</span>
                <span className="font-mono font-bold">{formatBRL(entry.balanceDue)}</span>
              </div>
            </div>

            <div className="sm:col-span-2 grid grid-cols-2 gap-6 pt-8 text-xs">
              <div>
                <div className="border-t border-slate-900 pt-1.5 font-medium uppercase">
                  CONHECENDO ILHABELA
                </div>
              </div>
              <div>
                <div className="border-t border-slate-900 pt-1.5 font-medium truncate">
                  {entry.counterparty}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
