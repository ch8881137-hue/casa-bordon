import { getSessionUser } from '@/lib/auth';
import {
  listAllOrders,
  listProducts,
  listSimulatedEmails,
  listTelemetryEvents,
} from '@/lib/db';
import {
  AdminDashboardClient,
  AdminGatePrompt,
} from '@/components/AdminDashboardClient';
import { LogoutButton } from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getSessionUser();

  if (!user || user.role !== 'admin') {
    return (
      <section className="page-shell">
        <div className="container">
          <div className="page-header">
            <div>
              <h1>Panel de taller e inventario</h1>
              <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
                Administración de órdenes, stock, carga de archivos y monitoreo.
              </p>
            </div>
          </div>
          <AdminGatePrompt isLoggedCustomer={Boolean(user)} />
        </div>
      </section>
    );
  }

  const orders = listAllOrders();
  const products = listProducts();
  const events = listTelemetryEvents(25);
  const emails = listSimulatedEmails();

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Panel de taller e inventario</h1>
            <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
              Sesión activa: {user.name} ({user.email}).
            </p>
          </div>
          <LogoutButton />
        </div>

        <AdminDashboardClient
          initialOrders={orders}
          initialProducts={products}
          initialEvents={events}
          emailCount={emails.length}
        />
      </div>
    </section>
  );
}
