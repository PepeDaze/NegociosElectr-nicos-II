import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_BAYS,
  INITIAL_EMPLOYEES,
  INITIAL_INVENTORY,
  INITIAL_MILEAGE_ALERTS,
  INITIAL_MOVEMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_RBAC_ROLES,
  INITIAL_SYSTEM_CONFIG,
  INITIAL_WORK_ORDERS,
} from '../data/initialErpData';
import type {
  AuditLogEntry,
  AuditResult,
  EmployeeRecord,
  ErpNotification,
  InventoryItem,
  MileageAlert,
  ModuleRoute,
  MovementRecord,
  PurchaseOrder,
  RbacRole,
  ServiceBay,
  SystemConfig,
  TerminalName,
  WorkOrder,
} from '../types/erp';

export type GlobalModalType =
  | null
  | { type: 'new-movement' }
  | { type: 'new-work-order'; prefillUnit?: string }
  | { type: 'new-inventory-entry'; prefillSku?: string }
  | { type: 'new-purchase-order'; prefillSku?: string }
  | { type: 'new-employee' }
  | { type: 'assign-bay'; bayId: string }
  | { type: 'route-breakdown' }
  | { type: 'preventive-program' }
  | { type: 'movement-detail'; movementId: string }
  | { type: 'kardex-detail'; sku: string }
  | { type: 'work-order-detail'; orderId: string }
  | { type: 'edit-rbac'; roleId: string }
  | { type: 'command-search' };

interface ErpState {
  movements: MovementRecord[];
  inventory: InventoryItem[];
  purchaseOrders: PurchaseOrder[];
  bays: ServiceBay[];
  workOrders: WorkOrder[];
  mileageAlerts: MileageAlert[];
  employees: EmployeeRecord[];
  systemConfig: SystemConfig;
  rbacRoles: RbacRole[];
  auditLogs: AuditLogEntry[];
  notifications: ErpNotification[];
}

interface ErpContextValue extends ErpState {
  activeRoute: ModuleRoute;
  setActiveRoute: (route: ModuleRoute) => void;
  selectedTerminal: TerminalName;
  setSelectedTerminal: (terminal: TerminalName) => void;
  globalSearchQuery: string;
  setGlobalSearchQuery: (q: string) => void;
  activeModal: GlobalModalType;
  setActiveModal: (modal: GlobalModalType) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  // Actions
  approveMovement: (id: string) => void;
  addMovement: (mov: Omit<MovementRecord, 'id' | 'dateTime'>) => void;
  confirmPurchaseOrder: (orderId: string) => void;
  addPurchaseOrder: (order: Omit<PurchaseOrder, 'id' | 'received'>) => void;
  adjustInventoryStock: (sku: string, delta: number, reference: string) => void;
  assignUnitToBay: (bayId: string, unit: string, service: string, mechanic: string) => void;
  addWorkOrder: (order: Omit<WorkOrder, 'id'>) => void;
  updateWorkOrderStatus: (orderId: string, status: WorkOrder['status']) => void;
  resolveMileageAlert: (alertId: string) => void;
  stampAllPayroll: () => void;
  addEmployee: (emp: Omit<EmployeeRecord, 'netPay'>) => void;
  saveSystemConfig: (cfg: Partial<SystemConfig>) => void;
  updateRolePermissions: (roleId: string, permissions: RbacRole['permissions']) => void;
  markNotificationRead: (id: string) => void;
  appendAuditLog: (
    module: string,
    action: string,
    highlightCode?: string,
    result?: AuditResult
  ) => void;
}

const STORAGE_KEY = 'rutafacil_erp_state_v1';

const DEFAULT_STATE: ErpState = {
  movements: INITIAL_MOVEMENTS,
  inventory: INITIAL_INVENTORY,
  purchaseOrders: INITIAL_PURCHASE_ORDERS,
  bays: INITIAL_BAYS,
  workOrders: INITIAL_WORK_ORDERS,
  mileageAlerts: INITIAL_MILEAGE_ALERTS,
  employees: INITIAL_EMPLOYEES,
  systemConfig: INITIAL_SYSTEM_CONFIG,
  rbacRoles: INITIAL_RBAC_ROLES,
  auditLogs: INITIAL_AUDIT_LOGS,
  notifications: INITIAL_NOTIFICATIONS,
};

function loadInitialState(): ErpState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ErpState>;
    return {
      movements: parsed.movements ?? INITIAL_MOVEMENTS,
      inventory: parsed.inventory ?? INITIAL_INVENTORY,
      purchaseOrders: parsed.purchaseOrders ?? INITIAL_PURCHASE_ORDERS,
      bays: parsed.bays ?? INITIAL_BAYS,
      workOrders: parsed.workOrders ?? INITIAL_WORK_ORDERS,
      mileageAlerts: parsed.mileageAlerts ?? INITIAL_MILEAGE_ALERTS,
      employees: parsed.employees ?? INITIAL_EMPLOYEES,
      systemConfig: parsed.systemConfig ?? INITIAL_SYSTEM_CONFIG,
      rbacRoles: parsed.rbacRoles ?? INITIAL_RBAC_ROLES,
      auditLogs: parsed.auditLogs ?? INITIAL_AUDIT_LOGS,
      notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function nowFormatted(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function nowHuman(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `25 May 2025, ${hh}:${mi}`;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export const ErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<ErpState>(loadInitialState);
  const [activeRoute, setActiveRoute] = useState<ModuleRoute>('resumen-ejecutivo');
  const [selectedTerminal, setSelectedTerminal] =
    useState<TerminalName>('Terminal Central C. Juárez');
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [activeModal, setActiveModal] = useState<GlobalModalType>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const appendAuditLog = useCallback(
    (
      module: string,
      action: string,
      highlightCode?: string,
      result: AuditResult = 'Exitoso'
    ) => {
      const entry: AuditLogEntry = {
        id: `AUD-${Date.now()}`,
        timestamp: nowFormatted(),
        user: 'Ing. Roberto Morales',
        role: 'Director General',
        module,
        action,
        highlightCode,
        ip: '187.190.42.101',
        result,
      };
      setState((prev) => ({
        ...prev,
        auditLogs: [entry, ...prev.auditLogs],
      }));
    },
    []
  );

  const approveMovement = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        movements: prev.movements.map((m) =>
          m.id === id ? { ...m, status: 'Aprobado', actionLabel: 'Póliza' } : m
        ),
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Finanzas',
            action: 'Aprobación de Movimiento',
            highlightCode: id,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Movimiento ${id} aprobado y registrado en póliza contable.`);
    },
    [showToast]
  );

  const addMovement = useCallback(
    (mov: Omit<MovementRecord, 'id' | 'dateTime'>) => {
      const nextNum = 843 + Math.floor(Math.random() * 100);
      const id = `MOV-2025-0${nextNum}`;
      const newMov: MovementRecord = {
        ...mov,
        id,
        dateTime: nowHuman(),
      };
      setState((prev) => ({
        ...prev,
        movements: [newMov, ...prev.movements],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: mov.module,
            action: `Alta de Movimiento (${mov.concept})`,
            highlightCode: id,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Movimiento ${id} registrado correctamente.`);
    },
    [showToast]
  );

  const confirmPurchaseOrder = useCallback(
    (orderId: string) => {
      setState((prev) => {
        const order = prev.purchaseOrders.find((o) => o.id === orderId);
        if (!order || order.received) return prev;

        const updatedInventory = prev.inventory.map((item) =>
          item.sku === order.sku
            ? {
                ...item,
                stock: item.stock + order.qty,
                kardexHistory: [
                  {
                    date: nowHuman(),
                    type: 'Entrada' as const,
                    qty: order.qty,
                    reference: `Recepción ${order.id}`,
                    user: 'Ing. Roberto Morales',
                  },
                  ...item.kardexHistory,
                ],
              }
            : item
        );

        return {
          ...prev,
          purchaseOrders: prev.purchaseOrders.map((o) =>
            o.id === orderId ? { ...o, received: true } : o
          ),
          inventory: updatedInventory,
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowFormatted(),
              user: 'Ing. Roberto Morales',
              role: 'Director General',
              module: 'Inventario',
              action: `Recepción Orden de Compra (+${order.qty} ${order.sku})`,
              highlightCode: order.id,
              ip: '187.190.42.101',
              result: 'Exitoso',
            },
            ...prev.auditLogs,
          ],
        };
      });
      showToast(`Entrada confirmada para ${orderId}. Kardex y costo medio actualizados.`);
    },
    [showToast]
  );

  const addPurchaseOrder = useCallback(
    (order: Omit<PurchaseOrder, 'id' | 'received'>) => {
      const id = `OC-2025-0${143 + Math.floor(Math.random() * 50)}`;
      const newOrder: PurchaseOrder = { ...order, id, received: false };
      setState((prev) => ({
        ...prev,
        purchaseOrders: [newOrder, ...prev.purchaseOrders],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Inventario',
            action: `Emisión Orden de Compra (${order.sku})`,
            highlightCode: id,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Orden de compra ${id} enviada a ${order.supplier}.`);
    },
    [showToast]
  );

  const adjustInventoryStock = useCallback(
    (sku: string, delta: number, reference: string) => {
      setState((prev) => ({
        ...prev,
        inventory: prev.inventory.map((item) => {
          if (item.sku !== sku) return item;
          const nextStock = Math.max(0, item.stock + delta);
          return {
            ...item,
            stock: nextStock,
            kardexHistory: [
              {
                date: nowHuman(),
                type: delta >= 0 ? ('Entrada' as const) : ('Salida' as const),
                qty: delta,
                reference,
                user: 'Ing. Roberto Morales',
              },
              ...item.kardexHistory,
            ],
          };
        }),
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Inventario',
            action: `Movimiento de Stock (${delta >= 0 ? '+' : ''}${delta})`,
            highlightCode: sku,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Stock de ${sku} actualizado en Kardex.`);
    },
    [showToast]
  );

  const assignUnitToBay = useCallback(
    (bayId: string, unit: string, service: string, mechanic: string) => {
      setState((prev) => ({
        ...prev,
        bays: prev.bays.map((b) =>
          b.id === bayId
            ? {
                ...b,
                status: 'En Servicio',
                unit,
                service,
                mechanic,
                progress: 10,
              }
            : b
        ),
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Mantenimiento',
            action: `Asignación de ${unit} a bahía de servicio`,
            highlightCode: bayId.toUpperCase(),
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Unidad ${unit} ingresada a bahía de servicio.`);
    },
    [showToast]
  );

  const addWorkOrder = useCallback(
    (order: Omit<WorkOrder, 'id'>) => {
      const id = `OT-2025-0${413 + Math.floor(Math.random() * 80)}`;
      const newOrder: WorkOrder = { ...order, id };
      setState((prev) => ({
        ...prev,
        workOrders: [newOrder, ...prev.workOrders],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Mantenimiento',
            action: `Apertura de Orden de Taller (${order.unit})`,
            highlightCode: id,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Orden de taller ${id} creada para ${order.unit}.`);
    },
    [showToast]
  );

  const updateWorkOrderStatus = useCallback(
    (orderId: string, status: WorkOrder['status']) => {
      setState((prev) => ({
        ...prev,
        workOrders: prev.workOrders.map((o) =>
          o.id === orderId ? { ...o, status } : o
        ),
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Mantenimiento',
            action: `Cambio de estado a "${status}"`,
            highlightCode: orderId,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Orden ${orderId} actualizada a: ${status}.`);
    },
    [showToast]
  );

  const resolveMileageAlert = useCallback(
    (alertId: string) => {
      setState((prev) => ({
        ...prev,
        mileageAlerts: prev.mileageAlerts.map((a) =>
          a.id === alertId ? { ...a, resolved: true } : a
        ),
      }));
    },
    []
  );

  const stampAllPayroll = useCallback(() => {
    setState((prev) => ({
      ...prev,
      employees: prev.employees.map((e) =>
        e.status === 'Pendiente' ? { ...e, status: 'Timbrado' } : e
      ),
      auditLogs: [
        {
          id: `AUD-${Date.now()}`,
          timestamp: nowFormatted(),
          user: 'Ing. Roberto Morales',
          role: 'Director General',
          module: 'Recursos Humanos',
          action: 'Timbrado masivo de recibos CFDI 4.0',
          highlightCode: 'NOM-Q10-2025',
          ip: '187.190.42.101',
          result: 'Exitoso',
        },
        ...prev.auditLogs,
      ],
    }));
    showToast('Recibos CFDI 4.0 timbrados ante el SAT correctamente.');
  }, [showToast]);

  const addEmployee = useCallback(
    (emp: Omit<EmployeeRecord, 'netPay'>) => {
      const netPay = Math.max(0, emp.earnings - emp.deductions);
      const record: EmployeeRecord = { ...emp, netPay };
      setState((prev) => ({
        ...prev,
        employees: [record, ...prev.employees],
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Recursos Humanos',
            action: `Registro de colaborador (${emp.name})`,
            highlightCode: emp.id,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast(`Colaborador ${emp.name} (${emp.id}) registrado en prenómina.`);
    },
    [showToast]
  );

  const saveSystemConfig = useCallback(
    (cfg: Partial<SystemConfig>) => {
      setState((prev) => ({
        ...prev,
        systemConfig: { ...prev.systemConfig, ...cfg },
        auditLogs: [
          {
            id: `AUD-${Date.now()}`,
            timestamp: nowFormatted(),
            user: 'Ing. Roberto Morales',
            role: 'Director General',
            module: 'Configuración',
            action: 'Actualización de parámetros de concesión y umbrales',
            highlightCode: prev.systemConfig.concessionId,
            ip: '187.190.42.101',
            result: 'Exitoso',
          },
          ...prev.auditLogs,
        ],
      }));
      showToast('Parámetros de concesión y reglas fiscales guardados correctamente.');
    },
    [showToast]
  );

  const updateRolePermissions = useCallback(
    (roleId: string, permissions: RbacRole['permissions']) => {
      setState((prev) => {
        const target = prev.rbacRoles.find((r) => r.id === roleId);
        return {
          ...prev,
          rbacRoles: prev.rbacRoles.map((r) =>
            r.id === roleId ? { ...r, permissions } : r
          ),
          auditLogs: [
            {
              id: `AUD-${Date.now()}`,
              timestamp: nowFormatted(),
              user: 'Ing. Roberto Morales',
              role: 'Director General',
              module: 'Configuración',
              action: `Actualización permisos RBAC (${target?.name ?? roleId})`,
              ip: '187.190.42.101',
              result: 'Exitoso',
            },
            ...prev.auditLogs,
          ],
        };
      });
      showToast('Permisos RBAC actualizados y auditados.');
    },
    [showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  }, []);

  return (
    <ErpContext.Provider
      value={{
        ...state,
        activeRoute,
        setActiveRoute,
        selectedTerminal,
        setSelectedTerminal,
        globalSearchQuery,
        setGlobalSearchQuery,
        activeModal,
        setActiveModal,
        toastMessage,
        showToast,
        approveMovement,
        addMovement,
        confirmPurchaseOrder,
        addPurchaseOrder,
        adjustInventoryStock,
        assignUnitToBay,
        addWorkOrder,
        updateWorkOrderStatus,
        resolveMileageAlert,
        stampAllPayroll,
        addEmployee,
        saveSystemConfig,
        updateRolePermissions,
        markNotificationRead,
        appendAuditLog,
      }}
    >
      {children}
    </ErpContext.Provider>
  );
};

export function useErp(): ErpContextValue {
  const ctx = useContext(ErpContext);
  if (!ctx) throw new Error('useErp must be used within ErpProvider');
  return ctx;
}
