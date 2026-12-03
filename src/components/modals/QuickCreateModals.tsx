import React, { useState, useMemo } from 'react';
import { Search, ArrowRight, FileText, Wrench, Package, Users } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useErp } from '../../context/ErpContext';
import { MovementModule, WorkOrderType } from '../../types/erp';
import { QuickCreateKind } from '../layout/TopHeader';
import { formatMXN } from '../../utils/formatters';

interface CommandPaletteModalProps {
  open: boolean;
  onClose: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({ open, onClose }) => {
  const { movements, spareParts, workOrders, employees, setActiveModule, setGlobalSearch } = useErp();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: {
      id: string;
      title: string;
      subtitle: string;
      badge: string;
      module: Parameters<typeof setActiveModule>[0];
      icon: 'mov' | 'sku' | 'wo' | 'emp';
    }[] = [];

    movements.forEach((m) => {
      if (!q || `${m.folio} ${m.concepto} ${m.responsable}`.toLowerCase().includes(q)) {
        list.push({
          id: m.id,
          title: `${m.folio} · ${m.concepto}`,
          subtitle: `${m.referencia} · ${formatMXN(m.monto, true)}`,
          badge: 'Finanzas',
          module: 'resumen-ejecutivo',
          icon: 'mov',
        });
      }
    });

    spareParts.forEach((sp) => {
      if (!q || `${sp.sku} ${sp.nombre} ${sp.categoria}`.toLowerCase().includes(q)) {
        list.push({
          id: sp.id,
          title: `${sp.sku} · ${sp.nombre}`,
          subtitle: `Stock: ${sp.stockActual} ${sp.unidadMedida} · ${sp.ubicacion}`,
          badge: 'Inventario',
          module: 'inventario-y-refacciones',
          icon: 'sku',
        });
      }
    });

    workOrders.forEach((wo) => {
      if (!q || `${wo.folio} ${wo.unidad} ${wo.descripcion} ${wo.mecanico}`.toLowerCase().includes(q)) {
        list.push({
          id: wo.id,
          title: `${wo.folio} · Unidad ${wo.unidad} (${wo.modelo})`,
          subtitle: `${wo.descripcion} · ${wo.estado}`,
          badge: 'Taller',
          module: 'mantenimiento-de-flota',
          icon: 'wo',
        });
      }
    });

    employees.forEach((emp) => {
      if (!q || `${emp.empId} ${emp.nombre} ${emp.base}`.toLowerCase().includes(q)) {
        list.push({
          id: emp.id,
          title: `${emp.empId} · ${emp.nombre}`,
          subtitle: `${emp.puesto} · ${emp.base}`,
          badge: 'Nómina',
          module: 'recursos-humanos-y-nomina',
          icon: 'emp',
        });
      }
    });

    return list.slice(0, 10);
  }, [query, movements, spareParts, workOrders, employees]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Búsqueda Global RutaFácil ERP"
      subtitle="Encuentra folios contables, unidades de flota, refacciones SKU o colaboradores"
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Escribe folio (MOV-, OT-, OC-), unidad (U-09), SKU o nombre..."
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg pl-10 pr-4 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
        </div>

        <div className="divide-y divide-surface-container-low max-h-80 overflow-y-auto rounded-lg border border-outline-variant/30">
          {results.length === 0 ? (
            <div className="p-6 text-center text-sm text-secondary">
              No se encontraron registros para &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map((r) => {
              const Icon =
                r.icon === 'mov'
                  ? FileText
                  : r.icon === 'sku'
                  ? Package
                  : r.icon === 'wo'
                  ? Wrench
                  : Users;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setActiveModule(r.module);
                    setGlobalSearch('');
                    onClose();
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-surface-container-low flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-surface-container text-primary shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-on-surface truncate">{r.title}</div>
                      <div className="text-xs text-on-surface-variant truncate">{r.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[11px] font-semibold text-primary bg-surface-container px-2 py-0.5 rounded">
                      {r.badge}
                    </span>
                    <ArrowRight className="w-4 h-4 text-outline" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </Modal>
  );
};

interface QuickCreateModalProps {
  kind: QuickCreateKind | null;
  onClose: () => void;
}

export const QuickCreateModal: React.FC<QuickCreateModalProps> = ({ kind, onClose }) => {
  const {
    selectedTerminal,
    addMovement,
    createWorkOrder,
    createPurchaseOrder,
    addEmployeeOrIncident,
  } = useErp();

  // Movement form
  const [movModule, setMovModule] = useState<MovementModule>('Finanzas');
  const [movConcepto, setMovConcepto] = useState('');
  const [movReferencia, setMovReferencia] = useState('');
  const [movMonto, setMovMonto] = useState('15400');
  const [movTipo, setMovTipo] = useState<'ingreso' | 'egreso'>('ingreso');

  // Work order form
  const [woUnidad, setWoUnidad] = useState('U-18');
  const [woModelo, setWoModelo] = useState('Mercedes Boxer');
  const [woTipo, setWoTipo] = useState<WorkOrderType>('Preventivo');
  const [woDesc, setWoDesc] = useState('');
  const [woMecanico, setWoMecanico] = useState('Carlos Ruiz');
  const [woCosto, setWoCosto] = useState('6500');
  const [woTaller, setWoTaller] = useState<'central' | 'barra'>('central');

  // Purchase order form
  const [poProveedor, setPoProveedor] = useState('Filtros y Mangueras del Norte');
  const [poDesc, setPoDesc] = useState('10 Filtros Separador Diésel MB-904LA');
  const [poMonto, setPoMonto] = useState('8950');
  const [poSku, setPoSku] = useState('SKU-MB-4091');
  const [poCant, setPoCant] = useState('10');

  // Employee form
  const [empNombre, setEmpNombre] = useState('');
  const [empPuesto, setEmpPuesto] = useState('Operador Ruta R-01');
  const [empBase, setEmpBase] = useState('Terminal C. Juárez');
  const [empTurno, setEmpTurno] = useState<'Matutino' | 'Vespertino'>('Matutino');
  const [empPercepciones, setEmpPercepciones] = useState('4850');
  const [empEstado, setEmpEstado] = useState<'Pendiente' | 'Incapacidad'>('Pendiente');

  if (!kind) return null;

  const titles: Record<QuickCreateKind, { title: string; subtitle: string }> = {
    movement: {
      title: 'Registrar Movimiento Contable / Póliza',
      subtitle: 'Se contabiliza en libro diario y bitácora de auditoría.',
    },
    workorder: {
      title: 'Nueva Orden de Trabajo de Taller',
      subtitle: 'Asigna unidad, mecánico y tipo de intervención.',
    },
    purchaseorder: {
      title: 'Generar Orden de Compra',
      subtitle: 'Emite requisición directa a proveedor autorizado.',
    },
    employee: {
      title: 'Registrar Colaborador / Incidencia',
      subtitle: 'Actualiza la prenómina quincenal de Concesión Tuxpan.',
    },
  };

  return (
    <Modal
      open={Boolean(kind)}
      onClose={onClose}
      title={titles[kind].title}
      subtitle={titles[kind].subtitle}
    >
      {kind === 'movement' && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const val = Math.abs(Number(movMonto) || 0);
            addMovement({
              modulo: movModule,
              concepto: movConcepto.trim() || 'Registro Operativo de Terminal',
              referencia: movReferencia.trim() || selectedTerminal,
              responsable: 'Ing. Roberto Morales',
              monto: movTipo === 'ingreso' ? val : -val,
              terminal: selectedTerminal,
            });
            setMovConcepto('');
            setMovReferencia('');
            onClose();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Naturaleza</label>
              <select
                value={movTipo}
                onChange={(e) => setMovTipo(e.target.value as 'ingreso' | 'egreso')}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option value="ingreso">Ingreso (+)</option>
                <option value="egreso">Egreso (-)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Módulo</label>
              <select
                value={movModule}
                onChange={(e) => setMovModule(e.target.value as MovementModule)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option value="Finanzas">Finanzas</option>
                <option value="Combustible">Combustible</option>
                <option value="Taller">Taller</option>
                <option value="Inventario">Inventario</option>
                <option value="Recursos Humanos">Recursos Humanos</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1">Concepto</label>
            <input
              required
              type="text"
              value={movConcepto}
              onChange={(e) => setMovConcepto(e.target.value)}
              placeholder="Ej. Recaudación Ruta Barra Norte Turno Vespertino"
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Referencia</label>
              <input
                type="text"
                value={movReferencia}
                onChange={(e) => setMovReferencia(e.target.value)}
                placeholder="Ej. Corte Caja #04"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Monto (MXN)</label>
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={movMonto}
                onChange={(e) => setMovMonto(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary-container text-white text-sm font-semibold hover:bg-primary cursor-pointer"
            >
              Guardar Movimiento
            </button>
          </div>
        </form>
      )}

      {kind === 'workorder' && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createWorkOrder({
              unidad: woUnidad.trim() || 'U-18',
              modelo: woModelo,
              tipo: woTipo,
              descripcion: woDesc.trim() || 'Revisión general programada',
              mecanico: woMecanico,
              costoEstimado: Number(woCosto) || 4500,
              taller: woTaller,
            });
            setWoDesc('');
            onClose();
          }}
        >
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Unidad</label>
              <input
                required
                type="text"
                value={woUnidad}
                onChange={(e) => setWoUnidad(e.target.value)}
                placeholder="U-18"
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Modelo</label>
              <select
                value={woModelo}
                onChange={(e) => setWoModelo(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option>Mercedes Boxer</option>
                <option>Marcopolo Torino</option>
                <option>International 4700</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Tipo</label>
              <select
                value={woTipo}
                onChange={(e) => setWoTipo(e.target.value as WorkOrderType)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option value="Preventivo">Preventivo</option>
                <option value="Correctivo">Correctivo</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Taller</label>
              <select
                value={woTaller}
                onChange={(e) => setWoTaller(e.target.value as 'central' | 'barra')}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option value="central">Taller Central C. Juárez</option>
                <option value="barra">Base Barra Norte</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1">
              Descripción de Falla o Servicio
            </label>
            <input
              required
              type="text"
              value={woDesc}
              onChange={(e) => setWoDesc(e.target.value)}
              placeholder="Ej. Cambio de balatas eje trasero y purga de aire"
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Mecánico Asignado</label>
              <select
                value={woMecanico}
                onChange={(e) => setWoMecanico(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option>Carlos Ruiz</option>
                <option>Luis Hernández</option>
                <option>Miguel Ángel Soto</option>
                <option>Alberto Ramos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Costo Estimado (MXN)</label>
              <input
                required
                type="number"
                value={woCosto}
                onChange={(e) => setWoCosto(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary-container text-white text-sm font-semibold hover:bg-primary cursor-pointer"
            >
              Crear Orden
            </button>
          </div>
        </form>
      )}

      {kind === 'purchaseorder' && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            createPurchaseOrder({
              proveedor: poProveedor,
              descripcion: poDesc,
              monto: Number(poMonto) || 5000,
              skuRelacionado: poSku || undefined,
              cantidad: Number(poCant) || 1,
            });
            onClose();
          }}
        >
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1">Proveedor</label>
            <input
              required
              type="text"
              value={poProveedor}
              onChange={(e) => setPoProveedor(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1">Descripción de Partida</label>
            <input
              required
              type="text"
              value={poDesc}
              onChange={(e) => setPoDesc(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">SKU (Opcional)</label>
              <input
                type="text"
                value={poSku}
                onChange={(e) => setPoSku(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Cantidad</label>
              <input
                type="number"
                min="1"
                value={poCant}
                onChange={(e) => setPoCant(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Monto (MXN)</label>
              <input
                required
                type="number"
                min="1"
                value={poMonto}
                onChange={(e) => setPoMonto(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary-container text-white text-sm font-semibold hover:bg-primary cursor-pointer"
            >
              Emitir Orden de Compra
            </button>
          </div>
        </form>
      )}

      {kind === 'employee' && (
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            addEmployeeOrIncident({
              nombre: empNombre.trim() || 'Juan Pablo Reyes',
              puesto: empPuesto,
              base: empBase,
              turno: empTurno,
              percepciones: Number(empPercepciones) || 4850,
              estado: empEstado,
            });
            setEmpNombre('');
            onClose();
          }}
        >
          <div>
            <label className="block text-xs font-semibold text-secondary mb-1">Nombre Completo</label>
            <input
              required
              type="text"
              value={empNombre}
              onChange={(e) => setEmpNombre(e.target.value)}
              placeholder="Ej. Fernando Cruz Olivares"
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Puesto</label>
              <input
                required
                type="text"
                value={empPuesto}
                onChange={(e) => setEmpPuesto(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Base Operativa</label>
              <select
                value={empBase}
                onChange={(e) => setEmpBase(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option>Terminal C. Juárez</option>
                <option>Base Barra Norte</option>
                <option>Cobos</option>
                <option>Santiago de la Peña</option>
                <option>Patio Zapote Gordo</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Turno</label>
              <select
                value={empTurno}
                onChange={(e) => setEmpTurno(e.target.value as 'Matutino' | 'Vespertino')}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option value="Matutino">Matutino</option>
                <option value="Vespertino">Vespertino</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Percepciones</label>
              <input
                type="number"
                value={empPercepciones}
                onChange={(e) => setEmpPercepciones(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-secondary mb-1">Estatus</label>
              <select
                value={empEstado}
                onChange={(e) => setEmpEstado(e.target.value as 'Pendiente' | 'Incapacidad')}
                className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
              >
                <option value="Pendiente">Pendiente Timbrado</option>
                <option value="Incapacidad">Incapacidad IMSS</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-sm font-semibold hover:bg-surface-container cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary-container text-white text-sm font-semibold hover:bg-primary cursor-pointer"
            >
              Registrar en Prenómina
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
};
