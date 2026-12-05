import { listProducts } from '@/lib/db';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const dynamic = 'force-dynamic';

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const params = await searchParams;
  const products = listProducts();
  const initialCategory = params.categoria || 'todas';

  return (
    <section className="page-shell">
      <div className="container">
        <div className="page-header">
          <div>
            <h1>Catálogo del taller</h1>
            <p className="lead" style={{ marginTop: 'var(--space-sm)' }}>
              Inventario en tiempo real conectado a la base SQLite local.
            </p>
          </div>
          <p className="pencilled">{products.length} referencias registradas</p>
        </div>

        <CatalogBrowser
          initialProducts={products}
          initialCategory={initialCategory}
        />
      </div>
    </section>
  );
}
