"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  type SVGMotionProps,
} from "framer-motion";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  AE_EASE,
  AE_SNAP,
  SPRING_CARD,
  SPRING_POP,
  VIEWPORT,
  formatNumber,
  makeStagger,
  revealVariants,
  withDelay,
  type RevealVariant,
} from "@/lib/motion";
import { useLocale } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

const tags = {
  div: motion.div,
  section: motion.section,
  li: motion.li,
  span: motion.span,
  p: motion.p,
  article: motion.article,
  ul: motion.ul,
  ol: motion.ol,
  dl: motion.dl,
} as const;

type RevealTag = keyof typeof tags;

export function MotionReveal({
  as = "div",
  variant = "rise",
  delay = 0,
  stagger,
  ariaHidden,
  ariaLabel,
  className,
  style,
  children,
}: {
  as?: RevealTag;
  variant?: RevealVariant;
  delay?: number;
  stagger?: number;
  ariaHidden?: boolean;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const Comp = tags[as] as typeof motion.div;
  const seconds = delay / 1000;
  const variants = stagger !== undefined ? makeStagger(stagger, seconds) : withDelay(revealVariants[variant], seconds);

  return (
    <Comp
      aria-hidden={ariaHidden || undefined}
      aria-label={ariaLabel}
      className={className}
      style={style}
      variants={variants}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      {children}
    </Comp>
  );
}

export function MotionItem({
  as = "div",
  variant = "rise",
  hover = false,
  className,
  style,
  children,
}: {
  as?: RevealTag;
  variant?: RevealVariant;
  hover?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const Comp = tags[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      style={style}
      variants={revealVariants[variant]}
      whileHover={hover ? { y: -6 } : undefined}
      whileTap={hover ? { scale: 0.985 } : undefined}
      transition={SPRING_CARD}
    >
      {children}
    </Comp>
  );
}

export function ScrollProgressBar({ className }: { className?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[var(--color-odoo)] via-[#FBBF24] to-[var(--color-blue)]",
        className,
      )}
      style={{ scaleX }}
    />
  );
}

const markerColors = { yellow: "#fde68a", blue: "#bfdbfe", violet: "#e9d5ff" } as const;

export function HighlightMark({
  tone = "yellow",
  delay = 0.2,
  className,
  children,
}: {
  tone?: keyof typeof markerColors;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("relative z-0 inline-block px-[0.12em]", className)}>
      <motion.span
        aria-hidden="true"
        className="absolute bottom-[0.06em] left-[-0.1em] right-[-0.1em] -z-10 h-[0.48em] origin-left rounded-[0.4em_0.15em_0.45em_0.2em]"
        style={{ backgroundColor: markerColors[tone], rotate: -1.2, skewX: -8 }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VIEWPORT}
        transition={{ duration: 0.9, ease: AE_SNAP, delay }}
      />
      {children}
    </span>
  );
}

export function AnimatedCounter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.2,
  className,
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, VIEWPORT);
  const reduce = useReducedMotion();
  const current = useMotionValue(value);
  const started = useRef(false);
  const locale = useLocale();
  const format = (n: number) => `${prefix}${formatNumber(n, decimals, locale)}${suffix}`;

  useMotionValueEvent(current, "change", (latest) => {
    if (ref.current) ref.current.textContent = format(latest);
  });

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      current.set(value);
      return;
    }
    if (!started.current) {
      started.current = true;
      current.set(0);
    }
    const controls = animate(current, value, { duration, ease: AE_EASE });
    return () => controls.stop();
  }, [inView, value, reduce, duration, current]);

  return (
    <span className={cn("tabular-nums", className)}>
      <span className="sr-only">{format(value)}</span>
      <span ref={ref} aria-hidden="true">
        {format(value)}
      </span>
    </span>
  );
}

export function DrawPath({
  delay = 0,
  duration = 1.2,
  ...props
}: SVGMotionProps<SVGPathElement> & { delay?: number; duration?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <motion.path {...props} />;
  return (
    <motion.path
      initial={{ pathLength: 0, opacity: 0 }}
      whileInView={{ pathLength: 1, opacity: 1 }}
      viewport={VIEWPORT}
      transition={{
        pathLength: { duration, ease: AE_EASE, delay },
        opacity: { duration: 0.01, delay },
      }}
      {...props}
    />
  );
}

export function PulseArrow({ index = 0, className }: { index?: number; className?: string }) {
  const reduce = useReducedMotion();
  const base = 0.3 + index * 0.25;
  return (
    <motion.svg
      viewBox="0 0 90 30"
      fill="none"
      aria-hidden="true"
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={VIEWPORT}
    >
      <motion.path
        d="M4 18C26 6 54 26 84 14"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        variants={{
          hidden: { pathLength: 0 },
          show: { pathLength: 1, transition: { duration: 0.8, ease: AE_EASE, delay: base } },
        }}
      />
      <motion.path
        d="M74 6l10 8-11 6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={{
          hidden: { opacity: 0, scale: 0.4 },
          show: { opacity: 1, scale: 1, transition: { ...SPRING_POP, delay: base + 0.6 } },
        }}
      />
      {!reduce && (
        <motion.circle
          r="3"
          fill="#3B82F6"
          initial={{ cx: 4, cy: 18, opacity: 0 }}
          animate={{ cx: [4, 30, 56, 80], cy: [18, 12, 21, 15], opacity: [0, 1, 1, 0] }}
          transition={{
            duration: 1.6,
            ease: "easeInOut",
            repeat: Infinity,
            repeatDelay: 1.4,
            delay: 1.4 + index * 0.8,
          }}
          style={{ filter: "drop-shadow(0 0 4px rgba(59,130,246,0.8))" }}
        />
      )}
    </motion.svg>
  );
}
