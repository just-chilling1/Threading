"use client";

import { useState } from "react";
import { VideoPlayButton } from "@/components/ui/video-play-button";
import { VideoOverlay } from "@/components/ui/video-overlay";
import { vimeoPlayerUrl } from "@/lib/dashboard-content";

interface PremiumVideoTutorialProps {
  vimeoId?: string;
  title: string;
  description: string;
  iframeTitle: string;
}

export function PremiumVideoTutorial({
  vimeoId = "",
  title,
  description,
  iframeTitle,
}: PremiumVideoTutorialProps) {
  const [open, setOpen] = useState(false);
  const hasVideo = Boolean(vimeoId);

  return (
    <section className="glass-card flex flex-col gap-5 p-5 sm:p-6">
      <div className="space-y-2">
        <h2 className="text-xl font-medium text-text-primary">{title}</h2>
        <p className="leading-relaxed text-text-secondary">{description}</p>
      </div>
      <VideoPlayButton
        title={iframeTitle}
        caption={hasVideo ? "Play video" : "Training video coming soon"}
        onPlay={() => hasVideo && setOpen(true)}
      />
      {hasVideo && open ? (
        <VideoOverlay
          open={open}
          onClose={() => setOpen(false)}
          videoUrl={vimeoPlayerUrl(vimeoId)}
          title={title}
        />
      ) : null}
    </section>
  );
}
