'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SimulatedEmail } from '@/lib/types';
import { formatShortDate } from '@/lib/format';

export function EmailInboxClient({ emails }: { emails: SimulatedEmail[] }) {
  const [selectedId, setSelectedId] = useState<number | null>(
    emails.length > 0 ? emails[0].id : null
  );

  if (emails.length === 0) {
    return (
      <div className="stock-card">
        <h2>Bandeja sin mensajes aún</h2>
        <p style={{ marginTop: 'var(--space-xs)', marginBottom: 'var(--space-md)' }}>
          Completa una compra o registra un usuario para ver cómo se despachan los correos transaccionales.
        </p>
        <Link href="/catalogo" className="btn">
          Ir al catálogo
        </Link>
      </div>
    );
  }

  const activeEmail = emails.find((e) => e.id === selectedId) || emails[0];

  return (
    <div className="inbox-grid">
      <ul className="inbox-list" role="listbox" aria-label="Correos despachados">
        {emails.map((mail) => {
          const isSelected = mail.id === activeEmail.id;
          return (
            <li key={mail.id}>
              <button
                type="button"
                role="option"
                aria-selected={isSelected}
                className="inbox-item"
                onClick={() => setSelectedId(mail.id)}
              >
                <strong style={{ color: 'var(--color-ink)', fontSize: 'var(--text-md)' }}>
                  {mail.subject}
                </strong>
                <span className="pencilled">Para: {mail.recipientEmail}</span>
                <span className="pencilled">{formatShortDate(mail.createdAt)}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="stock-card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 'var(--space-sm)',
            paddingBottom: 'var(--space-md)',
            borderBottom: 'var(--rule-hair) solid var(--color-rule)',
          }}
        >
          <div>
            <h2 style={{ fontSize: 'var(--text-title)' }}>{activeEmail.subject}</h2>
            <p className="pencilled" style={{ marginTop: 'var(--space-2xs)' }}>
              Destinatario: {activeEmail.recipientName} ({activeEmail.recipientEmail})
            </p>
          </div>
          {activeEmail.relatedOrderNumber ? (
            <Link
              href={`/orden/${activeEmail.relatedOrderNumber}`}
              className="link-slate"
              style={{ fontSize: 'var(--text-sm)' }}
            >
              Abrir orden {activeEmail.relatedOrderNumber}
            </Link>
          ) : null}
        </div>

        <div
          aria-label="Vista previa del correo HTML"
          dangerouslySetInnerHTML={{ __html: activeEmail.bodyHtml }}
        />
      </div>
    </div>
  );
}
