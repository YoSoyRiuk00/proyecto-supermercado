import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_DISTRIBUTORS,
  SEED_MOVEMENTS,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_SUPPLIERS,
} from '../data/seedData';
import {
  AppSection,
  CartItem,
  DeliveryStatus,
  Distributor,
  InventoryMovement,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  PurchaseMode,
  StoreState,
  Supplier,
} from '../types';
import { getUnitPrice } from '../utils/format';

const STORAGE_KEY = 'supermercado_digital_store_v1';

interface ToastNotice {
  id: number;
  message: string;
  tone: 'success' | 'warning' | 'error' | 'info';
}

interface StoreContextValue {
  activeSection: AppSection;
  setActiveSection: (section: AppSection) => void;
  products: Product[];
  suppliers: Supplier[];
  distributors: Distributor[];
  orders: Order[];
  movements: InventoryMovement[];
  cart: CartItem[];
  purchaseMode: PurchaseMode;
  setPurchaseMode: (mode: PurchaseMode) => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  receiptOrder: Order | null;
  setReceiptOrder: (order: Order | null) => void;
  toast: ToastNotice | null;
  notify: (message: string, tone?: ToastNotice['tone']) => void;

  // Cart actions
  addToCart: (productId: string, cantidad?: number) => void;
  updateCartQty: (productId: string, cantidad: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  adjustCartItemToWholesaleMin: (productId: string) => void;
  confirmOrder: (cliente: string, nota?: string) => { ok: boolean; order?: Order; error?: string };

  // Product actions
  addProduct: (product: Omit<Product, 'id' | 'estado'>) => void;
  updateProduct: (id: string, updates: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;

  // Inventory actions
  adjustInventory: (
    productId: string,
    mode: 'Entrada' | 'Salida' | 'Fijar',
    cantidad: number,
    motivo: string
  ) => { ok: boolean; error?: string };

  // Supplier actions
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  updateSupplier: (id: string, updates: Partial<Omit<Supplier, 'id'>>) => void;
  deleteSupplier: (id: string) => void;

  // Distributor actions
  addDistributor: (distributor: Omit<Distributor, 'id'>) => void;
  updateDistributor: (id: string, updates: Partial<Omit<Distributor, 'id'>>) => void;
  updateDistributorStatus: (id: string, estadoEntrega: DeliveryStatus) => void;
  deleteDistributor: (id: string) => void;

  // Order actions
  updateOrderStatus: (id: string, estado: OrderStatus) => void;

  // Reset demo data
  resetDemoData: () => void;

  // Computed metrics
  stats: {
    availableProductsCount: number;
    totalProductsCount: number;
    lowStockProducts: Product[];
    outOfStockProducts: Product[];
    suppliersCount: number;
    distributorsCount: number;
    ordersCount: number;
    totalSimulatedSales: number;
    cartCount: number;
    cartTotals: {
      itemsCount: number;
      subtotalSinDescuento: number;
      descuentoMayorista: number;
      total: number;
      itemsBelowWholesaleMin: number;
    };
  };
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function getInitialState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      if (
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.suppliers) &&
        Array.isArray(parsed.distributors) &&
        Array.isArray(parsed.orders)
      ) {
        return {
          products: parsed.products,
          suppliers: parsed.suppliers,
          distributors: parsed.distributors,
          orders: parsed.orders,
          movements: Array.isArray(parsed.movements) ? parsed.movements : SEED_MOVEMENTS,
          cart: Array.isArray(parsed.cart) ? parsed.cart : [],
          purchaseMode: parsed.purchaseMode === 'mayor' ? 'mayor' : 'detal',
        };
      }
    }
  } catch {
    // Fallback to clean seed data
  }
  return {
    products: SEED_PRODUCTS,
    suppliers: SEED_SUPPLIERS,
    distributors: SEED_DISTRIBUTORS,
    orders: SEED_ORDERS,
    movements: SEED_MOVEMENTS,
    cart: [],
    purchaseMode: 'detal',
  };
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoreState>(getInitialState);
  const [activeSection, setActiveSection] = useState<AppSection>('inicio');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state]);

  const notify = useCallback((message: string, tone: ToastNotice['tone'] = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3400);
    return () => clearTimeout(timer);
  }, [toast]);

  const setPurchaseMode = useCallback((mode: PurchaseMode) => {
    setState((prev) => ({ ...prev, purchaseMode: mode }));
  }, []);

  const addToCart = useCallback(
    (productId: string, cantidad = 1) => {
      const target = state.products.find((p) => p.id === productId);
      if (!target) return;
      if (target.cantidadDisponible <= 0) {
        notify(`${target.nombre} está agotado actualmente.`, 'warning');
        return;
      }

      const existing = state.cart.find((c) => c.productId === productId);
      const currentQty = existing ? existing.cantidad : 0;
      const desiredQty = currentQty + Math.max(1, cantidad);
      const clampedQty = Math.min(desiredQty, target.cantidadDisponible);

      if (currentQty >= target.cantidadDisponible) {
        notify(`Ya tienes el máximo disponible (${target.cantidadDisponible}) de ${target.nombre} en el carrito.`, 'warning');
        return;
      }

      setState((prev) => {
        const exists = prev.cart.some((c) => c.productId === productId);
        const nextCart = exists
          ? prev.cart.map((c) => (c.productId === productId ? { ...c, cantidad: clampedQty } : c))
          : [...prev.cart, { productId, cantidad: clampedQty }];
        return { ...prev, cart: nextCart };
      });

      notify(`Agregado al carrito: ${target.nombre}`);
    },
    [state.products, state.cart, notify]
  );

  const updateCartQty = useCallback(
    (productId: string, cantidad: number) => {
      const target = state.products.find((p) => p.id === productId);
      if (!target) return;
      if (cantidad <= 0) {
        setState((prev) => ({
          ...prev,
          cart: prev.cart.filter((c) => c.productId !== productId),
        }));
        return;
      }
      const clamped = Math.min(cantidad, Math.max(0, target.cantidadDisponible));
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((c) => (c.productId === productId ? { ...c, cantidad: clamped } : c)),
      }));
    },
    [state.products]
  );

  const removeFromCart = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.productId !== productId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const adjustCartItemToWholesaleMin = useCallback(
    (productId: string) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      if (product.cantidadDisponible < product.minMayor) {
        notify(
          `Stock insuficiente para mínimo mayorista (${product.minMayor} uds). Disponible: ${product.cantidadDisponible}.`,
          'warning'
        );
        return;
      }
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((c) =>
          c.productId === productId ? { ...c, cantidad: product.minMayor } : c
        ),
      }));
      notify(`Cantidad ajustada al mínimo mayorista (${product.minMayor} uds) para ${product.nombre}.`);
    },
    [state.products, notify]
  );

  const confirmOrder = useCallback(
    (cliente: string, nota?: string): { ok: boolean; order?: Order; error?: string } => {
      if (state.cart.length === 0) {
        return { ok: false, error: 'El carrito está vacío.' };
      }

      // Verify stock availability
      for (const item of state.cart) {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod) {
          return { ok: false, error: 'Uno de los productos del carrito ya no existe.' };
        }
        if (item.cantidad > prod.cantidadDisponible) {
          return {
            ok: false,
            error: `Stock insuficiente para "${prod.nombre}". Disponible: ${prod.cantidadDisponible}.`,
          };
        }
      }

      const nowIso = new Date().toISOString();
      const nextNum = state.orders.length + 1;
      const numeroPedido = `PED-2026-${String(nextNum).padStart(4, '0')}`;

      const orderItems: OrderItem[] = [];
      let cantidadTotal = 0;
      let subtotalSinDescuento = 0;
      let total = 0;

      const newMovements: InventoryMovement[] = [];
      const updatedProducts = state.products.map((prod) => {
        const cartItem = state.cart.find((c) => c.productId === prod.id);
        if (!cartItem) return prod;

        const { unitPrice, isWholesaleApplied } = getUnitPrice(
          prod.precioDetal,
          prod.precioMayor,
          prod.minMayor,
          cartItem.cantidad,
          state.purchaseMode
        );
        const lineSubtotal = Number((unitPrice * cartItem.cantidad).toFixed(2));
        const lineRetail = Number((prod.precioDetal * cartItem.cantidad).toFixed(2));

        orderItems.push({
          productId: prod.id,
          codigo: prod.codigo,
          nombre: prod.nombre,
          cantidad: cartItem.cantidad,
          precioUnitarioAplicado: unitPrice,
          precioDetalRef: prod.precioDetal,
          subtotal: lineSubtotal,
          esMayorista: isWholesaleApplied,
        });

        cantidadTotal += cartItem.cantidad;
        subtotalSinDescuento += lineRetail;
        total += lineSubtotal;

        const nextStock = Math.max(0, prod.cantidadDisponible - cartItem.cantidad);
        newMovements.push({
          id: `mov-${Date.now()}-${prod.id}`,
          fecha: nowIso,
          productId: prod.id,
          codigo: prod.codigo,
          productoNombre: prod.nombre,
          tipo: 'Venta',
          cantidad: cartItem.cantidad,
          stockAnterior: prod.cantidadDisponible,
          stockNuevo: nextStock,
          motivo: `Venta ${state.purchaseMode === 'mayor' ? 'al por mayor' : 'al detal'} · ${numeroPedido}`,
        });

        return {
          ...prod,
          cantidadDisponible: nextStock,
          estado: nextStock > 0 ? ('Disponible' as const) : ('Agotado' as const),
        };
      });

      const roundedSubtotal = Number(subtotalSinDescuento.toFixed(2));
      const roundedTotal = Number(total.toFixed(2));
      const descuentoMayorista = Number(Math.max(0, roundedSubtotal - roundedTotal).toFixed(2));

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        numeroPedido,
        fecha: nowIso,
        cliente: cliente.trim() || 'Cliente de Demostración',
        items: orderItems,
        cantidadTotal,
        subtotalSinDescuento: roundedSubtotal,
        descuentoMayorista,
        total: roundedTotal,
        tipoCompra: state.purchaseMode,
        estado: 'Procesando',
        nota: nota?.trim() || undefined,
      };

      setState((prev) => ({
        ...prev,
        products: updatedProducts,
        orders: [newOrder, ...prev.orders],
        movements: [...newMovements, ...prev.movements],
        cart: [],
      }));

      setIsCartOpen(false);
      setReceiptOrder(newOrder);
      notify(`Pedido ${numeroPedido} confirmado e inventario actualizado.`);
      return { ok: true, order: newOrder };
    },
    [state.cart, state.products, state.orders.length, state.purchaseMode, notify]
  );

  // Products CRUD
  const addProduct = useCallback(
    (product: Omit<Product, 'id' | 'estado'>) => {
      const nextStock = Math.max(0, Math.floor(product.cantidadDisponible));
      const newProduct: Product = {
        ...product,
        id: `prod-${Date.now()}`,
        cantidadDisponible: nextStock,
        estado: nextStock > 0 ? 'Disponible' : 'Agotado',
      };
      setState((prev) => ({
        ...prev,
        products: [newProduct, ...prev.products],
      }));
      notify(`Producto "${newProduct.nombre}" agregado al catálogo.`);
    },
    [notify]
  );

  const updateProduct = useCallback(
    (id: string, updates: Partial<Omit<Product, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => {
          if (p.id !== id) return p;
          const merged = { ...p, ...updates };
          const stock = Math.max(0, Math.floor(merged.cantidadDisponible));
          return {
            ...merged,
            cantidadDisponible: stock,
            estado: stock > 0 ? 'Disponible' : 'Agotado',
          };
        }),
      }));
      notify('Producto actualizado correctamente.');
    },
    [notify]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
        cart: prev.cart.filter((c) => c.productId !== id),
      }));
      notify('Producto eliminado del catálogo.', 'info');
    },
    [notify]
  );

  // Inventory adjustments
  const adjustInventory = useCallback(
    (
      productId: string,
      mode: 'Entrada' | 'Salida' | 'Fijar',
      cantidad: number,
      motivo: string
    ): { ok: boolean; error?: string } => {
      const prod = state.products.find((p) => p.id === productId);
      if (!prod) return { ok: false, error: 'Producto no encontrado.' };
      if (cantidad < 0 || Number.isNaN(cantidad)) {
        return { ok: false, error: 'Ingresa una cantidad válida.' };
      }

      const prevStock = prod.cantidadDisponible;
      let nextStock = prevStock;
      let movementType: 'Entrada' | 'Salida' = 'Entrada';
      let delta = cantidad;

      if (mode === 'Entrada') {
        if (cantidad <= 0) return { ok: false, error: 'La entrada debe ser mayor a 0.' };
        nextStock = prevStock + cantidad;
        movementType = 'Entrada';
      } else if (mode === 'Salida') {
        if (cantidad <= 0) return { ok: false, error: 'La salida debe ser mayor a 0.' };
        if (cantidad > prevStock) {
          return {
            ok: false,
            error: `No puedes retirar ${cantidad} uds; el stock actual es ${prevStock}.`,
          };
        }
        nextStock = prevStock - cantidad;
        movementType = 'Salida';
      } else {
        nextStock = Math.max(0, Math.floor(cantidad));
        movementType = nextStock >= prevStock ? 'Entrada' : 'Salida';
        delta = Math.abs(nextStock - prevStock);
      }

      const movement: InventoryMovement = {
        id: `mov-${Date.now()}`,
        fecha: new Date().toISOString(),
        productId: prod.id,
        codigo: prod.codigo,
        productoNombre: prod.nombre,
        tipo: movementType,
        cantidad: delta,
        stockAnterior: prevStock,
        stockNuevo: nextStock,
        motivo: motivo.trim() || `Ajuste manual (${mode})`,
      };

      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? {
                ...p,
                cantidadDisponible: nextStock,
                estado: nextStock > 0 ? 'Disponible' : 'Agotado',
              }
            : p
        ),
        movements: [movement, ...prev.movements],
      }));

      notify(`Inventario actualizado: ${prod.nombre} (${nextStock} ${prod.unidad}).`);
      return { ok: true };
    },
    [state.products, notify]
  );

  // Suppliers CRUD
  const addSupplier = useCallback(
    (supplier: Omit<Supplier, 'id'>) => {
      const created: Supplier = { ...supplier, id: `sup-${Date.now()}` };
      setState((prev) => ({ ...prev, suppliers: [created, ...prev.suppliers] }));
      notify(`Proveedor "${created.empresa}" registrado.`);
    },
    [notify]
  );

  const updateSupplier = useCallback(
    (id: string, updates: Partial<Omit<Supplier, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        suppliers: prev.suppliers.map((s) => (s.id === id ? { ...s, ...updates } : s)),
      }));
      notify('Proveedor actualizado.');
    },
    [notify]
  );

  const deleteSupplier = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        suppliers: prev.suppliers.filter((s) => s.id !== id),
      }));
      notify('Proveedor eliminado.', 'info');
    },
    [notify]
  );

  // Distributors CRUD
  const addDistributor = useCallback(
    (distributor: Omit<Distributor, 'id'>) => {
      const created: Distributor = { ...distributor, id: `dist-${Date.now()}` };
      setState((prev) => ({ ...prev, distributors: [created, ...prev.distributors] }));
      notify(`Distribuidor "${created.empresa}" agregado.`);
    },
    [notify]
  );

  const updateDistributor = useCallback(
    (id: string, updates: Partial<Omit<Distributor, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        distributors: prev.distributors.map((d) => (d.id === id ? { ...d, ...updates } : d)),
      }));
      notify('Distribuidor actualizado.');
    },
    [notify]
  );

  const updateDistributorStatus = useCallback(
    (id: string, estadoEntrega: DeliveryStatus) => {
      setState((prev) => ({
        ...prev,
        distributors: prev.distributors.map((d) =>
          d.id === id ? { ...d, estadoEntrega } : d
        ),
      }));
      notify(`Estado de entrega cambiado a "${estadoEntrega}".`);
    },
    [notify]
  );

  const deleteDistributor = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        distributors: prev.distributors.filter((d) => d.id !== id),
      }));
      notify('Distribuidor eliminado.', 'info');
    },
    [notify]
  );

  // Orders
  const updateOrderStatus = useCallback(
    (id: string, estado: OrderStatus) => {
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === id ? { ...o, estado } : o)),
      }));
      notify(`Estado del pedido actualizado a "${estado}".`);
    },
    [notify]
  );

  // Reset Demo Data
  const resetDemoData = useCallback(() => {
    const fresh: StoreState = {
      products: SEED_PRODUCTS,
      suppliers: SEED_SUPPLIERS,
      distributors: SEED_DISTRIBUTORS,
      orders: SEED_ORDERS,
      movements: SEED_MOVEMENTS,
      cart: [],
      purchaseMode: 'detal',
    };
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    notify('Datos de demostración restaurados a su estado original.', 'info');
  }, [notify]);

  const stats = useMemo(() => {
    const availableProductsCount = state.products.filter((p) => p.cantidadDisponible > 0).length;
    const lowStockProducts = state.products.filter(
      (p) => p.cantidadDisponible > 0 && p.cantidadDisponible <= 10
    );
    const outOfStockProducts = state.products.filter((p) => p.cantidadDisponible === 0);
    const totalSimulatedSales = Number(
      state.orders
        .filter((o) => o.estado !== 'Cancelado')
        .reduce((sum, o) => sum + o.total, 0)
        .toFixed(2)
    );

    let itemsCount = 0;
    let subtotalSinDescuento = 0;
    let total = 0;
    let itemsBelowWholesaleMin = 0;

    for (const item of state.cart) {
      const prod = state.products.find((p) => p.id === item.productId);
      if (!prod) continue;
      itemsCount += item.cantidad;
      subtotalSinDescuento += prod.precioDetal * item.cantidad;
      const { unitPrice, isWholesaleApplied } = getUnitPrice(
        prod.precioDetal,
        prod.precioMayor,
        prod.minMayor,
        item.cantidad,
        state.purchaseMode
      );
      total += unitPrice * item.cantidad;
      if (state.purchaseMode === 'mayor' && !isWholesaleApplied) {
        itemsBelowWholesaleMin += 1;
      }
    }

    const roundedSubtotal = Number(subtotalSinDescuento.toFixed(2));
    const roundedTotal = Number(total.toFixed(2));

    return {
      availableProductsCount,
      totalProductsCount: state.products.length,
      lowStockProducts,
      outOfStockProducts,
      suppliersCount: state.suppliers.length,
      distributorsCount: state.distributors.length,
      ordersCount: state.orders.length,
      totalSimulatedSales,
      cartCount: itemsCount,
      cartTotals: {
        itemsCount,
        subtotalSinDescuento: roundedSubtotal,
        descuentoMayorista: Number(Math.max(0, roundedSubtotal - roundedTotal).toFixed(2)),
        total: roundedTotal,
        itemsBelowWholesaleMin,
      },
    };
  }, [state]);

  const value: StoreContextValue = {
    activeSection,
    setActiveSection,
    products: state.products,
    suppliers: state.suppliers,
    distributors: state.distributors,
    orders: state.orders,
    movements: state.movements,
    cart: state.cart,
    purchaseMode: state.purchaseMode,
    setPurchaseMode,
    isCartOpen,
    setIsCartOpen,
    receiptOrder,
    setReceiptOrder,
    toast,
    notify,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    adjustCartItemToWholesaleMin,
    confirmOrder,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustInventory,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    addDistributor,
    updateDistributor,
    updateDistributorStatus,
    deleteDistributor,
    updateOrderStatus,
    resetDemoData,
    stats,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore debe utilizarse dentro de StoreProvider');
  }
  return ctx;
}
