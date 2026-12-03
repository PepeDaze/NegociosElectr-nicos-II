import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import {
  AuditLogEntry,
  CriticalAlert,
  EmployeePayroll,
  ErpNotification,
  ModuleId,
  MovementModule,
  MovementRecord,
  PurchaseOrder,
  RbacRole,
  SparePartItem,
  TerminalOption,
  WorkOrder,
  WorkOrderType,
  WorkshopBay,
} from '../types/erp';
import {
  INITIAL_ALERTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_EMPLOYEES,
  INITIAL_MOVEMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_ROLES,
  INITIAL_SPARE_PARTS,
  INITIAL_WORKSHOP_BAYS,
  INITIAL_WORK_ORDERS,
} from '../data/erpInitialData';

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

interface ErpContextValue {
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  selectedTerminal: TerminalOption;
  setSelectedTerminal: (t: TerminalOption) => void;
  globalSearch: string;
  setGlobalSearch: (s: string) => void;

  movements: MovementRecord[];
  alerts: CriticalAlert[];
  spareParts: SparePartItem[];
  purchaseOrders: PurchaseOrder[];
  workshopBays: WorkshopBay[];
  workOrders: WorkOrder[];
  employees: EmployeePayroll[];
  auditLogs: AuditLogEntry[];
  roles: RbacRole[];
  notifications: ErpNotification[];

  stockMinThreshold: number;
  setStockMinThreshold: (v: number) => void;
  kmPreventiveThreshold: number;
  setKmPreventiveThreshold: (v: number) => void;

  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'info' | 'warning') => void;
  dismissToast: () => void;

  // Operational Actions
  approveMovement: (id: string) => void;
  addMovement: (input: {
    modulo: MovementModule;
    concepto: string;
    referencia: string;
    responsable: string;
    monto: number;
    terminal: TerminalOption;
  }) => void;
  resolveAlert: (id: string) => void;

  confirmPurchaseOrderReceipt: (poId: string) => void;
  createPurchaseOrder: (input: {
    proveedor: string;
    descripcion: string;
    monto: number;
    skuRelacionado?: string;
    cantidad?: number;
  }) => void;
  adjustSparePartStock: (sku: string, delta: number, motivo: string) => void;

  assignUnitToBay: (bayId: string, unidad: string, servicio: string, mecanico: string) => void;
  advanceWorkOrderStatus: (orderId: string) => void;
  createWorkOrder: (input: {
    unidad: string;
    modelo: string;
    tipo: WorkOrderType;
    descripcion: string;
    mecanico: string;
    costoEstimado: number;
    taller: 'central' | 'barra';
  }) => void;

  stampAllPendingPayroll: () => number;
  stampEmployeePayroll: (empId: string) => void;
  addEmployeeOrIncident: (input: {
    nombre: string;
    puesto: string;
    base: string;
    turno: 'Matutino' | 'Vespertino';
    percepciones: number;
    estado: 'Pendiente' | 'Incapacidad';
  }) => void;

  updateRolePermissions: (roleId: string, permisos: RbacRole['permisos']) => void;
  saveSystemThresholds: (stockMin: number, kmPrev: number) => void;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;

  operationalUnitsCount: number;
  totalUnitsCount: number;
}

const ErpContext = createContext<ErpContextValue | null>(null);

function nowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

export const ErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeModule, setActiveModule] = useState<ModuleId>('resumen-ejecutivo');
  const [selectedTerminal, setSelectedTerminal] = useState<TerminalOption>('Terminal Central C. Juárez');
  const [globalSearch, setGlobalSearch] = useState('');

  const [movements, setMovements] = useState<MovementRecord[]>(INITIAL_MOVEMENTS);
  const [alerts, setAlerts] = useState<CriticalAlert[]>(INITIAL_ALERTS);
  const [spareParts, setSpareParts] = useState<SparePartItem[]>(INITIAL_SPARE_PARTS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(INITIAL_PURCHASE_ORDERS);
  const [workshopBays, setWorkshopBays] = useState<WorkshopBay[]>(INITIAL_WORKSHOP_BAYS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(INITIAL_WORK_ORDERS);
  const [employees, setEmployees] = useState<EmployeePayroll[]>(INITIAL_EMPLOYEES);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [roles, setRoles] = useState<RbacRole[]>(INITIAL_ROLES);
  const [notifications, setNotifications] = useState<ErpNotification[]>(INITIAL_NOTIFICATIONS);

  const [stockMinThreshold, setStockMinThreshold] = useState(15);
  const [kmPreventiveThreshold, setKmPreventiveThreshold] = useState(10000);

  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'info' | 'warning' = 'success') => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const appendAudit = useCallback(
    (modulo: string, accion: string, referencia?: string, resultado: AuditLogEntry['resultado'] = 'Exitoso') => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTimestamp(),
        usuario: 'Ing. Roberto Morales',
        rol: 'Director General',
        modulo,
        accion,
        referencia,
        ip: '187.190.42.101',
        resultado,
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    []
  );

  const approveMovement = useCallback(
    (id: string) => {
      setMovements((prev) =>
        prev.map((m) =>
          m.id === id
            ? {
                ...m,
                estado: 'APROBADO',
                accionLabel: m.modulo === 'Finanzas' ? 'Póliza' : 'Factura',
                cfdiUuid: m.cfdiUuid ?? 'A419C82B-10E4-4F99-8C22-661209AB3310',
              }
            : m
        )
      );
      const target = movements.find((m) => m.id === id);
      if (target) {
        appendAudit('Finanzas', 'Autorización de Movimiento', target.folio);
        showToast(`Movimiento ${target.folio} aprobado y contabilizado.`);
      }
    },
    [movements, appendAudit, showToast]
  );

  const addMovement = useCallback(
    (input: {
      modulo: MovementModule;
      concepto: string;
      referencia: string;
      responsable: string;
      monto: number;
      terminal: TerminalOption;
    }) => {
      const nextNum = 843 + movements.length - INITIAL_MOVEMENTS.length;
      const folio = `MOV-2025-0${nextNum}`;
      const record: MovementRecord = {
        id: `mov-${Date.now()}`,
        folio,
        fechaHora: '24 May 2025, Ahora',
        modulo: input.modulo,
        concepto: input.concepto,
        referencia: input.referencia,
        responsable: input.responsable,
        monto: input.monto,
        estado: input.monto < -25000 ? 'PENDIENTE' : 'APROBADO',
        accionLabel: input.monto < -25000 ? 'Aprobar' : 'Póliza',
        terminal: input.terminal,
      };
      setMovements((prev) => [record, ...prev]);
      appendAudit('Operaciones', 'Registro de Movimiento Contable', folio);
      showToast(`Folio ${folio} registrado en libro diario.`);
    },
    [movements.length, appendAudit, showToast]
  );

  const resolveAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true } : a)));
  }, []);

  const confirmPurchaseOrderReceipt = useCallback(
    (poId: string) => {
      const order = purchaseOrders.find((p) => p.id === poId);
      if (!order || order.estado === 'Recibido') return;

      setPurchaseOrders((prev) =>
        prev.map((p) => (p.id === poId ? { ...p, estado: 'Recibido' } : p))
      );

      if (order.skuRelacionado && order.cantidad) {
        setSpareParts((prev) =>
          prev.map((sp) => {
            if (sp.sku !== order.skuRelacionado) return sp;
            const newStock = sp.stockActual + (order.cantidad ?? 0);
            const newStatus: SparePartItem['estado'] =
              newStock < sp.stockMinimo * 0.5
                ? 'Stock Crítico'
                : newStock <= sp.stockMinimo
                ? 'Reorden'
                : 'Stock Normal';
            return {
              ...sp,
              stockActual: newStock,
              estado: newStatus,
              ultimoMovimiento: `24 May 2025 · Entrada ${order.folio}`,
            };
          })
        );
      }

      appendAudit('Inventario', 'Recepción de Orden de Compra', order.folio);
      showToast(`Entrada confirmada para ${order.folio}. Inventario actualizado.`);
    },
    [purchaseOrders, appendAudit, showToast]
  );

  const createPurchaseOrder = useCallback(
    (input: {
      proveedor: string;
      descripcion: string;
      monto: number;
      skuRelacionado?: string;
      cantidad?: number;
    }) => {
      const nextNum = 143 + purchaseOrders.length - INITIAL_PURCHASE_ORDERS.length;
      const folio = `OC-2025-0${nextNum}`;
      const newPo: PurchaseOrder = {
        id: `po-${Date.now()}`,
        folio,
        fechaLabel: 'Recién Generada',
        proveedor: input.proveedor,
        descripcion: input.descripcion,
        monto: input.monto,
        skuRelacionado: input.skuRelacionado,
        cantidad: input.cantidad,
        estado: 'En Tránsito',
        urgente: true,
      };
      setPurchaseOrders((prev) => [newPo, ...prev]);
      appendAudit('Inventario', 'Emisión de Orden de Compra', folio);
      showToast(`Orden de Compra ${folio} emitida para ${input.proveedor}.`);
    },
    [purchaseOrders.length, appendAudit, showToast]
  );

  const adjustSparePartStock = useCallback(
    (sku: string, delta: number, motivo: string) => {
      setSpareParts((prev) =>
        prev.map((sp) => {
          if (sp.sku !== sku) return sp;
          const nextStock = Math.max(0, sp.stockActual + delta);
          const nextStatus: SparePartItem['estado'] =
            nextStock < sp.stockMinimo * 0.5
              ? 'Stock Crítico'
              : nextStock <= sp.stockMinimo
              ? 'Reorden'
              : 'Stock Normal';
          return {
            ...sp,
            stockActual: nextStock,
            estado: nextStatus,
            ultimoMovimiento: `24 May 2025 · ${motivo}`,
          };
        })
      );
      appendAudit('Inventario', `Ajuste de Stock (${delta >= 0 ? `+${delta}` : delta})`, sku);
      showToast(`Existencia actualizada para ${sku}.`);
    },
    [appendAudit, showToast]
  );

  const assignUnitToBay = useCallback(
    (bayId: string, unidad: string, servicio: string, mecanico: string) => {
      setWorkshopBays((prev) =>
        prev.map((b) =>
          b.id === bayId
            ? {
                ...b,
                estado: 'En Servicio',
                unidad,
                servicio,
                mecanico,
                progreso: 15,
              }
            : b
        )
      );
      appendAudit('Mantenimiento', `Asignación a Bahía (${unidad})`, bayId.toUpperCase());
      showToast(`Unidad ${unidad} ingresada a bahía de servicio.`);
    },
    [appendAudit, showToast]
  );

  const advanceWorkOrderStatus = useCallback(
    (orderId: string) => {
      const order = workOrders.find((o) => o.id === orderId);
      if (!order) return;
      const nextStatus: WorkOrder['estado'] =
        order.estado === 'Crítico'
          ? 'En Proceso'
          : order.estado === 'Esperando Refacción'
          ? 'En Proceso'
          : order.estado === 'En Proceso'
          ? 'Terminado'
          : 'Terminado';

      setWorkOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, estado: nextStatus } : o))
      );

      if (nextStatus === 'Terminado') {
        setWorkshopBays((prev) =>
          prev.map((b) =>
            b.unidad && b.unidad.startsWith(order.unidad)
              ? { ...b, estado: 'Disponible', unidad: undefined, servicio: undefined, mecanico: undefined, progreso: 0 }
              : b
          )
        );
      }

      appendAudit('Mantenimiento', `Actualización Orden a "${nextStatus}"`, order.folio);
      showToast(`${order.folio} actualizada a estado: ${nextStatus}.`);
    },
    [workOrders, appendAudit, showToast]
  );

  const createWorkOrder = useCallback(
    (input: {
      unidad: string;
      modelo: string;
      tipo: WorkOrderType;
      descripcion: string;
      mecanico: string;
      costoEstimado: number;
      taller: 'central' | 'barra';
    }) => {
      const nextNum = 413 + workOrders.length - INITIAL_WORK_ORDERS.length;
      const folio = `OT-2025-0${nextNum}`;
      const newOrder: WorkOrder = {
        id: `wo-${Date.now()}`,
        folio,
        unidad: input.unidad,
        modelo: input.modelo,
        tipo: input.tipo,
        descripcion: input.descripcion,
        mecanico: input.mecanico,
        costoEstimado: input.costoEstimado,
        estado: input.tipo === 'Correctivo' ? 'En Proceso' : 'En Proceso',
        taller: input.taller,
        fechaCreacion: '24 May 2025',
      };
      setWorkOrders((prev) => [newOrder, ...prev]);
      appendAudit('Mantenimiento', `Apertura Orden de Taller (${input.unidad})`, folio);
      showToast(`Orden ${folio} creada para unidad ${input.unidad}.`);
    },
    [workOrders.length, appendAudit, showToast]
  );

  const stampAllPendingPayroll = useCallback(() => {
    let count = 0;
    setEmployees((prev) =>
      prev.map((e) => {
        if (e.estado === 'Pendiente') {
          count += 1;
          return { ...e, estado: 'Timbrado' };
        }
        return e;
      })
    );
    appendAudit('Nómina', 'Timbrado Masivo CFDI 4.0', 'Q10-2025');
    showToast(
      count > 0
        ? `Timbrado CFDI 4.0 completado (${count} recibos nuevos emitidos).`
        : 'Todos los recibos activos ya cuentan con sello CFDI 4.0 vigente.'
    );
    return count;
  }, [appendAudit, showToast]);

  const stampEmployeePayroll = useCallback(
    (empId: string) => {
      setEmployees((prev) =>
        prev.map((e) => (e.empId === empId ? { ...e, estado: 'Timbrado' } : e))
      );
      appendAudit('Nómina', 'Timbrado Individual CFDI 4.0', empId);
      showToast(`Recibo CFDI 4.0 timbrado para ${empId}.`);
    },
    [appendAudit, showToast]
  );

  const addEmployeeOrIncident = useCallback(
    (input: {
      nombre: string;
      puesto: string;
      base: string;
      turno: 'Matutino' | 'Vespertino';
      percepciones: number;
      estado: 'Pendiente' | 'Incapacidad';
    }) => {
      const nextNum = 172 + employees.length - INITIAL_EMPLOYEES.length;
      const empId = `EMP-0${nextNum}`;
      const deducciones = Number((input.percepciones * 0.132).toFixed(2));
      const netoPagar = Number((input.percepciones - deducciones).toFixed(2));
      const newEmp: EmployeePayroll = {
        id: `emp-${Date.now()}`,
        empId,
        nombre: input.nombre,
        puesto: input.puesto,
        base: input.base,
        turno: input.turno,
        diasLaborados: input.estado === 'Incapacidad' ? 10 : 15,
        percepciones: input.percepciones,
        deducciones,
        netoPagar,
        estado: input.estado,
      };
      setEmployees((prev) => [newEmp, ...prev]);
      appendAudit('Recursos Humanos', `Alta en Prenómina (${input.estado})`, empId);
      showToast(`Registro ${empId} (${input.nombre}) agregado a prenómina.`);
    },
    [employees.length, appendAudit, showToast]
  );

  const updateRolePermissions = useCallback(
    (roleId: string, permisos: RbacRole['permisos']) => {
      const role = roles.find((r) => r.id === roleId);
      setRoles((prev) => prev.map((r) => (r.id === roleId ? { ...r, permisos } : r)));
      appendAudit('Seguridad RBAC', `Actualización de Permisos (${role?.nombre ?? roleId})`, roleId);
      showToast(`Permisos actualizados para el perfil ${role?.nombre ?? ''}.`);
    },
    [roles, appendAudit, showToast]
  );

  const saveSystemThresholds = useCallback(
    (stockMin: number, kmPrev: number) => {
      setStockMinThreshold(stockMin);
      setKmPreventiveThreshold(kmPrev);
      appendAudit('Configuración', `Actualización Umbrales (Stock: ${stockMin}, Prev: ${kmPrev} km)`);
      showToast('Parámetros de concesión y reglas fiscales guardados correctamente.');
    },
    [appendAudit, showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, leida: true })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, leida: true } : n)));
  }, []);

  const operationalUnitsCount = useMemo(() => {
    const activeOrdersInBay = workOrders.filter(
      (w) => w.estado === 'En Proceso' || w.estado === 'Crítico' || w.estado === 'Esperando Refacción'
    ).length;
    return Math.max(44, Math.min(52, 52 - activeOrdersInBay));
  }, [workOrders]);

  const totalUnitsCount = 52;

  const value: ErpContextValue = {
    activeModule,
    setActiveModule,
    selectedTerminal,
    setSelectedTerminal,
    globalSearch,
    setGlobalSearch,
    movements,
    alerts,
    spareParts,
    purchaseOrders,
    workshopBays,
    workOrders,
    employees,
    auditLogs,
    roles,
    notifications,
    stockMinThreshold,
    setStockMinThreshold,
    kmPreventiveThreshold,
    setKmPreventiveThreshold,
    toast,
    showToast,
    dismissToast,
    approveMovement,
    addMovement,
    resolveAlert,
    confirmPurchaseOrderReceipt,
    createPurchaseOrder,
    adjustSparePartStock,
    assignUnitToBay,
    advanceWorkOrderStatus,
    createWorkOrder,
    stampAllPendingPayroll,
    stampEmployeePayroll,
    addEmployeeOrIncident,
    updateRolePermissions,
    saveSystemThresholds,
    markAllNotificationsRead,
    markNotificationRead,
    operationalUnitsCount,
    totalUnitsCount,
  };

  return <ErpContext.Provider value={value}>{children}</ErpContext.Provider>;
};

export function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used inside ErpProvider');
  return ctx;
}
