"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  CheckCircle2, 
  Shield, 
  Lock, 
  Database, 
  FileCheck, 
  AlertTriangle,
  Clock 
} from "lucide-react";
import { trackLandingView, trackAssessmentStart } from "@/lib/cybersecurity-assessment/analytics";

export function CybersecurityLandingPageView() {
  useEffect(() => {
    // Track landing page view
    trackLandingView();
  }, []);

  const handleStartClick = () => {
    // Track assessment started event
    trackAssessmentStart();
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
            How secure are your AI & LLM workloads against emerging cyber threats?
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl mb-8">
            In 3-5 minutes, assess your organization's cybersecurity posture for 
            AI and LLM deployments. Get immediate insights on infrastructure security, 
            access controls, data protection, governance frameworks, and incident 
            response capabilities.
          </p>
          <Link href="/ai-cybersecurity-assessment/start" onClick={handleStartClick}>
            <Button
              size="lg"
              className="bg-gradient rounded-full text-white hover:opacity-90 text-lg px-8 py-6"
            >
              Start My Cybersecurity Assessment
            </Button>
          </Link>
          <p className="text-sm text-muted-foreground mt-4">
            <Clock className="w-4 h-4 inline mr-1" />
            Estimated time: 3-5 minutes
          </p>
        </div>

        {/* Three Key Areas Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-red-500/10 text-red-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Infrastructure & Access Security
              </h3>
              <p className="text-sm text-muted-foreground">
                Evaluate your infrastructure hardening, network segmentation, 
                HSM/KMS implementation, and SSO/MFA controls for AI workloads.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-blue-500/10 text-blue-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <Database className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Data Protection & Privacy
              </h3>
              <p className="text-sm text-muted-foreground">
                Assess your data classification, PII/PHI/IP protection, 
                encryption strategies, and compliance with privacy regulations.
              </p>
            </CardContent>
          </Card>

          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-6 text-center">
              <div className="p-3 rounded-full bg-purple-500/10 text-purple-500 mx-auto w-16 h-16 flex items-center justify-center mb-4">
                <FileCheck className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Governance & Incident Response
              </h3>
              <p className="text-sm text-muted-foreground">
                Review your AI security policies, model governance, vulnerability 
                management, and incident response capabilities.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Why This Matters Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-8">
              <div className="flex items-start gap-4 mb-6">
                <div className="p-3 rounded-full bg-orange-500/10 text-orange-500 flex-shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-4">
                    Why AI/LLM Security Matters Now
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    As organizations rapidly adopt AI and Large Language Models, 
                    new attack vectors emerge. From prompt injection and model 
                    poisoning to data exfiltration and adversarial attacks, 
                    AI systems require specialized security controls beyond 
                    traditional cybersecurity measures.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Model Security</p>
                        <p className="text-sm text-muted-foreground">
                          Protect against model theft, poisoning, and adversarial attacks
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Data Protection</p>
                        <p className="text-sm text-muted-foreground">
                          Prevent sensitive data leakage through AI systems
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Compliance</p>
                        <p className="text-sm text-muted-foreground">
                          Meet regulatory requirements for AI governance
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">Incident Response</p>
                        <p className="text-sm text-muted-foreground">
                          Detect and respond to AI-specific security incidents
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* What You'll Get Section */}
        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="text-2xl font-bold text-center mb-8">
            What You'll Receive
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Lock className="w-6 h-6 text-purple-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Immediate Security Score</h3>
                    <p className="text-sm text-muted-foreground">
                      Get your cybersecurity readiness score (15-60) with clear 
                      segment classification: RED (critical gaps), AMBER (partial 
                      coverage), or GREEN (strong posture).
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <FileCheck className="w-6 h-6 text-blue-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Personalized Recommendations</h3>
                    <p className="text-sm text-muted-foreground">
                      Receive 5-7 actionable recommendations tailored to your 
                      security gaps, with specific guidance on infrastructure, 
                      access controls, and governance improvements.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <Shield className="w-6 h-6 text-green-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Security Insights</h3>
                    <p className="text-sm text-muted-foreground">
                      Understand your key security strengths and vulnerabilities 
                      with 3-5 critical insights specific to your AI/LLM deployment.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Follow-up Resources</h3>
                    <p className="text-sm text-muted-foreground">
                      Access a 14-day email sequence with deep-dive insights, 
                      case studies, and expert guidance to strengthen your 
                      AI security posture.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Final CTA */}
        <div className="text-center max-w-3xl mx-auto">
          <Card className="border-border/40 bg-gradient-to-r from-red-600/10 to-purple-600/10">
            <CardContent className="p-8">
              <div className="flex flex-wrap justify-center items-center gap-4 mb-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4" />
                  <span>15 questions</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>3-5 minutes</span>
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
                Ready to assess your AI cybersecurity readiness?
              </h2>
              <p className="text-muted-foreground mb-6">
                Get your personalized security assessment and actionable 
                recommendations in minutes.
              </p>
              <Link href="/ai-cybersecurity-assessment/start" onClick={handleStartClick}>
                <Button
                  size="lg"
                  className="bg-gradient rounded-full text-white hover:opacity-90 text-lg px-8 py-6"
                >
                  Start My Free Security Assessment
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
