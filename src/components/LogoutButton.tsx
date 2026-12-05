'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    setBusy(true);
    await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'logout' }),
    });
    router.push('/acceso');
    router.refresh();
  };

  return (
    <button
      type="button"
      className="btn--quiet btn--compact"
      disabled={busy}
      onClick={handleLogout}
    >
      {busy ? 'Cerrando…' : 'Cerrar sesión'}
    </button>
  );
}
