export type ProductCategory =
  | 'cuerdas'
  | 'electricos'
  | 'estudio'
  | 'teclas-percusion';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  priceCents: number;
  stock: number;
  lotCode: string;
  origin: string;
  shortDesc: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  photoCreditName: string;
  photoCreditUrl: string;
  photoLicense: string;
  specs: ProductSpec[];
  featured: boolean;
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  createdAt: string;
}

export type OrderStatus =
  | 'pagado'
  | 'calibracion'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productSlug: string;
  productName: string;
  productImage: string;
  quantity: number;
  unitPriceCents: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  shippingCity: string;
  shippingNotes: string;
  shippingMethod: 'asegurado' | 'express';
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  couponCode: string | null;
  paymentBrand: string;
  paymentLast4: string;
  paymentRef: string;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface SimulatedEmail {
  id: number;
  recipientEmail: string;
  recipientName: string;
  subject: string;
  category: 'bienvenida' | 'confirmacion_compra' | 'estado_pedido';
  relatedOrderNumber: string | null;
  bodyHtml: string;
  createdAt: string;
}

export interface TelemetryEvent {
  id: number;
  eventType: string;
  level: 'info' | 'warn' | 'error';
  service: 'supabase-sql' | 'clerk-auth' | 'stripe-pay' | 'resend-mail' | 'r2-storage' | 'posthog';
  summary: string;
  metadataJson: string;
  createdAt: string;
}
