import React, { useState, useRef, useEffect } from 'react';
import {
  Store,
  Search,
  Bell,
  Plus,
  ChevronDown,
  Menu,
  CheckCheck,
  ArrowRight,
  FilePlus2,
  Wrench,
  ShoppingCart,
  UserPlus,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { TerminalOption } from '../../types/erp';

export type QuickCreateKind = 'movement' | 'workorder' | 'purchaseorder' | 'employee';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
  onOpenCommandPalette: () => void;
  onOpenQuickCreate: (kind: QuickCreateKind) => void;
}

const TERMINALS: TerminalOption[] = [
  'Terminal Central C. Juárez',
  'Base Barra Norte',
  'Patio Zapote Gordo',
  'Todas las Terminales',
];

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenMobileMenu,
  onOpenCommandPalette,
  onOpenQuickCreate,
}) => {
  const {
    selectedTerminal,
    setSelectedTerminal,
    globalSearch,
    setGlobalSearch,
    operationalUnitsCount,
    totalUnitsCount,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    setActiveModule,
    showToast,
  } = useErp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const createRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.leida).length;
  const fleetPct = Math.round((operationalUnitsCount / totalUnitsCount) * 100);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (createRef.current && !createRef.current.contains(e.target as Node)) {
        setCreateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenCommandPalette();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpenCommandPalette]);

  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-[70px] bg-surface-container-lowest border-b border-outline-variant/40 z-30 px-4 lg:px-6 flex items-center justify-between gap-4 shadow-[0_1px_3px_0_rgba(10,17,26,0.05)]">
      {/* Left: Mobile Menu + Terminal Selector + Search */}
      <div className="flex items-center gap-3 flex-1 min-w-0 max-w-2xl">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú lateral"
          className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-low cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-1.5 bg-surface-container-low px-2.5 py-1.5 rounded border border-outline-variant/60 shrink-0">
          <Store className="w-4 h-4 text-primary shrink-0" />
          <select
            aria-label="Seleccionar terminal operativa"
            value={selectedTerminal}
            onChange={(e) => {
              const val = e.target.value as TerminalOption;
              setSelectedTerminal(val);
              showToast(`Contexto actualizado: ${val}`, 'info');
            }}
            className="bg-transparent text-xs font-semibold text-on-surface focus:outline-none cursor-pointer pr-1"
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

        <div className="relative flex-1 min-w-[160px]">
          <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onFocus={() => {
              if (!globalSearch) onOpenCommandPalette();
            }}
            placeholder="Buscar por folio, factura, SKU o unidad..."
            aria-label="Búsqueda global ERP"
            className="w-full bg-surface-container-low border border-outline-variant/60 rounded pl-9 pr-14 py-1.5 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:bg-surface-container-lowest transition-all"
          />
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden md:inline-flex items-center right-2 top-1/2 -translate-y-1/2 absolute bg-surface-container-highest text-on-surface-variant text-[10px] font-semibold px-1.5 py-0.5 rounded border border-outline-variant/40 hover:bg-surface-container cursor-pointer"
          >
            Ctrl+K
          </button>
        </div>
      </div>

      {/* Right: Fleet Indicator + Notifications + Quick Create + Profile */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={() => setActiveModule('mantenimiento-de-flota')}
          className="hidden xl:flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container px-2.5 py-1.5 rounded border border-outline-variant/40 text-xs transition-colors cursor-pointer whitespace-nowrap"
          title="Ir a Mantenimiento de Flota"
        >
          <span className="text-on-surface-variant font-medium">Flota operativa:</span>
          <span className="font-numeric font-bold text-on-surface">
            {operationalUnitsCount}/{totalUnitsCount}
          </span>
          <span className="text-secondary font-medium">({fleetPct}%)</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Abrir notificaciones"
            className="relative p-2 rounded-lg hover:bg-surface-container-high transition-colors text-on-surface-variant cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 h-4 w-4 bg-error text-on-error text-[10px] rounded-full flex items-center justify-center font-bold tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant/30 bg-surface-container-low/60">
                <span className="font-display text-sm font-bold text-on-surface">
                  Alertas Operativas ({unreadCount} nuevas)
                </span>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Marcar leídas
                </button>
              </div>
              <div className="divide-y divide-surface-container-low max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3.5 flex flex-col gap-1 transition-colors ${
                      n.leida ? 'bg-surface-container-lowest opacity-75' : 'bg-surface-container-low/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-on-surface">{n.titulo}</span>
                      <span className="text-[11px] text-secondary whitespace-nowrap">{n.tiempo}</span>
                    </div>
                    <p className="text-xs text-on-surface-variant">{n.detalle}</p>
                    <div className="flex items-center justify-end mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id);
                          setActiveModule(n.modulo);
                          setNotifOpen(false);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                      >
                        Atender ahora <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Primary Quick Create Dropdown */}
        <div className="relative" ref={createRef}>
          <button
            type="button"
            onClick={() => setCreateMenuOpen((prev) => !prev)}
            className="flex items-center gap-1.5 bg-primary-container text-white px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold hover:bg-primary transition-colors shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden md:inline">Nuevo Movimiento / Orden</span>
            <span className="md:hidden">Nuevo</span>
            <ChevronDown className="w-4 h-4" />
          </button>

          {createMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/40 py-1.5 z-50">
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onOpenQuickCreate('movement');
                }}
                className="w-full px-4 py-2.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-semibold">Movimiento Contable / Póliza</div>
                  <div className="text-[11px] text-secondary">Ingreso boletaje o gasto</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onOpenQuickCreate('workorder');
                }}
                className="w-full px-4 py-2.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-semibold">Orden de Taller</div>
                  <div className="text-[11px] text-secondary">Servicio preventivo o correctivo</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onOpenQuickCreate('purchaseorder');
                }}
                className="w-full px-4 py-2.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-semibold">Orden de Compra Refacciones</div>
                  <div className="text-[11px] text-secondary">Abastecimiento a proveedores</div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCreateMenuOpen(false);
                  onOpenQuickCreate('employee');
                }}
                className="w-full px-4 py-2.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container-low flex items-center gap-2.5 cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-primary" />
                <div>
                  <div className="font-semibold">Empleado / Incidencia Nómina</div>
                  <div className="text-[11px] text-secondary">Alta en prenómina quincenal</div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="hidden sm:flex items-center gap-2.5 pl-3 border-l border-outline-variant/40">
          {!avatarError ? (
            <img
              src="/src/assets/images/avatar_director_morales_1796307788651.jpg"
              alt="Ing. Roberto Morales"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-8 h-8 rounded-full object-cover border border-outline-variant/40 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed font-bold text-xs flex items-center justify-center shrink-0">
              RM
            </div>
          )}
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-on-surface leading-tight whitespace-nowrap">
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
