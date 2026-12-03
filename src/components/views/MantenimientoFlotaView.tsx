import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Wrench,
  CalendarClock,
  Plus,
  BusFront,
  TrendingUp,
  AlertTriangle,
  Banknote,
  ShieldCheck,
  Clock,
  User,
  Gauge,
  CalendarCheck,
  Eye,
  CheckCircle2,
  Package,
  AlertCircle,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { formatMXN } from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { WorkOrder } from '../../types/erp';
import { QuickCreateKind } from '../layout/TopHeader';

interface MantenimientoFlotaViewProps {
  onOpenQuickCreate: (kind: QuickCreateKind) => void;
}

export const MantenimientoFlotaView: React.FC<MantenimientoFlotaViewProps> = ({
  onOpenQuickCreate,
}) => {
  const {
    workshopBays,
    workOrders,
    operationalUnitsCount,
    totalUnitsCount,
    assignUnitToBay,
    advanceWorkOrderStatus,
    createWorkOrder,
    showToast,
  } = useErp();

  const [taller, setTaller] = useState<'central' | 'barra'>('central');
  const [orderFilter, setOrderFilter] = useState<'all' | 'Preventivo' | 'Correctivo'>('all');
  const [assignBayId, setAssignBayId] = useState<string | null>(null);
  const [bayUnidad, setBayUnidad] = useState('U-18');
  const [bayServicio, setBayServicio] = useState('Servicio Preventivo 15,000 km');
  const [bayMecanico, setBayMecanico] = useState('Carlos Ruiz');

  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const visibleBays = useMemo(
    () => workshopBays.filter((b) => b.taller === taller),
    [workshopBays, taller]
  );

  const occupiedCount = visibleBays.filter((b) => b.estado !== 'Disponible').length;
  const availableCount = visibleBays.length - occupiedCount;

  const filteredOrders = useMemo(() => {
    return workOrders.filter((o) => orderFilter === 'all' || o.tipo === orderFilter);
  }, [workOrders, orderFilter]);

  const activeCount = workOrders.filter((o) => o.estado !== 'Terminado').length;
  const preventiveCount = workOrders.filter((o) => o.tipo === 'Preventivo').length;
  const correctiveCount = workOrders.filter((o) => o.tipo === 'Correctivo').length;
  const availabilityPct = ((operationalUnitsCount / totalUnitsCount) * 100).toFixed(1);

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <nav className="flex items-center gap-1.5 text-[11px] font-bold text-secondary uppercase tracking-wider">
            <span>ERP RutaFácil</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span>Operaciones</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-primary">Mantenimiento de Flota</span>
          </nav>
          <h1 className="font-display text-2xl font-bold text-on-surface tracking-tight">
            Control de Mantenimiento Preventivo y Correctivo de Flota
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-surface-container-lowest px-3 py-2 rounded-lg border border-outline-variant/40 shadow-sm">
            <Wrench className="w-4 h-4 text-primary shrink-0" />
            <select
              aria-label="Seleccionar taller"
              value={taller}
              onChange={(e) => setTaller(e.target.value as 'central' | 'barra')}
              className="bg-transparent text-xs font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
            >
              <option value="central">Taller Central C. Juárez</option>
              <option value="barra">Base Barra Norte</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setScheduleOpen(true)}
            className="inline-flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg text-xs font-semibold border border-outline-variant/40 shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            <CalendarClock className="w-4 h-4 text-primary" />
            <span>Programa Preventivo</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenQuickCreate('workorder')}
            className="inline-flex items-center gap-1.5 bg-primary-container text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm hover:bg-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Orden de Taller</span>
          </button>
        </div>
      </section>

      {/* Top 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">Disponibilidad de Flota</span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-3xl font-numeric font-bold text-on-surface">{availabilityPct}%</span>
                <span className="text-xs font-numeric text-on-surface-variant">
                  ({operationalUnitsCount}/{totalUnitsCount})
                </span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0">
              <BusFront className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              +2.1% vs semana anterior
            </span>
            <span className="text-xs text-secondary">Unidades activas</span>
          </div>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">Órdenes Activas en Taller</span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-3xl font-numeric font-bold text-on-surface">{activeCount}</span>
                <span className="text-xs text-on-surface-variant">órdenes</span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-xs text-on-surface-variant tabular-nums">
              {preventiveCount} Preventivas / {correctiveCount} Correctivas
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-error-container text-on-error-container text-[11px] font-bold w-fit">
              <AlertTriangle className="w-3.5 h-3.5" />2 unidades paradas &gt; 48 hrs (U-09, U-22)
            </span>
          </div>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">Costo Promedio por Unidad</span>
              <div className="text-3xl font-numeric font-bold text-on-surface mt-1">$12,450.00</div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0">
              <Banknote className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
              -4.5% ahorro
            </span>
            <span className="text-xs text-secondary">MXN / mes</span>
          </div>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">Cumplimiento Preventivo</span>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="text-3xl font-numeric font-bold text-on-surface">88.5%</span>
                <span className="text-xs text-on-surface-variant">(Meta ≥ 90%)</span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-container-high text-on-surface text-[11px] font-bold">
              <Clock className="w-3.5 h-3.5 text-primary" />4 unidades próximas a servicio
            </span>
          </div>
        </article>
      </section>

      {/* Middle 2 Columns: Bays (7 cols) & Mileage Alerts (5 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-on-surface">
                Estado de Fosas y Bahías de Servicio
              </h2>
              <span className="text-xs text-secondary">
                {taller === 'barra'
                  ? 'Base Barra Norte · 2 bahías operativas'
                  : 'Taller Central C. Juárez · 4 bahías operativas'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-low text-on-surface-variant text-xs font-semibold self-start">
              {occupiedCount} Ocupadas / {availableCount} Disponible
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleBays.map((bay) => {
              const isAvailable = bay.estado === 'Disponible';
              const isCritical = bay.estado === 'Crítico';
              return (
                <div
                  key={bay.id}
                  className="bg-surface-container-low rounded-lg p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-bold ${
                        isAvailable ? 'text-secondary' : 'text-primary'
                      }`}
                    >
                      {bay.nombre}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        isCritical
                          ? 'bg-error-container text-on-error-container'
                          : isAvailable
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-primary-fixed text-on-primary-fixed'
                      }`}
                    >
                      {bay.estado}
                    </span>
                  </div>

                  {isAvailable ? (
                    <>
                      <div className="py-1">
                        <div className="text-xs font-bold text-on-surface">Sin unidad asignada</div>
                        <div className="text-xs text-on-surface-variant">Lista para ingreso inmediato</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAssignBayId(bay.id)}
                        className="w-full py-1.5 rounded bg-surface-container-lowest text-primary text-xs font-bold shadow-sm hover:bg-primary-fixed transition-colors cursor-pointer"
                      >
                        + Asignar Unidad
                      </button>
                    </>
                  ) : (
                    <>
                      <div>
                        <div className="text-xs font-bold text-on-surface">{bay.unidad}</div>
                        <div className="text-xs text-on-surface-variant">{bay.servicio}</div>
                      </div>
                      <div className="flex items-center justify-between text-xs text-secondary">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          {bay.mecanico}
                        </span>
                        <span className="font-numeric font-semibold text-on-surface">{bay.progreso}%</span>
                      </div>
                      <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCritical ? 'bg-error' : 'bg-primary-container'
                          }`}
                          style={{ width: `${bay.progreso}%` }}
                        />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Mileage Alerts */}
        <div className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-on-surface">
                Alertas de Kilometraje y Vencimientos
              </h2>
              <span className="text-xs text-secondary">Prioridad operativa y cumplimiento normativo</span>
            </div>
            <span className="px-2.5 py-1 rounded bg-error-container text-on-error-container text-xs font-bold">
              3 Activas
            </span>
          </div>

          <ul className="flex flex-col gap-3">
            <li className="bg-error-container/50 rounded-lg p-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-on-surface">Unidad U-09</span>
                    <span className="px-2 py-0.5 rounded bg-error text-on-error text-[10px] font-bold">
                      Vencido
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Excedió <strong className="font-numeric text-on-surface">420 km</strong> de servicio preventivo (15,000 km).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(workOrders[0] ?? null)}
                className="text-xs font-bold text-error hover:underline shrink-0 cursor-pointer"
              >
                Atender
              </button>
            </li>

            <li className="bg-surface-container-low rounded-lg p-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <Gauge className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-on-surface">Unidad U-34</span>
                    <span className="px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-[10px] font-bold">
                      Próximo
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Revisión de balatas y tambores en <strong className="font-numeric text-on-surface">300 km</strong>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  createWorkOrder({
                    unidad: 'U-34',
                    modelo: 'Mercedes Boxer',
                    tipo: 'Preventivo',
                    descripcion: 'Revisión preventiva de balatas y tambores',
                    mecanico: 'Carlos Ruiz',
                    costoEstimado: 5200,
                    taller: 'central',
                  })
                }
                className="text-xs font-bold text-primary hover:underline shrink-0 cursor-pointer"
              >
                Programar
              </button>
            </li>

            <li className="bg-surface-container-low rounded-lg p-3.5 flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CalendarCheck className="w-5 h-5 text-on-tertiary-fixed-variant shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-on-surface">Unidad U-18</span>
                    <span className="px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold">
                      Normativo
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Verificación vehicular próxima (vence en <strong className="font-numeric text-on-surface">5 días</strong>).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast('Cita de verificación vehicular agendada para Unidad U-18 (28 Mayo, 09:00 hrs).')
                }
                className="text-xs font-bold text-primary hover:underline shrink-0 cursor-pointer"
              >
                Agendar
              </button>
            </li>
          </ul>
        </div>
      </section>

      {/* Bottom Zone: Work Orders Table */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-on-surface">
              Órdenes de Trabajo y Bitácora de Taller
            </h2>
            <span className="text-xs text-secondary">Registro activo de intervenciones en flota Tuxpan</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-surface-container-low p-1 rounded-lg">
            {(['all', 'Preventivo', 'Correctivo'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setOrderFilter(tab)}
                className={`px-3 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer ${
                  orderFilter === tab
                    ? 'bg-primary-container text-white shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab === 'all' ? 'Todas' : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase">
                <th className="py-3 px-4">Folio</th>
                <th className="py-3 px-4">Unidad / Modelo</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Descripción de Falla o Servicio</th>
                <th className="py-3 px-4">Mecánico Asignado</th>
                <th className="py-3 px-4 text-right">Costo Estimado</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low text-xs text-on-surface">
              {filteredOrders.map((wo) => (
                <tr key={wo.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3 px-4 font-numeric font-bold text-primary whitespace-nowrap">
                    {wo.folio}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-bold text-on-surface">{wo.unidad}</div>
                    <div className="text-secondary">{wo.modelo}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        wo.tipo === 'Preventivo'
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {wo.tipo}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant">{wo.descripcion}</td>
                  <td className="py-3 px-4 whitespace-nowrap">{wo.mecanico}</td>
                  <td className="py-3 px-4 text-right font-numeric font-semibold whitespace-nowrap">
                    {formatMXN(wo.costoEstimado)}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold ${
                        wo.estado === 'Crítico'
                          ? 'bg-error-container text-on-error-container'
                          : wo.estado === 'Terminado'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : wo.estado === 'Esperando Refacción'
                          ? 'bg-surface-container-high text-on-surface'
                          : 'bg-primary-fixed text-on-primary-fixed'
                      }`}
                    >
                      {wo.estado === 'Terminado' ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : wo.estado === 'Esperando Refacción' ? (
                        <Package className="w-3.5 h-3.5" />
                      ) : wo.estado === 'Crítico' ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <Wrench className="w-3.5 h-3.5" />
                      )}
                      {wo.estado}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(wo)}
                      title="Ver detalle de orden"
                      className="p-1.5 rounded hover:bg-surface-container-high text-on-surface-variant transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal: Asignar Unidad a Bahía */}
      <Modal
        open={Boolean(assignBayId)}
        onClose={() => setAssignBayId(null)}
        title="Asignar Unidad a Bahía Disponible"
        subtitle="Ingresa autobús al foso de servicio y registra mecánico responsable"
      >
        <form
          className="flex flex-col gap-4 text-xs"
          onSubmit={(e) => {
            e.preventDefault();
            if (assignBayId) {
              assignUnitToBay(assignBayId, bayUnidad, bayServicio, bayMecanico);
              setAssignBayId(null);
            }
          }}
        >
          <div>
            <label className="block font-semibold text-secondary mb-1">Unidad</label>
            <input
              required
              type="text"
              value={bayUnidad}
              onChange={(e) => setBayUnidad(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-secondary mb-1">Servicio a Realizar</label>
            <input
              required
              type="text"
              value={bayServicio}
              onChange={(e) => setBayServicio(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block font-semibold text-secondary mb-1">Mecánico Responsable</label>
            <select
              value={bayMecanico}
              onChange={(e) => setBayMecanico(e.target.value)}
              className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
            >
              <option>Carlos Ruiz</option>
              <option>Luis Hernández</option>
              <option>Miguel Ángel Soto</option>
              <option>Alberto Ramos</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAssignBayId(null)}
              className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-semibold cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-primary-container text-white font-semibold hover:bg-primary cursor-pointer"
            >
              Confirmar Ingreso
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Detalle de Orden de Trabajo */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Orden de Taller ${selectedOrder?.folio ?? ''}`}
        subtitle={`${selectedOrder?.unidad ?? ''} · ${selectedOrder?.modelo ?? ''}`}
      >
        {selectedOrder && (
          <div className="flex flex-col gap-4 text-xs">
            <div className="bg-surface-container-low p-4 rounded-lg grid grid-cols-2 gap-3">
              <div>
                <span className="text-secondary block">Tipo de Intervención</span>
                <strong className="text-on-surface">{selectedOrder.tipo}</strong>
              </div>
              <div>
                <span className="text-secondary block">Mecánico Asignado</span>
                <strong className="text-on-surface">{selectedOrder.mecanico}</strong>
              </div>
              <div>
                <span className="text-secondary block">Costo Estimado</span>
                <strong className="font-numeric text-on-surface">
                  {formatMXN(selectedOrder.costoEstimado)} MXN
                </strong>
              </div>
              <div>
                <span className="text-secondary block">Estado Actual</span>
                <strong className="text-primary">{selectedOrder.estado}</strong>
              </div>
            </div>
            <div className="bg-surface-container-low p-3 rounded-lg">
              <span className="text-secondary block mb-1">Descripción de Falla / Servicio</span>
              <span className="text-on-surface font-medium">{selectedOrder.descripcion}</span>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {selectedOrder.estado !== 'Terminado' && (
                <button
                  type="button"
                  onClick={() => {
                    advanceWorkOrderStatus(selectedOrder.id);
                    setSelectedOrder(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-primary-container text-white font-semibold hover:bg-primary cursor-pointer"
                >
                  {selectedOrder.estado === 'En Proceso'
                    ? 'Marcar como Terminado'
                    : 'Pasar a En Proceso'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-lg bg-surface-container text-on-surface font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Programa Preventivo */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Programa Preventivo Mayo – Junio 2025"
        subtitle="Próximas unidades programadas por umbral de 10,000 km / 15,000 km"
      >
        <div className="flex flex-col gap-2.5 text-xs">
          {[
            { u: 'U-34 · Mercedes Boxer', km: '14,700 km', fecha: '26 May 2025', srv: 'Balatas y Tambores' },
            { u: 'U-18 · Marcopolo Torino', km: '9,850 km', fecha: '28 May 2025', srv: 'Verificación + Aceite' },
            { u: 'U-41 · Mercedes Boxer', km: '14,520 km', fecha: '30 May 2025', srv: 'Afinación Mayor' },
          ].map((item) => (
            <div key={item.u} className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
              <div>
                <div className="font-bold text-on-surface">{item.u}</div>
                <div className="text-secondary">
                  {item.srv} · Odómetro {item.km}
                </div>
              </div>
              <span className="font-numeric font-semibold text-primary">{item.fecha}</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
