"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function GsapGlobalAnimator() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.getElementById("store-main");
    if (!root) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let ctx: gsap.Context | null = null;

    const rafId = window.requestAnimationFrame(() => {
      ctx = gsap.context(() => {
        const vh = window.innerHeight || 800;

        const isExcluded = (el: Element) =>
          Boolean(
            el.closest("[data-gsap-skip], aside, header, footer, [role='dialog']") ||
              el.classList.contains("sticky") ||
              el.classList.contains("lg:sticky")
          );

        // 1. Animate hero / above-the-fold text & focal elements immediately
        const heroEls = Array.from(
          root.querySelectorAll(
            "nav, h1, h2, section p, article, form, figure, .grid > div, .grid > a"
          )
        ).filter((el) => {
          if (isExcluded(el)) return false;
          const rect = el.getBoundingClientRect();
          return rect.height > 0 && rect.top >= -40 && rect.top < vh * 0.92;
        });

        // Deduplicate nested ancestors so we don't double-animate parent + child awkwardly
        const topHeroEls = heroEls.slice(0, 14);
        if (topHeroEls.length > 0) {
          gsap.fromTo(
            topHeroEls,
            { y: 16, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.5,
              stagger: 0.04,
              ease: "power3.out",
              clearProps: "transform,opacity",
            }
          );
        }

        // 2. Animate below-the-fold card / grid items in staggered batches
        const cardTargets = Array.from(
          root.querySelectorAll("article, figure, .grid > div, .grid > a")
        ).filter((el) => {
          if (isExcluded(el)) return false;
          const rect = el.getBoundingClientRect();
          return rect.height > 0 && rect.top >= vh * 0.92;
        });

        if (cardTargets.length > 0) {
          gsap.set(cardTargets, { y: 20, scale: 0.985, opacity: 0 });
          ScrollTrigger.batch(cardTargets, {
            start: "top 93%",
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.48,
                stagger: 0.055,
                ease: "power2.out",
                clearProps: "transform,opacity",
              });
            },
          });
        }

        // 3. Animate below-the-fold section headings & copy blocks cleanly
        const textTargets = Array.from(
          root.querySelectorAll("section h2, section h3, section form")
        ).filter((el) => {
          if (isExcluded(el) || el.closest("article, figure, .grid > div, .grid > a")) {
            return false;
          }
          const rect = el.getBoundingClientRect();
          return rect.height > 0 && rect.top >= vh * 0.92;
        });

        for (const el of textTargets) {
          gsap.set(el, { y: 16, opacity: 0 });
          ScrollTrigger.create({
            trigger: el,
            start: "top 93%",
            once: true,
            onEnter: () => {
              gsap.to(el, {
                y: 0,
                opacity: 1,
                duration: 0.45,
                ease: "power2.out",
                clearProps: "transform,opacity",
              });
            },
          });
        }

        ScrollTrigger.refresh();
      }, root);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      if (ctx) ctx.revert();
    };
  }, [pathname]);

  return null;
}
