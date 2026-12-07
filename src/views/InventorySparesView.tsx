import React, { useMemo, useState } from 'react';
import { useErp } from '../context/ErpContext';
import type { InventoryItem, StockStatus } from '../types/erp';
import { downloadCsv, formatMxn } from '../utils/formatAndExport';

function getStockStatus(item: InventoryItem): StockStatus {
  if (item.stock <= Math.ceil(item.minStock * 0.35)) return 'Stock Crítico';
  if (item.stock < item.minStock) return 'Reorden';
  return 'Stock Normal';
}

const DAILY_EXITS = [
  { day: 'Lun', qty: 18, pct: 45 },
  { day: 'Mar', qty: 24, pct: 60 },
  { day: 'Mié', qty: 14, pct: 35 },
  { day: 'Jue', qty: 32, pct: 80 },
  { day: 'Vie', qty: 38, pct: 95 },
  { day: 'Sáb', qty: 20, pct: 50 },
  { day: 'Hoy', qty: 12, pct: 30, current: true },
];

export const InventorySparesView: React.FC = () => {
  const {
    inventory,
    purchaseOrders,
    confirmPurchaseOrder,
    setActiveModal,
    showToast,
    appendAuditLog,
  } = useErp();

  const [warehouse, setWarehouse] = useState('Taller Central Juárez (Principal)');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [stockFilter, setStockFilter] = useState('Todos los Estados');

  const criticalCount = useMemo(
    () => inventory.filter((i) => getStockStatus(i) !== 'Stock Normal').length,
    [inventory]
  );

  const totalValuation = useMemo(() => {
    const baseOtherSkus = 3425000;
    const trackedValue = inventory.reduce((sum, i) => sum + i.stock * i.unitCost, 0);
    return baseOtherSkus + trackedValue;
  }, [inventory]);

  const filteredItems = useMemo(() => {
    const q = search.toLowerCase().trim();
    return inventory.filter((item) => {
      const status = getStockStatus(item);
      const matchesQ =
        !q ||
        item.sku.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.compatibility.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'Todas' || item.category === categoryFilter;
      const matchesStatus =
        stockFilter === 'Todos los Estados' ||
        (stockFilter === 'Stock Normal' && status === 'Stock Normal') ||
        (stockFilter === 'En Punto de Reorden' && status === 'Reorden') ||
        (stockFilter === 'Stock Crítico (< Mínimo)' && status === 'Stock Crítico');
      return matchesQ && matchesCat && matchesStatus;
    });
  }, [inventory, search, categoryFilter, stockFilter]);

  const inTransitCount = purchaseOrders.filter((o) => !o.received).length;

  const handleExportKardex = () => {
    downloadCsv(
      'RutaFacil_Kardex_Refacciones.csv',
      ['SKU', 'Descripción', 'Categoría', 'Ubicación', 'Stock', 'Mínimo', 'Costo Unit. MXN', 'Proveedor', 'Estado'],
      filteredItems.map((i) => [
        i.sku,
        i.name,
        i.displayCategory,
        i.location,
        `${i.stock} ${i.unit}`,
        i.minStock,
        i.unitCost,
        i.supplier,
        getStockStatus(i),
      ])
    );
    showToast('Kardex maestro exportado a CSV.');
  };

  const handleDownloadAuditSheet = () => {
    downloadCsv(
      'Hoja_Conteo_Fisico_Frenos_Suspension.csv',
      ['SKU', 'Descripción', 'Ubicación Física', 'Stock Sistema', 'Conteo Físico'],
      inventory.map((i) => [i.sku, i.name, i.location, `${i.stock} ${i.unit}`, ''])
    );
    showToast('Hoja de conteo físico descargada.');
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Page Header Context */}
      <section className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm">
        <div className="flex flex-col gap-1">
          <nav
            aria-label="Navegación contextual"
            className="flex items-center gap-1 text-on-surface-variant text-[11px] font-bold"
          >
            <span className="text-secondary">ERP RutaFácil</span>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span className="text-secondary">Logística y Almacén</span>
            <span className="material-symbols-outlined text-[14px] text-outline">chevron_right</span>
            <span className="text-primary font-bold">Inventario y Refacciones</span>
          </nav>
          <h1 className="text-[26px] lg:text-[30px] font-bold text-on-surface tracking-tight">
            Control de Almacén Central, Refacciones y Abastecimiento
          </h1>
          <p className="text-[14px] text-on-surface-variant max-w-4xl">
            Gestión de existencias para flota de autobuses urbanos (Mercedes-Benz Boxer, Torino,
            International), control de máximos/mínimos y órdenes de compra automáticas en Tuxpan,
            Veracruz.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-surface-container-low px-3 py-2 rounded-lg">
            <span className="material-symbols-outlined text-primary text-[18px]">warehouse</span>
            <select
              aria-label="Seleccionar almacén operativo"
              value={warehouse}
              onChange={(e) => setWarehouse(e.target.value)}
              className="bg-transparent text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
            >
              <option>Taller Central Juárez (Principal)</option>
              <option>Almacén Base Barra Norte</option>
              <option>Bodega Patio Zapote Gordo</option>
              <option>Consolidado Todos los Almacenes</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'new-purchase-order' })}
            className="flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container text-on-surface text-[13px] font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">
              add_shopping_cart
            </span>
            <span>Generar Orden de Compra</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'new-inventory-entry' })}
            className="flex items-center gap-1.5 bg-primary-container hover:bg-primary text-on-primary text-[13px] font-semibold px-4 py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">inventory</span>
            <span>+ Registrar Entrada / Ajuste</span>
          </button>
        </div>
      </section>

      {/* KPI Fleet Inventory Row */}
      <section
        aria-label="Indicadores Clave de Inventario"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Valoración Total del Inventario
            </span>
            <span className="p-2 rounded bg-surface-container-low text-primary material-symbols-outlined text-[20px]">
              account_balance_wallet
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[26px] font-numeric-data text-on-surface tracking-tight font-bold">
              {formatMxn(totalValuation)}{' '}
              <span className="text-[13px] text-secondary font-normal">MXN</span>
            </span>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] text-on-surface-variant">1,420 SKU activos en stock</span>
              <span className="text-[11px] text-primary font-bold bg-surface-container px-2 py-0.5 rounded">
                Método PEPS
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Punto de Reorden / Críticos
            </span>
            <span className="p-2 rounded bg-error-container text-error material-symbols-outlined text-[20px]">
              warning_amber
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-2">
              <span className="text-[28px] font-numeric-data text-error tracking-tight font-bold">
                {criticalCount + 9}
              </span>
              <span className="text-[14px] text-error font-medium">
                Ítems con stock bajo mínimo
              </span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] text-on-surface-variant truncate">
                Filtros, balatas y bandas distribución
              </span>
              <span className="text-[11px] text-on-error-container bg-error-container px-2 py-0.5 rounded font-bold">
                Urgente
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Consumo Semanal Refacciones
            </span>
            <span className="p-2 rounded bg-surface-container-low text-tertiary-container material-symbols-outlined text-[20px]">
              trending_up
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[26px] font-numeric-data text-on-surface tracking-tight font-bold">
              $184,300.00 <span className="text-[13px] text-secondary font-normal">MXN</span>
            </span>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] text-on-surface-variant">
                Reparaciones preventivas/correctivas
              </span>
              <span className="text-[11px] text-on-primary-container bg-primary-container px-2 py-0.5 rounded font-bold">
                +4.2% sem.
              </span>
            </div>
          </div>
        </div>

        <div className="bg-surface-container-lowest p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase text-on-surface-variant">
              Rotación de Inventario
            </span>
            <span className="p-2 rounded bg-surface-container-low text-primary material-symbols-outlined text-[20px]">
              sync
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[28px] font-numeric-data text-on-surface tracking-tight font-bold">
                8.4
              </span>
              <span className="text-[14px] text-secondary font-medium">vueltas / año</span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-[12px] text-on-surface-variant">
                Tiempo reposición puerto Tuxpan
              </span>
              <span className="text-[11px] text-on-secondary-container bg-secondary-container px-2 py-0.5 rounded font-bold">
                3.2 días
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Middle Zone: Critical Supplies & Pending Purchase Orders */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Critical High-Frequency Inputs (8 cols) */}
        <div className="xl:col-span-8 flex flex-col gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-[20px] font-bold text-on-surface">
                Insumos Críticos de Alta Frecuencia
              </h2>
              <p className="text-[12px] text-on-surface-variant">
                Monitoreo continuo de tanques, lubricantes pesados y componentes de rodamiento
              </p>
            </div>
            <span className="text-[11px] bg-surface-container text-primary font-bold px-2.5 py-1 rounded self-start">
              Telemetría en Vivo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Diésel UBA */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">
                    local_gas_station
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[15px] font-bold text-on-surface">
                      Diésel Industrial Pemex UBA
                    </span>
                    <span className="text-[12px] text-secondary">Tanque Central C. Juárez</span>
                  </div>
                </div>
                <span className="text-[11px] text-on-primary bg-primary px-2 py-0.5 rounded font-bold">
                  81% Óptimo
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline font-numeric-data text-[14px]">
                  <span className="font-bold text-on-surface">24,500 Lts</span>
                  <span className="text-secondary text-[12px]">Capacidad: 30,000 Lts</span>
                </div>
                <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '81%' }} />
                </div>
              </div>
              <div className="flex justify-between items-center text-[12px] text-on-surface-variant">
                <span>Autonomía estimada: 14 días</span>
                <span className="font-bold text-primary">Suministrado por Pemex Tuxpan</span>
              </div>
            </div>

            {/* Aceite 15W-40 */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary text-[22px]">
                    oil_barrel
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[15px] font-bold text-on-surface">
                      Aceite Motor 15W-40 Multigrado
                    </span>
                    <span className="text-[12px] text-secondary">Tambores de 200 Litros</span>
                  </div>
                </div>
                <span className="text-[11px] text-on-tertiary-fixed bg-tertiary-fixed px-2 py-0.5 rounded font-bold">
                  Stock Precaución
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline font-numeric-data text-[14px]">
                  <span className="font-bold text-on-surface">
                    {inventory.find((i) => i.sku === 'SKU-OIL-15W40')?.stock ?? 4} Tambores
                  </span>
                  <span className="text-secondary text-[12px]">Mínimo sugerido: 3</span>
                </div>
                <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-tertiary rounded-full" style={{ width: '44%' }} />
                </div>
              </div>
              <div className="flex justify-between items-center text-[12px] text-on-surface-variant">
                <span>Para mantenimiento cada 15,000 km</span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveModal({ type: 'new-purchase-order', prefillSku: 'SKU-OIL-15W40' })
                  }
                  className="text-primary font-bold hover:underline cursor-pointer"
                >
                  Reordenar +4
                </button>
              </div>
            </div>

            {/* Neumáticos Michelin */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-on-surface text-[22px]">
                    tire_repair
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[15px] font-bold text-on-surface">
                      Neumáticos Michelin 295/80R22.5
                    </span>
                    <span className="text-[12px] text-secondary">Eje direccional / tracción</span>
                  </div>
                </div>
                <span className="text-[11px] text-on-surface bg-surface-container-highest px-2 py-0.5 rounded font-bold">
                  {inventory.find((i) => i.sku === 'SKU-TYR-295')?.stock ?? 18} en Bodega
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline font-numeric-data text-[14px]">
                  <span className="font-bold text-on-surface">
                    {inventory.find((i) => i.sku === 'SKU-TYR-295')?.stock ?? 18} Unidades
                  </span>
                  <span className="text-secondary text-[12px]">+6 en tránsito marítimo</span>
                </div>
                <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-container rounded-full"
                    style={{ width: '60%' }}
                  />
                </div>
              </div>
              <div className="flex justify-between items-center text-[12px] text-on-surface-variant">
                <span>Vida útil remanente: 78% flota</span>
                <span className="text-secondary font-numeric-data">OC #2025-089</span>
              </div>
            </div>

            {/* Kit Balatas Meritor */}
            <div className="bg-surface-container-low p-4 rounded-lg flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-error text-[22px]">
                    cloud_download
                  </span>
                  <div className="flex flex-col">
                    <span className="text-[15px] font-bold text-on-surface">
                      Kit Balatas Freno de Aire Meritor
                    </span>
                    <span className="text-[12px] text-secondary">
                      Mercedes Boxer 50 &amp; Torino
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-on-error bg-error px-2 py-0.5 rounded font-bold">
                  Nivel Crítico
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline font-numeric-data text-[14px]">
                  <span className="font-bold text-error">
                    {inventory.find((i) => i.sku === 'SKU-BRK-992')?.stock ?? 6} Juegos
                  </span>
                  <span className="text-error text-[12px] font-bold">Mínimo: 10 Juegos</span>
                </div>
                <div className="w-full h-2.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-error rounded-full" style={{ width: '25%' }} />
                </div>
              </div>
              <div className="flex justify-between items-center text-[12px]">
                <span className="text-error font-medium">Demanda para 3 unidades en taller</span>
                <button
                  type="button"
                  onClick={() =>
                    setActiveModal({ type: 'new-purchase-order', prefillSku: 'SKU-BRK-992' })
                  }
                  className="bg-error text-on-error px-2.5 py-1 rounded text-[11px] font-bold hover:bg-on-error-container cursor-pointer"
                >
                  Sugerir Compra
                </button>
              </div>
            </div>
          </div>

          {/* Sparkline Bar */}
          <div className="bg-surface-container-low p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-[13px] font-semibold text-on-surface">
                Régimen Diario de Salidas de Taller (Últimos 7 días)
              </span>
              <span className="text-[12px] text-on-surface-variant">
                Altas por reparaciones preventivas en bases Barra Norte y Juárez
              </span>
            </div>
            <div className="w-full md:w-64 h-12 flex items-end gap-1.5 px-2">
              {DAILY_EXITS.map((d) => (
                <div
                  key={d.day}
                  className={`flex-1 rounded-t transition-all flex flex-col justify-end items-center group relative ${
                    d.current
                      ? 'bg-primary-container'
                      : 'bg-surface-container-highest hover:bg-primary-container'
                  }`}
                  style={{ height: `${d.pct}%` }}
                >
                  <span className="opacity-0 group-hover:opacity-100 absolute -top-6 bg-inverse-surface text-inverse-on-surface text-[10px] px-1.5 py-0.5 rounded whitespace-nowrap transition-opacity pointer-events-none">
                    {d.day}: {d.qty}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Pending Purchase Orders (4 cols) */}
        <div className="xl:col-span-4 flex flex-col gap-4 bg-surface-container-lowest p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <h2 className="text-[20px] font-bold text-on-surface">
                Órdenes de Compra Pendientes
              </h2>
              <span className="text-[12px] text-on-surface-variant">
                Recepción y cotejo en almacén Tuxpan
              </span>
            </div>
            <span className="text-[11px] text-primary font-bold bg-surface-container px-2.5 py-1 rounded">
              {inTransitCount} En Tránsito
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {purchaseOrders.map((order) => (
              <div
                key={order.id}
                className={`bg-surface-container-low p-4 rounded-lg flex flex-col gap-2 transition-all ${
                  order.received ? 'opacity-70' : 'hover:bg-surface-container'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-numeric-data text-[13px] text-primary font-bold">
                    {order.id}
                  </span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded font-bold ${
                      order.received
                        ? 'bg-[#E6F4EA] text-[#0D6832]'
                        : order.etaLabel === 'Entrega Hoy'
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-highest text-secondary'
                    }`}
                  >
                    {order.received ? 'Recibido en Almacén' : order.etaLabel}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[15px] font-bold text-on-surface">{order.supplier}</span>
                  <span className="text-[12px] text-on-surface-variant">{order.description}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-outline-variant/30">
                  <span className="font-numeric-data text-[14px] font-bold text-on-surface">
                    {formatMxn(order.amount)} MXN
                  </span>
                  {order.received ? (
                    <span className="bg-surface-container text-on-surface-variant text-[11px] font-bold px-2.5 py-1 rounded flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">done</span>
                      Recibido
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => confirmPurchaseOrder(order.id)}
                      className="bg-primary-container text-white hover:bg-primary text-[11px] font-bold px-2.5 py-1 rounded flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">check_box</span>
                      <span>Confirmar Entrada</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-lg bg-surface-container flex items-center gap-3 text-on-surface">
            <span className="material-symbols-outlined text-primary text-[24px]">verified</span>
            <div className="flex flex-col text-left">
              <span className="text-[11px] text-primary font-bold uppercase">
                Cotejo Fiscal CFDI 4.0 Automático
              </span>
              <span className="text-[12px] text-on-surface-variant">
                Las recepciones actualizan de inmediato el costo medio ponderado.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Master Table & Kardex Registry */}
      <section className="bg-surface-container-lowest rounded-xl shadow-sm p-6 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col">
            <h2 className="text-[20px] font-bold text-on-surface">
              Catálogo Maestro de Refacciones y Kardex
            </h2>
            <span className="text-[12px] text-on-surface-variant">
              Inventario físico valorizado y disponibilidad para mantenimiento de flota ({warehouse})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-64 sm:w-72">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                search
              </span>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Búsqueda de refacción"
                placeholder="Filtrar por SKU, parte o bus..."
                className="w-full bg-surface-container-low border-0 rounded pl-9 pr-3 py-1.5 text-[12px] text-on-surface focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
              />
            </div>

            <div className="bg-surface-container-low px-2.5 py-1.5 rounded flex items-center gap-1">
              <span className="text-[11px] font-bold text-secondary">Categoría:</span>
              <select
                aria-label="Filtrar por categoría"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option>Todas</option>
                <option>Motor y Tren Motriz</option>
                <option>Frenos y Aire</option>
                <option>Suspensión y Dirección</option>
                <option>Sistema Eléctrico</option>
                <option>Neumáticos y Rines</option>
              </select>
            </div>

            <div className="bg-surface-container-low px-2.5 py-1.5 rounded flex items-center gap-1">
              <span className="text-[11px] font-bold text-secondary">Estado Stock:</span>
              <select
                aria-label="Filtrar por estado de stock"
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value)}
                className="bg-transparent text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option>Todos los Estados</option>
                <option>Stock Normal</option>
                <option>En Punto de Reorden</option>
                <option>Stock Crítico (&lt; Mínimo)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleExportKardex}
              className="p-2 rounded bg-surface-container-low hover:bg-surface-container text-on-surface-variant transition-colors cursor-pointer"
              title="Exportar Kardex a Excel / SAT"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto w-full">
          <table aria-label="Catálogo Maestro de Refacciones" className="w-full text-left border-collapse">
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
            <tbody className="divide-y divide-surface-container-low text-[14px] text-on-surface">
              {filteredItems.map((item) => {
                const status = getStockStatus(item);
                const pct = Math.min(100, Math.round((item.stock / (item.minStock * 1.5)) * 100));
                return (
                  <tr key={item.sku} className="hover:bg-surface-container-low/60 transition-colors">
                    <td className="py-3 px-4 font-numeric-data font-bold text-primary whitespace-nowrap">
                      {item.sku}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col">
                        <span className="text-[14px] font-bold text-on-surface">{item.name}</span>
                        <span className="text-[12px] text-secondary">{item.compatibility}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[11px] bg-surface-container px-2 py-0.5 rounded text-primary font-semibold">
                        {item.displayCategory}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-numeric-data text-[13px] text-secondary whitespace-nowrap">
                      {item.location}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1 w-32">
                        <div className="flex justify-between font-numeric-data text-[13px]">
                          <span
                            className={`font-bold ${
                              status === 'Stock Crítico'
                                ? 'text-error'
                                : status === 'Reorden'
                                  ? 'text-tertiary-container'
                                  : 'text-on-surface'
                            }`}
                          >
                            {item.stock} {item.unit}
                          </span>
                          <span className="text-secondary text-[12px]">Mín: {item.minStock}</span>
                        </div>
                        <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              status === 'Stock Crítico'
                                ? 'bg-error'
                                : status === 'Reorden'
                                  ? 'bg-tertiary-container'
                                  : 'bg-primary'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-numeric-data font-semibold whitespace-nowrap">
                      {formatMxn(item.unitCost)} MXN
                    </td>
                    <td className="py-3 px-4 text-[12px] text-on-surface-variant">
                      {item.supplier}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded font-bold inline-block ${
                          status === 'Stock Crítico'
                            ? 'bg-error text-on-error'
                            : status === 'Reorden'
                              ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                              : 'bg-surface-container text-primary'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => setActiveModal({ type: 'kardex-detail', sku: item.sku })}
                          className="p-1.5 rounded hover:bg-surface-container text-primary cursor-pointer"
                          title="Ver Historial Kardex"
                        >
                          <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveModal({ type: 'new-purchase-order', prefillSku: item.sku })
                          }
                          className={`p-1.5 rounded hover:bg-surface-container cursor-pointer ${
                            status === 'Stock Crítico' ? 'text-error' : 'text-primary'
                          }`}
                          title="Solicitar Compra / Requisición"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {status === 'Stock Crítico'
                              ? 'shopping_cart_checkout'
                              : 'add_shopping_cart'}
                          </span>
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

      {/* Physical Audit Bar */}
      <section className="bg-surface-container-low p-4 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-surface-container-lowest rounded-lg text-primary shadow-sm">
            <span className="material-symbols-outlined text-[24px]">qr_code_scanner</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[15px] font-bold text-on-surface">
              Auditoría Cíclica Semanal: Sector Frenos &amp; Suspensión
            </span>
            <span className="text-[12px] text-on-surface-variant">
              Próxima conciliación obligatoria de existencias físicas vs sistema: Viernes 16:00 hrs.
              Responsable: Almacenista C. Juárez.
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={handleDownloadAuditSheet}
            className="px-4 py-2 rounded-lg bg-surface-container-lowest hover:bg-surface-container text-on-surface text-[13px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Descargar Hoja de Conteo Físico
          </button>
          <button
            type="button"
            onClick={() => {
              appendAuditLog('Inventario', 'Inicio de sesión de escaneo RFID/Barcode');
              setActiveModal({ type: 'new-inventory-entry' });
            }}
            className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-primary-container text-[13px] font-semibold shadow-sm transition-colors cursor-pointer"
          >
            Iniciar Escaneo Barcode/RFID
          </button>
        </div>
      </section>
    </div>
  );
};
