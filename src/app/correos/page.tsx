import { listSimulatedEmails } from '@/lib/db';
import { EmailInboxClient } from '@/components/EmailInboxClient';

export const dynamic = 'force-dynamic';

export default function CorreosPage() {
  const emails = listSimulatedEmails();

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Bandeja Resend simulada</h1>
            <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
              Inspecciona en vivo todos los correos HTML disparados por compras, registros y cambios de envío.
            </p>
          </div>
          <span className="pencilled">{emails.length} correos enviados</span>
        </div>

        <EmailInboxClient emails={emails} />
      </div>
    </section>
  );
}
