import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, getUnitPrice } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    purchaseMode,
    setPurchaseMode,
    updateCartQty,
    removeFromCart,
    clearCart,
    adjustCartItemToWholesaleMin,
    confirmOrder,
    stats,
    setActiveSection,
  } = useStore();

  const [cliente, setCliente] = useState('Cliente Escolar (Demo)');
  const [nota, setNota] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isCartOpen) return null;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = confirmOrder(cliente, nota);
    if (!res.ok && res.error) {
      setErrorMsg(res.error);
    } else {
      setNota('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 transition-opacity"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        aria-label="Carrito de compras"
        className="relative w-full sm:max-w-lg bg-white h-full flex flex-col shadow-2xl border-l border-slate-200 z-10 overflow-y-auto"
      >
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 sticky top-0 bg-white z-10">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              Carrito de compras
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              {stats.cartTotals.itemsCount} artículos · Simulación escolar
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center -mr-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100"
            aria-label="Cerrar carrito"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Purchase Mode Switch inside Cart */}
        <div className="px-4 sm:px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-600">Tipo de compra:</span>
          <div className="inline-flex p-1 bg-white rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => setPurchaseMode('detal')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                purchaseMode === 'detal'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Al detal
            </button>
            <button
              type="button"
              onClick={() => setPurchaseMode('mayor')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                purchaseMode === 'mayor'
                  ? 'bg-orange-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Al por mayor
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 px-4 sm:px-6 py-4 space-y-4">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="mt-3 font-display font-bold text-base text-slate-900">
                Tu carrito está vacío
              </h3>
              <p className="mt-1 text-sm text-slate-500 max-w-xs mx-auto">
                Agrega productos desde el catálogo para simular compras al detal o al por mayor.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  setActiveSection('catalogo');
                }}
                className="mt-5 px-4 py-2 text-sm font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;

              const { unitPrice, isWholesaleApplied } = getUnitPrice(
                product.precioDetal,
                product.precioMayor,
                product.minMayor,
                item.cantidad,
                purchaseMode
              );
              const lineSubtotal = unitPrice * item.cantidad;
              const missingForWholesale = Math.max(0, product.minMayor - item.cantidad);

              return (
                <div
                  key={product.id}
                  className="border border-slate-200 rounded-xl p-3.5 bg-white space-y-3"
                >
                  <div className="flex gap-3.5">
                    <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-slate-100">
                      <ProductVisual
                        visualKey={product.visualKey}
                        categoria={product.categoria}
                        nombre={product.nombre}
                        imagenUrl={product.imagenUrl}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h4 className="font-display font-semibold text-sm text-slate-900 truncate">
                            {product.nombre}
                          </h4>
                          <p className="text-xs text-slate-500 font-mono">
                            {product.codigo} · Stock: {product.cantidadDisponible}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          aria-label={`Eliminar ${product.nombre}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, item.cantidad - 1)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min={1}
                            max={product.cantidadDisponible}
                            value={item.cantidad}
                            onChange={(e) =>
                              updateCartQty(product.id, Math.max(1, Number(e.target.value) || 1))
                            }
                            className="w-11 text-center text-xs font-mono tabular-nums py-1 focus:outline-none"
                            aria-label="Cantidad"
                          />
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, item.cantidad + 1)}
                            disabled={item.cantidad >= product.cantidadDisponible}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-40"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900 tabular-nums">
                            {formatCurrency(lineSubtotal)}
                          </p>
                          <p className="text-[11px] text-slate-500 tabular-nums">
                            {formatCurrency(unitPrice)} c/u
                            {isWholesaleApplied && (
                              <span className="text-orange-700 font-semibold ml-1">
                                (Mayorista)
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Wholesale threshold helper */}
                  {purchaseMode === 'mayor' && !isWholesaleApplied && (
                    <div className="flex items-center justify-between gap-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2 text-xs text-orange-800">
                      <span>
                        Faltan <strong className="tabular-nums">{missingForWholesale}</strong> uds
                        para precio mayorista ({formatCurrency(product.precioMayor)}).
                      </span>
                      {product.cantidadDisponible >= product.minMayor && (
                        <button
                          type="button"
                          onClick={() => adjustCartItemToWholesaleMin(product.id)}
                          className="font-semibold underline hover:text-orange-950 whitespace-nowrap shrink-0"
                        >
                          Ajustar a {product.minMayor}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Checkout Form */}
        {cart.length > 0 && (
          <form
            onSubmit={handleCheckout}
            className="border-t border-slate-200 bg-slate-50 px-6 py-4 space-y-4"
          >
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (precio detal)</span>
                <span className="tabular-nums font-medium">
                  {formatCurrency(stats.cartTotals.subtotalSinDescuento)}
                </span>
              </div>
              {stats.cartTotals.descuentoMayorista > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Ahorro por compra al por mayor</span>
                  <span className="tabular-nums">
                    -{formatCurrency(stats.cartTotals.descuentoMayorista)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total estimado</span>
                <span className="tabular-nums font-display text-lg">
                  {formatCurrency(stats.cartTotals.total)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cart-cliente"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Cliente (ficticio)
                </label>
                <input
                  id="cart-cliente"
                  type="text"
                  required
                  value={cliente}
                  onChange={(e) => setCliente(e.target.value)}
                  placeholder="Ej. María Gómez (Demo)"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label
                  htmlFor="cart-nota"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nota del pedido (opcional)
                </label>
                <input
                  id="cart-nota"
                  type="text"
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  placeholder="Ej. Entrega en mostrador"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearCart}
                className="px-3.5 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 whitespace-nowrap"
              >
                Vaciar
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar pedido simulado</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500 text-center">
              Simulación académica: al confirmar se descontará el inventario automáticamente y se
              generará un comprobante ficticio.
            </p>
          </form>
        )}
      </aside>
    </div>
  );
};
