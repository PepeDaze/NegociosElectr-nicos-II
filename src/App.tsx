/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ErpHeader } from './components/ErpHeader';
import { ErpModals } from './components/ErpModals';
import { ErpSidebar } from './components/ErpSidebar';
import { ErpProvider, useErp } from './context/ErpContext';
import { ConfigAuditView } from './views/ConfigAuditView';
import { FinanceAccountingView } from './views/FinanceAccountingView';
import { FleetMaintenanceView } from './views/FleetMaintenanceView';
import { HrPayrollView } from './views/HrPayrollView';
import { InventorySparesView } from './views/InventorySparesView';
import { OperationsOverviewView } from './views/OperationsOverviewView';

const ErpWorkspace: React.FC = () => {
  const { activeRoute, toastMessage } = useErp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <ErpSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <ErpHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="w-full pt-[70px] bg-background min-h-screen">
          <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
            {activeRoute === 'resumen-ejecutivo' && <OperationsOverviewView />}
            {activeRoute === 'finanzas-y-contabilidad' && <FinanceAccountingView />}
            {activeRoute === 'inventario-y-refacciones' && <InventorySparesView />}
            {activeRoute === 'mantenimiento-de-flota' && <FleetMaintenanceView />}
            {activeRoute === 'recursos-humanos-y-nomina' && <HrPayrollView />}
            {activeRoute === 'configuracion-y-auditoria' && <ConfigAuditView />}
          </div>
        </main>
      </div>

      <ErpModals />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl text-[13px] font-semibold"
        >
          <span className="material-symbols-outlined text-[20px] text-primary-fixed">info</span>
          <span>{toastMessage}</span>
        </div>
      )}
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
