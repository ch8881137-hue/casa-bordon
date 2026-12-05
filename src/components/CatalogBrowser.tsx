'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { categoryLabel, formatMoney } from '@/lib/format';
import { useCart } from './CartProvider';

const CATEGORIES = [
  { id: 'todas', label: 'Todas las piezas' },
  { id: 'cuerdas', label: 'Cuerdas y luthería' },
  { id: 'estudio', label: 'Estudio y micrófonos' },
  { id: 'escenario', label: 'Escenario, teclas y percusión' },
];

export function CatalogBrowser({
  initialProducts,
  initialCategory = 'todas',
}: {
  initialProducts: Product[];
  initialCategory?: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<'taller' | 'precio_asc' | 'precio_desc'>('taller');
  const { addItem } = useCart();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = initialProducts.filter((p) => {
      if (category !== 'todas' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'precio_asc') {
      return [...base].sort((a, b) => a.priceCents - b.priceCents);
    }
    if (sortBy === 'precio_desc') {
      return [...base].sort((a, b) => b.priceCents - a.priceCents);
    }
    return base;
  }, [initialProducts, category, query, sortBy]);

  return (
    <div>
      <div className="blotter-rail" role="tablist" aria-label="Filtrar por familia">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className="blotter-tab"
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="filter-bar">
        <div className="field-group" style={{ flex: '1 1 280px' }}>
          <label htmlFor="catalog-search" className="field-label">
            Buscar por instrumento, madera o marca
          </label>
          <input
            id="catalog-search"
            name="search"
            type="search"
            className="field-input"
            placeholder="Ej. cedro, condensador, piano, aliso…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="catalog-sort" className="field-label">
            Ordenar inventario
          </label>
          <select
            id="catalog-sort"
            className="field-select"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'taller' | 'precio_asc' | 'precio_desc')
            }
          >
            <option value="taller">Orden de catálogo</option>
            <option value="precio_asc">Precio: menor a mayor</option>
            <option value="precio_desc">Precio: mayor a menor</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="stock-card">
          <h3>Sin coincidencias en sala</h3>
          <p style={{ marginTop: 'var(--space-xs)', marginBottom: 'var(--space-md)' }}>
            No encontramos instrumentos con ese filtro. Limpia la búsqueda para revisar las piezas activas.
          </p>
          <button
            type="button"
            className="btn--quiet"
            onClick={() => {
              setCategory('todas');
              setQuery('');
            }}
          >
            Mostrar todo el catálogo
          </button>
        </div>
      ) : (
        <div className="catalogue-grid">
          {filtered.map((product) => (
            <article key={product.id} className="product-card">
              <div>
                <figure
                  className="product-card__media"
                  data-slot={`cat-${product.id}`}
                  data-kind="product"
                  data-alt={product.imageAlt}
                >
                  <img
                    src={product.imageUrl}
                    width={1920}
                    height={1280}
                    alt={product.imageAlt}
                    loading="lazy"
                  />
                </figure>

                <div className="product-card__body" style={{ paddingTop: 'var(--space-md)' }}>
                  <h3>
                    <Link
                      href={`/instrumento/${product.slug}`}
                      className="product-card__title"
                    >
                      {product.name}
                    </Link>
                  </h3>
                  <div className="product-card__meta">
                    <span>{categoryLabel(product.category)}</span>
                    <span className="pencilled">
                      {product.stock > 0 ? `${product.stock} disponibles` : 'Agotado'}
                    </span>
                  </div>
                  <p>{product.shortDesc}</p>
                </div>
              </div>

              <div className="product-card__footer">
                <span className="price-figure">{formatMoney(product.priceCents)}</span>
                <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                  <Link
                    href={`/instrumento/${product.slug}`}
                    className="link-slate"
                    style={{ fontSize: 'var(--text-sm)' }}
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
                    {product.stock > 0 ? 'Agregar' : 'Agotado'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
