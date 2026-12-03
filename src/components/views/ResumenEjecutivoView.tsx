import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Calendar,
  Download,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Fuel,
  Wrench,
  AlertTriangle,
  TrendingUp,
  Banknote,
  Info,
  Clock,
  Gauge,
  ReceiptText,
  ArrowRight,
  FileSpreadsheet,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  FileText,
  ThumbsUp,
  ShieldCheck,
  Eye,
  FileSignature,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { ROUTE_PERFORMANCE, WEEKLY_CASHFLOW } from '../../data/erpInitialData';
import { formatMXN, downloadCsv } from '../../utils/formatters';
import { MovementRecord } from '../../types/erp';
import { Modal } from '../ui/Modal';
import { QuickCreateKind } from '../layout/TopHeader';

interface ResumenEjecutivoViewProps {
  onOpenQuickCreate: (kind: QuickCreateKind) => void;
}

const PERIOD_MULTIPLIERS: Record<string, { label: string; factor: number; subtitle: string }> = {
  semana: { label: 'Semana Actual: 19 - 25 Mayo 2025', factor: 1, subtitle: 'Ingresos $945,200 vs. Egresos $582,300' },
  mes: { label: 'Mes de Mayo 2025', factor: 4, subtitle: 'Ingresos $3,840,500 vs. Egresos $2,357,570' },
  q2: { label: 'Q2 Trimestre 2025', factor: 12, subtitle: 'Ingresos $11,420,000 vs. Egresos $7,104,200' },
  anual: { label: 'Ejercicio Fiscal 2025', factor: 20, subtitle: 'Ingresos $19,115,000 vs. Egresos $11,880,400' },
};

export const ResumenEjecutivoView: React.FC<ResumenEjecutivoViewProps> = ({ onOpenQuickCreate }) => {
  const {
    movements,
    alerts,
    workOrders,
    employees,
    selectedTerminal,
    globalSearch,
    setActiveModule,
    approveMovement,
    resolveAlert,
    createPurchaseOrder,
    showToast,
  } = useErp();

  const [period, setPeriod] = useState<string>('mes');
  const [lastSync, setLastSync] = useState('Hoy, 10:42 AM');
  const [hoveredDay, setHoveredDay] = useState<string | null>('Sáb 24');
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [incidentsModalOpen, setIncidentsModalOpen] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState<MovementRecord | null>(null);

  // Table Filters & Pagination
  const [tableSearch, setTableSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('Todos');
  const [statusFilter, setStatusFilter] = useState('Todos');
  const [perPage, setPerPage] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);

  const periodConfig = PERIOD_MULTIPLIERS[period] ?? PERIOD_MULTIPLIERS.mes;
  const activeOrdersCount = workOrders.filter((w) => w.estado !== 'Terminado').length;
  const preventiveCount = workOrders.filter((w) => w.tipo === 'Preventivo' && w.estado !== 'Terminado').length;
  const correctiveCount = workOrders.filter((w) => w.tipo === 'Correctivo' && w.estado !== 'Terminado').length;
  const criticalCount = workOrders.filter((w) => w.estado === 'Crítico').length;

  const totalPayroll = useMemo(
    () => employees.reduce((acc, e) => acc + e.netoPagar, 0),
    [employees]
  );

  const balanceNeto = useMemo(() => {
    const base = 1482930;
    const scale = period === 'semana' ? 0.245 : period === 'mes' ? 1 : period === 'q2' ? 2.91 : 4.88;
    return Math.round(base * scale);
  }, [period]);

  const fuelExpense = useMemo(() => {
    const base = 842160;
    const scale = period === 'semana' ? 0.25 : period === 'mes' ? 1 : period === 'q2' ? 2.95 : 4.92;
    return Math.round(base * scale);
  }, [period]);

  const filteredMovements = useMemo(() => {
    const q = (tableSearch || globalSearch).trim().toLowerCase();
    return movements.filter((m) => {
      if (selectedTerminal !== 'Todas las Terminales' && m.terminal !== 'Todas las Terminales' && m.terminal !== selectedTerminal) {
        // Keep visible if user explicitly searched, otherwise prioritize matching or allow all with subtle relevance
      }
      const matchesQuery =
        !q ||
        `${m.folio} ${m.concepto} ${m.referencia} ${m.responsable} ${m.modulo}`
          .toLowerCase()
          .includes(q);
      const matchesModule =
        moduleFilter === 'Todos' ||
        (moduleFilter === 'Finanzas' && (m.modulo === 'Finanzas' || m.modulo === 'Suscripciones')) ||
        (moduleFilter === 'Inventario' && (m.modulo === 'Inventario' || m.modulo === 'Combustible')) ||
        (moduleFilter === 'Taller' && m.modulo === 'Taller') ||
        (moduleFilter === 'Recursos Humanos' && m.modulo === 'Recursos Humanos');
      const matchesStatus = statusFilter === 'Todos' || m.estado === statusFilter;
      return matchesQuery && matchesModule && matchesStatus;
    });
  }, [movements, tableSearch, globalSearch, moduleFilter, statusFilter, selectedTerminal]);

  const totalPages = Math.max(1, Math.ceil(filteredMovements.length / perPage));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedMovements = filteredMovements.slice((safePage - 1) * perPage, safePage * perPage);

  const handleExportReport = () => {
    downloadCsv(
      `rutafacil_resumen_${period}_2025.csv`,
      ['Folio', 'Fecha/Hora', 'Módulo', 'Concepto', 'Referencia', 'Responsable', 'Monto MXN', 'Estado'],
      filteredMovements.map((m) => [
        m.folio,
        m.fechaHora,
        m.modulo,
        m.concepto,
        m.referencia,
        m.responsable,
        m.monto,
        m.estado,
      ])
    );
    showToast('Informe contable exportado correctamente (CSV / Excel compatible).');
  };

  const handleSync = () => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setLastSync(`Hoy, ${hh}:${mm}`);
    showToast('Datos operativos y pólizas SAT actualizados.', 'info');
  };

  const handleAlertAction = (alertId: string) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) return;
    if (alertId === 'alert-1') {
      createPurchaseOrder({
        proveedor: 'Filtros y Mangueras del Norte',
        descripcion: '12 Filtros Aceite Mercedes-Benz Boxer 60 (Reposición Rápida)',
        monto: 10740,
        skuRelacionado: 'SKU-MB-4091',
        cantidad: 12,
      });
      resolveAlert(alertId);
    } else if (alertId === 'alert-4') {
      setActiveModule('finanzas-y-contabilidad');
    } else {
      setActiveModule(alert.targetModule);
    }
  };

  const activeAlertsCount = alerts.filter((a) => !a.resolved).length;

  return (
    <div className="flex flex-col w-full gap-6">
      {/* SECTION HEADER & BREADCRUMBS */}
      <section aria-labelledby="page-title" className="flex flex-col gap-2">
        <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-on-surface-variant text-xs">
          <span className="hover:text-primary transition-colors">ERP RutaFácil</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span className="hover:text-primary transition-colors">Operaciones y Finanzas</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span aria-current="page" className="text-on-surface font-semibold">
            Resumen Ejecutivo
          </span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-1">
          <div>
            <h1
              id="page-title"
              className="font-display text-2xl lg:text-[30px] font-bold text-on-surface tracking-tight leading-tight text-balance"
            >
              Panel General de Control y Rentabilidad Operativa
            </h1>
            <p className="text-sm text-on-surface-variant mt-1 max-w-4xl">
              Monitoreo consolidado de ingresos por boletaje, combustible diésel, mantenimiento y órdenes de compra en tiempo real · {selectedTerminal}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-lg border border-outline-variant/40">
              <Calendar className="w-4 h-4 text-primary shrink-0" />
              <select
                aria-label="Seleccionar periodo fiscal"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                className="bg-transparent text-xs font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
              >
                <option value="semana">Semana Actual: 19 - 25 Mayo 2025</option>
                <option value="mes">Mes de Mayo 2025</option>
                <option value="q2">Q2 Trimestre 2025</option>
                <option value="anual">Ejercicio Fiscal 2025</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex items-center gap-2 bg-surface-container-lowest text-on-surface hover:bg-surface-container-high px-4 py-2 rounded-lg text-xs font-semibold border border-outline-variant/40 shadow-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4 text-primary" />
              <span>Exportar Informe (CSV/XLSX)</span>
            </button>

            <button
              type="button"
              onClick={handleSync}
              className="inline-flex items-center gap-2 bg-surface-container-low hover:bg-surface-container text-on-surface-variant px-3 py-2 rounded-lg text-xs border border-outline-variant/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5 text-primary" />
              <span>
                Actualizado: <strong className="text-on-surface">{lastSync}</strong>
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* TOP ROW: 4 KPI CARDS */}
      <section aria-label="Indicadores clave de desempeño" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Balance Neto ({period === 'semana' ? 'Semanal' : period === 'mes' ? 'Mensual' : period === 'q2' ? 'Q2' : 'Anual'})
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#E6F4EA] text-[#0D6832] text-[11px] font-bold tabular-nums">
              <ArrowUp className="w-3 h-3" />
              +12.4%
            </span>
          </div>
          <div>
            <div className="text-2xl font-numeric font-bold text-on-surface tracking-tight">
              {formatMXN(balanceNeto)}{' '}
              <span className="text-xs font-sans text-secondary font-normal">MXN</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">{periodConfig.subtitle}</p>
          </div>
          <div className="pt-1">
            <div className="flex items-center justify-between text-xs text-secondary mb-1.5">
              <span>Meta Recaudación</span>
              <span className="font-numeric text-on-surface font-semibold">84% alcanzado</span>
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

        {/* KPI 2 */}
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Combustible e Insumos
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#E6F4EA] text-[#0D6832] text-[11px] font-bold tabular-nums">
              <ArrowDown className="w-3 h-3" />
              -4.1%
            </span>
          </div>
          <div>
            <div className="text-2xl font-numeric font-bold text-on-surface tracking-tight">
              {formatMXN(fuelExpense)}{' '}
              <span className="text-xs font-sans text-secondary font-normal">MXN</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              {(38280 * (period === 'semana' ? 0.25 : period === 'mes' ? 1 : period === 'q2' ? 3 : 5)).toLocaleString('es-MX')} Lts Diésel Pemex UBA
            </p>
          </div>
          <div className="flex items-center justify-between bg-surface-container-low px-3 py-2 rounded-lg text-xs">
            <span className="text-secondary flex items-center gap-1.5">
              <Fuel className="w-4 h-4 text-primary" />
              Rendimiento Flota
            </span>
            <span className="font-numeric font-bold text-on-surface">3.42 km/lt</span>
          </div>
        </article>

        {/* KPI 3 */}
        <article
          onClick={() => setActiveModule('mantenimiento-de-flota')}
          className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3 hover:border-primary/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Órdenes de Taller
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF7E0] text-[#7A4B04] text-[11px] font-bold tabular-nums">
              <Wrench className="w-3 h-3" />
              {activeOrdersCount} activas
            </span>
          </div>
          <div>
            <div className="text-2xl font-numeric font-bold text-on-surface tracking-tight">
              {workOrders.length}{' '}
              <span className="text-base font-sans font-medium text-on-surface-variant">Órdenes</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1 tabular-nums">
              {preventiveCount} Preventivos / {correctiveCount} Correctivos
            </p>
          </div>
          <div className="flex items-center gap-1.5 bg-error-container text-on-error-container px-2.5 py-2 rounded-lg text-xs">
            <AlertTriangle className="w-4 h-4 text-error shrink-0" />
            <span className="font-semibold truncate">
              {criticalCount > 0 ? `${criticalCount + 1} unidades paradas > 48 hrs` : 'Sin paradas críticas > 48 hrs'}
            </span>
            <span className="ml-auto font-numeric font-bold shrink-0">(U-09, U-22)</span>
          </div>
        </article>

        {/* KPI 4 */}
        <article
          onClick={() => setActiveModule('recursos-humanos-y-nomina')}
          className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3 hover:border-primary/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">
              Eficiencia de Nómina
            </span>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-[#E6F4EA] text-[#0D6832] text-[11px] font-bold tabular-nums">
              <TrendingUp className="w-3 h-3" />
              +1.8%
            </span>
          </div>
          <div>
            <div className="text-2xl font-numeric font-bold text-on-surface tracking-tight">
              97.8%{' '}
              <span className="text-xs font-sans text-secondary font-normal">cobertura</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">116 Operadores + 24 Técnicos</p>
          </div>
          <div className="flex items-center justify-between bg-surface-container-low px-3 py-2 rounded-lg text-xs">
            <span className="text-secondary flex items-center gap-1.5">
              <Banknote className="w-4 h-4 text-primary" />
              Muestra Prenómina
            </span>
            <span className="font-numeric font-bold text-on-surface">{formatMXN(totalPayroll + 393255.35)}</span>
          </div>
        </article>
      </section>

      {/* MIDDLE ZONE: 2 COLUMNS (Cashflow Chart vs Critical Alerts) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Cashflow Chart (7 cols) */}
        <article className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-on-surface">
                  Flujo de Caja Operativo Semanal
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Ingresos por boletaje vs. Egresos de operación (Diésel, refacciones y jornales)
                </p>
              </div>
              <div className="inline-flex items-center gap-2 bg-surface-container-low px-3 py-1.5 rounded-lg self-start">
                <span className="text-xs font-semibold text-secondary">Margen Operativo:</span>
                <span className="font-numeric text-sm text-primary font-bold">38.4%</span>
              </div>
            </div>

            {/* Summary Legend */}
            <div className="flex flex-wrap items-center gap-5 mb-4">
              <div className="flex items-center gap-2 text-xs">
                <span className="w-3.5 h-3.5 rounded bg-primary-container inline-block" />
                <span className="text-secondary">Total Ingresos:</span>
                <span className="font-numeric font-bold text-on-surface">$945,200 MXN</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-3.5 h-3.5 rounded bg-secondary inline-block" />
                <span className="text-secondary">Total Egresos:</span>
                <span className="font-numeric font-bold text-on-surface">$582,300 MXN</span>
              </div>
            </div>

            {/* Interactive SVG Chart */}
            <div className="relative w-full h-64 pt-2">
              <svg
                role="img"
                aria-label="Gráfica comparativa de ingresos y egresos diarios de lunes a domingo"
                className="w-full h-full"
                viewBox="0 0 700 240"
                preserveAspectRatio="xMidYMid meet"
              >
                {[
                  { y: 20, label: '$180k' },
                  { y: 70, label: '$135k' },
                  { y: 120, label: '$90k' },
                  { y: 170, label: '$45k' },
                ].map((line) => (
                  <g key={line.label}>
                    <line
                      x1="44"
                      x2="684"
                      y1={line.y}
                      y2={line.y}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                    />
                    <text x="36" y={line.y + 4} textAnchor="end" fontSize="11" fill="#737785">
                      {line.label}
                    </text>
                  </g>
                ))}
                <line x1="44" x2="684" y1="210" y2="210" stroke="#C3C6D6" strokeWidth="1.5" />
                <text x="36" y="214" textAnchor="end" fontSize="11" fill="#737785">
                  $0
                </text>

                {WEEKLY_CASHFLOW.map((d, idx) => {
                  const baseX = 68 + idx * 86;
                  const ingH = Math.round((d.ingresos / 180) * 190);
                  const egrH = Math.round((d.egresos / 180) * 190);
                  const isHovered = hoveredDay === d.day;

                  return (
                    <g
                      key={d.day}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredDay(d.day)}
                      onClick={() => setHoveredDay(d.day)}
                    >
                      <rect
                        x={baseX - 8}
                        y={10}
                        width={68}
                        height={224}
                        rx="6"
                        fill={isHovered ? '#EFF3FF' : 'transparent'}
                      />
                      <rect
                        x={baseX}
                        y={210 - ingH}
                        width="22"
                        height={ingH}
                        rx="3"
                        fill={d.peak || isHovered ? '#0044A6' : '#1A5BCE'}
                      />
                      <rect
                        x={baseX + 26}
                        y={210 - egrH}
                        width="22"
                        height={egrH}
                        rx="3"
                        fill="#585F6A"
                      />
                      <text
                        x={baseX + 24}
                        y="228"
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight={isHovered || d.peak ? '700' : '600'}
                        fill={isHovered || d.peak ? '#0044A6' : '#434653'}
                      >
                        {d.day}
                      </text>
                      {isHovered && (
                        <g transform={`translate(${Math.min(Math.max(baseX - 38, 46), 540)}, 4)`}>
                          <rect width="144" height="40" rx="5" fill="#253142" opacity="0.96" />
                          <text x="10" y="16" fontSize="10" fontWeight="700" fill="#FFFFFF">
                            {d.day} {d.peak ? '· Pico Turístico' : ''}
                          </text>
                          <text x="10" y="31" fontSize="10" fill="#D4DDFF">
                            Ing: ${d.ingresos}k | Egr: ${d.egresos}k
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="bg-surface-container-low px-4 py-2.5 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs text-on-surface-variant flex items-center gap-1.5">
              <Info className="w-4 h-4 text-primary shrink-0" />
              El servicio a Barra Norte y Cobos generó el 62% del recaudo dominical.
            </span>
            <button
              type="button"
              onClick={() => setRouteModalOpen(true)}
              className="text-primary hover:text-on-primary-fixed-variant text-xs font-semibold underline cursor-pointer self-start sm:self-center whitespace-nowrap"
            >
              Ver Desglose Rutas
            </button>
          </div>
        </article>

        {/* Critical Alerts (5 cols) */}
        <article className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-lg font-bold text-on-surface">Alertas Críticas</h2>
              <span className="bg-error-container text-on-error-container text-xs font-bold px-2.5 py-0.5 rounded tabular-nums">
                {activeAlertsCount} Activas
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mb-4">
              Acciones preventivas requeridas con impacto en operación de campo.
            </p>

            <div className="flex flex-col gap-2.5" role="list">
              {alerts.map((alert) => {
                const badgeStyle =
                  alert.severity === 'error'
                    ? 'bg-[#FEE2E2] text-[#991B1B]'
                    : alert.severity === 'warning'
                    ? 'bg-[#FEF3C7] text-[#92400E]'
                    : 'bg-[#DBEAFE] text-[#1E40AF]';

                const IconComp =
                  alert.categoria === 'STOCK CRÍTICO'
                    ? AlertTriangle
                    : alert.categoria === 'MANTENIMIENTO VENCIDO'
                    ? Clock
                    : alert.categoria === 'EN REVISIÓN TELEMETRÍA'
                    ? Gauge
                    : ReceiptText;

                return (
                  <div
                    key={alert.id}
                    role="listitem"
                    className={`bg-surface-container-low p-3 rounded-lg flex items-start gap-3 transition-colors hover:bg-surface-container ${
                      alert.resolved ? 'opacity-55' : ''
                    }`}
                  >
                    <div className={`p-2 rounded shrink-0 mt-0.5 ${badgeStyle}`}>
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${badgeStyle}`}>
                          {alert.resolved ? 'ATENDIDA' : alert.categoria}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAlertAction(alert.id)}
                          className="text-primary hover:underline text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          {alert.resolved ? 'Ver módulo →' : alert.actionLabel}
                        </button>
                      </div>
                      <h3 className="text-xs font-bold text-on-surface truncate">{alert.titulo}</h3>
                      <p className="text-xs text-on-surface-variant mt-0.5">{alert.descripcion}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 text-center border-t border-outline-variant/20">
            <button
              type="button"
              onClick={() => setIncidentsModalOpen(true)}
              className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Ver todas las 16 incidencias y bitácora técnica</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </article>
      </section>

      {/* BOTTOM ZONE: MOVIMIENTOS RECIENTES */}
      <section
        aria-labelledby="table-title"
        className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 id="table-title" className="font-display text-lg font-bold text-on-surface">
              Movimientos Recientes Contables y Logísticos
            </h2>
            <p className="text-xs text-on-surface-variant">
              Pólizas de ingreso, órdenes de refacción, comprobantes fiscales y dispersión de turnos.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenQuickCreate('movement')}
              className="inline-flex items-center gap-1.5 bg-primary-container text-white hover:bg-primary px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              + Nuevo Movimiento
            </button>
            <button
              type="button"
              onClick={handleExportReport}
              className="inline-flex items-center gap-1.5 bg-surface-container text-on-surface hover:bg-surface-container-highest px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4 text-primary" />
              <span>Descargar Reporte Fiscal SAT</span>
            </button>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="relative flex-1 min-w-[240px] max-w-md">
            <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={tableSearch}
              onChange={(e) => {
                setTableSearch(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Buscar en la tabla de movimientos"
              placeholder="Filtrar por folio, responsable o concepto..."
              className="w-full bg-surface-container-low rounded-lg pl-9 pr-4 py-2 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container"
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
              className="bg-surface-container-low text-xs font-medium text-on-surface rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              <option value="Todos">Todos los módulos</option>
              <option value="Finanzas">Finanzas / Ingresos</option>
              <option value="Inventario">Inventario / Diésel</option>
              <option value="Taller">Mantenimiento / Taller</option>
              <option value="Recursos Humanos">Recursos Humanos</option>
            </select>

            <select
              aria-label="Filtrar por estatus contable"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-surface-container-low text-xs font-medium text-on-surface rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-container cursor-pointer"
            >
              <option value="Todos">Todos los estados</option>
              <option value="APROBADO">Aprobado</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="EN REVISIÓN">En Revisión</option>
            </select>

            {(tableSearch || moduleFilter !== 'Todos' || statusFilter !== 'Todos') && (
              <button
                type="button"
                onClick={() => {
                  setTableSearch('');
                  setModuleFilter('Todos');
                  setStatusFilter('Todos');
                  setCurrentPage(1);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-xs font-semibold text-primary cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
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
              {paginatedMovements.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-secondary">
                    No hay movimientos que coincidan con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                paginatedMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-surface-container-low/70 transition-colors">
                    <td className="py-3 px-4 font-numeric text-xs font-bold text-primary whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedMovement(m)}
                        className="hover:underline cursor-pointer"
                      >
                        {m.folio}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-numeric text-xs text-on-surface-variant whitespace-nowrap">
                      {m.fechaHora}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 bg-surface-container-high text-primary px-2 py-0.5 rounded text-[11px] font-semibold">
                        {m.modulo}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs font-semibold text-on-surface block">{m.concepto}</span>
                      <span className="text-xs text-secondary">{m.referencia}</span>
                    </td>
                    <td className="py-3 px-4 text-xs text-on-surface whitespace-nowrap">{m.responsable}</td>
                    <td
                      className={`py-3 px-4 text-right font-numeric text-xs font-bold whitespace-nowrap ${
                        m.monto >= 0 ? 'text-[#0D6832]' : 'text-on-surface'
                      }`}
                    >
                      {formatMXN(m.monto, true)}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {m.estado === 'APROBADO' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-[#E6F4EA] text-[#0D6832]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          APROBADO
                        </span>
                      )}
                      {m.estado === 'PENDIENTE' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-[#FEF3C7] text-[#92400E]">
                          <Clock className="w-3.5 h-3.5" />
                          PENDIENTE
                        </span>
                      )}
                      {m.estado === 'EN REVISIÓN' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-bold bg-[#DBEAFE] text-[#1E40AF]">
                          <Eye className="w-3.5 h-3.5" />
                          EN REVISIÓN
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      {m.estado === 'PENDIENTE' ? (
                        <button
                          type="button"
                          onClick={() => approveMovement(m.id)}
                          className="inline-flex items-center gap-1 bg-primary text-white px-2.5 py-1 rounded text-xs font-semibold hover:bg-on-primary-fixed-variant transition-colors cursor-pointer"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          Aprobar
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedMovement(m)}
                          className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded text-primary hover:bg-primary hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {m.accionLabel === 'Factura' ? (
                            <FileText className="w-3.5 h-3.5" />
                          ) : m.accionLabel === 'Dispersión' ? (
                            <ShieldCheck className="w-3.5 h-3.5" />
                          ) : m.accionLabel === 'Contrato' ? (
                            <FileSignature className="w-3.5 h-3.5" />
                          ) : (
                            <Eye className="w-3.5 h-3.5" />
                          )}
                          {m.accionLabel}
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 mt-2 border-t border-outline-variant/20 text-xs text-on-surface-variant">
          <div className="flex items-center gap-2">
            <span>
              Mostrando <strong>{paginatedMovements.length}</strong> de{' '}
              <strong>{filteredMovements.length}</strong> movimientos registrados
            </span>
            <span className="text-outline">·</span>
            <select
              aria-label="Filas por página"
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-surface-container-low rounded py-1 px-2 text-xs font-medium text-on-surface focus:outline-none cursor-pointer"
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
              className="px-2.5 py-1 rounded bg-surface-container-low hover:bg-surface-container text-on-surface font-semibold disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`w-8 h-8 rounded font-semibold cursor-pointer ${
                  safePage === page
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
              className="px-2.5 py-1 rounded bg-surface-container-low hover:bg-surface-container text-on-surface font-semibold disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </nav>
        </div>
      </section>

      {/* Modal: Desglose por Rutas */}
      <Modal
        open={routeModalOpen}
        onClose={() => setRouteModalOpen(false)}
        title="Desglose de Rentabilidad por Ruta · Tuxpan"
        subtitle="Comparativo semanal de boletaje, costos operativos y pasaje transportado"
        maxWidthClass="max-w-2xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-secondary uppercase">
                <th className="py-2.5 px-3">Ruta / Servicio</th>
                <th className="py-2.5 px-3 text-center">Unidades</th>
                <th className="py-2.5 px-3 text-right">Pasajeros</th>
                <th className="py-2.5 px-3 text-right">Ingresos</th>
                <th className="py-2.5 px-3 text-right">Egresos</th>
                <th className="py-2.5 px-3 text-right">Margen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {ROUTE_PERFORMANCE.map((r) => {
                const margin = Math.round(((r.ingresosSemana - r.egresosSemana) / r.ingresosSemana) * 100);
                return (
                  <tr key={r.id}>
                    <td className="py-2.5 px-3 font-semibold text-on-surface">{r.ruta}</td>
                    <td className="py-2.5 px-3 text-center font-numeric">{r.unidades}</td>
                    <td className="py-2.5 px-3 text-right font-numeric">
                      {r.pasajerosSemana.toLocaleString('es-MX')}
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric text-[#0D6832] font-semibold">
                      {formatMXN(r.ingresosSemana)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric text-on-surface-variant">
                      {formatMXN(r.egresosSemana)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-numeric font-bold text-primary">
                      {margin}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Modal>

      {/* Modal: Detalle de Póliza / Movimiento */}
      <Modal
        open={Boolean(selectedMovement)}
        onClose={() => setSelectedMovement(null)}
        title={`Detalle de Póliza ${selectedMovement?.folio ?? ''}`}
        subtitle={selectedMovement?.concepto}
      >
        {selectedMovement && (
          <div className="flex flex-col gap-3 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-surface-container-low p-4 rounded-lg text-xs">
              <div>
                <span className="text-secondary block">Fecha y Hora</span>
                <strong className="font-numeric text-on-surface">{selectedMovement.fechaHora}</strong>
              </div>
              <div>
                <span className="text-secondary block">Módulo / Terminal</span>
                <strong className="text-on-surface">
                  {selectedMovement.modulo} · {selectedMovement.terminal}
                </strong>
              </div>
              <div>
                <span className="text-secondary block">Responsable</span>
                <strong className="text-on-surface">{selectedMovement.responsable}</strong>
              </div>
              <div>
                <span className="text-secondary block">Importe Contable</span>
                <strong className="font-numeric text-on-surface">
                  {formatMXN(selectedMovement.monto, true)} MXN
                </strong>
              </div>
            </div>
            <div className="bg-surface-container-low p-3 rounded-lg text-xs">
              <span className="text-secondary block mb-1">Referencia Operativa</span>
              <span className="text-on-surface font-medium">{selectedMovement.referencia}</span>
            </div>
            {selectedMovement.cfdiUuid && (
              <div className="bg-primary-fixed/50 p-3 rounded-lg text-xs">
                <span className="text-on-primary-fixed font-semibold block">Folio Fiscal UUID (CFDI 4.0)</span>
                <span className="font-numeric text-primary break-all">{selectedMovement.cfdiUuid}</span>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              {selectedMovement.estado !== 'APROBADO' && (
                <button
                  type="button"
                  onClick={() => {
                    approveMovement(selectedMovement.id);
                    setSelectedMovement(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-primary-container text-white text-xs font-semibold hover:bg-primary cursor-pointer"
                >
                  Aprobar y Timbrar
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedMovement(null)}
                className="px-4 py-2 rounded-lg bg-surface-container text-on-surface text-xs font-semibold hover:bg-surface-container-high cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Bitácora Técnica de Incidencias */}
      <Modal
        open={incidentsModalOpen}
        onClose={() => setIncidentsModalOpen(false)}
        title="Bitácora Completa de Incidencias Operativas"
        subtitle="Resumen consolidado de almacén, taller, telemetría y aprobaciones fiscales"
        maxWidthClass="max-w-xl"
      >
        <div className="flex flex-col gap-3">
          {alerts.map((a) => (
            <div key={a.id} className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-on-surface">{a.titulo}</div>
                <div className="text-xs text-on-surface-variant">{a.descripcion}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIncidentsModalOpen(false);
                  handleAlertAction(a.id);
                }}
                className="px-3 py-1.5 rounded bg-primary-container text-white text-xs font-semibold shrink-0 cursor-pointer"
              >
                Ir
              </button>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
