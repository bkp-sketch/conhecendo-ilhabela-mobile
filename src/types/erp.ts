export type TourTrajectory = 'Regular' | 'Privativo';
export type ServiceKind = 'Passeio' | 'Traslado';
export type RecordStatus = 'Ativo' | 'Inativo';
export type BoardingStatus = 'Aguardando' | 'Embarcado' | 'Não compareceu';
export type OrderStatus = 'Confirmada' | 'Pré-reserva' | 'Cancelada';
export type PaymentMethod =
  | 'PIX'
  | 'Cartão de Crédito'
  | 'Cartão de Débito'
  | 'Dinheiro'
  | 'Link de Pagamento'
  | 'Transferência'
  | 'Não informado';
export type FinancialKind = 'Receita' | 'Despesa';
export type FinancialStatus = 'Em aberto' | 'Quitado' | 'Atrasado';

export interface TourItem {
  id: string;
  code: string;
  name: string;
  serviceKind: ServiceKind;
  trajectory: TourTrajectory;
  controlledBySchedule: boolean;
  frequencyDays: string[];
  departureTimes: string[];
  boardingLocations: string[];
  prices: {
    adt: number;
    chd: number;
    inf: number;
    sen: number;
    privateCharter?: number;
  };
  includedItems: string[];
  acceptsCoupon: boolean;
  ecommerceEnabled: boolean;
  calendarColor: string;
  city: string;
  state: string;
  status: RecordStatus;
  voucherNotes: string;
}

export interface Vessel {
  id: string;
  type: 'Lancha' | 'Barco' | 'Van' | 'Carro executivo' | 'Jipe';
  model: string;
  identification: string;
  plateOrCode: string;
  capacity: number;
  captainName: string;
  status: RecordStatus;
}

export interface Seller {
  id: string;
  name: string;
  role: string;
  email: string;
  commissionPercent: number;
  status: RecordStatus;
}

export interface Partner {
  id: string;
  name: string;
  type: 'Agência' | 'Hotel / Pousada' | 'Operador Náutico' | 'Freelancer / Guia';
  cnpj: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  bankSummary: string;
  commissionPercent: number;
  status: RecordStatus;
}

export interface Customer {
  id: string;
  name: string;
  cpf: string;
  rg: string;
  email: string;
  phone: string;
  birthDate: string;
  city: string;
  state: string;
  hotel: string;
  totalOrders: number;
}

export interface PassengerRecord {
  id: string;
  name: string;
  document: string;
  birthDate: string;
  category: 'ADT' | 'CHD' | 'INF' | 'SEN' | 'FREE';
}

export interface ServiceOrder {
  id: string;
  osCode: string;
  voucherNumber: string;
  contractor: string;
  contractorLocator?: string;
  sellerId: string;
  sellerName: string;
  salesChannel: string;
  orderType: 'Venda' | 'Cortesia' | 'Bloqueio';
  billingType: 'Direta cliente' | 'Faturado parceiro' | 'Sinal + Embarque';
  customerName: string;
  customerCpf: string;
  customerRg: string;
  customerEmail: string;
  customerPhone: string;
  customerHotel: string;
  customerRoomRef?: string;
  tourId: string;
  tourName: string;
  serviceKind: ServiceKind;
  trajectory: TourTrajectory;
  serviceDate: string; // YYYY-MM-DD
  departureTime: string;
  boardingLocation: string;
  saleDate: string; // YYYY-MM-DD
  pax: {
    adt: number;
    chd: number;
    inf: number;
    sen: number;
    free: number;
  };
  passengers: PassengerRecord[];
  grossAmount: number;
  discountAmount: number;
  couponCode?: string;
  paidAmount: number;
  balanceDue: number;
  paymentMethod: PaymentMethod;
  boardingStatus: BoardingStatus;
  orderStatus: OrderStatus;
  vesselId?: string;
  scheduleId?: string;
  clientNotes: string;
  internalNotes: string;
}

export interface BoatSchedule {
  id: string;
  code: string;
  date: string;
  departureTime: string;
  returnTime: string;
  tourId: string;
  tourName: string;
  vesselId: string;
  vesselName: string;
  capacity: number;
  captainName: string;
  status: 'Criado' | 'Embarcando' | 'Em navegação' | 'Finalizado' | 'Cancelado';
}

export interface PaymentMovement {
  id: string;
  type: 'Pagamento' | 'Estorno';
  date: string; // YYYY-MM-DD
  amount: number;
  interest?: number;
  discount?: number;
  foreignCurrency?: { code: 'USD' | 'EUR'; amount: number; rate: number };
  paymentMethod: PaymentMethod;
  bankAccount: string;
  cashierName: string;
  operatorName: string;
  notes?: string;
  reversedById?: string;
}

export interface FinancialEntry {
  id: string;
  kind: FinancialKind;
  description: string;
  counterparty: string;
  osCode?: string;
  sellerName?: string;
  installmentLabel: string;
  bankAccount: string;
  costCenter: string;
  category: string;
  paymentMethod: PaymentMethod;
  dueDate: string;
  paidDate?: string;
  amount: number;
  interest: number;
  discount: number;
  paidAmount: number;
  balanceDue: number;
  status: FinancialStatus;
  reconciled: boolean;
  notes?: string;
  movements: PaymentMovement[];
}

export interface BankStatementItem {
  id: string;
  bankAccount: string;
  date: string;
  time: string;
  type: 'Crédito' | 'Débito';
  description: string;
  payerOrPayee: string;
  amount: number;
  matchedEntryId?: string;
  reconciled: boolean;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercent: number;
  maxUses: number;
  usedCount: number;
  validUntil: string;
  status: RecordStatus;
}

export interface OperationalNotification {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  read: boolean;
  osCode?: string;
}

export interface AgencySettings {
  companyName: string;
  tradeName: string;
  cnpj: string;
  cadastur: string;
  address: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  pixKey: string;
  ecommerceActive: boolean;
  whatsappAutoVoucher: boolean;
  whatsappSatisfactionSurvey: boolean;
  openFinanceSyncHours: number;
}

export type UserRole = 'CEO' | 'Colaborador' | 'Parceiro';

export interface UserPermissions {
  viewFinancialMetrics: boolean;
  allowRefundAndReversal: boolean;
  manageFleetAndVessels: boolean;
  manageCommissions: boolean;
  manageSystemSettings: boolean;
  manageUsers: boolean;
}

export interface AppUser {
  id: string;
  code: string;
  name: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  partnerId?: string;
  status: RecordStatus;
  permissions: UserPermissions;
}

export interface ErpState {
  isAuthenticated: boolean;
  currentUser: AppUser;
  users: AppUser[];
  tours: TourItem[];
  vessels: Vessel[];
  sellers: Seller[];
  partners: Partner[];
  customers: Customer[];
  orders: ServiceOrder[];
  schedules: BoatSchedule[];
  financialEntries: FinancialEntry[];
  bankStatements: BankStatementItem[];
  coupons: Coupon[];
  notifications: OperationalNotification[];
  salesChannels: string[];
  boardingLocations: string[];
  bankAccounts: string[];
  settings: AgencySettings;
}
