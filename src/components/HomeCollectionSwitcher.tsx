'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { Product } from '@/lib/types';
import { formatMoney } from '@/lib/format';
import { useCart } from './CartProvider';
import { AudioPreviewButton } from './AudioPreviewButton';
import { TiltCard } from './MotionPrimitives';

const TABS = [
  { id: 'cuerdas', label: 'Cuerdas y luthería' },
  { id: 'estudio', label: 'Estudio y micrófonos' },
  { id: 'escenario', label: 'Escenario, teclas y percusión' },
] as const;

export function HomeCollectionSwitcher({ products }: { products: Product[] }) {
  const [activeTab, setActiveTab] = useState<string>('cuerdas');
  const { addItem } = useCart();

  return (
    <div data-switch="true">
      <div className="blotter-rail" role="tablist" aria-label="Familias de instrumentos">
        {TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isSelected}
              aria-controls={`panel-${tab.id}`}
              className="blotter-tab"
              onClick={() => setActiveTab(tab.id)}
            >
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {TABS.map((tab) => {
        const group = products.filter((p) => p.category === tab.id).slice(0, 3);
        const isSelected = activeTab === tab.id;
        return (
          <section
            key={tab.id}
            role="tabpanel"
            id={`panel-${tab.id}`}
            aria-labelledby={`tab-${tab.id}`}
            hidden={!isSelected}
          >
            <div className="catalogue-grid">
              {group.map((product, idx) => (
                <TiltCard key={product.id} className="product-card">
                  <div>
                    <div className="product-card__media-wrap">
                      <figure
                        className="product-card__media"
                        data-slot={`prod-${product.id}`}
                        data-kind="product"
                        data-alt={product.imageAlt}
                      >
                        <img
                          src={product.imageUrl}
                          width={1920}
                          height={1280}
                          alt={product.imageAlt}
                          loading={idx === 0 ? undefined : 'lazy'}
                        />
                      </figure>
                      <div className="product-card__audio-overlay">
                        <AudioPreviewButton
                          slug={product.slug}
                          category={product.category}
                          label="Escuchar"
                        />
                      </div>
                    </div>

                    <div className="product-card__body" style={{ paddingTop: '14px' }}>
                      <h3>
                        <Link
                          href={`/instrumento/${product.slug}`}
                          className="product-card__title"
                        >
                          {product.name}
                        </Link>
                      </h3>
                      <div className="product-card__meta">
                        <span>{product.brand}</span>
                        <span className="pencilled">
                          {product.stock > 0 ? `${product.stock} en sala` : 'Agotado'}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.9rem', color: 'var(--color-ink-2)' }}>
                        {product.shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="product-card__footer">
                    <span className="price-figure">{formatMoney(product.priceCents)}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Link
                        href={`/instrumento/${product.slug}`}
                        className="link-slate"
                        style={{ fontSize: '0.86rem' }}
                      >
                        Ficha
                      </Link>
                      <button
                        type="button"
                        className="btn--quiet btn--compact"
                        disabled={product.stock <= 0}
                        onClick={() =>
                          addItem({
                            productId: product.id,
                            slug: product.slug,
                            name: product.name,
                            brand: product.brand,
                            priceCents: product.priceCents,
                            imageUrl: product.imageUrl,
                            maxStock: product.stock,
                          })
                        }
                      >
                        <ShoppingBag size={14} />
                        <span>{product.stock > 0 ? 'Agregar' : 'Sin stock'}</span>
                      </button>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
