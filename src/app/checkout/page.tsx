import { getSessionUser } from '@/lib/auth';
import { CheckoutClient } from '@/components/CheckoutClient';

export const dynamic = 'force-dynamic';

export default async function CheckoutPage() {
  const user = await getSessionUser();

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Bolsa y caja simulada</h1>
            <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
              Simulación completa de pago con tarjeta, descuento de stock y envío de recibo.
            </p>
          </div>
        </div>

        <CheckoutClient user={user} />
      </div>
    </section>
  );
}
