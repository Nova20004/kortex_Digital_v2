"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";

type RevealVariant = "rise" | "fade" | "mask";
type RevealTag = "div" | "section" | "li" | "span" | "p";

let sharedObserver: IntersectionObserver | null = null;

function getObserver() {
  sharedObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.inview = "true";
        sharedObserver?.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0 },
  );
  return sharedObserver;
}

export function MotionReveal({
  as = "div",
  variant = "rise",
  delay = 0,
  className,
  style,
  children,
}: {
  as?: RevealTag;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const Tag = (variant === "mask" ? "span" : as) as "div";

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      element.dataset.inview = "true";
      return;
    }
    const observer = getObserver();
    observer.observe(element);
    return () => observer.unobserve(element);
  }, []);

  return (
    <Tag
      ref={ref as RefObject<HTMLDivElement>}
      data-reveal={variant}
      className={className}
      style={{ "--reveal-delay": `${delay}ms`, ...style } as CSSProperties}
    >
      {variant === "mask" ? <span className="ae-mask-inner">{children}</span> : children}
    </Tag>
  );
}
