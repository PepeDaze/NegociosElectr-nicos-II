import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Calendar,
  ReceiptText,
  UserPlus,
  Users,
  Banknote,
  CalendarOff,
  BadgeCheck,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Store,
  BusFront,
  Navigation,
  MapPin,
  FileWarning,
  Stethoscope,
  Search,
  Clock,
  HeartPulse,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { SHIFT_DISTRIBUTIONS } from '../../data/erpInitialData';
import { formatMXN } from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { EmployeePayroll } from '../../types/erp';
import { QuickCreateKind } from '../layout/TopHeader';

interface RecursosHumanosNominaViewProps {
  onOpenQuickCreate: (kind: QuickCreateKind) => void;
}

export const RecursosHumanosNominaView: React.FC<RecursosHumanosNominaViewProps> = ({
  onOpenQuickCreate,
}) => {
  const { employees, stampAllPendingPayroll, stampEmployeePayroll, showToast } = useErp();

  const [quincena, setQuincena] = useState('q10');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [cfdiStampedBatch, setCfdiStampedBatch] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState<EmployeePayroll | null>(null);
  const [toxModalOpen, setToxModalOpen] = useState(false);

  const pendingCount = employees.filter((e) => e.estado === 'Pendiente').length;
  const totalEmployeesDisplay = 134 + employees.length;

  const filteredEmployees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return employees.filter((e) => {
      const matchesQ =
        !q || `${e.empId} ${e.nombre} ${e.puesto} ${e.base}`.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'todos' || e.estado === statusFilter;
      return matchesQ && matchesStatus;
    });
  }, [employees, searchTerm, statusFilter]);

  const handleStampAll = () => {
    stampAllPendingPayroll();
    setCfdiStampedBatch(true);
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
          <span>ERP RutaFácil</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span>Administración</span>
          <ChevronRight className="w-3.5 h-3.5 text-outline" />
          <span className="text-primary">Recursos Humanos y Nómina</span>
        </div>

        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl lg:text-[30px] font-bold text-on-surface tracking-tight">
              Gestión de Personal, Roles de Turno y Nómina
            </h1>
            <p className="text-sm text-on-surface-variant mt-1">
              Control operativo de operadores, mecánicos y prenómina quincenal para Concesión Tuxpan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-surface-container-lowest px-3 py-2 rounded-lg border border-outline-variant/40 shadow-sm">
              <Calendar className="w-4 h-4 text-primary shrink-0" />
              <select
                aria-label="Seleccionar quincena"
                value={quincena}
                onChange={(e) => setQuincena(e.target.value)}
                className="bg-transparent text-xs font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
              >
                <option value="q10">Quincena 10: 16 - 31 Mayo 2025</option>
                <option value="q09">Quincena 09: 01 - 15 Mayo 2025</option>
                <option value="q08">Quincena 08: 16 - 30 Abril 2025</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleStampAll}
              className="inline-flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg text-xs font-semibold border border-outline-variant/40 shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
            >
              {cfdiStampedBatch || pendingCount === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#0D6832]" />
                  <span>CFDI 4.0 Timbrado ({totalEmployeesDisplay}/{totalEmployeesDisplay})</span>
                </>
              ) : (
                <>
                  <ReceiptText className="w-4 h-4 text-primary" />
                  <span>Timbrar Recibos CFDI ({pendingCount} pend.)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenQuickCreate('employee')}
              className="inline-flex items-center gap-1.5 bg-primary-container text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm hover:bg-primary transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Registrar Empleado / Incidencia</span>
            </button>
          </div>
        </div>
      </section>

      {/* Top 4 KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Plantilla Activa Total
            </span>
            <div className="h-9 w-9 rounded-lg bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-numeric font-bold text-on-surface">
                {totalEmployeesDisplay}
              </span>
              <span className="text-xs text-on-surface-variant">colaboradores</span>
            </div>
            <span className="text-xs text-secondary">116 Operadores + 24 Mecánicos/Admin</span>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-primary-fixed/60 text-on-primary-fixed-variant px-2.5 py-1 rounded-lg text-[11px] font-bold w-fit">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span className="tabular-nums">97.8% cobertura de turnos</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Nómina Quincenal Devengada
            </span>
            <div className="h-9 w-9 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center">
              <Banknote className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-numeric font-bold text-on-surface">
                {quincena === 'q10' ? '$418,200.00' : quincena === 'q09' ? '$408,450.00' : '$411,900.00'}
              </span>
              <span className="text-[11px] font-bold text-on-surface-variant">MXN</span>
            </div>
            <span className="text-xs text-secondary">Base + Bonos de Productividad</span>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-surface-container-low text-on-surface-variant px-2.5 py-1 rounded-lg text-[11px] font-bold w-fit">
            <TrendingUp className="w-3.5 h-3.5 text-primary" />
            <span className="tabular-nums">+2.4% vs quincena anterior</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Incidencias y Faltas
            </span>
            <div className="h-9 w-9 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center">
              <CalendarOff className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-numeric font-bold text-on-surface">
                {employees.filter((e) => e.estado === 'Incapacidad').length + 2}
              </span>
              <span className="text-xs text-on-surface-variant">incidencias activas</span>
            </div>
            <span className="text-xs text-secondary">2 incapacidades IMSS, 1 permiso</span>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-primary-fixed/60 text-on-primary-fixed-variant px-2.5 py-1 rounded-lg text-[11px] font-bold w-fit">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Sin rutas descubiertas</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Licencias y Tarjetones por Vencer
            </span>
            <div className="h-9 w-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
              <BadgeCheck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-numeric font-bold text-error">5</span>
              <span className="text-xs text-on-surface-variant">operadores</span>
            </div>
            <span className="text-xs text-secondary">En los próximos 30 días</span>
          </div>
          <div className="inline-flex items-center gap-1.5 bg-error-container text-on-error-container px-2.5 py-1 rounded-lg text-[11px] font-bold w-fit">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Alerta preventiva</span>
          </div>
        </div>
      </section>

      {/* Middle 2 Columns */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Shift Distribution (7 cols) */}
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Distribución de Turnos y Roles por Base
              </h2>
              <p className="text-xs text-on-surface-variant">
                Comparativa de cobertura Matutino vs Vespertino en terminales operativas
              </p>
            </div>
            <div className="flex items-center gap-4 bg-surface-container-low px-3 py-1.5 rounded-lg text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-primary-container inline-block" />
                Matutino (05:00 - 14:00)
              </span>
              <span className="flex items-center gap-1.5 text-on-surface">
                <span className="w-2.5 h-2.5 rounded-sm bg-tertiary-fixed-dim inline-block" />
                Vespertino (14:00 - 23:00)
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {SHIFT_DISTRIBUTIONS.map((s, idx) => {
              const Icon = idx === 0 ? Store : idx === 1 ? BusFront : idx === 2 ? Navigation : MapPin;
              const matPct = Math.round((s.matutinoActual / s.matutinoMeta) * 100);
              const vespPct = Math.round((s.vespertinoActual / s.vespertinoMeta) * 100);
              return (
                <div key={s.base} className="bg-surface-container-low/70 rounded-xl p-4 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4 text-primary" />
                      <span className="text-xs font-bold text-on-surface">{s.base}</span>
                    </div>
                    <span className="font-numeric text-xs font-semibold text-on-surface">
                      {s.totalColaboradores} colaboradores ({s.coberturaPct}% cob.)
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-xs text-on-surface-variant">
                        <span>Matutino</span>
                        <span className="font-numeric font-bold text-on-surface">
                          {s.matutinoActual} / {s.matutinoMeta}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                        <div className="h-full bg-primary-container rounded-full" style={{ width: `${matPct}%` }} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex justify-between text-xs text-on-surface-variant">
                        <span>Vespertino</span>
                        <span className="font-numeric font-bold text-on-surface">
                          {s.vespertinoActual} / {s.vespertinoMeta}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                        <div className="h-full bg-tertiary-fixed-dim rounded-full" style={{ width: `${vespPct}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Compliance & Docs (5 cols) */}
        <div className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              Control de Cumplimiento y Documentación
            </h2>
            <p className="text-xs text-on-surface-variant">
              Alertas regulatorias SCT, IMSS y timbrado fiscal SAT
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="bg-error-container text-on-error-container rounded-xl p-4 flex items-start gap-3">
              <FileWarning className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold">
                  Licencia Federal Tipo A por vencer - Ignacio Mendoza
                </span>
                <span className="text-xs">
                  Vence en 6 días (06 Jun 2025). Operador asignado a Ruta R-01 Terminal C. Juárez.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    showToast('Solicitud de renovación SCT programada para Ignacio Mendoza Cruz.')
                  }
                  className="mt-1 bg-surface-container-lowest text-on-error-container text-[11px] font-bold px-3 py-1 rounded-lg w-fit shadow-sm hover:bg-surface-container-low cursor-pointer"
                >
                  Programar Renovación
                </button>
              </div>
            </div>

            <div className="bg-secondary-container text-on-secondary-fixed rounded-xl p-4 flex items-start gap-3">
              <Stethoscope className="w-5 h-5 text-on-secondary-fixed-variant shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold">
                  Examen toxicológico semestral pendiente - 3 operadores
                </span>
                <span className="text-xs text-on-secondary-fixed-variant">
                  Cita programada en Clínica Tuxpan para el 28 de Mayo a las 08:00 hrs.
                </span>
                <button
                  type="button"
                  onClick={() => setToxModalOpen(true)}
                  className="mt-1 bg-surface-container-lowest text-on-surface text-[11px] font-bold px-3 py-1 rounded-lg w-fit shadow-sm hover:bg-surface-container-low cursor-pointer"
                >
                  Ver Lista de Operadores
                </button>
              </div>
            </div>

            <div className="bg-primary-fixed text-on-primary-fixed-variant rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold">Timbrado Nómina SAT 100% listo</span>
                <span className="text-xs">
                  CSD vigente y validación de RFC/CURP completada para los {totalEmployeesDisplay} colaboradores.
                </span>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BadgeCheck className="w-5 h-5 text-primary" />
              <span className="text-xs font-bold text-on-surface">Auditoría Interna Q2 2025</span>
            </div>
            <span className="font-numeric text-xs font-bold text-primary">98.5% Cumplimiento</span>
          </div>
        </div>
      </section>

      {/* Bottom Payroll Table */}
      <section className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 overflow-hidden flex flex-col">
        <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              Directorio de Personal y Prenómina Quincenal
            </h2>
            <p className="text-xs text-on-surface-variant">
              Detalle de percepciones, deducciones IMSS/ISR y estatus de timbrado CFDI 4.0
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrar por nombre, ID o base..."
                className="bg-surface-container-low rounded-lg pl-9 pr-4 py-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary w-64"
              />
            </div>
            <select
              aria-label="Filtrar por estado de nómina"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface-container-low rounded-lg px-3 py-2 text-xs font-semibold text-on-surface focus:outline-none cursor-pointer"
            >
              <option value="todos">Todos los estados</option>
              <option value="Timbrado">Timbrado</option>
              <option value="Pendiente">Pendiente</option>
              <option value="Incapacidad">Incapacidad</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[11px] font-bold uppercase">
                <th className="py-3 px-4">ID Empleado</th>
                <th className="py-3 px-4">Nombre Completo</th>
                <th className="py-3 px-4">Puesto / Base</th>
                <th className="py-3 px-4">Turno</th>
                <th className="py-3 px-4 text-right">Días Laborados</th>
                <th className="py-3 px-4 text-right">Percepciones (MXN)</th>
                <th className="py-3 px-4 text-right">Deducciones (IMSS/ISR)</th>
                <th className="py-3 px-4 text-right">Neto a Pagar (MXN)</th>
                <th className="py-3 px-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low text-xs text-on-surface">
              {filteredEmployees.map((emp) => (
                <tr
                  key={emp.id}
                  onClick={() => setSelectedEmp(emp)}
                  className="hover:bg-surface-container-low/60 transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4 font-numeric font-bold text-primary whitespace-nowrap">
                    {emp.empId}
                  </td>
                  <td className="py-3 px-4 font-semibold">{emp.nombre}</td>
                  <td className="py-3 px-4 text-on-surface-variant">
                    {emp.puesto} · {emp.base}
                  </td>
                  <td className="py-3 px-4">{emp.turno}</td>
                  <td className="py-3 px-4 text-right font-numeric">{emp.diasLaborados}</td>
                  <td className="py-3 px-4 text-right font-numeric">{formatMXN(emp.percepciones)}</td>
                  <td className="py-3 px-4 text-right font-numeric text-on-surface-variant">
                    {formatMXN(emp.deducciones)}
                  </td>
                  <td className="py-3 px-4 text-right font-numeric font-bold">
                    {formatMXN(emp.netoPagar)}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    {emp.estado === 'Timbrado' && (
                      <span className="inline-flex items-center gap-1 bg-primary-fixed text-on-primary-fixed-variant px-2.5 py-1 rounded-lg text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Timbrado
                      </span>
                    )}
                    {emp.estado === 'Pendiente' && (
                      <span className="inline-flex items-center gap-1 bg-secondary-container text-on-secondary-fixed px-2.5 py-1 rounded-lg text-[11px] font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        Pendiente
                      </span>
                    )}
                    {emp.estado === 'Incapacidad' && (
                      <span className="inline-flex items-center gap-1 bg-error-container text-on-error-container px-2.5 py-1 rounded-lg text-[11px] font-bold">
                        <HeartPulse className="w-3.5 h-3.5" />
                        Incapacidad
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal: Recibo Individual CFDI */}
      <Modal
        open={Boolean(selectedEmp)}
        onClose={() => setSelectedEmp(null)}
        title={`Recibo de Nómina · ${selectedEmp?.empId ?? ''}`}
        subtitle={selectedEmp?.nombre}
      >
        {selectedEmp && (
          <div className="flex flex-col gap-3 text-xs">
            <div className="bg-surface-container-low p-4 rounded-lg grid grid-cols-2 gap-3">
              <div>
                <span className="text-secondary block">Puesto y Base</span>
                <strong className="text-on-surface">
                  {selectedEmp.puesto} · {selectedEmp.base}
                </strong>
              </div>
              <div>
                <span className="text-secondary block">Turno / Días</span>
                <strong className="text-on-surface">
                  {selectedEmp.turno} ({selectedEmp.diasLaborados} días)
                </strong>
              </div>
              <div>
                <span className="text-secondary block">Total Percepciones</span>
                <strong className="font-numeric text-[#0D6832]">
                  {formatMXN(selectedEmp.percepciones)} MXN
                </strong>
              </div>
              <div>
                <span className="text-secondary block">Neto a Pagar</span>
                <strong className="font-numeric text-on-surface">
                  {formatMXN(selectedEmp.netoPagar)} MXN
                </strong>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              {selectedEmp.estado === 'Pendiente' && (
                <button
                  type="button"
                  onClick={() => {
                    stampEmployeePayroll(selectedEmp.empId);
                    setSelectedEmp(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-primary-container text-white font-semibold hover:bg-primary cursor-pointer"
                >
                  Timbrar CFDI 4.0 Ahora
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedEmp(null)}
                className="px-4 py-2 rounded-lg bg-surface-container text-on-surface font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Examen Toxicológico */}
      <Modal
        open={toxModalOpen}
        onClose={() => setToxModalOpen(false)}
        title="Operadores Programados · Examen Toxicológico"
        subtitle="Clínica Tuxpan · 28 de Mayo 2025, 08:00 hrs"
      >
        <div className="flex flex-col gap-2.5 text-xs">
          {[
            { id: 'EMP-0104', name: 'Ignacio Mendoza Cruz', route: 'Ruta R-01 · Terminal C. Juárez' },
            { id: 'EMP-0142', name: 'José Luis Domínguez', route: 'Ruta R-04 · Base Barra Norte' },
            { id: 'EMP-0171', name: 'Roberto Carlos Salgado', route: 'Ruta R-03 · Terminal C. Juárez' },
          ].map((op) => (
            <div key={op.id} className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between">
              <div>
                <div className="font-bold text-on-surface">{op.name}</div>
                <div className="text-secondary">{op.route}</div>
              </div>
              <span className="font-numeric font-bold text-primary">{op.id}</span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};
