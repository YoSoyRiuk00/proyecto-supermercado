export type ProductCategory =
  | 'Frutas y verduras'
  | 'Carnes y embutidos'
  | 'Bebidas'
  | 'Lácteos'
  | 'Limpieza'
  | 'Higiene personal'
  | 'Alimentos enlatados'
  | 'Panadería y dulces';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Frutas y verduras',
  'Carnes y embutidos',
  'Bebidas',
  'Lácteos',
  'Limpieza',
  'Higiene personal',
  'Alimentos enlatados',
  'Panadería y dulces',
];

export type ProductStatus = 'Disponible' | 'Agotado';
export type PurchaseMode = 'detal' | 'mayor';
export type OrderStatus = 'Pendiente' | 'Procesando' | 'Entregado' | 'Cancelado';
export type DeliveryStatus = 'En ruta' | 'Entregado' | 'Programado' | 'Retrasado';
export type InventoryMovementType = 'Entrada' | 'Salida' | 'Venta';

export type AppSection =
  | 'inicio'
  | 'catalogo'
  | 'inventario'
  | 'proveedores'
  | 'distribuidores'
  | 'pedidos'
  | 'admin'
  | 'acerca';

export interface Product {
  id: string;
  codigo: string;
  nombre: string;
  categoria: ProductCategory;
  descripcion: string;
  precioDetal: number;
  precioMayor: number;
  minMayor: number;
  cantidadDisponible: number;
  unidad: string;
  proveedor: string;
  estado: ProductStatus;
  visualKey: string;
  imagenUrl?: string;
}

export interface Supplier {
  id: string;
  empresa: string;
  contacto: string;
  telefono: string;
  correo: string;
  productosSuministrados: string;
  direccion: string;
}

export interface Distributor {
  id: string;
  empresa: string;
  responsable: string;
  telefono: string;
  zona: string;
  productosDistribuidos: string;
  estadoEntrega: DeliveryStatus;
}

export interface OrderItem {
  productId: string;
  codigo: string;
  nombre: string;
  cantidad: number;
  precioUnitarioAplicado: number;
  precioDetalRef: number;
  subtotal: number;
  esMayorista: boolean;
}

export interface Order {
  id: string;
  numeroPedido: string;
  fecha: string;
  cliente: string;
  items: OrderItem[];
  cantidadTotal: number;
  subtotalSinDescuento: number;
  descuentoMayorista: number;
  total: number;
  tipoCompra: PurchaseMode;
  estado: OrderStatus;
  nota?: string;
}

export interface CartItem {
  productId: string;
  cantidad: number;
}

export interface InventoryMovement {
  id: string;
  fecha: string;
  productId: string;
  codigo: string;
  productoNombre: string;
  tipo: InventoryMovementType;
  cantidad: number;
  stockAnterior: number;
  stockNuevo: number;
  motivo: string;
}

export interface StoreState {
  products: Product[];
  suppliers: Supplier[];
  distributors: Distributor[];
  orders: Order[];
  movements: InventoryMovement[];
  cart: CartItem[];
  purchaseMode: PurchaseMode;
}
