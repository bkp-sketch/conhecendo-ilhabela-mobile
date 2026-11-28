'use client';

import React, { useState } from 'react';
import { Building2, Plus, Ship, UserCheck, Users } from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { cn } from '@/lib/utils';

export default function CadastrosPage() {
  const { state, addVessel, addSeller, addPartner, addCustomer } = useErp();
  const [tab, setTab] = useState<'frota' | 'equipe' | 'parceiros' | 'clientes'>('frota');

  // Frota form
  const [vModel, setVModel] = useState('');
  const [vIdent, setVIdent] = useState('');
  const [vCode, setVCode] = useState('');
  const [vCap, setVCap] = useState(18);
  const [vCaptain, setVCaptain] = useState('');

  // Seller form
  const [sName, setSName] = useState('');
  const [sRole, setSRole] = useState('Consultora de Reservas');
  const [sEmail, setSEmail] = useState('');
  const [sComm, setSComm] = useState(8);

  // Partner form
  const [pName, setPName] = useState('');
  const [pCnpj, setPCnpj] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pComm, setPComm] = useState(15);

  // Customer form
  const [cName, setCName] = useState('');
  const [cCpf, setCCpf] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cHotel, setCHotel] = useState('');

  const handleAddVessel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vIdent.trim()) return;
    addVessel({
      type: 'Lancha',
      model: vModel || 'Lancha Náutica',
      identification: vIdent.trim(),
      plateOrCode: vCode || '03',
      capacity: vCap,
      captainName: vCaptain || 'A definir',
      status: 'Ativo',
    });
    setVModel('');
    setVIdent('');
    setVCode('');
    setVCaptain('');
  };

  const handleAddSeller = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    addSeller({
      name: sName.trim(),
      role: sRole,
      email: sEmail || 'vendedor@conhecendoilhabela.com.br',
      commissionPercent: sComm,
      status: 'Ativo',
    });
    setSName('');
    setSEmail('');
  };

  const handleAddPartner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) return;
    addPartner({
      name: pName.trim(),
      type: 'Hotel / Pousada',
      cnpj: pCnpj || 'Não informado',
      email: pEmail || 'parceiro@ilhabela.com.br',
      phone: '(12) 3896-0000',
      city: 'Ilhabela',
      state: 'SP',
      bankSummary: 'PIX CNPJ',
      commissionPercent: pComm,
      status: 'Ativo',
    });
    setPName('');
    setPCnpj('');
    setPEmail('');
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim()) return;
    addCustomer({
      name: cName.trim().toUpperCase(),
      cpf: cCpf || 'Não informado',
      rg: 'Não informado',
      email: 'cliente@email.com',
      phone: cPhone || '(11) 99999-0000',
      birthDate: '',
      city: 'Ilhabela',
      state: 'SP',
      hotel: cHotel || 'Não informado',
    });
    setCName('');
    setCCpf('');
    setCPhone('');
    setCHotel('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl tracking-tight flex items-center gap-2">
          <Users className="w-6 h-6 text-ocean-500" />
          Cadastros Estruturais · Frota, Equipe, Parceiros & Clientes
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Entidades reais migradas de /veiculo, /funcionario, /parceiro e /cliente do Tindo
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'frota', label: `Frota (${state.vessels.length})`, icon: Ship },
          { id: 'equipe', label: `Equipe & Vendedores (${state.sellers.length})`, icon: UserCheck },
          { id: 'parceiros', label: `Parceiros & Hotéis (${state.partners.length})`, icon: Building2 },
          { id: 'clientes', label: `Clientes (${state.customers.length})`, icon: Users },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={cn(
                'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer',
                tab === t.id
                  ? 'bg-ocean-500 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              )}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'frota' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddVessel}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <h3 className="font-heading font-bold text-base">Cadastrar Embarcação / Veículo</h3>
            <input
              type="text"
              required
              value={vIdent}
              onChange={(e) => setVIdent(e.target.value)}
              placeholder="Identificação (ex: Conhecendo Ilhabela 03)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={vModel}
              onChange={(e) => setVModel(e.target.value)}
              placeholder="Modelo (ex: Lancha CF 29 Pés)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={vCode}
                onChange={(e) => setVCode(e.target.value)}
                placeholder="Placa / Código (03)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
              <input
                type="number"
                value={vCap}
                onChange={(e) => setVCap(Number(e.target.value))}
                placeholder="Capacidade PAX"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <input
              type="text"
              value={vCaptain}
              onChange={(e) => setVCaptain(e.target.value)}
              placeholder="Comandante / Marinheiro"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Adicionar Embarcação
            </button>
          </form>

          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.vessels.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs px-2 py-0.5 rounded-md bg-ocean-500/15 text-ocean-500">
                    {v.type} · Cód {v.plateOrCode}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 text-[11px] font-semibold">
                    {v.status}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-base">{v.identification}</h3>
                <p className="text-xs text-slate-500">{v.model}</p>
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between text-xs">
                  <span>{v.captainName}</span>
                  <span className="font-mono font-bold">{v.capacity} PAX</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'equipe' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddSeller}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <h3 className="font-heading font-bold text-base">Cadastrar Vendedor / Funcionário</h3>
            <input
              type="text"
              required
              value={sName}
              onChange={(e) => setSName(e.target.value)}
              placeholder="Nome completo"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={sRole}
              onChange={(e) => setSRole(e.target.value)}
              placeholder="Cargo"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="email"
              value={sEmail}
              onChange={(e) => setSEmail(e.target.value)}
              placeholder="E-mail"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <div>
              <label className="block text-xs text-slate-500 mb-1">Comissão (%)</label>
              <input
                type="number"
                value={sComm}
                onChange={(e) => setSComm(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
            >
              Cadastrar Vendedor
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3">Nome</th>
                  <th className="px-4 py-3">Função</th>
                  <th className="px-4 py-3">Comissão</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.sellers.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-[11px] text-slate-500">{s.email}</p>
                    </td>
                    <td className="px-4 py-3">{s.role}</td>
                    <td className="px-4 py-3 font-mono font-bold">{s.commissionPercent}%</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 font-semibold">
                        {s.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'parceiros' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddPartner}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <h3 className="font-heading font-bold text-base">Cadastrar Parceiro / Pousada</h3>
            <input
              type="text"
              required
              value={pName}
              onChange={(e) => setPName(e.target.value)}
              placeholder="Razão Social / Nome Fantasia"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={pCnpj}
              onChange={(e) => setPCnpj(e.target.value)}
              placeholder="CNPJ"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            />
            <input
              type="email"
              value={pEmail}
              onChange={(e) => setPEmail(e.target.value)}
              placeholder="E-mail"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <div>
              <label className="block text-xs text-slate-500 mb-1">Repasse / Comissão (%)</label>
              <input
                type="number"
                value={pComm}
                onChange={(e) => setPComm(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
            >
              Salvar Parceiro
            </button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span className="font-semibold text-xs text-slate-700 dark:text-slate-300">
                  Parceiros Cadastrados com Login Próprio no Portal
                </span>
                <span className="text-[11px] text-ocean-500 font-mono">
                  {state.partners.length} parceiros credenciados
                </span>
              </div>
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800">
                  <tr>
                    <th className="px-4 py-3">Parceiro & Login</th>
                    <th className="px-4 py-3">Tipo</th>
                    <th className="px-4 py-3">Comissão</th>
                    <th className="px-4 py-3">Dados Bancários / PIX</th>
                    <th className="px-4 py-3 text-right">Acesso do Parceiro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {state.partners.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-[11px] text-slate-500 font-mono">Login: {p.email || `${p.name.toLowerCase().replace(/\s+/g, '')}@parceiro.com`}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px]">
                          {p.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono font-bold text-ocean-500">
                        {p.commissionPercent}%
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{p.bankSummary}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => alert(`Simulando Portal do Parceiro para "${p.name}".\n\nLogin: ${p.email || 'parceiro@email.com'}\nComissão comissionada: ${p.commissionPercent}%\n\nNo portal do parceiro, a pousada emite a OS em 2 cliques para o hóspede e o voucher sai com a marca d'água da pousada + Conhecendo Ilhabela!`)}
                          className="px-2.5 py-1 rounded-lg border border-ocean-500/40 text-ocean-500 hover:bg-ocean-500 hover:text-white font-medium text-xs transition-colors cursor-pointer"
                        >
                          Simular Portal
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Explicação didática de como funciona o Login do Parceiro */}
            <div className="rounded-2xl border border-ocean-500/30 bg-ocean-500/5 dark:bg-ocean-500/10 p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold text-ocean-600 dark:text-ocean-400">
                <Building2 className="w-4 h-4" />
                Como funciona o Login Próprio para Pousadas e Parceiros?
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Cada pousada, hotel ou agência parceira de Ilhabela recebe um login exclusivo (ex: <code>pousada@portinho.com.br</code>). Ao logar, a pousada tem acesso a uma interface simplificada:
              </p>
              <ul className="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-300">
                <li><strong>Emissão Expressa de Voucher:</strong> A recepcionista da pousada lança a reserva do hóspede direto na lancha da Conhecendo Ilhabela.</li>
                <li><strong>Comissão Automática:</strong> O sistema já aplica a comissão cadastrada (ex: 15% ou 20%) e lança no Contas a Pagar de comissões.</li>
                <li><strong>Sinal ou Faturado:</strong> O hóspede pode pagar o sinal de 50% via PIX na hora, ou a pousada pode faturar para acerto mensal.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'clientes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddCustomer}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
          >
            <h3 className="font-heading font-bold text-base">Cadastrar Cliente</h3>
            <input
              type="text"
              required
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              placeholder="Nome completo"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={cCpf}
              onChange={(e) => setCCpf(e.target.value)}
              placeholder="CPF"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-mono"
            />
            <input
              type="text"
              value={cPhone}
              onChange={(e) => setCPhone(e.target.value)}
              placeholder="WhatsApp"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <input
              type="text"
              value={cHotel}
              onChange={(e) => setCHotel(e.target.value)}
              placeholder="Hotel / Pousada"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
            >
              Cadastrar Cliente
            </button>
          </form>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">CPF</th>
                  <th className="px-4 py-3">Telefone</th>
                  <th className="px-4 py-3">Hospedagem</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {state.customers.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-semibold">{c.name}</td>
                    <td className="px-4 py-3 font-mono">{c.cpf}</td>
                    <td className="px-4 py-3">{c.phone}</td>
                    <td className="px-4 py-3">{c.hotel}</td>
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
