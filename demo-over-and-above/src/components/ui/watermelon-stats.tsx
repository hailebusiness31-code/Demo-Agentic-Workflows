"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

export type StatItem = {
  id: string;
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  sublabel: string;
  accentClass?: string;
};

type CountingNumberProps = {
  target: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
};

function CountingNumber({ target, decimals = 0, prefix = "", suffix = "" }: CountingNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(() => target.toFixed(decimals));

  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, target, {
      duration: 1.15,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplay(latest.toFixed(decimals));
      },
    });
    return () => controls.stop();
  }, [inView, target, decimals]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * Architectural crosshair stat bar adapted from Watermelon UI Landing-01 Stats block.
 */
export function WatermelonStats({
  items,
  className,
}: {
  items: StatItem[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative grid grid-cols-2 lg:grid-cols-4 border border-white/10 bg-[#0B111E]/90 backdrop-blur-sm",
        className
      )}
    >
      {/* Architectural corner crosshairs */}
      <span className="pointer-events-none absolute -top-1.5 -left-1.5 h-3 w-3 border-t border-l border-amber-400/60" />
      <span className="pointer-events-none absolute -top-1.5 -right-1.5 h-3 w-3 border-t border-r border-amber-400/60" />
      <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-3 w-3 border-b border-l border-amber-400/60" />
      <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-3 w-3 border-b border-r border-amber-400/60" />

      {items.map((item, idx) => (
        <div
          key={item.id}
          className={cn(
            "relative px-5 py-6 sm:px-7 sm:py-7 border-white/10 transition-colors duration-200 hover:bg-white/[0.02]",
            idx % 2 === 0 ? "border-r lg:border-r" : "lg:border-r",
            idx < 2 ? "border-b lg:border-b-0" : "",
            idx === items.length - 1 ? "lg:border-r-0" : ""
          )}
        >
          <div
            className={cn(
              "font-mono text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50",
              item.accentClass
            )}
          >
            <CountingNumber
              target={item.target}
              decimals={item.decimals ?? 0}
              prefix={item.prefix ?? ""}
              suffix={item.suffix ?? ""}
            />
          </div>
          <p className="mt-2 text-sm font-medium text-slate-200">{item.label}</p>
          <p className="mt-0.5 text-xs text-slate-400">{item.sublabel}</p>
        </div>
      ))}
    </div>
  );
}
