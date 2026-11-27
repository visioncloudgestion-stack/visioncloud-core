import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { ToastContainer } from './components/common/ToastContainer';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { ClientsModule } from './components/clients/ClientsModule';
import { OrdersModule } from './components/orders/OrdersModule';
import { BillingModule } from './components/billing/BillingModule';
import { InventoryModule } from './components/inventory/InventoryModule';
import { CatalogModule } from './components/catalog/CatalogModule';
import { Patient, Prescription } from './types';

const MainLayout: React.FC = () => {
  const { activeModule, setActiveModule } = useApp();

  // State to pass from clients -> orders if user clicked "Crear Orden de Taller" on a prescription
  const [orderPatient, setOrderPatient] = useState<Patient | undefined>(undefined);
  const [orderRx, setOrderRx] = useState<Prescription | undefined>(undefined);

  const handleStartOrderFromRx = (patient: Patient, rx: Prescription) => {
    setOrderPatient(patient);
    setOrderRx(rx);
    setActiveModule('orders');
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Container */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header Bar */}
        <Header />

        {/* Dynamic Active Module Body */}
        <main className="flex-1 overflow-hidden relative">
          {activeModule === 'clients' && (
            <ClientsModule onStartOrderFromRx={handleStartOrderFromRx} />
          )}

          {activeModule === 'orders' && (
            <OrdersModule initialPatient={orderPatient} initialRx={orderRx} />
          )}

          {activeModule === 'billing' && <BillingModule />}

          {activeModule === 'inventory' && <InventoryModule />}

          {activeModule === 'catalog' && <CatalogModule />}
        </main>
      </div>

      {/* Floating System Components */}
      <ToastContainer />
      <GlobalSearchModal />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
};

export default App;
