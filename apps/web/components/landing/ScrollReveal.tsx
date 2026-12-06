"use client";

import { useRef } from "react";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export function ScrollReveal({
  children,
  className = "",
  staggerSelector,
}: {
  children: React.ReactNode;
  className?: string;
  staggerSelector?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const isMobile = Boolean(context.conditions?.isMobile);
        const targets = staggerSelector ? el.querySelectorAll(staggerSelector) : el;
        gsap.from(targets, {
          y: isMobile ? 12 : 22,
          opacity: 0,
          duration: isMobile ? 0.45 : 0.6,
          stagger: staggerSelector ? (isMobile ? 0.05 : 0.08) : 0,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: isMobile ? "top 92%" : "top 86%",
            once: true,
          },
        });
      }
    );

    return () => mm.revert();
  }, [staggerSelector]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
