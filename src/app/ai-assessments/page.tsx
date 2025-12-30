"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  Brain, 
  Cog, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  Users, 
  TrendingUp,
  FileText,
  Zap
} from "lucide-react";
import Link from "next/link";

export default function AIAssessmentsOverviewPage() {
  const assessments = [
    {
      id: "cybersecurity",
      title: "AI Cybersecurity Readiness Assessment",
      description: "Evaluate your organization's cybersecurity posture and AI-powered security capabilities",
      icon: Shield,
      color: "bg-red-500/10 text-red-600 border-red-200",
      badge: "Security Focus",
      badgeColor: "bg-red-100 text-red-800",
      duration: "3 minutes",
      questions: "15 questions",
      features: [
        "Comprehensive security evaluation",
        "AI-powered threat assessment", 
        "Regulatory compliance check",
        "Risk scoring and recommendations",
        "Industry benchmarking"
      ],
      benefits: [
        "Identify security gaps",
        "Prioritize security investments",
        "Ensure compliance readiness",
        "Get actionable recommendations"
      ],
      targetAudience: "CISOs, Security Directors, IT Leaders",
      startPath: "/ai-cybersecurity-assessment",
      learnMorePath: "/ai-cybersecurity-assessment"
    },
    {
      id: "readiness",
      title: "AI Readiness Assessment", 
      description: "Assess your organization's readiness to adopt and implement AI technologies effectively",
      icon: Brain,
      color: "bg-blue-500/10 text-blue-600 border-blue-200",
      badge: "Strategic Planning",
      badgeColor: "bg-blue-100 text-blue-800",
      duration: "3 minutes",
      questions: "15 questions",
      features: [
        "AI maturity evaluation",
        "Technology infrastructure assessment",
        "Skills gap analysis", 
        "Strategic roadmap planning",
        "ROI potential estimation"
      ],
      benefits: [
        "Understand AI readiness level",
        "Plan AI adoption strategy",
        "Identify skill requirements",
        "Estimate implementation timeline"
      ],
      targetAudience: "CTOs, Digital Leaders, Business Executives",
      startPath: "/ai-readiness-assessment/start",
      learnMorePath: "/ai-readiness-assessment"
    },
    {
      id: "automation",
      title: "AI Automation Opportunity Finder",
      description: "Discover and analyze automation opportunities in your business processes with AI-powered insights",
      icon: Cog,
      color: "bg-green-500/10 text-green-600 border-green-200", 
      badge: "Process Optimization",
      badgeColor: "bg-green-100 text-green-800",
      duration: "10 minutes",
      questions: "12-step process",
      features: [
        "Process automation analysis",
        "ROI calculations and projections",
        "Technology recommendations",
        "Implementation roadmap",
        "Cost-benefit analysis"
      ],
      benefits: [
        "Identify automation opportunities",
        "Calculate potential ROI",
        "Get implementation guidance",
        "Optimize business processes"
      ],
      targetAudience: "Process Owners, Operations Leaders, Business Analysts",
      startPath: "/ai-automation-opportunity-finder/start",
      learnMorePath: "/ai-automation-opportunity-finder"
    }
  ];

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
      <div className="container px-4 md:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            AI Assessment Suite
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Comprehensive AI assessments to evaluate your organization's readiness, security posture, 
            and automation opportunities. Get actionable insights and strategic recommendations.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Free Assessments</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              <span>Quick Results</span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-500" />
              <span>Detailed Reports</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-orange-500" />
              <span>AI-Powered Insights</span>
            </div>
          </div>
        </div>

        {/* Assessment Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {assessments.map((assessment) => {
            const IconComponent = assessment.icon;
            return (
              <Card key={assessment.id} className="border-2 border-white/20 bg-card/60 hover:shadow-lg hover:border-white/40 transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-lg ${assessment.color}`}>
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <Badge className={assessment.badgeColor}>
                      {assessment.badge}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl mb-2">
                    {assessment.title}
                  </CardTitle>
                  <p className="text-muted-foreground text-sm">
                    {assessment.description}
                  </p>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  {/* Quick Stats */}
                  <div className="flex justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span>{assessment.duration}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      <span>{assessment.questions}</span>
                    </div>
                  </div>

                  {/* Features */}
                  <div>
                    <h4 className="font-semibold text-sm mb-3">Key Features:</h4>
                    <ul className="space-y-2">
                      {assessment.features.slice(0, 3).map((feature, index) => (
                        <li key={index} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-muted-foreground">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Target Audience */}
                  <div>
                    <h4 className="font-semibold text-sm mb-2">Ideal For:</h4>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{assessment.targetAudience}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col gap-3 pt-4">
                    <Link href={assessment.startPath}>
                      <Button className="w-full bg-gradient">
                        Start Assessment
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                    <Link href={assessment.learnMorePath}>
                      <Button variant="outline" className="w-full border-white/30 hover:border-white/50 hover:bg-white/5">
                        Learn More
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Benefits Section */}
        <div className="bg-gradient-to-r from-purple-500/10 to-blue-500/10 rounded-2xl p-8 mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-4">Why Choose Our AI Assessments?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Our comprehensive assessment suite provides data-driven insights to accelerate your AI journey
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-blue-500/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Brain className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">AI-Powered Analysis</h3>
              <p className="text-sm text-muted-foreground">
                Advanced algorithms provide deep insights and recommendations
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-500/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">Actionable Insights</h3>
              <p className="text-sm text-muted-foreground">
                Get specific, implementable recommendations for your organization
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-500/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">Detailed Reports</h3>
              <p className="text-sm text-muted-foreground">
                Comprehensive reports with charts, metrics, and strategic guidance
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-orange-500/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="font-semibold mb-2">Quick Results</h3>
              <p className="text-sm text-muted-foreground">
                Get instant results and start implementing improvements immediately
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-card/60 rounded-2xl p-8 border border-border/40">
          <h2 className="text-2xl font-bold mb-4">Ready to Transform Your Organization?</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            Start with any assessment that matches your current priorities. Each assessment provides 
            valuable insights that can guide your AI strategy and implementation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/ai-cybersecurity-assessment">
              <Button size="lg" variant="outline" className="border-white/30 hover:border-white/50 hover:bg-white/5">
                <Shield className="w-5 h-5 mr-2" />
                Security First
              </Button>
            </Link>
            <Link href="/ai-readiness-assessment">
              <Button size="lg" variant="outline" className="border-white/30 hover:border-white/50 hover:bg-white/5">
                <Brain className="w-5 h-5 mr-2" />
                Check Readiness
              </Button>
            </Link>
            <Link href="/ai-automation-opportunity-finder">
              <Button size="lg" className="bg-gradient">
                <Cog className="w-5 h-5 mr-2" />
                Find Opportunities
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}