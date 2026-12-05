import type { Metadata } from 'next';
import Script from 'next/script';
import '@/styles/globals.css';
import { getSessionUser } from '@/lib/auth';
import { CartProvider } from '@/components/CartProvider';
import { SiteHeader } from '@/components/SiteHeader';
import { StickyBagBar } from '@/components/StickyBagBar';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: 'Casa Bordón: Instrumentos de estudio y luthería',
  description:
    'Tienda en línea de instrumentos acústicos, eléctricos y microfonía de estudio calibrados en taller con envío asegurado.',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  return (
    <html lang="es">
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=sentient@300,400&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          <a className="skip" href="#main">
            Saltar al contenido
          </a>
          <SiteHeader user={user} />
          <main id="main">{children}</main>
          <StickyBagBar />
          <SiteFooter />
        </CartProvider>
        <Script id="hallmark-slots" strategy="afterInteractive">{`
          window.hallmarkSlots = (m) => {
            for (const [k, v] of Object.entries(m)) {
              const s = document.querySelector(\`[data-slot="\${k}"]\`);
              if (!s) continue;
              const im = new Image();
              im.src = typeof v === 'string' ? v : v.src;
              im.alt = (typeof v === 'object' && v.alt) || s.dataset.alt || '';
              s.querySelectorAll(':scope > img').forEach((o) => o.remove());
              s.prepend(im);
            }
          };
          document.querySelectorAll('[data-slot] img').forEach((i) => {
            if (i.complete && !i.naturalWidth) i.remove();
            else i.addEventListener('error', () => i.remove(), { once: true });
          });
        `}</Script>
      </body>
    </html>
  );
}
