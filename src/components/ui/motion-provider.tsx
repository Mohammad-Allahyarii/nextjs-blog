"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";

const loadFeatures = () =>
  import("@/src/lib/utils/motion-features").then((module) => module.default);

type MotionProviderProps = {
  children: ReactNode;
};

export default function MotionProvider({ children }: MotionProviderProps) {
  return (
    // strict: using the full `motion` component by mistake throws an error, only `m` is allowed.
    <LazyMotion features={loadFeatures} strict>
      {/* "user": respect the operating system setting "reduce motion". */}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
