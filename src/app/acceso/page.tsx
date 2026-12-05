import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { AuthForms } from '@/components/AuthForms';

export const dynamic = 'force-dynamic';

export default async function AccesoPage() {
  const user = await getSessionUser();
  if (user) {
    redirect('/cuenta');
  }

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Acceso al registro</h1>
            <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
              Inicia sesión como cliente o administrador para gestionar compras e inventario.
            </p>
          </div>
        </div>

        <AuthForms />
      </div>
    </section>
  );
}
