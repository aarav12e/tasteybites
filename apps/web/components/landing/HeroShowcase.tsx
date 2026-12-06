"use client";

import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { HERO_MARQUEE_ITEMS } from "@/data/snacks";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

const FLOATING_SPECS = [
  { top: "14%", left: "7%", size: "w-3 h-3", shape: "rounded-full bg-[#F5C518]/80", hideMobile: false },
  { top: "26%", left: "14%", size: "w-5 h-5", shape: "rounded-md rotate-45 border-2 border-[#F5C518]/45", hideMobile: true },
  { top: "44%", left: "5%", size: "w-2.5 h-2.5", shape: "rounded-full bg-[#FFF8EC]/55", hideMobile: true },
  { top: "16%", right: "8%", size: "w-4 h-4", shape: "rounded-full bg-[#F5C518]/70", hideMobile: false },
  { top: "30%", right: "14%", size: "w-6 h-6", shape: "rounded-full border-2 border-[#FFF8EC]/35", hideMobile: true },
  { top: "45%", right: "6%", size: "w-3 h-3", shape: "rounded-sm rotate-12 bg-[#F5C518]/75", hideMobile: true },
  { top: "22%", left: "24%", size: "w-2 h-2", shape: "rounded-full bg-[#FFF8EC]/60", hideMobile: true },
  { top: "20%", right: "24%", size: "w-2.5 h-2.5", shape: "rounded-full bg-[#F5C518]/80", hideMobile: true },
];

export function HeroShowcase() {
  const heroRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const heroEl = heroRef.current;
    const visualEl = visualRef.current;
    const glowEl = glowRef.current;
    if (!heroEl || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);

        gsap.from(".hero-stagger", {
          y: isDesktop ? 20 : 12,
          opacity: 0,
          duration: isDesktop ? 0.65 : 0.45,
          stagger: isDesktop ? 0.08 : 0.05,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });

        if (visualEl) {
          // Only animate opacity on entrance so ScrollTrigger transform never fights clearProps
          gsap.from(visualEl, {
            opacity: 0,
            duration: isDesktop ? 0.75 : 0.5,
            delay: 0.08,
            ease: "power2.out",
            clearProps: "opacity",
          });
        }

        if (!isDesktop) return;

        gsap.utils.toArray<HTMLElement>(".hero-float-part").forEach((el, idx) => {
          gsap.to(el, {
            y: idx % 2 === 0 ? -16 : 16,
            x: idx % 3 === 0 ? 10 : -10,
            rotation: idx % 2 === 0 ? 22 : -22,
            duration: 2.8 + (idx % 4) * 0.6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: (idx % 5) * 0.25,
          });
        });

        gsap.to(".hero-pulse-ring", {
          scale: 1.08,
          opacity: 0.45,
          duration: 3.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });

        if (visualEl) {
          gsap.to(visualEl, {
            y: -14,
            scale: 1.03,
            ease: "none",
            scrollTrigger: {
              trigger: heroEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
      }
    );

    let cleanupMouse = () => {};
    if (window.matchMedia("(pointer: fine) and (min-width: 768px)").matches) {
      const xTo = visualEl ? gsap.quickTo(visualEl, "x", { duration: 0.5, ease: "power3.out" }) : null;
      const yTo = visualEl ? gsap.quickTo(visualEl, "y", { duration: 0.5, ease: "power3.out" }) : null;
      const rotTo = visualEl
        ? gsap.quickTo(visualEl, "rotation", { duration: 0.6, ease: "power3.out" })
        : null;

      const glowX = glowEl ? gsap.quickTo(glowEl, "x", { duration: 0.45, ease: "power2.out" }) : null;
      const glowY = glowEl ? gsap.quickTo(glowEl, "y", { duration: 0.45, ease: "power2.out" }) : null;

      const onMove = (e: MouseEvent) => {
        const rect = heroEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        xTo?.(nx * 18);
        yTo?.(ny * 8);
        rotTo?.(nx * 0.9);
        glowX?.(nx * 240);
        glowY?.(ny * 120);
      };

      const onLeave = () => {
        xTo?.(0);
        yTo?.(0);
        rotTo?.(0);
        glowX?.(0);
        glowY?.(0);
      };

      heroEl.addEventListener("mousemove", onMove);
      heroEl.addEventListener("mouseleave", onLeave);
      cleanupMouse = () => {
        heroEl.removeEventListener("mousemove", onMove);
        heroEl.removeEventListener("mouseleave", onLeave);
      };
    }

    return () => {
      cleanupMouse();
      mm.revert();
    };
  }, []);

  return (
    <section
      ref={heroRef}
      style={{
        background: "radial-gradient(ellipse 75% 65% at 50% 72%, #C9250A 0%, #B51E06 68%)",
      }}
      className="relative w-full max-w-full text-[#FFF8EC] overflow-hidden md:min-h-[calc(100svh-5.5rem)] flex flex-col justify-between"
    >
      {/* Top torn brush transition from cream navbar (#FFF8EC) -> gold -> exact red */}
      <div className="w-full overflow-hidden leading-none bg-[#FFF8EC] shrink-0 relative z-20" aria-hidden="true">
        <svg viewBox="0 0 1440 28" preserveAspectRatio="none" className="block w-full h-3.5 sm:h-6">
          <path
            d="M0,10 C90,22 170,2 260,15 C360,25 430,6 540,15 C640,22 710,3 820,14 C920,21 1010,4 1120,15 C1220,23 1340,7 1440,15 L1440,28 L0,28 Z"
            fill="#F5C518"
          />
          <path
            d="M0,17 C110,8 210,25 330,16 C450,7 560,24 680,17 C800,9 910,26 1040,16 C1160,8 1300,24 1440,14 L1440,28 L0,28 Z"
            fill="#B51E06"
          />
        </svg>
      </div>

      {/* Dynamic Ambient Moving Layer inside Red Hero */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-0">
        <div
          ref={glowRef}
          className="hidden sm:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#F5C518]/15 blur-3xl will-change-transform"
        />

        <div className="hero-pulse-ring hidden sm:block absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-[680px] h-[680px] rounded-full border border-[#F5C518]/20 opacity-30" />
        <div className="hero-pulse-ring hidden sm:block absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 w-[460px] h-[460px] rounded-full border border-[#FFF8EC]/15 opacity-25" />

        {FLOATING_SPECS.map((spec, idx) => (
          <span
            key={idx}
            style={{
              top: spec.top,
              left: spec.left,
              right: spec.right,
            }}
            className={`hero-float-part ${spec.hideMobile ? "hidden sm:block" : ""} absolute ${spec.size} ${spec.shape} md:will-change-transform`}
          />
        ))}
      </div>

      {/* Above-the-fold Hero Stage */}
      <div className="relative flex-1 flex flex-col justify-between w-full pt-3 sm:pt-4 z-10">
        {/* Centered Display Copy */}
        <div className="text-center relative z-20 max-w-4xl mx-auto px-4 space-y-2.5 sm:space-y-3">
          <div className="hero-stagger inline-flex items-center gap-1.5 sm:gap-2 bg-black/25 backdrop-blur-sm border border-[#F5C518]/35 px-3 sm:px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold text-[#FFF8EC] shadow-sm max-w-full">
            <Sparkles className="w-3.5 h-3.5 text-[#F5C518] shrink-0" />
            <span className="truncate">Handcrafted Traditional Indian Snacks &amp; Sweets</span>
          </div>

          <h1 className="hero-stagger font-heading font-extrabold tracking-tight leading-[1.06] sm:leading-[1.03] text-[1.95rem] sm:text-5xl lg:text-[3.5rem]">
            <span className="block text-[#F5C518] drop-shadow-sm">Authentic Thekua,</span>
            <span className="block text-[#FFF8EC] drop-shadow-sm">Pedakiya, Tilkut &amp; More</span>
          </h1>

          <p className="hero-stagger text-xs sm:text-base text-[#FFF8EC]/90 max-w-xl mx-auto leading-snug sm:leading-relaxed">
            Crisp desi-ghee Thekua, khoya Pedakiya, Gaya Tilkut, Lai, Malpua, Pua, flaky Nimki
            &amp; Besan Sev — made fresh in small batches.
          </p>

          <div className="hero-stagger flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3 pt-1">
            <Link
              href="/shop"
              className="btn btn-md sm:btn-lg btn-shimmer rounded-full bg-[#F5C518] hover:bg-[#eab812] text-[#3B2416] border-none font-bold px-7 shadow-lg hover:scale-[1.04] transition-transform w-full sm:w-auto gap-2"
            >
              Shop All Snacks
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>

            <Link
              href="/shop?category=thekua-pedakiya"
              className="btn btn-md sm:btn-lg rounded-full bg-black/25 hover:bg-black/40 text-[#FFF8EC] border border-white/30 px-6 w-full sm:w-auto"
            >
              Thekua &amp; Pedakiya
            </Link>
          </div>
        </div>

        {/* Bottom Snack Stage: Full-bleed width with single CSS linear mask for zero seam */}
        <div className="relative w-full -mt-2 sm:-mt-32 lg:-mt-48 overflow-hidden">
          <div
            ref={visualRef}
            style={{
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 20%, black 38%, black 100%)",
              maskImage:
                "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 20%, black 38%, black 100%)",
            }}
            className="pointer-events-none relative w-full sm:-mx-6 sm:w-[calc(100%+3rem)] h-[195px] sm:h-[360px] lg:h-[460px] md:will-change-transform"
          >
            <Image
              src="/images/hero-thekua-red.jpg"
              alt="Golden stamped Thekua, khoya-stuffed Pedakiya, flaky diamond Nimki, and crunchy Besan Sev"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center sm:object-bottom"
            />
          </div>
        </div>
      </div>

      {/* Bottom Chutney-Green Kinetic Marquee Ticker */}
      <div className="relative z-20 w-full max-w-full bg-[#28593A] text-[#FFF8EC] border-t border-b border-black/15 py-2 sm:py-2.5 overflow-hidden shrink-0">
        <div className="animate-marquee flex items-center gap-6 sm:gap-10">
          {[...HERO_MARQUEE_ITEMS, ...HERO_MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-3 sm:gap-4 font-heading font-bold tracking-wide text-xs sm:text-sm uppercase whitespace-nowrap"
            >
              <span>{item}</span>
              <ArrowUpRight className="w-4 h-4 text-[#F5C518] shrink-0" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
