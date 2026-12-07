export type ModuleRoute =
  | 'resumen-ejecutivo'
  | 'finanzas-y-contabilidad'
  | 'inventario-y-refacciones'
  | 'mantenimiento-de-flota'
  | 'recursos-humanos-y-nomina'
  | 'configuracion-y-auditoria';

export type TerminalName =
  | 'Terminal Central C. Juárez'
  | 'Base Barra Norte'
  | 'Patio Zapote Gordo'
  | 'Todas las Terminales';

export type MovementModule =
  | 'Finanzas'
  | 'Combustible'
  | 'Taller'
  | 'Recursos Humanos'
  | 'Inventario'
  | 'Suscripciones';

export type MovementStatus = 'Aprobado' | 'Pendiente' | 'En Revisión' | 'Crítico';

export interface MovementRecord {
  id: string;
  dateTime: string;
  module: MovementModule;
  concept: string;
  reference: string;
  responsible: string;
  amount: number;
  status: MovementStatus;
  actionLabel: string;
  terminal: Exclude<TerminalName, 'Todas las Terminales'>;
}

export type StockStatus = 'Stock Normal' | 'Reorden' | 'Stock Crítico';

export interface InventoryItem {
  sku: string;
  name: string;
  compatibility: string;
  category:
    | 'Motor y Tren Motriz'
    | 'Frenos y Aire'
    | 'Suspensión y Dirección'
    | 'Sistema Eléctrico'
    | 'Neumáticos y Rines';
  displayCategory: string;
  location: string;
  stock: number;
  minStock: number;
  unit: string;
  unitCost: number;
  supplier: string;
  kardexHistory: {
    date: string;
    type: 'Entrada' | 'Salida' | 'Ajuste';
    qty: number;
    reference: string;
    user: string;
  }[];
}

export interface PurchaseOrder {
  id: string;
  supplier: string;
  description: string;
  amount: number;
  etaLabel: string;
  sku: string;
  qty: number;
  received: boolean;
}

export interface ServiceBay {
  id: string;
  name: string;
  workshop: 'central' | 'barra';
  status: 'En Servicio' | 'Crítico' | 'Disponible' | 'Por Finalizar';
  unit: string | null;
  service: string;
  mechanic: string | null;
  progress: number;
}

export type WorkOrderStatus =
  | 'En Proceso'
  | 'Crítico'
  | 'Esperando Refacción'
  | 'Terminado';

export interface WorkOrder {
  id: string;
  unit: string;
  model: string;
  type: 'Preventivo' | 'Correctivo';
  description: string;
  mechanic: string;
  estimatedCost: number;
  status: WorkOrderStatus;
  workshop: 'central' | 'barra';
}

export interface MileageAlert {
  id: string;
  unit: string;
  badge: 'Vencido' | 'Próximo' | 'Normativo';
  description: string;
  actionLabel: string;
  resolved: boolean;
}

export type PayrollStatus = 'Timbrado' | 'Pendiente' | 'Incapacidad';

export interface EmployeeRecord {
  id: string;
  name: string;
  roleAndBase: string;
  shift: 'Matutino' | 'Vespertino';
  daysWorked: number;
  earnings: number;
  deductions: number;
  netPay: number;
  status: PayrollStatus;
}

export interface RbacRole {
  id: string;
  name: string;
  summary: string;
  userCount: number;
  icon: string;
  permissions: {
    finanzasAprobar: boolean;
    cfdiTimbrado: boolean;
    inventarioAjuste: boolean;
    tallerOrdenes: boolean;
    despachoDiesel: boolean;
    auditoriaExport: boolean;
  };
}

export type AuditResult = 'Exitoso' | 'Advertencia' | 'Bloqueado';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  module: string;
  action: string;
  highlightCode?: string;
  ip: string;
  result: AuditResult;
}

export interface SystemConfig {
  concessionId: string;
  csdSerial: string;
  csdVigencia: string;
  stockMinDefault: number;
  kmPreventivo: number;
}

export interface RouteRevenueBreakdown {
  routeCode: string;
  routeName: string;
  units: number;
  passengers: number;
  revenue: number;
  dieselCost: number;
  marginPct: number;
}

export interface ErpNotification {
  id: string;
  title: string;
  detail: string;
  severity: 'critical' | 'warning' | 'info';
  targetRoute: ModuleRoute;
  read: boolean;
}
