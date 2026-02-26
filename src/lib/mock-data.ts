import type { Idea } from "./schemas/idea";
import type { Constraints } from "./schemas/constraints";
import type { IdeaScore, PlaybookTip } from "./schemas/ranking";
import type { Plan } from "./schemas/plan";
import type { ExperimentCard } from "./schemas/experiment-card";
import type { GraphNode, GraphEdge } from "./schemas/memory";
import { generateMockPlaybookTips, generateMockGraphData } from "./ai/mock-responses";

export const MOCK_IDEAS: Idea[] = [
  { id: "idea-1", title: "Customer Churn Predictor", description: "Build ML model to predict customer churn using behavioral signals, payment history, and support tickets. Deploy as real-time scoring API.", category: "forecasting", proposedBy: "Sarah Chen", existingData: "2 years of customer data with churn labels", dataReadiness: "clean" },
  { id: "idea-2", title: "Visual Quality Inspector", description: "Computer vision system for automated defect detection on manufacturing line. Uses transfer learning on existing ResNet backbone.", category: "cv", proposedBy: "Marcus Johnson", existingData: "10k labeled defect images from 3 product lines", dataReadiness: "partial" },
  { id: "idea-3", title: "Smart Doc Summarizer", description: "RAG pipeline to summarize internal R&D documents and generate executive briefs. Integrates with existing document management system.", category: "nlp", proposedBy: "Priya Sharma", existingData: "Internal wiki with 50k+ documents", dataReadiness: "raw" },
  { id: "idea-4", title: "Recommendation Engine v2", description: "Upgrade recommendation system from collaborative filtering to hybrid neural approach. A/B test against current baseline.", category: "recommendation", proposedBy: "Alex Rivera", existingData: "Full user interaction logs and item catalog", dataReadiness: "production" },
  { id: "idea-5", title: "Demand Forecasting Hub", description: "Time-series forecasting for inventory planning across 200+ SKUs. Combine classical ARIMA with neural approaches (N-BEATS).", category: "forecasting", proposedBy: "Wei Zhang", existingData: "3 years of daily sales data per SKU", dataReadiness: "clean" },
  { id: "idea-6", title: "AI Code Review Bot", description: "LLM-powered code review assistant that checks for security vulnerabilities, style issues, and suggests improvements.", category: "generative_ai", proposedBy: "Jordan Lee", existingData: "Historical PR reviews and codebase", dataReadiness: "raw" },
  { id: "idea-7", title: "Route Optimizer", description: "Combinatorial optimization for delivery fleet routing. Minimize fuel costs while meeting time windows.", category: "optimization", proposedBy: "Fatima Al-Hassan", existingData: "GPS traces and delivery schedules for 6 months", dataReadiness: "partial" },
  { id: "idea-8", title: "Sentiment Dashboard", description: "Real-time NLP pipeline for social media sentiment analysis. Track brand perception across platforms.", category: "nlp", proposedBy: "Tom Williams", existingData: "Twitter/Reddit API access configured", dataReadiness: "none" },
  { id: "idea-9", title: "Energy Load Balancer", description: "ML-driven optimization of data center energy consumption. Predict load patterns and pre-cool/heat accordingly.", category: "optimization", proposedBy: "Lisa Park", existingData: "HVAC sensor data from 2 data centers", dataReadiness: "partial" },
  { id: "idea-10", title: "Synthetic Data Generator", description: "Generative AI pipeline to create synthetic training data for rare-event scenarios. Validate statistical fidelity.", category: "generative_ai", proposedBy: "Raj Patel", existingData: "Small labeled datasets for 5 rare-event categories", dataReadiness: "raw" },
  { id: "idea-11", title: "Fraud Detection Engine", description: "Real-time ML pipeline to flag suspicious transactions using behavioral patterns, graph analytics, and velocity checks. Integrate with existing payment gateway.", category: "forecasting", proposedBy: "Dana Kim", existingData: "18 months of labeled transaction data with fraud flags", dataReadiness: "clean" },
  { id: "idea-12", title: "Product Image Tagger", description: "Auto-tag product catalog images with attributes (color, material, style) using fine-tuned vision transformer. Feed tags into search and recommendation systems.", category: "cv", proposedBy: "Sam Ortiz", existingData: "50k product images with partial attribute labels", dataReadiness: "partial" },
  { id: "idea-13", title: "Contract Clause Extractor", description: "NLP system to parse legal contracts and extract key clauses, obligations, deadlines, and renewal dates. Output structured JSON for contract management platform.", category: "nlp", proposedBy: "Emily Tran", existingData: "200 manually annotated contracts", dataReadiness: "raw" },
  { id: "idea-14", title: "Pricing Optimizer", description: "Dynamic pricing engine using reinforcement learning to maximize revenue across product lines. Incorporates competitor pricing, demand elasticity, and inventory levels.", category: "optimization", proposedBy: "Carlos Mendez", existingData: "2 years of pricing and sales data across 500 SKUs", dataReadiness: "production" },
  { id: "idea-15", title: "Meeting Transcription AI", description: "Automatic speech-to-text with speaker diarization, action item extraction, and summary generation for internal meetings. Integrates with calendar and Slack.", category: "nlp", proposedBy: "Hannah Morris", existingData: "500 hours of recorded meetings (no transcripts)", dataReadiness: "raw" },
  { id: "idea-16", title: "Predictive Maintenance Alert", description: "IoT sensor data analysis to predict equipment failures 48 hours in advance. Deploy edge inference models on factory floor gateways.", category: "forecasting", proposedBy: "Viktor Petrov", existingData: "1 year of vibration/temperature sensor readings from 30 machines", dataReadiness: "partial" },
  { id: "idea-17", title: "Customer Support Chatbot v3", description: "LLM-powered chatbot with RAG over knowledge base articles. Handles tier-1 support tickets autonomously with human escalation for complex cases.", category: "generative_ai", proposedBy: "Nina Okafor", existingData: "10k resolved support tickets and 500 KB articles", dataReadiness: "clean" },
  { id: "idea-18", title: "Warehouse Layout Optimizer", description: "Simulation-based optimization of warehouse shelf placement to minimize pick-and-pack travel distance. Uses order co-occurrence patterns.", category: "optimization", proposedBy: "Jake Thompson", existingData: "6 months of order fulfillment logs with item locations", dataReadiness: "clean" },
  { id: "idea-19", title: "Content Moderation Filter", description: "Multi-modal content moderation system for user-generated images and text. Combines NSFW detection, toxicity scoring, and policy violation classification.", category: "cv", proposedBy: "Aisha Patel", existingData: "Labeled moderation queue data from last 3 months", dataReadiness: "partial" },
  { id: "idea-20", title: "Lead Scoring Model", description: "ML model to score inbound leads based on firmographic data, website behavior, and email engagement. Integrate with CRM for automated routing.", category: "recommendation", proposedBy: "Brian Foster", existingData: "CRM export with win/loss labels for 8k opportunities", dataReadiness: "clean" },
  { id: "idea-21", title: "Document OCR Pipeline", description: "Extract structured data from scanned invoices, receipts, and purchase orders using layout-aware OCR and entity recognition.", category: "cv", proposedBy: "Maria Gonzalez", existingData: "5k scanned documents with manual transcriptions", dataReadiness: "partial" },
  { id: "idea-22", title: "Employee Attrition Predictor", description: "Predict employee turnover risk using engagement surveys, performance reviews, and tenure patterns. Surface actionable retention insights for HR.", category: "forecasting", proposedBy: "David Cho", existingData: "3 years of anonymized HR data with attrition labels", dataReadiness: "clean" },
  { id: "idea-23", title: "Supply Chain Risk Monitor", description: "NLP pipeline to scan news, SEC filings, and social media for early warnings about supplier disruptions, geopolitical risks, and natural disasters.", category: "nlp", proposedBy: "Olivia Bennett", existingData: "News API access and supplier database", dataReadiness: "none" },
  { id: "idea-24", title: "Ad Creative Generator", description: "Generative AI system to produce ad copy variations and banner image concepts from product descriptions. A/B test generated creatives against human-designed ones.", category: "generative_ai", proposedBy: "Liam O'Brien", existingData: "Historical ad performance data and brand style guide", dataReadiness: "partial" },
  { id: "idea-25", title: "Network Anomaly Detector", description: "Unsupervised ML model to detect unusual network traffic patterns indicating potential security threats or infrastructure issues in real-time.", category: "other", proposedBy: "Yuki Tanaka", existingData: "6 months of NetFlow logs from 3 data centers", dataReadiness: "raw" },
];

export const MOCK_CONSTRAINTS: Constraints = {
  totalBudgetUsd: 100000,
  teamSize: 5,
  timelineWeeks: 12,
  riskTolerance: "medium",
  priorityWeights: { impact: 0.35, effort: 0.25, risk: 0.2, dataReadiness: 0.2 },
};

export const MOCK_RANKINGS: IdeaScore[] = [
  { ideaId: "idea-4", scores: { impact: 9, effort: 4, risk: 3, dataReadiness: 10 }, compositeScore: 8.35, rationale: "Production-ready data and an existing system to improve make this a low-risk, high-impact upgrade. The A/B testing framework already exists, enabling rapid validation of the hybrid neural approach.", estimatedCostUsd: 25000, estimatedWeeks: 8, estimatedTeamSize: 3, tier: "top_pick" },
  { ideaId: "idea-1", scores: { impact: 9, effort: 5, risk: 3, dataReadiness: 8 }, compositeScore: 7.75, rationale: "Clean labeled data and clear business value (reducing churn directly impacts revenue). Moderate effort due to real-time API deployment requirements, but well-understood problem space.", estimatedCostUsd: 20000, estimatedWeeks: 6, estimatedTeamSize: 2, tier: "top_pick" },
  { ideaId: "idea-5", scores: { impact: 8, effort: 4, risk: 3, dataReadiness: 8 }, compositeScore: 7.60, rationale: "Strong data foundation with 3 years of daily sales data. Classical + neural hybrid approach hedges risk. Direct impact on inventory costs and stockout reduction.", estimatedCostUsd: 15000, estimatedWeeks: 6, estimatedTeamSize: 2, tier: "top_pick" },
  { ideaId: "idea-7", scores: { impact: 7, effort: 6, risk: 4, dataReadiness: 6 }, compositeScore: 6.25, rationale: "Good ROI potential through fuel cost savings. Combinatorial optimization is well-studied but requires careful constraint modeling. Partial data needs enrichment with road network data.", estimatedCostUsd: 30000, estimatedWeeks: 10, estimatedTeamSize: 2, tier: "consider" },
  { ideaId: "idea-2", scores: { impact: 7, effort: 7, risk: 5, dataReadiness: 6 }, compositeScore: 5.75, rationale: "Transfer learning reduces model development effort, but 10k images may be insufficient for all defect types. Manufacturing integration adds deployment complexity and hardware requirements.", estimatedCostUsd: 35000, estimatedWeeks: 12, estimatedTeamSize: 3, tier: "consider" },
  { ideaId: "idea-9", scores: { impact: 6, effort: 6, risk: 5, dataReadiness: 6 }, compositeScore: 5.50, rationale: "Measurable energy savings potential, but requires specialized domain knowledge. Sensor data from only 2 data centers may limit generalizability. IoT integration adds complexity.", estimatedCostUsd: 30000, estimatedWeeks: 10, estimatedTeamSize: 2, tier: "consider" },
  { ideaId: "idea-6", scores: { impact: 6, effort: 5, risk: 5, dataReadiness: 4 }, compositeScore: 5.30, rationale: "Developer productivity gains are valuable but hard to quantify. LLM API costs scale with usage. Raw PR data needs significant curation to become useful training signal.", estimatedCostUsd: 20000, estimatedWeeks: 8, estimatedTeamSize: 2, tier: "consider" },
  { ideaId: "idea-3", scores: { impact: 6, effort: 7, risk: 5, dataReadiness: 4 }, compositeScore: 4.85, rationale: "RAG pipeline is straightforward to build, but raw wiki data requires substantial preprocessing. Value depends on document quality and user adoption of summarization tool.", estimatedCostUsd: 25000, estimatedWeeks: 10, estimatedTeamSize: 3, tier: "consider" },
  { ideaId: "idea-10", scores: { impact: 5, effort: 8, risk: 7, dataReadiness: 4 }, compositeScore: 3.75, rationale: "Synthetic data generation is cutting-edge but validation of statistical fidelity is extremely challenging. Small seed datasets limit initial quality. High research risk.", estimatedCostUsd: 40000, estimatedWeeks: 12, estimatedTeamSize: 3, tier: "defer" },
  { ideaId: "idea-8", scores: { impact: 4, effort: 5, risk: 6, dataReadiness: 2 }, compositeScore: 3.50, rationale: "No existing data pipeline — API access is configured but no historical data collected. Sentiment analysis is a crowded space with many off-the-shelf alternatives. Limited competitive advantage.", estimatedCostUsd: 15000, estimatedWeeks: 8, estimatedTeamSize: 2, tier: "defer" },
  { ideaId: "idea-14", scores: { impact: 9, effort: 5, risk: 4, dataReadiness: 10 }, compositeScore: 8.05, rationale: "Production-ready pricing data and clear revenue impact. Reinforcement learning adds complexity but the payoff in margin optimization is substantial. Competitor pricing integration is well-scoped.", estimatedCostUsd: 28000, estimatedWeeks: 10, estimatedTeamSize: 3, tier: "top_pick" },
  { ideaId: "idea-11", scores: { impact: 9, effort: 5, risk: 4, dataReadiness: 8 }, compositeScore: 7.55, rationale: "Clean labeled transaction data and high business impact — fraud losses directly hit the bottom line. Real-time inference adds deployment complexity but graph analytics provide strong signal.", estimatedCostUsd: 22000, estimatedWeeks: 8, estimatedTeamSize: 2, tier: "top_pick" },
  { ideaId: "idea-22", scores: { impact: 7, effort: 4, risk: 3, dataReadiness: 8 }, compositeScore: 7.25, rationale: "Clean HR data with attrition labels makes this a well-defined classification problem. Direct value to HR team for retention planning. Low technical risk with gradient boosting approach.", estimatedCostUsd: 12000, estimatedWeeks: 6, estimatedTeamSize: 2, tier: "top_pick" },
  { ideaId: "idea-17", scores: { impact: 8, effort: 5, risk: 4, dataReadiness: 8 }, compositeScore: 7.15, rationale: "Clean knowledge base and resolved tickets provide strong RAG foundation. Direct cost savings from automated tier-1 support. LLM costs manageable with caching and prompt optimization.", estimatedCostUsd: 25000, estimatedWeeks: 8, estimatedTeamSize: 2, tier: "top_pick" },
  { ideaId: "idea-20", scores: { impact: 8, effort: 4, risk: 3, dataReadiness: 8 }, compositeScore: 7.10, rationale: "Clean CRM data with win/loss labels enables straightforward supervised learning. Direct impact on sales efficiency and pipeline conversion. CRM integration is well-documented.", estimatedCostUsd: 15000, estimatedWeeks: 6, estimatedTeamSize: 2, tier: "top_pick" },
  { ideaId: "idea-18", scores: { impact: 7, effort: 5, risk: 3, dataReadiness: 8 }, compositeScore: 6.95, rationale: "Clean order fulfillment data enables simulation-based optimization. Measurable ROI through reduced pick times. Low risk as changes can be rolled back easily.", estimatedCostUsd: 18000, estimatedWeeks: 8, estimatedTeamSize: 2, tier: "top_pick" },
  { ideaId: "idea-16", scores: { impact: 7, effort: 6, risk: 5, dataReadiness: 6 }, compositeScore: 5.85, rationale: "IoT sensor data needs cleaning but has good coverage. Predictive maintenance has proven ROI in manufacturing. Edge deployment adds complexity but is feasible with model distillation.", estimatedCostUsd: 32000, estimatedWeeks: 10, estimatedTeamSize: 3, tier: "consider" },
  { ideaId: "idea-12", scores: { impact: 6, effort: 5, risk: 4, dataReadiness: 6 }, compositeScore: 5.70, rationale: "Partial labels reduce training data quality but transfer learning mitigates this. Direct impact on search relevance and recommendation quality. Standard vision pipeline with known approaches.", estimatedCostUsd: 20000, estimatedWeeks: 8, estimatedTeamSize: 2, tier: "consider" },
  { ideaId: "idea-19", scores: { impact: 7, effort: 6, risk: 5, dataReadiness: 6 }, compositeScore: 5.65, rationale: "Multi-modal moderation is complex but critical for platform trust. Partial labeled data from moderation queue is valuable. Policy changes may require frequent model updates.", estimatedCostUsd: 28000, estimatedWeeks: 10, estimatedTeamSize: 3, tier: "consider" },
  { ideaId: "idea-21", scores: { impact: 6, effort: 6, risk: 4, dataReadiness: 6 }, compositeScore: 5.60, rationale: "Document OCR is a well-solved problem with strong open-source tooling. Partial transcriptions aid evaluation. Value depends on volume of documents processed monthly.", estimatedCostUsd: 22000, estimatedWeeks: 8, estimatedTeamSize: 2, tier: "consider" },
  { ideaId: "idea-24", scores: { impact: 6, effort: 6, risk: 6, dataReadiness: 6 }, compositeScore: 5.00, rationale: "Creative generation is promising but output quality is hard to guarantee. A/B testing framework exists which helps validation. Brand consistency requires careful prompt engineering.", estimatedCostUsd: 25000, estimatedWeeks: 10, estimatedTeamSize: 2, tier: "consider" },
  { ideaId: "idea-13", scores: { impact: 6, effort: 7, risk: 5, dataReadiness: 4 }, compositeScore: 4.65, rationale: "Only 200 annotated contracts is thin for training. NER pipeline needs domain-specific fine-tuning. High value if accuracy meets legal team standards but validation is expensive.", estimatedCostUsd: 30000, estimatedWeeks: 12, estimatedTeamSize: 3, tier: "consider" },
  { ideaId: "idea-15", scores: { impact: 5, effort: 7, risk: 5, dataReadiness: 4 }, compositeScore: 4.25, rationale: "No existing transcripts means significant data preparation. Speaker diarization accuracy is still a challenge. Value depends heavily on meeting culture and adoption rate.", estimatedCostUsd: 28000, estimatedWeeks: 10, estimatedTeamSize: 2, tier: "consider" },
  { ideaId: "idea-25", scores: { impact: 5, effort: 6, risk: 6, dataReadiness: 4 }, compositeScore: 3.95, rationale: "Raw NetFlow logs require significant preprocessing. Unsupervised anomaly detection produces many false positives. Competes with established SIEM solutions.", estimatedCostUsd: 25000, estimatedWeeks: 10, estimatedTeamSize: 2, tier: "defer" },
  { ideaId: "idea-23", scores: { impact: 5, effort: 7, risk: 7, dataReadiness: 2 }, compositeScore: 3.30, rationale: "No existing data pipeline — only API access configured. News-based risk monitoring has high noise-to-signal ratio. Geopolitical event prediction is extremely difficult.", estimatedCostUsd: 30000, estimatedWeeks: 12, estimatedTeamSize: 3, tier: "defer" },
];

export const MOCK_RANKING_SUMMARY = "Portfolio analysis of 25 ideas across 7 categories. The top 9 picks (Recommendation Engine v2, Pricing Optimizer, Customer Churn Predictor, Demand Forecasting Hub, Fraud Detection, Employee Attrition, Support Chatbot, Lead Scoring, Warehouse Optimizer) all benefit from clean/production data and clear business value. 12 ideas are viable candidates for the next cycle including optimization, CV, and NLP projects. 4 ideas are deferred due to insufficient data readiness or unfavorable risk profiles. Total estimated budget for top picks: $180,000.";

export const MOCK_PLAYBOOK_TIPS: PlaybookTip[] = generateMockPlaybookTips(MOCK_IDEAS, MOCK_CONSTRAINTS);

export const MOCK_PLAN: Plan = {
  overallStrategy: "Execute a phased rollout prioritizing the three top-pick ideas with production-ready data. Phase 1 builds foundations and delivers quick wins with the Churn Predictor. Phase 2 scales to the Recommendation Engine upgrade with A/B testing. Phase 3 validates the Demand Forecasting Hub and evaluates mid-tier candidates for the next cycle.",
  totalEstimatedCost: 78000,
  phases: [
    {
      phase: "30-day",
      goals: [
        "Deploy Customer Churn Predictor MVP with batch scoring",
        "Set up ML infrastructure (experiment tracking, model registry, CI/CD)",
        "Begin data exploration for Recommendation Engine v2",
      ],
      milestones: [
        "Week 1: ML platform setup (MLflow, feature store connection)",
        "Week 2: Churn model baseline trained and evaluated",
        "Week 3: Churn model API endpoint deployed to staging",
        "Week 4: Stakeholder demo of churn predictions with historical validation",
      ],
      deliverables: [
        "Churn prediction API (batch mode) with >80% AUC",
        "ML infrastructure documentation and team onboarding guide",
        "Recommendation Engine v2 data audit report",
      ],
      budgetAllocationPercent: 25,
      teamAllocation: [
        { role: "ML Engineer", count: 2 },
        { role: "Data Engineer", count: 1 },
        { role: "Product Manager", count: 1 },
      ],
      keyRisks: [
        "Data quality issues in churn labels may reduce model accuracy",
        "Infrastructure setup may take longer than expected on legacy systems",
      ],
      goNoGoGate: "Churn model achieves >0.80 AUC on holdout set and API latency <200ms. If not met: extend Phase 1 by 1 week for model iteration.",
    },
    {
      phase: "60-day",
      goals: [
        "Upgrade Churn Predictor to real-time scoring",
        "Build and A/B test Recommendation Engine v2 hybrid model",
        "Start Demand Forecasting Hub data pipeline",
      ],
      milestones: [
        "Week 5: Real-time churn scoring integrated with customer support dashboard",
        "Week 6: Recommendation Engine v2 hybrid model trained",
        "Week 7: A/B test launched for recommendations (10% traffic)",
        "Week 8: Demand forecasting data pipeline operational for top 50 SKUs",
      ],
      deliverables: [
        "Real-time churn API integrated into 2 downstream systems",
        "Recommendation A/B test results (2+ weeks of data)",
        "Demand forecasting pipeline ingesting daily data for 50 SKUs",
      ],
      budgetAllocationPercent: 45,
      teamAllocation: [
        { role: "ML Engineer", count: 2 },
        { role: "Data Engineer", count: 1 },
        { role: "Backend Engineer", count: 1 },
        { role: "Product Manager", count: 1 },
      ],
      keyRisks: [
        "A/B test may show neutral results requiring model architecture changes",
        "Real-time scoring may hit latency constraints requiring optimization",
        "Demand data for some SKUs may have gaps requiring imputation",
      ],
      goNoGoGate: "Recommendation A/B test shows >5% improvement in click-through rate. Churn real-time API processes >1000 req/min. If recommendation lift is <2%: pivot to alternative model architecture before scaling.",
    },
    {
      phase: "90-day",
      goals: [
        "Scale Recommendation Engine v2 to 100% traffic",
        "Deploy Demand Forecasting Hub for all 200+ SKUs",
        "Evaluate Phase 2 candidates (Route Optimizer, Visual Quality Inspector)",
        "Present portfolio results to leadership",
      ],
      milestones: [
        "Week 9: Recommendation Engine v2 rolled out to full traffic",
        "Week 10: Demand forecasting models trained for all SKUs",
        "Week 11: End-to-end integration testing and monitoring setup",
        "Week 12: Executive presentation with ROI analysis and next-cycle proposal",
      ],
      deliverables: [
        "Recommendation Engine v2 in production with monitoring dashboard",
        "Demand Forecasting Hub covering 200+ SKUs with automated retraining",
        "ROI report quantifying business impact across all 3 projects",
        "Proposal for next R&D cycle with prioritized mid-tier ideas",
      ],
      budgetAllocationPercent: 30,
      teamAllocation: [
        { role: "ML Engineer", count: 2 },
        { role: "Data Engineer", count: 1 },
        { role: "DevOps Engineer", count: 1 },
        { role: "Product Manager", count: 1 },
      ],
      keyRisks: [
        "Production scaling may reveal performance bottlenecks",
        "Forecast accuracy may vary significantly across SKU categories",
        "Team fatigue from sustained delivery pace across 3 projects",
      ],
      goNoGoGate: "All 3 projects demonstrate measurable business impact: churn reduction >10%, recommendation CTR improvement >5%, forecast MAPE <15% for top 50 SKUs. Projects meeting criteria get production support budget; others enter maintenance mode.",
    },
  ],
};

export const MOCK_CARD_PLAYBOOK_TIPS: Record<string, PlaybookTip[]> = {
  "idea-4": [
    { section: "Experiment Design", text: "Go/No-Go criteria should be established upfront. Define what \"good enough\" looks like for the first phase, and what would cause you to stop or pivot. This prevents the sunk cost fallacy." },
    { section: "Resource Estimation", text: "Recommendation systems: 2-3 engineers, 8-12 weeks, $10K-40K. A/B testing infrastructure is critical for validating improvements." },
    { section: "Risk Management", text: "Build integration mocks early. The best model is worthless if it can't connect to existing systems. Fix the scope at each phase gate — new ideas go into a backlog." },
  ],
  "idea-1": [
    { section: "Experiment Design", text: "Go/No-Go criteria should be established upfront. Define what \"good enough\" looks like for the first phase, and what would cause you to stop or pivot. This prevents the sunk cost fallacy." },
    { section: "Resource Estimation", text: "Forecasting: 1-3 engineers, 4-8 weeks, $5K-20K. Classical methods often compete well with ML — always benchmark against ARIMA/Prophet baselines." },
    { section: "Risk Management", text: "Build integration mocks early. The best model is worthless if it can't connect to existing systems. Fix the scope at each phase gate — new ideas go into a backlog." },
  ],
  "idea-5": [
    { section: "Experiment Design", text: "Go/No-Go criteria should be established upfront. Define what \"good enough\" looks like for the first phase, and what would cause you to stop or pivot. This prevents the sunk cost fallacy." },
    { section: "Resource Estimation", text: "Forecasting: 1-3 engineers, 4-8 weeks, $5K-20K. Classical methods often compete well with ML — always benchmark against ARIMA/Prophet baselines." },
    { section: "Risk Management", text: "Build integration mocks early. The best model is worthless if it can't connect to existing systems. Fix the scope at each phase gate — new ideas go into a backlog." },
  ],
};

export const MOCK_EXPERIMENT_CARDS: ExperimentCard[] = [
  {
    ideaId: "idea-4",
    ideaTitle: "Recommendation Engine v2",
    problemStatement: "The current collaborative filtering recommendation system has plateaued at a 12% click-through rate and suffers from cold-start problems for new users and items. Revenue from recommendations has stagnated despite 15% user growth.",
    hypothesis: "If we upgrade from collaborative filtering to a hybrid neural approach combining content-based and behavioral signals, then click-through rate will improve by at least 5% and cold-start performance will improve by 20%, because neural models can leverage item metadata and user context that collaborative filtering ignores.",
    dataset: {
      description: "User interaction logs (clicks, purchases, dwell time), item catalog with metadata (categories, descriptions, images), and user profiles",
      source: "Production recommendation service database and event tracking pipeline",
      estimatedSize: "500M interaction events, 100K items, 2M user profiles",
      readinessActions: [
        "Export 6 months of interaction logs to training format",
        "Join item metadata from catalog service",
        "Create train/validation/test splits with temporal ordering",
      ],
    },
    methodology: [
      "Establish baseline metrics from current collaborative filtering model",
      "Implement hybrid neural architecture (two-tower model with attention)",
      "Train on historical interactions with item metadata features",
      "Evaluate offline metrics (NDCG@10, MAP, coverage, diversity)",
      "Deploy as shadow model alongside production for 1 week",
      "Run A/B test with 10% traffic allocation for 2 weeks",
      "Analyze results with statistical significance testing",
    ],
    successMetrics: [
      { name: "Click-Through Rate", target: ">5% relative improvement over baseline", measurement: "A/B test with 10% traffic for 14 days, p<0.05" },
      { name: "Cold-Start CTR", target: ">20% improvement for users with <5 interactions", measurement: "Segment analysis of new user cohort during A/B test" },
      { name: "Recommendation Diversity", target: "Gini coefficient improvement without CTR regression", measurement: "Offline evaluation on test set + online monitoring" },
    ],
    goNoGoCriteria: {
      go: [
        "CTR improvement >=5% with p<0.05",
        "No regression in conversion rate",
        "Latency stays under 100ms p99",
      ],
      noGo: [
        "CTR improvement <2% after 2 weeks of A/B testing",
        "Conversion rate drops by >1%",
        "Model serving costs exceed 3x current system",
      ],
      pivotOptions: [
        "Try lighter model architecture (factorization machines) if latency is the issue",
        "Focus on cold-start only if overall CTR is neutral but new-user metrics improve",
        "Add contextual features (time, device, session) if content features underperform",
      ],
    },
  },
  {
    ideaId: "idea-1",
    ideaTitle: "Customer Churn Predictor",
    problemStatement: "Monthly customer churn rate is 4.2%, costing approximately $2M annually in lost revenue. The customer success team currently relies on manual signals and reactive outreach, missing 60% of at-risk customers until it's too late.",
    hypothesis: "If we build a predictive churn model using behavioral signals, payment history, and support ticket patterns, then we can identify 80% of churning customers 30 days in advance, because early behavioral shifts (reduced usage, payment delays, increased support contacts) reliably precede churn events.",
    dataset: {
      description: "Customer behavioral data (login frequency, feature usage), payment records, support ticket history, and historical churn labels",
      source: "Data warehouse combining CRM, billing system, and support platform exports",
      estimatedSize: "50K customers, 2 years of monthly snapshots, ~1.2M rows",
      readinessActions: [
        "Validate churn labels against actual contract terminations",
        "Handle missing values in behavioral features (15% sparse)",
        "Engineer temporal features (30/60/90 day trends)",
      ],
    },
    methodology: [
      "Exploratory data analysis and feature engineering",
      "Train gradient boosted model (XGBoost) as primary approach",
      "Benchmark against logistic regression baseline",
      "Perform SHAP analysis for model interpretability",
      "Build batch scoring pipeline with daily predictions",
      "Integrate risk scores into customer success dashboard",
      "Monitor prediction accuracy on rolling 30-day windows",
    ],
    successMetrics: [
      { name: "AUC-ROC", target: ">0.85 on holdout test set", measurement: "Time-based train/test split (last 3 months as test)" },
      { name: "Precision@30%", target: ">0.70 (70% of flagged customers actually churn)", measurement: "Evaluated on monthly cohorts after deployment" },
      { name: "Early Detection Rate", target: "Identify 80% of churners 30+ days before churn", measurement: "Retrospective analysis comparing predictions vs actual churn dates" },
    ],
    goNoGoCriteria: {
      go: [
        "AUC >0.85 on holdout set",
        "Customer success team validates top risk factors as actionable",
        "Batch pipeline processes full customer base in <30 minutes",
      ],
      noGo: [
        "AUC <0.75 after feature engineering iterations",
        "Top features are non-actionable (e.g., company size, industry)",
        "Data quality issues prevent reliable monthly scoring",
      ],
      pivotOptions: [
        "Segment model by customer tier if aggregate model underperforms",
        "Switch to survival analysis if point-in-time prediction is unreliable",
        "Focus on expansion prediction instead if churn signals are too noisy",
      ],
    },
  },
  {
    ideaId: "idea-5",
    ideaTitle: "Demand Forecasting Hub",
    problemStatement: "Current inventory planning uses simple moving averages, resulting in 8% stockout rate and 12% overstock across 200+ SKUs. This costs an estimated $500K annually in lost sales and excess inventory carrying costs.",
    hypothesis: "If we combine classical ARIMA with neural N-BEATS models in an ensemble, then forecast MAPE will improve from 25% to under 15% for top-50 SKUs, because the hybrid approach captures both seasonal patterns (ARIMA) and complex non-linear trends (N-BEATS) that simple averages miss.",
    dataset: {
      description: "Daily sales data per SKU with external signals (holidays, promotions, weather)",
      source: "ERP system sales exports and marketing calendar",
      estimatedSize: "200+ SKUs x 1095 days = 220K daily records, plus external features",
      readinessActions: [
        "Backfill gaps in daily sales data for 15 SKUs with missing records",
        "Encode promotional calendar as binary features",
        "Add holiday and weather features from public APIs",
      ],
    },
    methodology: [
      "Profile all 200+ SKUs and cluster by demand pattern (stable, seasonal, intermittent)",
      "Train ARIMA models per cluster with automated hyperparameter tuning",
      "Train N-BEATS global model across all SKUs",
      "Build weighted ensemble combining ARIMA and N-BEATS predictions",
      "Evaluate on rolling 4-week forecast windows",
      "Deploy automated retraining pipeline with weekly cadence",
      "Build dashboard for supply chain team with forecast vs actual tracking",
    ],
    successMetrics: [
      { name: "MAPE (Top 50 SKUs)", target: "<15% on 4-week forecast horizon", measurement: "Rolling backtests over last 6 months of data" },
      { name: "Stockout Rate Reduction", target: ">50% reduction (from 8% to <4%)", measurement: "Compare pre/post deployment stockout events over 8 weeks" },
      { name: "Forecast Bias", target: "Mean bias within +/- 3% across all SKUs", measurement: "Weekly monitoring of systematic over/under prediction" },
    ],
    goNoGoCriteria: {
      go: [
        "MAPE <15% for top 50 SKUs in backtesting",
        "Ensemble outperforms both individual models on >70% of SKUs",
        "Automated pipeline runs reliably for 2 consecutive weeks",
      ],
      noGo: [
        "MAPE >20% after hyperparameter tuning",
        "Intermittent demand SKUs (30% of catalog) show no improvement",
        "Pipeline failures >2x per week due to data quality issues",
      ],
      pivotOptions: [
        "Focus only on top-50 high-value SKUs if long-tail forecasting fails",
        "Switch to probabilistic forecasting (quantile regression) for safety stock optimization",
        "Partner with demand planning team for human-in-the-loop forecast adjustments",
      ],
    },
  },
];

// ── Mock Knowledge Graph Data (generated from MOCK_IDEAS) ─────────────

const _mockGraph = generateMockGraphData(MOCK_IDEAS);
export const MOCK_GRAPH_NODES: GraphNode[] = _mockGraph.nodes;
export const MOCK_GRAPH_EDGES: GraphEdge[] = _mockGraph.edges;
