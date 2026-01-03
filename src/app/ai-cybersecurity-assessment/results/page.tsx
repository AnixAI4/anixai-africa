"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScoreGauge } from "@/components/assessment/ScoreGauge";
import { CheckCircle2, ArrowRight, Phone, Share2, Download } from "lucide-react";
import Link from "next/link";
import axios from "axios";
import type { CyberSegmentContent, CyberSegment } from "@/types/cybersecurity-assessment";
import { generateCybersecurityPDF } from "@/lib/cybersecurity-assessment/pdf-generator";
import { trackResultsView, trackCTAClick } from "@/lib/cybersecurity-assessment/analytics";
import { createContextMenuHandler } from "@/lib/context-menu";

interface ResultsData {
  id: string;
  totalScore: number;
  scorePercentage: number;
  segment: CyberSegment;
  firstName: string;
  lastName: string;
  company: string;
  createdAt: string;
  segmentContent: CyberSegmentContent;
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const [results, setResults] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    const id = searchParams.get("id");
    if (!id) {
      setError("Assessment ID not found");
      setLoading(false);
      return;
    }

    axios
      .get(`/api/cybersecurity-assessment/results/${id}`)
      .then((response) => {
        setResults(response.data);
        // Track results viewed analytics event
        trackResultsView(response.data.segment, response.data.totalScore);
      })
      .catch((err) => {
        console.error("Error fetching results:", err);
        if (err.response?.status === 404) {
          setError("Assessment results not found");
        } else {
          setError("Failed to load assessment results. Please try again.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [searchParams]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleCTAClick = (ctaText: string, ctaType: "primary" | "secondary") => {
    // Track CTA click analytics event
    trackCTAClick(ctaText, ctaType, results?.segment);
  };

  const handleDownloadPDF = () => {
    if (!results) return;

    generateCybersecurityPDF({
      firstName: results.firstName,
      lastName: results.lastName,
      company: results.company,
      totalScore: results.totalScore,
      scorePercentage: results.scorePercentage,
      segment: results.segment,
      insights: results.segmentContent.insights,
      recommendations: results.segmentContent.recommendations,
      createdAt: results.createdAt,
    });

    // Track PDF download event
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("event", "pdf_downloaded", {
        segment: results.segment,
        assessment_type: "cybersecurity",
      });
    }
  };

  if (loading) {
    return (
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-3/4 mx-auto mb-4"></div>
              <div className="h-4 bg-muted rounded w-1/2 mx-auto"></div>
            </div>
            <p className="text-muted-foreground mt-6">Loading your results...</p>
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
            <h1 className="text-2xl font-bold mb-4 text-red-500">Error</h1>
            <p className="text-muted-foreground mb-6">
              {error || "Assessment results not found"}
            </p>
            <Link href="/ai-cybersecurity-assessment">
              <Button>Take Assessment Again</Button>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const { segmentContent, segment, scorePercentage, totalScore } = results;

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen" onContextMenu={createContextMenuHandler()}>
      <div className="container px-4 md:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Score Gauge */}
          <div className="flex justify-center mb-8">
            <ScoreGauge
              score={totalScore}
              percentage={scorePercentage}
              segment={segment}
              maxScore={60}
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
                At Anix AI, we specialize in securing AI and LLM deployments for enterprises. 
                Our cybersecurity experts help organizations implement robust security frameworks, 
                protect sensitive data, and ensure compliance across all AI workloads.
              </p>
              <p className="text-foreground">
                We've helped organizations across BFSI, telecom, healthcare, and technology sectors 
                strengthen their AI security posture and protect against emerging threats.
              </p>
            </CardContent>
          </Card>

          {/* CTAs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <Link
              href={`${segmentContent.primaryCTA.href}&id=${results.id}&segment=${segment}`}
              onClick={() => handleCTAClick(segmentContent.primaryCTA.text, "primary")}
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
              onClick={() => handleCTAClick(segmentContent.secondaryCTA.text, "secondary")}
            >
              <Button
                size="lg"
                variant="outline"
                className="w-full rounded-full"
              >
                {segmentContent.secondaryCTA.text}
                <Phone className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {/* Download PDF */}
          <div className="flex justify-center mb-8">
            <Button
              onClick={handleDownloadPDF}
              size="lg"
              variant="outline"
              className="rounded-full"
            >
              <Download className="mr-2 w-4 h-4" />
              Download PDF Report
            </Button>
          </div>

          {/* Share Results */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <p className="text-sm text-muted-foreground">
              Share your results:
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-border hover:bg-muted transition-colors"
              >
                <Share2 className="w-4 h-4" />
                {copySuccess ? "Copied!" : "Copy link"}
              </button>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-border hover:bg-muted transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
                LinkedIn
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`I just completed the AI-Cybersecurity Readiness Assessment by @AnixAI. Check it out!`)}&url=${encodeURIComponent(window.location.href)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-border hover:bg-muted transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
                Twitter
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function CybersecurityAssessmentResultsPage() {
  return (
    <Suspense fallback={
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-muted-foreground">Loading your results...</p>
          </div>
        </div>
      </section>
    }>
      <ResultsContent />
    </Suspense>
  );
}
