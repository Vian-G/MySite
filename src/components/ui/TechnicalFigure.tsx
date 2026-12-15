import type { ReactNode } from 'react';
import { imageAttributes, type ImageSource } from '@/types/images';

type TechnicalFigureProps = { label?: string; caption?: string } & (
  | { src: ImageSource; altText: string; children?: never }
  | { src?: never; altText?: never; children: ReactNode }
);

export function TechnicalFigure({ src, caption, altText, label, children }: TechnicalFigureProps) {
  return (
    <figure className="site-figure">
      {src ? <img {...imageAttributes(src)} alt={altText} loading="lazy" decoding="async" /> : children}
      {(label || caption) && (
        <figcaption>
          {label && <span className="site-kicker">{label}</span>}
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
