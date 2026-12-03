"use client";

import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";
import { DashboardSection } from "./DashboardSection";

const DEFAULT_TIPS = [
  {
    title: "Tip",
    body: "Complete onboarding and review your workspace settings before you begin.",
  },
  {
    title: "Tip",
    body: "Enable only the features your product needs — keep the sidebar focused.",
  },
  {
    title: "Tip",
    body: "Save frequently used links in Links Library so you can reuse them quickly.",
  },
  {
    title: "Tip",
    body: "Use the Academy for step-by-step guidance on the main workflows.",
  },
];

interface DashboardTipsWidgetProps {
  tips?: { title: string; body: string }[];
}

export function DashboardTipsWidget({ tips = DEFAULT_TIPS }: DashboardTipsWidgetProps) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTipIndex((i) => (i + 1) % tips.length);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [tips.length]);

  const tip = tips[tipIndex];

  return (
    <DashboardSection className="min-w-0">
      <div className="flex items-center gap-3 border-b border-border-dim/60 pb-4">
        <div className="dashboard-section-icon">
          <Lightbulb size={18} />
        </div>
        <div className="min-w-0">
          <p className="ds-h4">{tip.title}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-text-muted">{tip.body}</p>
      <p className="mt-3 text-xs italic text-text-muted">Individual results vary.</p>
    </DashboardSection>
  );
}
