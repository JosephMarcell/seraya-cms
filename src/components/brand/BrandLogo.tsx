import Image from "next/image";
import type { SiteSettings } from "@/lib/settings/schema";
import { Wordmark } from "./Wordmark";

/**
 * Uploaded logo from Master Setting › Brand, or the built-in wordmark.
 * `inverse` is for dark backgrounds: uses the light logo when set, otherwise
 * renders the main logo in white. The wordmark follows currentColor.
 *
 * `className` sizes the box (height + max width); the image is contained in it.
 */
export function BrandLogo({
  brand,
  className,
  inverse = false,
  align = "center",
  preload = false,
}: {
  brand: SiteSettings["global"]["brand"];
  className: string;
  inverse?: boolean;
  align?: "left" | "center";
  preload?: boolean;
}) {
  const logo = (inverse && brand.logoInverse) || brand.logo;
  if (!logo) return <Wordmark title={brand.name} className={className} />;
  const whiten = inverse && !brand.logoInverse;
  return (
    <span className={`relative block ${className}`}>
      <Image
        src={logo.src}
        alt={brand.name}
        fill
        sizes="200px"
        preload={preload}
        className={`object-contain ${align === "left" ? "object-left" : "object-center"} ${whiten ? "brightness-0 invert" : ""}`}
      />
    </span>
  );
}
