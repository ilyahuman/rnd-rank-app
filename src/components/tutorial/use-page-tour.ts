"use client";

import { useCallback, useRef } from "react";
import { driver, type Config } from "driver.js";
import "driver.js/dist/driver.css";
import "@/components/tutorial/driver-theme.css";
import type { TourStep } from "@/components/tutorial/tour-definitions";
import { useAppStore } from "@/lib/store/app-store";

export function usePageTour(page: string, steps: TourStep[]) {
  const driverRef = useRef<ReturnType<typeof driver> | null>(null);
  const markTourCompleted = useAppStore((s) => s.markTourCompleted);

  const startTour = useCallback(() => {
    // Filter steps to only those with elements currently in the DOM
    const activeSteps = steps.filter(
      (step) => document.querySelector(step.element) !== null
    );

    if (activeSteps.length === 0) return;

    const config: Config = {
      showProgress: true,
      animate: true,
      smoothScroll: true,
      stagePadding: 8,
      stageRadius: 8,
      popoverOffset: 12,
      steps: activeSteps.map((step) => ({
        element: step.element,
        popover: {
          title: step.title,
          description: step.description,
        },
      })),
      onDestroyStarted: () => {
        driverRef.current?.destroy();
        markTourCompleted(page);
      },
    };

    driverRef.current = driver(config);
    driverRef.current.drive();
  }, [steps, page, markTourCompleted]);

  return { startTour };
}
