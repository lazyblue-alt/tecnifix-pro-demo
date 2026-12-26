import type { CSSProperties } from 'react';

interface RGB {
  r: number;
  g: number;
  b: number;
}

function parseHex(hex: string): RGB {
  const cleaned = hex.trim().replace(/^#/, '');
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : cleaned;

  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return { r: 37, g: 99, b: 235 }; // fallback #2563EB
  }

  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function darken({ r, g, b }: RGB, factor: number): string {
  const clamp = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
  const dr = clamp(r * (1 - factor));
  const dg = clamp(g * (1 - factor));
  const db = clamp(b * (1 - factor));
  return `#${dr.toString(16).padStart(2, '0')}${dg.toString(16).padStart(2, '0')}${db.toString(16).padStart(2, '0')}`;
}

export function getBrandPalette(hex: string) {
  const rgb = parseHex(hex);
  return {
    accent: `#${rgb.r.toString(16).padStart(2, '0')}${rgb.g.toString(16).padStart(2, '0')}${rgb.b.toString(16).padStart(2, '0')}`,
    accentHover: darken(rgb, 0.14),
    accentSoft: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.10)`,
    accentBorder: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.28)`,
  };
}

export function getBrandCssVariables(hex: string): CSSProperties {
  const palette = getBrandPalette(hex);
  return {
    '--brand-accent': palette.accent,
    '--brand-accent-hover': palette.accentHover,
    '--brand-accent-soft': palette.accentSoft,
    '--brand-accent-border': palette.accentBorder,
  } as CSSProperties;
}
