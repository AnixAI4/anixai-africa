"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Target, Users, Shield, TrendingUp, Clock } from "lucide-react";
import { trackLandingView } from "@/lib/assessment/analytics";

export function LandingPageView({ headlineVariant }: { headlineVariant: string }) {
  useEffect(() => {
    trackLandingView();
  }, []);

  const headlines = {
    frustration:
      "Worried your AI & GenAI efforts are just experiments with no real business impact?",
    readiness:
      "How ready is your organisation to adopt AI & GenAI at scale — safely and profitably?",
  };

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
      <div className="container px-4 md:px-8">
        {/* Breadcrumb */}
        <div className="mb-8">
          <Link 
            href="/ai-assessments" 
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to AI Assessment Suite
          </Link>
        </div>

        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-16">
          <h1 className="text-3xl md:text-5xl font-bold mb-6">
            {headlines[headlineVariant as keyof typeof headlines]}
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl mb-8">
            In under 3 minutes, this free assessment benchmarks your AI & GenAI
            readiness across strategy, data, technology, people, and governance
            — and gives you immediate, tailored recommendations for your next 90
            days.
          </p>
          <Link href="/ai-readiness-assessment/start">
            <Button
              size="lg"
              className="bg-gradient rounded-full text-white hover:opacity-90 text-lg px-8 py-6"
            >
              Start My 3-Minute AI Assessment
            </Button>
          </Link>
        </div>

        {/* Three Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-purple-500/10 text-purple-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Clarity of AI Strategy & Use Cases
              </h3>
              <p className="text-sm text-muted-foreground">
                Understand how well-defined your AI vision is and whether your
                use cases are aligned with clear business outcomes.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-blue-500/10 text-blue-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Strength of Data, Technology & Platform Foundations
              </h3>
              <p className="text-sm text-muted-foreground">
                Evaluate your data infrastructure, cloud platforms, and GenAI
                capabilities to support scalable AI initiatives.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-green-500/10 text-green-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Readiness of People, Governance & Operating Model
              </h3>
              <p className="text-sm text-muted-foreground">
                Assess your organizational readiness including skills, policies,
                governance, and change management capabilities.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Authority Block - Dr. Aniket Mhala */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="flex-shrink-0">
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-4xl font-bold">
                    AM
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-2">Dr. Aniket Mhala</h2>
                  <p className="text-muted-foreground mb-4">
                    AI Thought Leader with 28+ years of IT leadership
                  </p>
                  <p className="text-foreground mb-4">
                    Dr. Aniket Mhala brings deep expertise in AI strategy,
                    GenAI adoption, and enterprise transformation. He has guided
                    organizations across BFSI, Telecom, Education, and Logistics
                    sectors in building practical, secure, and scalable AI
                    solutions.
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span>BFSI Sector Expert</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span>Telecom Industry Leader</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span>Education Technology</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span>28+ Years Experience</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Testimonials */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">
            What Leaders Are Saying
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4 ">
                  "This assessment gave us a clear roadmap. We identified gaps
                  we didn't even know existed and got actionable steps to move
                  forward."
                </p>
                <p className="font-semibold">— CTO, Fortune 500 Telecom</p>
              </CardContent>
            </Card>
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4 ">
                  "The insights were spot-on. It helped us align our leadership
                  team around a unified AI strategy and prioritize our
                  investments."
                </p>
                <p className="font-semibold">— Chief Digital Officer, BFSI</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center max-w-3xl mx-auto">
          <Card className="border-border/40 bg-gradient-to-r from-purple-600/10 to-blue-600/10">
            <CardContent className="p-8">
              <div className="flex flex-wrap justify-center items-center gap-4 mb-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>15 questions</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>Under 3 minutes</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Instant results</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">Free</span>
                </div>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Ready to benchmark your AI readiness?
              </h2>
              <p className="text-muted-foreground mb-6">
                Get your personalized assessment and actionable recommendations
                in minutes.
              </p>
              <Link href="/ai-readiness-assessment/start">
                <Button
                  size="lg"
                  className="bg-gradient rounded-full text-white hover:opacity-90 text-lg px-8 py-6"
                >
                  Start My Free Assessment Now
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}


