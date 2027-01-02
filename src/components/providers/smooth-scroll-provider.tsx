"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { ReadingProgress } from "@/components/ui/reading-progress";

/**
 * SmoothScrollProvider — Native 120Hz Hardware-Accelerated Scrolling + Motion Config
 *
 * Keeps native browser momentum scrolling (zero synthetic wheel/touch latency)
 * while unifying reduced-motion handling and the subtle top reading-progress thread.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
    >
      <ReadingProgress />
      {children}
    </MotionConfig>
  );
}
