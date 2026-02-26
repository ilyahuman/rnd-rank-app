"use client";

import { useState } from "react";
import { v4 as uuid } from "uuid";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/lib/store/app-store";
import { categoryLabels, dataReadinessLabels } from "@/lib/schemas/idea";
import type { Category, DataReadiness } from "@/lib/schemas/idea";
import { Plus, Type, FileText, Layers, User, Database, Activity } from "lucide-react";

export function IdeaDialog() {
  const [open, setOpen] = useState(false);
  const addIdea = useAppStore((s) => s.addIdea);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("other");
  const [proposedBy, setProposedBy] = useState("");
  const [existingData, setExistingData] = useState("");
  const [dataReadiness, setDataReadiness] = useState<DataReadiness>("none");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    addIdea({
      id: uuid(),
      title: title.trim(),
      description: description.trim(),
      category,
      proposedBy: proposedBy.trim() || "Anonymous",
      existingData: existingData.trim(),
      dataReadiness,
    });

    setTitle("");
    setDescription("");
    setCategory("other");
    setProposedBy("");
    setExistingData("");
    setDataReadiness("none");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Idea
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Add New PoC Idea
          </DialogTitle>
          <DialogDescription>
            Fill in the details below. Title and description are required.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
              <Type className="h-3.5 w-3.5" />
              Title
            </Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Customer Churn Predictor"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
              <FileText className="h-3.5 w-3.5" />
              Description
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the PoC idea..."
              rows={3}
              required
            />
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                <Layers className="h-3.5 w-3.5" />
                Category
              </Label>
              <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([k, v]) => (
                    <SelectItem key={k} value={k}>
                      {v}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="proposedBy" className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
                <User className="h-3.5 w-3.5" />
                Proposed By
              </Label>
              <Input
                id="proposedBy"
                value={proposedBy}
                onChange={(e) => setProposedBy(e.target.value)}
                placeholder="Name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="existingData" className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
              <Database className="h-3.5 w-3.5" />
              Existing Data
            </Label>
            <Input
              id="existingData"
              value={existingData}
              onChange={(e) => setExistingData(e.target.value)}
              placeholder="Describe available data..."
            />
          </div>
          <div className="space-y-2">
            <Label className="flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground">
              <Activity className="h-3.5 w-3.5" />
              Data Readiness
            </Label>
            <Select
              value={dataReadiness}
              onValueChange={(v) => setDataReadiness(v as DataReadiness)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(dataReadinessLabels).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Add Idea
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
