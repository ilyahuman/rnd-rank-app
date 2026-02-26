"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/lib/store/app-store";
import { DEFAULT_CONSTRAINTS } from "@/lib/constants";
import type { Constraints, RiskTolerance } from "@/lib/schemas/constraints";
import { toast } from "sonner";
import {
  Save,
  ChevronDown,
  DollarSign,
  Users,
  Clock,
  ShieldAlert,
  Target,
  Zap,
  AlertTriangle,
  Database,
  Info,
} from "lucide-react";

type WeightKey = "impact" | "effort" | "risk" | "dataReadiness";

const weightConfig: Record<WeightKey, { label: string; icon: typeof Target; color: string; tip: string }> = {
  impact: { label: "Impact", icon: Target, color: "text-blue-600", tip: "How much business value this idea could deliver" },
  effort: { label: "Effort", icon: Zap, color: "text-amber-600", tip: "Engineering complexity and time required" },
  risk: { label: "Risk", icon: AlertTriangle, color: "text-red-500", tip: "Technical and execution risk level" },
  dataReadiness: { label: "Data Readiness", icon: Database, color: "text-green-600", tip: "Quality and availability of training data" },
};

const riskConfig: Record<RiskTolerance, { label: string; color: string; description: string }> = {
  low: { label: "Low", color: "bg-green-100 text-green-800", description: "Conservative — proven approaches only" },
  medium: { label: "Medium", color: "bg-yellow-100 text-yellow-800", description: "Balanced — some experimentation OK" },
  high: { label: "High", color: "bg-red-100 text-red-800", description: "Aggressive — moonshots welcome" },
};

export function ConstraintsForm() {
  const { constraints, setConstraints } = useAppStore();
  const [open, setOpen] = useState(true);

  const [form, setForm] = useState<Constraints>(
    constraints ?? DEFAULT_CONSTRAINTS
  );

  useEffect(() => {
    if (constraints) setForm(constraints);
  }, [constraints]);

  const weightSum =
    form.priorityWeights.impact +
    form.priorityWeights.effort +
    form.priorityWeights.risk +
    form.priorityWeights.dataReadiness;

  const isWeightValid = Math.abs(weightSum - 1.0) < 0.01;

  const updateWeight = (key: WeightKey, value: number) => {
    setForm((f) => {
      const prev = f.priorityWeights;
      const otherKeys = (Object.keys(prev) as WeightKey[]).filter((k) => k !== key);
      const otherSum = otherKeys.reduce((s, k) => s + prev[k], 0);
      const remaining = Math.max(1.0 - value, 0);

      const newWeights = { ...prev, [key]: value };
      if (otherSum > 0) {
        // Distribute remaining proportionally among other sliders
        for (const k of otherKeys) {
          newWeights[k] = Math.round((prev[k] / otherSum) * remaining * 100) / 100;
        }
      } else {
        // All others are 0, split equally
        for (const k of otherKeys) {
          newWeights[k] = Math.round((remaining / otherKeys.length) * 100) / 100;
        }
      }

      // Fix rounding so sum is exactly 1.0
      const roundedSum = Object.values(newWeights).reduce((s, v) => s + v, 0);
      const diff = Math.round((1.0 - roundedSum) * 100) / 100;
      if (diff !== 0) {
        newWeights[otherKeys[0]] = Math.round((newWeights[otherKeys[0]] + diff) * 100) / 100;
      }

      return { ...f, priorityWeights: newWeights };
    });
  };

  const handleSave = () => {
    if (!isWeightValid) {
      toast.error("Priority weights must sum to 1.0");
      return;
    }
    setConstraints(form);
    toast.success("Constraints saved — head to Ranking to score your ideas", {
      action: {
        label: "Go to Ranking",
        onClick: () => window.location.assign("/ranking"),
      },
    });
  };

  const risk = riskConfig[form.riskTolerance];

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer select-none hover:bg-muted/50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Project Constraints
                  {constraints && (
                    <Badge variant="outline" className="text-xs font-normal">Configured</Badge>
                  )}
                </CardTitle>
                <CardDescription>
                  Budget, team, timeline & scoring weights for AI ranking
                </CardDescription>
              </div>
              <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`} />
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-6 pt-0">
            {/* Resource Constraints */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label htmlFor="budget" className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                  <DollarSign className="h-3.5 w-3.5" />
                  Budget (USD)
                </Label>
                <Input
                  id="budget"
                  type="text"
                  inputMode="numeric"
                  value={form.totalBudgetUsd}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9]/g, "");
                    setForm((f) => ({ ...f, totalBudgetUsd: v === "" ? 0 : Number(v) }));
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="team" className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                  <Users className="h-3.5 w-3.5" />
                  Team Size
                </Label>
                <Input
                  id="team"
                  type="text"
                  inputMode="numeric"
                  value={form.teamSize}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9]/g, "");
                    setForm((f) => ({ ...f, teamSize: v === "" ? 0 : Number(v) }));
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timeline" className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  Timeline (weeks)
                </Label>
                <Input
                  id="timeline"
                  type="text"
                  inputMode="numeric"
                  value={form.timelineWeeks}
                  onChange={(e) => {
                    const v = e.target.value.replace(/[^0-9]/g, "");
                    setForm((f) => ({ ...f, timelineWeeks: v === "" ? 0 : Number(v) }));
                  }}
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Risk Tolerance
                </Label>
                <Select
                  value={form.riskTolerance}
                  onValueChange={(v) =>
                    setForm((f) => ({
                      ...f,
                      riskTolerance: v as RiskTolerance,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["low", "medium", "high"] as RiskTolerance[]).map((r) => (
                      <SelectItem key={r} value={r}>
                        <div className="flex items-center gap-2">
                          <span className={`inline-block h-2 w-2 rounded-full ${riskConfig[r].color.split(" ")[0]}`} />
                          {riskConfig[r].label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{risk.description}</p>
              </div>
            </div>

            <Separator />

            {/* Priority Weights */}
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-medium">Priority Weights</h4>
                  <p className="text-xs text-muted-foreground">
                    How the AI scores each dimension. Must sum to 1.0
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Progress
                    value={Math.min(weightSum * 100, 100)}
                    className={`h-2 w-24 ${isWeightValid ? "[&>div]:bg-green-500" : "[&>div]:bg-red-500"}`}
                  />
                  <Badge variant={isWeightValid ? "outline" : "destructive"} className="font-mono text-xs">
                    {weightSum.toFixed(2)}
                  </Badge>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {(Object.keys(weightConfig) as WeightKey[]).map((key) => {
                  const cfg = weightConfig[key];
                  const Icon = cfg.icon;
                  const pct = Math.round(form.priorityWeights[key] * 100);
                  return (
                    <div key={key} className="rounded-lg border p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${cfg.color}`} />
                          <span className="text-sm font-medium">{cfg.label}</span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              <p className="max-w-[200px] text-xs">{cfg.tip}</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Badge variant="secondary" className="font-mono text-xs">
                          {pct}%
                        </Badge>
                      </div>
                      <Slider
                        value={[form.priorityWeights[key]]}
                        onValueChange={([v]) => updateWeight(key, Math.round(v * 100) / 100)}
                        min={0}
                        max={1}
                        step={0.05}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <Button onClick={handleSave} disabled={!isWeightValid}>
                <Save className="mr-2 h-4 w-4" />
                Save Constraints
              </Button>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
