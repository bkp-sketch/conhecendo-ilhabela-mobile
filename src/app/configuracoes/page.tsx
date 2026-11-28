'use client';

import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Code2,
  Crown,
  Download,
  KeyRound,
  MessageSquare,
  RotateCcw,
  Save,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { cn } from '@/lib/utils';
import { AppUser, UserRole } from '@/types/erp';

const REVERSE_MAP = [
  {
    legacy: '/tindo/home.xhtml + /dashboard/painel.xhtml',
    modern: '/ (Visão Geral & Painel Executivo Didático)',
    notes: 'Contadores Hoje/Amanhã, recebíveis próximos, Top 10 passeios, perfil PAX e ranking de vendedores.',
  },
  {
    legacy: '/ordemservico/cadastro-ordem + /consulta-ordem',
    modern: '/ordens-servico + Modal Global Nova OS + VoucherModal',
    notes: 'Emissão de OS com cálculo automático ADT/CHD/INF/SEN/Privativo, cupom, regra de 50% de sinal e impressão de Voucher.',
  },
  {
    legacy: '/itinerario/cadastro/montar-itinerario + /passeio/consulta/consultar-agenda-passeio + /operacao/consulta-operacional/servicos',
    modern: '/operacao (Check-in Píer, Escala de Lanchas & Agenda)',
    notes: 'Check-in com alerta de saldo no píer, alocação nas 3 lanchas reais e Manifesto da Marinha.',
  },
  {
    legacy: '/passeio/cadastro + /consulta + /cupom',
    modern: '/catalogo',
    notes: 'Os 15 passeios e traslados reais da Conhecendo Ilhabela, toggle E-commerce e cupons.',
  },
  {
    legacy: '/veiculo + /funcionario + /parceiro + /cliente',
    modern: '/cadastros',
    notes: 'Frota real (Vitare 760, CF 29 Pés 01 e 02), vendedores, parceiros com login próprio e clientes.',
  },
  {
    legacy: '/financeiro/conta-a-receber + /conta-a-pagar + /conciliacao-bancaria + /contabilidade-comissoes',
    modern: '/financeiro',
    notes: 'Recebíveis, despesas, conciliação Open Finance C6 Bank e apuração de comissões.',
  },
  {
    legacy: '/gerenciamento-empresa/integracao-portais/mapeamento-produto.xhtml',
    modern: '/configuracoes (Integração de Portais De-Para)',
    notes: 'Mapeamento de produtos OTA (Civitatis, GetYourGuide, Tripadvisor, Decolar) para passeios da agência.',
  },
  {
    legacy: '/base-conhecimento/doc/tindo.xhtml',
    modern: '/configuracoes (Base de Conhecimento & POPs)',
    notes: 'Manuais didáticos operacionais: emissão de OS, regras de sinal/saldo no píer, conciliação e segurança náutica.',
  },
];

export default function ConfiguracoesPage() {
  const { state, updateSettings, resetDemoData, updateUserPermissions, addUser, switchUser } = useErp();
  const [tab, setTab] = useState<'empresa' | 'usuarios' | 'portais' | 'whatsapp' | 'baseconhecimento' | 'arquitetura'>('empresa');
  const [tradeName, setTradeName] = useState(state.settings.tradeName);
  const [cnpj, setCnpj] = useState(state.settings.cnpj);
  const [cadastur, setCadastur] = useState(state.settings.cadastur || '');
  const [address, setAddress] = useState(state.settings.address || '');
  const [pixKey, setPixKey] = useState(state.settings.pixKey);
  const [phone, setPhone] = useState(state.settings.phone);
  const [whatsappAuto, setWhatsappAuto] = useState(state.settings.whatsappAutoVoucher);
  const [ecommerceActive, setEcommerceActive] = useState(state.settings.ecommerceActive);

  // Formulário de Novo Usuário (Gerenciado pelo CEO)
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('Colaborador');

  // Portais De-Para
  const [portalMappings] = useState([
    { id: 'map-1', portal: 'Civitatis', extCode: 'CIV-ILHA-01', extName: 'Passeio de Barco à Praia dos Castelhanos', internalTour: 'Praia de Castelhanos de Lancha', status: 'Ativo' },
    { id: 'map-2', portal: 'Civitatis', extCode: 'CIV-ILHA-02', extName: 'Tour de Lancha Ilha das Cabras e Sul', internalTour: 'Ilha das Cabras e Praia da Fome', status: 'Ativo' },
    { id: 'map-3', portal: 'GetYourGuide', extCode: 'GYG-78829', extName: 'Ilhabela Speedboat Adventure - Bonete Beach', internalTour: 'Praia do Bonete de Lancha', status: 'Ativo' },
    { id: 'map-4', portal: 'Tripadvisor / Viator', extCode: 'TRIP-3921', extName: 'Full-Day Ilhabela Archipelago Boat Tour', internalTour: 'Volta à Ilha Completa', status: 'Ativo' },
    { id: 'map-5', portal: 'Decolar', extCode: 'DEC-ILH-008', extName: 'Passeio de Escuna / Lancha Praias do Norte', internalTour: 'Praia da Fome e Saco do Eustáquio', status: 'Ativo' },
  ]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      tradeName,
      cnpj,
      cadastur,
      address,
      pixKey,
      phone,
      whatsappAutoVoucher: whatsappAuto,
      ecommerceActive,
    });
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    addUser({
      code: `USR-${Math.floor(100 + Math.random() * 900)}`,
      name: newUserName.trim(),
      email: newUserEmail.trim().toLowerCase(),
      role: newUserRole,
      status: 'Ativo',
      permissions: {
        viewFinancialMetrics: newUserRole === 'CEO',
        allowRefundAndReversal: newUserRole === 'CEO',
        manageFleetAndVessels: newUserRole === 'CEO',
        manageCommissions: newUserRole === 'CEO',
        manageSystemSettings: newUserRole === 'CEO',
        manageUsers: newUserRole === 'CEO',
      },
    });
    setNewUserName('');
    setNewUserEmail('');
  };

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'conhecendo-ilhabela-tindo-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-ocean-500" />
          Configurações, Usuários & Permissões (RBAC)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Controle central de permissões do CEO Felipe, dados oficiais, De-Para de portais e WhatsApp
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'empresa', label: 'Dados da Agência & PIX' },
          { id: 'usuarios', label: '👑 Usuários & Permissões (CEO)' },
          { id: 'portais', label: 'Integração de Portais (De-Para)' },
          { id: 'whatsapp', label: 'Configuração de WhatsApp' },
          { id: 'baseconhecimento', label: 'Base de Conhecimento & POPs' },
          { id: 'arquitetura', label: 'Mapa de Engenharia Reversa' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors',
              tab === t.id
                ? 'bg-ocean-500 text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'empresa' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSave}
            className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <h2 className="font-heading font-bold text-base">Dados Cadastrais & Gateway PIX</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Nome Fantasia</label>
                <input
                  type="text"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">CNPJ Oficial (Sai no Espelho)</label>
                <input
                  type="text"
                  value={cnpj}
                  onChange={(e) => setCnpj(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">CADASTUR</label>
                <input
                  type="text"
                  value={cadastur}
                  onChange={(e) => setCadastur(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Chave PIX Recebedora</label>
                <input
                  type="text"
                  value={pixKey}
                  onChange={(e) => setPixKey(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-500 mb-1">Endereço Comercial Oficial</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={whatsappAuto}
                  onChange={(e) => setWhatsappAuto(e.target.checked)}
                />
                Envio automático de Voucher e Lembrete de Píer via WhatsApp
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={ecommerceActive}
                  onChange={(e) => setEcommerceActive(e.target.checked)}
                />
                Motor de E-commerce / Checkout Online ativo (Tindo Connect)
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Salvar Configurações
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-heading font-bold text-base">Manutenção da Base Local</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Todos os lançamentos são salvos localmente no navegador via{' '}
              <code className="font-mono">localStorage</code>.
            </p>
            <button
              type="button"
              onClick={handleExportBackup}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Exportar Backup JSON
            </button>
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl border border-amber-500/40 text-amber-500 hover:bg-amber-500/10 text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Restaurar Dados Originais
            </button>
          </div>
        </div>
      )}

      {/* Gestão de Usuários & Permissões (Gerenciado pelo CEO) */}
      {tab === 'usuarios' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Formulário Novo Login */}
            <form
              onSubmit={handleCreateUser}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-ocean-500" />
                <h3 className="font-heading font-bold text-base">Cadastrar Novo Usuário</h3>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Ex: Amanda Silva (Píer)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">E-mail / Login de Acesso</label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="usuario@conhecendoilhabela.com.br"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Função / Perfil</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                >
                  <option value="Colaborador">Colaborador (Operação / Vendas / Píer)</option>
                  <option value="Parceiro">Parceiro (Pousada / Hotel / Guia)</option>
                  <option value="CEO">CEO (Diretor Geral - Acesso Total)</option>
                </select>
              </div>
              <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-500">
                A senha padrão inicial para novos colaboradores/parceiros é: <code className="font-mono font-bold text-ocean-500">123456</code>.
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white font-semibold text-xs cursor-pointer shadow-sm"
              >
                Criar Acesso
              </button>
            </form>

            {/* Matriz de Permissões */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading font-bold text-base flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    Matriz de Permissões Gerenciada pelo CEO
                  </h3>
                  <p className="text-xs text-slate-500">
                    Clique nos interruptores para conceder ou revogar permissões em tempo real
                  </p>
                </div>
                <div className="text-xs font-mono px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-500 border border-amber-500/30">
                  Logado: 👑 {state.currentUser.name}
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {state.users.map((u) => {
                  const isCEO = u.role === 'CEO';
                  return (
                    <div
                      key={u.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm">{u.name}</span>
                            <span
                              className={cn(
                                'px-2 py-0.5 rounded-md text-[10px] font-bold',
                                u.role === 'CEO' && 'bg-amber-500/20 text-amber-500 border border-amber-500/40',
                                u.role === 'Colaborador' && 'bg-ocean-500/20 text-ocean-500 border border-ocean-500/40',
                                u.role === 'Parceiro' && 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/40'
                              )}
                            >
                              {u.role}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">{u.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => switchUser(u.id)}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium cursor-pointer"
                        >
                          Simular Sessão
                        </button>
                      </div>

                      {/* Toggles de Permissão */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs pt-1 border-t border-slate-200 dark:border-slate-700">
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-700/50">
                          <input
                            type="checkbox"
                            disabled={isCEO}
                            checked={u.permissions.viewFinancialMetrics}
                            onChange={(e) =>
                              updateUserPermissions(u.id, { viewFinancialMetrics: e.target.checked })
                            }
                          />
                          <span>Ver Faturamento & Caixa</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-700/50">
                          <input
                            type="checkbox"
                            disabled={isCEO}
                            checked={u.permissions.allowRefundAndReversal}
                            onChange={(e) =>
                              updateUserPermissions(u.id, { allowRefundAndReversal: e.target.checked })
                            }
                          />
                          <span>Desfazer Baixa / Estorno</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-700/50">
                          <input
                            type="checkbox"
                            disabled={isCEO}
                            checked={u.permissions.manageFleetAndVessels}
                            onChange={(e) =>
                              updateUserPermissions(u.id, { manageFleetAndVessels: e.target.checked })
                            }
                          />
                          <span>Editar Frota / Lanchas</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-700/50">
                          <input
                            type="checkbox"
                            disabled={isCEO}
                            checked={u.permissions.manageCommissions}
                            onChange={(e) =>
                              updateUserPermissions(u.id, { manageCommissions: e.target.checked })
                            }
                          />
                          <span>Ajustar % Comissões</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-700/50">
                          <input
                            type="checkbox"
                            disabled={isCEO}
                            checked={u.permissions.manageSystemSettings}
                            onChange={(e) =>
                              updateUserPermissions(u.id, { manageSystemSettings: e.target.checked })
                            }
                          />
                          <span>Alterar PIX / Configurações</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer p-1.5 rounded hover:bg-slate-200/50 dark:hover:bg-slate-700/50">
                          <input
                            type="checkbox"
                            disabled={isCEO}
                            checked={u.permissions.manageUsers}
                            onChange={(e) =>
                              updateUserPermissions(u.id, { manageUsers: e.target.checked })
                            }
                          />
                          <span>Criar Novos Logins</span>
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mapeamento de Portais (De-Para) */}
      {tab === 'portais' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-heading font-bold text-lg">Integrações — Vínculo de Produtos (Portais OTA)</h2>
                <p className="text-xs text-slate-500">
                  Correspondência exata da rota legada <code>/gerenciamento-empresa/integracao-portais/mapeamento-produto.xhtml</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => alert('Para adicionar um novo portal ou produto externo, informe o Código Externo fornecido pela OTA (ex: GetYourGuide ou Civitatis) e vincule ao passeio de Ilhabela.')}
                className="px-3 py-2 rounded-xl bg-ocean-500 text-white text-xs font-semibold cursor-pointer"
              >
                + Novo Mapeamento
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3">Portal (Canal)</th>
                    <th className="px-4 py-3">Código Externo</th>
                    <th className="px-4 py-3">Nome Externo no Portal</th>
                    <th className="px-4 py-3">Produto Conhecendo Ilhabela (Alvo)</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {portalMappings.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3 font-semibold text-ocean-500">{row.portal}</td>
                      <td className="px-4 py-3 font-mono text-[11px]">{row.extCode}</td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{row.extName}</td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">{row.internalTour}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 font-semibold text-[11px]">
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => alert(`Sincronização do portal ${row.portal} ativa. As reservas que caírem com o código ${row.extCode} cairão automaticamente na lancha de ${row.internalTour}.`)}
                          className="text-xs text-ocean-500 hover:underline"
                        >
                          Testar Webhook
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-4 text-xs space-y-2">
              <p className="font-semibold text-slate-800 dark:text-slate-200">Como funciona o Gateway de Portais Internacionais?</p>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Quando um turista compra pelo <strong>Civitatis</strong>, <strong>GetYourGuide</strong> ou <strong>Tripadvisor</strong>, o portal dispara um <em>Webhook</em> em tempo real para a nossa API contendo os dados do passageiro, a data do passeio e a quantidade de PAX. O ERP lê o <strong>Código Externo</strong>, encontra o passeio correspondente da Conhecendo Ilhabela, reserva o assento na lancha e gera a Ordem de Serviço com o tipo faturado para acerto com a OTA.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Configuração de WhatsApp */}
      {tab === 'whatsapp' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="font-heading font-bold text-base">Instância WhatsApp Conectada</h3>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-2">
                <p><strong>Número Oficial:</strong> (12) 99611-0768</p>
                <p><strong>Nome da Sessão:</strong> Conhecendo Ilhabela - Atendimento</p>
                <p><strong>API Driver:</strong> Evolution API / Meta Cloud API</p>
                <p><strong>Status:</strong> <span className="text-emerald-500 font-semibold">Online & Monitorando</span></p>
              </div>
              <button
                type="button"
                onClick={() => alert('Sessão reautenticada com sucesso! O número (12) 99611-0768 está apto para disparos automáticos.')}
                className="w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Reconectar QR Code
              </button>
            </div>

            <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <h3 className="font-heading font-bold text-base">Régua de Disparos Automáticos</h3>
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-semibold text-ocean-500">
                    <span>1. Cobrança de Sinal PIX (50%)</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[10px]">Ativo</span>
                  </div>
                  <p className="text-slate-500">Disparado no exato instante em que a OS é criada no sistema.</p>
                  <p className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    &quot;Olá {`{cliente}`}! Sua pré-reserva para {`{passeio}`} em {`{data}`} está registrada. Para confirmar seu embarque, pague o sinal de {`{valor_sinal}`} via PIX: {`{chave_pix_copia_cola}`}. O saldo restante será pago no píer!&quot;
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-semibold text-ocean-500">
                    <span>2. Confirmação & Voucher em PDF</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[10px]">Ativo</span>
                  </div>
                  <p className="text-slate-500">Disparado automaticamente assim que o Webhook do PIX confirma o pagamento do sinal.</p>
                  <p className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    &quot;Parabéns {`{cliente}`}! Seu sinal de 50% foi recebido. Segue anexo o seu Voucher oficial #{`{voucher}`}. Saldo a pagar no embarque: {`{saldo_pier}`}. Nos vemos no píer às {`{horario}`}!&quot;
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-semibold text-ocean-500">
                    <span>3. Lembrete de Véspera (Às 18:00 do dia anterior)</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[10px]">Ativo</span>
                  </div>
                  <p className="text-slate-500">Dispara orientações do tempo, o que levar (protetor, toalha) e mapa do píer.</p>
                  <p className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                    &quot;Oi {`{cliente}`}, amanhã é dia de navegar! 🌊 Saída às {`{horario}`} no {`{local_embarque}`}. Link do píer no Google Maps: {`{link_maps}`}. Lembre-se de levar toalha e protetor solar!&quot;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Base de Conhecimento Tindo & POPs */}
      {tab === 'baseconhecimento' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div>
            <h2 className="font-heading font-bold text-lg">Base de Conhecimento & Procedimentos Operacionais Padrão (POP)</h2>
            <p className="text-xs text-slate-500">
              Espelho didático da rota legada <code>/base-conhecimento/doc/tindo.xhtml</code> adaptado para a rotina da Conhecendo Ilhabela
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {[
              {
                title: '1. Emissão de Ordem de Serviço & Sinal',
                badge: 'Vendas',
                desc: 'Como lançar novos passageiros, calcular categorias (Adulto, Criança, Infantil, Sênior) e aplicar a regra de 50% de sinal sem dar a OS como quitada.',
              },
              {
                title: '2. Check-in de Embarque no Píer',
                badge: 'Operação',
                desc: 'Procedimento da recepcionista no píer: identificação do passageiro, cobrança do saldo devedor restante da 2ª parcela e marcação de "Embarcado".',
              },
              {
                title: '3. Escala Náutica & Lotação da Marinha',
                badge: 'Náutico',
                desc: 'Alocação nas 3 lanchas (Vitare 760, CF 29 Pés 01 e 02), limites de capacidade de cada embarcação e geração do Manifesto de Embarque da Capitania dos Portos.',
              },
              {
                title: '4. Estorno Auditável & Desfazer Baixa',
                badge: 'Financeiro',
                desc: 'O que fazer se um título for baixado por engano ou se o cliente cancelar: uso do botão de cédula azul e estorno com registro de operador e data.',
              },
              {
                title: '5. Conciliação Automática Open Finance C6',
                badge: 'Caixa',
                desc: 'Como bater os pagamentos PIX recebidos na conta da agência com as parcelas de sinal emitidas pelos vendedores no balcão.',
              },
              {
                title: '6. Protocolo de Mau Tempo & Reagendamento',
                badge: 'Segurança',
                desc: 'Condições de maré alta e vento sudoeste no canal de Ilhabela: reagendamento sem custo para o turista ou emissão de carta de crédito / estorno.',
              },
            ].map((card) => (
              <div key={card.title} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <span className="px-2 py-0.5 rounded bg-ocean-500/15 text-ocean-500 text-[10px] font-semibold">
                  {card.badge}
                </span>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100">{card.title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mapa de Engenharia Reversa */}
      {tab === 'arquitetura' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2">
            <Code2 className="w-4 h-4 text-ocean-500" />
            <h2 className="font-heading font-bold text-base">
              De-Para Completo: Tindo Legado (JSF / PrimeFaces) → Nossa Versão Next.js
            </h2>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800">
              <tr>
                <th className="px-4 py-3">Rotas Originais (app.tindo.com.br)</th>
                <th className="px-4 py-3">Módulo Modernizado (Localhost)</th>
                <th className="px-4 py-3">Escopo Reconstruído</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {REVERSE_MAP.map((row) => (
                <tr key={row.modern}>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-500">{row.legacy}</td>
                  <td className="px-4 py-3 font-mono font-bold text-ocean-500">{row.modern}</td>
                  <td className="px-4 py-3">{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
