import React, { useMemo, useState } from 'react';
import { useErp } from '../context/ErpContext';
import { formatMxn } from '../utils/formatAndExport';

const BASES_COVERAGE = [
  {
    name: 'Terminal C. Juárez',
    icon: 'store',
    totalText: '54 colaboradores (98.2% cob.)',
    morning: { label: '29 / 29', pct: 100 },
    evening: { label: '25 / 26', pct: 96 },
  },
  {
    name: 'Base Barra Norte',
    icon: 'directions_bus',
    totalText: '36 colaboradores (97.3% cob.)',
    morning: { label: '19 / 20', pct: 95 },
    evening: { label: '17 / 17', pct: 100 },
  },
  {
    name: 'Cobos',
    icon: 'commute',
    totalText: '26 colaboradores (100% cob.)',
    morning: { label: '14 / 14', pct: 100 },
    evening: { label: '12 / 12', pct: 100 },
  },
  {
    name: 'Santiago de la Peña',
    icon: 'location_on',
    totalText: '24 colaboradores (96.0% cob.)',
    morning: { label: '12 / 13', pct: 92 },
    evening: { label: '12 / 12', pct: 100 },
  },
];

export const HrPayrollView: React.FC = () => {
  const { employees, stampAllPayroll, setActiveModal, showToast } = useErp();

  const [periodo, setPeriodo] = useState('q10');
  const [search, setSearch] = useState('');
  const [estadoFilter, setEstadoFilter] = useState('todos');

  const pendingCount = employees.filter((e) => e.status === 'Pendiente').length;
  const allStamped = pendingCount === 0;

  const filteredEmployees = useMemo(() => {
    const q = search.toLowerCase().trim();
    return employees.filter((emp) => {
      const matchesQ =
        !q ||
        emp.id.toLowerCase().includes(q) ||
        emp.name.toLowerCase().includes(q) ||
        emp.roleAndBase.toLowerCase().includes(q);
      const matchesEstado = estadoFilter === 'todos' || emp.status === estadoFilter;
      return matchesQ && matchesEstado;
    });
  }, [employees, search, estadoFilter]);

  const totalExtraStaff = employees.length - 5;

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-1 text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
          <span>ERP RutaFácil</span>
          <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
          <span>Administración</span>
          <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
          <span className="text-primary">Recursos Humanos y Nómina</span>
        </div>

        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-[28px] lg:text-[32px] font-bold text-on-surface tracking-tight">
              Gestión de Personal, Roles de Turno y Nómina
            </h1>
            <p className="text-[14px] text-on-surface-variant">
              Control operativo de operadores, mecánicos y prenómina quincenal para Concesión
              Tuxpan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-surface-container-lowest px-4 py-2 rounded-lg shadow-sm">
              <span className="material-symbols-outlined text-primary text-[18px]">
                calendar_month
              </span>
              <select
                value={periodo}
                onChange={(e) => setPeriodo(e.target.value)}
                aria-label="Seleccionar quincena"
                className="bg-transparent text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
              >
                <option value="q10">Quincena 10: 16 - 31 Mayo 2025</option>
                <option value="q09">Quincena 09: 01 - 15 Mayo 2025</option>
                <option value="q08">Quincena 08: 16 - 30 Abril 2025</option>
              </select>
            </div>

            <button
              type="button"
              onClick={stampAllPayroll}
              className="flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg text-[13px] font-semibold shadow-sm hover:bg-surface-container-low transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px] text-primary">
                {allStamped ? 'check_circle' : 'receipt_long'}
              </span>
              <span>
                {allStamped
                  ? `CFDI 4.0 Timbrado (${140 + totalExtraStaff}/${140 + totalExtraStaff})`
                  : 'Timbrar Recibos CFDI'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal({ type: 'new-employee' })}
              className="flex items-center gap-1.5 bg-primary-container text-on-primary px-4 py-2 rounded-lg text-[13px] font-semibold shadow-sm hover:bg-primary transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">person_add</span>
              <span>+ Registrar Empleado / Incidencia</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Plantilla Activa Total
            </span>
            <div className="h-9 w-9 rounded-lg bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">groups</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] font-numeric-data font-bold text-on-surface">
                {140 + totalExtraStaff}
              </span>
              <span className="text-[12px] text-on-surface-variant">colaboradores</span>
            </div>
            <span className="text-[12px] text-secondary">116 Operadores + 24 Mecánicos/Admin</span>
          </div>
          <div className="flex items-center gap-1.5 bg-primary-fixed/60 text-on-primary-fixed-variant px-2.5 py-1 rounded-lg w-fit">
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            <span className="text-[11px] font-bold tabular-nums">97.8% cobertura de turnos</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Nómina Quincenal Devengada
            </span>
            <div className="h-9 w-9 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">payments</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-1">
              <span className="text-[24px] font-numeric-data font-bold text-on-surface">
                $418,200.00
              </span>
              <span className="text-[11px] font-bold text-on-surface-variant">MXN</span>
            </div>
            <span className="text-[12px] text-secondary">Base + Bonos de Productividad</span>
          </div>
          <div className="flex items-center gap-1.5 bg-surface-container-low text-on-surface-variant px-2.5 py-1 rounded-lg w-fit">
            <span className="material-symbols-outlined text-[16px] text-primary">trending_up</span>
            <span className="text-[11px] font-bold tabular-nums">+2.4% vs quincena anterior</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Incidencias y Faltas
            </span>
            <div className="h-9 w-9 rounded-lg bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">event_busy</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] font-numeric-data font-bold text-on-surface">3</span>
              <span className="text-[12px] text-on-surface-variant">incidencias activas</span>
            </div>
            <span className="text-[12px] text-secondary">2 incapacidades IMSS, 1 permiso</span>
          </div>
          <div className="flex items-center gap-1.5 bg-primary-fixed/60 text-on-primary-fixed-variant px-2.5 py-1 rounded-lg w-fit">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span className="text-[11px] font-bold">Sin rutas descubiertas</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase">
              Licencias y Tarjetones por Vencer
            </span>
            <div className="h-9 w-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">badge</span>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] font-numeric-data font-bold text-error">5</span>
              <span className="text-[12px] text-on-surface-variant">operadores</span>
            </div>
            <span className="text-[12px] text-secondary">En los próximos 30 días</span>
          </div>
          <div className="flex items-center gap-1.5 bg-error-container text-on-error-container px-2.5 py-1 rounded-lg w-fit">
            <span className="material-symbols-outlined text-[16px]">warning</span>
            <span className="text-[11px] font-bold">Alerta preventiva</span>
          </div>
        </div>
      </div>

      {/* Middle Zone: Shift Distribution + Compliance */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 mb-8">
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h2 className="text-[20px] font-bold text-on-surface">
                Distribución de Turnos y Roles por Base
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Comparativa de cobertura Matutino vs Vespertino en terminales operativas
              </p>
            </div>
            <div className="flex items-center gap-4 bg-surface-container-low px-3 py-1.5 rounded-lg">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary-container" />
                <span className="text-[11px] font-bold text-on-surface">
                  Matutino (05:00 - 14:00)
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-tertiary-fixed-dim" />
                <span className="text-[11px] font-bold text-on-surface">
                  Vespertino (14:00 - 23:00)
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {BASES_COVERAGE.map((base) => (
              <div
                key={base.name}
                className="bg-surface-container-low/60 rounded-xl p-4 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      {base.icon}
                    </span>
                    <span className="text-[13px] font-bold text-on-surface">{base.name}</span>
                  </div>
                  <span className="font-numeric-data text-[13px] text-on-surface">
                    {base.totalText}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[12px] text-on-surface-variant">
                      <span>Matutino</span>
                      <span className="font-numeric-data font-bold text-on-surface">
                        {base.morning.label}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-container rounded-full"
                        style={{ width: `${base.morning.pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between text-[12px] text-on-surface-variant">
                      <span>Vespertino</span>
                      <span className="font-numeric-data font-bold text-on-surface">
                        {base.evening.label}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                      <div
                        className="h-full bg-tertiary-fixed-dim rounded-full"
                        style={{ width: `${base.evening.pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[20px] font-bold text-on-surface">
              Control de Cumplimiento y Documentación
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Alertas regulatorias SCT, IMSS y timbrado fiscal SAT
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="bg-error-container text-on-error-container rounded-xl p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5">error</span>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[13px] font-bold">
                  Licencia Federal Tipo A por vencer - Ignacio Mendoza
                </span>
                <span className="text-[12px]">
                  Vence en 6 días (06 Jun 2025). Operador asignado a Ruta R-01 Terminal C. Juárez.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    showToast('Cita de renovación SCT agendada para Ignacio Mendoza.')
                  }
                  className="mt-1 bg-surface-container-lowest text-on-error-container text-[11px] font-bold px-3 py-1 rounded-lg w-fit shadow-sm hover:bg-surface-container-low cursor-pointer"
                >
                  Programar Renovación
                </button>
              </div>
            </div>

            <div className="bg-secondary-container text-on-secondary-fixed rounded-xl p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-[22px] text-on-secondary-fixed-variant shrink-0 mt-0.5">
                medical_services
              </span>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[13px] font-bold">
                  Examen toxicológico semestral pendiente - 3 operadores
                </span>
                <span className="text-[12px] text-on-secondary-fixed-variant">
                  Cita programada en Clínica Tuxpan para el 28 de Mayo a las 08:00 hrs.
                </span>
                <button
                  type="button"
                  onClick={() => setEstadoFilter('todos')}
                  className="mt-1 bg-surface-container-lowest text-on-surface text-[11px] font-bold px-3 py-1 rounded-lg w-fit shadow-sm hover:bg-surface-container-low cursor-pointer"
                >
                  Ver Lista de Operadores
                </button>
              </div>
            </div>

            <div className="bg-primary-fixed text-on-primary-fixed-variant rounded-xl p-4 flex items-start gap-3">
              <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5">verified</span>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[13px] font-bold">Timbrado Nómina SAT 100% listo</span>
                <span className="text-[12px]">
                  CSD vigente y validación de RFC/CURP completada para los {140 + totalExtraStaff}{' '}
                  colaboradores.
                </span>
              </div>
            </div>
          </div>

          <div className="bg-surface-container-low rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">
                shield_person
              </span>
              <span className="text-[13px] font-bold text-on-surface">
                Auditoría Interna Q2 2025
              </span>
            </div>
            <span className="font-numeric-data text-[14px] font-bold text-primary">
              98.5% Cumplimiento
            </span>
          </div>
        </div>
      </div>

      {/* Directory & Payroll Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[20px] font-bold text-on-surface">
              Directorio de Personal y Prenómina Quincenal
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Detalle de percepciones, deducciones IMSS/ISR y estatus de timbrado CFDI 4.0
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                search
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar por nombre, ID o base..."
                className="bg-surface-container-low rounded-lg pl-9 pr-4 py-2 text-[12px] text-on-surface focus:outline-none focus:bg-surface-container transition-colors w-64"
              />
            </div>
            <select
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              aria-label="Filtrar por estado de timbrado"
              className="bg-surface-container-low rounded-lg px-4 py-2 text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer"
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
            <tbody className="text-[14px] text-on-surface divide-y divide-surface-container-low">
              {filteredEmployees.map((emp) => (
                <tr key={emp.id} className="hover:bg-surface-container-low/50 transition-colors">
                  <td className="py-3 px-4 font-numeric-data text-primary font-semibold whitespace-nowrap">
                    {emp.id}
                  </td>
                  <td className="py-3 px-4 font-semibold text-on-surface whitespace-nowrap">
                    {emp.name}
                  </td>
                  <td className="py-3 px-4 text-on-surface-variant">{emp.roleAndBase}</td>
                  <td className="py-3 px-4">{emp.shift}</td>
                  <td className="py-3 px-4 text-right font-numeric-data">{emp.daysWorked}</td>
                  <td className="py-3 px-4 text-right font-numeric-data">
                    {formatMxn(emp.earnings)}
                  </td>
                  <td className="py-3 px-4 text-right font-numeric-data text-on-surface-variant">
                    {formatMxn(emp.deductions)}
                  </td>
                  <td className="py-3 px-4 text-right font-numeric-data font-semibold">
                    {formatMxn(emp.netPay)}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        emp.status === 'Timbrado'
                          ? 'bg-primary-fixed text-on-primary-fixed-variant'
                          : emp.status === 'Pendiente'
                            ? 'bg-secondary-container text-on-secondary-fixed'
                            : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {emp.status === 'Timbrado'
                          ? 'check_circle'
                          : emp.status === 'Pendiente'
                            ? 'schedule'
                            : 'medical_information'}
                      </span>
                      <span>{emp.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
