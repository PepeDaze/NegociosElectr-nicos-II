import React, { useEffect, useState } from 'react';
import { INITIAL_ROUTE_REVENUE } from '../data/initialErpData';
import { useErp } from '../context/ErpContext';
import type { MovementModule, RbacRole, WorkOrderStatus } from '../types/erp';
import { formatMxn } from '../utils/formatAndExport';

export const ErpModals: React.FC = () => {
  const {
    activeModal,
    setActiveModal,
    movements,
    inventory,
    workOrders,
    employees,
    rbacRoles,
    selectedTerminal,
    setActiveRoute,
    approveMovement,
    addMovement,
    addWorkOrder,
    updateWorkOrderStatus,
    adjustInventoryStock,
    addPurchaseOrder,
    assignUnitToBay,
    addEmployee,
    updateRolePermissions,
  } = useErp();

  // Close on Escape
  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, setActiveModal]);

  if (!activeModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
    >
      <div className="bg-surface-container-lowest rounded-xl shadow-2xl border border-outline-variant/40 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {activeModal.type === 'command-search' && (
          <CommandSearchBody
            onClose={() => setActiveModal(null)}
            movements={movements}
            inventory={inventory}
            workOrders={workOrders}
            employees={employees}
            onSelectRoute={(route) => {
              setActiveRoute(route);
              setActiveModal(null);
            }}
            onSelectMovement={(id) => setActiveModal({ type: 'movement-detail', movementId: id })}
            onSelectSku={(sku) => setActiveModal({ type: 'kardex-detail', sku })}
            onSelectOrder={(id) => setActiveModal({ type: 'work-order-detail', orderId: id })}
          />
        )}

        {activeModal.type === 'new-movement' && (
          <NewMovementForm
            defaultTerminal={
              selectedTerminal === 'Todas las Terminales'
                ? 'Terminal Central C. Juárez'
                : selectedTerminal
            }
            onClose={() => setActiveModal(null)}
            onSubmit={(data) => {
              addMovement(data);
              setActiveModal(null);
            }}
          />
        )}

        {activeModal.type === 'new-work-order' && (
          <NewWorkOrderForm
            prefillUnit={activeModal.prefillUnit}
            onClose={() => setActiveModal(null)}
            onSubmit={(data) => {
              addWorkOrder(data);
              setActiveModal(null);
            }}
          />
        )}

        {activeModal.type === 'new-inventory-entry' && (
          <NewInventoryEntryForm
            inventory={inventory}
            prefillSku={activeModal.prefillSku}
            onClose={() => setActiveModal(null)}
            onSubmit={(sku, delta, ref) => {
              adjustInventoryStock(sku, delta, ref);
              setActiveModal(null);
            }}
          />
        )}

        {activeModal.type === 'new-purchase-order' && (
          <NewPurchaseOrderForm
            inventory={inventory}
            prefillSku={activeModal.prefillSku}
            onClose={() => setActiveModal(null)}
            onSubmit={(data) => {
              addPurchaseOrder(data);
              setActiveModal(null);
            }}
          />
        )}

        {activeModal.type === 'new-employee' && (
          <NewEmployeeForm
            onClose={() => setActiveModal(null)}
            onSubmit={(data) => {
              addEmployee(data);
              setActiveModal(null);
            }}
          />
        )}

        {activeModal.type === 'assign-bay' && (
          <AssignBayForm
            bayId={activeModal.bayId}
            onClose={() => setActiveModal(null)}
            onSubmit={(unit, service, mechanic) => {
              assignUnitToBay(activeModal.bayId, unit, service, mechanic);
              setActiveModal(null);
            }}
          />
        )}

        {activeModal.type === 'route-breakdown' && (
          <RouteBreakdownModal onClose={() => setActiveModal(null)} />
        )}

        {activeModal.type === 'preventive-program' && (
          <PreventiveProgramModal
            onClose={() => setActiveModal(null)}
            onScheduleOrder={(unit) =>
              setActiveModal({ type: 'new-work-order', prefillUnit: unit })
            }
          />
        )}

        {activeModal.type === 'movement-detail' && (
          <MovementDetailModal
            movement={movements.find((m) => m.id === activeModal.movementId)}
            onApprove={(id) => {
              approveMovement(id);
              setActiveModal(null);
            }}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal.type === 'kardex-detail' && (
          <KardexDetailModal
            item={inventory.find((i) => i.sku === activeModal.sku)}
            onAdjust={(sku) => setActiveModal({ type: 'new-inventory-entry', prefillSku: sku })}
            onPurchase={(sku) => setActiveModal({ type: 'new-purchase-order', prefillSku: sku })}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal.type === 'work-order-detail' && (
          <WorkOrderDetailModal
            order={workOrders.find((w) => w.id === activeModal.orderId)}
            onChangeStatus={(id, status) => {
              updateWorkOrderStatus(id, status);
              setActiveModal(null);
            }}
            onClose={() => setActiveModal(null)}
          />
        )}

        {activeModal.type === 'edit-rbac' && (
          <EditRbacModal
            role={rbacRoles.find((r) => r.id === activeModal.roleId)}
            onSave={(roleId, perms) => {
              updateRolePermissions(roleId, perms);
              setActiveModal(null);
            }}
            onClose={() => setActiveModal(null)}
          />
        )}
      </div>
    </div>
  );
};

/* ---------------- Sub-Modals ---------------- */

const ModalHeader: React.FC<{ title: string; subtitle?: string; onClose: () => void }> = ({
  title,
  subtitle,
  onClose,
}) => (
  <div className="flex items-start justify-between gap-4 p-5 border-b border-outline-variant/30">
    <div>
      <h3 className="text-[18px] font-bold text-on-surface">{title}</h3>
      {subtitle && <p className="text-[13px] text-on-surface-variant mt-0.5">{subtitle}</p>}
    </div>
    <button
      type="button"
      onClick={onClose}
      className="p-1.5 rounded-lg hover:bg-surface-container-low text-on-surface-variant cursor-pointer"
      aria-label="Cerrar ventana"
    >
      <span className="material-symbols-outlined text-[20px]">close</span>
    </button>
  </div>
);

const CommandSearchBody: React.FC<{
  onClose: () => void;
  movements: ReturnType<typeof useErp>['movements'];
  inventory: ReturnType<typeof useErp>['inventory'];
  workOrders: ReturnType<typeof useErp>['workOrders'];
  employees: ReturnType<typeof useErp>['employees'];
  onSelectRoute: (r: ReturnType<typeof useErp>['activeRoute']) => void;
  onSelectMovement: (id: string) => void;
  onSelectSku: (sku: string) => void;
  onSelectOrder: (id: string) => void;
}> = ({
  onClose,
  movements,
  inventory,
  workOrders,
  employees,
  onSelectRoute,
  onSelectMovement,
  onSelectSku,
  onSelectOrder,
}) => {
  const [q, setQ] = useState('');
  const ql = q.toLowerCase().trim();

  const matchedMovs = movements
    .filter(
      (m) =>
        !ql ||
        m.id.toLowerCase().includes(ql) ||
        m.concept.toLowerCase().includes(ql) ||
        m.reference.toLowerCase().includes(ql)
    )
    .slice(0, 4);

  const matchedSkus = inventory
    .filter(
      (i) =>
        !ql ||
        i.sku.toLowerCase().includes(ql) ||
        i.name.toLowerCase().includes(ql)
    )
    .slice(0, 3);

  const matchedOrders = workOrders
    .filter(
      (w) =>
        !ql ||
        w.id.toLowerCase().includes(ql) ||
        w.unit.toLowerCase().includes(ql) ||
        w.description.toLowerCase().includes(ql)
    )
    .slice(0, 3);

  const matchedEmps = employees
    .filter(
      (e) =>
        !ql ||
        e.id.toLowerCase().includes(ql) ||
        e.name.toLowerCase().includes(ql)
    )
    .slice(0, 2);

  return (
    <div className="p-4 flex flex-col gap-3">
      <div className="relative">
        <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary text-[20px]">
          search
        </span>
        <input
          autoFocus
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar folio (MOV-2025-0842), SKU, unidad (U-09) o empleado..."
          className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg pl-10 pr-20 py-2.5 text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
        />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-secondary bg-surface-container-highest px-2 py-0.5 rounded cursor-pointer"
        >
          ESC
        </button>
      </div>

      <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto pt-1">
        {matchedMovs.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary px-2 mb-1">
              Movimientos y Pólizas
            </div>
            {matchedMovs.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMovement(m.id)}
                className="w-full text-left flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-container-low cursor-pointer"
              >
                <div className="min-w-0">
                  <span className="font-numeric-data text-[12px] font-bold text-primary mr-2">
                    {m.id}
                  </span>
                  <span className="text-[13px] font-medium text-on-surface">{m.concept}</span>
                </div>
                <span className="font-numeric-data text-[12px] font-bold text-on-surface shrink-0">
                  {formatMxn(m.amount, true)}
                </span>
              </button>
            ))}
          </div>
        )}

        {matchedOrders.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary px-2 mb-1">
              Órdenes de Taller
            </div>
            {matchedOrders.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => onSelectOrder(w.id)}
                className="w-full text-left flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-container-low cursor-pointer"
              >
                <div>
                  <span className="font-numeric-data text-[12px] font-bold text-primary mr-2">
                    {w.id}
                  </span>
                  <span className="text-[13px] font-medium text-on-surface">
                    {w.unit} — {w.description}
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-on-surface-variant">{w.status}</span>
              </button>
            ))}
          </div>
        )}

        {matchedSkus.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary px-2 mb-1">
              Refacciones / Kardex
            </div>
            {matchedSkus.map((i) => (
              <button
                key={i.sku}
                type="button"
                onClick={() => onSelectSku(i.sku)}
                className="w-full text-left flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-container-low cursor-pointer"
              >
                <div>
                  <span className="font-numeric-data text-[12px] font-bold text-primary mr-2">
                    {i.sku}
                  </span>
                  <span className="text-[13px] font-medium text-on-surface">{i.name}</span>
                </div>
                <span className="font-numeric-data text-[12px] text-secondary">
                  {i.stock} {i.unit}
                </span>
              </button>
            ))}
          </div>
        )}

        {matchedEmps.length > 0 && (
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary px-2 mb-1">
              Personal y Nómina
            </div>
            {matchedEmps.map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => onSelectRoute('recursos-humanos-y-nomina')}
                className="w-full text-left flex items-center justify-between px-3 py-2 rounded-lg hover:bg-surface-container-low cursor-pointer"
              >
                <div>
                  <span className="font-numeric-data text-[12px] font-bold text-primary mr-2">
                    {e.id}
                  </span>
                  <span className="text-[13px] font-medium text-on-surface">{e.name}</span>
                </div>
                <span className="text-[12px] text-secondary">{e.shift}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const NewMovementForm: React.FC<{
  defaultTerminal: Exclude<ReturnType<typeof useErp>['selectedTerminal'], 'Todas las Terminales'>;
  onClose: () => void;
  onSubmit: (data: Parameters<ReturnType<typeof useErp>['addMovement']>[0]) => void;
}> = ({ defaultTerminal, onClose, onSubmit }) => {
  const [module, setModule] = useState<MovementModule>('Finanzas');
  const [concept, setConcept] = useState('');
  const [reference, setReference] = useState('');
  const [responsible, setResponsible] = useState('Ing. Roberto Morales');
  const [flowType, setFlowType] = useState<'ingreso' | 'egreso'>('ingreso');
  const [amount, setAmount] = useState('15000');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Math.abs(Number(amount) || 0);
    if (!concept.trim() || num <= 0) return;
    onSubmit({
      module,
      concept: concept.trim(),
      reference: reference.trim() || 'Registro directo en ERP',
      responsible: responsible.trim() || 'Ing. Roberto Morales',
      amount: flowType === 'ingreso' ? num : -num,
      status: flowType === 'ingreso' ? 'Aprobado' : 'Pendiente',
      actionLabel: flowType === 'ingreso' ? 'Póliza' : 'Aprobar',
      terminal: defaultTerminal,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader
        title="Registrar Movimiento Contable / Logístico"
        subtitle={`Terminal asignada: ${defaultTerminal}`}
        onClose={onClose}
      />
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Módulo</label>
          <select
            value={module}
            onChange={(e) => setModule(e.target.value as MovementModule)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px] text-on-surface"
          >
            <option value="Finanzas">Finanzas</option>
            <option value="Combustible">Combustible</option>
            <option value="Taller">Taller</option>
            <option value="Inventario">Inventario</option>
            <option value="Recursos Humanos">Recursos Humanos</option>
            <option value="Suscripciones">Suscripciones</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Tipo de Flujo</label>
          <select
            value={flowType}
            onChange={(e) => setFlowType(e.target.value as 'ingreso' | 'egreso')}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px] text-on-surface"
          >
            <option value="ingreso">Ingreso (+)</option>
            <option value="egreso">Egreso (-)</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">Concepto</label>
          <input
            required
            type="text"
            value={concept}
            onChange={(e) => setConcept(e.target.value)}
            placeholder="Ej. Recaudación Boletera Vespertina Ruta R-01"
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px] text-on-surface"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Referencia / Unidad
          </label>
          <input
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Ej. Factura F-9012 o Unidad U-18"
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px] text-on-surface"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Monto (MXN)
          </label>
          <input
            required
            type="number"
            min="1"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 font-numeric-data text-[14px] text-on-surface"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">Responsable</label>
          <input
            type="text"
            value={responsible}
            onChange={(e) => setResponsible(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px] text-on-surface"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Guardar Movimiento
        </button>
      </div>
    </form>
  );
};

const NewWorkOrderForm: React.FC<{
  prefillUnit?: string;
  onClose: () => void;
  onSubmit: (data: Parameters<ReturnType<typeof useErp>['addWorkOrder']>[0]) => void;
}> = ({ prefillUnit, onClose, onSubmit }) => {
  const [unit, setUnit] = useState(prefillUnit || 'U-18');
  const [model, setModel] = useState('Mercedes Boxer');
  const [type, setType] = useState<'Preventivo' | 'Correctivo'>('Preventivo');
  const [description, setDescription] = useState('');
  const [mechanic, setMechanic] = useState('Carlos Ruiz');
  const [estimatedCost, setEstimatedCost] = useState('4500');
  const [workshop, setWorkshop] = useState<'central' | 'barra'>('central');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unit.trim() || !description.trim()) return;
    onSubmit({
      unit: unit.trim(),
      model,
      type,
      description: description.trim(),
      mechanic,
      estimatedCost: Number(estimatedCost) || 0,
      status: type === 'Correctivo' ? 'Crítico' : 'En Proceso',
      workshop,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader
        title="Nueva Orden de Trabajo de Taller"
        subtitle="Apertura de intervención para flota Tuxpan"
        onClose={onClose}
      />
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Unidad</label>
          <input
            required
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            placeholder="Ej. U-18"
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Modelo</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            <option value="Mercedes Boxer">Mercedes Boxer</option>
            <option value="Marcopolo Torino">Marcopolo Torino</option>
            <option value="International 4700">International 4700</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Tipo</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'Preventivo' | 'Correctivo')}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            <option value="Preventivo">Preventivo</option>
            <option value="Correctivo">Correctivo</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Taller</label>
          <select
            value={workshop}
            onChange={(e) => setWorkshop(e.target.value as 'central' | 'barra')}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            <option value="central">Taller Central C. Juárez</option>
            <option value="barra">Base Barra Norte</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Descripción de Falla o Servicio
          </label>
          <input
            required
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej. Afinación preventiva 15,000 km y revisión de balatas"
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Mecánico Asignado
          </label>
          <input
            type="text"
            value={mechanic}
            onChange={(e) => setMechanic(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Costo Estimado (MXN)
          </label>
          <input
            type="number"
            min="0"
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 font-numeric-data text-[14px]"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Crear Orden
        </button>
      </div>
    </form>
  );
};

const NewInventoryEntryForm: React.FC<{
  inventory: ReturnType<typeof useErp>['inventory'];
  prefillSku?: string;
  onClose: () => void;
  onSubmit: (sku: string, delta: number, ref: string) => void;
}> = ({ inventory, prefillSku, onClose, onSubmit }) => {
  const [sku, setSku] = useState(prefillSku || inventory[0]?.sku || '');
  const [mode, setMode] = useState<'entrada' | 'salida'>('entrada');
  const [qty, setQty] = useState('5');
  const [reference, setReference] = useState('Recepción almacén C. Juárez');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Math.abs(parseInt(qty, 10) || 0);
    if (!sku || n <= 0) return;
    onSubmit(sku, mode === 'entrada' ? n : -n, reference);
  };

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader
        title="Registrar Entrada / Ajuste de Inventario"
        subtitle="Actualización directa en Kardex y existencias"
        onClose={onClose}
      />
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">Refacción (SKU)</label>
          <select
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            {inventory.map((i) => (
              <option key={i.sku} value={i.sku}>
                {i.sku} — {i.name} (Stock: {i.stock})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Movimiento</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as 'entrada' | 'salida')}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            <option value="entrada">Entrada (+)</option>
            <option value="salida">Salida a Taller (-)</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Cantidad</label>
          <input
            required
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 font-numeric-data text-[14px]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Referencia / Folio OT o Factura
          </label>
          <input
            required
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Aplicar en Kardex
        </button>
      </div>
    </form>
  );
};

const NewPurchaseOrderForm: React.FC<{
  inventory: ReturnType<typeof useErp>['inventory'];
  prefillSku?: string;
  onClose: () => void;
  onSubmit: (data: Parameters<ReturnType<typeof useErp>['addPurchaseOrder']>[0]) => void;
}> = ({ inventory, prefillSku, onClose, onSubmit }) => {
  const initialItem = inventory.find((i) => i.sku === prefillSku) || inventory[0];
  const [sku, setSku] = useState(initialItem?.sku || '');
  const [qty, setQty] = useState('10');
  const [etaLabel, setEtaLabel] = useState('48 Horas • Puerto Tuxpan');

  const selectedItem = inventory.find((i) => i.sku === sku) || initialItem;
  const totalAmount = (selectedItem?.unitCost || 0) * (parseInt(qty, 10) || 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = Math.max(1, parseInt(qty, 10) || 1);
    if (!selectedItem) return;
    onSubmit({
      supplier: selectedItem.supplier,
      description: `${n} ${selectedItem.unit} ${selectedItem.name}`,
      amount: selectedItem.unitCost * n,
      etaLabel,
      sku: selectedItem.sku,
      qty: n,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader
        title="Generar Orden de Compra a Proveedor"
        subtitle="Reabastecimiento automático con cotejo CFDI 4.0"
        onClose={onClose}
      />
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Artículo a Solicitar
          </label>
          <select
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            {inventory.map((i) => (
              <option key={i.sku} value={i.sku}>
                {i.sku} — {i.name} (Stock: {i.stock}/{i.minStock})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Cantidad</label>
          <input
            required
            type="number"
            min="1"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 font-numeric-data text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Entrega Estimada
          </label>
          <input
            type="text"
            value={etaLabel}
            onChange={(e) => setEtaLabel(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div className="sm:col-span-2 bg-surface-container-low rounded-lg p-3 flex items-center justify-between">
          <div>
            <div className="text-[12px] text-secondary">Proveedor Habitual</div>
            <div className="text-[14px] font-semibold text-on-surface">
              {selectedItem?.supplier}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[12px] text-secondary">Total Estimado</div>
            <div className="font-numeric-data text-[16px] font-bold text-primary">
              {formatMxn(totalAmount)} MXN
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Emitir Orden de Compra
        </button>
      </div>
    </form>
  );
};

const NewEmployeeForm: React.FC<{
  onClose: () => void;
  onSubmit: (data: Parameters<ReturnType<typeof useErp>['addEmployee']>[0]) => void;
}> = ({ onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [roleAndBase, setRoleAndBase] = useState('Operador Ruta R-01 / Terminal C. Juárez');
  const [shift, setShift] = useState<'Matutino' | 'Vespertino'>('Matutino');
  const [daysWorked, setDaysWorked] = useState('15');
  const [earnings, setEarnings] = useState('4850');
  const [deductions, setDeductions] = useState('612.40');
  const [status, setStatus] = useState<'Pendiente' | 'Timbrado' | 'Incapacidad'>('Pendiente');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      id: `EMP-0${170 + Math.floor(Math.random() * 80)}`,
      name: name.trim(),
      roleAndBase,
      shift,
      daysWorked: Number(daysWorked) || 15,
      earnings: Number(earnings) || 0,
      deductions: Number(deductions) || 0,
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader
        title="Registrar Colaborador o Incidencia de Nómina"
        subtitle="Alta directa en prenómina quincenal Tuxpan"
        onClose={onClose}
      />
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Nombre Completo
          </label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Fernando Castellanos Reyes"
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Puesto y Base Asignada
          </label>
          <input
            required
            type="text"
            value={roleAndBase}
            onChange={(e) => setRoleAndBase(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Turno</label>
          <select
            value={shift}
            onChange={(e) => setShift(e.target.value as 'Matutino' | 'Vespertino')}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            <option value="Matutino">Matutino</option>
            <option value="Vespertino">Vespertino</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">Estado</label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as 'Pendiente' | 'Timbrado' | 'Incapacidad')
            }
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            <option value="Pendiente">Pendiente</option>
            <option value="Timbrado">Timbrado</option>
            <option value="Incapacidad">Incapacidad</option>
          </select>
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Días Laborados
          </label>
          <input
            type="number"
            min="0"
            max="15"
            value={daysWorked}
            onChange={(e) => setDaysWorked(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 font-numeric-data text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Percepciones (MXN)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={earnings}
            onChange={(e) => setEarnings(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 font-numeric-data text-[14px]"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Deducciones IMSS/ISR (MXN)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={deductions}
            onChange={(e) => setDeductions(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 font-numeric-data text-[14px]"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Guardar Registro
        </button>
      </div>
    </form>
  );
};

const AssignBayForm: React.FC<{
  bayId: string;
  onClose: () => void;
  onSubmit: (unit: string, service: string, mechanic: string) => void;
}> = ({ bayId, onClose, onSubmit }) => {
  const [unit, setUnit] = useState('U-34 Mercedes Boxer');
  const [service, setService] = useState('Revisión de Balatas y Tambores');
  const [mechanic, setMechanic] = useState('Carlos Ruiz');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!unit.trim() || !service.trim()) return;
    onSubmit(unit.trim(), service.trim(), mechanic.trim() || 'Carlos Ruiz');
  };

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader
        title="Asignar Unidad a Bahía de Servicio"
        subtitle={`Bahía seleccionada: ${bayId.toUpperCase()}`}
        onClose={onClose}
      />
      <div className="p-5 flex flex-col gap-4">
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Unidad / Modelo
          </label>
          <input
            required
            type="text"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Servicio a Realizar
          </label>
          <input
            required
            type="text"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Mecánico Responsable
          </label>
          <input
            required
            type="text"
            value={mechanic}
            onChange={(e) => setMechanic(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Ingresar a Bahía
        </button>
      </div>
    </form>
  );
};

const RouteBreakdownModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div>
    <ModalHeader
      title="Desglose Operativo por Ruta — Tuxpan, Ver."
      subtitle="Boletaje semanal, consumo diésel y margen neto por corredor"
      onClose={onClose}
    />
    <div className="p-5 overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase">
            <th className="py-2.5 px-3">Ruta</th>
            <th className="py-2.5 px-3 text-right">Unidades</th>
            <th className="py-2.5 px-3 text-right">Pasajeros</th>
            <th className="py-2.5 px-3 text-right">Recaudo</th>
            <th className="py-2.5 px-3 text-right">Diésel</th>
            <th className="py-2.5 px-3 text-right">Margen</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container text-[13px]">
          {INITIAL_ROUTE_REVENUE.map((r) => (
            <tr key={r.routeCode} className="hover:bg-surface-container-low/60">
              <td className="py-2.5 px-3">
                <div className="font-bold text-primary">{r.routeCode}</div>
                <div className="text-[12px] text-on-surface-variant">{r.routeName}</div>
              </td>
              <td className="py-2.5 px-3 text-right font-numeric-data">{r.units}</td>
              <td className="py-2.5 px-3 text-right font-numeric-data">
                {r.passengers.toLocaleString('es-MX')}
              </td>
              <td className="py-2.5 px-3 text-right font-numeric-data font-bold text-[#0D6832]">
                {formatMxn(r.revenue)}
              </td>
              <td className="py-2.5 px-3 text-right font-numeric-data">
                {formatMxn(r.dieselCost)}
              </td>
              <td className="py-2.5 px-3 text-right font-numeric-data font-bold text-primary">
                {r.marginPct}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const PreventiveProgramModal: React.FC<{
  onClose: () => void;
  onScheduleOrder: (unit: string) => void;
}> = ({ onClose, onScheduleOrder }) => {
  const schedule = [
    { unit: 'U-09', model: 'Mercedes Boxer', km: '15,420 km', due: 'Vencido (+420 km)', critical: true },
    { unit: 'U-34', model: 'Mercedes Boxer', km: '14,700 km', due: 'En 300 km', critical: false },
    { unit: 'U-18', model: 'Marcopolo Torino', km: '9,850 km', due: 'Verificación en 5 días', critical: false },
    { unit: 'U-27', model: 'International 4700', km: '14,210 km', due: 'En 790 km', critical: false },
  ];

  return (
    <div>
      <ModalHeader
        title="Programa de Mantenimiento Preventivo"
        subtitle="Proyección por odómetro satelital GPS (Intervalo cada 10,000 / 15,000 km)"
        onClose={onClose}
      />
      <div className="p-5 flex flex-col gap-3">
        {schedule.map((item) => (
          <div
            key={item.unit}
            className="bg-surface-container-low rounded-lg p-3.5 flex items-center justify-between gap-3"
          >
            <div>
              <div className="text-[14px] font-bold text-on-surface">
                {item.unit} • {item.model}
              </div>
              <div className="text-[12px] text-on-surface-variant font-numeric-data">
                Odómetro actual: {item.km} ·{' '}
                <span className={item.critical ? 'text-error font-bold' : 'text-primary font-semibold'}>
                  {item.due}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onScheduleOrder(item.unit)}
              className="px-3 py-1.5 rounded-lg bg-primary-container text-white text-[12px] font-semibold hover:bg-primary cursor-pointer shrink-0"
            >
              Generar Orden
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const MovementDetailModal: React.FC<{
  movement?: ReturnType<typeof useErp>['movements'][number];
  onApprove: (id: string) => void;
  onClose: () => void;
}> = ({ movement, onApprove, onClose }) => {
  if (!movement) return null;
  return (
    <div>
      <ModalHeader
        title={`Detalle de Movimiento ${movement.id}`}
        subtitle={`${movement.module} · ${movement.dateTime}`}
        onClose={onClose}
      />
      <div className="p-5 flex flex-col gap-3 text-[14px]">
        <div className="bg-surface-container-low rounded-lg p-4 grid grid-cols-2 gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Concepto</div>
            <div className="font-semibold text-on-surface mt-0.5">{movement.concept}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Monto MXN</div>
            <div
              className={`font-numeric-data text-[16px] font-bold mt-0.5 ${
                movement.amount >= 0 ? 'text-[#0D6832]' : 'text-on-surface'
              }`}
            >
              {formatMxn(movement.amount, true)} MXN
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Referencia</div>
            <div className="text-on-surface-variant mt-0.5">{movement.reference}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Responsable</div>
            <div className="text-on-surface mt-0.5">{movement.responsible}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Terminal</div>
            <div className="text-on-surface mt-0.5">{movement.terminal}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Estatus Contable</div>
            <div className="font-bold text-primary mt-0.5">{movement.status}</div>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cerrar
        </button>
        {movement.status !== 'Aprobado' && (
          <button
            type="button"
            onClick={() => onApprove(movement.id)}
            className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
          >
            Autorizar y Timbrar Póliza
          </button>
        )}
      </div>
    </div>
  );
};

const KardexDetailModal: React.FC<{
  item?: ReturnType<typeof useErp>['inventory'][number];
  onAdjust: (sku: string) => void;
  onPurchase: (sku: string) => void;
  onClose: () => void;
}> = ({ item, onAdjust, onPurchase, onClose }) => {
  if (!item) return null;
  return (
    <div>
      <ModalHeader
        title={`Historial Kardex: ${item.sku}`}
        subtitle={`${item.name} · Ubicación ${item.location}`}
        onClose={onClose}
      />
      <div className="p-5 flex flex-col gap-4">
        <div className="grid grid-cols-3 gap-3 bg-surface-container-low rounded-lg p-3">
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Existencia Actual</div>
            <div className="font-numeric-data text-[16px] font-bold text-on-surface">
              {item.stock} {item.unit}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Mínimo Seguridad</div>
            <div className="font-numeric-data text-[16px] font-bold text-on-surface">
              {item.minStock} {item.unit}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Costo Promedio</div>
            <div className="font-numeric-data text-[16px] font-bold text-primary">
              {formatMxn(item.unitCost)}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="text-[12px] font-bold uppercase text-secondary">
            Últimos Movimientos de Almacén
          </div>
          {item.kardexHistory.map((k, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between bg-surface-container-low/60 px-3 py-2 rounded-lg text-[13px]"
            >
              <div>
                <span className="font-semibold text-on-surface">{k.type}</span> ·{' '}
                <span className="text-on-surface-variant">{k.reference}</span>
                <div className="text-[11px] text-secondary">
                  {k.date} · {k.user}
                </div>
              </div>
              <span
                className={`font-numeric-data font-bold ${
                  k.qty >= 0 ? 'text-[#0D6832]' : 'text-error'
                }`}
              >
                {k.qty >= 0 ? `+${k.qty}` : k.qty} {item.unit}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={() => onAdjust(item.sku)}
          className="px-3.5 py-2 rounded-lg bg-surface-container text-on-surface text-[13px] font-semibold hover:bg-surface-container-high cursor-pointer"
        >
          Registrar Entrada/Salida
        </button>
        <button
          type="button"
          onClick={() => onPurchase(item.sku)}
          className="px-3.5 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Solicitar Compra
        </button>
      </div>
    </div>
  );
};

const WorkOrderDetailModal: React.FC<{
  order?: ReturnType<typeof useErp>['workOrders'][number];
  onChangeStatus: (id: string, status: WorkOrderStatus) => void;
  onClose: () => void;
}> = ({ order, onChangeStatus, onClose }) => {
  const [status, setStatus] = useState<WorkOrderStatus>(order?.status || 'En Proceso');
  if (!order) return null;

  return (
    <div>
      <ModalHeader
        title={`Orden de Taller ${order.id}`}
        subtitle={`${order.unit} (${order.model}) · ${order.type}`}
        onClose={onClose}
      />
      <div className="p-5 flex flex-col gap-4 text-[14px]">
        <div className="bg-surface-container-low rounded-lg p-4 grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <div className="text-[11px] font-bold uppercase text-secondary">
              Descripción de Falla o Servicio
            </div>
            <div className="font-semibold text-on-surface mt-0.5">{order.description}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Mecánico Asignado</div>
            <div className="text-on-surface mt-0.5">{order.mechanic}</div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase text-secondary">Costo Estimado</div>
            <div className="font-numeric-data font-bold text-primary mt-0.5">
              {formatMxn(order.estimatedCost)} MXN
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[12px] font-semibold text-secondary mb-1">
            Actualizar Estado de la Orden
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as WorkOrderStatus)}
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-[14px]"
          >
            <option value="En Proceso">En Proceso</option>
            <option value="Crítico">Crítico</option>
            <option value="Esperando Refacción">Esperando Refacción</option>
            <option value="Terminado">Terminado</option>
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cerrar
        </button>
        <button
          type="button"
          onClick={() => onChangeStatus(order.id, status)}
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Guardar Estado
        </button>
      </div>
    </div>
  );
};

const EditRbacModal: React.FC<{
  role?: RbacRole;
  onSave: (roleId: string, permissions: RbacRole['permissions']) => void;
  onClose: () => void;
}> = ({ role, onSave, onClose }) => {
  const [perms, setPerms] = useState<RbacRole['permissions']>(
    role?.permissions || {
      finanzasAprobar: false,
      cfdiTimbrado: false,
      inventarioAjuste: false,
      tallerOrdenes: false,
      despachoDiesel: false,
      auditoriaExport: false,
    }
  );
  if (!role) return null;

  const labels: { key: keyof RbacRole['permissions']; label: string }[] = [
    { key: 'finanzasAprobar', label: 'Aprobar pólizas y pagos a proveedores' },
    { key: 'cfdiTimbrado', label: 'Timbrar recibos CFDI 4.0 y nómina ante SAT' },
    { key: 'inventarioAjuste', label: 'Realizar entradas, salidas y ajustes de SKU' },
    { key: 'tallerOrdenes', label: 'Abrir y cerrar órdenes de mantenimiento de flota' },
    { key: 'despachoDiesel', label: 'Registrar cargas de diésel y salidas de base' },
    { key: 'auditoriaExport', label: 'Exportar bitácora criptográfica de auditoría' },
  ];

  return (
    <div>
      <ModalHeader
        title={`Permisos RBAC: ${role.name}`}
        subtitle={`${role.userCount} usuarios asignados · ${role.summary}`}
        onClose={onClose}
      />
      <div className="p-5 flex flex-col gap-2.5">
        {labels.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between gap-3 bg-surface-container-low rounded-lg px-4 py-3 cursor-pointer hover:bg-surface-container"
          >
            <span className="text-[14px] font-medium text-on-surface">{item.label}</span>
            <input
              type="checkbox"
              checked={perms[item.key]}
              onChange={(e) =>
                setPerms((prev) => ({ ...prev, [item.key]: e.target.checked }))
              }
              className="h-4 w-4 accent-primary-container cursor-pointer"
            />
          </label>
        ))}
      </div>
      <div className="flex justify-end gap-2 p-4 border-t border-outline-variant/30 bg-surface-container-low/40">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-lg text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => onSave(role.id, perms)}
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-[13px] font-semibold hover:bg-primary cursor-pointer"
        >
          Guardar Permisos
        </button>
      </div>
    </div>
  );
};
