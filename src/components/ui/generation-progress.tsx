"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useSmoothProgress } from "@/hooks/useSmoothProgress";

export const GENERATION_RESULTS_ID = "generation-results";

export function scrollToGenerationResults(targetId = GENERATION_RESULTS_ID, attempt = 0) {
  const el = document.getElementById(targetId);
  if (!el) {
    if (attempt < 10) {
      window.setTimeout(() => scrollToGenerationResults(targetId, attempt + 1), 120);
    }
    return;
  }
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Scroll to results when `active` transitions true → false. */
export function useGenerationCompleteScroll(
  active: boolean,
  scrollTargetId?: string,
  enabled = true
) {
  const wasActive = useRef(false);
  const targetRef = useRef(scrollTargetId ?? GENERATION_RESULTS_ID);

  useEffect(() => {
    if (active && scrollTargetId) {
      targetRef.current = scrollTargetId;
    }
  }, [active, scrollTargetId]);

  useEffect(() => {
    if (!enabled) {
      wasActive.current = active;
      return;
    }

    if (wasActive.current && !active) {
      scrollToGenerationResults(targetRef.current);
    }
    wasActive.current = active;
  }, [active, enabled]);
}

interface GenerationProgressProps {
  label: string;
  active: boolean;
  scrollOnComplete?: boolean;
  scrollTargetId?: string;
}

export function GenerationProgress({
  label,
  active,
  scrollOnComplete = true,
  scrollTargetId,
}: GenerationProgressProps) {
  const progress = useSmoothProgress({ floor: 8, ceiling: 85, running: active, expectedMs: 25_000 });
  useGenerationCompleteScroll(active, scrollTargetId, scrollOnComplete);

  if (!active) return null;

  return (
    <div className="flex w-full flex-col gap-4">
      {active ? (
        <div className="rounded-[var(--bb-r-lg)] border border-border-dim/40 bg-surface/60 p-3 sm:p-4">
          <div className="mb-2.5 flex items-center gap-3">
            <Loader2 size={16} className="shrink-0 animate-spin text-brass-700" />
            <span className="text-[13px] font-medium text-text-primary sm:text-sm">{label}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full border border-border-dim/30 bg-page">
            <div
              className="h-full rounded-full bg-grad-brass transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

    </div>
  );
}
