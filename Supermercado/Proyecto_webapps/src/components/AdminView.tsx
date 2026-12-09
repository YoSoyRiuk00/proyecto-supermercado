import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, PRODUCT_CATEGORIES, ProductCategory } from '../types';
import { formatCurrency } from '../utils/format';
import { DistributorsView } from './DistributorsView';
import { OrdersView } from './OrdersView';
import { ProductVisual } from './ProductVisual';
import { SuppliersView } from './SuppliersView';

type AdminTab = 'productos' | 'ventas' | 'pedidos' | 'proveedores' | 'distribuidores';

const VISUAL_KEYS: { key: string; label: string }[] = [
  { key: 'apple', label: 'Manzana / Fruta' },
  { key: 'avocado', label: 'Aguacate / Verdura' },
  { key: 'tomato', label: 'Tomate / Hortaliza' },
  { key: 'banana', label: 'Banano / Fruta' },
  { key: 'chicken', label: 'Pollo / Carne blanca' },
  { key: 'beef', label: 'Carne de res' },
  { key: 'ham', label: 'Embutidos / Jamón' },
  { key: 'water', label: 'Agua / Botella' },
  { key: 'juice', label: 'Jugo / Bebida' },
  { key: 'coffee', label: 'Café / Infusión' },
  { key: 'milk', label: 'Leche / Lácteo' },
  { key: 'cheese', label: 'Queso' },
  { key: 'yogurt', label: 'Yogur' },
  { key: 'detergent', label: 'Detergente / Limpieza' },
  { key: 'cleaner', label: 'Desinfectante' },
  { key: 'shampoo', label: 'Champú / Higiene' },
  { key: 'soap', label: 'Jabón personal' },
  { key: 'tuna', label: 'Enlatado' },
  { key: 'bread', label: 'Panadería' },
  { key: 'cookies', label: 'Galletas / Dulces' },
];

export const AdminView: React.FC = () => {
  const {
    products,
    orders,
    suppliers,
    addProduct,
    updateProduct,
    deleteProduct,
    stats,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('productos');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<{
    codigo: string;
    nombre: string;
    categoria: ProductCategory;
    descripcion: string;
    precioDetal: string;
    precioMayor: string;
    minMayor: string;
    cantidadDisponible: string;
    unidad: string;
    proveedor: string;
    visualKey: string;
    imagenUrl: string;
  }>({
    codigo: '',
    nombre: '',
    categoria: 'Frutas y verduras',
    descripcion: '',
    precioDetal: '2.50',
    precioMayor: '1.95',
    minMayor: '6',
    cantidadDisponible: '25',
    unidad: 'unidad',
    proveedor: suppliers[0]?.empresa || 'Agrícola Valle Verde S.A.',
    visualKey: 'apple',
    imagenUrl: '',
  });
  const [formError, setFormError] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q) ||
        p.proveedor.toLowerCase().includes(q)
    );
  }, [products, search]);

  const salesMetrics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.estado !== 'Cancelado');
    const retailOrders = activeOrders.filter((o) => o.tipoCompra === 'detal');
    const wholesaleOrders = activeOrders.filter((o) => o.tipoCompra === 'mayor');
    const retailTotal = retailOrders.reduce((s, o) => s + o.total, 0);
    const wholesaleTotal = wholesaleOrders.reduce((s, o) => s + o.total, 0);
    const avgTicket = activeOrders.length > 0 ? stats.totalSimulatedSales / activeOrders.length : 0;

    // Category revenue breakdown
    const catMap = new Map<ProductCategory, number>();
    for (const cat of PRODUCT_CATEGORIES) catMap.set(cat, 0);
    for (const ord of activeOrders) {
      for (const item of ord.items) {
        const prod = products.find((p) => p.id === item.productId);
        if (prod) {
          catMap.set(prod.categoria, (catMap.get(prod.categoria) || 0) + item.subtotal);
        }
      }
    }

    const categoriesData = PRODUCT_CATEGORIES.map((cat) => ({
      categoria: cat,
      total: Number((catMap.get(cat) || 0).toFixed(2)),
    }));
    const maxCat = Math.max(1, ...categoriesData.map((c) => c.total));

    return {
      activeCount: activeOrders.length,
      retailCount: retailOrders.length,
      wholesaleCount: wholesaleOrders.length,
      retailTotal,
      wholesaleTotal,
      avgTicket,
      categoriesData,
      maxCat,
    };
  }, [orders, products, stats.totalSimulatedSales]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      codigo: `PRD-${String(products.length + 1).padStart(3, '0')}`,
      nombre: '',
      categoria: 'Frutas y verduras',
      descripcion: '',
      precioDetal: '2.50',
      precioMayor: '2.00',
      minMayor: '6',
      cantidadDisponible: '20',
      unidad: 'unidad',
      proveedor: suppliers[0]?.empresa || 'Agrícola Valle Verde S.A.',
      visualKey: 'apple',
      imagenUrl: '',
    });
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingId(p.id);
    setForm({
      codigo: p.codigo,
      nombre: p.nombre,
      categoria: p.categoria,
      descripcion: p.descripcion,
      precioDetal: String(p.precioDetal),
      precioMayor: String(p.precioMayor),
      minMayor: String(p.minMayor),
      cantidadDisponible: String(p.cantidadDisponible),
      unidad: p.unidad,
      proveedor: p.proveedor,
      visualKey: p.visualKey,
      imagenUrl: p.imagenUrl || '',
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const precioDetal = Number(form.precioDetal);
    const precioMayor = Number(form.precioMayor);
    const minMayor = Math.floor(Number(form.minMayor));
    const cantidadDisponible = Math.floor(Number(form.cantidadDisponible));

    if (!form.codigo.trim() || !form.nombre.trim()) {
      setFormError('El código y el nombre del producto son obligatorios.');
      return;
    }
    if (Number.isNaN(precioDetal) || precioDetal <= 0 || Number.isNaN(precioMayor) || precioMayor <= 0) {
      setFormError('Los precios al detal y al por mayor deben ser mayores que cero.');
      return;
    }
    if (precioMayor > precioDetal) {
      setFormError('El precio al por mayor no debe superar al precio al detal.');
      return;
    }
    if (Number.isNaN(minMayor) || minMayor < 2) {
      setFormError('La cantidad mínima mayorista debe ser al menos 2 unidades.');
      return;
    }
    if (Number.isNaN(cantidadDisponible) || cantidadDisponible < 0) {
      setFormError('La cantidad disponible no puede ser negativa.');
      return;
    }

    const payload = {
      codigo: form.codigo.trim().toUpperCase(),
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      descripcion: form.descripcion.trim() || 'Producto de supermercado de demostración.',
      precioDetal: Number(precioDetal.toFixed(2)),
      precioMayor: Number(precioMayor.toFixed(2)),
      minMayor,
      cantidadDisponible,
      unidad: form.unidad.trim() || 'unidad',
      proveedor: form.proveedor.trim() || 'Proveedor General',
      visualKey: form.visualKey,
      imagenUrl: form.imagenUrl.trim() || undefined,
    };

    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Admin Sub-navigation Tabs */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-700">
            Acceso directo sin inicio de sesión
          </p>
          <p className="text-sm text-slate-600">
            Administra catálogo, ventas simuladas, pedidos, proveedores y distribuidores.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 overflow-x-auto">
          {(
            [
              { id: 'productos', label: `Productos (${products.length})` },
              { id: 'ventas', label: 'Resumen de Ventas' },
              { id: 'pedidos', label: `Pedidos (${orders.length})` },
              { id: 'proveedores', label: 'Proveedores' },
              { id: 'distribuidores', label: 'Distribuidores' },
            ] as { id: AdminTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === t.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab 1: Products CRUD */}
      {tab === 'productos' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar producto por nombre, código o categoría..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:bg-white"
              />
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar producto</span>
            </button>
          </div>

          {/* Mobile Product Cards */}
          <div className="md:hidden space-y-3">
            {filteredProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                    <ProductVisual
                      visualKey={p.visualKey}
                      categoria={p.categoria}
                      nombre={p.nombre}
                      imagenUrl={p.imagenUrl}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-mono text-slate-500">
                      {p.codigo} · {p.categoria}
                    </p>
                    <h4 className="font-display font-bold text-sm text-slate-900 truncate">
                      {p.nombre}
                    </h4>
                    <p className="text-xs text-slate-500 truncate">{p.proveedor}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg"
                      aria-label={`Editar ${p.nombre}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(p.id)}
                      className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                      aria-label={`Eliminar ${p.nombre}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <span className="block text-slate-500">Detal</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(p.precioDetal)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Mayorista</span>
                    <span className="font-mono font-semibold text-orange-700 tabular-nums">
                      {formatCurrency(p.precioMayor)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="block text-slate-500">Stock</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        p.cantidadDisponible > 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {p.cantidadDisponible} ({p.estado})
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Product Table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Producto</th>
                    <th className="py-3 px-4 font-semibold">Categoría</th>
                    <th className="py-3 px-4 font-semibold text-right">Detal</th>
                    <th className="py-3 px-4 font-semibold text-right">Mayorista</th>
                    <th className="py-3 px-4 font-semibold text-right">Stock</th>
                    <th className="py-3 px-4 font-semibold">Estado</th>
                    <th className="py-3 px-4 font-semibold text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0 border border-slate-200">
                            <ProductVisual
                              visualKey={p.visualKey}
                              categoria={p.categoria}
                              nombre={p.nombre}
                              imagenUrl={p.imagenUrl}
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[230px]">
                              {p.nombre}
                            </p>
                            <p className="text-xs text-slate-500 font-mono">
                              {p.codigo} · {p.proveedor}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {p.categoria}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-slate-900 whitespace-nowrap">
                        {formatCurrency(p.precioDetal)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-semibold text-orange-700 whitespace-nowrap">
                        {formatCurrency(p.precioMayor)}
                        <span className="block text-[10px] font-normal text-slate-500">
                          mín. {p.minMayor}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-xs font-bold text-slate-900 whitespace-nowrap">
                        {p.cantidadDisponible}
                      </td>
                      <td className="py-3 px-4 text-xs whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            p.cantidadDisponible > 0 ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {p.estado}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg"
                            aria-label={`Editar ${p.nombre}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                            aria-label={`Eliminar ${p.nombre}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Simulated Sales Analytics */}
      {tab === 'ventas' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Ingresos totales simulados</p>
              <p className="mt-2 font-display font-bold text-2xl text-emerald-700 tabular-nums">
                {formatCurrency(stats.totalSimulatedSales)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                En {salesMetrics.activeCount} pedidos activos
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Ventas al detal</p>
              <p className="mt-2 font-display font-bold text-2xl text-slate-900 tabular-nums">
                {formatCurrency(salesMetrics.retailTotal)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {salesMetrics.retailCount} pedidos minoristas
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Ventas al por mayor</p>
              <p className="mt-2 font-display font-bold text-2xl text-orange-600 tabular-nums">
                {formatCurrency(salesMetrics.wholesaleTotal)}
              </p>
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                {salesMetrics.wholesaleCount} pedidos mayoristas
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">Ticket promedio</p>
              <p className="mt-2 font-display font-bold text-2xl text-slate-900 tabular-nums">
                {formatCurrency(salesMetrics.avgTicket)}
              </p>
              <p className="mt-1 text-xs text-slate-500">Promedio por pedido válido</p>
            </div>
          </div>

          {/* Category Revenue Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-5">
              <BarChart3 className="w-5 h-5 text-emerald-600" />
              <h3 className="font-display font-bold text-base text-slate-900">
                Ventas simuladas por categoría
              </h3>
            </div>
            <div className="space-y-3.5">
              {salesMetrics.categoriesData.map((row) => {
                const widthPct = Math.round((row.total / salesMetrics.maxCat) * 100);
                return (
                  <div key={row.categoria} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{row.categoria}</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900">
                        {formatCurrency(row.total)}
                      </span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(widthPct, row.total > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {tab === 'pedidos' && <OrdersView />}
      {tab === 'proveedores' && <SuppliersView />}
      {tab === 'distribuidores' && <DistributorsView />}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-xl w-full p-6 shadow-xl max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-display font-bold text-base text-slate-900">
                {editingId ? 'Editar producto' : 'Agregar nuevo producto al catálogo'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Código SKU
                  </label>
                  <input
                    type="text"
                    required
                    value={form.codigo}
                    onChange={(e) => setForm({ ...form, codigo: e.target.value })}
                    placeholder="FRU-005"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nombre del producto
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nombre}
                    onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                    placeholder="Ej. Piña Golden Dulce (1 unidad)"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Categoría
                  </label>
                  <select
                    value={form.categoria}
                    onChange={(e) =>
                      setForm({ ...form, categoria: e.target.value as ProductCategory })
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Proveedor
                  </label>
                  <select
                    value={form.proveedor}
                    onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.empresa}>
                        {s.empresa}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Descripción
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.descripcion}
                  onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
                  placeholder="Describe brevemente el producto y su presentación..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Precio detal ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={form.precioDetal}
                    onChange={(e) => setForm({ ...form, precioDetal: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Precio mayor ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={form.precioMayor}
                    onChange={(e) => setForm({ ...form, precioMayor: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mín. mayorista
                  </label>
                  <input
                    type="number"
                    min="2"
                    required
                    value={form.minMayor}
                    onChange={(e) => setForm({ ...form, minMayor: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Stock inicial
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.cantidadDisponible}
                    onChange={(e) => setForm({ ...form, cantidadDisponible: e.target.value })}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Unidad de medida
                  </label>
                  <input
                    type="text"
                    required
                    value={form.unidad}
                    onChange={(e) => setForm({ ...form, unidad: e.target.value })}
                    placeholder="kg, botella, paquete..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ilustración de producto
                  </label>
                  <select
                    value={form.visualKey}
                    onChange={(e) => setForm({ ...form, visualKey: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  >
                    {VISUAL_KEYS.map((vk) => (
                      <option key={vk.key} value={vk.key}>
                        {vk.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  URL de imagen personalizada (opcional)
                </label>
                <input
                  type="url"
                  value={form.imagenUrl}
                  onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })}
                  placeholder="https://... (si se deja vacío, usa la ilustración vectorial)"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              {formError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
                >
                  {editingId ? 'Guardar cambios' : 'Crear producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirm */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-sm w-full p-5 shadow-xl">
            <h3 className="font-display font-bold text-base text-slate-900">
              ¿Eliminar producto del catálogo?
            </h3>
            <p className="text-sm text-slate-600 mt-1.5">
              El producto dejará de aparecer en el catálogo y en el módulo de inventario.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-rose-600 rounded-lg hover:bg-rose-700"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
