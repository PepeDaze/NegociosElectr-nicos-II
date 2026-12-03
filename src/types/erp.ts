export type ModuleId =
  | 'resumen-ejecutivo'
  | 'finanzas-y-contabilidad'
  | 'inventario-y-refacciones'
  | 'mantenimiento-de-flota'
  | 'recursos-humanos-y-nomina'
  | 'configuracion-y-auditoria';

export type TerminalOption =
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

export type MovementStatus = 'APROBADO' | 'PENDIENTE' | 'EN REVISIÓN' | 'CRÍTICO';

export interface MovementRecord {
  id: string;
  folio: string;
  fechaHora: string;
  modulo: MovementModule;
  concepto: string;
  referencia: string;
  responsable: string;
  monto: number;
  estado: MovementStatus;
  accionLabel: string;
  terminal: TerminalOption;
  cfdiUuid?: string;
}

export interface CriticalAlert {
  id: string;
  categoria: 'STOCK CRÍTICO' | 'MANTENIMIENTO VENCIDO' | 'EN REVISIÓN TELEMETRÍA' | 'APROBACIÓN PENDIENTE';
  titulo: string;
  descripcion: string;
  actionLabel: string;
  targetModule: ModuleId;
  severity: 'error' | 'warning' | 'info';
  resolved?: boolean;
}

export type StockStatus = 'Stock Normal' | 'Reorden' | 'Stock Crítico';

export interface SparePartItem {
  id: string;
  sku: string;
  nombre: string;
  compatibilidad: string;
  categoria: string;
  ubicacion: string;
  stockActual: number;
  stockMinimo: number;
  unidadMedida: string;
  costoUnitario: number;
  proveedor: string;
  estado: StockStatus;
  ultimoMovimiento: string;
}

export interface PurchaseOrder {
  id: string;
  folio: string;
  fechaLabel: string;
  proveedor: string;
  descripcion: string;
  monto: number;
  skuRelacionado?: string;
  cantidad?: number;
  estado: 'En Tránsito' | 'Recibido' | 'Pendiente';
  urgente?: boolean;
}

export type WorkshopBayStatus = 'En Servicio' | 'Crítico' | 'Disponible' | 'Por Finalizar';

export interface WorkshopBay {
  id: string;
  nombre: string;
  taller: 'central' | 'barra';
  estado: WorkshopBayStatus;
  unidad?: string;
  servicio?: string;
  mecanico?: string;
  progreso: number;
}

export type WorkOrderType = 'Preventivo' | 'Correctivo';
export type WorkOrderStatus = 'En Proceso' | 'Crítico' | 'Esperando Refacción' | 'Terminado';

export interface WorkOrder {
  id: string;
  folio: string;
  unidad: string;
  modelo: string;
  tipo: WorkOrderType;
  descripcion: string;
  mecanico: string;
  costoEstimado: number;
  estado: WorkOrderStatus;
  taller: 'central' | 'barra';
  fechaCreacion: string;
}

export type PayrollStatus = 'Timbrado' | 'Pendiente' | 'Incapacidad';

export interface EmployeePayroll {
  id: string;
  empId: string;
  nombre: string;
  puesto: string;
  base: string;
  turno: 'Matutino' | 'Vespertino';
  diasLaborados: number;
  percepciones: number;
  deducciones: number;
  netoPagar: number;
  estado: PayrollStatus;
  licenciaVence?: string;
}

export interface ShiftDistribution {
  base: string;
  totalColaboradores: number;
  coberturaPct: number;
  matutinoActual: number;
  matutinoMeta: number;
  vespertinoActual: number;
  vespertinoMeta: number;
}

export type AuditResult = 'Exitoso' | 'Advertencia' | 'Bloqueado';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  usuario: string;
  rol: string;
  modulo: string;
  accion: string;
  referencia?: string;
  ip: string;
  resultado: AuditResult;
}

export interface RbacRole {
  id: string;
  nombre: string;
  descripcion: string;
  usuariosCount: number;
  permisos: {
    operaciones: boolean;
    finanzas: boolean;
    inventario: boolean;
    mantenimiento: boolean;
    nomina: boolean;
    auditoria: boolean;
  };
}

export interface RoutePerformance {
  id: string;
  ruta: string;
  unidades: number;
  ingresosSemana: number;
  egresosSemana: number;
  pasajerosSemana: number;
}

export interface ErpNotification {
  id: string;
  titulo: string;
  detalle: string;
  tiempo: string;
  modulo: ModuleId;
  leida: boolean;
  tipo: 'error' | 'warning' | 'info';
}
