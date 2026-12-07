import React, { useMemo, useState } from 'react';
import { useErp } from '../context/ErpContext';
import type { MovementModule, MovementStatus } from '../types/erp';
import { downloadCsv, formatMxn } from '../utils/formatAndExport';

const WEEKLY_CASHFLOW = [
  { day: 'Lun 19', income: 118, expense: 76, label: 'Lunes 19 Mayo' },
  { day: 'Mar 20', income: 124, expense: 72, label: 'Martes 20 Mayo' },
  { day: 'Mié 21', income: 131, expense: 88, label: 'Miércoles 21 Mayo' },
  { day: 'Jue 22', income: 122, expense: 70, label: 'Jueves 22 Mayo' },
  { day: 'Vie 23', income: 145, expense: 95, label: 'Viernes 23 Mayo' },
  { day: 'Sáb 24', income: 168, expense: 84, label: 'Día Pico Turístico', isPeak: true },
  { day: 'Dom 25', income: 137, expense: 97, label: 'Domingo 25 Mayo' },
];

const PERIOD_MULTIPLIER: Record<string, number> = {
  'Semana Actual: 19 - 25 Mayo 2025': 1,
  'Mes de Mayo 2025': 4,
  'Q2 Trimestre 2025': 11.4,
  'Ejercicio Fiscal 2025': 21.8,
};

export const OperationsOverviewView: React.FC = () => {
  const {
    movements,
    workOrders,
    inventory,
    selectedTerminal,
    approveMovement,
    setActiveModal,
    setActiveRoute,
    showToast,
  } = useErp();

  const [period, setPeriod] = useState('Semana Actual: 19 - 25 Mayo 2025');
  const [hoveredDayIdx, setHoveredDayIdx] = useState<number>(5);
  const [tableSearch, setTableSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState<string>('Todos');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [pageSize, setPageSize] = useState<number>(6);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [lastSynced, setLastSynced] = useState<string>('Hoy, 10:42 AM');

  const multiplier = PERIOD_MULTIPLIER[period] ?? 1;
  const activeOrdersCount = workOrders.filter((w) => w.status !== 'Terminado').length;
  const preventiveCount = workOrders.filter(
    (w) => w.status !== 'Terminado' && w.type === 'Preventivo'
  ).length;
  const correctiveCount = workOrders.filter(
    (w) => w.status !== 'Terminado' && w.type === 'Correctivo'
  ).length;

  const criticalFilterItem = inventory.find((i) => i.sku === 'SKU-MB-4091');
  const invoiceF8921 = movements.find((m) => m.id === 'MOV-2025-0835');

  const filteredMovements = useMemo(() => {
    const q = tableSearch.toLowerCase().trim();
    return movements.filter((m) => {
      const matchesTerminal =
        selectedTerminal === 'Todas las Terminales' || m.terminal === selectedTerminal;
      const matchesQuery =
        !q ||
        m.id.toLowerCase().includes(q) ||
        m.concept.toLowerCase().includes(q) ||
        m.reference.toLowerCase().includes(q) ||
        m.responsible.toLowerCase().includes(q);
      const matchesModule =
        moduleFilter === 'Todos' ||
        (moduleFilter === 'Finanzas / Ingresos' &&
          (m.module === 'Finanzas' || m.module === 'Suscripciones')) ||
        (moduleFilter === 'Inventario / Diésel' &&
          (m.module === 'Inventario' || m.module === 'Combustible')) ||
        (moduleFilter === 'Mantenimiento / Taller' && m.module === 'Taller') ||
        (moduleFilter === 'Recursos Humanos' && m.module === 'Recursos Humanos');
      const matchesStatus = statusFilter === 'Todos' || m.status === statusFilter;
      return matchesTerminal && matchesQuery && matchesModule && matchesStatus;
    });
  }, [movements, selectedTerminal, tableSearch, moduleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMovements.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleMovements = filteredMovements.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleExportSummary = () => {
    downloadCsv(
      'RutaFacil_Informe_Operativo_2025.csv',
      ['Folio', 'Fecha/Hora', 'Módulo', 'Concepto', 'Referencia', 'Responsable', 'Monto MXN', 'Estado'],
      filteredMovements.map((m) => [
        m.id,
        m.dateTime,
        m.module,
        m.concept,
        m.reference,
        m.responsible,
        m.amount,
        m.status,
      ])
    );
    showToast('Informe contable exportado en formato CSV compatible con Excel.');
  };

  const handleSync = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setLastSynced(`Hoy, ${hh}:${mm}`);
    showToast('Sincronización satelital y de cajas de cobro actualizada.');
  };

  const activeDay = WEEKLY_CASHFLOW[hoveredDayIdx] ?? WEEKLY_CASHFLOW[5];

  return (
    <div className="flex flex-col w-full">
      {/* SECTION HEADER & BREADCRUMBS */}
      <section aria-labelledby="page-title" className="flex flex-col gap-2 mb-6">
        <nav
          aria-label="Migas de pan"
          className="flex items-center gap-1 text-on-surface-variant text-[12px]"
        >
          <span className="hover:text-primary transition-colors">ERP RutaFácil</span>
          <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
          <button
            type="button"
            onClick={() => setActiveRoute('finanzas-y-contabilidad')}
            className="hover:text-primary transition-colors cursor-pointer"
          >
            Operaciones y Finanzas
          </button>
          <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
          <span aria-current="page" className="text-on-surface font-semibold text-[13px]">
            Resumen Ejecutivo
          </span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-1">
          <div>
            <h1
              id="page-title"
              className="text-[26px] lg:text-[30px] font-bold text-on-surface tracking-tight leading-tight"
            >
              Panel General de Control y Rentabilidad Operativa
            </h1>
            <p className="text-[14px] text-on-surface-variant mt-1 max-w-4xl">
              Monitoreo consolidado de ingresos por boletaje, combustible diésel, mantenimiento y
              órdenes de compra en tiempo real.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              aria-label="Rango de fecha"
              className="inline-flex items-center gap-1.5 bg-surface-container-low px-3 py-1.5 rounded-lg shadow-sm"
            >
              <span className="material-symbols-outlined text-primary text-[18px]">
                calendar_today
              </span>
              <select
                aria-label="Seleccionar periodo fiscal"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="bg-transparent text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
              >
                <option>Semana Actual: 19 - 25 Mayo 2025</option>
                <option>Mes de Mayo 2025</option>
                <option>Q2 Trimestre 2025</option>
                <option>Ejercicio Fiscal 2025</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportSummary}
              className="inline-flex items-center gap-1.5 bg-surface-container-lowest text-on-surface hover:bg-surface-container-high px-4 py-2 rounded-lg text-[13px] font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">download</span>
              <span>Exportar Informe (PDF/XLSX)</span>
            </button>

            <button
              type="button"
              onClick={handleSync}
              className="inline-flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface-variant px-3 py-2 rounded-lg text-[12px] shadow-sm transition-colors cursor-pointer"
              title="Actualizar sincronización satelital"
            >
              <span className="material-symbols-outlined text-[16px] text-primary">sync</span>
              <span>
                Actualizado: <strong>{lastSynced}</strong>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* TOP ROW: 4 FINANCIAL & OPERATIONAL KPI CARDS */}
      <section
        aria-label="Indicadores clave de desempeño"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6"
      >
        {/* Card 1: Balance Mensual Neto */}
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Balance Mensual Neto
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold text-[#0D6832] bg-[#E6F4EA]">
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
              +12.4%
            </span>
          </div>
          <div className="my-1">
            <div className="text-[24px] font-numeric-data text-on-surface tracking-tight font-bold">
              {formatMxn(1482930 * (multiplier === 1 ? 1 : multiplier * 0.28))}{' '}
              <span className="text-[12px] text-secondary font-normal">MXN</span>
            </div>
            <p className="text-[12px] text-on-surface-variant mt-1 tabular-nums">
              Ingresos $3,840,500 vs. Egresos $2,357,570
            </p>
          </div>
          <div className="mt-3 pt-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-secondary mb-1">
              <span>Meta Mensual Recaudación</span>
              <span className="font-numeric-data text-on-surface">84% alcanzado</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={84}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full bg-surface-container-high h-2 rounded-full overflow-hidden"
            >
              <div className="bg-primary-container h-full rounded-full" style={{ width: '84%' }} />
            </div>
          </div>
        </article>

        {/* Card 2: Combustible e Insumos */}
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Combustible e Insumos
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold text-[#0D6832] bg-[#E6F4EA]">
              <span className="material-symbols-outlined text-[14px]">arrow_downward</span>
              -4.1%
            </span>
          </div>
          <div className="my-1">
            <div className="text-[24px] font-numeric-data text-on-surface tracking-tight font-bold">
              $842,160.00 <span className="text-[12px] text-secondary font-normal">MXN</span>
            </div>
            <p className="text-[12px] text-on-surface-variant mt-1">38,280 Lts Diésel Pemex UBA</p>
          </div>
          <div className="mt-3 flex items-center justify-between bg-surface-container-low px-2.5 py-1.5 rounded-lg">
            <span className="text-[12px] text-secondary flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-primary">
                local_gas_station
              </span>
              Rendimiento Flota
            </span>
            <span className="font-numeric-data text-[13px] text-on-surface font-bold">
              3.42 km/lt
            </span>
          </div>
        </article>

        {/* Card 3: Órdenes de Taller */}
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Órdenes de Taller
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold text-[#7A4B04] bg-[#FEF7E0]">
              <span className="material-symbols-outlined text-[14px]">build</span>
              +2 sem
            </span>
          </div>
          <div className="my-1">
            <div className="text-[24px] font-numeric-data text-on-surface tracking-tight font-bold">
              {activeOrdersCount + 10}{' '}
              <span className="text-[18px] font-normal text-on-surface">Órdenes</span>
            </div>
            <p className="text-[12px] text-on-surface-variant mt-1 tabular-nums">
              {preventiveCount + 6} Preventivos <span className="text-outline">/</span>{' '}
              {correctiveCount + 4} Correctivos
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveRoute('mantenimiento-de-flota')}
            className="mt-3 w-full flex items-center gap-1.5 bg-error-container text-on-error-container px-2.5 py-1.5 rounded-lg text-[11px] font-semibold hover:brightness-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-error">warning</span>
            <span>2 unidades paradas &gt; 48 hrs</span>
            <span className="ml-auto font-numeric-data font-bold">(U-09, U-22)</span>
          </button>
        </article>

        {/* Card 4: Eficiencia de Nómina */}
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Eficiencia de Nómina
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold text-[#0D6832] bg-[#E6F4EA]">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              +1.8%
            </span>
          </div>
          <div className="my-1">
            <div className="text-[24px] font-numeric-data text-on-surface tracking-tight font-bold">
              97.8% <span className="text-[12px] text-secondary font-normal">cobertura</span>
            </div>
            <p className="text-[12px] text-on-surface-variant mt-1">
              116 Operadores + 24 Técnicos
            </p>
          </div>
          <div className="mt-3 flex items-center justify-between bg-surface-container-low px-2.5 py-1.5 rounded-lg">
            <span className="text-[12px] text-secondary flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px] text-primary">payments</span>
              Devengado sem.
            </span>
            <span className="font-numeric-data text-[13px] text-on-surface font-bold">
              $418,200.00
            </span>
          </div>
        </article>
      </section>

      {/* MIDDLE ZONE: 2 COLUMNS (Cashflow Chart vs. Critical Alerts) */}
      <section
        aria-label="Flujo de caja y alertas operativas"
        className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-6 items-stretch"
      >
        {/* Left: Cashflow Chart (7 cols) */}
        <article className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-[20px] font-bold text-on-surface">
                  Flujo de Caja Operativo Semanal
                </h2>
                <p className="text-[12px] text-on-surface-variant">
                  Ingresos por boletaje vs. Egresos de operación (Diésel, refacciones y jornales)
                </p>
              </div>
              <div className="inline-flex items-center gap-2 bg-surface-container-low px-3 py-1 rounded-lg shrink-0">
                <span className="text-[11px] font-bold text-secondary">Margen Operativo:</span>
                <span className="font-numeric-data text-[13px] text-primary font-bold">38.4%</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-primary-container" />
                <span className="text-[12px] text-secondary">Total Ingresos:</span>
                <span className="font-numeric-data text-[13px] text-on-surface font-bold">
                  {formatMxn(945200 * multiplier).replace('.00', '')} MXN
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded bg-secondary" />
                <span className="text-[12px] text-secondary">Total Egresos:</span>
                <span className="font-numeric-data text-[13px] text-on-surface font-bold">
                  {formatMxn(582300 * multiplier).replace('.00', '')} MXN
                </span>
              </div>
            </div>

            {/* Interactive SVG Bar Chart */}
            <div
              aria-label="Gráfica de barras comparativa de ingresos y egresos diarios de lunes a domingo"
              className="relative w-full h-72 pt-2"
            >
              <svg className="w-full h-full" viewBox="0 0 700 240" preserveAspectRatio="none">
                {[
                  { y: 20, label: '$180k' },
                  { y: 70, label: '$135k' },
                  { y: 120, label: '$90k' },
                  { y: 170, label: '$45k' },
                ].map((g) => (
                  <g key={g.y}>
                    <line
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                      x1="40"
                      x2="680"
                      y1={g.y}
                      y2={g.y}
                    />
                    <text fill="#737785" fontSize="11" textAnchor="end" x="34" y={g.y + 4}>
                      {g.label}
                    </text>
                  </g>
                ))}
                <line stroke="#C3C6D6" strokeWidth="1.5" x1="40" x2="680" y1="210" y2="210" />
                <text fill="#737785" fontSize="11" textAnchor="end" x="34" y="214">
                  $0
                </text>

                {WEEKLY_CASHFLOW.map((d, i) => {
                  const baseX = 70 + i * 85;
                  const incH = Math.round((d.income / 180) * 190);
                  const expH = Math.round((d.expense / 180) * 190);
                  const isActive = hoveredDayIdx === i;
                  return (
                    <g
                      key={d.day}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredDayIdx(i)}
                      onClick={() => setHoveredDayIdx(i)}
                    >
                      <rect
                        x={baseX - 8}
                        y={10}
                        width={64}
                        height={224}
                        rx="6"
                        fill={isActive ? '#EFF3FF' : 'transparent'}
                      />
                      <rect
                        fill={d.isPeak || isActive ? '#0044A6' : '#1A5BCE'}
                        height={incH}
                        rx="3"
                        width="22"
                        x={baseX}
                        y={210 - incH}
                      />
                      <rect
                        fill="#585F6A"
                        height={expH}
                        rx="3"
                        width="22"
                        x={baseX + 26}
                        y={210 - expH}
                      />
                      <text
                        fill={isActive || d.isPeak ? '#0044A6' : '#434653'}
                        fontSize="12"
                        fontWeight={isActive || d.isPeak ? '700' : '600'}
                        textAnchor="middle"
                        x={baseX + 24}
                        y="228"
                      >
                        {d.day}
                      </text>
                    </g>
                  );
                })}

                {/* Dynamic Tooltip Callout */}
                <g
                  transform={`translate(${Math.min(520, Math.max(52, 42 + hoveredDayIdx * 85))}, 4)`}
                >
                  <rect fill="#253142" height="42" opacity="0.96" rx="4" width="144" />
                  <text fill="#FFFFFF" fontSize="10" fontWeight="700" x="9" y="16">
                    {activeDay.label}
                  </text>
                  <text fill="#D4DDFF" fontSize="10" x="9" y="32">
                    Ing: ${activeDay.income}k | Egr: ${activeDay.expense}k
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="mt-4 bg-surface-container-low px-4 py-2.5 rounded-lg flex flex-wrap items-center justify-between gap-2">
            <span className="text-[12px] text-on-surface-variant flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-primary">info</span>
              El servicio a Barra Norte y Cobos generó el 62% del recaudo dominical.
            </span>
            <button
              type="button"
              onClick={() => setActiveModal({ type: 'route-breakdown' })}
              className="text-primary hover:text-on-primary-fixed-variant text-[13px] font-semibold underline cursor-pointer"
            >
              Ver Desglose Rutas
            </button>
          </div>
        </article>

        {/* Right: Critical Alerts (5 cols) */}
        <article className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[20px] font-bold text-on-surface">Alertas Críticas</h2>
              <span className="bg-error-container text-on-error-container text-[11px] px-2.5 py-0.5 rounded font-bold">
                4 Activas
              </span>
            </div>
            <p className="text-[12px] text-on-surface-variant mb-4">
              Acciones preventivas requeridas con impacto en operación de campo.
            </p>

            <div className="flex flex-col gap-2.5" role="list">
              {/* Item 1 */}
              <div
                className="bg-surface-container-low p-3 rounded-lg flex items-start gap-3 hover:bg-surface-container transition-colors"
                role="listitem"
              >
                <div className="p-2 rounded bg-[#FEE2E2] text-[#991B1B] shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">warning</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#991B1B]">
                      STOCK CRÍTICO
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveModal({ type: 'new-purchase-order', prefillSku: 'SKU-MB-4091' })
                      }
                      className="text-primary hover:underline text-[11px] font-semibold cursor-pointer"
                    >
                      Generar O.C. Rápida →
                    </button>
                  </div>
                  <h3 className="text-[13px] text-on-surface font-bold truncate">
                    Filtros Aceite Mercedes-Benz Boxer 60
                  </h3>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Existencia: <strong>{criticalFilterItem?.stock ?? 2} pzas</strong> (Mínimo de
                    seguridad: {criticalFilterItem?.minStock ?? 8}). 6 unidades con turno en taller.
                  </p>
                </div>
              </div>

              {/* Item 2 */}
              <div
                className="bg-surface-container-low p-3 rounded-lg flex items-start gap-3 hover:bg-surface-container transition-colors"
                role="listitem"
              >
                <div className="p-2 rounded bg-[#FEE2E2] text-[#991B1B] shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">alarm_off</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#991B1B]">
                      MANTENIMIENTO VENCIDO
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveRoute('mantenimiento-de-flota')}
                      className="text-primary hover:underline text-[11px] font-semibold cursor-pointer"
                    >
                      Asignar Taller →
                    </button>
                  </div>
                  <h3 className="text-[13px] text-on-surface font-bold truncate">
                    Unidad U-09 (Ruta Centro - Barra Norte)
                  </h3>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Excedió por <strong>420 km</strong> afinación mayor. Riesgo de emisión y
                    detención de tránsito.
                  </p>
                </div>
              </div>

              {/* Item 3 */}
              <div
                className="bg-surface-container-low p-3 rounded-lg flex items-start gap-3 hover:bg-surface-container transition-colors"
                role="listitem"
              >
                <div className="p-2 rounded bg-[#FEF3C7] text-[#92400E] shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">speed</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#92400E]">
                      EN REVISIÓN TELEMETRÍA
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveModal({ type: 'route-breakdown' })}
                      className="text-primary hover:underline text-[11px] font-semibold cursor-pointer"
                    >
                      Auditar Ruta →
                    </button>
                  </div>
                  <h3 className="text-[13px] text-on-surface font-bold truncate">
                    Desvío Consumo Diésel - Unidad U-34
                  </h3>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Desviación de <strong>+18%</strong> de combustible en Blvd. Maples Arce vs.
                    promedio de flota.
                  </p>
                </div>
              </div>

              {/* Item 4 */}
              <div
                className="bg-surface-container-low p-3 rounded-lg flex items-start gap-3 hover:bg-surface-container transition-colors"
                role="listitem"
              >
                <div className="p-2 rounded bg-[#DBEAFE] text-[#1E40AF] shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#DBEAFE] text-[#1E40AF]">
                      {invoiceF8921?.status === 'Aprobado'
                        ? 'PAGO AUTORIZADO'
                        : 'APROBACIÓN PENDIENTE'}
                    </span>
                    {invoiceF8921?.status !== 'Aprobado' && (
                      <button
                        type="button"
                        onClick={() => approveMovement('MOV-2025-0835')}
                        className="text-primary hover:underline text-[11px] font-semibold cursor-pointer"
                      >
                        Autorizar Pago →
                      </button>
                    )}
                  </div>
                  <h3 className="text-[13px] text-on-surface font-bold truncate">
                    Factura F-8921: 12 Neumáticos Michelin
                  </h3>
                  <p className="text-[12px] text-on-surface-variant mt-0.5">
                    Monto: <strong>$118,500.00 MXN</strong> · Proveedor Llantera del Golfo S.A.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 text-center">
            <button
              type="button"
              onClick={() => setActiveRoute('configuracion-y-auditoria')}
              className="text-[13px] font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Ver bitácora completa de incidencias y auditoría</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </article>
      </section>

      {/* BOTTOM ZONE: MOVIMIENTOS RECIENTES CONTABLES Y LOGÍSTICOS */}
      <section
        aria-labelledby="table-title"
        className="bg-surface-container-lowest rounded-xl p-6 shadow-sm"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 id="table-title" className="text-[20px] font-bold text-on-surface">
              Movimientos Recientes Contables y Logísticos
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Pólizas de ingreso, órdenes de refacción, comprobantes fiscales y dispersión de
              turnos.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSummary}
            className="inline-flex items-center gap-1.5 bg-surface-container text-on-surface hover:bg-surface-container-highest px-4 py-2 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">description</span>
            <span>Descargar Reporte Fiscal SAT</span>
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="relative flex-1 min-w-[260px] max-w-md">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
              search
            </span>
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => {
                setTableSearch(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Buscar en la tabla de movimientos"
              placeholder="Filtrar por folio, responsable o concepto..."
              className="w-full bg-surface-container-low rounded-lg pl-9 pr-4 py-2 text-[12px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar por módulo"
              value={moduleFilter}
              onChange={(e) => {
                setModuleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-surface-container-low text-[12px] text-on-surface rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              <option value="Todos">Todos los módulos</option>
              <option value="Finanzas / Ingresos">Finanzas / Ingresos</option>
              <option value="Inventario / Diésel">Inventario / Diésel</option>
              <option value="Mantenimiento / Taller">Mantenimiento / Taller</option>
              <option value="Recursos Humanos">Recursos Humanos</option>
            </select>

            <select
              aria-label="Filtrar por estatus contable"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-surface-container-low text-[12px] text-on-surface rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Aprobado">Aprobado</option>
              <option value="Pendiente">Pendiente</option>
              <option value="En Revisión">En Revisión</option>
              <option value="Crítico">Crítico</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table aria-describedby="table-title" className="w-full text-left text-[14px]">
            <thead>
              <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Folio</th>
                <th className="py-3 px-4">Fecha / Hora</th>
                <th className="py-3 px-4">Módulo</th>
                <th className="py-3 px-4">Concepto &amp; Referencia</th>
                <th className="py-3 px-4">Responsable</th>
                <th className="py-3 px-4 text-right">Monto (MXN)</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {visibleMovements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-on-surface-variant text-[13px]">
                    No se encontraron movimientos con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                visibleMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-container-low/70 transition-colors">
                    <td className="py-3 px-4 font-numeric-data text-[13px] text-primary font-bold whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveModal({ type: 'movement-detail', movementId: m.id })
                        }
                        className="hover:underline cursor-pointer"
                      >
                        {m.id}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-numeric-data text-[12px] text-on-surface-variant whitespace-nowrap">
                      {m.dateTime}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 bg-surface-container-high text-primary px-2 py-0.5 rounded text-[11px] font-semibold">
                        <span className="material-symbols-outlined text-[13px]">
                          {moduleIcon(m.module)}
                        </span>
                        {m.module}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-[13px] font-semibold text-on-surface block">
                        {m.concept}
                      </span>
                      <span className="text-[12px] text-secondary">{m.reference}</span>
                    </td>
                    <td className="py-3 px-4 text-[12px] text-on-surface whitespace-nowrap">
                      {m.responsible}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-numeric-data text-[13px] font-bold whitespace-nowrap ${
                        m.amount >= 0 ? 'text-[#0D6832]' : 'text-on-surface'
                      }`}
                    >
                      {formatMxn(m.amount, true)}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <MovementStatusBadge status={m.status} />
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {m.status === 'Pendiente' ? (
                        <button
                          type="button"
                          onClick={() => approveMovement(m.id)}
                          className="inline-flex items-center gap-1 bg-primary text-white px-2.5 py-1 rounded text-[11px] font-bold hover:bg-on-primary-fixed-variant transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">thumb_up</span>
                          Aprobar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveModal({ type: 'movement-detail', movementId: m.id })
                          }
                          className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded text-primary hover:bg-primary hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {m.actionLabel === 'Factura'
                              ? 'description'
                              : m.actionLabel === 'Dispersión'
                                ? 'verified_user'
                                : m.actionLabel === 'Revisar'
                                  ? 'visibility'
                                  : m.actionLabel === 'Contrato'
                                    ? 'history_edu'
                                    : 'receipt'}
                          </span>
                          {m.actionLabel}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-4 mt-2 border-t border-surface-container text-[12px] text-on-surface-variant">
          <div className="flex items-center gap-2">
            <span>
              Mostrando{' '}
              <strong>
                {filteredMovements.length === 0 ? 0 : (safePage - 1) * pageSize + 1} a{' '}
                {Math.min(safePage * pageSize, filteredMovements.length)}
              </strong>{' '}
              de <strong>{filteredMovements.length}</strong> movimientos filtrados
            </span>
            <span className="text-outline">·</span>
            <select
              aria-label="Filas por página"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-surface-container-low rounded text-[12px] py-1 px-2 cursor-pointer"
            >
              <option value={6}>6 por página</option>
              <option value={10}>10 por página</option>
              <option value={25}>25 por página</option>
            </select>
          </div>

          <nav aria-label="Paginación de movimientos" className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded bg-surface-container-low hover:bg-surface-container text-on-surface text-[11px] font-bold disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded text-[11px] font-bold cursor-pointer ${
                  page === safePage
                    ? 'bg-primary-container text-white shadow-sm'
                    : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded bg-surface-container-low hover:bg-surface-container text-on-surface text-[11px] font-bold disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </nav>
        </div>
      </section>
    </div>
  );
};

function moduleIcon(mod: MovementModule): string {
  switch (mod) {
    case 'Finanzas':
      return 'payments';
    case 'Combustible':
      return 'local_gas_station';
    case 'Taller':
      return 'build';
    case 'Recursos Humanos':
      return 'group';
    case 'Inventario':
      return 'inventory_2';
    case 'Suscripciones':
      return 'contract';
  }
}

const MovementStatusBadge: React.FC<{ status: MovementStatus }> = ({ status }) => {
  if (status === 'Aprobado') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold text-[#0D6832] bg-[#E6F4EA]">
        <span className="material-symbols-outlined text-[14px]">check_circle</span>
        APROBADO
      </span>
    );
  }
  if (status === 'Pendiente') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold text-[#92400E] bg-[#FEF3C7]">
        <span className="material-symbols-outlined text-[14px]">schedule</span>
        PENDIENTE
      </span>
    );
  }
  if (status === 'Crítico') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold text-on-error-container bg-error-container">
        <span className="material-symbols-outlined text-[14px]">error</span>
        CRÍTICO
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold text-[#1E40AF] bg-[#DBEAFE]">
      <span className="material-symbols-outlined text-[14px]">pending_actions</span>
      EN REVISIÓN
    </span>
  );
};
