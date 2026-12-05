import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { listOrdersForUser } from '@/lib/db';
import { formatMoney, formatShortDate, orderStatusLabel } from '@/lib/format';
import { LogoutButton } from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function CuentaPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect('/acceso');
  }

  const orders = listOrdersForUser(user.id, user.email);

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Hola, {user.name}</h1>
            <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
              Sesión activa en {user.email} ({user.role === 'admin' ? 'Administrador' : 'Cliente'}).
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-sm)', alignItems: 'center' }}>
            {user.role === 'admin' ? (
              <Link href="/admin" className="btn">
                Ir al panel de taller
              </Link>
            ) : null}
            <LogoutButton />
          </div>
        </div>

        <h2 style={{ fontSize: 'var(--text-2xl)', marginBottom: 'var(--space-lg)' }}>
          Historial de pedidos
        </h2>

        {orders.length === 0 ? (
          <div className="stock-card">
            <h3>Aún no tienes órdenes registradas</h3>
            <p style={{ marginTop: 'var(--space-xs)', marginBottom: 'var(--space-md)' }}>
              Cuando completes una compra simulada, aparecerá aquí con su estado de banco y envío.
            </p>
            <Link href="/catalogo" className="btn">
              Explorar instrumentos
            </Link>
          </div>
        ) : (
          <div className="atelier-table-wrap">
            <table className="atelier-table">
              <thead>
                <tr>
                  <th scope="col">Orden</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Instrumentos</th>
                  <th scope="col">Total</th>
                  <th scope="col">Estado en taller</th>
                  <th scope="col">Recibo</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td data-label="Orden" className="num">
                      {order.orderNumber}
                    </td>
                    <td data-label="Fecha">{formatShortDate(order.createdAt)}</td>
                    <td data-label="Instrumentos">
                      {order.items
                        .map((i) => `${i.productName} (x${i.quantity})`)
                        .join(', ')}
                    </td>
                    <td data-label="Total" className="num">
                      {formatMoney(order.totalCents)}
                    </td>
                    <td data-label="Estado">
                      <span className="status-chip">
                        {orderStatusLabel(order.status)}
                      </span>
                    </td>
                    <td data-label="Recibo">
                      <Link
                        href={`/orden/${order.orderNumber}`}
                        className="link-slate"
                        style={{ fontSize: 'var(--text-sm)', minHeight: 'auto' }}
                      >
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
