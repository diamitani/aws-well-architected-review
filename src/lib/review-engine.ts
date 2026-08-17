import {
  WorkloadData,
  ReviewResult,
  PillarScore,
  PillarId,
  Finding,
} from "./types";

const PILLAR_NAMES: Record<PillarId, string> = {
  "operational-excellence": "Operational Excellence",
  security: "Security",
  reliability: "Reliability",
  "performance-efficiency": "Performance Efficiency",
  "cost-optimization": "Cost Optimization",
  sustainability: "Sustainability",
};

const QUESTIONS: Record<PillarId, { id: string; text: string; description: string; weight: number }[]> = {
  "operational-excellence": [
    { id: "oe-1", text: "Do you have defined operational procedures?", description: "Runbooks, playbooks documented", weight: 15 },
    { id: "oe-2", text: "Do you monitor workload health?", description: "CloudWatch, alarms, dashboards", weight: 15 },
    { id: "oe-3", text: "Do you practice chaos engineering?", description: "Game days, failure injection", weight: 10 },
    { id: "oe-4", text: "Do you iterate based on learnings?", description: "Post-mortems, continuous improvement", weight: 15 },
    { id: "oe-5", text: "Do you use IaC for all resources?", description: "CloudFormation, Terraform, CDK", weight: 15 },
    { id: "oe-6", text: "Do you automate deployments?", description: "CI/CD pipelines, automated testing", weight: 15 },
    { id: "oe-7", text: "Do you have rollback procedures?", description: "Blue/green, canary, rollbacks defined", weight: 15 },
  ],
  security: [
    { id: "sec-1", text: "Do you enforce least privilege?", description: "IAM policies, roles, no root usage", weight: 20 },
    { id: "sec-2", text: "Do you encrypt data at rest?", description: "KMS, S3 SSE, EBS encryption", weight: 15 },
    { id: "sec-3", text: "Do you encrypt data in transit?", description: "TLS 1.2+, certificates", weight: 15 },
    { id: "sec-4", text: "Do you rotate credentials?", description: "Secrets Manager, automatic rotation", weight: 10 },
    { id: "sec-5", text: "Do you have VPC isolation?", description: "Private subnets, security groups", weight: 15 },
    { id: "sec-6", text: "Do you audit API calls?", description: "CloudTrail enabled, logs retained", weight: 15 },
    { id: "sec-7", text: "Do you scan for vulnerabilities?", description: "GuardDuty, Inspector, vulnerability management", weight: 10 },
  ],
  reliability: [
    { id: "rel-1", text: "Do you have fault-tolerant architecture?", description: "Multi-AZ, auto-failover", weight: 20 },
    { id: "rel-2", text: "Do you have automated recovery?", description: "Auto Scaling, health checks, self-healing", weight: 15 },
    { id: "rel-3", text: "Do you test disaster recovery?", description: "RTO/RPO defined, DR tested", weight: 15 },
    { id: "rel-4", text: "Do you handle throttling gracefully?", description: "Exponential backoff, circuit breakers", weight: 15 },
    { id: "rel-5", text: "Do you have data backups?", description: "Automated backups, cross-region replication", weight: 15 },
    { id: "rel-6", text: "Do you distribute traffic?", description: "Multi-AZ ALB, Route 53 failover", weight: 10 },
    { id: "rel-7", text: "Do you have resource limits automated?", description: "Service Quotas, limits monitoring", weight: 10 },
  ],
  "performance-efficiency": [
    { id: "pe-1", text: "Do you right-size compute?", description: "Graviton, ARM, instance optimization", weight: 20 },
    { id: "pe-2", text: "Do you use caching?", description: "ElastiCache, CloudFront, DAX", weight: 15 },
    { id: "pe-3", text: "Do you optimize databases?", description: "Read replicas, query optimization, indexes", weight: 20 },
    { id: "pe-4", text: "Do you reduce latency?", description: "CDN, edge locations, regions near users", weight: 15 },
    { id: "pe-5", text: "Do you use async processing?", description: "SQS, SNS, Step Functions for decoupling", weight: 15 },
    { id: "pe-6", text: "Do you optimize storage tiers?", description: "S3 storage classes, lifecycle policies", weight: 15 },
  ],
  "cost-optimization": [
    { id: "co-1", text: "Do you tag all resources?", description: "Cost allocation tags, tagging strategy", weight: 20 },
    { id: "co-2", text: "Do you delete unused resources?", description: "Terminate stopped instances, cleanup", weight: 15 },
    { id: "co-3", text: "Do you use Reserved/Spot?", description: "Savings Plans, Spot Instances for dev", weight: 20 },
    { id: "co-4", text: "Do you right-size consistently?", description: "AWS Compute Optimizer, right-sizing", weight: 20 },
    { id: "co-5", text: "Do you have budget alerts?", description: "Cost Anomaly Detection, budget thresholds", weight: 15 },
    { id: "co-6", text: "Do you optimize data transfer?", description: "S3 Transfer Acceleration, VPC endpoints", weight: 10 },
  ],
  sustainability: [
    { id: "sus-1", text: "Do you measure carbon impact?", description: "Customer Carbon Footprint Tool", weight: 20 },
    { id: "sus-2", text: "Do you use Graviton/ARM?", description: "Lower energy consumption processors", weight: 20 },
    { id: "sus-3", text: "Do you delete unused resources?", description: "Reduces idle energy consumption", weight: 15 },
    { id: "sus-4", text: "Do you optimize data storage?", description: "Lifecycle policies, reduce data volume", weight: 20 },
    { id: "sus-5", text: "Do you use serverless where possible?", description: "Pay-per-use, no idle servers", weight: 15 },
    { id: "sus-6", text: "Do you choose renewable regions?", description: "AWS regions with high renewable energy", weight: 10 },
  ],
};

function generateFindings(pillar: PillarId, score: number, keywords: string[]): Finding[] {
  const findings: Finding[] = [];
  const k = keywords.join(" ").toLowerCase();

  // High-severity findings based on keywords and score
  if (pillar === "security" && score < 60) {
    findings.push({
      id: "sec-crit-1",
      severity: "high",
      title: "Security baseline not met",
      description: "Review IAM policies, enable encryption, and enable CloudTrail immediately.",
      awsDocsUrl: "https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/welcome.html",
    });
  }
  if (pillar === "reliability" && score < 60) {
    findings.push({
      id: "rel-crit-1",
      severity: "high",
      title: "Single points of failure detected",
      description: "Deploy across multiple AZs, implement auto-scaling and health checks.",
      awsDocsUrl: "https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html",
    });
  }
  if (pillar === "cost-optimization" && (k.includes("expensive") || k.includes("cost"))) {
    findings.push({
      id: "co-med-1",
      severity: "medium",
      title: "Cost optimization opportunities",
      description: "Consider Savings Plans, Spot Instances for non-prod, and storage tiering.",
      awsDocsUrl: "https://docs.aws.amazon.com/wellarchitected/latest/cost-optimization-pillar/welcome.html",
    });
  }
  if (pillar === "operational-excellence" && !k.includes("iac") && !k.includes("infrastructure as code")) {
    findings.push({
      id: "oe-med-1",
      severity: "medium",
      title: "Adopt Infrastructure as Code",
      description: "Migrate infrastructure definitions to CloudFormation, Terraform, or CDK.",
      awsDocsUrl: "https://docs.aws.amazon.com/wellarchitected/latest/operational-excellence-pillar/welcome.html",
    });
  }
  if (score > 80) {
    findings.push({
      id: `${pillar}-info-1`,
      severity: "info",
      title: "Strong foundation",
      description: "Good practices in place. Focus on continuous monitoring and iteration.",
    });
  }

  return findings;
}

function scorePillar(pillar: PillarId, data: WorkloadData): PillarScore {
  const questions = QUESTIONS[pillar];
  const maxScore = questions.reduce((sum, q) => sum + q.weight, 0);

  // Simulate scoring based on workload description
  const desc = data.description.toLowerCase();
  const arch = data.architecture.toLowerCase();
  const combined = desc + " " + arch;
  const keywords = combined.split(/\s+/);

  // Base score from description quality
  let score = 50; // Start at neutral

  // Adjust based on specificity
  keywords.forEach((word) => {
    if (["multi-az", "multi az", "failover", "ha", "high availability"].includes(word)) score += 5;
    if (["encrypted", "encryption", "kms", "tls"].includes(word)) score += 5;
    if (["iac", "terraform", "cloudformation", "cdk"].includes(word)) score += 5;
    if (["monitoring", "cloudwatch", "observability"].includes(word)) score += 3;
    if (["auto-scaling", "autoscaling"].includes(word)) score += 5;
    if (["serverless", "lambda", "fargate"].includes(word)) score += 3;
    if (["backups", "backup", "dr", "disaster recovery"].includes(word)) score += 5;
    if (["cost", "budget", "savings"].includes(word) && pillar === "cost-optimization") score += 5;
  });

  // Cap at max
  score = Math.min(score, maxScore);

  // Generate rating
  const pct = (score / maxScore) * 100;
  let rating: PillarScore["rating"] = "critical";
  if (pct >= 80) rating = "excellent";
  else if (pct >= 60) rating = "good";
  else if (pct >= 40) rating = "needs-improvement";

  // Generate recommendations
  const recommendations: string[] = [];
  if (rating !== "excellent") {
    recommendations.push(`Review ${PILLAR_NAMES[pillar]} best practices on AWS Documentation`);
    if (pct < 60) recommendations.push(`Schedule deep-dive architecture review for ${PILLAR_NAMES[pillar]}`);
  }
  if (pillar === "security" && pct < 80) {
    recommendations.push("Enable AWS Security Hub for centralized security findings");
    recommendations.push("Review IAM policies with IAM Access Analyzer");
  }
  if (pillar === "cost-optimization" && pct < 80) {
    recommendations.push("Enable AWS Cost Anomaly Detection");
    recommendations.push("Set up budgets with threshold alerts");
  }

  const findings = generateFindings(pillar, pct, keywords);

  return {
    pillar,
    pillarName: PILLAR_NAMES[pillar],
    score,
    maxScore,
    rating,
    findings,
    recommendations,
  };
}

export function reviewWorkload(data: WorkloadData): ReviewResult {
  const pillars: PillarId[] = [
    "operational-excellence",
    "security",
    "reliability",
    "performance-efficiency",
    "cost-optimization",
    "sustainability",
  ];

  const scores = pillars.map((p) => scorePillar(p, data));

  const totalScore = scores.reduce((sum, s) => sum + s.score, 0);
  const maxTotal = scores.reduce((sum, s) => sum + s.maxScore, 0);
  const overallScore = Math.round((totalScore / maxTotal) * 100);

  let overallRating: ReviewResult["overallRating"] = "critical";
  if (overallScore >= 80) overallRating = "excellent";
  else if (overallScore >= 60) overallRating = "good";
  else if (overallScore >= 40) overallRating = "needs-improvement";

  // Generate prioritry lists
  const allRecommendations = scores.flatMap((s) =>
    s.recommendations.map((r) => ({ text: r, pillar: s.pillarName, severity: s.rating }))
  );

  const topPriorities = allRecommendations
    .filter((r) => r.severity === "critical" || r.severity === "needs-improvement")
    .slice(0, 5)
    .map((r) => `${r.pillar}: ${r.text}`);

  const quickWins = allRecommendations
    .filter((r) => r.severity === "good" || r.severity === "excellent")
    .slice(0, 3)
    .map((r) => `${r.pillar}: ${r.text}`);

  return {
    id: `review-${Date.now()}`,
    timestamp: new Date().toISOString(),
    workload: data,
    scores,
    overallScore,
    overallRating,
    topPriorities: topPriorities.length ? topPriorities : ["Continue current practices across all pillars"],
    quickWins: quickWins.length ? quickWins : ["Document current architecture for future optimization"],
  };
}
