"use client";

import { ReactNode } from "react";
import { PageHeader } from "@/components/ui/page-header";

export function SupportPageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="page-container">
      <PageHeader eyebrow="Help" title="Help & FAQ" subtitle="Answers to common questions about using Threading." />
      {children}
    </div>
  );
}
