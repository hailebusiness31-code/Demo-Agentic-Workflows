"use client";

import React from "react";
import { motion, type Transition } from "framer-motion";
import { cn } from "@/lib/utils";

export type GlowEffectProps = {
  className?: string;
  style?: React.CSSProperties;
  colors?: string[];
  mode?: "rotate" | "pulse" | "breathe" | "colorShift" | "flowHorizontal" | "static";
  blur?: "softest" | "soft" | "medium" | "strong" | "stronger" | "none";
  transition?: Transition;
  scale?: number;
  duration?: number;
};

const BLUR_CLASSES: Record<NonNullable<GlowEffectProps["blur"]>, string> = {
  softest: "blur-[4px]",
  soft: "blur-sm",
  medium: "blur-md",
  strong: "blur-lg",
  stronger: "blur-xl",
  none: "blur-none",
};

/**
 * Ambient multi-stop glow backdrop adapted from Motion Primitives GlowEffect.
 */
export function GlowEffect({
  className,
  style,
  colors = ["#F59E0B", "#FB923C", "#FBBF24", "#EA580C"],
  mode = "rotate",
  blur = "medium",
  transition,
  scale = 1,
  duration = 6,
}: GlowEffectProps) {
  const baseTransition: Transition = {
    repeat: Infinity,
    duration,
    ease: "linear",
  };

  const animations = {
    rotate: {
      background: [
        `conic-gradient(from 0deg at 50% 50%, ${colors.join(", ")})`,
        `conic-gradient(from 360deg at 50% 50%, ${colors.join(", ")})`,
      ],
      transition: transition ?? baseTransition,
    },
    pulse: {
      background: colors.map(
        (color) => `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 100%)`
      ),
      scale: [1 * scale, 1.08 * scale, 1 * scale],
      opacity: [0.45, 0.78, 0.45],
      transition: transition ?? { ...baseTransition, repeatType: "mirror" as const },
    },
    breathe: {
      background: colors.map(
        (color) => `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 100%)`
      ),
      scale: [1 * scale, 1.04 * scale, 1 * scale],
      transition: transition ?? { ...baseTransition, repeatType: "mirror" as const },
    },
    colorShift: {
      background: colors.map((color, index) => {
        const nextColor = colors[(index + 1) % colors.length];
        return `conic-gradient(from 0deg at 50% 50%, ${color} 0%, ${nextColor} 50%, ${color} 100%)`;
      }),
      transition: transition ?? { ...baseTransition, repeatType: "mirror" as const },
    },
    flowHorizontal: {
      background: colors.map((color, index) => {
        const nextColor = colors[(index + 1) % colors.length];
        return `linear-gradient(to right, ${color}, ${nextColor})`;
      }),
      transition: transition ?? { ...baseTransition, repeatType: "mirror" as const },
    },
    static: {
      background: `linear-gradient(to right, ${colors.join(", ")})`,
    },
  };

  return (
    <motion.div
      style={
        {
          ...style,
          "--scale": scale,
          willChange: "transform",
          backfaceVisibility: "hidden",
        } as React.CSSProperties
      }
      animate={animations[mode]}
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full scale-[var(--scale)] transform-gpu",
        BLUR_CLASSES[blur],
        className
      )}
    />
  );
}
