"use client";

import { useCallback } from "react";
import { WorkflowNavProvider } from "@/context/WorkflowNavContext";

/**
 * Supplies the navigation context outside the active blog-builder wizard.
 * The current Threading navigation has no progress-gated blog links, so it
 * must not fetch /api/blog/session on every page (especially the dashboard).
 * Session data is loaded by BlogBuilderProvider only on wizard routes.
 */
export function BlogWorkflowNavProvider({ children }: { children: React.ReactNode }) {
  const resetSession = useCallback(() => Promise.resolve(), []);

  return (
    <WorkflowNavProvider value={{ progress: 0, resetSession }}>
      {children}
    </WorkflowNavProvider>
  );
}
