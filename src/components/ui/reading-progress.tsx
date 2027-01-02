"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Razor-thin GPU-accelerated reading progress thread pinned to the top viewport edge.
 * Uses only `scaleX` so scrolling stays locked at 60/120fps with zero layout reflow.
 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.25,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[2.5px] origin-left bg-gradient-to-r from-[#800020] via-[#C5A059] to-[#E5B869]"
      style={{ scaleX }}
    />
  );
}
