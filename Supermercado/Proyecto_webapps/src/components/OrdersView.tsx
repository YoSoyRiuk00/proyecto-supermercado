import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  PackageCheck,
  Search,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus, PurchaseMode } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';

const ORDER_STATUSES: OrderStatus[] = [
  'Pendiente',
  'Procesando',
  'Entregado',
  'Cancelado',
];

export const OrdersView: React.FC = () => {
  const { orders, updateOrderStatus, setReceiptOrder } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'Todos'>('Todos');
  const [typeFilter, setTypeFilter] = useState<PurchaseMode | 'todos'>('todos');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      if (statusFilter !== 'Todos' && ord.estado !== statusFilter) return false;
      if (typeFilter !== 'todos' && ord.tipoCompra !== typeFilter) return false;
      if (!q) return true;
      return (
        ord.numeroPedido.toLowerCase().includes(q) ||
        ord.cliente.toLowerCase().includes(q) ||
        ord.items.some((i) => i.nombre.toLowerCase().includes(q))
      );
    });
  }, [orders, search, statusFilter, typeFilter]);

  const totalActiveSales = useMemo(
    () =>
      filteredOrders
        .filter((o) => o.estado !== 'Cancelado')
        .reduce((sum, o) => sum + o.total, 0),
    [filteredOrders]
  );

  const renderStatusIconText = (status: OrderStatus) => {
    switch (status) {
      case 'Entregado':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Entregado</span>
          </span>
        );
      case 'Procesando':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700">
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Procesando</span>
          </span>
        );
      case 'Pendiente':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Clock className="w-3.5 h-3.5" />
            <span>Pendiente</span>
          </span>
        );
      case 'Cancelado':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
            <XCircle className="w-3.5 h-3.5" />
            <span>Cancelado</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters & Summary */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por número de pedido, cliente o producto..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'Todos')}
              className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:border-emerald-600"
              aria-label="Filtrar por estado"
            >
              <option value="Todos">Todos los estados</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as PurchaseMode | 'todos')}
              className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-3 py-2 text-slate-700 focus:outline-none focus:border-emerald-600"
              aria-label="Filtrar por tipo de compra"
            >
              <option value="todos">Detal y Mayorista</option>
              <option value="detal">Solo Al detal</option>
              <option value="mayor">Solo Al por mayor</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
          <span className="tabular-nums">
            Mostrando <strong className="text-slate-900">{filteredOrders.length}</strong> pedidos
          </span>
          <span className="tabular-nums">
            Total en ventas activas filtradas:{' '}
            <strong className="text-emerald-700 font-bold">
              {formatCurrency(totalActiveSales)}
            </strong>
          </span>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
          <p className="font-display font-bold text-base text-slate-900">
            No se encontraron pedidos
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Prueba quitando los filtros o realiza un nuevo pedido desde el catálogo.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards */}
          <div className="md:hidden space-y-3">
            {filteredOrders.map((ord) => (
              <article
                key={ord.id}
                className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-mono font-bold text-xs text-emerald-700">
                      {ord.numeroPedido}
                    </p>
                    <h4 className="font-display font-bold text-sm text-slate-900 mt-0.5">
                      {ord.cliente}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">{formatDateTime(ord.fecha)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums font-bold text-base text-slate-900">
                      {formatCurrency(ord.total)}
                    </p>
                    <p
                      className={`text-[11px] font-semibold mt-0.5 ${
                        ord.tipoCompra === 'mayor' ? 'text-orange-700' : 'text-slate-600'
                      }`}
                    >
                      {ord.tipoCompra === 'mayor' ? 'Al por mayor' : 'Al detal'} ·{' '}
                      <span className="tabular-nums">{ord.cantidadTotal} uds</span>
                    </p>
                  </div>
                </div>

                <ul className="space-y-1 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  {ord.items.map((item) => (
                    <li key={item.productId} className="flex justify-between gap-2">
                      <span className="truncate">
                        <span className="font-mono text-slate-500 mr-1.5 tabular-nums">
                          {item.cantidad}x
                        </span>
                        {item.nombre}
                      </span>
                      <span className="font-mono tabular-nums text-slate-800 shrink-0">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {renderStatusIconText(ord.estado)}
                    <select
                      value={ord.estado}
                      onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                      aria-label={`Cambiar estado del pedido ${ord.numeroPedido}`}
                      className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 focus:outline-none focus:border-emerald-600"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReceiptOrder(ord)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Ver recibo</span>
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Número y fecha</th>
                    <th className="py-3 px-4 font-semibold">Cliente y productos</th>
                    <th className="py-3 px-4 font-semibold">Tipo</th>
                    <th className="py-3 px-4 font-semibold text-right">Cantidad</th>
                    <th className="py-3 px-4 font-semibold text-right">Total</th>
                    <th className="py-3 px-4 font-semibold">Estado del pedido</th>
                    <th className="py-3 px-4 font-semibold text-right">Comprobante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-slate-50/70 align-top">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-mono font-bold text-xs text-emerald-700">
                          {ord.numeroPedido}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{formatDateTime(ord.fecha)}</p>
                      </td>
                      <td className="py-3.5 px-4 min-w-[220px]">
                        <p className="font-semibold text-slate-900 text-xs">{ord.cliente}</p>
                        <ul className="mt-1 space-y-0.5 text-xs text-slate-600">
                          {ord.items.map((item) => (
                            <li key={item.productId} className="truncate max-w-xs">
                              <span className="font-mono text-slate-500 mr-1 tabular-nums">
                                {item.cantidad}x
                              </span>
                              {item.nombre}
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <span
                          className={`font-semibold ${
                            ord.tipoCompra === 'mayor' ? 'text-orange-700' : 'text-slate-700'
                          }`}
                        >
                          {ord.tipoCompra === 'mayor' ? 'Al por mayor' : 'Al detal'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                        {ord.cantidadTotal} uds
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900 whitespace-nowrap">
                        {formatCurrency(ord.total)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="space-y-1.5">
                          {renderStatusIconText(ord.estado)}
                          <div>
                            <select
                              value={ord.estado}
                              onChange={(e) =>
                                updateOrderStatus(ord.id, e.target.value as OrderStatus)
                              }
                              aria-label={`Cambiar estado del pedido ${ord.numeroPedido}`}
                              className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none focus:border-emerald-600"
                            >
                              {ORDER_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setReceiptOrder(ord)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Ver recibo</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
