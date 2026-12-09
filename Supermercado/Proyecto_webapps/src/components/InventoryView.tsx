import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Edit3,
  PackageX,
  Search,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { formatDateTime } from '../utils/format';

type StockFilter = 'todos' | 'normal' | 'bajo' | 'agotado';

export const InventoryView: React.FC = () => {
  const { products, movements, adjustInventory, stats } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StockFilter>('todos');

  // Adjustment modal state
  const [modalState, setModalState] = useState<{
    product: Product;
    mode: 'Entrada' | 'Salida' | 'Fijar';
  } | null>(null);
  const [qtyInput, setQtyInput] = useState('10');
  const [reasonInput, setReasonInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === 'agotado' && p.cantidadDisponible !== 0) return false;
      if (filter === 'bajo' && !(p.cantidadDisponible > 0 && p.cantidadDisponible <= 10))
        return false;
      if (filter === 'normal' && p.cantidadDisponible <= 10) return false;
      if (!q) return true;
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.categoria.toLowerCase().includes(q)
      );
    });
  }, [products, search, filter]);

  const openModal = (product: Product, mode: 'Entrada' | 'Salida' | 'Fijar') => {
    setModalState({ product, mode });
    setQtyInput(mode === 'Fijar' ? String(product.cantidadDisponible) : '10');
    setReasonInput(
      mode === 'Entrada'
        ? `Reposición de proveedor (${product.proveedor})`
        : mode === 'Salida'
        ? 'Salida manual de almacén / ajuste'
        : 'Conteo físico de inventario'
    );
    setFormError(null);
  };

  const handleApplyAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalState) return;
    const num = Number(qtyInput);
    const res = adjustInventory(modalState.product.id, modalState.mode, num, reasonInput);
    if (!res.ok) {
      setFormError(res.error || 'Error al actualizar el inventario.');
      return;
    }
    setModalState(null);
  };

  const normalStockCount = products.filter((p) => p.cantidadDisponible > 10).length;

  return (
    <div className="space-y-6">
      {/* Stock Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total de referencias</p>
          <p className="mt-2 font-display font-bold text-2xl text-slate-900 tabular-nums">
            {products.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Productos en almacén</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-700">
            <span>Existencia óptima (&gt;10)</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display font-bold text-2xl text-slate-900 tabular-nums">
            {normalStockCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Sin necesidad de reposición</p>
        </div>

        <div className="bg-white border border-orange-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-orange-700">
            <span>Alerta de inventario bajo</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display font-bold text-2xl text-orange-700 tabular-nums">
            {stats.lowStockProducts.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">Entre 1 y 10 unidades</p>
        </div>

        <div className="bg-white border border-rose-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs font-medium text-rose-700">
            <span>Productos agotados</span>
            <PackageX className="w-4 h-4" />
          </div>
          <p className="mt-2 font-display font-bold text-2xl text-rose-700 tabular-nums">
            {stats.outOfStockProducts.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">Requieren entrada inmediata</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar producto o código..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'bajo', label: `Stock bajo (${stats.lowStockProducts.length})` },
              { id: 'agotado', label: `Agotados (${stats.outOfStockProducts.length})` },
              { id: 'normal', label: 'Stock óptimo' },
            ] as { id: StockFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filteredProducts.map((p) => {
          const isOut = p.cantidadDisponible === 0;
          const isLow = p.cantidadDisponible > 0 && p.cantidadDisponible <= 10;
          return (
            <div key={p.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-mono text-slate-500">
                    {p.codigo} · {p.categoria}
                  </p>
                  <h4 className="font-display font-bold text-sm text-slate-900 mt-0.5">
                    {p.nombre}
                  </h4>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{p.proveedor}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono tabular-nums font-bold text-base text-slate-900">
                    {p.cantidadDisponible}
                  </p>
                  <p className="text-[11px] text-slate-500">{p.unidad}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                {isOut ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                    <PackageX className="w-3.5 h-3.5" />
                    <span>Agotado</span>
                  </span>
                ) : isLow ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Inventario bajo</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Disponible</span>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => openModal(p, 'Entrada')}
                  className="inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>Entrada</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModal(p, 'Salida')}
                  disabled={p.cantidadDisponible === 0}
                  className="inline-flex items-center justify-center gap-1 py-2 text-xs font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-lg disabled:opacity-40"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Salida</span>
                </button>
                <button
                  type="button"
                  onClick={() => openModal(p, 'Fijar')}
                  className="inline-flex items-center justify-center gap-1 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Ajustar</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Inventory Desktop Table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Código</th>
                <th className="py-3 px-4 font-semibold">Producto</th>
                <th className="py-3 px-4 font-semibold">Categoría</th>
                <th className="py-3 px-4 font-semibold text-right">Existencia</th>
                <th className="py-3 px-4 font-semibold">Estado de stock</th>
                <th className="py-3 px-4 font-semibold text-right">Movimientos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map((p) => {
                const isOut = p.cantidadDisponible === 0;
                const isLow = p.cantidadDisponible > 0 && p.cantidadDisponible <= 10;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                      {p.codigo}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{p.nombre}</p>
                      <p className="text-xs text-slate-500">{p.proveedor}</p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {p.categoria}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                      {p.cantidadDisponible}{' '}
                      <span className="font-sans font-normal text-xs text-slate-500">
                        {p.unidad}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      {isOut ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
                          <PackageX className="w-3.5 h-3.5" />
                          <span>Agotado</span>
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Inventario bajo</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Disponible</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openModal(p, 'Entrada')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md transition-colors"
                        >
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                          <span>Entrada</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openModal(p, 'Salida')}
                          disabled={p.cantidadDisponible === 0}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-orange-700 bg-orange-50 hover:bg-orange-100 rounded-md transition-colors disabled:opacity-40"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>Salida</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openModal(p, 'Fijar')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                          title="Actualizar cantidad exacta"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Ajustar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Inventory Movements */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-bold text-base text-slate-900">
              Historial de movimientos de inventario
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Incluye entradas manuales, salidas y descuentos automáticos al confirmar ventas.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
            Últimos {Math.min(15, movements.length)} registros
          </span>
        </div>

        {/* Mobile Movements List */}
        <div className="md:hidden divide-y divide-slate-100">
          {movements.slice(0, 15).map((mov) => (
            <div key={mov.id} className="p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`font-semibold ${
                    mov.tipo === 'Entrada'
                      ? 'text-emerald-700'
                      : mov.tipo === 'Venta'
                      ? 'text-slate-800'
                      : 'text-orange-700'
                  }`}
                >
                  {mov.tipo} ({mov.tipo === 'Entrada' ? `+${mov.cantidad}` : `-${mov.cantidad}`})
                </span>
                <span className="text-slate-500">{formatDateTime(mov.fecha)}</span>
              </div>
              <p className="font-medium text-slate-900">
                <span className="font-mono text-slate-500 mr-1.5">{mov.codigo}</span>
                {mov.productoNombre}
              </p>
              <div className="flex items-center justify-between gap-2 text-slate-600">
                <span className="truncate">{mov.motivo}</span>
                <span className="font-mono tabular-nums shrink-0">
                  {mov.stockAnterior} → <strong className="text-slate-900">{mov.stockNuevo}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Movements Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Fecha</th>
                <th className="py-2.5 px-4 font-semibold">Producto</th>
                <th className="py-2.5 px-4 font-semibold">Tipo</th>
                <th className="py-2.5 px-4 font-semibold text-right">Cantidad</th>
                <th className="py-2.5 px-4 font-semibold text-right">Anterior → Nuevo</th>
                <th className="py-2.5 px-4 font-semibold">Motivo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {movements.slice(0, 15).map((mov) => (
                <tr key={mov.id}>
                  <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">
                    {formatDateTime(mov.fecha)}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900">
                    <span className="font-mono text-slate-500 mr-1.5">{mov.codigo}</span>
                    {mov.productoNombre}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        mov.tipo === 'Entrada'
                          ? 'text-emerald-700'
                          : mov.tipo === 'Venta'
                          ? 'text-slate-800'
                          : 'text-orange-700'
                      }`}
                    >
                      {mov.tipo}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold">
                    {mov.tipo === 'Entrada' ? `+${mov.cantidad}` : `-${mov.cantidad}`}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {mov.stockAnterior} → <strong className="text-slate-900">{mov.stockNuevo}</strong>
                  </td>
                  <td className="py-2.5 px-4 text-slate-600">{mov.motivo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {modalState && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-display font-bold text-base text-slate-900">
                {modalState.mode === 'Entrada'
                  ? 'Registrar entrada de mercancía'
                  : modalState.mode === 'Salida'
                  ? 'Registrar salida de inventario'
                  : 'Actualizar cantidad disponible'}
              </h3>
              <button
                type="button"
                onClick={() => setModalState(null)}
                className="p-1 text-slate-400 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleApplyAdjustment} className="mt-4 space-y-4">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
                <p className="font-semibold text-slate-900">{modalState.product.nombre}</p>
                <p className="text-slate-500 mt-0.5 tabular-nums">
                  Existencia actual: <strong>{modalState.product.cantidadDisponible}</strong>{' '}
                  {modalState.product.unidad}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {modalState.mode === 'Fijar' ? 'Nueva cantidad total' : 'Cantidad a registrar'}
                </label>
                <input
                  type="number"
                  min={modalState.mode === 'Fijar' ? 0 : 1}
                  required
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Motivo / observación
                </label>
                <input
                  type="text"
                  required
                  value={reasonInput}
                  onChange={(e) => setReasonInput(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              {formError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalState(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-xs font-semibold text-white rounded-lg ${
                    modalState.mode === 'Salida'
                      ? 'bg-orange-600 hover:bg-orange-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  Guardar movimiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
