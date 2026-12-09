import React, { useState } from 'react';
import {
  Boxes,
  CheckCircle2,
  ClipboardList,
  Home,
  Info,
  Menu,
  RotateCcw,
  Settings2,
  ShoppingBag,
  ShoppingCart,
  Store,
  Truck,
  Users,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AppSection } from '../types';

interface NavItem {
  id: AppSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'catalogo', label: 'Catálogo', icon: ShoppingBag },
  { id: 'inventario', label: 'Inventario', icon: Boxes },
  { id: 'proveedores', label: 'Proveedores', icon: Users },
  { id: 'distribuidores', label: 'Distribuidores', icon: Truck },
  { id: 'pedidos', label: 'Pedidos y Ventas', icon: ClipboardList },
  { id: 'admin', label: 'Administración', icon: Settings2 },
  { id: 'acerca', label: 'Acerca del Proyecto', icon: Info },
];

const SECTION_TITLES: Record<AppSection, string> = {
  inicio: 'Panel Principal',
  catalogo: 'Catálogo de Productos',
  inventario: 'Control de Inventario',
  proveedores: 'Directorio de Proveedores',
  distribuidores: 'Red de Distribuidores',
  pedidos: 'Pedidos y Ventas',
  admin: 'Administración del Supermercado',
  acerca: 'Acerca del Proyecto',
};

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activeSection,
    setActiveSection,
    setIsCartOpen,
    stats,
    resetDemoData,
    toast,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSelectSection = (section: AppSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAF8] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="px-6 py-5 border-b border-slate-200">
          <button
            type="button"
            onClick={() => handleSelectSection('inicio')}
            className="flex items-center gap-3 text-left group focus-visible:outline-2 focus-visible:outline-emerald-600 rounded-lg"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="block font-display font-bold text-base tracking-tight text-slate-900 leading-tight whitespace-nowrap">
                Supermercado Digital
              </span>
              <span className="block text-xs text-emerald-700 font-medium mt-0.5 whitespace-nowrap">
                Demostración Escolar
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const alertCount =
              item.id === 'inventario'
                ? stats.lowStockProducts.length + stats.outOfStockProducts.length
                : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectSection(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-emerald-600' : 'text-slate-400'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {alertCount > 0 && (
                  <span className="text-xs font-mono tabular-nums text-orange-700 font-semibold">
                    {alertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50/70">
          <div className="text-xs text-slate-600 leading-relaxed">
            <p className="font-semibold text-slate-800">Avance Tecnológico</p>
            <p className="mt-0.5 text-slate-500">
              Datos ficticios guardados en este navegador. Sin pagos ni envíos reales.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 hover:text-slate-900 transition-colors duration-150 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Restaurar datos demo</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" />
                </div>
                <div>
                  <span className="block font-display font-bold text-sm text-slate-900">
                    Supermercado Digital
                  </span>
                  <span className="block text-[11px] text-emerald-700 font-medium">
                    Demostración Escolar
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-800 rounded-lg"
                aria-label="Cerrar menú"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSection(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-800 font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setConfirmResetOpen(true);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar datos demo</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center -ml-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
                aria-label="Abrir menú"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate">
                  {SECTION_TITLES[activeSection]}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 min-h-[44px] sm:min-h-0 sm:py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-orange-600"
              >
                <ShoppingCart className="w-4 h-4 shrink-0" />
                <span>Carrito</span>
                <span className="font-mono tabular-nums text-xs bg-white/20 px-1.5 py-0.5 rounded">
                  {stats.cartCount}
                </span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
          {children}
        </main>

        {/* Clean Footer */}
        <footer className="border-t border-slate-200 bg-white mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-700">Supermercado Digital</span>
              <span aria-hidden="true">·</span>
              <span>Demostración Escolar (Avance Tecnológico)</span>
              <span aria-hidden="true">·</span>
              <span>Datos ficticios sin pagos reales</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handleSelectSection('acerca')}
                className="text-emerald-700 hover:underline font-medium py-1"
              >
                Acerca del proyecto
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="text-slate-600 hover:text-slate-900 hover:underline py-1"
              >
                Restaurar datos
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* In-app Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-slate-900">
                  Restaurar datos de demostración
                </h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Se restablecerán los 32 productos, 8 proveedores, 6 distribuidores, pedidos e
                  inventario a sus valores iniciales de ejemplo, y se vaciará el carrito actual.
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetOpen(false);
                }}
                className="px-4 py-2.5 text-sm font-semibold text-white bg-orange-600 rounded-lg hover:bg-orange-700"
              >
                Confirmar restauración
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Non-intrusive Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 z-50 sm:max-w-sm bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg border border-slate-800 flex items-center gap-3 text-sm"
        >
          <CheckCircle2
            className={`w-4 h-4 shrink-0 ${
              toast.tone === 'warning'
                ? 'text-orange-400'
                : toast.tone === 'error'
                ? 'text-rose-400'
                : 'text-emerald-400'
            }`}
          />
          <span className="leading-snug">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
