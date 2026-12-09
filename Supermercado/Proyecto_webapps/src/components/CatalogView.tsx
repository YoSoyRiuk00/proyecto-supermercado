import React, { useMemo, useState } from 'react';
import {
  Check,
  Eye,
  Package,
  Search,
  ShoppingCart,
  Tag,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product, PRODUCT_CATEGORIES, ProductCategory } from '../types';
import { formatCurrency } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export const CatalogView: React.FC = () => {
  const {
    products,
    purchaseMode,
    setPurchaseMode,
    addToCart,
    cart,
    setIsCartOpen,
  } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'Todas'>('Todas');
  const [availabilityFilter, setAvailabilityFilter] = useState<'todos' | 'disponibles' | 'agotados'>('todos');
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'Todas' && p.categoria !== selectedCategory) return false;
      if (availabilityFilter === 'disponibles' && p.cantidadDisponible <= 0) return false;
      if (availabilityFilter === 'agotados' && p.cantidadDisponible > 0) return false;
      if (!q) return true;
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.codigo.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q) ||
        p.proveedor.toLowerCase().includes(q)
      );
    });
  }, [products, search, selectedCategory, availabilityFilter]);

  const openDetail = (product: Product) => {
    setDetailProduct(product);
    const defaultQty =
      purchaseMode === 'mayor' && product.cantidadDisponible >= product.minMayor
        ? product.minMayor
        : 1;
    setDetailQty(defaultQty);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar: Search, Mode Toggle & Availability */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nombre, código (ej. FRU-001) o proveedor..."
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Segmented Purchase Mode Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
            <span className="text-xs font-semibold text-slate-500">Modalidad de compra:</span>
            <div
              className="grid grid-cols-2 sm:inline-flex p-1 bg-slate-100 rounded-lg border border-slate-200 w-full sm:w-auto"
              role="group"
              aria-label="Modalidad de compra"
            >
              <button
                type="button"
                onClick={() => setPurchaseMode('detal')}
                className={`px-3 py-2 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
                  purchaseMode === 'detal'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Al detal (unidad)
              </button>
              <button
                type="button"
                onClick={() => setPurchaseMode('mayor')}
                className={`px-3 py-2 sm:py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap text-center ${
                  purchaseMode === 'mayor'
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Al por mayor
              </button>
            </div>
          </div>
        </div>

        {/* Mode explanation line */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <p>
            {purchaseMode === 'detal'
              ? 'Modo Al detal activo: compras por unidad a precio estándar.'
              : 'Modo Al por mayor activo: al llevar la cantidad mínima mayorista de cada producto se aplica el precio especial.'}
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="availability-select" className="text-slate-500 font-medium">
              Estado:
            </label>
            <select
              id="availability-select"
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(e.target.value as 'todos' | 'disponibles' | 'agotados')
              }
              className="text-xs bg-white border border-slate-200 rounded-md px-2.5 py-1 text-slate-700 focus:outline-none focus:border-emerald-600"
            >
              <option value="todos">Todos ({products.length})</option>
              <option value="disponibles">
                Disponibles ({products.filter((p) => p.cantidadDisponible > 0).length})
              </option>
              <option value="agotados">
                Agotados ({products.filter((p) => p.cantidadDisponible === 0).length})
              </option>
            </select>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('Todas')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
              selectedCategory === 'Todas'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            Todas las categorías
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300 hover:text-emerald-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <p className="tabular-nums">
          Mostrando <span className="font-semibold text-slate-900">{filteredProducts.length}</span>{' '}
          productos
        </p>
        {cart.length > 0 && (
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="text-xs font-semibold text-orange-700 hover:underline inline-flex items-center gap-1"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Ir al carrito ({cart.reduce((s, c) => s + c.cantidad, 0)} uds)</span>
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <Package className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="mt-3 font-display font-bold text-base text-slate-900">
            No se encontraron productos
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Prueba cambiando la categoría o limpiando el filtro de búsqueda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('Todas');
              setAvailabilityFilter('todos');
            }}
            className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
          >
            Restablecer filtros
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const inCartQty = cart.find((c) => c.productId === product.id)?.cantidad || 0;
            const isOutOfStock = product.cantidadDisponible <= 0;
            const isLowStock = product.cantidadDisponible > 0 && product.cantidadDisponible <= 10;
            const canQuickWholesale =
              purchaseMode === 'mayor' && product.cantidadDisponible >= product.minMayor;

            return (
              <article
                key={product.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-150"
              >
                {/* Visual */}
                <button
                  type="button"
                  onClick={() => openDetail(product)}
                  className="aspect-[4/3] w-full overflow-hidden relative group text-left focus-visible:outline-2 focus-visible:outline-emerald-600"
                  aria-label={`Ver detalles de ${product.nombre}`}
                >
                  <ProductVisual
                    visualKey={product.visualKey}
                    categoria={product.categoria}
                    nombre={product.nombre}
                    imagenUrl={product.imagenUrl}
                  />
                  <span className="absolute bottom-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity bg-white/95 text-slate-800 text-xs font-medium px-2.5 py-1 rounded-md border border-slate-200 inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Detalle</span>
                  </span>
                </button>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    {/* Unboxed Metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate">
                        {product.categoria} ·{' '}
                        <span className="font-mono text-slate-600">{product.codigo}</span>
                      </span>
                      <span
                        className={`shrink-0 font-semibold ${
                          isOutOfStock
                            ? 'text-rose-700'
                            : isLowStock
                            ? 'text-orange-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {isOutOfStock
                          ? 'Agotado'
                          : isLowStock
                          ? `Quedan ${product.cantidadDisponible}`
                          : `Stock: ${product.cantidadDisponible}`}
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-display font-bold text-base text-slate-900 leading-snug">
                      {product.nombre}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {product.descripcion}
                    </p>
                    <p className="mt-2 text-xs text-slate-500 truncate">
                      Proveedor: <span className="text-slate-700">{product.proveedor}</span>
                    </p>
                  </div>

                  {/* Pricing & Actions */}
                  <div className="pt-3 border-t border-slate-100 space-y-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <div>
                        <span className="block text-[11px] font-medium text-slate-500">
                          {purchaseMode === 'detal' ? 'Precio al detal' : 'Precio al por mayor'}
                        </span>
                        <span
                          className={`font-display font-bold text-xl tabular-nums ${
                            purchaseMode === 'mayor' ? 'text-orange-600' : 'text-slate-900'
                          }`}
                        >
                          {formatCurrency(
                            purchaseMode === 'mayor' ? product.precioMayor : product.precioDetal
                          )}
                        </span>
                        <span className="text-xs text-slate-500 ml-1">/ {product.unidad}</span>
                      </div>

                      <div className="text-right">
                        <span className="block text-[11px] text-slate-500">
                          {purchaseMode === 'detal' ? 'Mayorista' : 'Al detal'}
                        </span>
                        <span className="text-xs font-semibold text-slate-700 tabular-nums">
                          {formatCurrency(
                            purchaseMode === 'detal' ? product.precioMayor : product.precioDetal
                          )}
                        </span>
                        <span className="block text-[11px] text-slate-500 tabular-nums">
                          Mín. {product.minMayor} uds
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isOutOfStock}
                        onClick={() =>
                          addToCart(product.id, canQuickWholesale ? product.minMayor : 1)
                        }
                        className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                          isOutOfStock
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : purchaseMode === 'mayor'
                            ? 'bg-orange-600 hover:bg-orange-700 text-white'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        <ShoppingCart className="w-4 h-4 shrink-0" />
                        <span>
                          {isOutOfStock
                            ? 'Agotado'
                            : canQuickWholesale
                            ? `Agregar ${product.minMayor} uds`
                            : 'Agregar al carrito'}
                        </span>
                      </button>

                      {inCartQty > 0 && (
                        <button
                          type="button"
                          onClick={() => setIsCartOpen(true)}
                          className="px-3 py-2.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-semibold tabular-nums inline-flex items-center gap-1 whitespace-nowrap"
                          title="En el carrito"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{inCartQty}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div className="text-xs text-slate-500 font-medium">
                {detailProduct.categoria} ·{' '}
                <span className="font-mono text-slate-700">{detailProduct.codigo}</span>
              </div>
              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
                aria-label="Cerrar detalle"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto grid grid-cols-1 md:grid-cols-2">
              <div className="aspect-[4/3] md:aspect-auto md:min-h-[280px] bg-slate-50">
                <ProductVisual
                  visualKey={detailProduct.visualKey}
                  categoria={detailProduct.categoria}
                  nombre={detailProduct.nombre}
                  imagenUrl={detailProduct.imagenUrl}
                />
              </div>

              <div className="p-6 flex flex-col justify-between space-y-5">
                <div>
                  <h3 className="font-display font-bold text-xl text-slate-900">
                    {detailProduct.nombre}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {detailProduct.descripcion}
                  </p>

                  <dl className="mt-4 space-y-2 text-xs border-t border-slate-100 pt-4">
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Proveedor</dt>
                      <dd className="font-medium text-slate-800">{detailProduct.proveedor}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Disponibilidad</dt>
                      <dd
                        className={`font-semibold tabular-nums ${
                          detailProduct.cantidadDisponible > 0
                            ? 'text-emerald-700'
                            : 'text-rose-700'
                        }`}
                      >
                        {detailProduct.estado} ({detailProduct.cantidadDisponible}{' '}
                        {detailProduct.unidad})
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Precio al detal</dt>
                      <dd className="font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(detailProduct.precioDetal)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500 inline-flex items-center gap-1">
                        <Tag className="w-3 h-3 text-orange-600" />
                        <span>Precio al por mayor (mín. {detailProduct.minMayor})</span>
                      </dt>
                      <dd className="font-semibold text-orange-700 tabular-nums">
                        {formatCurrency(detailProduct.precioMayor)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {detailProduct.cantidadDisponible > 0 ? (
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between gap-3">
                      <label
                        htmlFor="detail-qty"
                        className="text-xs font-semibold text-slate-700"
                      >
                        Cantidad a agregar:
                      </label>
                      <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
                        >
                          -
                        </button>
                        <input
                          id="detail-qty"
                          type="number"
                          min={1}
                          max={detailProduct.cantidadDisponible}
                          value={detailQty}
                          onChange={(e) =>
                            setDetailQty(
                              Math.min(
                                detailProduct.cantidadDisponible,
                                Math.max(1, Number(e.target.value) || 1)
                              )
                            )
                          }
                          className="w-14 text-center text-sm font-mono tabular-nums py-1.5 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setDetailQty((q) => Math.min(detailProduct.cantidadDisponible, q + 1))
                          }
                          className="px-3 py-1.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        addToCart(detailProduct.id, detailQty);
                        setDetailProduct(null);
                      }}
                      className="w-full py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
                    >
                      Agregar {detailQty} al carrito
                    </button>
                  </div>
                ) : (
                  <p className="text-xs font-semibold text-rose-700 bg-rose-50 px-3 py-2 rounded-lg text-center">
                    Producto temporalmente agotado en inventario.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
