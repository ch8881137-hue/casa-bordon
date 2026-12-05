'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Order,
  OrderStatus,
  Product,
  TelemetryEvent,
} from '@/lib/types';
import {
  categoryLabel,
  formatMoney,
  formatShortDate,
  orderStatusLabel,
} from '@/lib/format';

export function AdminGatePrompt({ isLoggedCustomer }: { isLoggedCustomer: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const enterAsAdmin = async () => {
    setBusy(true);
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'demo_admin' }),
    });
    router.refresh();
  };

  return (
    <div className="stock-card" style={{ maxWidth: '42rem', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
      <h2 style={{ fontSize: 'var(--text-title)' }}>
        {isLoggedCustomer
          ? 'Tu sesión actual es de cliente'
          : 'Sesión de administrador requerida'}
      </h2>
      <p>
        Para gestionar pedidos, subir fotos de nuevos instrumentos al bucket simulado y revisar la telemetría del servidor, cambia en un clic a la cuenta del maestro de taller.
      </p>
      <div>
        <button
          type="button"
          className="btn"
          disabled={busy}
          onClick={enterAsAdmin}
        >
          {busy ? 'Activando sesión de taller…' : 'Activar modo Administrador Demo'}
        </button>
      </div>
    </div>
  );
}

export function AdminDashboardClient({
  initialOrders,
  initialProducts,
  initialEvents,
  emailCount,
}: {
  initialOrders: Order[];
  initialProducts: Product[];
  initialEvents: TelemetryEvent[];
  emailCount: number;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<'pedidos' | 'inventario' | 'telemetria'>('pedidos');
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [statusMsg, setStatusMsg] = useState('');

  // New instrument form state
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('Casa Bordón');
  const [newCategory, setNewCategory] = useState('cuerdas');
  const [newPriceUsd, setNewPriceUsd] = useState('1290');
  const [newStock, setNewStock] = useState('3');
  const [newOrigin, setNewOrigin] = useState('Ciudad de México');
  const [newShortDesc, setNewShortDesc] = useState('');
  const [newImageUrl, setNewImageUrl] = useState(
    '/images/catalog/man-playing-an-acoustic-brazilian-guitar-violao-on-marco-zer-1920.jpg'
  );
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  let totalRevenueCents = 0;
  for (const o of orders) {
    if (o.status !== 'cancelado') {
      totalRevenueCents += o.totalCents;
    }
  }

  let totalUnitsInStock = 0;
  for (const p of products) {
    totalUnitsInStock += p.stock;
  }

  const handleOrderStatusChange = async (orderId: number, status: OrderStatus) => {
    setStatusMsg('');
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId, status }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
      setStatusMsg(
        `Orden ${data.order.orderNumber} actualizada a "${orderStatusLabel(status)}" y aviso enviado a bandeja Resend.`
      );
      router.refresh();
    }
  };

  const handleAdjustStock = async (productId: number, nextStock: number) => {
    const res = await fetch('/api/products', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, stock: Math.max(0, nextStock) }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? data.product : p))
      );
      router.refresh();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatusMsg('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setNewImageUrl(data.url);
        setStatusMsg(`Imagen subida al bucket local simulado (R2): ${data.url}`);
      } else {
        setStatusMsg(data.error || 'Error al subir archivo.');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          brand: newBrand,
          category: newCategory,
          priceUsd: Number(newPriceUsd),
          stock: Number(newStock),
          origin: newOrigin,
          shortDesc: newShortDesc,
          description: newShortDesc,
          imageUrl: newImageUrl,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setProducts((prev) => [...prev, data.product]);
        setNewName('');
        setNewShortDesc('');
        setStatusMsg(`Instrumento "${data.product.name}" publicado en catálogo.`);
        router.refresh();
      } else {
        setStatusMsg(data.error || 'No se pudo publicar el instrumento.');
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      {/* Stat Strip */}
      <div className="stat-strip">
        <div className="stat-strip__item">
          <span className="stat-strip__figure">{formatMoney(totalRevenueCents)}</span>
          <span className="stat-strip__label">Ventas confirmadas</span>
        </div>
        <div className="stat-strip__item">
          <span className="stat-strip__figure">{orders.length}</span>
          <span className="stat-strip__label">Órdenes totales</span>
        </div>
        <div className="stat-strip__item">
          <span className="stat-strip__figure">{totalUnitsInStock}</span>
          <span className="stat-strip__label">Piezas en sala ({products.length} SKU)</span>
        </div>
        <div className="stat-strip__item">
          <span className="stat-strip__figure">{emailCount}</span>
          <span className="stat-strip__label">Correos Resend emitidos</span>
        </div>
      </div>

      {statusMsg ? (
        <p
          className="field-help field-help--success"
          style={{ marginBottom: 'var(--space-md)' }}
          aria-live="polite"
        >
          {statusMsg}
        </p>
      ) : null}

      <div className="blotter-rail" role="tablist" aria-label="Secciones de taller">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pedidos'}
          className="blotter-tab"
          onClick={() => setTab('pedidos')}
        >
          Pedidos y despachos ({orders.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'inventario'}
          className="blotter-tab"
          onClick={() => setTab('inventario')}
        >
          Inventario y alta de piezas ({products.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'telemetria'}
          className="blotter-tab"
          onClick={() => setTab('telemetria')}
        >
          Estado del stack y eventos
        </button>
      </div>

      {/* Tab 1: Orders */}
      {tab === 'pedidos' ? (
        <div className="atelier-table-wrap">
          <table className="atelier-table">
            <thead>
              <tr>
                <th scope="col">Orden</th>
                <th scope="col">Cliente</th>
                <th scope="col">Piezas</th>
                <th scope="col">Total</th>
                <th scope="col">Estado actual</th>
                <th scope="col">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td data-label="Orden">
                    <Link
                      href={`/orden/${order.orderNumber}`}
                      className="link-slate num"
                      style={{ minHeight: 'auto' }}
                    >
                      {order.orderNumber}
                    </Link>
                  </td>
                  <td data-label="Cliente">
                    <div>
                      <div>{order.customerName}</div>
                      <div className="pencilled">{order.customerEmail}</div>
                    </div>
                  </td>
                  <td data-label="Piezas">
                    {order.items
                      .map((i) => `${i.productName} (x${i.quantity})`)
                      .join(', ')}
                  </td>
                  <td data-label="Total" className="num">
                    {formatMoney(order.totalCents)}
                  </td>
                  <td data-label="Estado">
                    <select
                      aria-label={`Cambiar estado de orden ${order.orderNumber}`}
                      className="field-select"
                      style={{ minHeight: '40px', maxWidth: '210px' }}
                      value={order.status}
                      onChange={(e) =>
                        handleOrderStatusChange(
                          order.id,
                          e.target.value as OrderStatus
                        )
                      }
                    >
                      <option value="pagado">Pago confirmado</option>
                      <option value="calibracion">En banco de ajuste</option>
                      <option value="enviado">En tránsito asegurado</option>
                      <option value="entregado">Entregado en sala</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </td>
                  <td data-label="Fecha">{formatShortDate(order.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Tab 2: Inventory + Create */}
      {tab === 'inventario' ? (
        <div className="checkout-grid">
          <div className="atelier-table-wrap">
            <table className="atelier-table">
              <thead>
                <tr>
                  <th scope="col">Instrumento</th>
                  <th scope="col">Familia</th>
                  <th scope="col">Precio</th>
                  <th scope="col">Stock en sala</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => (
                  <tr key={prod.id}>
                    <td data-label="Instrumento">
                      <div>
                        <Link
                          href={`/instrumento/${prod.slug}`}
                          className="link-slate"
                          style={{ minHeight: 'auto' }}
                        >
                          {prod.name}
                        </Link>
                        <div className="pencilled">{prod.sku}</div>
                      </div>
                    </td>
                    <td data-label="Familia">{categoryLabel(prod.category)}</td>
                    <td data-label="Precio" className="num">
                      {formatMoney(prod.priceCents)}
                    </td>
                    <td data-label="Stock">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                          type="button"
                          className="btn--quiet btn--compact"
                          aria-label={`Restar stock de ${prod.name}`}
                          onClick={() => handleAdjustStock(prod.id, prod.stock - 1)}
                        >
                          −
                        </button>
                        <span className="num" style={{ minWidth: '24px', textAlign: 'center' }}>
                          {prod.stock}
                        </span>
                        <button
                          type="button"
                          className="btn--quiet btn--compact"
                          aria-label={`Sumar stock de ${prod.name}`}
                          onClick={() => handleAdjustStock(prod.id, prod.stock + 1)}
                        >
                          +
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form
            onSubmit={handleCreateProduct}
            className="stock-card"
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}
          >
            <h2 style={{ fontSize: 'var(--text-title)' }}>Publicar nuevo instrumento</h2>

            <div className="field-group">
              <label htmlFor="adm-name" className="field-label">
                Nombre del instrumento
              </label>
              <input
                id="adm-name"
                type="text"
                required
                className="field-input"
                placeholder="Ej. Bajo Acústico Fretless Serie Estudio"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
            </div>

            <div className="form-grid-2">
              <div className="field-group">
                <label htmlFor="adm-brand" className="field-label">
                  Marca o luthier
                </label>
                <input
                  id="adm-brand"
                  type="text"
                  required
                  className="field-input"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="adm-cat" className="field-label">
                  Familia
                </label>
                <select
                  id="adm-cat"
                  className="field-select"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                >
                  <option value="cuerdas">Cuerdas y luthería</option>
                  <option value="estudio">Estudio y micrófonos</option>
                  <option value="escenario">Escenario, teclas y percusión</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2">
              <div className="field-group">
                <label htmlFor="adm-price" className="field-label">
                  Precio (USD)
                </label>
                <input
                  id="adm-price"
                  type="number"
                  min="10"
                  step="1"
                  required
                  className="field-input num"
                  value={newPriceUsd}
                  onChange={(e) => setNewPriceUsd(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="adm-stock" className="field-label">
                  Unidades iniciales
                </label>
                <input
                  id="adm-stock"
                  type="number"
                  min="1"
                  max="99"
                  required
                  className="field-input num"
                  value={newStock}
                  onChange={(e) => setNewStock(e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="adm-origin" className="field-label">
                Ciudad de origen
              </label>
              <input
                id="adm-origin"
                type="text"
                required
                className="field-input"
                value={newOrigin}
                onChange={(e) => setNewOrigin(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="adm-desc" className="field-label">
                Descripción técnica breve
              </label>
              <textarea
                id="adm-desc"
                required
                className="field-textarea"
                placeholder="Madera, cápsulas, respuesta acústica y accesorios incluidos…"
                value={newShortDesc}
                onChange={(e) => setNewShortDesc(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="adm-file" className="field-label">
                Subir fotografía real (bucket R2 simulado)
              </label>
              <input
                id="adm-file"
                type="file"
                accept="image/*"
                className="field-input"
                onChange={handleFileUpload}
              />
              <span className="pencilled">
                {uploading ? 'Guardando imagen…' : `Ruta activa: ${newImageUrl}`}
              </span>
            </div>

            <button type="submit" className="btn" disabled={creating || uploading}>
              {creating ? 'Publicando…' : 'Guardar en catálogo'}
            </button>
          </form>
        </div>
      ) : null}

      {/* Tab 3: Simulated Tech Stack Telemetry */}
      {tab === 'telemetria' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
          <div className="catalogue-grid">
            <div className="stock-card">
              <h3>Base de datos SQL (Neon / Supabase sim)</h3>
              <p className="pencilled" style={{ marginTop: 'var(--space-xs)' }}>
                Motor node:sqlite activo en WAL mode. Latencia local menor a 1 ms.
              </p>
            </div>
            <div className="stock-card">
              <h3>Autenticación (Clerk sim)</h3>
              <p className="pencilled" style={{ marginTop: 'var(--space-xs)' }}>
                Cookies firmadas HMAC-SHA256 con cambio instantáneo de rol.
              </p>
            </div>
            <div className="stock-card">
              <h3>Correos y Bucket (Resend + R2 sim)</h3>
              <p className="pencilled" style={{ marginTop: 'var(--space-xs)' }}>
                Despacho HTML persistente en /correos y almacenamiento en /public/uploads.
              </p>
            </div>
          </div>

          <div className="atelier-table-wrap">
            <table className="atelier-table">
              <thead>
                <tr>
                  <th scope="col">Servicio</th>
                  <th scope="col">Evento</th>
                  <th scope="col">Detalle registrado</th>
                  <th scope="col">Hora</th>
                </tr>
              </thead>
              <tbody>
                {initialEvents.map((ev) => (
                  <tr key={ev.id}>
                    <td data-label="Servicio">{ev.service}</td>
                    <td data-label="Evento">
                      <span
                        className={
                          ev.level === 'warn' || ev.level === 'error'
                            ? 'status-chip status-chip--error'
                            : 'status-chip status-chip--ok'
                        }
                      >
                        {ev.eventType}
                      </span>
                    </td>
                    <td data-label="Detalle">{ev.summary}</td>
                    <td data-label="Hora">{formatShortDate(ev.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
