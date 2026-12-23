import type { Transition, Variants } from "framer-motion";

type Bezier = [number, number, number, number];

export const AE_EASE: Bezier = [0.16, 1, 0.3, 1];
export const AE_SNAP: Bezier = [0.22, 1, 0.36, 1];

export const SPRING_CARD: Transition = { type: "spring", stiffness: 360, damping: 28, mass: 0.8 };
export const SPRING_POP: Transition = { type: "spring", stiffness: 460, damping: 22 };

export const VIEWPORT = { once: true, amount: "some" } as const;

export const fadeRise: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: AE_EASE } },
};

export function makeStagger(stagger = 0.09, delayChildren = 0): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren: stagger, delayChildren } },
  };
}

export const staggerContainer: Variants = makeStagger();

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease: AE_EASE } },
};

export const cardHover: Variants = {
  rest: { y: 0, scale: 1 },
  hover: { y: -6, scale: 1, transition: SPRING_CARD },
  tap: { y: -2, scale: 0.985, transition: SPRING_POP },
};

export const highlightSweep: Variants = {
  hidden: { scaleX: 0 },
  show: { scaleX: 1, transition: { duration: 0.9, ease: AE_SNAP } },
};

export const modalBackdrop: Variants = {
  hidden: { opacity: 0, backdropFilter: "blur(0px)" },
  show: { opacity: 1, backdropFilter: "blur(6px)", transition: { duration: 0.35, ease: AE_SNAP } },
  exit: { opacity: 0, backdropFilter: "blur(0px)", transition: { duration: 0.25, ease: AE_SNAP } },
};

export const modalPanel: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.96 },
  show: { opacity: 1, y: 0, scale: 1, transition: SPRING_CARD },
  exit: { opacity: 0, y: 24, scale: 0.97, transition: { duration: 0.2, ease: AE_SNAP } },
};

export const bannerSlide: Variants = {
  hidden: { opacity: 0, y: "120%" },
  show: { opacity: 1, y: 0, transition: SPRING_CARD },
  exit: { opacity: 0, y: "120%", transition: { duration: 0.35, ease: AE_SNAP } },
};

export type RevealVariant = "fade" | "rise" | "mask" | "scale" | "tilt" | "left" | "right" | "grow";

export const revealVariants: Record<RevealVariant, Variants> = {
  fade: {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: AE_EASE } },
  },
  rise: staggerItem,
  mask: {
    hidden: { opacity: 0, y: 24, clipPath: "inset(-20% -10% 100% -10%)" },
    show: {
      opacity: 1,
      y: 0,
      clipPath: "inset(-20% -10% -20% -10%)",
      transition: { duration: 1, ease: AE_EASE },
    },
  },
  scale: {
    hidden: { opacity: 0, scale: 0.9 },
    show: { opacity: 1, scale: 1, transition: SPRING_POP },
  },
  tilt: {
    hidden: { opacity: 0, y: 32, rotateX: 14, transformPerspective: 900 },
    show: { opacity: 1, y: 0, rotateX: 0, transformPerspective: 900, transition: { duration: 1, ease: AE_EASE } },
  },
  left: {
    hidden: { opacity: 0, x: -48 },
    show: { opacity: 1, x: 0, transition: { duration: 0.9, ease: AE_EASE } },
  },
  right: {
    hidden: { opacity: 0, x: 48 },
    show: { opacity: 1, x: 0, transition: { duration: 0.9, ease: AE_EASE } },
  },
  grow: {
    hidden: { scaleX: 0 },
    show: { scaleX: 1, transition: { duration: 1.1, ease: AE_EASE } },
  },
};

export function withDelay(variants: Variants, delay: number): Variants {
  if (!delay) return variants;
  const show = variants.show;
  if (!show || typeof show === "function") return variants;
  return { ...variants, show: { ...show, transition: { ...show.transition, delay } } };
}

export function formatFr(value: number, decimals = 0) {
  return formatNumber(value, decimals, "fr");
}

/** Format déterministe (identique serveur / client) : `1 234,5` en français, `1,234.5` en anglais. */
export function formatNumber(value: number, decimals = 0, locale: "fr" | "en" = "fr") {
  const [integer, fraction] = Math.abs(value).toFixed(decimals).split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, locale === "en" ? "," : "\u202f");
  const sign = value < 0 && Number(Math.abs(value).toFixed(decimals)) !== 0 ? "-" : "";
  return `${sign}${grouped}${fraction ? `${locale === "en" ? "." : ","}${fraction}` : ""}`;
}
