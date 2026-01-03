"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Download, Mail, Send } from "lucide-react";
import Link from "next/link";
import axios from "axios";
import { ResultsDashboard } from "@/components/automation-opportunity/ResultsDashboard";
import type { AutomationAnalysisResult } from "@/types/automation-opportunity";
import { createContextMenuHandler } from "@/lib/context-menu";

interface ResultsData {
  id: string;
  analysis: AutomationAnalysisResult;
  generatedAt: string;
  status: "completed" | "processing" | "failed";
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const [results, setResults] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareEmail, setShareEmail] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [shareLoading, setShareLoading] = useState(false);
  const [shareSuccess, setShareSuccess] = useState(false);
  const [shareError, setShareError] = useState("");
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");

  useEffect(() => {
    const id = searchParams.get("id");
    if (!id) {
      setError("Analysis ID not found");
      setLoading(false);
      return;
    }

    let pollInterval: NodeJS.Timeout;

    const fetchResults = async () => {
      try {
        const response = await axios.get(`/api/automation-opportunity/results/${id}`);
        setResults(response.data);
        
        // If still processing, continue polling
        if (response.data.status === "processing") {
          // Poll every 3 seconds while processing
          pollInterval = setTimeout(fetchResults, 3000);
        } else {
          setLoading(false);
          // Clear any existing polling
          if (pollInterval) {
            clearTimeout(pollInterval);
          }
        }
      } catch (err) {
        console.error("Error fetching results:", err);
        setError("Failed to load automation analysis results");
        setLoading(false);
        // Clear polling on error
        if (pollInterval) {
          clearTimeout(pollInterval);
        }
      }
    };

    fetchResults();

    // Cleanup function to clear polling when component unmounts
    return () => {
      if (pollInterval) {
        clearTimeout(pollInterval);
      }
    };
  }, [searchParams]);

  // Progress simulation for processing state
  useEffect(() => {
    if (results?.status === "processing") {
      let startTime = Date.now();
      const duration = 120000; // 2 minutes in milliseconds
      
      const progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        let percentage = Math.min((elapsed / duration) * 100, 95); // Cap at 95%
        
        setProgress(percentage);
        
        if (elapsed < 30000) {
          setProgressMessage("🔍 Validating process data...");
        } else if (elapsed < 60000) {
          setProgressMessage("🤖 AI analysis in progress...");
        } else if (elapsed < 90000) {
          setProgressMessage("📊 Calculating ROI and opportunities...");
        } else if (elapsed < 120000) {
          setProgressMessage("⚡ Finalizing recommendations...");
        } else {
          setProgressMessage("🔄 Almost complete... (95%)");
        }
      }, 1000);
      
      return () => clearInterval(progressInterval);
    } else {
      setProgress(100);
      setProgressMessage("");
    }
  }, [results?.status]);

  const handleDownloadPDF = async () => {
    if (!results) return;
    
    try {
      const response = await axios.get(`/api/automation-opportunity/results/${results.id}/pdf`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `automation-analysis-${results.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Failed to download PDF. Please try again.');
    }
  };

  const handleEmailShare = async () => {
    if (!results || !shareEmail.trim()) return;
    
    setShareLoading(true);
    setShareError("");
    
    try {
      await axios.post(`/api/automation-opportunity/results/${results.id}/share`, {
        email: shareEmail.trim(),
        message: shareMessage.trim() || undefined
      });
      
      // Reset form and show success
      setShareEmail("");
      setShareMessage("");
      setShareSuccess(true);
      
      // Close modal after showing success
      setTimeout(() => {
        setShareModalOpen(false);
        setShareSuccess(false);
      }, 2000);
      
    } catch (error) {
      console.error('Error sharing results:', error);
      setShareError('Failed to share results. Please check the email address and try again.');
    } finally {
      setShareLoading(false);
    }
  };

  const openShareModal = () => {
    setShareModalOpen(true);
    setShareError("");
    setShareSuccess(false);
  };

  if (loading || (results && results.status === "processing")) {
    return (
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <Card className="border-border/40 bg-card/60 p-8">
              <div className="space-y-6">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-500 mx-auto"></div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">
                    {results?.status === "processing" ? "Analyzing Your Process..." : "Loading Analysis..."}
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    {results?.status === "processing" 
                      ? "Our AI is analyzing your process and generating automation recommendations. This typically takes 30-60 seconds."
                      : "Loading your automation analysis results..."
                    }
                  </p>
                  {results?.status === "processing" && (
                    <div className="space-y-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500" 
                          style={{width: `${progress}%`}}
                        ></div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {progressMessage}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </Card>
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
              {error || "Automation analysis results not found"}
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/ai-automation-opportunity-finder">
                <Button variant="outline">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Landing
                </Button>
              </Link>
              <Link href="/ai-automation-opportunity-finder/start">
                <Button>Start New Analysis</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // This case is already handled above in the loading section
  if (results.status === "failed") {
    return (
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-2xl font-bold mb-4">Analysis Failed</h1>
            <p className="text-muted-foreground mb-6">
              We encountered an error while analyzing your process data. 
              Please try submitting your information again.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/ai-automation-opportunity-finder">
                <Button variant="outline">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Landing
                </Button>
              </Link>
              <Link href="/ai-automation-opportunity-finder/start">
                <Button>Try Again</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen" onContextMenu={createContextMenuHandler()}>
      <div className="container px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Navigation */}
          <div className="mb-6">
            <Link href="/ai-automation-opportunity-finder">
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Landing
              </Button>
            </Link>
          </div>

          {/* Results Dashboard */}
          <ResultsDashboard
            analysis={results.analysis}
            onDownloadPDF={handleDownloadPDF}
            onEmailShare={openShareModal}
          />

          {/* Share Results */}
          <div className="mt-8 text-center">
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">Share Your Results</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Want to share these automation opportunities with your team?
                </p>
                <div className="flex gap-2 justify-center">
                  <Dialog open={shareModalOpen} onOpenChange={setShareModalOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Mail className="w-4 h-4 mr-2" />
                        Email Results
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle>Share Analysis Results</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        {shareSuccess && (
                          <div className="bg-green-50 border border-green-200 rounded-md p-3">
                            <p className="text-green-800 text-sm font-medium">
                              ✅ Results shared successfully! The email has been sent.
                            </p>
                          </div>
                        )}
                        
                        {shareError && (
                          <div className="bg-red-50 border border-red-200 rounded-md p-3">
                            <p className="text-red-800 text-sm font-medium">
                              ❌ {shareError}
                            </p>
                          </div>
                        )}
                        
                        <div>
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="Enter email address"
                            value={shareEmail}
                            onChange={(e) => setShareEmail(e.target.value)}
                            className="mt-1"
                            disabled={shareLoading || shareSuccess}
                          />
                        </div>
                        <div>
                          <Label htmlFor="message">Personal Message (Optional)</Label>
                          <Textarea
                            id="message"
                            placeholder="Add a personal message..."
                            value={shareMessage}
                            onChange={(e) => setShareMessage(e.target.value)}
                            className="mt-1"
                            rows={3}
                            disabled={shareLoading || shareSuccess}
                          />
                        </div>
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="outline"
                            onClick={() => setShareModalOpen(false)}
                            disabled={shareLoading}
                          >
                            {shareSuccess ? 'Close' : 'Cancel'}
                          </Button>
                          {!shareSuccess && (
                            <Button
                              onClick={handleEmailShare}
                              disabled={!shareEmail.trim() || shareLoading}
                            >
                              {shareLoading ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                  Sending...
                                </>
                              ) : (
                                <>
                                  <Send className="w-4 h-4 mr-2" />
                                  Send Email
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href);
                      // Use a temporary state to show success message instead of alert
                      const button = document.activeElement as HTMLButtonElement;
                      const originalText = button.textContent;
                      button.textContent = "Copied!";
                      button.disabled = true;
                      setTimeout(() => {
                        button.textContent = originalText;
                        button.disabled = false;
                      }, 2000);
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Copy Link
                  </Button>
                  <Button onClick={handleDownloadPDF} size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AutomationOpportunityResultsPage() {
  return (
    <Suspense fallback={
      <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading your automation analysis...</p>
          </div>
        </div>
      </section>
    }>
      <ResultsContent />
    </Suspense>
  );
}