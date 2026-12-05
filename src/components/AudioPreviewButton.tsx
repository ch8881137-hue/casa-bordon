'use client';

import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playProductPreview } from '@/lib/soundEngine';

export function AudioPreviewButton({
  slug,
  category,
  label = 'Escuchar',
  variant = 'chip',
}: {
  slug: string;
  category: string;
  label?: string;
  variant?: 'chip' | 'full';
}) {
  const [playing, setPlaying] = useState(false);

  const handlePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const ms = playProductPreview(slug, category);
    setPlaying(true);
    window.setTimeout(() => {
      setPlaying(false);
    }, ms);
  };

  return (
    <button
      type="button"
      onClick={handlePlay}
      className={
        variant === 'full'
          ? `sound-btn sound-btn--full ${playing ? 'is-playing' : ''}`
          : `sound-btn ${playing ? 'is-playing' : ''}`
      }
      aria-label={`Probar sonido de este instrumento`}
    >
      {playing ? (
        <span className="eq-bars" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
      ) : (
        <Volume2 size={15} aria-hidden="true" />
      )}
      <span>{playing ? 'Sonando…' : label}</span>
    </button>
  );
}
