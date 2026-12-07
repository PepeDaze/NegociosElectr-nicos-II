import React, { useState } from 'react';
import { useErp } from '../context/ErpContext';
import type { ModuleRoute } from '../types/erp';

interface NavItem {
  path: ModuleRoute;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { path: 'resumen-ejecutivo', label: 'Resumen Ejecutivo', icon: 'dashboard' },
  { path: 'finanzas-y-contabilidad', label: 'Finanzas y Contabilidad', icon: 'account_balance' },
  { path: 'inventario-y-refacciones', label: 'Inventario y Refacciones', icon: 'inventory_2' },
  { path: 'mantenimiento-de-flota', label: 'Mantenimiento de Flota', icon: 'directions_bus' },
  { path: 'recursos-humanos-y-nomina', label: 'Recursos Humanos y Nómina', icon: 'badge' },
  { path: 'configuracion-y-auditoria', label: 'Configuración & Auditoría', icon: 'admin_panel_settings' },
];

interface ErpSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const ErpSidebar: React.FC<ErpSidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeRoute, setActiveRoute, workOrders, systemConfig } = useErp();
  const [logoError, setLogoError] = useState(false);

  const criticalDownCount = workOrders.filter((w) => w.status === 'Crítico').length;
  const activeNav = (path: ModuleRoute) => {
    setActiveRoute(path);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-inverse-surface text-inverse-on-surface flex flex-col justify-between z-50 shadow-[0_4px_12px_-2px_rgba(10,17,26,0.15)] transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        aria-label="Navegación principal del ERP"
      >
        <div className="flex flex-col overflow-y-auto">
          <div className="p-4 border-b border-on-surface-variant/20 bg-inverse-surface">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {!logoError ? (
                  <img
                    alt="RutaFácil Logo"
                    className="h-9 w-9 rounded-lg object-cover bg-inverse-surface shrink-0 border border-white/10"
                    src="/src/assets/images/rutafacil_logo_1796606090956.jpg"
                    referrerPolicy="no-referrer"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <div className="h-9 w-9 rounded-lg bg-primary-container flex items-center justify-center text-white shrink-0">
                    <span className="material-symbols-outlined text-[20px]">directions_bus</span>
                  </div>
                )}
                <div className="flex flex-col">
                  <span className="text-[16px] font-semibold text-white tracking-tight leading-tight">
                    RutaFácil
                  </span>
                  <span className="text-[11px] font-bold text-primary-fixed uppercase tracking-wider">
                    ERP Concesiones
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                className="lg:hidden p-1 rounded text-white/70 hover:text-white hover:bg-white/10"
                aria-label="Cerrar menú lateral"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between rounded bg-white/5 px-2.5 py-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="material-symbols-outlined text-[14px] text-emerald-400 shrink-0">
                  verified
                </span>
                <span className="text-[11px] font-semibold text-white/90 truncate">
                  Concesión Tuxpan
                </span>
              </div>
              <span className="text-[11px] font-bold text-primary-fixed bg-primary-container/40 px-1.5 py-0.5 rounded shrink-0">
                Activa
              </span>
            </div>
          </div>

          <nav className="flex flex-col gap-1 p-2" aria-label="Módulos del sistema">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => activeNav(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full text-left flex items-center gap-2.5 px-3.5 py-2.5 rounded transition-colors text-[14px] cursor-pointer ${
                    isActive
                      ? 'bg-primary-container text-white font-semibold shadow-sm relative before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-primary-fixed before:rounded-l'
                      : 'text-white/75 hover:bg-white/10 hover:text-white font-normal'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px] shrink-0">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                  {item.path === 'mantenimiento-de-flota' && criticalDownCount > 0 && (
                    <span className="ml-auto bg-error text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums">
                      {criticalDownCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-on-surface-variant/20 bg-inverse-surface flex flex-col gap-2">
          <div className="rounded bg-white/5 p-2.5 flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white/60">Integración SAT &amp; GPS</span>
              <span className="text-[11px] font-semibold text-emerald-400">En línea</span>
            </div>
            <div className="flex items-center justify-between text-white/80">
              <span className="text-[12px]">Registro Concesión</span>
              <span className="font-numeric-data text-[12px] text-white/95">
                {systemConfig.concessionId}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold text-white/50">Período Fiscal</span>
            <span className="text-[11px] font-bold text-primary-fixed">Q2 2025</span>
          </div>
          <div className="flex items-center justify-between px-1">
            <span className="text-[12px] text-white/60">Soporte Concesión</span>
            <span className="font-numeric-data text-[12px] text-white/85">800-RUTA-TXP</span>
          </div>
        </div>
      </aside>
    </>
  );
};
