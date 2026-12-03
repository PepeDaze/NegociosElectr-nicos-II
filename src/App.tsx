import React, { useState } from 'react';
import { ErpProvider, useErp } from './context/ErpContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader, QuickCreateKind } from './components/layout/TopHeader';
import { ToastBanner } from './components/ui/ToastBanner';
import { CommandPaletteModal, QuickCreateModal } from './components/modals/QuickCreateModals';
import { ResumenEjecutivoView } from './components/views/ResumenEjecutivoView';
import { FinanzasContabilidadView } from './components/views/FinanzasContabilidadView';
import { InventarioRefaccionesView } from './components/views/InventarioRefaccionesView';
import { MantenimientoFlotaView } from './components/views/MantenimientoFlotaView';
import { RecursosHumanosNominaView } from './components/views/RecursosHumanosNominaView';
import { ConfiguracionAuditoriaView } from './components/views/ConfiguracionAuditoriaView';

const ErpWorkspace: React.FC = () => {
  const { activeModule } = useErp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [quickCreateKind, setQuickCreateKind] = useState<QuickCreateKind | null>(null);

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <TopHeader
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCommandPalette={() => setCommandOpen(true)}
          onOpenQuickCreate={(kind) => setQuickCreateKind(kind)}
        />

        <main className="w-full pt-[92px] pb-10 px-4 sm:px-6 lg:px-8 max-w-[1600px] mx-auto">
          {activeModule === 'resumen-ejecutivo' && (
            <ResumenEjecutivoView onOpenQuickCreate={(kind) => setQuickCreateKind(kind)} />
          )}
          {activeModule === 'finanzas-y-contabilidad' && (
            <FinanzasContabilidadView onOpenQuickCreate={(kind) => setQuickCreateKind(kind)} />
          )}
          {activeModule === 'inventario-y-refacciones' && (
            <InventarioRefaccionesView onOpenQuickCreate={(kind) => setQuickCreateKind(kind)} />
          )}
          {activeModule === 'mantenimiento-de-flota' && (
            <MantenimientoFlotaView onOpenQuickCreate={(kind) => setQuickCreateKind(kind)} />
          )}
          {activeModule === 'recursos-humanos-y-nomina' && (
            <RecursosHumanosNominaView onOpenQuickCreate={(kind) => setQuickCreateKind(kind)} />
          )}
          {activeModule === 'configuracion-y-auditoria' && <ConfiguracionAuditoriaView />}
        </main>
      </div>

      <CommandPaletteModal open={commandOpen} onClose={() => setCommandOpen(false)} />
      <QuickCreateModal kind={quickCreateKind} onClose={() => setQuickCreateKind(null)} />
      <ToastBanner />
    </div>
  );
};

export default function App() {
  return (
    <ErpProvider>
      <ErpWorkspace />
    </ErpProvider>
  );
}
