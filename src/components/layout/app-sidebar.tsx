"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { STEPS } from "@/lib/constants";
import { useAppStore } from "@/lib/store/app-store";
import { toast } from "sonner";
import {
  Lightbulb,
  BarChart3,
  Calendar,
  Brain,
  Sparkles,
} from "lucide-react";

const icons = [Lightbulb, BarChart3, Calendar, Brain];

export function AppSidebar() {
  const pathname = usePathname();
  const loadAllDemoData = useAppStore((s) => s.loadAllDemoData);

  const handleLoadDemo = () => {
    loadAllDemoData();
    toast.success("Loaded full demo data across all pages");
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
          <Brain className="h-6 w-6" />
          <span>R&D Ranker</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workflow Steps</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {STEPS.map((step, i) => {
                const Icon = icons[i];
                const isActive = pathname === step.href;
                return (
                  <SidebarMenuItem key={step.href}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={step.href}>
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted text-xs font-medium">
                          {step.number}
                        </span>
                        <Icon className="h-4 w-4" />
                        <span>{step.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="p-4">
        <Button className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md hover:from-violet-700 hover:to-indigo-700 hover:shadow-lg transition-all" onClick={handleLoadDemo}>
          <Sparkles className="mr-2 h-4 w-4" />
          Load Full Demo
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
