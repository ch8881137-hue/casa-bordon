'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Disc3, Mail, Menu, ShieldCheck, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useCart } from './CartProvider';
import { User } from '@/lib/types';

export function SiteHeader({ user }: { user: User | null }) {
  const pathname = usePathname();
  const { totalCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="masthead">
        <div className="container masthead__inner">
          <Link href="/" className="masthead__brand" aria-label="Casa Bordón, inicio">
            <span className="brand-emblem" aria-hidden="true">
              <Disc3 size={20} className="spin-slow" />
            </span>
            <span>Casa Bordón</span>
          </Link>

          <nav className="masthead__nav" aria-label="Principal">
            <Link
              href="/catalogo"
              className="nav-link"
              aria-current={pathname === '/catalogo' ? 'page' : undefined}
            >
              Catálogo
            </Link>
            <Link href="/#cabina" className="nav-link">
              Cabina en Vivo
            </Link>
            <Link
              href="/correos"
              className="nav-link"
              aria-current={pathname === '/correos' ? 'page' : undefined}
            >
              Bandeja Resend
            </Link>
            <Link
              href="/admin"
              className="nav-link"
              aria-current={pathname === '/admin' ? 'page' : undefined}
            >
              Taller Admin
            </Link>
          </nav>

          <div className="masthead__actions">
            <Link
              href={user ? '/cuenta' : '/acceso'}
              className="nav-link hide-on-mobile"
              aria-current={
                pathname === '/cuenta' || pathname === '/acceso' ? 'page' : undefined
              }
            >
              {user ? user.name.split(' ')[0] : 'Ingresar'}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              className="bag-trigger"
              aria-label={`Abrir bolsa con ${totalCount} piezas`}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span className="bag-trigger__text">Bolsa</span>
              <span className={`bag-badge ${totalCount > 0 ? 'is-filled' : ''}`}>
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </header>

      {mobileOpen ? (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        >
          <nav
            className="mobile-nav-sheet"
            aria-label="Menú móvil"
            onClick={(e) => e.stopPropagation()}
          >
            <Link href="/" className="mobile-nav-link">
              <Disc3 size={18} />
              <span>Portada y Estudio</span>
            </Link>
            <Link href="/catalogo" className="mobile-nav-link">
              <ShoppingBag size={18} />
              <span>Catálogo de Instrumentos</span>
            </Link>
            <Link
              href="/#cabina"
              className="mobile-nav-link"
              onClick={() => setMobileOpen(false)}
            >
              <Disc3 size={18} />
              <span>Cabina Acústica Interactiva</span>
            </Link>
            <Link href="/correos" className="mobile-nav-link">
              <Mail size={18} />
              <span>Bandeja de Correos (Resend)</span>
            </Link>
            <Link href="/admin" className="mobile-nav-link">
              <ShieldCheck size={18} />
              <span>Panel Admin del Taller</span>
            </Link>
            <div className="mobile-nav-divider" />
            <Link
              href={user ? '/cuenta' : '/acceso'}
              className="gold-btn gold-btn--block"
            >
              <UserIcon size={17} />
              <span>{user ? `Mi cuenta (${user.name.split(' ')[0]})` : 'Iniciar sesión / Demo'}</span>
            </Link>
          </nav>
        </div>
      ) : null}
    </>
  );
}
