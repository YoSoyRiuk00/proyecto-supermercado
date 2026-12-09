import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  Boxes,
  ClipboardList,
  Info,
  PackageCheck,
  Settings2,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  Truck,
  Users,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORY_IMAGES, HERO_IMAGE } from '../data/seedData';
import { AppSection, PRODUCT_CATEGORIES } from '../types';
import { formatCurrency } from '../utils/format';

export const HomeView: React.FC = () => {
  const { stats, setActiveSection, setIsCartOpen, products, orders } = useStore();

  const quickLinks: {
    section: AppSection;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      section: 'catalogo',
      title: 'Explorar Catálogo',
      desc: 'Busca entre 8 categorías y compra al detal o al por mayor.',
      icon: ShoppingBag,
    },
    {
      section: 'inventario',
      title: 'Control de Inventario',
      desc: 'Registra entradas, salidas y revisa alertas de stock bajo.',
      icon: Boxes,
    },
    {
      section: 'proveedores',
      title: 'Proveedores',
      desc: 'Consulta y administra las empresas que abastecen la tienda.',
      icon: Users,
    },
    {
      section: 'distribuidores',
      title: 'Distribuidores',
      desc: 'Gestiona rutas logísticas y estados de entrega.',
      icon: Truck,
    },
    {
      section: 'pedidos',
      title: 'Pedidos y Ventas',
      desc: 'Revisa historial, estados de pedidos y comprobantes.',
      icon: ClipboardList,
    },
    {
      section: 'admin',
      title: 'Panel Administrativo',
      desc: 'Agrega, edita o elimina productos y analiza ventas.',
      icon: Settings2,
    },
  ];

  const featuredShowcase = [
    {
      title: 'Frutas y verduras frescas',
      count: products.filter((p) => p.categoria === 'Frutas y verduras').length,
      img: CATEGORY_IMAGES['Frutas y verduras'],
    },
    {
      title: 'Carnes y lácteos',
      count: products.filter(
        (p) => p.categoria === 'Carnes y embutidos' || p.categoria === 'Lácteos'
      ).length,
      img: CATEGORY_IMAGES['Lácteos'],
    },
    {
      title: 'Panadería y bebidas',
      count: products.filter(
        (p) => p.categoria === 'Panadería y dulces' || p.categoria === 'Bebidas'
      ).length,
      img: CATEGORY_IMAGES['Bebidas'],
    },
    {
      title: 'Despensa y limpieza',
      count: products.filter(
        (p) =>
          p.categoria === 'Alimentos enlatados' ||
          p.categoria === 'Limpieza' ||
          p.categoria === 'Higiene personal'
      ).length,
      img: CATEGORY_IMAGES['Limpieza'],
    },
  ];

  const recentOrders = orders.slice(0, 4);

  return (
    <div className="space-y-8">
      {/* Hero Banner Split */}
      <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <p className="text-xs font-semibold text-emerald-700 tracking-wide">
              Demostración Escolar · Asignatura Avance Tecnológico
            </p>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight text-balance leading-[1.12]">
              Bienvenido a Supermercado Digital
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-2xl">
              Plataforma interactiva que simula la operación integral de un supermercado moderno:
              catálogo multi-categoría, ventas al detal y al por mayor, control automático de
              inventario, proveedores, distribuidores y panel administrativo sin inicio de sesión.
            </p>
          </div>

          <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setActiveSection('catalogo')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Ir al Catálogo</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 rounded-lg bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100 text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Ver Carrito ({stats.cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('acerca')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 text-sm font-medium transition-colors whitespace-nowrap"
            >
              <Info className="w-4 h-4 text-slate-500" />
              <span>Acerca del proyecto</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:min-h-full bg-emerald-950">
          <img
            src={HERO_IMAGE}
            alt="Pasillo principal de Supermercado Digital con frutas, verduras y productos frescos"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover lg:h-full"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent flex items-end p-5 sm:p-6">
            <div className="text-white">
              <p className="text-xs font-medium text-emerald-200">
                {PRODUCT_CATEGORIES.length} departamentos activos · Datos ficticios
              </p>
              <p className="font-display font-bold text-base sm:text-lg mt-0.5">
                Gestión comercial en tiempo real
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Primary KPIs */}
      <section aria-label="Estadísticas generales">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium gap-1">
              <span className="truncate">Productos</span>
              <PackageCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <p className="mt-2 font-display font-bold text-xl sm:text-2xl text-slate-900 tabular-nums">
              {stats.availableProductsCount}
              <span className="text-xs sm:text-sm font-normal text-slate-400 ml-1">
                / {stats.totalProductsCount}
              </span>
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-500">Disponibles</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium gap-1">
              <span className="truncate">Proveedores</span>
              <Users className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <p className="mt-2 font-display font-bold text-xl sm:text-2xl text-slate-900 tabular-nums">
              {stats.suppliersCount}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-500">Empresas</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium gap-1">
              <span className="truncate">Distribuidores</span>
              <Truck className="w-4 h-4 text-orange-600 shrink-0" />
            </div>
            <p className="mt-2 font-display font-bold text-xl sm:text-2xl text-slate-900 tabular-nums">
              {stats.distributorsCount}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-500">Rutas activas</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium gap-1">
              <span className="truncate">Pedidos</span>
              <ClipboardList className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <p className="mt-2 font-display font-bold text-xl sm:text-2xl text-slate-900 tabular-nums">
              {stats.ordersCount}
            </p>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-500">Realizados</p>
          </div>

          <div className="col-span-2 lg:col-span-1 bg-emerald-700 text-white rounded-xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-emerald-100 text-xs font-medium">
              <span>Ventas totales simuladas</span>
              <TrendingUp className="w-4 h-4 text-orange-300 shrink-0" />
            </div>
            <p className="mt-2 font-display font-bold text-2xl tabular-nums">
              {formatCurrency(stats.totalSimulatedSales)}
            </p>
            <p className="mt-1 text-xs text-emerald-100">Pedidos no cancelados</p>
          </div>
        </div>
      </section>

      {/* Quick Access Modules */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-lg text-slate-900">
            Accesos rápidos a las secciones
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.section}
                type="button"
                onClick={() => setActiveSection(item.section)}
                className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-150 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-colors mt-1" />
                </div>
                <h4 className="mt-4 font-display font-bold text-base text-slate-900">
                  {item.title}
                </h4>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Category Studio Showcase */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-lg text-slate-900">
            Departamentos del supermercado
          </h3>
          <button
            type="button"
            onClick={() => setActiveSection('catalogo')}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
          >
            <span>Ver todos los productos</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredShowcase.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => setActiveSection('catalogo')}
              className="group text-left bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-emerald-300 transition-colors"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={card.img}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h4 className="font-display font-semibold text-sm text-slate-900">
                  {card.title}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {card.count} productos registrados
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Inventory Alerts & Recent Orders Split */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <h3 className="font-display font-bold text-base text-slate-900">
                Alertas de inventario
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('inventario')}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Gestionar stock
            </button>
          </div>

          {stats.outOfStockProducts.length === 0 && stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-600 py-4">
              Todos los productos cuentan con existencias óptimas en almacén.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {stats.outOfStockProducts.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{p.nombre}</p>
                    <p className="text-xs text-slate-500 font-mono">{p.codigo}</p>
                  </div>
                  <span className="text-xs font-semibold text-rose-700 shrink-0 tabular-nums">
                    Agotado (0 uds)
                  </span>
                </div>
              ))}
              {stats.lowStockProducts.map((p) => (
                <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{p.nombre}</p>
                    <p className="text-xs text-slate-500 font-mono">{p.codigo}</p>
                  </div>
                  <span className="text-xs font-semibold text-orange-700 shrink-0 tabular-nums">
                    Stock bajo ({p.cantidadDisponible} {p.unidad})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-base text-slate-900">
              Últimos pedidos simulados
            </h3>
            <button
              type="button"
              onClick={() => setActiveSection('pedidos')}
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              Ver todos
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentOrders.map((ord) => (
              <div key={ord.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    <span className="font-mono text-xs text-emerald-700 mr-2">
                      {ord.numeroPedido}
                    </span>
                    {ord.cliente}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {ord.tipoCompra === 'mayor' ? 'Al por mayor' : 'Al detal'} ·{' '}
                    <span className="tabular-nums">{ord.cantidadTotal} uds</span> ·{' '}
                    <span
                      className={
                        ord.estado === 'Entregado'
                          ? 'text-emerald-700 font-medium'
                          : ord.estado === 'Cancelado'
                          ? 'text-rose-700 font-medium'
                          : 'text-orange-700 font-medium'
                      }
                    >
                      {ord.estado}
                    </span>
                  </p>
                </div>
                <p className="text-sm font-bold text-slate-900 tabular-nums shrink-0">
                  {formatCurrency(ord.total)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
