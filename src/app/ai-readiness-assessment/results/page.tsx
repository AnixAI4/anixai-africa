"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScoreGauge } from "@/components/assessment/ScoreGauge";
import { CheckCircle2, ArrowRight, Download } from "lucide-react";
import Link from "next/link";
import axios from "axios";
import type { SegmentContent } from "@/types/assessment";
import { trackResultsView, trackCTAClick } from "@/lib/assessment/analytics";
import { Suspense } from "react";

interface ResultsData {
  id: string;
  totalScore: number;
  scorePercentage: number;
  segment: "RED" | "AMBER" | "GREEN";
  firstName: string;
  lastName: string;
  company: string;
  createdAt: string;
  segmentContent: SegmentContent;
}

export default function AssessmentResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [results, setResults] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = searchParams.get("id");
    if (!id) {
      setError("Assessment ID not found");
      setLoading(false);
      return;
    }

    axios
      .get(`/api/assessment/results/${id}`)
      .then((response) => {
        setResults(response.data);
        trackResultsView(response.data.segment);
      })
      .catch((err) => {
        console.error("Error fetching results:", err);
        setError("Failed to load assessment results");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [searchParams]);

  if (loading) {
    return (
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-muted-foreground">Loading your results...</p>
          </div>
        </div>
      </section>
    );
  }

  if (error || !results) {
    return (
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold mb-4">Error</h1>
            <p className="text-muted-foreground mb-6">
              {error || "Assessment results not found"}
            </p>
            <Link href="/ai-readiness-assessment">
              <Button>Take Assessment Again</Button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const { segmentContent, segment, scorePercentage, totalScore } = results;

  return (
    <Suspense fallback={<section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen"><div className="container px-4 md:px-8"><div className="max-w-4xl mx-auto text-center"><p className="text-muted-foreground">Loading...</p></div></div></section>}>
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto">
            {/* Score Gauge */}
            <div className="flex justify-center mb-8">
              <ScoreGauge
                score={totalScore}
                percentage={scorePercentage}
                segment={segment}
              />
            </div>

            {/* Headline */}
            <div className="text-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold mb-4">
                {segmentContent.headline}
              </h1>
              <p className="text-lg text-muted-foreground">
                {segmentContent.message}
              </p>
            </div>

            {/* Key Insights */}
            <Card className="border-border/40 bg-card/60 mb-8">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-4">Key Insights</h2>
                <ul className="space-y-3">
                  {segmentContent.insights.map((insight, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-foreground">{insight}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Recommended Actions */}
            <Card className="border-border/40 bg-card/60 mb-8">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-4">
                  Recommended Actions for Next 90 Days
                </h2>
                <ol className="space-y-3">
                  {segmentContent.recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient text-white flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </span>
                      <span className="text-foreground">{recommendation}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            {/* Anix AI Services Introduction */}
            <Card className="border-border/40 bg-gradient-to-r from-purple-600/10 to-blue-600/10 mb-8">
              <CardContent className="p-6">
                <h2 className="text-2xl font-bold mb-4">How Anix AI Can Help</h2>
                <p className="text-foreground mb-4">
                  At Anix AI, we build practical, secure, and scalable AI and
                  GenAI solutions for BFSI, telecom, and education sectors. We
                  deliver intelligent risk profilers, client query summarizers,
                  and financial document analyzers—built specifically for BFSI
                  and advisory firms.
                </p>
                <p className="text-foreground">
                  We've launched three MVPs, signed our first paid pilot, and are
                  seeing strong early traction. We're now scaling and open to
                  strategic collaborations.
                </p>
              </CardContent>
            </Card>

            {/* CTAs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <Link
                href={segmentContent.primaryCTA.href}
                onClick={() => trackCTAClick(segmentContent.primaryCTA.text, "primary")}
              >
                <Button
                  size="lg"
                  className="w-full bg-gradient rounded-full text-white hover:opacity-90"
                >
                  {segmentContent.primaryCTA.text}
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link
                href={segmentContent.secondaryCTA.href}
                onClick={() => trackCTAClick(segmentContent.secondaryCTA.text, "secondary")}
              >
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full rounded-full"
                >
                  {segmentContent.secondaryCTA.text}
                  <Download className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>

            {/* Share Results */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Want to share these results with your team?{" "}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Results link copied to clipboard!");
                  }}
                  className="text-purple-500 hover:underline"
                >
                  Copy link
                </button>
              </p>
            </div>
          </div>
        </div>
      </section>
    </Suspense>
  );
}

