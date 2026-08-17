"use client";

import { useState } from "react";
import { WorkloadInput } from "@/components/workload-input";
import { ReviewResults } from "@/components/review-results";
import { ReviewResult } from "@/lib/types";
import { reviewWorkload } from "@/lib/review-engine";

export default function Home() {
  const [review, setReview] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (workload: {
    name: string;
    description: string;
    architecture: string;
    requirements: string[];
    constraints: string[];
  }) => {
    setLoading(true);
    // Simulate async review (deterministic for now, can add Bedrock later)
    await new Promise((r) => setTimeout(r, 1500));
    const result = reviewWorkload(workload);
    setReview(result);
    setLoading(false);
  };

  const handleReset = () => {
    setReview(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-2">
            AWS Well-Architected Review
          </h1>
          <p className="text-slate-400">
            Review your workload against the 6 pillars of the AWS Well-Architected Framework
          </p>
        </header>

        {!review ? (
          <WorkloadInput onSubmit={handleSubmit} loading={loading} />
        ) : (
          <ReviewResults review={review} onReset={handleReset} />
        )}
      </div>
    </main>
  );
}
