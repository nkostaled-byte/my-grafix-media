import Image from "next/image";

export function ThemeProjectImage({
  src,
  alt,
  sizes,
  className = "object-contain p-6",
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
}) {
  /* Next's optimizer refuses SVG by default; serve concept artboards as-is. */
  const isSvg = src.endsWith(".svg");

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized={isSvg}
      className={className}
    />
  );
}
