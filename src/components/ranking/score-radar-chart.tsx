"use client";

import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useAppStore } from "@/lib/store/app-store";

const COLORS = [
  "#2563eb", "#dc2626", "#16a34a", "#ca8a04", "#9333ea",
  "#0891b2", "#e11d48", "#65a30d", "#d97706", "#7c3aed",
];

export function ScoreRadarChart() {
  const { rankings, ideas } = useAppStore();

  if (rankings.length === 0) return null;

  const ideaMap = new Map(ideas.map((i) => [i.id, i]));
  const topRankings = rankings.slice(0, 5);

  const data = [
    { dimension: "Impact" },
    { dimension: "Effort" },
    { dimension: "Risk" },
    { dimension: "Data Ready" },
  ].map((d) => {
    const item: Record<string, string | number> = { dimension: d.dimension };
    topRankings.forEach((r) => {
      const name = ideaMap.get(r.ideaId)?.title ?? r.ideaId;
      const key = d.dimension.toLowerCase().replace(" ", "");
      const scoreMap: Record<string, number> = {
        impact: r.scores.impact,
        effort: r.scores.effort,
        risk: r.scores.risk,
        dataready: r.scores.dataReadiness,
      };
      item[name] = scoreMap[key] ?? 0;
    });
    return item;
  });

  return (
    <ResponsiveContainer width="100%" height={350}>
      <RadarChart data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey="dimension" />
        <PolarRadiusAxis domain={[0, 10]} />
        {topRankings.map((r, i) => {
          const name = ideaMap.get(r.ideaId)?.title ?? r.ideaId;
          return (
            <Radar
              key={r.ideaId}
              name={name}
              dataKey={name}
              stroke={COLORS[i % COLORS.length]}
              fill={COLORS[i % COLORS.length]}
              fillOpacity={0.1}
            />
          );
        })}
        <Legend />
      </RadarChart>
    </ResponsiveContainer>
  );
}
