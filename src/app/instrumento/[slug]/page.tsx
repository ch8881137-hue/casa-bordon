import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlug, listProducts } from '@/lib/db';
import { categoryLabel, formatMoney } from '@/lib/format';
import { AddToBagControls } from '@/components/AddToBagControls';
import { AudioPreviewButton } from '@/components/AudioPreviewButton';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = listProducts({ category: product.category })
    .filter((p) => p.id !== product.id)
    .slice(0, 2);

  return (
    <section className="page-shell">
      <div className="container">
        <div style={{ marginBottom: 'var(--space-lg)' }}>
          <Link href="/catalogo" className="link-slate">
            Volver al catálogo
          </Link>
        </div>

        <div className="detail-grid">
          <div className="matted-print">
            <figure
              className="detail-photo"
              data-slot={`detail-${product.id}`}
              data-kind="product"
              data-alt={product.imageAlt}
            >
              <img
                src={product.imageUrl}
                width={1920}
                height={1280}
                alt={product.imageAlt}
                fetchPriority="high"
              />
            </figure>
            <div className="matted-print__meta">
              <span>
                {product.brand}, {product.origin}
              </span>
              <span className="pencilled">
                SKU {product.sku} ({product.lotCode})
              </span>
            </div>
          </div>

          <div className="detail-panel">
            <div>
              <h1 style={{ fontSize: 'var(--text-display-s)' }}>{product.name}</h1>
              <p className="pencilled" style={{ marginTop: 'var(--space-xs)' }}>
                {categoryLabel(product.category)}
              </p>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  marginTop: '16px',
                }}
              >
                <p className="price-figure" style={{ fontSize: 'var(--text-2xl)' }}>
                  {formatMoney(product.priceCents)}
                </p>
                <AudioPreviewButton
                  slug={product.slug}
                  category={product.category}
                  label="Escuchar prueba acústica"
                  variant="full"
                />
              </div>
            </div>

            <p>{product.description}</p>

            <div className="pencilled">
              Disponibilidad en sala: {product.stock} {product.stock === 1 ? 'unidad revisada' : 'unidades revisadas'}
            </div>

            <AddToBagControls product={product} />

            <div>
              <h2 style={{ fontSize: 'var(--text-title)', marginBottom: 'var(--space-sm)' }}>
                Hoja de especificaciones
              </h2>
              <dl className="spec-dl">
                {product.specs.map((spec, idx) => (
                  <div key={idx} style={{ display: 'contents' }}>
                    <dt>{spec.label}</dt>
                    <dd>{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <div style={{ marginTop: 'var(--space-3xl)' }}>
            <div className="page-header">
              <h2 style={{ fontSize: 'var(--text-2xl)' }}>Otras piezas de la misma familia</h2>
            </div>
            <div className="form-grid-2">
              {related.map((item) => (
                <article key={item.id} className="product-card">
                  <div className="product-card__body">
                    <h3>
                      <Link
                        href={`/instrumento/${item.slug}`}
                        className="product-card__title"
                      >
                        {item.name}
                      </Link>
                    </h3>
                    <span className="pencilled">{item.brand}</span>
                    <p>{item.shortDesc}</p>
                  </div>
                  <div className="product-card__footer">
                    <span className="price-figure">{formatMoney(item.priceCents)}</span>
                    <Link href={`/instrumento/${item.slug}`} className="link-slate">
                      Ver ficha
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
