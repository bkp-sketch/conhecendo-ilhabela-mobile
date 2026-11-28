'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AgencySettings,
  AppUser,
  BankStatementItem,
  BoatSchedule,
  BoardingStatus,
  Coupon,
  Customer,
  ErpState,
  FinancialEntry,
  OrderStatus,
  Partner,
  PaymentMethod,
  PaymentMovement,
  Seller,
  ServiceOrder,
  TourItem,
  UserPermissions,
  UserRole,
  Vessel,
} from '@/types/erp';
import { buildInitialErpState } from '@/data/seed';
import { generateNextOsCode, getTodayISO } from '@/lib/utils';

const STORAGE_KEY = 'ilhabela_tindo_erp_v1';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ErpContextValue {
  state: ErpState;
  hydrated: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  toasts: ToastMessage[];
  notify: (
    message: string,
    type?: ToastMessage['type'],
    action?: { label: string; onClick: () => void }
  ) => void;
  dismissToast: (id: string) => void;
  // Auth & RBAC
  login: (email: string, password: string, role?: UserRole) => boolean;
  loginAsRole: (role: UserRole) => void;
  switchUser: (userId: string) => void;
  updateUserPermissions: (userId: string, perms: Partial<UserPermissions>) => void;
  addUser: (user: Omit<AppUser, 'id'>) => void;
  logout: () => void;
  // Orders
  createOrder: (
    orderInput: Omit<ServiceOrder, 'id' | 'osCode' | 'voucherNumber' | 'saleDate'>
  ) => ServiceOrder;
  updateOrderBoarding: (orderId: string, status: BoardingStatus) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  settleOrderBalance: (orderId: string, method: PaymentMethod, bankAccount: string) => void;
  undoSettleOrderBalance: (orderId: string) => void;
  assignOrderToSchedule: (orderId: string, scheduleId: string, vesselId: string) => void;
  // Schedules
  createSchedule: (input: Omit<BoatSchedule, 'id' | 'code'>) => void;
  updateScheduleStatus: (scheduleId: string, status: BoatSchedule['status']) => void;
  // Catalog & Coupons
  addTour: (tour: Omit<TourItem, 'id'>) => void;
  toggleTourEcommerce: (tourId: string) => void;
  toggleTourStatus: (tourId: string) => void;
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => void;
  // Entities
  addVessel: (vessel: Omit<Vessel, 'id'>) => void;
  addSeller: (seller: Omit<Seller, 'id'>) => void;
  addPartner: (partner: Omit<Partner, 'id'>) => void;
  addCustomer: (customer: Omit<Customer, 'id' | 'totalOrders'>) => void;
  // Financial & Open Finance
  addFinancialEntry: (entry: Omit<FinancialEntry, 'id'>) => void;
  settleFinancialEntry: (entryId: string, method: PaymentMethod, bankAccount: string) => void;
  undoSettleFinancialEntry: (entryId: string) => void;
  registerEntryPayment: (
    entryId: string,
    payload: {
      amount: number;
      interest: number;
      discount: number;
      date: string;
      paymentMethod: PaymentMethod;
      bankAccount: string;
      cashierName: string;
      notes?: string;
      foreignCurrency?: { code: 'USD' | 'EUR'; amount: number; rate: number };
    }
  ) => void;
  reverseEntryMovement: (entryId: string, movementId: string) => void;
  reconcileStatementWithEntry: (statementId: string, entryId: string) => void;
  // Notifications & Settings
  markAllNotificationsRead: () => void;
  updateSettings: (partial: Partial<AgencySettings>) => void;
  resetDemoData: () => void;
  // Quick modals
  newOrderModalOpen: boolean;
  setNewOrderModalOpen: (open: boolean) => void;
  orderDraft: { serviceDate?: string; tourId?: string; departureTime?: string } | null;
  setOrderDraft: (draft: { serviceDate?: string; tourId?: string; departureTime?: string } | null) => void;
  openNewOrderWithDraft: (draft: { serviceDate?: string; tourId?: string; departureTime?: string }) => void;
  voucherOrder: ServiceOrder | null;
  setVoucherOrder: (order: ServiceOrder | null) => void;
  paymentDrawerEntryId: string | null;
  setPaymentDrawerEntryId: (id: string | null) => void;
  mirrorEntryId: string | null;
  setMirrorEntryId: (id: string | null) => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export function ErpProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ErpState>(() => ({
    ...buildInitialErpState(),
    isAuthenticated: true,
  }));
  const [hydrated, setHydrated] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [newOrderModalOpen, setNewOrderModalOpen] = useState(false);
  const [orderDraft, setOrderDraft] = useState<{
    serviceDate?: string;
    tourId?: string;
    departureTime?: string;
  } | null>(null);
  const [voucherOrder, setVoucherOrder] = useState<ServiceOrder | null>(null);

  const openNewOrderWithDraft = (draft: {
    serviceDate?: string;
    tourId?: string;
    departureTime?: string;
  }) => {
    setOrderDraft(draft);
    setNewOrderModalOpen(true);
  };
  const [paymentDrawerEntryId, setPaymentDrawerEntryId] = useState<string | null>(null);
  const [mirrorEntryId, setMirrorEntryId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ErpState;
        if (parsed && Array.isArray(parsed.tours) && Array.isArray(parsed.orders)) {
          const fresh = buildInitialErpState();
          const migratedEntries = (parsed.financialEntries || []).map((f) => {
            const paidAmount =
              typeof f.paidAmount === 'number'
                ? f.paidAmount
                : Math.max(0, (f.amount || 0) - (f.balanceDue || 0));
            return {
              ...f,
              paidAmount,
              movements: Array.isArray(f.movements) ? f.movements : [],
            };
          });
          setState({
            ...parsed,
            financialEntries: migratedEntries,
            settings: {
              ...fresh.settings,
              ...parsed.settings,
              cnpj:
                parsed.settings?.cnpj === '32.450.890/0001-12'
                  ? fresh.settings.cnpj
                  : parsed.settings?.cnpj || fresh.settings.cnpj,
              address: parsed.settings?.address || fresh.settings.address,
              cadastur: parsed.settings?.cadastur || fresh.settings.cadastur,
            },
          });
        }
      }
      const savedTheme = localStorage.getItem('ilhabela_tindo_theme');
      if (savedTheme === 'light') {
        setDarkMode(false);
        document.documentElement.classList.remove('dark');
      } else {
        setDarkMode(true);
        document.documentElement.classList.add('dark');
      }
    } catch {
      // fallback para seed inicial
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state, hydrated]);

  const notify = (
    message: string,
    type: ToastMessage['type'] = 'success',
    action?: { label: string; onClick: () => void }
  ) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [
      ...prev,
      { id, type, message, actionLabel: action?.label, onAction: action?.onClick },
    ]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, action ? 7000 : 4000);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('ilhabela_tindo_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('ilhabela_tindo_theme', 'light');
      }
      return next;
    });
  };

  const login = (email: string, password: string, role?: UserRole): boolean => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    // 1. Acesso do CEO (Felipe)
    if (
      (cleanEmail === 'conhecendoilhabela@gmail.com' || cleanEmail === 'felipe' || cleanEmail === 'ceo' || role === 'CEO') &&
      (cleanPass === 'conhecendoilhabela' || cleanPass === 'conhcendoilhabela' || cleanPass === '12345678')
    ) {
      const ceoUser = state.users.find((u) => u.role === 'CEO') || {
        id: 'usr-781',
        code: '781',
        name: 'Felipe Luiz de Oliveira Lima',
        email: 'conhecendoilhabela@gmail.com',
        role: 'CEO' as UserRole,
        status: 'Ativo' as const,
        permissions: {
          viewFinancialMetrics: true,
          allowRefundAndReversal: true,
          manageFleetAndVessels: true,
          manageCommissions: true,
          manageSystemSettings: true,
          manageUsers: true,
        },
      };
      setState((prev) => ({ ...prev, isAuthenticated: true, currentUser: ceoUser }));
      notify('Sessão iniciada como CEO (Felipe) · Acesso Total');
      return true;
    }

    // 2. Acesso de Colaborador (Luana, Leonardo, Balcão/Píer)
    if (
      cleanEmail.includes('colaborador') ||
      cleanEmail.includes('luana') ||
      cleanEmail.includes('leonardo') ||
      role === 'Colaborador'
    ) {
      if (cleanPass === '123456' || cleanPass === 'colaborador' || cleanPass === '12345678') {
        const colabUser = state.users.find((u) => u.role === 'Colaborador') || {
          id: 'usr-luana',
          code: 'COL-01',
          name: 'Luana (Operação & Vendas)',
          email: 'luana@conhecendoilhabela.com.br',
          role: 'Colaborador' as UserRole,
          status: 'Ativo' as const,
          permissions: {
            viewFinancialMetrics: false,
            allowRefundAndReversal: false,
            manageFleetAndVessels: false,
            manageCommissions: false,
            manageSystemSettings: false,
            manageUsers: false,
          },
        };
        setState((prev) => ({ ...prev, isAuthenticated: true, currentUser: colabUser }));
        notify('Sessão iniciada como Colaborador (Operação / Píer)');
        return true;
      }
    }

    // 3. Acesso de Parceiro (Pousadas / Hotéis de Ilhabela)
    if (
      cleanEmail.includes('pousada') ||
      cleanEmail.includes('hotel') ||
      cleanEmail.includes('parceiro') ||
      role === 'Parceiro'
    ) {
      if (cleanPass === '123456' || cleanPass === 'parceiro' || cleanPass === '12345678') {
        const partnerUser = state.users.find((u) => u.role === 'Parceiro') || {
          id: 'usr-pousada-portinho',
          code: 'PRT-01',
          name: 'Pousada do Portinho (Recepção)',
          email: 'pousada@portinho.com.br',
          role: 'Parceiro' as UserRole,
          partnerId: 'prt-1',
          status: 'Ativo' as const,
          permissions: {
            viewFinancialMetrics: false,
            allowRefundAndReversal: false,
            manageFleetAndVessels: false,
            manageCommissions: false,
            manageSystemSettings: false,
            manageUsers: false,
          },
        };
        setState((prev) => ({ ...prev, isAuthenticated: true, currentUser: partnerUser }));
        notify('Sessão iniciada no Portal do Parceiro (Pousada do Portinho)');
        return true;
      }
    }

    notify('Credenciais inválidas. Para CEO use senha "conhecendoilhabela".', 'error');
    return false;
  };

  const loginAsRole = (role: UserRole) => {
    const targetUser = state.users.find((u) => u.role === role);
    if (!targetUser) return;
    setState((prev) => ({ ...prev, isAuthenticated: true, currentUser: targetUser }));
    notify(`Perfil alternado para ${targetUser.name} (${role})`);
  };

  const switchUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    setState((prev) => ({ ...prev, currentUser: target }));
    notify(`Usuário ativo: ${target.name} (${target.role})`);
  };

  const updateUserPermissions = (userId: string, perms: Partial<UserPermissions>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, permissions: { ...u.permissions, ...perms } } : u
      ),
      currentUser:
        prev.currentUser.id === userId
          ? { ...prev.currentUser, permissions: { ...prev.currentUser.permissions, ...perms } }
          : prev.currentUser,
    }));
    notify('Permissões do usuário atualizadas com sucesso pelo CEO!');
  };

  const addUser = (newUser: Omit<AppUser, 'id'>) => {
    const user: AppUser = {
      ...newUser,
      id: `usr-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      users: [...prev.users, user],
    }));
    notify(`Novo login criado para "${user.name}" (${user.role})!`);
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
    notify('Sessão encerrada com segurança', 'info');
  };

  const createOrder: ErpContextValue['createOrder'] = (orderInput) => {
    const osCode = generateNextOsCode(state.orders.map((o) => o.osCode));
    const today = getTodayISO();
    const newOrder: ServiceOrder = {
      ...orderInput,
      id: `ord-${Date.now()}`,
      osCode,
      voucherNumber: `VCH-${osCode}`,
      saleDate: today,
    };

    const newFinEntries: FinancialEntry[] = [];
    if (newOrder.paidAmount > 0) {
      newFinEntries.push({
        id: `fin-${Date.now()}-1`,
        kind: 'Receita',
        description: `${newOrder.customerName} — OS ${osCode} (1ª Parc: Sinal de Reserva)`,
        counterparty: newOrder.customerName,
        osCode,
        sellerName: newOrder.sellerName,
        installmentLabel: newOrder.balanceDue > 0 ? '1ª Parc (Sinal)' : 'Única (100% Quitado)',
        bankAccount: state.bankAccounts[0],
        costCenter: 'Agência operacional',
        category: 'Venda de Passeios',
        paymentMethod: newOrder.paymentMethod,
        dueDate: today,
        paidDate: today,
        amount: newOrder.paidAmount,
        interest: 0,
        discount: 0,
        paidAmount: newOrder.paidAmount,
        balanceDue: 0,
        status: 'Quitado',
        reconciled: false,
        movements: [
          {
            id: `mov-${Date.now()}-1`,
            type: 'Pagamento',
            date: today,
            amount: newOrder.paidAmount,
            paymentMethod: newOrder.paymentMethod,
            bankAccount: state.bankAccounts[0],
            cashierName: newOrder.sellerName,
            operatorName: state.currentUser.name,
            notes: 'Sinal recebido via PIX / Webhook / Balcão',
          },
        ],
      });
    }
    if (newOrder.balanceDue > 0) {
      newFinEntries.push({
        id: `fin-${Date.now()}-2`,
        kind: 'Receita',
        description: `${newOrder.customerName} — OS ${osCode} (2ª Parc: Saldo Embarque no Píer)`,
        counterparty: newOrder.customerName,
        osCode,
        sellerName: newOrder.sellerName,
        installmentLabel: newOrder.paidAmount > 0 ? '2ª Parc (Saldo Píer)' : '1ª Parc (Integral)',
        bankAccount: state.bankAccounts[0],
        costCenter: 'Agência operacional',
        category: 'Venda de Passeios',
        paymentMethod: newOrder.paymentMethod,
        dueDate: newOrder.serviceDate,
        amount: newOrder.balanceDue,
        interest: 0,
        discount: 0,
        paidAmount: 0,
        balanceDue: newOrder.balanceDue,
        status: 'Em aberto',
        reconciled: false,
        movements: [],
      });
    }

    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      financialEntries: [...newFinEntries, ...prev.financialEntries],
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: 'Nova Ordem de Serviço emitida',
          subtitle: `OS ${osCode} · ${newOrder.customerName} (${newOrder.tourName})`,
          timestamp: `${today} agora`,
          read: false,
          osCode,
        },
        ...prev.notifications,
      ],
    }));
    notify(`OS ${osCode} e Voucher ${newOrder.voucherNumber} gerados com sucesso!`);
    return newOrder;
  };

  const updateOrderBoarding = (orderId: string, status: BoardingStatus) => {
    const target = state.orders.find((o) => o.id === orderId);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, boardingStatus: status } : o)),
      notifications: target
        ? [
            {
              id: `not-${Date.now()}`,
              title: status === 'Embarcado' ? 'Confirmação de embarque' : `Status: ${status}`,
              subtitle: `Controle de embarque · OS ${target.osCode} (${target.customerName})`,
              timestamp: `${getTodayISO()} agora`,
              read: false,
              osCode: target.osCode,
            },
            ...prev.notifications,
          ]
        : prev.notifications,
    }));
    notify(
      status === 'Embarcado'
        ? `Embarque confirmado para ${target?.customerName ?? 'reserva'}`
        : `Status atualizado para ${status}`,
      status === 'Não compareceu' ? 'warning' : 'success'
    );
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, orderStatus: status } : o)),
    }));
    notify(`Ordem de Serviço marcada como ${status}`, status === 'Cancelada' ? 'warning' : 'info');
  };

  const settleOrderBalance = (orderId: string, method: PaymentMethod, bankAccount: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    if (!target) return;
    const today = getTodayISO();
    const settledAmount = target.balanceDue;

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paidAmount: o.paidAmount + o.balanceDue,
              balanceDue: 0,
              paymentMethod: method,
            }
          : o
      ),
      financialEntries: prev.financialEntries.map((f) =>
        f.osCode === target.osCode && f.status !== 'Quitado'
          ? {
              ...f,
              balanceDue: 0,
              status: 'Quitado',
              paidDate: today,
              paymentMethod: method,
              bankAccount,
            }
          : f
      ),
    }));
    notify(
      `Saldo da OS ${target.osCode} quitado via ${method}!`,
      'success',
      settledAmount > 0
        ? { label: 'Desfazer', onClick: () => undoSettleOrderBalance(orderId) }
        : undefined
    );
  };

  const undoSettleOrderBalance = (orderId: string) => {
    const target = state.orders.find((o) => o.id === orderId);
    if (!target) return;
    const today = getTodayISO();
    const netTotal = Math.max(0, target.grossAmount - target.discountAmount);
    const matchingEntryIds = new Set(
      state.financialEntries
        .filter((f) => f.osCode === target.osCode && f.status === 'Quitado')
        .map((f) => f.id)
    );

    const restoredOpen = state.financialEntries
      .filter((f) => f.osCode === target.osCode)
      .reduce((acc, f) => acc + f.amount, 0);
    const nextBalance = restoredOpen > 0 ? Math.min(netTotal, restoredOpen) : netTotal;

    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paidAmount: Math.max(0, netTotal - nextBalance),
              balanceDue: nextBalance,
            }
          : o
      ),
      financialEntries: prev.financialEntries.map((f) =>
        f.osCode === target.osCode && f.status === 'Quitado'
          ? {
              ...f,
              balanceDue: f.amount,
              status: 'Em aberto',
              paidDate: undefined,
              reconciled: false,
            }
          : f
      ),
      bankStatements: prev.bankStatements.map((s) =>
        s.matchedEntryId && matchingEntryIds.has(s.matchedEntryId)
          ? { ...s, reconciled: false, matchedEntryId: undefined }
          : s
      ),
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: 'Estorno de baixa financeira',
          subtitle: `OS ${target.osCode} (${target.customerName}) retornou para Em aberto`,
          timestamp: `${today} agora`,
          read: false,
          osCode: target.osCode,
        },
        ...prev.notifications,
      ],
    }));
    notify(`Baixa da OS ${target.osCode} desfeita! Título retornou para Em aberto.`, 'info');
  };

  const assignOrderToSchedule = (orderId: string, scheduleId: string, vesselId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, scheduleId, vesselId } : o)),
    }));
    notify('Reserva alocada na embarcação com sucesso!');
  };

  const createSchedule: ErpContextValue['createSchedule'] = (input) => {
    const code = `AG-${9046 + state.schedules.length}`;
    setState((prev) => ({
      ...prev,
      schedules: [{ ...input, id: `sch-${Date.now()}`, code }, ...prev.schedules],
    }));
    notify(`Saída ${code} aberta na agenda (${input.tourName})`);
  };

  const updateScheduleStatus = (scheduleId: string, status: BoatSchedule['status']) => {
    setState((prev) => ({
      ...prev,
      schedules: prev.schedules.map((s) => (s.id === scheduleId ? { ...s, status } : s)),
    }));
    notify(`Status da saída alterado para ${status}`, 'info');
  };

  const addTour: ErpContextValue['addTour'] = (tour) => {
    setState((prev) => ({
      ...prev,
      tours: [{ ...tour, id: `tour-${Date.now()}` }, ...prev.tours],
    }));
    notify(`Passeio "${tour.name}" cadastrado no catálogo`);
  };

  const toggleTourEcommerce = (tourId: string) => {
    setState((prev) => ({
      ...prev,
      tours: prev.tours.map((t) =>
        t.id === tourId ? { ...t, ecommerceEnabled: !t.ecommerceEnabled } : t
      ),
    }));
    notify('Visibilidade no E-commerce atualizada', 'info');
  };

  const toggleTourStatus = (tourId: string) => {
    setState((prev) => ({
      ...prev,
      tours: prev.tours.map((t) =>
        t.id === tourId ? { ...t, status: t.status === 'Ativo' ? 'Inativo' : 'Ativo' } : t
      ),
    }));
    notify('Status do passeio atualizado', 'info');
  };

  const addCoupon: ErpContextValue['addCoupon'] = (coupon) => {
    setState((prev) => ({
      ...prev,
      coupons: [{ ...coupon, id: `cup-${Date.now()}`, usedCount: 0 }, ...prev.coupons],
    }));
    notify(`Cupom ${coupon.code} criado`);
  };

  const addVessel: ErpContextValue['addVessel'] = (vessel) => {
    setState((prev) => ({
      ...prev,
      vessels: [{ ...vessel, id: `ves-${Date.now()}` }, ...prev.vessels],
    }));
    notify(`Embarcação "${vessel.identification}" adicionada à frota`);
  };

  const addSeller: ErpContextValue['addSeller'] = (seller) => {
    setState((prev) => ({
      ...prev,
      sellers: [...prev.sellers, { ...seller, id: `sel-${Date.now()}` }],
    }));
    notify(`Vendedor "${seller.name}" cadastrado`);
  };

  const addPartner: ErpContextValue['addPartner'] = (partner) => {
    setState((prev) => ({
      ...prev,
      partners: [{ ...partner, id: `prt-${Date.now()}` }, ...prev.partners],
    }));
    notify(`Parceiro "${partner.name}" cadastrado`);
  };

  const addCustomer: ErpContextValue['addCustomer'] = (customer) => {
    setState((prev) => ({
      ...prev,
      customers: [{ ...customer, id: `cust-${Date.now()}`, totalOrders: 0 }, ...prev.customers],
    }));
    notify(`Cliente "${customer.name}" cadastrado`);
  };

  const addFinancialEntry: ErpContextValue['addFinancialEntry'] = (entry) => {
    setState((prev) => ({
      ...prev,
      financialEntries: [{ ...entry, id: `fin-${Date.now()}` }, ...prev.financialEntries],
    }));
    notify(`${entry.kind} lançada com sucesso!`);
  };

  const registerEntryPayment: ErpContextValue['registerEntryPayment'] = (entryId, payload) => {
    const target = state.financialEntries.find((f) => f.id === entryId);
    if (!target) return;
    const movId = `mov-${Date.now()}`;
    const newMov: PaymentMovement = {
      id: movId,
      type: 'Pagamento',
      date: payload.date,
      amount: payload.amount,
      interest: payload.interest,
      discount: payload.discount,
      foreignCurrency: payload.foreignCurrency,
      paymentMethod: payload.paymentMethod,
      bankAccount: payload.bankAccount,
      cashierName: payload.cashierName,
      operatorName: state.currentUser.name,
      notes: payload.notes,
    };

    const nextInterest = (target.interest || 0) + (payload.interest || 0);
    const nextDiscount = (target.discount || 0) + (payload.discount || 0);
    const nextPaid = (target.paidAmount || 0) + payload.amount;
    const netParcel = Math.max(0, target.amount + nextInterest - nextDiscount);
    const nextBalance = Math.max(0, netParcel - nextPaid);
    const nextStatus = nextBalance === 0 ? 'Quitado' : 'Em aberto';

    setState((prev) => ({
      ...prev,
      financialEntries: prev.financialEntries.map((f) =>
        f.id === entryId
          ? {
              ...f,
              interest: nextInterest,
              discount: nextDiscount,
              paidAmount: nextPaid,
              balanceDue: nextBalance,
              status: nextStatus,
              paidDate: nextStatus === 'Quitado' ? payload.date : f.paidDate,
              paymentMethod: payload.paymentMethod,
              bankAccount: payload.bankAccount,
              notes: payload.notes || f.notes,
              movements: [newMov, ...(f.movements || [])],
            }
          : f
      ),
      orders: target.osCode
        ? prev.orders.map((o) => {
            if (o.osCode !== target.osCode) return o;
            const orderNet = Math.max(0, o.grossAmount - o.discountAmount);
            return {
              ...o,
              paidAmount: Math.min(orderNet, o.paidAmount + payload.amount),
              balanceDue: Math.max(0, o.balanceDue - payload.amount),
              paymentMethod: payload.paymentMethod,
            };
          })
        : prev.orders,
    }));

    notify(
      nextBalance === 0
        ? 'Título quitado no financeiro!'
        : `Pagamento parcial de R$ ${payload.amount.toFixed(2)} registrado!`,
      'success',
      {
        label: 'Desfazer',
        onClick: () => reverseEntryMovement(entryId, movId),
      }
    );
  };

  const reverseEntryMovement = (entryId: string, movementId: string) => {
    const today = getTodayISO();
    const target = state.financialEntries.find((f) => f.id === entryId);
    if (!target) return;
    const orig = (target.movements || []).find((m) => m.id === movementId);
    if (!orig || orig.type !== 'Pagamento' || orig.reversedById) return;

    const estornoId = `mov-est-${Date.now()}`;
    const estornoMov: PaymentMovement = {
      id: estornoId,
      type: 'Estorno',
      date: today,
      amount: orig.amount,
      paymentMethod: orig.paymentMethod,
      bankAccount: orig.bankAccount,
      cashierName: orig.cashierName,
      operatorName: state.currentUser.name,
      notes: `Estorno referente ao lançamento de ${orig.date}`,
    };

    const nextInterest = Math.max(0, (target.interest || 0) - (orig.interest || 0));
    const nextDiscount = Math.max(0, (target.discount || 0) - (orig.discount || 0));
    const nextPaid = Math.max(0, (target.paidAmount || 0) - orig.amount);
    const netParcel = Math.max(0, target.amount + nextInterest - nextDiscount);
    const nextBalance = Math.max(0, netParcel - nextPaid);

    setState((prev) => ({
      ...prev,
      financialEntries: prev.financialEntries.map((f) => {
        if (f.id !== entryId) return f;
        const updatedMovs = (f.movements || []).map((m) =>
          m.id === movementId ? { ...m, reversedById: estornoId } : m
        );
        return {
          ...f,
          interest: nextInterest,
          discount: nextDiscount,
          paidAmount: nextPaid,
          balanceDue: nextBalance,
          status: nextBalance === 0 ? 'Quitado' : 'Em aberto',
          paidDate: nextBalance === 0 ? f.paidDate : undefined,
          reconciled: nextBalance === 0 ? f.reconciled : false,
          movements: [estornoMov, ...updatedMovs],
        };
      }),
      orders: target.osCode
        ? prev.orders.map((o) => {
            if (o.osCode !== target.osCode) return o;
            const netTotal = Math.max(0, o.grossAmount - o.discountAmount);
            return {
              ...o,
              paidAmount: Math.max(0, o.paidAmount - orig.amount),
              balanceDue: Math.min(netTotal, o.balanceDue + orig.amount),
            };
          })
        : prev.orders,
      bankStatements: prev.bankStatements.map((s) =>
        s.matchedEntryId === entryId
          ? { ...s, reconciled: false, matchedEntryId: undefined }
          : s
      ),
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: 'Estorno registrado no caixa',
          subtitle: `${target.counterparty} · R$ ${orig.amount.toFixed(2)} estornado por ${state.currentUser.name}`,
          timestamp: `${today} agora`,
          read: false,
          osCode: target.osCode,
        },
        ...prev.notifications,
      ],
    }));
    notify('Estorno registrado! Saldo devedor restaurado.', 'info');
  };

  const settleFinancialEntry = (
    entryId: string,
    method: PaymentMethod,
    bankAccount: string
  ) => {
    const today = getTodayISO();
    const target = state.financialEntries.find((f) => f.id === entryId);
    if (!target || target.status === 'Quitado') return;
    registerEntryPayment(entryId, {
      amount: target.balanceDue,
      interest: 0,
      discount: 0,
      date: today,
      paymentMethod: method,
      bankAccount,
      cashierName: target.sellerName || state.currentUser.name,
    });
  };

  const undoSettleFinancialEntry = (entryId: string) => {
    const today = getTodayISO();
    const target = state.financialEntries.find((f) => f.id === entryId);
    if (!target) return;
    const latestActivePayment = (target.movements || []).find(
      (m) => m.type === 'Pagamento' && !m.reversedById
    );
    if (latestActivePayment) {
      reverseEntryMovement(entryId, latestActivePayment.id);
      return;
    }

    setState((prev) => ({
      ...prev,
      financialEntries: prev.financialEntries.map((f) =>
        f.id === entryId
          ? {
              ...f,
              paidAmount: 0,
              balanceDue: f.amount,
              status: 'Em aberto',
              paidDate: undefined,
              reconciled: false,
            }
          : f
      ),
      orders:
        target.osCode
          ? prev.orders.map((o) => {
              if (o.osCode !== target.osCode) return o;
              const netTotal = Math.max(0, o.grossAmount - o.discountAmount);
              return {
                ...o,
                paidAmount: Math.max(0, o.paidAmount - target.amount),
                balanceDue: Math.min(netTotal, o.balanceDue + target.amount),
              };
            })
          : prev.orders,
      bankStatements: prev.bankStatements.map((s) =>
        s.matchedEntryId === entryId
          ? { ...s, reconciled: false, matchedEntryId: undefined }
          : s
      ),
      notifications: [
        {
          id: `not-${Date.now()}`,
          title: 'Estorno de baixa de título',
          subtitle: `${target.description} retornou para Em aberto`,
          timestamp: `${today} agora`,
          read: false,
          osCode: target.osCode,
        },
        ...prev.notifications,
      ],
    }));
    notify('Baixa desfeita! Título retornou para Em aberto.', 'info');
  };

  const reconcileStatementWithEntry = (statementId: string, entryId: string) => {
    const today = getTodayISO();
    const entry = state.financialEntries.find((f) => f.id === entryId);
    setState((prev) => ({
      ...prev,
      bankStatements: prev.bankStatements.map((s) =>
        s.id === statementId ? { ...s, reconciled: true, matchedEntryId: entryId } : s
      ),
      financialEntries: prev.financialEntries.map((f) =>
        f.id === entryId
          ? {
              ...f,
              reconciled: true,
              status: 'Quitado',
              paidAmount: f.amount,
              balanceDue: 0,
              paidDate: today,
            }
          : f
      ),
      orders:
        entry?.osCode
          ? prev.orders.map((o) =>
              o.osCode === entry.osCode
                ? {
                    ...o,
                    paidAmount: o.grossAmount - o.discountAmount,
                    balanceDue: 0,
                  }
                : o
            )
          : prev.orders,
    }));
    notify('Movimentação bancária Open Finance conciliada e baixada!');
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    notify('Todas as notificações marcadas como lidas', 'info');
  };

  const updateSettings = (partial: Partial<AgencySettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...partial },
    }));
    notify('Configurações da empresa atualizadas');
  };

  const resetDemoData = () => {
    const fresh = { ...buildInitialErpState(), isAuthenticated: true };
    setState(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    notify('Base local restaurada com os dados oficiais da Conhecendo Ilhabela', 'info');
  };

  return (
    <ErpContext.Provider
      value={{
        state,
        hydrated,
        darkMode,
        toggleDarkMode,
        toasts,
        notify,
        dismissToast,
        login,
        loginAsRole,
        switchUser,
        updateUserPermissions,
        addUser,
        logout,
        createOrder,
        updateOrderBoarding,
        updateOrderStatus,
        settleOrderBalance,
        undoSettleOrderBalance,
        assignOrderToSchedule,
        createSchedule,
        updateScheduleStatus,
        addTour,
        toggleTourEcommerce,
        toggleTourStatus,
        addCoupon,
        addVessel,
        addSeller,
        addPartner,
        addCustomer,
        addFinancialEntry,
        settleFinancialEntry,
        undoSettleFinancialEntry,
        registerEntryPayment,
        reverseEntryMovement,
        reconcileStatementWithEntry,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
        newOrderModalOpen,
        setNewOrderModalOpen,
        orderDraft,
        setOrderDraft,
        openNewOrderWithDraft,
        voucherOrder,
        setVoucherOrder,
        paymentDrawerEntryId,
        setPaymentDrawerEntryId,
        mirrorEntryId,
        setMirrorEntryId,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
}

export function useErp() {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp deve ser usado dentro de ErpProvider');
  return ctx;
}
