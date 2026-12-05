'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag } from 'lucide-react';
import { useCart } from './CartProvider';
import { User } from '@/lib/types';

export function SiteHeader({ user }: { user: User | null }) {
  const pathname = usePathname();
  const { totalCount } = useCart();

  return (
    <header className="masthead">
      <div className="container masthead__inner">
        <nav className="masthead__nav" aria-label="Principal">
          <Link
            href="/catalogo"
            className="nav-link"
            aria-current={pathname === '/catalogo' ? 'page' : undefined}
          >
            Catálogo
          </Link>
          <Link
            href="/correos"
            className="nav-link"
            aria-current={pathname === '/correos' ? 'page' : undefined}
          >
            Correos
          </Link>
          <Link
            href="/admin"
            className="nav-link"
            aria-current={pathname === '/admin' ? 'page' : undefined}
          >
            Taller Admin
          </Link>
        </nav>

        <Link href="/" className="masthead__brand" aria-label="Casa Bordón, inicio">
          Casa Bordón
        </Link>

        <div className="masthead__actions">
          <Link
            href={user ? '/cuenta' : '/acceso'}
            className="nav-link"
            aria-current={
              pathname === '/cuenta' || pathname === '/acceso' ? 'page' : undefined
            }
          >
            {user ? user.name.split(' ')[0] : 'Ingresar'}
          </Link>
          <Link href="/checkout" className="bag-trigger">
            <ShoppingBag size={16} aria-hidden="true" />
            <span>Bolsa ({totalCount})</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
