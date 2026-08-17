"use client";

import { ReviewResult, PillarScore } from "@/lib/types";

interface Props {
  review: ReviewResult;
  onReset: () => void;
}

function getRatingColor(rating: PillarScore["rating"]) {
  switch (rating) {
    case "excellent":
      return "text-emerald-400 bg-emerald-400/10";
    case "good":
      return "text-cyan-400 bg-cyan-400/10";
    case "needs-improvement":
      return "text-amber-400 bg-amber-400/10";
    case "critical":
      return "text-rose-400 bg-rose-400/10";
  }
}

function getSeverityColor(severity: string) {
  switch (severity) {
    case "high":
      return "text-rose-400 border-rose-400/30 bg-rose-400/5";
    case "medium":
      return "text-amber-400 border-amber-400/30 bg-amber-400/5";
    case "low":
      return "text-cyan-400 border-cyan-400/30 bg-cyan-400/5";
    case "info":
      return "text-emerald-400 border-emerald-400/30 bg-emerald-400/5";
    default:
      return "text-slate-400 border-slate-600 bg-slate-800/50";
  }
}

export function ReviewResults({ review, onReset }: Props) {
  const { overallScore, overallRating, scores, topPriorities, quickWins } = review;

  return (
    <div className="space-y-6">
      {/* Overall Score Card */}
      <div className="bg-slate-800/50 backdrop-blur rounded-xl border border-slate-700 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">Review Results</h2>
            <p className="text-slate-400">
              {review.workload.name} — {new Date(review.timestamp).toLocaleDateString()}
            </p>
          </div>
          <div className="text-right">
            <div className={`text-5xl font-bold ${getRatingColor(overallRating).split(" ")[0]}`}>
              {overallScore}
            </div>
            <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getRatingColor(overallRating)}`}>
              {overallRating.replace("-", " ").toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Pillar Scores */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {scores.map((score) => (
          <PillarCard key={score.pillar} score={score} />
        ))}
      </div>

      {/* Detailed Findings */}
      <div className="bg-slate-800/50 backdrop-blur rounded-xl border border-slate-700 p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Detailed Findings</h3>
        <div className="space-y-4">
          {scores.map((score) =>
            score.findings.map((finding) => (
              <div
                key={finding.id}
                className={`border rounded-lg p-4 ${getSeverityColor(finding.severity)}`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-xs font-bold uppercase tracking-wide ${getSeverityColor(finding.severity).split(" ")[0]}`}>
                    {finding.severity}
                  </span>
                  <span className="text-slate-400">|</span>
                  <span className="text-slate-300">{score.pillarName}</span>
                </div>
                <h4 className="text-white font-medium mb-1">{finding.title}</h4>
                <p className="text-slate-400 text-sm">{finding.description}</p>
                {finding.awsDocsUrl && (
                  <a
                    href={finding.awsDocsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-cyan-400 hover:text-cyan-300 text-sm"
                  >
                    AWS Documentation →
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Priorities */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-slate-800/50 backdrop-blur rounded-xl border border-rose-700/30 p-6">
          <h3 className="text-lg font-semibold text-rose-400 mb-3">Top Priorities</h3>
          <ul className="space-y-2">
            {topPriorities.map((priority, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                <span className="text-rose-400">{i + 1}.</span>
                {priority}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-slate-800/50 backdrop-blur rounded-xl border border-emerald-700/30 p-6">
          <h3 className="text-lg font-semibold text-emerald-400 mb-3">Quick Wins</h3>
          <ul className="space-y-2">
            {quickWins.map((win, i) => (
              <li key={i} className="flex items-start gap-2 text-slate-300 text-sm">
                <span className="text-emerald-400">✓</span>
                {win}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-slate-800/50 backdrop-blur rounded-xl border border-slate-700 p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Recommendations by Pillar</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {scores.map((score) => (
            <div key={`rec-${score.pillar}`} className="space-y-2">
              <h4 className="font-medium text-slate-300">{score.pillarName}</h4>
              <ul className="space-y-1">
                {score.recommendations.map((rec, i) => (
                  <li key={i} className="text-sm text-slate-400 flex items-start gap-2">
                    <span className="text-cyan-400">→</span>
                    {rec}
                  </li>
                ))}
                {score.recommendations.length === 0 && (
                  <li className="text-sm text-slate-500 italic">No specific recommendations</li>
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <button
          onClick={onReset}
          className="px-6 py-3 bg-slate-700 hover:bg-slate-600 rounded-xl text-white font-medium transition-colors"
        >
          Run Another Review
        </button>
        <button
          onClick={() => {
            const data = JSON.stringify(review, null, 2);
            const blob = new Blob([data], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `well-architected-review-${review.workload.name.replace(/\s+/g, "-").toLowerCase()}.json`;
            a.click();
          }}
          className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-xl text-white font-medium transition-colors"
        >
          Export JSON
        </button>
      </div>
    </div>
  );
}

function PillarCard({ score }: { score: PillarScore }) {
  const percentage = Math.round((score.score / score.maxScore) * 100);

  return (
    <div className="bg-slate-800/50 backdrop-blur rounded-xl border border-slate-700 p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-medium text-slate-200 text-sm">{score.pillarName}</h4>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getRatingColor(score.rating)}`}>
          {percentage}%
        </span>
      </div>
      <div className="w-full bg-slate-700 rounded-full h-2">
        <div
          className={`h-2 rounded-full ${score.rating === "excellent"
              ? "bg-emerald-500"
              : score.rating === "good"
                ? "bg-cyan-500"
                : score.rating === "needs-improvement"
                  ? "bg-amber-500"
                  : "bg-rose-500"
            }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="mt-2 text-xs text-slate-500">
        {score.findings.length} finding{score.findings.length !== 1 ? "s" : ""}
      </div>
    </div>
  );
}
