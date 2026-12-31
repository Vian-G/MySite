declare module '*.jpg?format=webp&w=1280&quality=82' {
  const src: string;
  export default src;
}

declare module '*.png?format=webp&w=1280&quality=82' {
  const src: string;
  export default src;
}

declare module '*.jpg?format=webp&w=960&quality=78' {
  const src: string;
  export default src;
}

declare module '*.jpg?format=webp&w=640;960;1280&quality=82&as=srcset' {
  const srcSet: string;
  export default srcSet;
}

declare module '*.jpg?format=webp&w=1920&quality=70' {
  const src: string;
  export default src;
}

declare module '*.jpg?format=webp&w=840&quality=82' {
  const src: string;
  export default src;
}

declare module '*.png?format=webp&quality=90' {
  const src: string;
  export default src;
}

declare module '*&as=metadata:src;width;height' {
  const image: { src: string; width: number; height: number };
  export default image;
}
