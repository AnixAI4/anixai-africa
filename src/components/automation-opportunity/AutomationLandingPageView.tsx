"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Target, Zap, BarChart3, TrendingUp, Clock, DollarSign, Cog } from "lucide-react";

export function AutomationLandingPageView() {
  useEffect(() => {
    // Track landing page view - can be implemented later with analytics
  }, []);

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
            Discover Hidden Automation Opportunities in Your Business Processes
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl mb-8">
            In under 10 minutes, our AI-powered analysis identifies automation opportunities 
            in your business processes, calculates ROI across multiple scenarios, and provides 
            a detailed implementation roadmap with vendor recommendations.
          </p>
          <Link href="/ai-automation-opportunity-finder/start">
            <Button
              size="lg"
              className="bg-gradient rounded-full text-white hover:opacity-90 text-lg px-8 py-6"
            >
              Find My Automation Opportunities
            </Button>
          </Link>
        </div>

        {/* Three Key Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-blue-500/10 text-blue-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <Target className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                AI-Powered Process Analysis
              </h3>
              <p className="text-sm text-muted-foreground">
                Our Gemini AI analyzes your business processes to identify automation 
                opportunities based on repetitiveness, rule-based decisions, and business impact.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-green-500/10 text-green-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <DollarSign className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Detailed ROI Calculations
              </h3>
              <p className="text-sm text-muted-foreground">
                Get comprehensive ROI analysis with Conservative, Expected, and Aggressive 
                scenarios including time savings, cost reduction, and payback periods.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-purple-500/10 text-purple-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <BarChart3 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Implementation Roadmap
              </h3>
              <p className="text-sm text-muted-foreground">
                Receive a phased implementation plan with quick wins, medium-term projects, 
                and long-term transformations including vendor recommendations.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* What You'll Get Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-8">
            What You'll Discover
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                    <Zap className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Automation Opportunities</h3>
                    <p className="text-sm text-muted-foreground">
                      Prioritized list of processes ready for automation with scoring 
                      based on feasibility and business impact.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-green-500/10 text-green-500">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Financial Impact</h3>
                    <p className="text-sm text-muted-foreground">
                      Detailed cost-benefit analysis with time savings, error reduction, 
                      and quality improvement metrics.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                    <Cog className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Technology Recommendations</h3>
                    <p className="text-sm text-muted-foreground">
                      Specific vendor tools and platforms recommended for each 
                      automation opportunity with implementation guidance.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                    <Target className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">Risk Assessment</h3>
                    <p className="text-sm text-muted-foreground">
                      Comprehensive risk analysis with mitigation strategies and 
                      change management recommendations.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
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
                    AI & Automation Expert with 28+ years of IT leadership
                  </p>
                  <p className="text-foreground mb-4">
                    Dr. Aniket Mhala has guided organizations across BFSI, Telecom, 
                    Education, and Logistics sectors in identifying and implementing 
                    automation opportunities that deliver measurable business value. 
                    His expertise spans RPA, AI/ML, and intelligent process automation.
                  </p>
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span>Process Automation Expert</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span>RPA Implementation Leader</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      <span>AI/ML Integration Specialist</span>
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
            What Business Leaders Are Saying
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4">
                  "The automation analysis identified opportunities we hadn't considered. 
                  The ROI calculations helped us prioritize and secure budget approval 
                  for our automation initiatives."
                </p>
                <p className="font-semibold">— COO, Manufacturing Company</p>
              </CardContent>
            </Card>
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4">
                  "The detailed roadmap and vendor recommendations saved us months 
                  of research. We implemented the quick wins and saw immediate 
                  productivity improvements."
                </p>
                <p className="font-semibold">— Head of Operations, BFSI</p>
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
                  <span>10-12 questions</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>Under 10 minutes</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Detailed analysis</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">Free</span>
                </div>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Ready to discover your automation opportunities?
              </h2>
              <p className="text-muted-foreground mb-6">
                Get your personalized automation analysis with ROI calculations 
                and implementation roadmap in minutes.
              </p>
              <Link href="/ai-automation-opportunity-finder/start">
                <Button
                  size="lg"
                  className="bg-gradient rounded-full text-white hover:opacity-90 text-lg px-8 py-6"
                >
                  Start My Free Analysis Now
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}