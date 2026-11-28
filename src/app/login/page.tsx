'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  KeyRound,
  Lock,
  Mail,
  ShieldAlert,
  Ship,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useErp } from '@/context/ErpContext';
import { UserRole } from '@/types/erp';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginAsRole } = useErp();

  const [selectedRole, setSelectedRole] = useState<UserRole>('CEO');
  const [email, setEmail] = useState('conhecendoilhabela@gmail.com');
  const [password, setPassword] = useState('conhecendoilhabela');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    if (role === 'CEO') {
      setEmail('conhecendoilhabela@gmail.com');
      setPassword('conhecendoilhabela');
    } else if (role === 'Colaborador') {
      setEmail('luana@conhecendoilhabela.com.br');
      setPassword('123456');
    } else if (role === 'Parceiro') {
      setEmail('pousada@portinho.com.br');
      setPassword('123456');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(email, password, selectedRole)) {
      router.push('/');
    }
  };

  const handleQuickLogin = (role: UserRole) => {
    loginAsRole(role);
    router.push('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-950 text-slate-100">
      {/* Background Decorativo com ondas sutis e gradiente náutico */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-sky-900/25 via-slate-950 to-slate-950 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Card Principal */}
        <div className="rounded-3xl border border-slate-800/80 bg-slate-900/90 backdrop-blur-2xl p-6 sm:p-8 shadow-2xl shadow-sky-950/50 space-y-6">
          {/* Logo Oficial Centralizado */}
          <div className="text-center space-y-3">
            <div className="mx-auto w-24 h-24 relative rounded-2xl overflow-hidden border-2 border-cyan-500/30 shadow-lg shadow-cyan-500/20 bg-slate-950 flex items-center justify-center">
              <img
                src="/logo-conhecendo-ilhabela.jpg"
                alt="Conhecendo Ilhabela"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="font-heading font-bold text-2xl tracking-tight text-white flex items-center justify-center gap-2">
                Conhecendo Ilhabela
              </h1>
              <p className="text-xs text-cyan-400 font-medium tracking-wide">
                SISTEMA OPERACIONAL & ERP NÁUTICO
              </p>
            </div>
          </div>

          {/* Seletor de Perfil de Acesso */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-400 text-center">
              Selecione o seu Perfil de Acesso
            </label>
            <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl bg-slate-950/80 border border-slate-800">
              {[
                { id: 'CEO' as UserRole, label: 'CEO', icon: Crown, desc: 'Felipe' },
                { id: 'Colaborador' as UserRole, label: 'Equipe', icon: Users, desc: 'Píer / Vendas' },
                { id: 'Parceiro' as UserRole, label: 'Parceiro', icon: Building2, desc: 'Pousadas' },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = selectedRole === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleRoleSelect(tab.id)}
                    className={cn(
                      'py-2 px-1 rounded-xl text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-1',
                      active
                        ? 'bg-gradient-to-b from-ocean-500 to-ocean-600 text-white font-bold shadow-md shadow-ocean-500/25 border border-cyan-400/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs leading-none">{tab.label}</span>
                    <span className="text-[10px] opacity-75 font-normal leading-none">{tab.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Formulário de Login */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                E-mail ou Usuário
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 font-mono text-slate-200"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-400">Senha</label>
                {selectedRole === 'CEO' && (
                  <span className="text-[10px] text-cyan-400 font-mono">Senha simples: conhecendoilhabela</span>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500 text-slate-200"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-ocean-600 hover:from-cyan-400 hover:to-ocean-500 text-white font-semibold text-sm shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
            >
              Acessar como {selectedRole}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Botões de Acesso Rápido com 1 Clique */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <p className="text-[11px] font-semibold text-slate-400 text-center">
              Ou entre direto com 1 clique (Demonstração):
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('CEO')}
                className="py-1.5 px-2 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 text-[11px] font-semibold cursor-pointer text-center"
              >
                👑 Felipe (CEO)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('Colaborador')}
                className="py-1.5 px-2 rounded-xl border border-sky-500/40 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 text-[11px] font-semibold cursor-pointer text-center"
              >
                💼 Luana (Equipe)
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('Parceiro')}
                className="py-1.5 px-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 text-[11px] font-semibold cursor-pointer text-center"
              >
                🏨 Pousada
              </button>
            </div>
          </div>
        </div>

        {/* Rodapé institucional com Ilhabela */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 px-2">
          <span>Ilhabela · SP · Brasil</span>
          <span>Versão 2.0 (Next.js 15 + RBAC)</span>
        </div>
      </div>
    </div>
  );
}
