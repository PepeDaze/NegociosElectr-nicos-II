import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Download,
  Save,
  CloudCheck,
  Users,
  ShieldCheck,
  Lock,
  BusFront,
  BadgeCheck,
  Sliders,
  Shield,
  Landmark,
  Package,
  Wrench,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Ban,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { downloadCsv } from '../../utils/formatters';
import { RbacRole } from '../../types/erp';
import { Modal } from '../ui/Modal';

export const ConfiguracionAuditoriaView: React.FC = () => {
  const {
    auditLogs,
    roles,
    stockMinThreshold,
    kmPreventiveThreshold,
    saveSystemThresholds,
    updateRolePermissions,
    showToast,
  } = useErp();

  const [stockMinInput, setStockMinInput] = useState(stockMinThreshold);
  const [kmPrevInput, setKmPrevInput] = useState(kmPreventiveThreshold);
  const [resultFilter, setResultFilter] = useState('ALL');
  const [editingRole, setEditingRole] = useState<RbacRole | null>(null);
  const [csdModalOpen, setCsdModalOpen] = useState(false);

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((l) => resultFilter === 'ALL' || l.resultado === resultFilter);
  }, [auditLogs, resultFilter]);

  const handleExportCsv = () => {
    downloadCsv(
      'rutafacil_bitacora_auditoria.csv',
      ['Timestamp', 'Usuario', 'Rol', 'Módulo', 'Acción', 'Referencia', 'Dirección IP', 'Resultado'],
      filteredLogs.map((l) => [
        l.timestamp,
        l.usuario,
        l.rol,
        l.modulo,
        l.accion,
        l.referencia ?? '',
        l.ip,
        l.resultado,
      ])
    );
    showToast('Bitácora de auditoría exportada (CSV con integridad de registro).');
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-secondary uppercase tracking-wider">
            <span>ERP RutaFácil</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>Sistema</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-primary">Configuración &amp; Auditoría</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-on-surface tracking-tight">
            Administración del Sistema, Seguridad y Bitácora de Auditoría
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg border border-outline-variant/40 shadow-sm hover:bg-surface-container-low transition-colors text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-primary" />
            <span>Exportar Log de Auditoría (CSV)</span>
          </button>
          <button
            type="button"
            onClick={() => saveSystemThresholds(stockMinInput, kmPrevInput)}
            className="inline-flex items-center gap-1.5 bg-primary-container text-white px-4 py-2 rounded-lg shadow-sm hover:bg-primary transition-colors text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Cambios</span>
          </button>
        </div>
      </section>

      {/* Top 4 KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">
                Estado de Integraciones
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-numeric font-bold text-on-surface">100%</span>
                <span className="text-xs font-bold text-primary">Activas</span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-primary-fixed text-on-primary-fixed">
              <CloudCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-on-surface-variant">
            <span className="px-2 py-0.5 rounded bg-surface-container-low">SAT CFDI 4.0</span>
            <span className="px-2 py-0.5 rounded bg-surface-container-low">Telemetría GPS</span>
            <span className="px-2 py-0.5 rounded bg-surface-container-low">Validador RFID</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">
                Usuarios con Acceso ERP
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-numeric font-bold text-on-surface">18</span>
                <span className="text-xs text-on-surface-variant">usuarios activos</span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between text-on-surface-variant text-xs bg-surface-container-low px-3 py-1.5 rounded-lg">
            <span>3 Directivos</span>
            <span>·</span>
            <span>5 Contadores</span>
            <span>·</span>
            <span>10 Jefes Base</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">
                Eventos Auditados (Hoy)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-numeric font-bold text-on-surface">
                  {137 + auditLogs.length}
                </span>
                <span className="text-xs text-on-surface-variant">acciones registradas</span>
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
          <div className="flex items-center gap-1.5 bg-primary-fixed/60 text-on-primary-fixed px-3 py-1.5 rounded-lg text-[11px] font-bold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>1 intento bloqueado por RBAC</span>
          </div>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold text-secondary uppercase">
                Último Respaldo en la Nube
              </span>
              <div className="text-2xl font-numeric font-bold text-on-surface mt-1">Hoy, 04:00 AM</div>
            </div>
            <div className="p-2 rounded-lg bg-secondary-container text-on-secondary-fixed">
              <Lock className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-on-surface-variant">Cifrado AES-256</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verificado
            </span>
          </div>
        </div>
      </section>

      {/* Middle 2 Columns: Parameters (7 cols) & RBAC (5 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-primary uppercase">Configuración Operativa</span>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Parámetros de Concesión y Reglas Fiscales
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded bg-surface-container-low text-on-surface-variant text-xs font-semibold">
              Tuxpan, Ver.
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-surface-container-lowest text-primary shadow-sm">
                  <BusFront className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-on-surface">
                    Datos de Concesión Municipal Tuxpan
                  </div>
                  <div className="text-xs text-on-surface-variant mt-0.5">
                    Registro Oficial: <strong className="font-numeric text-on-surface">#TXP-048</strong> · Transporte Urbano y Suburbano
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-primary-fixed text-on-primary-fixed text-[11px] font-bold self-start sm:self-center">
                Vigente
              </span>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-lg bg-surface-container-lowest text-primary shadow-sm">
                  <BadgeCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-on-surface">
                    Certificados Sellos Digitales SAT (CSD)
                  </div>
                  <div className="text-xs text-on-surface-variant mt-0.5">
                    Serie: <span className="font-numeric">00001000000509842110</span> · Vigencia hasta{' '}
                    <strong className="text-on-surface">Dic 2026</strong>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCsdModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-primary text-xs font-bold shadow-sm hover:bg-primary-fixed transition-colors cursor-pointer self-start sm:self-center"
              >
                Renovar CSD
              </button>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-primary" />
                  <span className="text-xs font-bold text-on-surface">Umbrales de Alerta Operativa</span>
                </div>
                <span className="text-xs text-secondary">Disparo automático de notificaciones</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-surface-container-lowest rounded-lg p-3 flex flex-col gap-1.5 shadow-sm">
                  <label htmlFor="input-stock-min" className="text-[11px] font-bold text-secondary uppercase">
                    Stock Mínimo de Refacciones
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      id="input-stock-min"
                      type="number"
                      min={1}
                      value={stockMinInput}
                      onChange={(e) => setStockMinInput(Number(e.target.value))}
                      className="w-24 bg-surface-container-low rounded px-2.5 py-1 font-numeric text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <span className="text-xs text-on-surface-variant">unidades / SKU</span>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-lg p-3 flex flex-col gap-1.5 shadow-sm">
                  <label htmlFor="input-km-prev" className="text-[11px] font-bold text-secondary uppercase">
                    Kilometraje Preventivo
                  </label>
                  <div className="flex items-center justify-between gap-2">
                    <input
                      id="input-km-prev"
                      type="number"
                      step={500}
                      min={1000}
                      value={kmPrevInput}
                      onChange={(e) => setKmPrevInput(Number(e.target.value))}
                      className="w-24 bg-surface-container-low rounded px-2.5 py-1 font-numeric text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <span className="text-xs text-on-surface-variant">km recorridos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: RBAC Roles */}
        <div className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-primary uppercase">Control de Acceso</span>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Roles y Permisos de Acceso (RBAC)
              </h2>
            </div>
            <span className="font-numeric text-xs font-semibold text-secondary">
              {roles.length} Perfiles
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {roles.map((role, idx) => {
              const Icon =
                idx === 0
                  ? Shield
                  : idx === 1
                  ? Landmark
                  : idx === 2
                  ? Package
                  : idx === 3
                  ? Wrench
                  : Clock;
              return (
                <div
                  key={role.id}
                  className="bg-surface-container-low rounded-xl p-3.5 flex items-center justify-between gap-3 hover:bg-surface-container transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 text-primary shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-on-surface truncate">{role.nombre}</div>
                      <div className="text-xs text-on-surface-variant truncate">{role.descripcion}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded bg-surface-container-lowest font-numeric text-xs font-bold text-on-surface shadow-sm">
                      {role.usuariosCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditingRole(role)}
                      className="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-primary text-[11px] font-bold shadow-sm hover:bg-primary-container hover:text-white transition-colors cursor-pointer"
                    >
                      Editar permisos
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Audit Log Table */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary uppercase">
              <Lock className="w-3.5 h-3.5" />
              <span>Registro Criptográfico</span>
            </div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              Bitácora Inmutable de Auditoría y Seguridad
            </h2>
          </div>

          <select
            aria-label="Filtrar resultados de auditoría"
            value={resultFilter}
            onChange={(e) => setResultFilter(e.target.value)}
            className="bg-surface-container-low text-on-surface text-xs font-semibold px-3 py-2 rounded-lg focus:outline-none cursor-pointer"
          >
            <option value="ALL">Todos los resultados</option>
            <option value="Exitoso">Exitoso</option>
            <option value="Advertencia">Advertencia</option>
            <option value="Bloqueado">Bloqueado</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Usuario</th>
                <th className="py-3 px-4">Rol</th>
                <th className="py-3 px-4">Módulo</th>
                <th className="py-3 px-4">Acción Realizada</th>
                <th className="py-3 px-4">Dirección IP</th>
                <th className="py-3 px-4 text-center">Resultado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low text-xs text-on-surface">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3 px-4 font-numeric text-on-surface-variant whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 font-semibold whitespace-nowrap">{log.usuario}</td>
                  <td className="py-3 px-4 text-on-surface-variant whitespace-nowrap">{log.rol}</td>
                  <td className="py-3 px-4 whitespace-nowrap">{log.modulo}</td>
                  <td className="py-3 px-4">
                    {log.accion}{' '}
                    {log.referencia && (
                      <span className="font-numeric font-bold text-primary">{log.referencia}</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-numeric text-on-surface-variant whitespace-nowrap">
                    {log.ip}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    {log.resultado === 'Exitoso' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-primary-fixed text-on-primary-fixed text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Exitoso
                      </span>
                    )}
                    {log.resultado === 'Advertencia' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-secondary-container text-on-secondary-fixed text-[11px] font-bold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Advertencia
                      </span>
                    )}
                    {log.resultado === 'Bloqueado' && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-error-container text-on-error-container text-[11px] font-bold">
                        <Ban className="w-3.5 h-3.5" />
                        Bloqueado
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal: Editar Permisos RBAC */}
      <Modal
        open={Boolean(editingRole)}
        onClose={() => setEditingRole(null)}
        title={`Permisos RBAC · ${editingRole?.nombre ?? ''}`}
        subtitle={editingRole?.descripcion}
      >
        {editingRole && (
          <div className="flex flex-col gap-3 text-xs">
            {(
              [
                ['operaciones', 'Operaciones y Resumen Ejecutivo'],
                ['finanzas', 'Finanzas, Contabilidad y Timbrado SAT'],
                ['inventario', 'Inventario, Almacén y Órdenes de Compra'],
                ['mantenimiento', 'Mantenimiento de Flota y Bahías'],
                ['nomina', 'Recursos Humanos y Prenómina'],
                ['auditoria', 'Configuración y Bitácora de Auditoría'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex items-center justify-between p-3 rounded-lg bg-surface-container-low cursor-pointer"
              >
                <span className="font-semibold text-on-surface">{label}</span>
                <input
                  type="checkbox"
                  checked={editingRole.permisos[key]}
                  onChange={(e) =>
                    setEditingRole({
                      ...editingRole,
                      permisos: { ...editingRole.permisos, [key]: e.target.checked },
                    })
                  }
                  className="w-4 h-4 accent-primary-container cursor-pointer"
                />
              </label>
            ))}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingRole(null)}
                className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  updateRolePermissions(editingRole.id, editingRole.permisos);
                  setEditingRole(null);
                }}
                className="px-4 py-2 rounded-lg bg-primary-container text-white font-semibold hover:bg-primary cursor-pointer"
              >
                Guardar Permisos
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal: Renovar CSD */}
      <Modal
        open={csdModalOpen}
        onClose={() => setCsdModalOpen(false)}
        title="Certificado de Sello Digital SAT (CSD)"
        subtitle="Serie actual 00001000000509842110 · Vigente hasta Dic 2026"
      >
        <div className="flex flex-col gap-3 text-xs">
          <p className="text-on-surface-variant">
            El certificado actual cuenta con 19 meses de vigencia restante para timbrado CFDI 4.0 de nómina y facturación de convenios.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCsdModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-semibold cursor-pointer"
            >
              Cerrar
            </button>
            <button
              type="button"
              onClick={() => {
                setCsdModalOpen(false);
                showToast('Validación de vigencia CSD SAT completada sin errores.');
              }}
              className="px-4 py-2 rounded-lg bg-primary-container text-white font-semibold cursor-pointer"
            >
              Validar con SAT
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
