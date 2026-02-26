"use client";

import Link from "next/link";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, Play, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAppStore } from "@/lib/store/app-store";
import { usePageTour } from "@/components/tutorial/use-page-tour";
import { tutorialContent } from "@/components/tutorial/tutorial-content";
import { tourSteps } from "@/components/tutorial/tour-definitions";
import type { LucideIcon } from "lucide-react";

interface PageTutorialProps {
  page: string;
}

export function PageTutorial({ page }: PageTutorialProps) {
  const content = tutorialContent[page];
  const steps = tourSteps[page] ?? [];
  const { startTour } = usePageTour(page, steps);

  const tutorialCollapsed = useAppStore((s) => s.tutorialCollapsed);
  const setTutorialCollapsed = useAppStore((s) => s.setTutorialCollapsed);
  const toursCompleted = useAppStore((s) => s.toursCompleted);

  if (!content) return null;

  const isCollapsed = tutorialCollapsed[page] ?? false;
  const isCompleted = toursCompleted[page] ?? false;
  const Icon = content.icon;

  return (
    <Collapsible
      open={!isCollapsed}
      onOpenChange={(open) => setTutorialCollapsed(page, !open)}
    >
      <Card className="border-l-4 border-l-violet-500 bg-gradient-to-r from-violet-50/50 to-transparent dark:from-violet-950/20">
        <CollapsibleTrigger asChild>
          <div className="flex items-center justify-between px-6 py-3 cursor-pointer hover:bg-accent/50 transition-colors rounded-t-lg">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-violet-700 dark:bg-violet-900 dark:text-violet-300">
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{content.title}</span>
                <Badge
                  variant="outline"
                  className="text-xs font-mono text-violet-600 border-violet-300 dark:text-violet-400 dark:border-violet-700"
                >
                  Step {content.stepNumber} of {content.totalSteps}
                </Badge>
                {isCompleted && (
                  <Badge className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 text-xs gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    Tour Done
                  </Badge>
                )}
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${
                !isCollapsed ? "rotate-180" : ""
              }`}
            />
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="pt-0 pb-4 px-6">
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              {content.description}
            </p>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 mb-4">
              {content.features.map((feature, i) => {
                const FeatureIcon = feature.icon;
                return (
                  <div
                    key={i}
                    className="flex items-center gap-2.5 text-sm text-muted-foreground"
                  >
                    <FeatureIcon className="h-3.5 w-3.5 shrink-0 text-violet-500" />
                    <span>{feature.text}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 border-violet-300 text-violet-700 hover:bg-violet-50 dark:border-violet-700 dark:text-violet-300 dark:hover:bg-violet-950"
                onClick={startTour}
              >
                <Play className="h-3.5 w-3.5" />
                Start Tour
              </Button>
              {content.nextPage && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="gap-1.5 text-muted-foreground"
                  asChild
                >
                  <Link href={content.nextPage.href}>
                    Next: {content.nextPage.label}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
