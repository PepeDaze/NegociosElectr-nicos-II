import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Warehouse,
  ShoppingCart,
  PackagePlus,
  Wallet,
  AlertTriangle,
  TrendingUp,
  RefreshCw,
  Fuel,
  Droplets,
  Disc,
  Truck,
  CheckSquare,
  Search,
  Download,
  ReceiptText,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { downloadCsv, formatMXN } from '../../utils/formatters';
import { Modal } from '../ui/Modal';
import { SparePartItem } from '../../types/erp';
import { QuickCreateKind } from '../layout/TopHeader';

interface InventarioRefaccionesViewProps {
  onOpenQuickCreate: (kind: QuickCreateKind) => void;
}

const DAILY_OUTBOUND = [
  { label: 'Lun', count: 18, pct: 45 },
  { label: 'Mar', count: 24, pct: 60 },
  { label: 'Mié', count: 14, pct: 35 },
  { label: 'Jue', count: 32, pct: 80 },
  { label: 'Vie', count: 38, pct: 95 },
  { label: 'Sáb', count: 20, pct: 50 },
  { label: 'Hoy', count: 12, pct: 30, active: true },
];

export const InventarioRefaccionesView: React.FC<InventarioRefaccionesViewProps> = ({
  onOpenQuickCreate,
}) => {
  const {
    spareParts,
    purchaseOrders,
    confirmPurchaseOrderReceipt,
    createPurchaseOrder,
    adjustSparePartStock,
    showToast,
  } = useErp();

  const [warehouse, setWarehouse] = useState('Taller Central Juárez (Principal)');
  const [searchSku, setSearchSku] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [stockFilter, setStockFilter] = useState('Todos');
  const [selectedPart, setSelectedPart] = useState<SparePartItem | null>(null);
  const [adjustDelta, setAdjustDelta] = useState('5');
  const [adjustReason, setAdjustReason] = useState('Entrada por ajuste físico');
  const [rfidModalOpen, setRfidModalOpen] = useState(false);

  const criticalItemsCount = useMemo(
    () => spareParts.filter((sp) => sp.estado !== 'Stock Normal').length + 9,
    [spareParts]
  );

  const totalInventoryValuation = useMemo(() => {
    const sampleVal = spareParts.reduce((acc, sp) => acc + sp.stockActual * sp.costoUnitario, 0);
    return 3510000 + sampleVal;
  }, [spareParts]);

  const filteredParts = useMemo(() => {
    const q = searchSku.trim().toLowerCase();
    return spareParts.filter((sp) => {
      const matchesQ =
        !q || `${sp.sku} ${sp.nombre} ${sp.compatibilidad} ${sp.proveedor}`.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'Todas' || sp.categoria === categoryFilter;
      const matchesStatus =
        stockFilter === 'Todos' ||
        (stockFilter === 'Normal' && sp.estado === 'Stock Normal') ||
        (stockFilter === 'Reorden' && sp.estado === 'Reorden') ||
        (stockFilter === 'Crítico' && sp.estado === 'Stock Crítico');
      return matchesQ && matchesCat && matchesStatus;
    });
  }, [spareParts, searchSku, categoryFilter, stockFilter]);

  const activeOrdersCount = purchaseOrders.filter((p) => p.estado !== 'Recibido').length;

  const handleExportKardex = () => {
    downloadCsv(
      'rutafacil_kardex_refacciones.csv',
      ['SKU', 'Descripción', 'Categoría', 'Ubicación', 'Stock Actual', 'Mínimo', 'Costo Unitario', 'Proveedor', 'Estado'],
      filteredParts.map((p) => [
        p.sku,
        p.nombre,
        p.categoria,
        p.ubicacion,
        p.stockActual,
        p.stockMinimo,
        p.costoUnitario,
        p.proveedor,
        p.estado,
      ])
    );
    showToast('Catálogo Kardex exportado correctamente.');
  };

  const handleDownloadCountSheet = () => {
    downloadCsv(
      'hoja_conteo_fisico_tuxpan.csv',
      ['SKU', 'Descripción', 'Ubicación', 'Stock Sistema', 'Conteo Físico', 'Diferencia'],
      spareParts.map((p) => [p.sku, p.nombre, p.ubicacion, p.stockActual, '', ''])
    );
    showToast('Hoja de conteo físico descargada.');
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Header Card */}
      <section className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30">
        <div className="flex flex-col gap-1">
          <nav className="flex items-center gap-1.5 text-on-surface-variant text-xs font-semibold">
            <span className="text-secondary">ERP RutaFácil</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-secondary">Logística y Almacén</span>
            <ChevronRight className="w-3.5 h-3.5 text-outline" />
            <span className="text-primary font-bold">Inventario y Refacciones</span>
          </nav>
          <h1 className="font-display text-2xl lg:text-[28px] font-bold text-on-surface tracking-tight text-balance">
            Control de Almacén Central, Refacciones y Abastecimiento
          </h1>
          <p className="text-sm text-on-surface-variant max-w-4xl">
            Gestión de existencias para flota de autobuses urbanos (Mercedes-Benz Boxer, Torino, International), control de máximos/mínimos y órdenes de compra automáticas en Tuxpan, Veracruz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-lg border border-outline-variant/40">
            <Warehouse className="w-4 h-4 text-primary shrink-0" />
            <select
              aria-label="Seleccionar almacén operativo"
              value={warehouse}
              onChange={(e) => {
                setWarehouse(e.target.value);
                showToast(`Almacén activo: ${e.target.value}`, 'info');
              }}
              className="bg-transparent text-xs font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
            >
              <option>Taller Central Juárez (Principal)</option>
              <option>Almacén Base Barra Norte</option>
              <option>Bodega Patio Zapote Gordo</option>
              <option>Consolidado Todos los Almacenes</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => onOpenQuickCreate('purchaseorder')}
            className="inline-flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold px-4 py-2.5 rounded-lg border border-outline-variant/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-4 h-4 text-primary" />
            <span>Generar Orden de Compra</span>
          </button>

          <button
            type="button"
            onClick={() => setSelectedPart(spareParts[0])}
            className="inline-flex items-center gap-1.5 bg-primary-container hover:bg-primary text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer whitespace-nowrap"
          >
            <PackagePlus className="w-4 h-4" />
            <span>+ Registrar Entrada / Ajuste</span>
          </button>
        </div>
      </section>

      {/* KPI Row */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Valoración Total del Inventario
            </span>
            <span className="p-2 rounded bg-surface-container-low text-primary">
              <Wallet className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-2xl font-numeric font-bold text-on-surface">
              {formatMXN(totalInventoryValuation)}{' '}
              <span className="text-xs font-sans text-secondary font-semibold">MXN</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-on-surface-variant">1,420 SKU activos en stock</span>
              <span className="text-[11px] text-primary font-bold bg-surface-container px-2 py-0.5 rounded">
                Método PEPS
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Punto de Reorden / Críticos
            </span>
            <span className="p-2 rounded bg-error-container text-error">
              <AlertTriangle className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-numeric font-bold text-error">{criticalItemsCount}</span>
              <span className="text-xs text-error font-semibold">Ítems con stock bajo mínimo</span>
            </div>
            <div className="flex items-center justify-between pt-2 gap-2">
              <span className="text-xs text-on-surface-variant truncate">
                Filtros, balatas y bandas distribución
              </span>
              <span className="text-[11px] text-on-error-container bg-error-container px-2 py-0.5 rounded font-bold shrink-0">
                Urgente
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Consumo Semanal Refacciones
            </span>
            <span className="p-2 rounded bg-surface-container-low text-tertiary-container">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="text-2xl font-numeric font-bold text-on-surface">
              $184,300.00 <span className="text-xs font-sans text-secondary font-semibold">MXN</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-on-surface-variant">Reparaciones preventivas/correctivas</span>
              <span className="text-[11px] text-on-primary-container bg-primary-container px-2 py-0.5 rounded font-bold shrink-0">
                +4.2% sem.
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-5 rounded-xl shadow-sm border border-outline-variant/30 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Rotación de Inventario
            </span>
            <span className="p-2 rounded bg-surface-container-low text-primary">
              <RefreshCw className="w-4 h-4" />
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-numeric font-bold text-on-surface">8.4</span>
              <span className="text-xs text-secondary font-medium">vueltas / año</span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-on-surface-variant">Tiempo reposición Tuxpan</span>
              <span className="text-[11px] text-on-secondary-container bg-secondary-container px-2 py-0.5 rounded font-bold shrink-0">
                3.2 días
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Middle Section: Critical Supplies (8 cols) & Pending POs (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 flex flex-col gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">
                Insumos Críticos de Alta Frecuencia
              </h2>
              <p className="text-xs text-on-surface-variant">
                Monitoreo continuo de tanques, lubricantes pesados y componentes de rodamiento · {warehouse}
              </p>
            </div>
            <span className="text-[11px] bg-surface-container text-primary font-bold px-2.5 py-1 rounded self-start">
              Control de Tanques
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Supply 1: Diesel */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Fuel className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-on-surface">Diésel Industrial Pemex UBA</div>
                    <div className="text-xs text-secondary">Tanque Central C. Juárez</div>
                  </div>
                </div>
                <span className="text-[11px] text-white bg-primary px-2 py-0.5 rounded font-bold shrink-0">
                  81% Óptimo
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline text-xs font-numeric">
                  <span className="font-bold text-on-surface">24,500 Lts</span>
                  <span className="text-secondary">Capacidad: 30,000 Lts</span>
                </div>
                <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '81%' }} />
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-on-surface-variant">
                <span>Autonomía estimada: 14 días</span>
                <span className="font-bold text-primary">Pemex Tuxpan</span>
              </div>
            </div>

            {/* Supply 2: Oil */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-tertiary shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-on-surface">Aceite Motor 15W-40 Multigrado</div>
                    <div className="text-xs text-secondary">Tambores de 200 Litros</div>
                  </div>
                </div>
                <span className="text-[11px] text-on-tertiary-fixed bg-tertiary-fixed px-2 py-0.5 rounded font-bold shrink-0">
                  Stock Precaución
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline text-xs font-numeric">
                  <span className="font-bold text-on-surface">4 Tambores (800 L)</span>
                  <span className="text-secondary">Mínimo sugerido: 3</span>
                </div>
                <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-tertiary rounded-full" style={{ width: '44%' }} />
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-on-surface-variant">
                <span>Mantenimiento cada 15,000 km</span>
                <button
                  type="button"
                  onClick={() =>
                    createPurchaseOrder({
                      proveedor: 'Distribuidora Gulf Veracruz',
                      descripcion: '4 Tambores Lubricante Mobil Delvac 15W-40 (200L)',
                      monto: 64800,
                      skuRelacionado: 'SKU-OIL-15W40',
                      cantidad: 4,
                    })
                  }
                  className="text-primary font-bold hover:underline cursor-pointer"
                >
                  Reordenar +4
                </button>
              </div>
            </div>

            {/* Supply 3: Tires */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Disc className="w-5 h-5 text-on-surface shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-on-surface">Neumáticos Michelin 295/80R22.5</div>
                    <div className="text-xs text-secondary">Eje direccional / tracción</div>
                  </div>
                </div>
                <span className="text-[11px] text-on-surface bg-surface-container-highest px-2 py-0.5 rounded font-bold shrink-0">
                  {spareParts.find((s) => s.sku === 'SKU-TYR-295')?.stockActual ?? 18} en Bodega
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline text-xs font-numeric">
                  <span className="font-bold text-on-surface">
                    {spareParts.find((s) => s.sku === 'SKU-TYR-295')?.stockActual ?? 18} Unidades
                  </span>
                  <span className="text-secondary">+6 en tránsito</span>
                </div>
                <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary-container rounded-full" style={{ width: '68%' }} />
                </div>
              </div>
              <div className="flex justify-between items-center text-xs text-on-surface-variant">
                <span>Vida útil remanente: 78% flota</span>
                <span className="text-secondary font-numeric">OC #2025-0142</span>
              </div>
            </div>

            {/* Supply 4: Brakes */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-error shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-on-surface">Kit Balatas Freno de Aire Meritor</div>
                    <div className="text-xs text-secondary">Mercedes Boxer 50 &amp; Torino</div>
                  </div>
                </div>
                <span className="text-[11px] text-on-error bg-error px-2 py-0.5 rounded font-bold shrink-0">
                  Nivel Crítico
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline text-xs font-numeric">
                  <span className="font-bold text-error">
                    {spareParts.find((s) => s.sku === 'SKU-BRK-992')?.stockActual ?? 6} Juegos
                  </span>
                  <span className="text-error font-bold">Mínimo: 10 Juegos</span>
                </div>
                <div className="w-full h-2 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-error rounded-full" style={{ width: '25%' }} />
                </div>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-error font-medium">Demanda para 3 unidades en taller</span>
                <button
                  type="button"
                  onClick={() =>
                    createPurchaseOrder({
                      proveedor: 'Refacciones Diesel Tuxpan',
                      descripcion: '8 Juegos Balatas Freno de Aire Meritor Q-Plus',
                      monto: 19600,
                      skuRelacionado: 'SKU-BRK-992',
                      cantidad: 8,
                    })
                  }
                  className="bg-error text-on-error px-2.5 py-1 rounded text-[11px] font-bold hover:bg-on-error-container cursor-pointer shrink-0"
                >
                  Sugerir Compra
                </button>
              </div>
            </div>
          </div>

          {/* 7-day Sparkline */}
          <div className="bg-surface-container-low p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-on-surface">
                Régimen Diario de Salidas de Taller (Últimos 7 días)
              </div>
              <div className="text-xs text-on-surface-variant">
                Altas por reparaciones preventivas en bases Barra Norte y Juárez
              </div>
            </div>
            <div className="w-full md:w-64 h-14 flex items-end gap-1.5 px-2">
              {DAILY_OUTBOUND.map((bar) => (
                <div
                  key={bar.label}
                  className="flex-1 h-full flex flex-col justify-end items-center group relative"
                >
                  <span className="opacity-0 group-hover:opacity-100 absolute -top-5 bg-inverse-surface text-inverse-on-surface text-[10px] px-1.5 py-0.5 rounded transition-opacity whitespace-nowrap font-numeric">
                    {bar.label}: {bar.count}
                  </span>
                  <div
                    className={`w-full rounded-t transition-colors ${
                      bar.active
                        ? 'bg-primary-container'
                        : 'bg-surface-container-highest group-hover:bg-primary-container'
                    }`}
                    style={{ height: `${bar.pct}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Pending Purchase Orders (4 cols) */}
        <div className="xl:col-span-4 flex flex-col gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm border border-outline-variant/30">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-on-surface">Órdenes de Compra Pendientes</h2>
              <p className="text-xs text-on-surface-variant">Recepción y cotejo en almacén Tuxpan</p>
            </div>
            <span className="text-xs text-primary font-bold bg-surface-container px-2.5 py-1 rounded tabular-nums shrink-0">
              {activeOrdersCount} En Tránsito
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {purchaseOrders.slice(0, 4).map((po) => {
              const received = po.estado === 'Recibido';
              return (
                <div
                  key={po.id}
                  className={`bg-surface-container-low p-4 rounded-lg flex flex-col gap-2 transition-opacity ${
                    received ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary font-numeric">{po.folio}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        received
                          ? 'bg-[#E6F4EA] text-[#0D6832]'
                          : po.urgente
                          ? 'bg-primary text-white'
                          : 'bg-surface-container-highest text-secondary'
                      }`}
                    >
                      {received ? 'Recibido' : po.fechaLabel}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-on-surface">{po.proveedor}</div>
                    <div className="text-xs text-on-surface-variant">{po.descripcion}</div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-outline-variant/30">
                    <span className="font-numeric text-xs font-bold text-on-surface">
                      {formatMXN(po.monto)} MXN
                    </span>
                    <div className="flex items-center gap-1.5">
                      {!received ? (
                        <button
                          type="button"
                          onClick={() => confirmPurchaseOrderReceipt(po.id)}
                          className="bg-primary-container text-white hover:bg-primary text-[11px] font-semibold px-2.5 py-1 rounded flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          Confirmar Entrada
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#0D6832] flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5" /> En Almacén
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-lg bg-surface-container flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
            <div className="text-xs">
              <div className="font-bold text-primary uppercase text-[11px]">
                Cotejo Fiscal CFDI 4.0 Automático
              </div>
              <div className="text-on-surface-variant">
                Las recepciones actualizan de inmediato el costo medio ponderado.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Master Kardex Table */}
      <section className="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/30 p-6 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-on-surface">
              Catálogo Maestro de Refacciones y Kardex
            </h2>
            <p className="text-xs text-on-surface-variant">
              Inventario físico valorizado y disponibilidad para mantenimiento de flota
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-64">
              <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchSku}
                onChange={(e) => setSearchSku(e.target.value)}
                aria-label="Búsqueda de refacción"
                placeholder="Filtrar por SKU, parte o bus..."
                className="w-full bg-surface-container-low rounded-lg pl-9 pr-3 py-1.5 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="bg-surface-container-low px-2.5 py-1.5 rounded-lg flex items-center gap-1 text-xs">
              <span className="font-semibold text-secondary">Categoría:</span>
              <select
                aria-label="Filtrar por categoría"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option value="Todas">Todas</option>
                <option value="Motor y Tren Motriz">Motor y Tren Motriz</option>
                <option value="Frenos y Aire">Frenos y Aire</option>
                <option value="Suspensión y Dirección">Suspensión y Dirección</option>
                <option value="Sistema Eléctrico">Sistema Eléctrico</option>
                <option value="Neumáticos y Rines">Neumáticos y Rines</option>
              </select>
            </div>

            <div className="bg-surface-container-low px-2.5 py-1.5 rounded-lg flex items-center gap-1 text-xs">
              <span className="font-semibold text-secondary">Estado:</span>
              <select
                aria-label="Filtrar por estado de stock"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="bg-transparent font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option value="Todos">Todos</option>
                <option value="Normal">Stock Normal</option>
                <option value="Reorden">En Punto de Reorden</option>
                <option value="Crítico">Stock Crítico</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportKardex}
              title="Exportar Kardex a Excel / CSV"
              className="p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[11px] font-bold uppercase">
                <th className="py-3 px-4">Código SKU</th>
                <th className="py-3 px-4">Descripción de la Parte &amp; Compatibilidad</th>
                <th className="py-3 px-4">Categoría</th>
                <th className="py-3 px-4">Ubicación</th>
                <th className="py-3 px-4">Stock Actual vs Mínimo</th>
                <th className="py-3 px-4 text-right">Costo Unit. Prom.</th>
                <th className="py-3 px-4">Proveedor Habitual</th>
                <th className="py-3 px-4 text-center">Estado</th>
                <th className="py-3 px-4 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low text-xs text-on-surface">
              {filteredParts.map((sp) => {
                const ratio = Math.min(100, Math.round((sp.stockActual / Math.max(1, sp.stockMinimo * 1.5)) * 100));
                return (
                  <tr key={sp.id} className="hover:bg-surface-container-low/60 transition-colors">
                    <td className="py-3 px-4 font-numeric font-bold text-primary whitespace-nowrap">
                      {sp.sku}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-on-surface">{sp.nombre}</div>
                      <div className="text-secondary">{sp.compatibilidad}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="bg-surface-container px-2 py-0.5 rounded text-primary font-semibold text-[11px]">
                        {sp.categoria}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-numeric text-secondary whitespace-nowrap">
                      {sp.ubicacion}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1 w-32">
                        <div className="flex justify-between font-numeric">
                          <span
                            className={`font-bold ${
                              sp.estado === 'Stock Crítico'
                                ? 'text-error'
                                : sp.estado === 'Reorden'
                                ? 'text-tertiary-container'
                                : 'text-on-surface'
                            }`}
                          >
                            {sp.stockActual} {sp.unidadMedida}
                          </span>
                          <span className="text-secondary">Mín: {sp.stockMinimo}</span>
                        </div>
                        <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              sp.estado === 'Stock Crítico'
                                ? 'bg-error'
                                : sp.estado === 'Reorden'
                                ? 'bg-tertiary-container'
                                : 'bg-primary'
                            }`}
                            style={{ width: `${ratio}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-numeric font-semibold whitespace-nowrap">
                      {formatMXN(sp.costoUnitario)} MXN
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant">{sp.proveedor}</td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[11px] inline-block ${
                          sp.estado === 'Stock Crítico'
                            ? 'bg-error text-on-error'
                            : sp.estado === 'Reorden'
                            ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                            : 'bg-surface-container text-primary'
                        }`}
                      >
                        {sp.estado}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedPart(sp)}
                          title="Ver Kardex y Ajustar Stock"
                          className="p-1.5 rounded hover:bg-surface-container text-primary cursor-pointer"
                        >
                          <ReceiptText className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            createPurchaseOrder({
                              proveedor: sp.proveedor,
                              descripcion: `${sp.stockMinimo} ${sp.unidadMedida} ${sp.nombre}`,
                              monto: sp.stockMinimo * sp.costoUnitario,
                              skuRelacionado: sp.sku,
                              cantidad: sp.stockMinimo,
                            })
                          }
                          title="Crear Requisición de Compra"
                          className="p-1.5 rounded hover:bg-surface-container text-primary cursor-pointer"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Audit Bar */}
      <section className="bg-surface-container-low p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 border border-outline-variant/30">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-surface-container-lowest rounded-lg text-primary shadow-sm">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-bold text-on-surface">
              Auditoría Cíclica Semanal: Sector Frenos &amp; Suspensión
            </div>
            <div className="text-xs text-on-surface-variant">
              Próxima conciliación obligatoria de existencias físicas vs sistema: Viernes 16:00 hrs. Responsable: Almacenista C. Juárez.
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCountSheet}
            className="px-4 py-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface text-xs font-semibold shadow-sm cursor-pointer"
          >
            Descargar Hoja de Conteo Físico
          </button>
          <button
            type="button"
            onClick={() => setRfidModalOpen(true)}
            className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-container text-xs font-semibold shadow-sm cursor-pointer"
          >
            Iniciar Escaneo Barcode/RFID
          </button>
        </div>
      </section>

      {/* Kardex & Stock Adjustment Modal */}
      <Modal
        open={Boolean(selectedPart)}
        onClose={() => setSelectedPart(null)}
        title={`Kardex y Ajuste · ${selectedPart?.sku ?? ''}`}
        subtitle={selectedPart?.nombre}
      >
        {selectedPart && (
          <form
            className="flex flex-col gap-4 text-xs"
            onSubmit={(e) => {
              e.preventDefault();
              adjustSparePartStock(selectedPart.sku, Number(adjustDelta) || 0, adjustReason);
              setSelectedPart(null);
            }}
          >
            <div className="bg-surface-container-low p-3.5 rounded-lg grid grid-cols-2 gap-3">
              <div>
                <span className="text-secondary block">Existencia Actual</span>
                <strong className="font-numeric text-sm text-on-surface">
                  {selectedPart.stockActual} {selectedPart.unidadMedida}
                </strong>
              </div>
              <div>
                <span className="text-secondary block">Ubicación en Rack</span>
                <strong className="font-numeric text-sm text-on-surface">{selectedPart.ubicacion}</strong>
              </div>
              <div className="col-span-2">
                <span className="text-secondary block">Último Movimiento Registrado</span>
                <strong className="text-on-surface">{selectedPart.ultimoMovimiento}</strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-secondary mb-1">Ajuste (+/- cantidad)</label>
                <input
                  type="number"
                  value={adjustDelta}
                  onChange={(e) => setAdjustDelta(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm font-numeric"
                />
              </div>
              <div>
                <label className="block font-semibold text-secondary mb-1">Motivo</label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/60 rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary-container text-white font-semibold hover:bg-primary cursor-pointer"
              >
                Aplicar Ajuste al Kardex
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* RFID Modal */}
      <Modal
        open={rfidModalOpen}
        onClose={() => setRfidModalOpen(false)}
        title="Escaneo Cíclico Barcode / RFID"
        subtitle="Sector Frenos & Suspensión · Almacén Central C. Juárez"
      >
        <div className="flex flex-col gap-3 text-xs">
          <p className="text-on-surface-variant">
            Conecta el lector portátil UHF o escanea etiquetas de anaquel para validar conteos físicos en tiempo real.
          </p>
          <div className="bg-surface-container-low p-4 rounded-lg flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="font-semibold">SKU-BRK-992 (P-01 / E-02)</span>
              <span className="font-numeric font-bold text-[#0D6832]">Conciliado (6/6)</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">SKU-SUS-AIR (P-02 / E-07)</span>
              <span className="font-numeric font-bold text-[#0D6832]">Conciliado (9/9)</span>
            </div>
          </div>
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => {
                setRfidModalOpen(false);
                showToast('Sesión de conteo RFID finalizada y guardada.');
              }}
              className="px-4 py-2 rounded-lg bg-primary-container text-white font-semibold cursor-pointer"
            >
              Finalizar Conteo
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
