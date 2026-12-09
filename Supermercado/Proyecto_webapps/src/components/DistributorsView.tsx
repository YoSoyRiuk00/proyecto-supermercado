import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPinned,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Truck,
  UserCheck,
  AlertTriangle,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DeliveryStatus, Distributor } from '../types';

const DELIVERY_STATUSES: DeliveryStatus[] = [
  'En ruta',
  'Entregado',
  'Programado',
  'Retrasado',
];

const EMPTY_DISTRIBUTOR: Omit<Distributor, 'id'> = {
  empresa: '',
  responsable: '',
  telefono: '',
  zona: '',
  productosDistribuidos: '',
  estadoEntrega: 'Programado',
};

export const DistributorsView: React.FC = () => {
  const {
    distributors,
    addDistributor,
    updateDistributor,
    updateDistributorStatus,
    deleteDistributor,
  } = useStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | 'Todos'>('Todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Distributor, 'id'>>(EMPTY_DISTRIBUTOR);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return distributors.filter((d) => {
      if (statusFilter !== 'Todos' && d.estadoEntrega !== statusFilter) return false;
      if (!q) return true;
      return (
        d.empresa.toLowerCase().includes(q) ||
        d.responsable.toLowerCase().includes(q) ||
        d.zona.toLowerCase().includes(q) ||
        d.productosDistribuidos.toLowerCase().includes(q)
      );
    });
  }, [distributors, search, statusFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_DISTRIBUTOR);
    setModalOpen(true);
  };

  const openEdit = (d: Distributor) => {
    setEditingId(d.id);
    setForm({
      empresa: d.empresa,
      responsable: d.responsable,
      telefono: d.telefono,
      zona: d.zona,
      productosDistribuidos: d.productosDistribuidos,
      estadoEntrega: d.estadoEntrega,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateDistributor(editingId, form);
    } else {
      addDistributor(form);
    }
    setModalOpen(false);
  };

  const renderStatusLabel = (status: DeliveryStatus) => {
    switch (status) {
      case 'Entregado':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Entregado</span>
          </span>
        );
      case 'En ruta':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-700">
            <Truck className="w-3.5 h-3.5" />
            <span>En ruta</span>
          </span>
        );
      case 'Programado':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <Clock className="w-3.5 h-3.5" />
            <span>Programado</span>
          </span>
        );
      case 'Retrasado':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Retrasado</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar distribuidor, responsable o zona..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as DeliveryStatus | 'Todos')}
            className="text-xs font-medium bg-white border border-slate-200 rounded-lg px-3 py-2.5 text-slate-700 focus:outline-none focus:border-emerald-600"
            aria-label="Filtrar por estado de entrega"
          >
            <option value="Todos">Todos los estados ({distributors.length})</option>
            {DELIVERY_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo distribuidor</span>
        </button>
      </div>

      {/* Distributors Mobile Cards */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            No hay distribuidores que coincidan con el filtro aplicado.
          </div>
        ) : (
          filtered.map((dist) => (
            <article
              key={dist.id}
              className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm text-slate-900">
                    {dist.empresa}
                  </h3>
                  <div className="mt-1">{renderStatusLabel(dist.estadoEntrega)}</div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(dist)}
                    className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg"
                    aria-label={`Editar ${dist.empresa}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(dist.id)}
                    className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                    aria-label={`Eliminar ${dist.empresa}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <dl className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <dd className="text-slate-800 font-medium">{dist.responsable}</dd>
                  <span aria-hidden="true">·</span>
                  <dd className="font-mono text-slate-500">{dist.telefono}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <MapPinned className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <dd>{dist.zona}</dd>
                </div>
                <p className="text-slate-600 pt-1">{dist.productosDistribuidos}</p>
              </dl>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">Estado de entrega:</span>
                <select
                  value={dist.estadoEntrega}
                  onChange={(e) =>
                    updateDistributorStatus(dist.id, e.target.value as DeliveryStatus)
                  }
                  aria-label={`Cambiar estado de entrega de ${dist.empresa}`}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:border-emerald-600"
                >
                  {DELIVERY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Distributors Desktop Table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Empresa distribuidora</th>
                <th className="py-3 px-4 font-semibold">Responsable y contacto</th>
                <th className="py-3 px-4 font-semibold">Zona de distribución</th>
                <th className="py-3 px-4 font-semibold">Productos distribuidos</th>
                <th className="py-3 px-4 font-semibold">Estado de entrega</th>
                <th className="py-3 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-slate-500">
                    No hay distribuidores que coincidan con el filtro aplicado.
                  </td>
                </tr>
              ) : (
                filtered.map((dist) => (
                  <tr key={dist.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-display font-semibold text-slate-900">
                      {dist.empresa}
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-800 font-medium">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>{dist.responsable}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 font-mono mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{dist.telefono}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <MapPinned className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>{dist.zona}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-xs">
                      {dist.productosDistribuidos}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="space-y-1.5">
                        {renderStatusLabel(dist.estadoEntrega)}
                        <div>
                          <select
                            value={dist.estadoEntrega}
                            onChange={(e) =>
                              updateDistributorStatus(dist.id, e.target.value as DeliveryStatus)
                            }
                            aria-label={`Cambiar estado de entrega de ${dist.empresa}`}
                            className="text-xs bg-slate-50 border border-slate-200 rounded px-2 py-1 text-slate-700 focus:outline-none focus:border-emerald-600"
                          >
                            {DELIVERY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(dist)}
                          className="p-2 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg"
                          aria-label={`Editar ${dist.empresa}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(dist.id)}
                          className="p-2 text-slate-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                          aria-label={`Eliminar ${dist.empresa}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-display font-bold text-base text-slate-900">
                {editingId ? 'Editar distribuidor' : 'Nuevo distribuidor ficticio'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre de la empresa
                </label>
                <input
                  type="text"
                  required
                  value={form.empresa}
                  onChange={(e) => setForm({ ...form, empresa: e.target.value })}
                  placeholder="Ej. Transporte Rápido Central"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Responsable
                  </label>
                  <input
                    type="text"
                    required
                    value={form.responsable}
                    onChange={(e) => setForm({ ...form, responsable: e.target.value })}
                    placeholder="Ej. Marcos Díaz"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teléfono ficticio
                  </label>
                  <input
                    type="text"
                    required
                    value={form.telefono}
                    onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                    placeholder="+58 414-555-0000"
                    className="w-full px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Zona de distribución
                </label>
                <input
                  type="text"
                  required
                  value={form.zona}
                  onChange={(e) => setForm({ ...form, zona: e.target.value })}
                  placeholder="Ej. Zona Norte y Centro"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Productos distribuidos
                </label>
                <input
                  type="text"
                  required
                  value={form.productosDistribuidos}
                  onChange={(e) => setForm({ ...form, productosDistribuidos: e.target.value })}
                  placeholder="Ej. Bebidas, lácteos y abarrotes"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estado de entrega
                </label>
                <select
                  value={form.estadoEntrega}
                  onChange={(e) =>
                    setForm({ ...form, estadoEntrega: e.target.value as DeliveryStatus })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-600"
                >
                  {DELIVERY_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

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
                  {editingId ? 'Guardar cambios' : 'Agregar distribuidor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 max-w-sm w-full p-5 shadow-xl">
            <h3 className="font-display font-bold text-base text-slate-900">
              ¿Eliminar distribuidor?
            </h3>
            <p className="text-sm text-slate-600 mt-1.5">
              Se removerá este registro logístico de la base de datos de demostración.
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
                  deleteDistributor(confirmDeleteId);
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
