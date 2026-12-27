import Image, { getImageProps } from "next/image";

type Focal = { x: number; y: number } | undefined;
type Img = { src: string; alt: string; focalPoint?: Focal };
type MobileImg = { src: string; focalPoint?: Focal } | null | undefined;

/** "50% 60%" from a 0–1 focal point (center by default). */
export function objectPosition(focal: Focal): string {
  return focal ? `${Math.round(focal.x * 100)}% ${Math.round(focal.y * 100)}%` : "50% 50%";
}

/**
 * `fill` image that keeps its focal point in frame, with an optional
 * art-directed source below 768px (<picture>, see next/image "Art direction").
 */
export function SmartImage({
  image,
  mobile,
  sizes,
  className = "",
  preload = false,
  loading,
}: {
  image: Img;
  mobile?: MobileImg;
  sizes: string;
  className?: string;
  preload?: boolean;
  loading?: "eager" | "lazy";
}) {
  if (!mobile) {
    return (
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={preload}
        loading={preload ? undefined : loading}
        fetchPriority={preload ? "high" : undefined}
        className={`object-cover ${className}`}
        style={{ objectPosition: objectPosition(image.focalPoint) }}
      />
    );
  }

  const common = { alt: image.alt, fill: true, sizes, quality: 75 } as const;
  const {
    props: { srcSet: desktopSet },
  } = getImageProps({ ...common, src: image.src });
  const {
    props: { srcSet: mobileSet, style, ...rest },
  } = getImageProps({ ...common, src: mobile.src });
  const vars = { "--fp-m": objectPosition(mobile.focalPoint ?? image.focalPoint), "--fp-d": objectPosition(image.focalPoint) } as React.CSSProperties;

  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSet} sizes={sizes} />
      <source srcSet={mobileSet} sizes={sizes} />
      {/* Props come from getImageProps (optimized srcSet), so a plain <img> is correct here. */}
      <img
        {...rest}
        alt={image.alt}
        loading={preload ? "eager" : (loading ?? "lazy")}
        fetchPriority={preload ? "high" : undefined}
        style={{ ...style, ...vars }}
        className={`object-cover [object-position:var(--fp-m)] md:[object-position:var(--fp-d)] ${className}`}
      />
    </picture>
  );
}
