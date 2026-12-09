/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AboutView } from './components/AboutView';
import { AdminView } from './components/AdminView';
import { CartDrawer } from './components/CartDrawer';
import { CatalogView } from './components/CatalogView';
import { DistributorsView } from './components/DistributorsView';
import { HomeView } from './components/HomeView';
import { InventoryView } from './components/InventoryView';
import { Layout } from './components/Layout';
import { OrdersView } from './components/OrdersView';
import { ReceiptModal } from './components/ReceiptModal';
import { SuppliersView } from './components/SuppliersView';
import { StoreProvider, useStore } from './context/StoreContext';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8FAF8] flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md w-full text-center space-y-3">
            <h1 className="font-display font-bold text-lg text-slate-900">
              Ocurrió un problema inesperado
            </h1>
            <p className="text-sm text-slate-600">
              Puedes recargar la página para continuar usando Supermercado Digital.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
            >
              Recargar aplicación
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ActiveSectionContent: React.FC = () => {
  const { activeSection } = useStore();

  switch (activeSection) {
    case 'inicio':
      return <HomeView />;
    case 'catalogo':
      return <CatalogView />;
    case 'inventario':
      return <InventoryView />;
    case 'proveedores':
      return <SuppliersView />;
    case 'distribuidores':
      return <DistributorsView />;
    case 'pedidos':
      return <OrdersView />;
    case 'admin':
      return <AdminView />;
    case 'acerca':
      return <AboutView />;
    default:
      return <HomeView />;
  }
};

export default function App() {
  return (
    <AppErrorBoundary>
      <StoreProvider>
        <Layout>
          <ActiveSectionContent />
        </Layout>
        <CartDrawer />
        <ReceiptModal />
      </StoreProvider>
    </AppErrorBoundary>
  );
}
