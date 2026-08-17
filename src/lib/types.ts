export interface WorkloadData {
  name: string;
  description: string;
  architecture: string;
  requirements: string[];
  constraints: string[];
}

export interface PillarQuestion {
  id: string;
  pillar: PillarId;
  text: string;
  description: string;
  weight: number;
}

export type PillarId =
  | "operational-excellence"
  | "security"
  | "reliability"
  | "performance-efficiency"
  | "cost-optimization"
  | "sustainability";

export interface PillarScore {
  pillar: PillarId;
  pillarName: string;
  score: number;
  maxScore: number;
  rating: "excellent" | "good" | "needs-improvement" | "critical";
  findings: Finding[];
  recommendations: string[];
}

export interface Finding {
  id: string;
  severity: "high" | "medium" | "low" | "info";
  title: string;
  description: string;
  awsDocsUrl?: string;
}

export interface ReviewResult {
  id: string;
  timestamp: string;
  workload: WorkloadData;
  scores: PillarScore[];
  overallScore: number;
  overallRating: "excellent" | "good" | "needs-improvement" | "critical";
  topPriorities: string[];
  quickWins: string[];
}
