"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

export type Slide = { src: string; alt: string; position?: string };

// The glint takes 45% of its 7s cycle to cross the photo; swap the image as it passes the middle.
const SWAP_DELAY_MS = 1200;

// A Work photo in full colour with a soft white gradient highlight on its inside rim. The highlight
// sweeps slowly at rest and points at the cursor (or touch) while it is over the card.
// With `more`, each glint that crosses the photo cross-fades it to the next image.
export function ShinePhoto({
  src,
  alt,
  position,
  sizes,
  fit = "cover",
  more = [],
}: {
  src: string;
  alt: string;
  position?: string;
  sizes: string;
  fit?: "cover" | "contain";
  more?: Slide[];
}) {
  const reduceMotion = useReducedMotion();
  const rim = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const slides: Slide[] = [{ src, alt, position }, ...more];
  const [current, setCurrent] = useState(0);
  const swap = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(swap.current), []);

  // Each new sweep of the glint (an animation iteration; none under reduced motion).
  function nextSlide() {
    if (reduceMotion || slides.length < 2) return;
    clearTimeout(swap.current);
    swap.current = setTimeout(
      () => setCurrent((i) => (i + 1) % slides.length),
      SWAP_DELAY_MS,
    );
  }

  function follow(e: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const box = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width / 2);
    const dy = e.clientY - (box.top + box.height / 2);
    // Conic angles run clockwise from the top.
    const angle = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (spot.current) {
      spot.current.style.setProperty("--shine-x", `${e.clientX - box.left}px`);
      spot.current.style.setProperty("--shine-y", `${e.clientY - box.top}px`);
      spot.current.dataset.on = "true";
    }
    const el = rim.current;
    if (!el) return;
    el.dataset.follow = "true";
    el.style.setProperty("--shine-angle", `${angle}deg`);
  }

  function rest() {
    if (spot.current) delete spot.current.dataset.on;
    const el = rim.current;
    if (!el) return;
    delete el.dataset.follow;
    el.style.removeProperty("--shine-angle");
  }

  return (
    <div
      className="relative size-full rounded-[inherit]"
      onPointerDown={follow}
      onPointerMove={follow}
      onPointerUp={rest}
      onPointerLeave={rest}
      onPointerCancel={rest}
    >
      {slides.map((slide, i) => (
        <Image
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          aria-hidden={i === current ? undefined : true}
          fill
          sizes={sizes}
          className={`${fit === "contain" ? "object-contain" : "object-cover"} transition-opacity duration-700 ${i === current ? "opacity-100" : "opacity-0"}`}
          style={{ objectPosition: slide.position }}
        />
      ))}
      <div
        aria-hidden="true"
        data-static={reduceMotion ? "true" : undefined}
        onAnimationIteration={nextSlide}
        className="shine-sheen pointer-events-none absolute inset-0 rounded-[inherit]"
      />
      <div
        ref={spot}
        aria-hidden="true"
        className="shine-spot pointer-events-none absolute inset-0 rounded-[inherit]"
      />
      <div
        ref={rim}
        data-testid="photo-shine"
        aria-hidden="true"
        data-static={reduceMotion ? "true" : undefined}
        className="shine-rim pointer-events-none absolute inset-0 rounded-[inherit]"
      />
    </div>
  );
}
