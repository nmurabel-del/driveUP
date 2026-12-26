"use client";
import { useEffect, useRef, useState } from "react";

/** Passe data-seen à « true » la première fois que le bloc entre à l'écran. Sans JavaScript, tout reste visible. */
export function Seen({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState<boolean | undefined>();
  useEffect(() => {
    const el = ref.current!;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setSeen(false);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} data-seen={seen} className={className}>{children}</div>;
}
