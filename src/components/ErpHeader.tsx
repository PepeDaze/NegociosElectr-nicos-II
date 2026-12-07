import React, { useEffect, useRef, useState } from 'react';
import { useErp } from '../context/ErpContext';
import type { TerminalName } from '../types/erp';

const TERMINALS: TerminalName[] = [
  'Terminal Central C. Juárez',
  'Base Barra Norte',
  'Patio Zapote Gordo',
  'Todas las Terminales',
];

interface ErpHeaderProps {
  onOpenMobileMenu: () => void;
}

export const ErpHeader: React.FC<ErpHeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    selectedTerminal,
    setSelectedTerminal,
    globalSearchQuery,
    setGlobalSearchQuery,
    setActiveModal,
    workOrders,
    notifications,
    markNotificationRead,
    setActiveRoute,
  } = useErp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const inShopCount = workOrders.filter((w) => w.status !== 'Terminado').length;
  const operationalUnits = Math.max(40, 52 - inShopCount);
  const fleetPct = Math.round((operationalUnits / 52) * 100);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveModal({ type: 'command-search' });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [setActiveModal]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (actionRef.current && !actionRef.current.contains(e.target as Node)) {
        setActionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-[70px] bg-surface-container-lowest border-b border-outline-variant/40 z-30 px-4 lg:px-6 flex items-center justify-between gap-3 shadow-[0_1px_3px_0_rgba(10,17,26,0.05)]">
      {/* Left: Mobile toggle + Terminal Selector + Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-2xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg hover:bg-surface-container-low text-on-surface shrink-0"
          aria-label="Abrir menú de navegación"
        >
          <span className="material-symbols-outlined text-[22px]">menu</span>
        </button>

        <div className="hidden sm:flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1.5 rounded border border-outline-variant/60 shrink-0">
          <span className="material-symbols-outlined text-primary text-[18px]">store</span>
          <select
            aria-label="Seleccionar terminal operativa"
            value={selectedTerminal}
            onChange={(e) => setSelectedTerminal(e.target.value as TerminalName)}
            className="bg-transparent text-[13px] font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
          >
            {TERMINALS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <span className="bg-primary-container text-white text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap">
            Tuxpan, Ver.
          </span>
        </div>

        <div className="relative flex-1 min-w-[140px]">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[18px]">
            search
          </span>
          <input
            type="text"
            value={globalSearchQuery}
            onChange={(e) => setGlobalSearchQuery(e.target.value)}
            onFocus={() => {
              if (!globalSearchQuery) setActiveModal({ type: 'command-search' });
            }}
            placeholder="Buscar por folio, factura, no. de serie o unidad..."
            aria-label="Búsqueda global del ERP"
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded pl-9 pr-14 py-1.5 text-[12px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all"
          />
          <button
            type="button"
            onClick={() => setActiveModal({ type: 'command-search' })}
            className="hidden md:inline-block absolute right-2 top-1/2 -translate-y-1/2 bg-surface-container-highest text-on-surface-variant text-[10px] font-bold px-1.5 py-0.5 rounded border border-outline-variant/40 hover:bg-primary-fixed cursor-pointer"
          >
            Ctrl+K
          </button>
        </div>
      </div>

      {/* Right: Fleet Pill + Notifications + Primary CTA + User */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setActiveRoute('mantenimiento-de-flota')}
          className="hidden xl:flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container px-2.5 py-1.5 rounded border border-outline-variant/40 transition-colors cursor-pointer"
          title="Ver estado de flota en Mantenimiento"
        >
          <span className="material-symbols-outlined text-[16px] text-emerald-600">
            directions_bus
          </span>
          <span className="text-[11px] font-semibold text-on-surface-variant">
            Flota operativa:
          </span>
          <span className="font-numeric-data text-[13px] font-bold text-on-surface">
            {operationalUnits}/52
          </span>
          <span className="text-[11px] font-semibold text-secondary">({fleetPct}%)</span>
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            className="relative p-2 rounded-lg hover:bg-surface-container-high transition-colors text-on-surface-variant cursor-pointer"
            aria-label="Notificaciones operativas"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 bg-error text-on-error text-[10px] rounded-full flex items-center justify-center font-bold tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 p-3 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-outline-variant/30">
                <span className="text-[13px] font-bold text-on-surface">
                  Alertas del Sistema ({unreadCount} sin leer)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    notifications.forEach((n) => markNotificationRead(n.id));
                  }}
                  className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  Marcar leídas
                </button>
              </div>
              <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      setActiveRoute(n.targetRoute);
                      setNotifOpen(false);
                    }}
                    className={`text-left p-2.5 rounded-lg transition-colors cursor-pointer ${
                      n.read ? 'bg-surface-container-low/50 opacity-75' : 'bg-surface-container-low hover:bg-surface-container'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[11px] font-bold uppercase ${
                          n.severity === 'critical' ? 'text-error' : 'text-primary'
                        }`}
                      >
                        {n.severity === 'critical' ? 'Crítico' : 'Preventivo'}
                      </span>
                      {!n.read && (
                        <span className="text-[10px] font-semibold text-primary">Nuevo</span>
                      )}
                    </div>
                    <div className="text-[13px] font-semibold text-on-surface mt-0.5">
                      {n.title}
                    </div>
                    <div className="text-[12px] text-on-surface-variant mt-0.5">{n.detail}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Primary CTA Dropdown */}
        <div className="relative" ref={actionRef}>
          <button
            type="button"
            onClick={() => setActionMenuOpen((v) => !v)}
            className="flex items-center gap-1.5 bg-primary-container text-white px-3.5 py-2 rounded-lg text-[13px] font-semibold hover:bg-primary transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>+ Nuevo Movimiento / Orden</span>
            <span className="material-symbols-outlined text-[16px]">expand_more</span>
          </button>

          {actionMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 p-1.5 z-50">
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  setActiveModal({ type: 'new-movement' });
                }}
                className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-surface-container-low text-[13px] font-medium text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">payments</span>
                <span>Movimiento Contable / Póliza</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  setActiveModal({ type: 'new-work-order' });
                }}
                className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-surface-container-low text-[13px] font-medium text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">build</span>
                <span>Nueva Orden de Taller</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  setActiveModal({ type: 'new-inventory-entry' });
                }}
                className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-surface-container-low text-[13px] font-medium text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">inventory</span>
                <span>Entrada / Ajuste Almacén</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  setActiveModal({ type: 'new-purchase-order' });
                }}
                className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-surface-container-low text-[13px] font-medium text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">
                  add_shopping_cart
                </span>
                <span>Generar Orden de Compra</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActionMenuOpen(false);
                  setActiveModal({ type: 'new-employee' });
                }}
                className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-surface-container-low text-[13px] font-medium text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px] text-primary">person_add</span>
                <span>Registrar Empleado / Incidencia</span>
              </button>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="hidden md:flex items-center gap-2.5 pl-3 border-l border-outline-variant/40">
          {!avatarError ? (
            <img
              alt="Ing. Roberto Morales"
              className="w-8 h-8 rounded-full object-cover shrink-0 border border-outline-variant/40"
              src="/src/assets/images/avatar_director_morales_1796606091948.jpg"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center text-[12px] font-bold shrink-0">
              RM
            </div>
          )}
          <div className="flex flex-col text-left">
            <span className="text-[13px] font-semibold text-on-surface leading-tight whitespace-nowrap">
              Ing. Roberto Morales
            </span>
            <span className="text-[11px] text-secondary leading-tight whitespace-nowrap">
              Director de Operaciones &amp; Finanzas
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
