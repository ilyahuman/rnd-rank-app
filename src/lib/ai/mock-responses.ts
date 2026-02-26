/**
 * Mock AI responses for demo mode (MOCK_AI=true).
 *
 * These functions generate realistic-looking responses based on the actual
 * input ideas/constraints — so they work with any user-uploaded data,
 * not just hardcoded demo ideas.
 */

import type { Idea } from "@/lib/schemas/idea";
import type { Constraints } from "@/lib/schemas/constraints";
import type { IdeaScore, RankingResponse, PlaybookTip } from "@/lib/schemas/ranking";
import type { Plan } from "@/lib/schemas/plan";
import type { ExperimentCard } from "@/lib/schemas/experiment-card";

// Simulate AI processing delay
export function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const dataReadinessScore: Record<string, number> = {
  production: 10,
  clean: 8,
  partial: 6,
  raw: 4,
  none: 2,
};

const categoryRationales: Record<string, string> = {
  forecasting:
    "Time-series forecasting with strong data foundation enables direct business impact through improved planning accuracy.",
  recommendation:
    "Recommendation systems with production data offer low-risk, high-impact upgrades with measurable engagement metrics.",
  cv: "Computer vision projects require significant data and compute investment but can automate high-value manual processes.",
  nlp: "NLP pipelines are straightforward to build with modern LLMs but value depends heavily on data quality and user adoption.",
  optimization:
    "Optimization problems have clear ROI potential but require careful constraint modeling and domain expertise.",
  generative_ai:
    "Generative AI is cutting-edge but carries higher research risk and harder-to-validate outputs.",
  other:
    "Cross-domain project with unique requirements. Success depends on clear problem definition and measurable outcomes.",
};

/**
 * Generate mock ranking scores for any set of ideas.
 */
export function generateMockRankings(
  ideas: Idea[],
  constraints: Constraints
): RankingResponse {
  const w = constraints.priorityWeights;

  const scored: IdeaScore[] = ideas.map((idea) => {
    // Deterministic but varied scores based on idea properties
    const hash = simpleHash(idea.title);
    const dr = dataReadinessScore[idea.dataReadiness] ?? 5;

    // Data-ready ideas get higher impact, lower effort/risk
    const dataBoost = Math.floor(dr / 4); // 0, 1, or 2
    const impact = clamp(5 + (hash % 4) + dataBoost, 4, 10);
    const effort = clamp(3 + ((hash >> 3) % 4) - dataBoost, 3, 8);
    const risk = clamp(2 + ((hash >> 6) % 4), 2, 7);

    // Composite: higher impact & data readiness = better; higher effort & risk = worse
    const composite =
      Math.round(
        (impact * w.impact +
          (10 - effort) * w.effort +
          (10 - risk) * w.risk +
          dr * w.dataReadiness) *
          100
      ) / 100;

    const tier: IdeaScore["tier"] =
      composite >= 6.5 ? "top_pick" : composite >= 4.0 ? "consider" : "defer";

    const baseRationale =
      categoryRationales[idea.category] || categoryRationales.other;

    return {
      ideaId: idea.id,
      scores: { impact, effort, risk, dataReadiness: dr },
      compositeScore: composite,
      rationale: `${baseRationale} Data readiness is "${idea.dataReadiness}" which ${dr >= 8 ? "significantly reduces ramp-up time" : dr >= 6 ? "requires moderate preparation" : "needs substantial data engineering effort"}.`,
      estimatedCostUsd: Math.round((effort * 4000 + risk * 2000) / 1000) * 1000,
      estimatedWeeks: Math.max(4, Math.round(effort * 1.5)),
      estimatedTeamSize: Math.max(1, Math.round(effort / 3)),
      tier,
    };
  });

  scored.sort((a, b) => b.compositeScore - a.compositeScore);

  const topCount = scored.filter((s) => s.tier === "top_pick").length;
  const considerCount = scored.filter((s) => s.tier === "consider").length;
  const deferCount = scored.filter((s) => s.tier === "defer").length;
  const topNames = scored
    .filter((s) => s.tier === "top_pick")
    .map((s) => {
      const idea = ideas.find((i) => i.id === s.ideaId);
      return idea?.title ?? s.ideaId;
    })
    .join(", ");

  const summary = `Portfolio analysis: ${scored.length} ideas evaluated against ${constraints.riskTolerance} risk tolerance. ${topCount} top picks (${topNames || "none"}) are recommended for immediate execution. ${considerCount} ideas are viable candidates for the next cycle. ${deferCount} ideas are deferred due to insufficient data readiness or unfavorable risk/effort profiles. Total estimated budget for top picks: $${scored.filter((s) => s.tier === "top_pick").reduce((sum, s) => sum + s.estimatedCostUsd, 0).toLocaleString()}.`;

  return { rankings: scored, summary };
}

/**
 * Generate mock 30-60-90 day plan based on ranked ideas.
 */
export function generateMockPlan(
  ideas: Idea[],
  rankings: IdeaScore[],
  constraints: Constraints
): Plan {
  const topRankings = rankings
    .filter((r) => r.tier !== "defer")
    .sort((a, b) => b.compositeScore - a.compositeScore);
  const ideaMap = new Map(ideas.map((i) => [i.id, i]));

  const phase1Ideas = topRankings.slice(0, Math.min(2, topRankings.length));
  const phase2Ideas = topRankings.slice(2, Math.min(4, topRankings.length));
  const phase3Ideas = topRankings.slice(4);

  const getNames = (items: IdeaScore[]) =>
    items.map((r) => ideaMap.get(r.ideaId)?.title ?? r.ideaId);

  const totalCost = topRankings.reduce(
    (sum, r) => sum + r.estimatedCostUsd,
    0
  );

  const p1Names = getNames(phase1Ideas);
  const p2Names = getNames(phase2Ideas);
  const p3Names = getNames(phase3Ideas);

  return {
    overallStrategy: `Execute a phased rollout prioritizing ${topRankings.length} non-deferred ideas within the $${constraints.totalBudgetUsd.toLocaleString()} budget and ${constraints.teamSize}-person team over ${constraints.timelineWeeks} weeks. Phase 1 builds foundations with ${p1Names.join(" and ") || "initial setup"}. Phase 2 scales to ${p2Names.join(" and ") || "second-wave projects"}. Phase 3 validates remaining candidates and presents results to leadership.`,
    totalEstimatedCost: Math.min(totalCost, constraints.totalBudgetUsd),
    phases: [
      {
        phase: "30-day",
        goals: [
          `Deploy ${p1Names[0] || "top priority project"} MVP`,
          "Set up ML infrastructure (experiment tracking, model registry, CI/CD)",
          ...(p1Names[1]
            ? [`Begin data exploration for ${p1Names[1]}`]
            : []),
        ],
        milestones: [
          "Week 1: ML platform setup and data pipeline configuration",
          `Week 2: ${p1Names[0] || "Primary model"} baseline trained and evaluated`,
          `Week 3: ${p1Names[0] || "Primary"} API endpoint deployed to staging`,
          "Week 4: Stakeholder demo with historical validation results",
        ],
        deliverables: [
          `${p1Names[0] || "Primary project"} MVP with initial performance benchmarks`,
          "ML infrastructure documentation and team onboarding guide",
          ...(p1Names[1]
            ? [`${p1Names[1]} data audit report`]
            : []),
        ],
        budgetAllocationPercent: 25,
        teamAllocation: [
          { role: "ML Engineer", count: Math.min(2, constraints.teamSize) },
          { role: "Data Engineer", count: 1 },
          ...(constraints.teamSize > 3
            ? [{ role: "Product Manager", count: 1 }]
            : []),
        ],
        keyRisks: [
          "Data quality issues may reduce initial model accuracy",
          "Infrastructure setup may take longer than expected on legacy systems",
        ],
        goNoGoGate: `Primary model achieves baseline performance targets and API latency <200ms. If not met: extend Phase 1 by 1 week for iteration.`,
      },
      {
        phase: "60-day",
        goals: [
          `Scale ${p1Names[0] || "primary project"} to production`,
          ...(p2Names.length > 0
            ? p2Names.map((n) => `Build and evaluate ${n}`)
            : ["Evaluate second-wave candidates"]),
        ],
        milestones: [
          `Week 5: ${p1Names[0] || "Primary"} integrated with production systems`,
          `Week 6: ${p2Names[0] || "Secondary"} model training complete`,
          "Week 7: A/B test or evaluation launched",
          "Week 8: Mid-cycle progress review with stakeholders",
        ],
        deliverables: [
          `${p1Names[0] || "Primary project"} in production with monitoring`,
          ...(p2Names.length > 0
            ? [`${p2Names.join(", ")} evaluation results`]
            : ["Second-wave project feasibility reports"]),
        ],
        budgetAllocationPercent: 45,
        teamAllocation: [
          { role: "ML Engineer", count: Math.min(2, constraints.teamSize) },
          { role: "Data Engineer", count: 1 },
          ...(constraints.teamSize > 3
            ? [{ role: "Backend Engineer", count: 1 }]
            : []),
          ...(constraints.teamSize > 4
            ? [{ role: "Product Manager", count: 1 }]
            : []),
        ],
        keyRisks: [
          "A/B tests may show neutral results requiring model architecture changes",
          "Production scaling may reveal latency or throughput bottlenecks",
        ],
        goNoGoGate: `Production metrics meet targets. A/B test shows statistically significant improvement (p<0.05). If not: pivot model architecture before Phase 3 scaling.`,
      },
      {
        phase: "90-day",
        goals: [
          "Scale validated projects to full production",
          ...(p3Names.length > 0
            ? [`Evaluate deferred candidates: ${p3Names.join(", ")}`]
            : ["Evaluate candidates for next R&D cycle"]),
          "Present portfolio results to leadership",
        ],
        milestones: [
          "Week 9: All validated projects rolled out to full traffic/scope",
          "Week 10: Final model training and evaluation cycles complete",
          "Week 11: End-to-end integration testing and monitoring setup",
          "Week 12: Executive presentation with ROI analysis and next-cycle proposal",
        ],
        deliverables: [
          "All validated projects in production with monitoring dashboards",
          "ROI report quantifying business impact",
          "Proposal for next R&D cycle with prioritized remaining ideas",
        ],
        budgetAllocationPercent: 30,
        teamAllocation: [
          { role: "ML Engineer", count: Math.min(2, constraints.teamSize) },
          { role: "Data Engineer", count: 1 },
          { role: "DevOps Engineer", count: 1 },
          ...(constraints.teamSize > 4
            ? [{ role: "Product Manager", count: 1 }]
            : []),
        ],
        keyRisks: [
          "Production scaling may reveal performance bottlenecks",
          "Team fatigue from sustained delivery pace across multiple projects",
        ],
        goNoGoGate: `All deployed projects demonstrate measurable business impact. Projects meeting criteria get production support budget; others enter maintenance mode.`,
      },
    ],
  };
}

/**
 * Generate a mock experiment card for any idea + score combination.
 */
export function generateMockExperimentCard(
  idea: Idea,
  score: IdeaScore
): ExperimentCard {
  const isHighData = ["clean", "production"].includes(idea.dataReadiness);

  return {
    ideaId: idea.id,
    ideaTitle: idea.title,
    problemStatement: `Current approaches to ${idea.title.toLowerCase()} are insufficient, resulting in suboptimal outcomes. ${idea.description} This initiative aims to leverage ${idea.category === "generative_ai" ? "generative AI" : idea.category === "cv" ? "computer vision" : idea.category === "nlp" ? "natural language processing" : idea.category} techniques to deliver measurable improvements.`,
    hypothesis: `If we build ${idea.title.toLowerCase()} using ${idea.category === "forecasting" ? "hybrid classical + neural approaches" : idea.category === "recommendation" ? "a hybrid neural architecture" : idea.category === "cv" ? "transfer learning with fine-tuning" : idea.category === "nlp" ? "a RAG pipeline with domain-specific embeddings" : idea.category === "optimization" ? "combinatorial optimization with ML-driven heuristics" : "modern AI techniques"}, then we can achieve significant improvement over the baseline, because ${isHighData ? "the existing data foundation enables rapid iteration and reliable evaluation" : "targeted data engineering will unlock signal currently unavailable to manual processes"}.`,
    dataset: {
      description: idea.existingData || "To be identified during discovery phase",
      source: `Internal data systems and ${idea.category === "nlp" ? "document repositories" : idea.category === "cv" ? "image capture pipeline" : "operational databases"}`,
      estimatedSize: isHighData
        ? "Sufficient for ML training (>10K samples)"
        : "Requires augmentation to reach minimum viable dataset size",
      readinessActions: [
        `Audit existing data: "${idea.existingData || "No existing data"}"`,
        ...(idea.dataReadiness === "raw" || idea.dataReadiness === "none"
          ? [
              "Design and implement data collection pipeline",
              "Create labeling guidelines and annotate initial dataset",
            ]
          : []),
        ...(idea.dataReadiness === "partial"
          ? [
              "Fill data gaps and handle missing values",
              "Validate data quality with domain experts",
            ]
          : []),
        ...(idea.dataReadiness === "clean" || idea.dataReadiness === "production"
          ? [
              "Create reproducible train/validation/test splits",
              "Document data lineage and versioning",
            ]
          : []),
      ],
    },
    methodology: [
      "Exploratory data analysis and baseline establishment",
      `Implement primary approach: ${idea.category === "forecasting" ? "ensemble of classical (ARIMA/Prophet) and neural (N-BEATS/TFT) models" : idea.category === "recommendation" ? "two-tower neural model with attention mechanism" : idea.category === "cv" ? "fine-tuned vision transformer with augmentation" : idea.category === "nlp" ? "RAG pipeline with reranking and structured output" : idea.category === "optimization" ? "constraint programming with ML-driven variable ordering" : "iterative model development with cross-validation"}`,
      "Benchmark against simple baseline (rule-based or classical ML)",
      "Perform error analysis and feature importance evaluation",
      `Deploy to ${score.tier === "top_pick" ? "staging environment for integration testing" : "internal evaluation environment"}`,
      "Run controlled evaluation for minimum 2 weeks",
      "Document results and present to stakeholders",
    ],
    successMetrics: [
      {
        name: "Primary Performance Metric",
        target: `>${score.scores.impact * 8}% improvement over baseline`,
        measurement: "Controlled evaluation on holdout dataset with statistical significance testing",
      },
      {
        name: "Latency / Throughput",
        target: `P99 latency <${score.scores.effort <= 5 ? "200ms" : "500ms"} in production`,
        measurement: "Load testing during staging deployment",
      },
      {
        name: "Business Impact",
        target: "Measurable improvement in target KPI within 30 days of deployment",
        measurement: "Pre/post deployment comparison with appropriate attribution",
      },
    ],
    goNoGoCriteria: {
      go: [
        `Primary metric exceeds ${score.scores.impact * 5}% improvement threshold`,
        "Stakeholders validate results as actionable",
        `System operates within $${score.estimatedCostUsd.toLocaleString()} budget`,
      ],
      noGo: [
        "Primary metric shows <5% improvement after 2 iteration cycles",
        "Data quality issues prevent reliable evaluation",
        `Estimated production cost exceeds ${Math.round(score.estimatedCostUsd * 1.5).toLocaleString()} USD`,
      ],
      pivotOptions: [
        "Simplify scope to highest-value sub-problem if full scope underperforms",
        "Switch to alternative modeling approach if primary method plateaus",
        "Reframe as data infrastructure project if data readiness is the bottleneck",
      ],
    },
  };
}

/**
 * Generate mock playbook tips dynamically based on portfolio composition.
 */
export function generateMockPlaybookTips(
  ideas: Idea[],
  constraints: Constraints
): PlaybookTip[] {
  const tips: PlaybookTip[] = [];

  // Always include experiment design tip
  tips.push({
    section: "Experiment Design",
    text: `With ${ideas.length} ideas to evaluate, define clear hypotheses upfront: "If we [implement X], then [Y will improve], because [Z mechanism]." This portfolio has ${ideas.filter((i) => i.dataReadiness === "production" || i.dataReadiness === "clean").length} data-ready ideas — prioritize those for fast validation.`,
  });

  // Data readiness tip based on actual distribution
  const readinessCounts = ideas.reduce(
    (acc, i) => {
      acc[i.dataReadiness] = (acc[i.dataReadiness] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
  const lowReadiness = (readinessCounts["none"] ?? 0) + (readinessCounts["raw"] ?? 0);
  const highReadiness = (readinessCounts["clean"] ?? 0) + (readinessCounts["production"] ?? 0);

  if (lowReadiness > 0) {
    tips.push({
      section: "Data Readiness",
      text: `${lowReadiness} of ${ideas.length} ideas have "None" or "Raw" data readiness. Budget an additional 30-50% timeline for these projects. Consider pairing them with the ${highReadiness} data-ready ideas to share infrastructure and pipelines.`,
    });
  } else {
    tips.push({
      section: "Data Readiness",
      text: `All ${ideas.length} ideas have at least partial data readiness — this is a strong portfolio. Focus on data versioning and reproducible train/test splits to accelerate iteration cycles.`,
    });
  }

  // Category-specific tip based on most common categories
  const categoryCounts = ideas.reduce(
    (acc, i) => {
      acc[i.category] = (acc[i.category] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2);

  const categoryTipMap: Record<string, string> = {
    forecasting: "Time-series projects benefit from hybrid classical + neural approaches. Always benchmark against ARIMA/Prophet baselines — they're surprisingly competitive and help quantify the value of more complex models.",
    recommendation: "Recommendation systems need A/B testing infrastructure from day one. Offline metrics (NDCG, MAP) don't always correlate with online impact — plan for controlled experiments.",
    cv: "Computer vision projects are data-hungry. With transfer learning, 5-10K labeled images is often sufficient for a strong baseline. Invest in annotation tooling and quality assurance early.",
    nlp: "Modern LLMs have dramatically reduced NLP project timelines. Start with a RAG pipeline before fine-tuning — it's faster to iterate and easier to debug. Monitor for hallucinations in production.",
    optimization: "Optimization problems require careful constraint modeling. Invest time in problem formulation before jumping to solvers. Simple heuristics often provide 80% of the optimal solution.",
    generative_ai: "Generative AI outputs are hard to evaluate automatically. Build human evaluation loops early. Prompt engineering and retrieval augmentation often outperform fine-tuning for PoC stage.",
    other: "Cross-domain projects benefit from clear problem decomposition. Break the problem into measurable sub-tasks and validate each independently.",
  };

  if (topCategories.length > 0) {
    const [topCat, topCount] = topCategories[0];
    tips.push({
      section: "Portfolio Strategy",
      text: `Your portfolio is concentrated in ${topCat} (${topCount} ideas). ${categoryTipMap[topCat] ?? categoryTipMap.other} ${topCategories.length > 1 ? `Secondary focus: ${topCategories[1][0]} (${topCategories[1][1]} ideas).` : ""}`,
    });
  }

  // Risk/budget tip based on constraints
  tips.push({
    section: "Resource Planning",
    text: `With a $${constraints.totalBudgetUsd.toLocaleString()} budget, ${constraints.teamSize}-person team, and ${constraints.timelineWeeks}-week timeline, focus on ${constraints.riskTolerance === "low" ? "proven approaches with high data readiness" : constraints.riskTolerance === "high" ? "ambitious ideas that could deliver outsized returns" : "a balanced mix of safe bets and higher-risk experiments"}. At ${constraints.riskTolerance} risk tolerance, ${constraints.riskTolerance === "low" ? "defer ideas with raw/no data" : constraints.riskTolerance === "high" ? "consider funding data collection for promising ideas" : "prioritize ideas with partial+ data readiness"}.`,
  });

  // Phased execution tip
  tips.push({
    section: "Phased Execution",
    text: `Use a 30-60-90 day framework across your ${constraints.timelineWeeks}-week timeline. Days 1-30: build working end-to-end pipelines for top picks (not optimal performance). Days 31-60: iterate on model performance and run A/B tests. Days 61-${constraints.timelineWeeks * 7}: production hardening, monitoring dashboards, and stakeholder demos with ROI analysis.`,
  });

  return tips;
}

/**
 * Generate mock playbook tips relevant to a specific experiment card.
 */
export function generateMockExperimentTips(idea: Idea): PlaybookTip[] {
  const tips: PlaybookTip[] = [
    {
      section: "Experiment Design",
      text: "Go/No-Go criteria should be established upfront. Define what \"good enough\" looks like for the first phase, and what would cause you to stop or pivot. This prevents the sunk cost fallacy.",
    },
  ];

  if (idea.dataReadiness === "none" || idea.dataReadiness === "raw") {
    tips.push({
      section: "Data Readiness",
      text: "Budget 2-4 weeks for data preparation with raw data. Consider synthetic data generation as a stopgap measure while real data pipelines are built.",
    });
  }

  if (idea.category === "forecasting") {
    tips.push({
      section: "Resource Estimation",
      text: "Forecasting: 1-3 engineers, 4-8 weeks, $5K-20K. Classical methods often compete well with ML — always benchmark against ARIMA/Prophet baselines.",
    });
  } else if (idea.category === "cv") {
    tips.push({
      section: "Resource Estimation",
      text: "Computer Vision: 2-3 engineers, 8-14 weeks, $15K-60K. Data labeling is often the bottleneck — plan for annotation tooling and quality assurance.",
    });
  } else if (idea.category === "nlp") {
    tips.push({
      section: "Resource Estimation",
      text: "NLP projects: 2-4 engineers, 6-12 weeks, $20K-80K compute costs. GPU requirements are high for fine-tuning LLMs.",
    });
  } else if (idea.category === "recommendation") {
    tips.push({
      section: "Resource Estimation",
      text: "Recommendation systems: 2-3 engineers, 8-12 weeks, $10K-40K. A/B testing infrastructure is critical for validating improvements.",
    });
  } else if (idea.category === "optimization") {
    tips.push({
      section: "Resource Estimation",
      text: "Optimization: 1-2 engineers, 6-10 weeks, $10K-30K. Problem formulation is the hardest part — invest time in constraint modeling.",
    });
  } else {
    tips.push({
      section: "Resource Estimation",
      text: "Always add a 20% contingency buffer to estimates. Hardware costs (GPUs, storage) are often underestimated.",
    });
  }

  tips.push({
    section: "Risk Management",
    text: "Build integration mocks early. The best model is worthless if it can't connect to existing systems. Fix the scope at each phase gate — new ideas go into a backlog.",
  });

  return tips;
}

// ── Mock Knowledge Graph Generator ────────────────────────────────────

import type { GraphNode, GraphEdge } from "@/lib/schemas/memory";

const techKeywords: [RegExp, string, string][] = [
  [/xgboost/i, "XGBoost", "tech_xgboost"],
  [/pytorch/i, "PyTorch", "tech_pytorch"],
  [/tensorflow/i, "TensorFlow", "tech_tensorflow"],
  [/\barima\b/i, "ARIMA", "tech_arima"],
  [/n-beats|nbeats/i, "N-BEATS", "tech_nbeats"],
  [/resnet/i, "ResNet", "tech_resnet"],
  [/\brag\b/i, "RAG Pipeline", "tech_rag_pipeline"],
  [/graph analytics/i, "Graph Analytics", "tech_graph_analytics"],
  [/reinforcement learning/i, "Reinforcement Learning", "tech_reinforcement_learning"],
  [/gpt|llm|large language/i, "GPT-4o-mini", "tech_gpt4o_mini"],
  [/collaborative filtering/i, "Collaborative Filtering", "tech_collaborative_filtering"],
  [/\bshap\b/i, "SHAP Analysis", "tech_shap"],
  [/transfer learning/i, "Transfer Learning", "tech_transfer_learning"],
  [/\bneural\b/i, "Neural Networks", "tech_neural_networks"],
  [/transformer/i, "Transformer", "tech_transformer"],
  [/\bocr\b/i, "OCR", "tech_ocr"],
  [/a\/b test/i, "A/B Testing", "tech_ab_testing"],
  [/prophet/i, "Prophet", "tech_prophet"],
  [/simulation/i, "Simulation", "tech_simulation"],
  [/\bcnn\b|convolutional/i, "CNN", "tech_cnn"],
  [/\blstm\b/i, "LSTM", "tech_lstm"],
  [/random forest/i, "Random Forest", "tech_random_forest"],
  [/gradient boost/i, "Gradient Boosting", "tech_gradient_boosting"],
  [/\bbert\b/i, "BERT", "tech_bert"],
  [/computer vision/i, "Computer Vision", "tech_computer_vision"],
  [/speech.to.text|diarization/i, "Speech-to-Text", "tech_speech_to_text"],
  [/sentiment/i, "Sentiment Analysis", "tech_sentiment_analysis"],
  [/anomaly detect/i, "Anomaly Detection", "tech_anomaly_detection"],
];

const categoryDomainMap: Record<string, { label: string; id: string }> = {
  forecasting: { label: "Time-Series Forecasting", id: "domain_forecasting" },
  recommendation: { label: "Recommendation Systems", id: "domain_recommendation" },
  cv: { label: "Computer Vision", id: "domain_cv" },
  nlp: { label: "Natural Language Processing", id: "domain_nlp" },
  optimization: { label: "Optimization", id: "domain_optimization" },
  generative_ai: { label: "Generative AI", id: "domain_generative_ai" },
  other: { label: "Machine Learning", id: "domain_ml" },
};

const categoryMetricMap: Record<string, { label: string; id: string }[]> = {
  forecasting: [{ label: "MAPE", id: "metric_mape" }, { label: "AUC-ROC", id: "metric_auc_roc" }],
  recommendation: [{ label: "Click-Through Rate", id: "metric_ctr" }, { label: "Revenue Lift", id: "metric_revenue_lift" }],
  cv: [{ label: "Precision", id: "metric_precision" }, { label: "Recall", id: "metric_recall" }],
  nlp: [{ label: "ROUGE Score", id: "metric_rouge" }, { label: "Latency (p99)", id: "metric_latency" }],
  optimization: [{ label: "Cost Savings", id: "metric_cost_savings" }, { label: "Throughput", id: "metric_throughput" }],
  generative_ai: [{ label: "Quality Score", id: "metric_quality" }, { label: "Latency (p99)", id: "metric_latency" }],
  other: [{ label: "Accuracy", id: "metric_accuracy" }],
};

const categoryRiskMap: Record<string, { label: string; id: string }> = {
  forecasting: { label: "Model Drift", id: "risk_model_drift" },
  recommendation: { label: "Cold Start Problem", id: "risk_cold_start" },
  cv: { label: "Data Quality Issues", id: "risk_data_quality" },
  nlp: { label: "Hallucination Risk", id: "risk_hallucination" },
  optimization: { label: "Constraint Modeling Errors", id: "risk_constraint_errors" },
  generative_ai: { label: "Output Quality Variance", id: "risk_output_quality" },
  other: { label: "Data Quality Issues", id: "risk_data_quality" },
};

/**
 * Generate mock knowledge graph data dynamically from actual ideas.
 */
export function generateMockGraphData(ideas: Idea[]): {
  nodes: GraphNode[];
  edges: GraphEdge[];
} {
  const nodeMap = new Map<string, GraphNode>();
  const edges: GraphEdge[] = [];

  const addNode = (id: string, label: string, type: GraphNode["type"]) => {
    if (!nodeMap.has(id)) {
      nodeMap.set(id, { id, label, type });
    }
  };

  const addEdge = (
    source: string,
    target: string,
    relationship: GraphEdge["relationship"],
    weight = 1
  ) => {
    edges.push({ source, target, relationship, weight });
  };

  for (const idea of ideas) {
    const ideaId = `idea_${idea.id}`;
    const text = `${idea.title} ${idea.description} ${idea.existingData ?? ""}`;

    // Idea node
    addNode(ideaId, idea.title, "Idea");

    // Person node
    if (idea.proposedBy) {
      const personId = `person_${idea.proposedBy.toLowerCase().replace(/\s+/g, "_")}`;
      addNode(personId, idea.proposedBy, "Person");
      addEdge(ideaId, personId, "PROPOSED_BY");
    }

    // Dataset node from existingData
    if (idea.existingData) {
      const dsId = `ds_${idea.id}`;
      const dsLabel =
        idea.existingData.length > 50
          ? idea.existingData.slice(0, 47) + "..."
          : idea.existingData;
      addNode(dsId, dsLabel, "Dataset");
      addEdge(ideaId, dsId, "REQUIRES_DATASET");
    }

    // Domain node
    const domain = categoryDomainMap[idea.category] ?? categoryDomainMap.other;
    addNode(domain.id, domain.label, "Domain");
    addEdge(ideaId, domain.id, "BELONGS_TO_DOMAIN");

    // Technology nodes from description keyword matching
    for (const [regex, label, techId] of techKeywords) {
      if (regex.test(text)) {
        addNode(techId, label, "Technology");
        addEdge(ideaId, techId, "USES_TECHNOLOGY", 0.8 + Math.random() * 0.2);
      }
    }

    // Metric nodes from category
    const metrics = categoryMetricMap[idea.category] ?? categoryMetricMap.other;
    for (const m of metrics) {
      addNode(m.id, m.label, "Metric");
      addEdge(ideaId, m.id, "MEASURES", 0.7 + Math.random() * 0.3);
    }

    // Risk node from category
    const risk = categoryRiskMap[idea.category] ?? categoryRiskMap.other;
    addNode(risk.id, risk.label, "Risk");
    addEdge(ideaId, risk.id, "MITIGATES_RISK", 0.5 + Math.random() * 0.5);
  }

  // Cross-idea relationships for ideas sharing the same category
  const byCategory = new Map<string, string[]>();
  for (const idea of ideas) {
    const arr = byCategory.get(idea.category) ?? [];
    arr.push(`idea_${idea.id}`);
    byCategory.set(idea.category, arr);
  }
  for (const group of byCategory.values()) {
    for (let i = 0; i < group.length - 1 && i < 3; i++) {
      addEdge(group[i], group[i + 1], "RELATED_TO", 0.4 + Math.random() * 0.3);
    }
  }

  // Domain-to-domain relationships
  const domainIds = [...nodeMap.values()]
    .filter((n) => n.type === "Domain")
    .map((n) => n.id);
  if (domainIds.length >= 2) {
    // Create a "Machine Learning" hub node if not already present
    addNode("domain_ml", "Machine Learning", "Domain");
    for (const dId of domainIds) {
      if (dId !== "domain_ml") {
        addEdge("domain_ml", dId, "RELATED_TO", 0.6);
      }
    }
  }

  return { nodes: Array.from(nodeMap.values()), edges };
}

// Simple deterministic hash for consistent mock scores
function simpleHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
