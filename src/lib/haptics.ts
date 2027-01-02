/**
 * Tiny zero-dependency haptic helper for Android Chrome.
 * Safely no-ops on iOS Safari, desktop browsers, SSR, and users with reduced motion.
 */
export function triggerHaptic(pattern: number | number[] = 10): void {
  if (typeof window === "undefined" || typeof navigator === "undefined") return;
  if (typeof navigator.vibrate !== "function") return;
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore browsers that block vibration before user gesture or by policy.
  }
}

export const hapticTap = () => triggerHaptic(10);
export const hapticSelect = () => triggerHaptic(8);
export const hapticSuccess = () => triggerHaptic([10, 40, 14]);
