import { useEffect, useLayoutEffect } from "react";

/** SSR-safe drop-in replacement for React's useLayoutEffect. */
export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;
