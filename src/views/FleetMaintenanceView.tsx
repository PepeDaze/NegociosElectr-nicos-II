import React, { useMemo, useState } from 'react';
import { useErp } from '../context/ErpContext';
import { formatMxn } from '../utils/formatAndExport';

export const FleetMaintenanceView: React.FC = () => {
  const {
    bays,
    workOrders,
    mileageAlerts,
    setActiveModal,
    resolveMileageAlert,
    showToast,
  } = useErp();

  const [workshop, setWorkshop] = useState<'central' | 'barra'>('central');
  const [orderFilter, setOrderFilter] = useState<'all' | 'Preventivo' | 'Correctivo'>('all');

  const visibleBays = useMemo(
    () => bays.filter((b) => b.workshop === workshop),
    [bays, workshop]
  );

  const occupiedBays = visibleBays.filter((b) => b.status !== 'Disponible').length;
  const availableBays = visibleBays.length - occupiedBays;

  const filteredOrders = useMemo(
    () =>
      workOrders.filter(
        (o) =>
          (orderFilter === 'all' || o.type === orderFilter) &&
          (workshop === 'central' || o.workshop === workshop)
      ),
    [workOrders, orderFilter, workshop]
  );

  const activeOrders = workOrders.filter((o) => o.status !== 'Terminado');
  const preventiveActive = activeOrders.filter((o) => o.type === 'Preventivo').length;
  const correctiveActive = activeOrders.filter((o) => o.type === 'Correctivo').length;
  const operationalUnits = Math.max(40, 52 - activeOrders.length);
  const availabilityPct = ((operationalUnits / 52) * 100).toFixed(1);

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Encabezado Operativo */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <nav
            aria-label="Migas de pan"
            className="flex items-center gap-1 text-[11px] font-bold text-secondary uppercase tracking-wider"
          >
            <span>ERP RutaFácil</span>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span>Operaciones</span>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span className="text-primary">Mantenimiento de Flota</span>
          </nav>
          <h1 className="text-[24px] lg:text-[26px] font-bold text-on-surface">
            Control de Mantenimiento Preventivo y Correctivo de Flota
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-surface-container-lowest px-3 py-2 rounded-lg shadow-sm">
            <span className="material-symbols-outlined text-primary text-[18px]">build_circle</span>
            <select
              aria-label="Seleccionar taller"
              value={workshop}
              onChange={(e) => setWorkshop(e.target.value as 'central' | 'barra')}
              className="bg-transparent text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
            >
              <option value="central">Taller Central C. Juárez</option>
              <option value="barra">Base Barra Norte</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'preventive-program' })}
            className="flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg text-[13px] font-semibold shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">
              calendar_month
            </span>
            <span>Programa Preventivo</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'new-work-order' })}
            className="flex items-center gap-1.5 bg-primary-container text-on-primary px-4 py-2 rounded-lg text-[13px] font-semibold shadow-sm hover:bg-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Nueva Orden de Taller</span>
          </button>
        </div>
      </section>

      {/* Fila Superior: 4 Tarjetas KPI */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <article className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Disponibilidad de Flota
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[30px] font-numeric-data font-bold text-on-surface">
                  {availabilityPct}%
                </span>
                <span className="font-numeric-data text-[14px] text-on-surface-variant">
                  ({operationalUnits}/52)
                </span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0">
              <span className="material-symbols-outlined text-[22px]">directions_bus</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +2.1% vs semana anterior
            </span>
            <span className="text-[12px] text-secondary">Unidades activas</span>
          </div>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Órdenes Activas en Taller
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[30px] font-numeric-data font-bold text-on-surface">
                  {activeOrders.length + 10}
                </span>
                <span className="text-[12px] text-on-surface-variant">órdenes</span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
              <span className="material-symbols-outlined text-[22px]">engineering</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[12px] text-on-surface-variant tabular-nums">
              {preventiveActive + 6} Preventivas / {correctiveActive + 4} Correctivas
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-error-container text-on-error-container text-[11px] font-bold w-fit">
              <span className="material-symbols-outlined text-[14px]">warning</span>2 unidades
              paradas &gt; 48 hrs (U-09, U-22)
            </span>
          </div>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Costo Promedio por Unidad
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-[28px] font-numeric-data font-bold text-on-surface">
                  $12,450.00
                </span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-primary-fixed flex items-center justify-center text-on-primary-fixed shrink-0">
              <span className="material-symbols-outlined text-[22px]">payments</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-tertiary-fixed text-on-tertiary-fixed text-[11px] font-bold">
              <span className="material-symbols-outlined text-[14px]">savings</span>
              -4.5% ahorro
            </span>
            <span className="text-[12px] text-secondary">MXN / mes</span>
          </div>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Cumplimiento Preventivo
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[30px] font-numeric-data font-bold text-on-surface">
                  88.5%
                </span>
                <span className="text-[12px] text-on-surface-variant tabular-nums">
                  (Meta ≥ 90%)
                </span>
              </div>
            </div>
            <div className="h-10 w-10 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
              <span className="material-symbols-outlined text-[22px]">verified</span>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-surface-container-high text-on-surface text-[11px] font-bold">
              <span className="material-symbols-outlined text-[14px] text-primary">schedule</span>4
              unidades próximas a servicio
            </span>
          </div>
        </article>
      </section>

      {/* Zona Media: Bahías + Alertas */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Izquierda: Bahías (7 cols) */}
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[16px] font-bold text-on-surface">
                Estado de Fosas y Bahías de Servicio
              </h2>
              <span className="text-[12px] text-secondary">
                {workshop === 'central'
                  ? 'Taller Central C. Juárez • 4 bahías operativas'
                  : 'Base Barra Norte • 2 bahías operativas'}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface-container-low text-on-surface-variant text-[11px] font-bold">
              {occupiedBays} Ocupadas / {availableBays} Disponible
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleBays.map((bay) => (
              <div
                key={bay.id}
                className="bg-surface-container-low rounded-lg p-4 flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[13px] font-bold ${
                      bay.status === 'Disponible' ? 'text-secondary' : 'text-primary'
                    }`}
                  >
                    {bay.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      bay.status === 'Crítico'
                        ? 'bg-error-container text-on-error-container'
                        : bay.status === 'Disponible'
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                          : 'bg-primary-fixed text-on-primary-fixed'
                    }`}
                  >
                    {bay.status}
                  </span>
                </div>

                {bay.status === 'Disponible' ? (
                  <>
                    <div className="flex flex-col py-1">
                      <span className="text-[13px] font-semibold text-on-surface">
                        Sin unidad asignada
                      </span>
                      <span className="text-[12px] text-on-surface-variant">{bay.service}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveModal({ type: 'assign-bay', bayId: bay.id })}
                      className="w-full py-1.5 rounded bg-surface-container-lowest text-primary text-[11px] font-bold shadow-sm hover:bg-primary-fixed transition-colors cursor-pointer"
                    >
                      + Asignar Unidad
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-on-surface">{bay.unit}</span>
                      <span className="text-[12px] text-on-surface-variant">{bay.service}</span>
                    </div>
                    <div className="flex items-center justify-between text-[12px] text-secondary">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">person</span>
                        {bay.mechanic}
                      </span>
                      <span className="font-numeric-data font-semibold text-on-surface">
                        {bay.progress}%
                      </span>
                    </div>
                    <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          bay.status === 'Crítico' ? 'bg-error' : 'bg-primary-container'
                        }`}
                        style={{ width: `${bay.progress}%` }}
                      />
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Derecha: Alertas de Kilometraje (5 cols) */}
        <div className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[16px] font-bold text-on-surface">
                Alertas de Kilometraje y Vencimientos
              </h2>
              <span className="text-[12px] text-secondary">
                Prioridad operativa y cumplimiento normativo
              </span>
            </div>
            <span className="px-2.5 py-1 rounded bg-error-container text-on-error-container text-[11px] font-bold">
              {mileageAlerts.filter((a) => !a.resolved).length} Activas
            </span>
          </div>

          <ul className="flex flex-col gap-2.5">
            {mileageAlerts.map((alert) => (
              <li
                key={alert.id}
                className={`rounded-lg p-4 flex items-start justify-between gap-2 ${
                  alert.resolved
                    ? 'bg-surface-container-low/50 opacity-65'
                    : alert.badge === 'Vencido'
                      ? 'bg-error-container/50'
                      : 'bg-surface-container-low'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={`material-symbols-outlined text-[22px] shrink-0 mt-0.5 ${
                      alert.badge === 'Vencido'
                        ? 'text-error'
                        : alert.badge === 'Próximo'
                          ? 'text-primary'
                          : 'text-on-tertiary-fixed-variant'
                    }`}
                  >
                    {alert.badge === 'Vencido'
                      ? 'error'
                      : alert.badge === 'Próximo'
                        ? 'speed'
                        : 'event_upcoming'}
                  </span>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13px] font-bold text-on-surface">{alert.unit}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          alert.resolved
                            ? 'bg-[#E6F4EA] text-[#0D6832]'
                            : alert.badge === 'Vencido'
                              ? 'bg-error text-on-error'
                              : alert.badge === 'Próximo'
                                ? 'bg-primary-fixed text-on-primary-fixed'
                                : 'bg-tertiary-fixed text-on-tertiary-fixed'
                        }`}
                      >
                        {alert.resolved ? 'Programado' : alert.badge}
                      </span>
                    </div>
                    <p className="text-[12px] text-on-surface-variant">{alert.description}</p>
                  </div>
                </div>
                {!alert.resolved && (
                  <button
                    type="button"
                    onClick={() => {
                      resolveMileageAlert(alert.id);
                      setActiveModal({
                        type: 'new-work-order',
                        prefillUnit: alert.unit.replace('Unidad ', ''),
                      });
                      showToast(`Abriendo orden preventiva para ${alert.unit}.`);
                    }}
                    className={`text-[11px] font-bold hover:underline shrink-0 cursor-pointer ${
                      alert.badge === 'Vencido' ? 'text-error' : 'text-primary'
                    }`}
                  >
                    {alert.actionLabel}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Zona Inferior: Tabla de Órdenes de Trabajo */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[16px] font-bold text-on-surface">
              Órdenes de Trabajo y Bitácora de Taller
            </h2>
            <span className="text-[12px] text-secondary">
              Registro activo de intervenciones en flota Tuxpan
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', 'Preventivo', 'Correctivo'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setOrderFilter(f)}
                className={`px-3 py-1.5 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                  orderFilter === f
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {f === 'all' ? 'Todas' : f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase">
                <th className="py-3 px-4 rounded-tl-lg">Folio</th>
                <th className="py-3 px-4">Unidad / Modelo</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Descripción de Falla o Servicio</th>
                <th className="py-3 px-4">Mecánico Asignado</th>
                <th className="py-3 px-4 text-right">Costo Estimado</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-right rounded-tr-lg">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-[14px] text-on-surface divide-y divide-surface-container-low">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3 px-4 font-numeric-data text-primary font-bold whitespace-nowrap">
                    {order.id}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex flex-col">
                      <span className="text-[13px] font-bold text-on-surface">{order.unit}</span>
                      <span className="text-[12px] text-secondary">{order.model}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        order.type === 'Preventivo'
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : 'bg-secondary-container text-on-secondary-container'
                      }`}
                    >
                      {order.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant">{order.description}</td>
                  <td className="py-3 px-4 whitespace-nowrap">{order.mechanic}</td>
                  <td className="py-3 px-4 text-right font-numeric-data tabular-nums whitespace-nowrap">
                    {formatMxn(order.estimatedCost)}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold ${
                        order.status === 'Crítico'
                          ? 'bg-error-container text-on-error-container'
                          : order.status === 'Esperando Refacción'
                            ? 'bg-surface-container-high text-on-surface'
                            : order.status === 'Terminado'
                              ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                              : 'bg-primary-fixed text-on-primary-fixed'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {order.status === 'Crítico'
                          ? 'priority_high'
                          : order.status === 'Esperando Refacción'
                            ? 'inventory_2'
                            : order.status === 'Terminado'
                              ? 'check_circle'
                              : 'build'}
                      </span>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveModal({ type: 'work-order-detail', orderId: order.id })
                      }
                      className="p-1.5 rounded hover:bg-surface-container-high text-on-surface-variant transition-colors cursor-pointer"
                      title="Ver y actualizar detalle"
                    >
                      <span className="material-symbols-outlined text-[18px]">visibility</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
