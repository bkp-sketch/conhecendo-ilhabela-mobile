'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Anchor,
  Bell,
  CalendarDays,
  Compass,
  FileText,
  Landmark,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Ship,
  Sun,
  Users,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useErp } from '@/context/ErpContext';
import { NewOrderModal } from '@/components/NewOrderModal';
import { VoucherModal } from '@/components/VoucherModal';
import { PaymentDrawer } from '@/components/PaymentDrawer';
import { MirrorReceiptModal } from '@/components/MirrorReceiptModal';
import { AiAssistantModal } from '@/components/AiAssistantModal';

const NAV_ITEMS = [
  { href: '/', label: 'Visão Geral & Painel', icon: LayoutDashboard },
  { href: '/ordens-servico', label: 'Ordens de Serviço', icon: FileText },
  { href: '/calendario', label: 'Calendário & Horários', icon: CalendarDays },
  { href: '/operacao', label: 'Operação & Embarque', icon: Anchor },
  { href: '/catalogo', label: 'Catálogo & Cupons', icon: Map },
  { href: '/cadastros', label: 'Frota, Equipe & Clientes', icon: Users },
  { href: '/financeiro', label: 'Financeiro & Open Finance', icon: Landmark },
  { href: '/configuracoes', label: 'Configurações & Docs', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    darkMode,
    toggleDarkMode,
    toasts,
    dismissToast,
    logout,
    markAllNotificationsRead,
    setNewOrderModalOpen,
  } = useErp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [aiModalOpen, setAiModalOpen] = useState(false);

  if (pathname === '/login') {
    return (
      <>
        {children}
        <ToastStack toasts={toasts} dismissToast={dismissToast} />
      </>
    );
  }

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearch.trim()) return;
    router.push(`/ordens-servico?q=${encodeURIComponent(globalSearch.trim())}`);
    setGlobalSearch('');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/95">
        <div className="h-16 px-4 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-cyan-500/30 shadow-sm shrink-0 bg-slate-950 flex items-center justify-center">
            <img
              src="/icon-ilhabela.png"
              alt="Ilhabela"
              className="w-full h-full object-contain p-0.5"
            />
          </div>
          <div className="min-w-0">
            <p className="font-heading font-bold text-sm tracking-tight truncate text-slate-900 dark:text-slate-100">
              Conhecendo Ilhabela
            </p>
            <p className="text-[11px] text-cyan-600 dark:text-cyan-400 font-medium">
              SISTEMA NÁUTICO ERP
            </p>
          </div>
        </div>

        <div className="p-3">
          <button
            type="button"
            onClick={() => setNewOrderModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-ocean-500 hover:bg-ocean-600 text-white font-medium text-sm shadow-sm shadow-ocean-500/20 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nova Ordem de Serviço
          </button>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  active
                    ? 'bg-ocean-500/12 text-ocean-600 dark:text-ocean-400 border border-ocean-500/25'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="rounded-xl bg-slate-100 dark:bg-slate-800/70 p-3 border border-slate-200/80 dark:border-slate-700/60">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <Compass className="w-3.5 h-3.5 text-ocean-500" />
              <span>Frota Ativa: {state.vessels.length} Lanchas</span>
            </div>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Capacidade total:{' '}
              {state.vessels.reduce((acc, v) => acc + v.capacity, 0)} passageiros
            </p>
          </div>
          <div className="flex items-center justify-between text-xs pt-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={cn(
                  'px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0',
                  state.currentUser.role === 'CEO' && 'bg-amber-500/20 text-amber-500 border border-amber-500/40',
                  state.currentUser.role === 'Colaborador' && 'bg-ocean-500/20 text-ocean-500 border border-ocean-500/40',
                  state.currentUser.role === 'Parceiro' && 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/40'
                )}
              >
                {state.currentUser.role}
              </span>
              <span className="font-semibold truncate text-slate-800 dark:text-slate-200">
                {state.currentUser.name.split(' ')[0]}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="inline-flex items-center gap-1 text-slate-500 hover:text-rose-500 transition-colors cursor-pointer shrink-0"
              title="Trocar usuário ou Sair"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col border-r border-slate-200 dark:border-slate-800 z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
              <span className="font-heading font-bold text-sm">Conhecendo Ilhabela</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setNewOrderModalOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-ocean-500 text-white text-sm font-medium"
              >
                <Plus className="w-4 h-4" />
                Nova Ordem de Serviço
              </button>
            </div>
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                      active
                        ? 'bg-ocean-500/15 text-ocean-500'
                        : 'text-slate-600 dark:text-slate-300'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="no-print sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3 lg:px-6 flex items-center justify-between gap-2 lg:gap-4">
          <div className="flex items-center gap-2 flex-1 max-w-xl">
            {/* Logo Mobile */}
            <div className="lg:hidden w-8 h-8 rounded-lg overflow-hidden border border-cyan-500/30 shrink-0 bg-slate-950 flex items-center justify-center">
              <img src="/icon-ilhabela.png" alt="Ilhabela" className="w-full h-full object-contain" />
            </div>
            <div className="lg:hidden min-w-0 mr-1">
              <p className="font-heading font-bold text-xs truncate">Ilhabela</p>
              <p className="text-[9px] text-cyan-500 font-semibold truncate">{state.currentUser.role}</p>
            </div>
            <form onSubmit={handleGlobalSearch} className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Buscar OS, voucher, cliente..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 focus:outline-none focus:ring-2 focus:ring-ocean-500/50"
              />
            </form>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setNewOrderModalOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-cyan-500 text-white font-bold text-xs flex items-center justify-center shadow-sm cursor-pointer"
              title="Nova Ordem de Serviço"
            >
              <Plus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500/15 via-sky-500/10 to-indigo-500/15 border border-cyan-500/40 text-cyan-600 dark:text-cyan-400 hover:border-cyan-500 font-semibold text-xs shadow-sm transition-all cursor-pointer"
              title="Abrir Concierge Náutico com IA (Google AI Studio / Gemini)"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-500 animate-pulse" />
              <span className="hidden sm:inline">IA Studio</span>
            </button>

            <Link
              href="/login"
              className={cn(
                'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all',
                state.currentUser.role === 'CEO' && 'bg-amber-500/10 border-amber-500/30 text-amber-500 hover:bg-amber-500/20',
                state.currentUser.role === 'Colaborador' && 'bg-ocean-500/10 border-ocean-500/30 text-ocean-500 hover:bg-ocean-500/20',
                state.currentUser.role === 'Parceiro' && 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
              )}
              title="Clique para alternar perfil (CEO / Colaborador / Parceiro)"
            >
              <span>{state.currentUser.role === 'CEO' ? '👑' : state.currentUser.role === 'Colaborador' ? '💼' : '🏨'}</span>
              <span>{state.currentUser.name.split(' ')[0]}</span>
              <span className="text-[10px] opacity-75 font-mono">({state.currentUser.role})</span>
            </Link>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              title={darkMode ? 'Mudar para Modo Claro (Tindo Ocean)' : 'Mudar para Modo Escuro Marítimo'}
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
                title="Notificações operacionais"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-ocean-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="font-heading font-semibold text-sm">
                      Notificações de Embarque
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs text-ocean-500 hover:underline cursor-pointer"
                    >
                      Marcar todas como lida
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {state.notifications.slice(0, 8).map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          'px-4 py-3 text-xs',
                          !n.read && 'bg-ocean-500/5'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {n.title}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600 dark:text-slate-400">{n.subtitle}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/login"
              className="hidden sm:flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Perfil / Trocar Conta"
            >
              <div className="w-6 h-6 rounded-lg bg-ocean-500 text-white text-xs font-bold flex items-center justify-center">
                F
              </div>
              <div className="text-left leading-tight">
                <p className="text-xs font-semibold">781 - Felipe</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">Ilhabela/SP</p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-4 lg:p-6 max-w-[1600px] w-full mx-auto pb-24 lg:pb-6">{children}</main>
      </div>

      {/* Bottom Navigation Bar (Mobile Nativo) */}
      <nav className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 px-1 py-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] shadow-lg">
        {[
          { href: '/', label: 'Painel', icon: LayoutDashboard },
          { href: '/ordens-servico', label: 'Ordens', icon: FileText },
          { href: '/operacao', label: 'Píer', icon: Anchor },
          { href: '/cadastros', label: 'Frota', icon: Ship },
          { href: '/financeiro', label: 'Financeiro', icon: Landmark },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[10px] font-semibold transition-all',
                active
                  ? 'text-cyan-500 bg-cyan-500/10 dark:text-cyan-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              )}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <NewOrderModal />
      <VoucherModal />
      <PaymentDrawer />
      <MirrorReceiptModal />
      <AiAssistantModal open={aiModalOpen} onClose={() => setAiModalOpen(false)} />
      <ToastStack toasts={toasts} dismissToast={dismissToast} />
    </div>
  );
}

function ToastStack({
  toasts,
  dismissToast,
}: {
  toasts: {
    id: string;
    type: 'success' | 'info' | 'warning' | 'error';
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  }[];
  dismissToast: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
    <div className="no-print fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            'flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm backdrop-blur-md',
            t.type === 'success' &&
              'bg-emerald-950/90 border-emerald-700/60 text-emerald-100',
            t.type === 'warning' &&
              'bg-amber-950/90 border-amber-700/60 text-amber-100',
            t.type === 'error' && 'bg-rose-950/90 border-rose-700/60 text-rose-100',
            t.type === 'info' && 'bg-slate-900/95 border-slate-700 text-slate-100'
          )}
        >
          {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
          {t.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
          {t.type === 'error' && <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />}
          {t.type === 'info' && <Info className="w-4 h-4 text-ocean-400 shrink-0" />}
          <span className="flex-1">{t.message}</span>
          {t.actionLabel && t.onAction && (
            <button
              type="button"
              onClick={() => {
                t.onAction?.();
                dismissToast(t.id);
              }}
              className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold text-white cursor-pointer shrink-0"
            >
              {t.actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
