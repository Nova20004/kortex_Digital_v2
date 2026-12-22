import type { SVGProps } from "react";

interface LogoProps {
  className?: string;
  showText?: boolean;
  colorClassName?: string;
  markClassName?: string;
  /** Couleur de la flèche du haut. Passer "" pour un logo monochrome. */
  accentClassName?: string;
}

// Une seule flèche, répétée à 120° : symétrie parfaite, angles isométriques
const ARROW = "M43 10 50 6 57 10V33.5L69 26.5 77 31 50 46.6 23 31 31 26.5 43 33.5Z";

/** Trois flèches qui convergent vers un même centre et dessinent un cube. */
export function KortexMark({
  className = "h-9 w-9",
  accentClassName = "text-amber-500",
  ...props
}: SVGProps<SVGSVGElement> & { accentClassName?: string }) {
  return (
    <svg
      viewBox="6 2 88 76"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d={ARROW} className={accentClassName} />
      <path d={ARROW} transform="rotate(120 50 50)" />
      <path d={ARROW} transform="rotate(240 50 50)" />
    </svg>
  );
}

export function Logo({
  className = "",
  showText = true,
  colorClassName = "text-[var(--color-text)]",
  markClassName = "h-9 w-9",
  accentClassName,
}: LogoProps) {
  return (
    <span
      role="img"
      aria-label="Kortex Digital"
      className={`inline-flex select-none items-center gap-2.5 ${colorClassName} ${className}`}
    >
      <KortexMark className={`shrink-0 ${markClassName}`} accentClassName={accentClassName} />
      {showText ? (
        <span className="whitespace-nowrap font-[family-name:var(--font-display)] text-xl leading-none tracking-tight">
          <span className="font-bold">Kortex</span> <span className="font-normal">Digital</span>
        </span>
      ) : null}
    </span>
  );
}