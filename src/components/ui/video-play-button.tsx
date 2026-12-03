"use client";

import { Play } from "lucide-react";
import { clsx } from "clsx";

interface VideoPlayButtonProps {
  title: string;
  onPlay: () => void;
  caption?: string;
  className?: string;
}

/** Text-only video control. Video preview/thumbnail artwork is intentionally omitted. */
export function VideoPlayButton({ title, onPlay, caption, className }: VideoPlayButtonProps) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={`Play ${title}`}
      className={clsx(
        "flex w-full items-center gap-3 rounded-xl border border-border-dim/60 bg-panel px-4 py-3 text-left transition-colors hover:border-[var(--bb-line-brass)] hover:bg-brass-50/40",
        className
      )}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-grad-brass text-white">
        <Play className="ml-0.5 h-4 w-4 fill-white" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-text-heading">{caption || "Play video"}</span>
        <span className="block truncate text-xs text-text-muted">{title}</span>
      </span>
    </button>
  );
}
