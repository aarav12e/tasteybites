import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Single centralized GSAP + ScrollTrigger registration with mobile URL-bar jitter protection.
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export { gsap, ScrollTrigger };
