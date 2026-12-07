import React, { useMemo, useState } from 'react';
import { useErp } from '../context/ErpContext';
import { INITIAL_ROUTE_REVENUE } from '../data/initialErpData';
import { downloadCsv, formatMxn } from '../utils/formatAndExport';

export const FinanceAccountingView: React.FC = () => {
  const { movements, approveMovement, setActiveModal, showToast } = useErp();
  const [flowFilter, setFlowFilter] = useState<'all' | 'ingresos' | 'egresos' | 'pendientes'>(
    'all'
  );

  const totals = useMemo(() => {
    const ingresos = movements
      .filter((m) => m.amount > 0)
      .reduce((acc, m) => acc + m.amount, 0);
    const egresos = movements
      .filter((m) => m.amount < 0)
      .reduce((acc, m) => acc + Math.abs(m.amount), 0);
    const pendingCount = movements.filter((m) => m.status === 'Pendiente').length;
    return { ingresos, egresos, neto: ingresos - egresos, pendingCount };
  }, [movements]);

  const filtered = useMemo(() => {
    return movements.filter((m) => {
      if (flowFilter === 'ingresos') return m.amount > 0;
      if (flowFilter === 'egresos') return m.amount < 0;
      if (flowFilter === 'pendientes') return m.status !== 'Aprobado';
      return true;
    });
  }, [movements, flowFilter]);

  const handleExportSat = () => {
    downloadCsv(
      'RutaFacil_Polizas_Contables_SAT.csv',
      ['Folio', 'Fecha', 'Módulo', 'Concepto', 'Terminal', 'Monto MXN', 'Estado'],
      filtered.map((m) => [
        m.id,
        m.dateTime,
        m.module,
        m.concept,
        m.terminal,
        m.amount,
        m.status,
      ])
    );
    showToast('Auxiliar contable y pólizas CFDI exportados a CSV.');
  };

  return (
    <div className="flex flex-col w-full gap-6">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1 text-[11px] font-bold text-secondary uppercase tracking-wider">
            <span>ERP RutaFácil</span>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span>Operaciones y Finanzas</span>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span className="text-primary">Finanzas y Contabilidad</span>
          </div>
          <h1 className="text-[24px] lg:text-[28px] font-bold text-on-surface">
            Contabilidad Electrónica, Pólizas y Rentabilidad por Corredor
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportSat}
            className="flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg text-[13px] font-semibold shadow-sm hover:bg-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">download</span>
            <span>Exportar Auxiliar SAT</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'new-movement' })}
            className="flex items-center gap-1.5 bg-primary-container text-white px-4 py-2 rounded-lg text-[13px] font-semibold shadow-sm hover:bg-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Nueva Póliza / Movimiento</span>
          </button>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <span className="text-[11px] font-bold text-secondary uppercase">
            Ingresos Registrados (Lote Activo)
          </span>
          <div className="font-numeric-data text-[24px] font-bold text-[#0D6832]">
            {formatMxn(totals.ingresos)} <span className="text-[12px] text-secondary">MXN</span>
          </div>
          <span className="text-[12px] text-on-surface-variant">
            Boletaje urbano, RFID TuxpanBus y convenios
          </span>
        </article>
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <span className="text-[11px] font-bold text-secondary uppercase">
            Egresos y Compromisos
          </span>
          <div className="font-numeric-data text-[24px] font-bold text-on-surface">
            {formatMxn(totals.egresos)} <span className="text-[12px] text-secondary">MXN</span>
          </div>
          <span className="text-[12px] text-on-surface-variant">
            Diésel Pemex, refacciones, taller y nómina
          </span>
        </article>
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <span className="text-[11px] font-bold text-secondary uppercase">
            Pólizas por Autorizar
          </span>
          <div className="font-numeric-data text-[24px] font-bold text-primary">
            {totals.pendingCount}{' '}
            <span className="text-[14px] font-normal text-on-surface-variant">pendientes</span>
          </div>
          <span className="text-[12px] text-on-surface-variant">
            Requieren firma de Dirección General
          </span>
        </article>
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm flex flex-col justify-between gap-3">
          <span className="text-[11px] font-bold text-secondary uppercase">
            Validación CFDI 4.0 SAT
          </span>
          <div className="font-numeric-data text-[24px] font-bold text-on-surface">100%</div>
          <span className="text-[12px] text-primary font-semibold">
            Sellos digitales CSD vigentes a Dic 2026
          </span>
        </article>
      </section>

      {/* Route Revenue Breakdown */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[18px] font-bold text-on-surface">
              Rentabilidad por Corredor y Ruta Concesionada
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Comparativo semanal de pasaje, recaudo bruto y consumo directo de diésel
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase">
                <th className="py-3 px-4">Código / Corredor</th>
                <th className="py-3 px-4 text-right">Unidades</th>
                <th className="py-3 px-4 text-right">Pasajeros</th>
                <th className="py-3 px-4 text-right">Recaudo Bruto</th>
                <th className="py-3 px-4 text-right">Costo Diésel</th>
                <th className="py-3 px-4 text-right">Margen Operativo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {INITIAL_ROUTE_REVENUE.map((r) => (
                <tr key={r.routeCode} className="hover:bg-surface-container-low/60">
                  <td className="py-3 px-4">
                    <span className="font-numeric-data font-bold text-primary mr-2">
                      {r.routeCode}
                    </span>
                    <span className="font-semibold text-on-surface">{r.routeName}</span>
                  </td>
                  <td className="py-3 px-4 text-right font-numeric-data">{r.units}</td>
                  <td className="py-3 px-4 text-right font-numeric-data">
                    {r.passengers.toLocaleString('es-MX')}
                  </td>
                  <td className="py-3 px-4 text-right font-numeric-data font-bold text-[#0D6832]">
                    {formatMxn(r.revenue)}
                  </td>
                  <td className="py-3 px-4 text-right font-numeric-data">
                    {formatMxn(r.dieselCost)}
                  </td>
                  <td className="py-3 px-4 text-right font-numeric-data font-bold text-primary">
                    {r.marginPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Accounting Ledger */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-[18px] font-bold text-on-surface">
              Libro Diario de Pólizas y Comprobantes
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Control de autorización contable y trazabilidad por terminal
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'Todos'],
                ['ingresos', 'Ingresos (+)'],
                ['egresos', 'Egresos (-)'],
                ['pendientes', 'Por Autorizar'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFlowFilter(key)}
                className={`px-3 py-1.5 rounded text-[12px] font-semibold cursor-pointer transition-colors ${
                  flowFilter === key
                    ? 'bg-primary-container text-white'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase">
                <th className="py-3 px-4">Folio</th>
                <th className="py-3 px-4">Concepto</th>
                <th className="py-3 px-4">Terminal</th>
                <th className="py-3 px-4 text-right">Monto MXN</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-surface-container-low/60">
                  <td className="py-3 px-4 font-numeric-data font-bold text-primary">{m.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-on-surface">{m.concept}</div>
                    <div className="text-[12px] text-secondary">{m.reference}</div>
                  </td>
                  <td className="py-3 px-4 text-[13px] text-on-surface-variant">{m.terminal}</td>
                  <td
                    className={`py-3 px-4 text-right font-numeric-data font-bold ${
                      m.amount >= 0 ? 'text-[#0D6832]' : 'text-on-surface'
                    }`}
                  >
                    {formatMxn(m.amount, true)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        m.status === 'Aprobado'
                          ? 'bg-[#E6F4EA] text-[#0D6832]'
                          : m.status === 'Crítico'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {m.status !== 'Aprobado' ? (
                      <button
                        type="button"
                        onClick={() => approveMovement(m.id)}
                        className="px-2.5 py-1 rounded bg-primary-container text-white text-[11px] font-bold hover:bg-primary cursor-pointer"
                      >
                        Autorizar
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveModal({ type: 'movement-detail', movementId: m.id })
                        }
                        className="px-2.5 py-1 rounded bg-surface-container text-primary text-[11px] font-bold hover:bg-primary hover:text-white cursor-pointer"
                      >
                        Ver Póliza
                      </button>
                    )}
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
