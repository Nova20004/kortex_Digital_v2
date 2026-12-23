"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { AE_EASE } from "@/lib/motion";

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.6, ease: AE_EASE }}>
      {children}
    </MotionConfig>
  );
}
