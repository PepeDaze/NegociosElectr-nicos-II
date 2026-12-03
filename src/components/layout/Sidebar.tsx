import React, { useState } from 'react';
import {
  LayoutDashboard,
  Landmark,
  Package,
  BusFront,
  BadgeCheck,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useErp } from '../../context/ErpContext';
import { ModuleId } from '../../types/erp';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: ModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'resumen-ejecutivo', label: 'Resumen Ejecutivo', icon: LayoutDashboard },
  { id: 'finanzas-y-contabilidad', label: 'Finanzas y Contabilidad', icon: Landmark },
  { id: 'inventario-y-refacciones', label: 'Inventario y Refacciones', icon: Package },
  { id: 'mantenimiento-de-flota', label: 'Mantenimiento de Flota', icon: BusFront },
  { id: 'recursos-humanos-y-nomina', label: 'Recursos Humanos y Nómina', icon: BadgeCheck },
  { id: 'configuracion-y-auditoria', label: 'Configuración & Auditoría', icon: ShieldCheck },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeModule, setActiveModule } = useErp();
  const [logoError, setLogoError] = useState(false);

  const handleSelect = (id: ModuleId) => {
    setActiveModule(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside className="h-full w-64 bg-inverse-surface text-inverse-on-surface flex flex-col justify-between shadow-[0_4px_12px_-2px_rgba(10,17,26,0.15)]">
      <div className="flex flex-col">
        {/* Brand Header */}
        <div className="p-4 border-b border-white/10 bg-inverse-surface">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              {!logoError ? (
                <img
                  src="/src/assets/images/rutafacil_erp_logo_1796307788983.jpg"
                  alt="RutaFácil ERP Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-9 w-9 rounded-lg object-cover shrink-0 border border-white/10"
                />
              ) : (
                <div className="h-9 w-9 rounded-lg bg-primary-container flex items-center justify-center text-white font-display font-bold text-sm shrink-0">
                  RF
                </div>
              )}
              <div className="flex flex-col min-w-0">
                <span className="font-display text-base font-bold text-white tracking-tight truncate">
                  RutaFácil
                </span>
                <span className="text-[11px] font-bold text-primary-fixed uppercase tracking-wider truncate">
                  ERP Concesiones
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Cerrar menú lateral"
              className="lg:hidden p-1.5 rounded text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between rounded bg-white/5 px-2.5 py-1.5 text-xs">
            <span className="text-white/90 font-medium truncate">Concesión Tuxpan · #TXP-048</span>
            <span className="text-[11px] font-semibold text-primary-fixed bg-primary-container/40 px-1.5 py-0.5 rounded shrink-0">
              Activa
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Módulos principales" className="flex flex-col gap-1 p-2.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded text-left text-sm transition-colors cursor-pointer relative ${
                  isActive
                    ? 'bg-primary-container text-white font-semibold shadow-sm before:absolute before:left-0 before:top-1 before:bottom-1 before:w-1 before:rounded-r before:bg-primary-fixed'
                    : 'text-white/75 hover:bg-white/10 hover:text-white font-normal'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Clean Concession Footer */}
      <div className="p-4 border-t border-white/10 bg-inverse-surface flex flex-col gap-2.5">
        <div className="rounded bg-white/5 p-2.5 flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-white/60">Integración Fiscal</span>
            <span className="text-[11px] font-semibold text-emerald-300">CFDI 4.0 Vigente</span>
          </div>
          <div className="flex items-center justify-between text-xs text-white/80">
            <span>CSD Serie</span>
            <span className="font-numeric text-white/90">...842110</span>
          </div>
        </div>
        <div className="flex items-center justify-between px-1 text-xs">
          <span className="text-white/55">Período Fiscal</span>
          <span className="font-semibold text-primary-fixed">Q2 2025</span>
        </div>
        <div className="flex items-center justify-between px-1 text-xs">
          <span className="text-white/60">Soporte Concesión</span>
          <span className="font-numeric text-white/85">800-RUTA-TXP</span>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block fixed left-0 top-0 h-screen z-40">{sidebarContent}</div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-on-surface/50" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
