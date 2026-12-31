export interface ResponsiveImage {
  src: string;
  srcSet?: string;
  sizes?: string;
  /** Natural size, so the page can hold the space before the image loads. */
  width?: number;
  height?: number;
}

export type ImageSource = string | ResponsiveImage;

export function imageAttributes(image: ImageSource) {
  return typeof image === 'string'
    ? { src: image }
    : { src: image.src, srcSet: image.srcSet, sizes: image.sizes, width: image.width, height: image.height };
}
