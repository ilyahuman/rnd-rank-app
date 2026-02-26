"use client";

import { useCallback, useRef, useState } from "react";
import { v4 as uuid } from "uuid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { useAppStore } from "@/lib/store/app-store";
import type { Idea, Category, DataReadiness } from "@/lib/schemas/idea";
import { Upload, FileDown, FileUp } from "lucide-react";

function parseCSV(text: string): Record<string, string>[] {
  const lines = text.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  return lines.slice(1).map((line) => {
    const values: string[] = [];
    let current = "";
    let inQuotes = false;
    for (const char of line) {
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        values.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = values[i] ?? "";
    });
    return row;
  });
}

const validCategories = new Set([
  "nlp", "cv", "recommendation", "forecasting", "optimization", "generative_ai", "other",
]);
const validReadiness = new Set(["none", "raw", "partial", "clean", "production"]);

function rowToIdea(row: Record<string, string>): Idea {
  const cat = (row.category ?? "other").toLowerCase();
  const readiness = (row.dataReadiness ?? row.data_readiness ?? "none").toLowerCase();
  return {
    id: uuid(),
    title: row.title ?? "Untitled",
    description: row.description ?? "",
    category: (validCategories.has(cat) ? cat : "other") as Category,
    proposedBy: row.proposedBy ?? row.proposed_by ?? "Unknown",
    existingData: row.existingData ?? row.existing_data ?? "",
    dataReadiness: (validReadiness.has(readiness) ? readiness : "none") as DataReadiness,
  };
}

export function IdeaUploadForm() {
  const fileRef = useRef<HTMLInputElement>(null);
  const { setIdeas, ideas } = useAppStore();
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback(
    async (file: File) => {
      const text = await file.text();
      let rows: Record<string, string>[];

      if (file.name.endsWith(".json")) {
        const parsed = JSON.parse(text);
        rows = Array.isArray(parsed) ? parsed : [parsed];
      } else {
        rows = parseCSV(text);
      }

      if (rows.length === 0) {
        toast.error("No valid data found in file");
        return;
      }

      const newIdeas = rows.map(rowToIdea);
      setIdeas([...ideas, ...newIdeas]);
      toast.success(`Imported ${newIdeas.length} ideas`);
    },
    [ideas, setIdeas]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
      if (fileRef.current) fileRef.current.value = "";
    },
    [processFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files?.[0];
      if (file && (file.name.endsWith(".csv") || file.name.endsWith(".json"))) {
        processFile(file);
      } else {
        toast.error("Please drop a .csv or .json file");
      }
    },
    [processFile]
  );

  const loadSample = useCallback(async () => {
    const res = await fetch("/sample-ideas.csv");
    const text = await res.text();
    const rows = parseCSV(text);
    const newIdeas = rows.map(rowToIdea);
    setIdeas(newIdeas);
    toast.success(`Loaded ${newIdeas.length} sample ideas`);
  }, [setIdeas]);

  return (
    <div className="space-y-3">
      <Input
        ref={fileRef}
        type="file"
        accept=".csv,.json"
        onChange={handleChange}
        className="hidden"
        id="file-upload"
      />

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`
          flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed
          px-6 py-5 text-center transition-colors
          ${isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/50"
          }
        `}
      >
        <div className={`flex h-10 w-10 items-center justify-center rounded-full ${isDragging ? "bg-primary/10" : "bg-muted"}`}>
          <FileUp className={`h-5 w-5 ${isDragging ? "text-primary" : "text-muted-foreground"}`} />
        </div>
        <div>
          <p className="text-sm font-medium">
            {isDragging ? "Drop file here" : "Drag & drop a file, or click to browse"}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            Supports CSV and JSON formats
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
          <Upload className="mr-2 h-3.5 w-3.5" />
          Upload CSV/JSON
        </Button>
        <Button variant="secondary" size="sm" onClick={loadSample}>
          <FileDown className="mr-2 h-3.5 w-3.5" />
          Load Sample Data
        </Button>
      </div>
    </div>
  );
}
