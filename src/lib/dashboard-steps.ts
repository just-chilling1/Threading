import type { LucideIcon } from "lucide-react";
import { Link2, Megaphone, Rocket, Search, Brain, Radar, BookOpen, MessageSquare } from "lucide-react";
import { isFeatureEnabled } from "@/config/features.config";
import type { HowItWorksStep } from "@/components/ui/how-it-works";

export interface QuickAction {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
  buttonText: string;
  accent: "gold" | "ink" | "brass";
}

function blogBuilderSteps(): HowItWorksStep[] {
  return [
    {
      number: 1,
      title: "Add your link",
      description: "Save your affiliate or promotional link in the Links Library.",
      minutes: "~2 min",
      href: "/link-vault",
      icon: Link2,
      cta: "Open Links Library",
    },
    {
      number: 2,
      title: "Build your offer",
      description: "Run the Sales Offer Generator — pick a niche, template, and publish.",
      minutes: "~5 min",
      href: "/sales-offer-generator",
      icon: Rocket,
      cta: "Start Generator",
    },
    {
      number: 3,
      title: "Promote everywhere",
      description: "Create X-Power promotion threads and share your offer across channels.",
      minutes: "~3 min",
      href: "/promote",
      icon: Megaphone,
      cta: "Create Promotions",
    },
  ];
}

function coreWorkflowSteps(): HowItWorksStep[] {
  return [
    {
      number: 1,
      title: "Enter a topic",
      description: "Type one niche or product angle to discover related keywords.",
      minutes: "~2 min",
      href: "/search",
      icon: Search,
      cta: "Go to Step 1",
    },
    {
      number: 2,
      title: "Find high-demand ads",
      description: "Check demand, pick active posts, and select the best places to reply.",
      minutes: "~5 min",
      href: "/radar",
      icon: Radar,
      cta: "Go to Step 3",
    },
    {
      number: 3,
      title: "Copy AI replies",
      description: "Generate replies with your link baked in and paste under the ad.",
      minutes: "~3 min",
      href: "/replies",
      icon: MessageSquare,
      cta: "Go to Step 4",
    },
  ];
}

function defaultSteps(): HowItWorksStep[] {
  return [
    {
      number: 1,
      title: "Watch the intro",
      description: "Start with the training video to understand the full workflow.",
      minutes: "~3 min",
      href: "/training",
      icon: Rocket,
      cta: "Open Academy",
    },
    {
      number: 2,
      title: "Review the FAQs",
      description: "Find answers to common questions about offers, links, and publishing.",
      minutes: "~3 min",
      href: "/support#faq",
      icon: Brain,
      cta: "View FAQs",
    },
    {
      number: 3,
      title: "Launch your workflow",
      description: "Start with the first available step and publish your first offer.",
      minutes: "~5 min",
      href: "/dashboard",
      icon: Megaphone,
      cta: "Review Steps",
    },
  ];
}

export function getDashboardHowItWorksSteps(): HowItWorksStep[] {
  if (isFeatureEnabled("blog-builder")) return blogBuilderSteps();
  if (isFeatureEnabled("core-workflow")) return coreWorkflowSteps();
  return defaultSteps();
}

export type DashboardStepStatus = "completed" | "current" | "upcoming";

function statusesFromCompleted(completed: boolean[]): DashboardStepStatus[] {
  const firstIncomplete = completed.findIndex((done) => !done);
  return completed.map((done, index) => {
    if (done) return "completed";
    if (index === firstIncomplete) return "current";
    return "upcoming";
  });
}

function blogBuilderStepStatuses(progress: number): DashboardStepStatus[] {
  return statusesFromCompleted([progress >= 1, progress >= 4, false]);
}

function coreWorkflowStepStatuses(progress: number): DashboardStepStatus[] {
  return statusesFromCompleted([progress >= 1, progress >= 3, progress >= 4]);
}

/** Maps workflow progress to per-card completed / current / upcoming states. */
export function getDashboardStepStatuses(progress: number): DashboardStepStatus[] {
  if (isFeatureEnabled("blog-builder")) return blogBuilderStepStatuses(progress);
  if (isFeatureEnabled("core-workflow")) return coreWorkflowStepStatuses(progress);
  return statusesFromCompleted([false, false, false]);
}

export function getDashboardQuickActions(): QuickAction[] {
  if (isFeatureEnabled("blog-builder")) {
    return [
      {
        href: "/sales-offer-generator",
        title: "Sales Offer Generator",
        description: "Build and publish a niche questionnaire site",
        icon: Rocket,
        buttonText: "Launch Now",
        accent: "gold",
      },
      {
        href: "/promote",
        title: "X-Power Promotions",
        description: "Generate social promotion threads for your offer",
        icon: Megaphone,
        buttonText: "Create Posts",
        accent: "ink",
      },
      {
        href: "/training",
        title: "Training Academy",
        description: "Video tutorials and step-by-step guides",
        icon: Brain,
        buttonText: "Watch Training",
        accent: "brass",
      },
    ];
  }

  if (isFeatureEnabled("core-workflow")) {
    return [
      {
        href: "/search",
        title: "Step 1: Enter Topic",
        description: "Start with one niche or product angle",
        icon: Search,
        buttonText: "Start Search",
        accent: "gold",
      },
      {
        href: "/analysis",
        title: "Step 2: Check Demand",
        description: "See which keywords win in your niche",
        icon: Brain,
        buttonText: "Analyze",
        accent: "ink",
      },
      {
        href: "/radar",
        title: "Step 3: Find Ads",
        description: "Pick posts to reply to with your link",
        icon: Radar,
        buttonText: "Find Ads",
        accent: "brass",
      },
    ];
  }

  return [
    {
      href: "/training",
      title: "Training Academy",
      description: "Learn the platform with video walkthroughs",
      icon: Rocket,
      buttonText: "Open Academy",
      accent: "gold",
    },
    {
      href: "/support#faq",
      title: "Help & FAQ",
      description: "Review answers to common product questions",
      icon: BookOpen,
      buttonText: "View FAQs",
      accent: "ink",
    },
    {
      href: "/dashboard",
      title: "Launch your workflow",
      description: "Continue with the next available product step",
      icon: Megaphone,
      buttonText: "Review Steps",
      accent: "brass",
    },
  ];
}
