import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Landmark,
  ReceiptText,
  FileCheck2,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Download,
  Plus,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { ROUTE_PERFORMANCE } from '../../data/erpInitialData';
import { downloadCsv, formatMXN } from '../../utils/formatters';
import { QuickCreateKind } from '../layout/TopHeader';
import { Modal } from '../ui/Modal';

interface FinanzasContabilidadViewProps {
  onOpenQuickCreate: (kind: QuickCreateKind) => void;
}

export const FinanzasContabilidadView: React.FC<FinanzasContabilidadViewProps> = ({
  onOpenQuickCreate,
}) => {
  const { movements, approveMovement, showToast } = useErp();
  const [typeFilter, setTypeFilter] = useState<'todos' | 'ingresos' | 'egresos'>('todos');
  const [reconcileOpen, setReconcileOpen] = useState(false);

  const summary = useMemo(() => {
    const ingresos = movements
      .filter((m) => m.monto > 0)
      .reduce((acc, m) => acc + m.monto, 3667050);
    const egresos = movements
      .filter((m) => m.monto < 0)
      .reduce((acc, m) => acc + Math.abs(m.monto), 1979390);
    const pendientes = movements.filter((m) => m.estado !== 'APROBADO').length;
    return { ingresos, egresos, pendientes };
  }, [movements]);

  const filteredMovements = useMemo(() => {
    return movements.filter((m) => {
      if (typeFilter === 'ingresos') return m.monto >= 0;
      if (typeFilter === 'egresos') return m.monto < 0;
      return true;
    });
  }, [movements, typeFilter]);

  const handleExportSat = () => {
    downloadCsv(
      'rutafacil_balanza_sat_mayo_2025.csv',
      ['Folio', 'Fecha', 'Módulo', 'Concepto', 'UUID SAT', 'Importe MXN', 'Estatus'],
      filteredMovements.map((m) => [
        m.folio,
        m.fechaHora,
        m.modulo,
        m.concepto,
        m.cfdiUuid ?? 'Pendiente de timbrado',
        m.monto,
        m.estado,
      ])
    );
    showToast('Balanza de comprobación CFDI 4.0 descargada en formato CSV.');
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <nav className="flex items-center gap-1.5 text-[11px] font-bold text-secondary uppercase tracking-wider">
            <span>ERP RutaFácil</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span>Operaciones y Finanzas</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-primary">Finanzas y Contabilidad</span>
          </nav>
          <h1 className="font-display text-2xl lg:text-[28px] font-bold text-on-surface tracking-tight">
            Tesorería, Contabilidad Electrónica y Facturación CFDI 4.0
          </h1>
          <p className="text-sm text-on-surface-variant">
            Control de pólizas de boletaje, cuentas por pagar a proveedores y conciliación fiscal SAT para Concesión Tuxpan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setReconcileOpen(true)}
            className="inline-flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg text-xs font-semibold border border-outline-variant/40 shadow-sm hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
          >
            <Landmark className="w-4 h-4 text-primary" />
            Conciliación Bancaria
          </button>
          <button
            type="button"
            onClick={handleExportSat}
            className="inline-flex items-center gap-1.5 bg-surface-container-lowest text-on-surface px-4 py-2 rounded-lg text-xs font-semibold border border-outline-variant/40 shadow-sm hover:bg-surface-container-low cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-primary" />
            Balanza SAT
          </button>
          <button
            type="button"
            onClick={() => onOpenQuickCreate('movement')}
            className="inline-flex items-center gap-1.5 bg-primary-container text-white px-4 py-2 rounded-lg text-xs font-semibold shadow-sm hover:bg-primary cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            Nueva Póliza Contable
          </button>
        </div>
      </section>

      {/* 4 Financial KPIs */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-2">
          <span className="text-[11px] font-bold text-secondary uppercase">Ingresos Boletaje &amp; Convenios</span>
          <div className="text-2xl font-numeric font-bold text-on-surface">
            {formatMXN(summary.ingresos)}{' '}
            <span className="text-xs font-sans text-secondary font-normal">MXN</span>
          </div>
          <span className="text-xs text-[#0D6832] font-semibold">4 rutas troncales + TuxpanBus</span>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-2">
          <span className="text-[11px] font-bold text-secondary uppercase">Egresos Operativos Acumulados</span>
          <div className="text-2xl font-numeric font-bold text-on-surface">
            {formatMXN(summary.egresos)}{' '}
            <span className="text-xs font-sans text-secondary font-normal">MXN</span>
          </div>
          <span className="text-xs text-on-surface-variant">Diésel, nómina y refacciones</span>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-2">
          <span className="text-[11px] font-bold text-secondary uppercase">Cuentas por Pagar Pendientes</span>
          <div className="text-2xl font-numeric font-bold text-on-surface">
            $179,580.00 <span className="text-xs font-sans text-secondary font-normal">MXN</span>
          </div>
          <span className="text-xs text-primary font-semibold">
            {summary.pendientes} pólizas por autorizar
          </span>
        </article>

        <article className="bg-surface-container-lowest rounded-xl p-5 shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-2">
          <span className="text-[11px] font-bold text-secondary uppercase">Timbrado CFDI 4.0 SAT</span>
          <div className="text-2xl font-numeric font-bold text-on-surface">99.4%</div>
          <span className="text-xs text-[#0D6832] font-semibold">CSD Serie ...842110 vigente</span>
        </article>
      </section>

      {/* Middle 2 Columns: Route Margins + Accounts Payable */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <article className="xl:col-span-7 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Rentabilidad por Ruta y Terminal
              </h2>
              <p className="text-xs text-on-surface-variant">
                Margen neto semanal por corredor autorizado en Tuxpan, Veracruz
              </p>
            </div>
            <span className="text-xs font-semibold text-primary bg-surface-container px-2.5 py-1 rounded">
              52 Unidades Totales
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {ROUTE_PERFORMANCE.map((r) => {
              const net = r.ingresosSemana - r.egresosSemana;
              const pct = Math.round((net / r.ingresosSemana) * 100);
              return (
                <div key={r.id} className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-on-surface">{r.ruta}</span>
                      <span className="ml-2 text-xs text-secondary">
                        · {r.unidades} unidades · {r.pasajerosSemana.toLocaleString('es-MX')} pasajeros
                      </span>
                    </div>
                    <span className="font-numeric text-xs font-bold text-[#0D6832]">
                      +{formatMXN(net)} ({pct}% margen)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="h-full bg-primary-container rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="xl:col-span-5 bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Autorizaciones y Cuentas por Pagar
              </h2>
              <p className="text-xs text-on-surface-variant">Facturas de proveedores listas para dispersión</p>
            </div>
            <ReceiptText className="w-5 h-5 text-primary" />
          </div>

          <div className="flex flex-col gap-3">
            <div className="bg-surface-container-low rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary font-numeric">Factura F-8921</span>
                <span className="px-2 py-0.5 rounded bg-[#DBEAFE] text-[#1E40AF] text-[11px] font-bold">
                  Por Autorizar
                </span>
              </div>
              <div className="text-sm font-bold text-on-surface">Llantera del Golfo S.A.</div>
              <div className="text-xs text-on-surface-variant">
                12 Neumáticos Michelin 295/80R22.5 · Vence 28 May 2025
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-outline-variant/30">
                <span className="font-numeric text-sm font-bold text-on-surface">$118,500.00 MXN</span>
                <button
                  type="button"
                  onClick={() =>
                    showToast('Pago autorizado para Factura F-8921 (Llantera del Golfo S.A.).')
                  }
                  className="inline-flex items-center gap-1 bg-primary-container text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-primary cursor-pointer"
                >
                  Autorizar Pago <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {movements
              .filter((m) => m.estado !== 'APROBADO')
              .map((m) => (
                <div key={m.id} className="bg-surface-container-low rounded-lg p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary font-numeric">{m.folio}</span>
                    <span className="px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold">
                      {m.estado}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-on-surface">{m.concepto}</div>
                  <div className="text-xs text-on-surface-variant">{m.referencia}</div>
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant/30">
                    <span className="font-numeric text-sm font-bold text-on-surface">
                      {formatMXN(m.monto, true)}
                    </span>
                    <button
                      type="button"
                      onClick={() => approveMovement(m.id)}
                      className="inline-flex items-center gap-1 bg-primary text-white px-3 py-1.5 rounded text-xs font-semibold hover:bg-primary-container cursor-pointer"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      Aprobar Póliza
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </article>
      </section>

      {/* Bottom Ledger Table */}
      <section className="bg-surface-container-lowest rounded-xl p-6 shadow-sm border border-outline-variant/30 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              Libro Diario y Pólizas Contables (CFDI 4.0)
            </h2>
            <p className="text-xs text-on-surface-variant">Registro cronológico de ingresos, egresos y pólizas de diario</p>
          </div>
          <div className="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-lg">
            {(['todos', 'ingresos', 'egresos'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setTypeFilter(tab)}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer capitalize ${
                  typeFilter === tab
                    ? 'bg-primary-container text-white shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-secondary text-[11px] font-bold uppercase tracking-wider">
                <th className="py-3 px-4">Folio</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4">Concepto</th>
                <th className="py-3 px-4">Terminal</th>
                <th className="py-3 px-4">UUID Fiscal</th>
                <th className="py-3 px-4 text-right">Importe</th>
                <th className="py-3 px-4 text-center">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container">
              {filteredMovements.map((m) => (
                <tr key={m.id} className="hover:bg-surface-container-low/60 transition-colors">
                  <td className="py-3 px-4 font-numeric text-xs font-bold text-primary whitespace-nowrap">
                    {m.folio}
                  </td>
                  <td className="py-3 px-4 font-numeric text-xs text-on-surface-variant whitespace-nowrap">
                    {m.fechaHora}
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-xs font-semibold text-on-surface">{m.concepto}</div>
                    <div className="text-xs text-secondary">{m.referencia}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-on-surface-variant">{m.terminal}</td>
                  <td className="py-3 px-4 font-numeric text-[11px] text-secondary">
                    {m.cfdiUuid ? m.cfdiUuid.slice(0, 18) + '…' : 'Sin timbrar'}
                  </td>
                  <td
                    className={`py-3 px-4 text-right font-numeric text-xs font-bold whitespace-nowrap ${
                      m.monto >= 0 ? 'text-[#0D6832]' : 'text-on-surface'
                    }`}
                  >
                    {formatMXN(m.monto, true)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {m.estado === 'APROBADO' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#E6F4EA] text-[#0D6832] text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Timbrado
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF3C7] text-[#92400E] text-[11px] font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        {m.estado}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={reconcileOpen}
        onClose={() => setReconcileOpen(false)}
        title="Conciliación Bancaria · Banorte & BBVA"
        subtitle="Corte de cuentas operativas Concesión Tuxpan #TXP-048"
      >
        <div className="flex flex-col gap-3 text-xs">
          <div className="p-3.5 rounded-lg bg-surface-container-low flex items-center justify-between">
            <div>
              <div className="font-bold text-on-surface">BBVA Cuenta Concentradora *4821</div>
              <div className="text-secondary">Recaudación boletaje y tarjeta TuxpanBus</div>
            </div>
            <div className="font-numeric font-bold text-[#0D6832] text-sm">$1,284,410.00</div>
          </div>
          <div className="p-3.5 rounded-lg bg-surface-container-low flex items-center justify-between">
            <div>
              <div className="font-bold text-on-surface">Banorte Operación Diésel &amp; Nómina *9014</div>
              <div className="text-secondary">Dispersión quincenal y pagos a Pemex</div>
            </div>
            <div className="font-numeric font-bold text-on-surface text-sm">$642,890.00</div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                setReconcileOpen(false);
                showToast('Conciliación bancaria verificada sin discrepancias.');
              }}
              className="px-4 py-2 rounded-lg bg-primary-container text-white text-xs font-semibold hover:bg-primary cursor-pointer"
            >
              Confirmar Conciliación
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
