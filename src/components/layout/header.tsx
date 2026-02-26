"use client";

import { usePathname } from "next/navigation";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { STEPS } from "@/lib/constants";

export function Header() {
  const pathname = usePathname();
  const currentStep = STEPS.find((s) => s.href === pathname);

  return (
    <header className="flex h-14 items-center gap-4 border-b px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />
      <div>
        <h1 className="text-sm font-semibold">
          {currentStep ? `Step ${currentStep.number}: ${currentStep.label}` : "R&D PoC Idea Ranker"}
        </h1>
        {currentStep && (
          <p className="text-xs text-muted-foreground">{currentStep.description}</p>
        )}
      </div>
    </header>
  );
}
