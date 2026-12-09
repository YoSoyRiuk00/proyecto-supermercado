import React from 'react';
import { CheckCircle2, Printer, Store, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatCurrency, formatDateTime } from '../utils/format';

export const ReceiptModal: React.FC = () => {
  const { receiptOrder, setReceiptOrder } = useStore();

  if (!receiptOrder) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Top Modal Controls (hidden on print) */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-emerald-50/70">
          <div className="flex items-center gap-2.5 text-emerald-800">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="font-display font-bold text-sm">
              Pedido confirmado y registrado
            </span>
          </div>
          <button
            type="button"
            onClick={() => setReceiptOrder(null)}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
            aria-label="Cerrar comprobante"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Body */}
        <div id="printable-receipt" className="p-4 sm:p-6 overflow-y-auto space-y-5 text-sm">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-dashed border-slate-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">
                  Supermercado Digital
                </h3>
                <p className="text-xs text-slate-500">
                  Comprobante de Compra Ficticio · Demostración Escolar
                </p>
              </div>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-slate-500">Número de pedido</p>
              <p className="font-mono font-bold text-base text-emerald-700">
                {receiptOrder.numeroPedido}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <dt className="text-slate-500">Fecha y hora</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                {formatDateTime(receiptOrder.fecha)}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Cliente (ficticio)</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">{receiptOrder.cliente}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Modalidad de compra</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">
                {receiptOrder.tipoCompra === 'mayor' ? 'Al por mayor' : 'Al detal'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Estado del pedido</dt>
              <dd className="font-semibold text-emerald-700 mt-0.5">{receiptOrder.estado}</dd>
            </div>
          </dl>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[340px]">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Producto</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Cant.</th>
                  <th className="py-2.5 px-3 font-semibold text-right">P. Unit.</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receiptOrder.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-slate-900">{item.nombre}</p>
                      <p className="text-[11px] text-slate-500 font-mono">
                        {item.codigo}
                        {item.esMayorista ? ' · Tarifa mayorista' : ''}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {item.cantidad}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-700">
                      {formatCurrency(item.precioUnitarioAplicado)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatCurrency(item.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="space-y-1.5 text-xs pt-2 border-t border-dashed border-slate-300">
            <div className="flex justify-between text-slate-600">
              <span>Artículos totales</span>
              <span className="font-mono tabular-nums">{receiptOrder.cantidadTotal} uds</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Valor base al detal</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(receiptOrder.subtotalSinDescuento)}
              </span>
            </div>
            {receiptOrder.descuentoMayorista > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Descuento por compra mayorista</span>
                <span className="font-mono tabular-nums">
                  -{formatCurrency(receiptOrder.descuentoMayorista)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total simulado</span>
              <span className="font-display tabular-nums text-lg text-emerald-700">
                {formatCurrency(receiptOrder.total)}
              </span>
            </div>
          </div>

          {receiptOrder.nota && (
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
              <strong className="text-slate-800">Nota:</strong> {receiptOrder.nota}
            </p>
          )}

          <p className="text-[11px] text-slate-500 text-center pt-2 border-t border-slate-100">
            Documento ficticio para demostración escolar de la asignatura Avance Tecnológico. Sin
            validez fiscal ni cobros reales.
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir comprobante</span>
          </button>
          <button
            type="button"
            onClick={() => setReceiptOrder(null)}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 rounded-lg hover:bg-emerald-700"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
