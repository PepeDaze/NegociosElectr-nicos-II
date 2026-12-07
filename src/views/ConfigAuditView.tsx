import React, { useMemo, useState } from 'react';
import { useErp } from '../context/ErpContext';
import type { AuditResult } from '../types/erp';
import { downloadCsv } from '../utils/formatAndExport';

export const ConfigAuditView: React.FC = () => {
  const {
    systemConfig,
    saveSystemConfig,
    rbacRoles,
    auditLogs,
    setActiveModal,
    showToast,
    appendAuditLog,
  } = useErp();

  const [stockMin, setStockMin] = useState(String(systemConfig.stockMinDefault));
  const [kmPrev, setKmPrev] = useState(String(systemConfig.kmPreventivo));
  const [resultFilter, setResultFilter] = useState<'ALL' | AuditResult>('ALL');

  const filteredLogs = useMemo(
    () =>
      auditLogs.filter((l) => resultFilter === 'ALL' || l.result === resultFilter),
    [auditLogs, resultFilter]
  );

  const handleSave = () => {
    saveSystemConfig({
      stockMinDefault: Math.max(1, parseInt(stockMin, 10) || 15),
      kmPreventivo: Math.max(1000, parseInt(kmPrev, 10) || 10000),
    });
  };

  const handleExportCsv = () => {
    downloadCsv(
      'RutaFacil_Bitacora_Auditoria_SHA256.csv',
      ['Timestamp', 'Usuario', 'Rol', 'Módulo', 'Acción', 'IP', 'Resultado'],
      filteredLogs.map((l) => [
        l.timestamp,
        l.user,
        l.role,
        l.module,
        l.highlightCode ? `${l.action} ${l.highlightCode}` : l.action,
        l.ip,
        l.result,
      ])
    );
    appendAuditLog('Configuración', 'Exportación CSV de bitácora de auditoría');
    showToast('Bitácora de auditoría (CSV) exportada con firma SHA-256.');
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1 text-[11px] font-bold text-secondary uppercase tracking-wider">
            <span>ERP RutaFácil</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span>Sistema</span>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="text-primary">Configuración &amp; Auditoría</span>
          </div>
          <h1 className="text-[24px] lg:text-[26px] font-bold text-on-surface">
            Administración del Sistema, Seguridad y Bitácora de Auditoría
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg shadow-sm hover:bg-surface-container-low transition-colors text-[13px] font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">download</span>
            <span>Exportar Log de Auditoría (CSV)</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 bg-primary-container text-on-primary px-4 py-2 rounded-lg shadow-sm hover:bg-primary transition-colors text-[13px] font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            <span>Guardar Cambios</span>
          </button>
        </div>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Estado de Integraciones
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[24px] font-bold text-on-surface tabular-nums">100%</span>
                <span className="text-[13px] font-semibold text-primary">En Línea</span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-primary-fixed text-on-primary-fixed">
              <span className="material-symbols-outlined text-[22px]">cloud_done</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2 py-0.5 rounded bg-surface-container-low text-on-surface-variant text-[11px] font-bold">
              SAT CFDI 4.0
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container-low text-on-surface-variant text-[11px] font-bold">
              Telemetría GPS
            </span>
            <span className="px-2 py-0.5 rounded bg-surface-container-low text-on-surface-variant text-[11px] font-bold">
              Validador RFID
            </span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Usuarios con Acceso ERP
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[24px] font-bold text-on-surface tabular-nums">18</span>
                <span className="text-[12px] text-on-surface-variant">usuarios activos</span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed">
              <span className="material-symbols-outlined text-[22px]">group</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant text-[12px] bg-surface-container-low px-2.5 py-1.5 rounded-lg">
            <span>3 Directivos</span>
            <span>·</span>
            <span>5 Contadores</span>
            <span>·</span>
            <span>10 Jefes Base</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Eventos Auditados (Hoy)
              </span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-[24px] font-bold text-on-surface font-numeric-data">
                  {137 + auditLogs.length}
                </span>
                <span className="text-[12px] text-on-surface-variant">acciones registradas</span>
              </div>
            </div>
            <div className="w-16 h-10 text-primary flex items-center justify-end">
              <svg className="w-full h-full" fill="none" viewBox="0 0 64 32">
                <path
                  d="M2 26L12 20L22 23L34 11L46 15L62 4"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                />
                <circle cx="62" cy="4" fill="currentColor" r="3" />
              </svg>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-primary-fixed/60 text-on-primary-fixed px-2.5 py-1.5 rounded-lg text-[11px] font-bold">
            <span className="material-symbols-outlined text-[16px]">verified_user</span>
            <span>0 intentos de acceso no autorizado</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-bold text-secondary uppercase">
                Último Respaldo en la Nube
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-[24px] font-bold text-on-surface tabular-nums">
                  Hoy, 04:00 AM
                </span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-secondary-container text-on-secondary-fixed">
              <span className="material-symbols-outlined text-[22px]">encrypted</span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-on-surface-variant">Cifrado AES-256</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-[11px] font-bold">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              <span>Verificado</span>
            </span>
          </div>
        </div>
      </div>

      {/* Middle Section */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Parámetros de Concesión */}
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-bold text-primary uppercase">
                Configuración Operativa
              </span>
              <h2 className="text-[20px] font-bold text-on-surface">
                Parámetros de Concesión y Reglas Fiscales
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded bg-surface-container-low text-on-surface-variant text-[11px] font-bold">
              Tuxpan, Ver.
            </span>
          </div>

          <div className="flex flex-col gap-4">
            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-surface-container-lowest text-primary shadow-sm">
                  <span className="material-symbols-outlined text-[22px]">directions_bus</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-bold text-on-surface">
                    Datos de Concesión Municipal Tuxpan
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    Registro Oficial:{' '}
                    <strong className="text-on-surface font-numeric-data">
                      {systemConfig.concessionId}
                    </strong>{' '}
                    · Transporte Urbano y Suburbano
                  </span>
                </div>
              </div>
              <span className="self-start sm:self-center px-2.5 py-1 rounded bg-primary-fixed text-on-primary-fixed text-[11px] font-bold">
                Vigente
              </span>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="p-2 rounded-lg bg-surface-container-lowest text-primary shadow-sm">
                  <span className="material-symbols-outlined text-[22px]">verified</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-bold text-on-surface">
                    Certificados Sellos Digitales SAT (CSD)
                  </span>
                  <span className="text-[12px] text-on-surface-variant">
                    Serie:{' '}
                    <span className="font-numeric-data">{systemConfig.csdSerial}</span> · Vigencia
                    hasta <strong className="text-on-surface">{systemConfig.csdVigencia}</strong>
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast('Certificado CSD verificado ante el portal del SAT (Vigencia Dic 2026).')
                }
                className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-surface-container-lowest text-primary text-[11px] font-bold shadow-sm hover:bg-primary-fixed transition-colors cursor-pointer"
              >
                Renovar CSD
              </button>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[20px] text-primary">tune</span>
                  <span className="text-[13px] font-bold text-on-surface">
                    Umbrales de Alerta Operativa
                  </span>
                </div>
                <span className="text-[12px] text-secondary">
                  Disparo automático de notificaciones
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-surface-container-lowest rounded-lg p-3 flex flex-col gap-1.5 shadow-sm">
                  <label
                    htmlFor="input-stock-min"
                    className="text-[11px] font-bold text-secondary uppercase"
                  >
                    Stock Mínimo de Refacciones
                  </label>
                  <div className="flex items-center justify-between">
                    <input
                      id="input-stock-min"
                      type="number"
                      value={stockMin}
                      onChange={(e) => setStockMin(e.target.value)}
                      className="w-24 bg-surface-container-low rounded px-2.5 py-1 font-numeric-data text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <span className="text-[12px] text-on-surface-variant">unidades / SKU</span>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-lg p-3 flex flex-col gap-1.5 shadow-sm">
                  <label
                    htmlFor="input-km-prev"
                    className="text-[11px] font-bold text-secondary uppercase"
                  >
                    Kilometraje Preventivo
                  </label>
                  <div className="flex items-center justify-between">
                    <input
                      id="input-km-prev"
                      type="number"
                      step={500}
                      value={kmPrev}
                      onChange={(e) => setKmPrev(e.target.value)}
                      className="w-24 bg-surface-container-low rounded px-2.5 py-1 font-numeric-data text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                    />
                    <span className="text-[12px] text-on-surface-variant">km recorridos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: RBAC */}
        <div className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-bold text-primary uppercase">
                Control de Acceso
              </span>
              <h2 className="text-[20px] font-bold text-on-surface">
                Roles y Permisos de Acceso (RBAC)
              </h2>
            </div>
            <span className="font-numeric-data text-[14px] text-secondary">
              {rbacRoles.length} Perfiles
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {rbacRoles.map((role) => (
              <div
                key={role.id}
                className="bg-surface-container-low rounded-xl p-3.5 flex items-center justify-between gap-2 hover:bg-surface-container transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-[20px] text-primary">
                    {role.icon}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="text-[13px] font-bold text-on-surface truncate">
                      {role.name}
                    </span>
                    <span className="text-[12px] text-on-surface-variant truncate">
                      {role.summary}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-surface-container-lowest font-numeric-data text-[13px] text-on-surface shadow-sm">
                    {role.userCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveModal({ type: 'edit-rbac', roleId: role.id })}
                    className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-primary text-[11px] font-bold shadow-sm hover:bg-primary-container hover:text-on-primary transition-colors cursor-pointer"
                  >
                    Editar permisos
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Bitácora Inmutable */}
      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[18px] text-primary">lock</span>
              <span className="text-[11px] font-bold text-primary uppercase">
                Registro Criptográfico
              </span>
            </div>
            <h2 className="text-[20px] font-bold text-on-surface">
              Bitácora Inmutable de Auditoría y Seguridad
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filtrar resultados de auditoría"
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value as 'ALL' | AuditResult)}
              className="bg-surface-container-low text-on-surface text-[12px] px-3 py-1.5 rounded-lg focus:outline-none cursor-pointer"
            >
              <option value="ALL">Todos los resultados</option>
              <option value="Exitoso">Exitoso</option>
              <option value="Advertencia">Advertencia</option>
              <option value="Bloqueado">Bloqueado</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low">
                <th className="py-3 px-4 text-[11px] font-bold text-secondary uppercase rounded-tl-lg">
                  Timestamp
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-secondary uppercase">Usuario</th>
                <th className="py-3 px-4 text-[11px] font-bold text-secondary uppercase">Rol</th>
                <th className="py-3 px-4 text-[11px] font-bold text-secondary uppercase">Módulo</th>
                <th className="py-3 px-4 text-[11px] font-bold text-secondary uppercase">
                  Acción Realizada
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-secondary uppercase">
                  Dirección IP
                </th>
                <th className="py-3 px-4 text-[11px] font-bold text-secondary uppercase text-center rounded-tr-lg">
                  Resultado
                </th>
              </tr>
            </thead>
            <tbody className="text-[14px] text-on-surface divide-y divide-surface-container-low">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3 px-4 font-numeric-data text-[13px] text-on-surface-variant whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 text-[13px] font-semibold text-on-surface whitespace-nowrap">
                    {log.user}
                  </td>
                  <td className="py-3 px-4 text-[12px] text-on-surface-variant whitespace-nowrap">
                    {log.role}
                  </td>
                  <td className="py-3 px-4 text-[12px] text-on-surface whitespace-nowrap">
                    {log.module}
                  </td>
                  <td className="py-3 px-4 text-[14px] text-on-surface">
                    {log.action}{' '}
                    {log.highlightCode && (
                      <span className="font-numeric-data text-primary font-semibold">
                        {log.highlightCode}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-numeric-data text-[13px] text-on-surface-variant whitespace-nowrap">
                    {log.ip}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-bold ${
                        log.result === 'Exitoso'
                          ? 'bg-primary-fixed text-on-primary-fixed'
                          : log.result === 'Advertencia'
                            ? 'bg-secondary-container text-on-secondary-fixed'
                            : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {log.result === 'Exitoso'
                          ? 'check_circle'
                          : log.result === 'Advertencia'
                            ? 'warning'
                            : 'block'}
                      </span>
                      <span>{log.result}</span>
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
