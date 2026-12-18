import React from 'react';
import type { CoverStyle } from '@/types/music';

interface CoverArtProps {
  cover: CoverStyle;
  size?: number | string;
  shape?: 'square' | 'circle';
  className?: string;
  showBadge?: boolean;
}

export function CoverArt({
  cover,
  size = 48,
  shape = 'square',
  className = '',
  showBadge = false,
}: CoverArtProps) {
  const numericSize = typeof size === 'number' ? size : 120;
  const radius = shape === 'circle' ? '9999px' : numericSize > 120 ? '10px' : '6px';

  return (
    <div
      className={`cover-art ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `radial-gradient(circle at 24% 20%, ${cover.accent}55, transparent 58%), linear-gradient(145deg, ${cover.primary}, ${cover.secondary})`,
        border: '1px solid rgba(29, 185, 84, 0.55)',
      }}
    >
      <div className="cover-art-ring" style={{ borderColor: `${cover.accent}35` }} />
      <span
        className="cover-art-glyph"
        style={{
          fontSize: numericSize > 140 ? '2.4rem' : numericSize > 70 ? '1.25rem' : '0.8rem',
          color: '#ECFDF5',
        }}
      >
        {cover.glyph}
      </span>
      {showBadge && cover.label && (
        <span className="cover-art-badge">{cover.label}</span>
      )}
    </div>
  );
}
