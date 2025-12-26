"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Download, 
  Mail, 
  TrendingUp, 
  Clock, 
  DollarSign, 
  Target,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  BarChart3,
  PieChart,
  Calendar
} from "lucide-react";
import type { 
  AutomationAnalysisResult, 
  AutomationOpportunity, 
  ROIScenario,
  RoadmapPhase,
  AutomationScore,
  RiskLevel
} from "@/types/automation-opportunity";

interface ResultsDashboardProps {
  analysis: AutomationAnalysisResult;
  onDownloadPDF: () => void;
  onEmailShare: () => void;
}

export function ResultsDashboard({ 
  analysis, 
  onDownloadPDF, 
  onEmailShare 
}: ResultsDashboardProps) {
  const [selectedScenario, setSelectedScenario] = useState<'conservative' | 'expected' | 'aggressive'>('expected');

  const getScoreColor = (score: AutomationScore) => {
    switch (score) {
      case 'High': return 'bg-green-500 text-white';
      case 'Medium': return 'bg-amber-500 text-white';
      case 'Low': return 'bg-red-500 text-white';
    }
  };

  const getRiskColor = (risk: RiskLevel) => {
    switch (risk) {
      case 'Low': return 'text-green-600 bg-green-50';
      case 'Medium': return 'text-amber-600 bg-amber-50';
      case 'High': return 'text-red-600 bg-red-50';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const currentScenario = analysis.roiAnalysis.scenarios[selectedScenario];

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Automation Opportunity Analysis
          </h1>
          <p className="text-muted-foreground mt-1">
            Generated on {new Date(analysis.generatedAt).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={onEmailShare} variant="outline" size="sm">
            <Mail className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Button onClick={onDownloadPDF} size="sm">
            <Download className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Executive Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {analysis.executiveSummary.totalOpportunities}
              </div>
              <div className="text-sm text-blue-600">Total Opportunities</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {analysis.executiveSummary.highPriorityCount}
              </div>
              <div className="text-sm text-green-600">High Priority</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(analysis.executiveSummary.estimatedAnnualSavings)}
              </div>
              <div className="text-sm text-purple-600">Annual Savings</div>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <div className="text-2xl font-bold text-amber-600">
                {formatPercentage(analysis.roiAnalysis.totalROIProjection)}
              </div>
              <div className="text-sm text-amber-600">Total ROI</div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Recommended Starting Point</h3>
              <p className="text-muted-foreground">
                {analysis.executiveSummary.recommendedStartingPoint}
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Key Recommendations</h3>
              <ul className="space-y-2">
                {analysis.executiveSummary.keyRecommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="opportunities" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
          <TabsTrigger value="roi">ROI Analysis</TabsTrigger>
          <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
          <TabsTrigger value="risks">Risk Assessment</TabsTrigger>
        </TabsList>

        {/* Opportunities Tab */}
        <TabsContent value="opportunities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Automation Opportunities Matrix
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.automationOpportunities
                  .sort((a, b) => b.priority - a.priority)
                  .map((opportunity, index) => (
                    <OpportunityCard key={index} opportunity={opportunity} />
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ROI Analysis Tab */}
        <TabsContent value="roi" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                ROI Scenario Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Scenario Selector */}
              <div className="flex gap-2 mb-6">
                {(['conservative', 'expected', 'aggressive'] as const).map((scenario) => (
                  <Button
                    key={scenario}
                    variant={selectedScenario === scenario ? "default" : "outline"}
                    size="sm"
                    onClick={() => setSelectedScenario(scenario)}
                    className="capitalize"
                  >
                    {scenario}
                  </Button>
                ))}
              </div>

              {/* ROI Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">Implementation Cost</div>
                  <div className="text-2xl font-bold">
                    {formatCurrency(currentScenario.implementationCost)}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">Payback Period</div>
                  <div className="text-2xl font-bold">
                    {currentScenario.paybackPeriod} months
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">Net ROI</div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatPercentage(currentScenario.netROI)}
                  </div>
                </div>
              </div>

              {/* Time Savings */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Time Savings</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="text-lg font-bold text-blue-600">
                      {currentScenario.timeSavings.hoursPerWeek}h
                    </div>
                    <div className="text-sm text-blue-600">Per Week</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="text-lg font-bold text-blue-600">
                      {currentScenario.timeSavings.hoursPerMonth}h
                    </div>
                    <div className="text-sm text-blue-600">Per Month</div>
                  </div>
                  <div className="text-center p-3 bg-blue-50 rounded">
                    <div className="text-lg font-bold text-blue-600">
                      {formatCurrency(currentScenario.timeSavings.costSavingsPerYear)}
                    </div>
                    <div className="text-sm text-blue-600">Annual Savings</div>
                  </div>
                </div>
              </div>

              {/* Quality Improvements */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Quality Improvements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <div className="text-sm text-muted-foreground">Error Reduction</div>
                    <div className="text-xl font-bold text-green-600">
                      {formatPercentage(currentScenario.qualityImprovement.errorReductionPercentage)}
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="text-sm text-muted-foreground">Quality Score</div>
                    <div className="text-xl font-bold text-green-600">
                      {currentScenario.qualityImprovement.qualityImprovementScore}/10
                    </div>
                  </div>
                </div>
              </div>

              {/* Assumptions */}
              <div>
                <h3 className="font-semibold mb-3">Key Assumptions</h3>
                <ul className="space-y-2">
                  {currentScenario.assumptions.map((assumption, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      <span>{assumption}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Implementation Roadmap Tab */}
        <TabsContent value="roadmap" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Implementation Roadmap
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {analysis.implementationRoadmap.phases.map((phase, index) => (
                  <RoadmapPhaseCard key={index} phase={phase} />
                ))}
              </div>

              {/* Success Metrics */}
              <div className="mt-8 p-4 bg-green-50 rounded-lg">
                <h3 className="font-semibold mb-3 text-green-800">Success Metrics & KPIs</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2 text-green-700">Key Performance Indicators</h4>
                    <ul className="space-y-1">
                      {analysis.implementationRoadmap.successMetrics.kpis.map((kpi, index) => (
                        <li key={index} className="text-sm text-green-600">• {kpi}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2 text-green-700">Measurement Methods</h4>
                    <ul className="space-y-1">
                      {analysis.implementationRoadmap.successMetrics.measurementMethods.map((method, index) => (
                        <li key={index} className="text-sm text-green-600">• {method}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Risk Assessment Tab */}
        <TabsContent value="risks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Risk Assessment & Mitigation
              </CardTitle>
            </CardHeader>
            <CardContent>
              {/* Risk Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">Technical Risk</div>
                  <Badge className={getRiskColor(analysis.implementationRoadmap.riskAssessment.technicalRisk)}>
                    {analysis.implementationRoadmap.riskAssessment.technicalRisk}
                  </Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">Operational Risk</div>
                  <Badge className={getRiskColor(analysis.implementationRoadmap.riskAssessment.operationalRisk)}>
                    {analysis.implementationRoadmap.riskAssessment.operationalRisk}
                  </Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">Change Management</div>
                  <Badge className={getRiskColor(analysis.implementationRoadmap.riskAssessment.changeManagementRisk)}>
                    {analysis.implementationRoadmap.riskAssessment.changeManagementRisk}
                  </Badge>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground mb-1">Overall Risk</div>
                  <Badge className={getRiskColor(analysis.implementationRoadmap.riskAssessment.overallRisk)}>
                    {analysis.implementationRoadmap.riskAssessment.overallRisk}
                  </Badge>
                </div>
              </div>

              {/* Mitigation Strategies */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3">Mitigation Strategies</h3>
                <div className="space-y-2">
                  {analysis.implementationRoadmap.riskAssessment.mitigationStrategies.map((strategy, index) => (
                    <div key={index} className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-amber-800">{strategy}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Change Management */}
              <div>
                <h3 className="font-semibold mb-3">Change Management Recommendations</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Training Requirements</h4>
                    <ul className="space-y-1">
                      {analysis.implementationRoadmap.changeManagement.trainingRequirements.map((req, index) => (
                        <li key={index} className="text-sm text-muted-foreground">• {req}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Success Factors</h4>
                    <ul className="space-y-1">
                      {analysis.implementationRoadmap.changeManagement.successFactors.map((factor, index) => (
                        <li key={index} className="text-sm text-muted-foreground">• {factor}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Opportunity Card Component
function OpportunityCard({ opportunity }: { opportunity: AutomationOpportunity }) {
  const getScoreColor = (score: AutomationScore) => {
    switch (score) {
      case 'High': return 'bg-green-500 text-white';
      case 'Medium': return 'bg-amber-500 text-white';
      case 'Low': return 'bg-red-500 text-white';
    }
  };

  return (
    <div className="border rounded-lg p-4 space-y-3">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-semibold">{opportunity.processName}</h3>
          <p className="text-sm text-muted-foreground mt-1">
            {opportunity.potentialImpact}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={getScoreColor(opportunity.automationScore)}>
            {opportunity.automationScore}
          </Badge>
          <div className="text-sm font-medium">
            Priority #{opportunity.priority}
          </div>
        </div>
      </div>

      {/* Scoring Factors */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
        <div className="text-center">
          <div className="font-medium">{opportunity.scoringFactors.repetitiveness}/10</div>
          <div className="text-muted-foreground">Repetitive</div>
        </div>
        <div className="text-center">
          <div className="font-medium">{opportunity.scoringFactors.ruleBasedDecisions}/10</div>
          <div className="text-muted-foreground">Rule-based</div>
        </div>
        <div className="text-center">
          <div className="font-medium">{opportunity.scoringFactors.dataAvailability}/10</div>
          <div className="text-muted-foreground">Data Available</div>
        </div>
        <div className="text-center">
          <div className="font-medium">{opportunity.scoringFactors.technicalFeasibility}/10</div>
          <div className="text-muted-foreground">Feasible</div>
        </div>
        <div className="text-center">
          <div className="font-medium">{opportunity.scoringFactors.businessImpact}/10</div>
          <div className="text-muted-foreground">Impact</div>
        </div>
      </div>

      {/* Technologies */}
      <div>
        <div className="text-sm font-medium mb-2">Recommended Technologies</div>
        <div className="flex flex-wrap gap-1">
          {opportunity.recommendedTechnologies.slice(0, 3).map((tech, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {tech.technology}
            </Badge>
          ))}
          {opportunity.recommendedTechnologies.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{opportunity.recommendedTechnologies.length - 3} more
            </Badge>
          )}
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        <strong>Estimated Effort:</strong> {opportunity.estimatedEffort}
      </div>
    </div>
  );
}

// Roadmap Phase Card Component
function RoadmapPhaseCard({ phase }: { phase: RoadmapPhase }) {
  const getPhaseColor = (phaseType: string) => {
    switch (phaseType) {
      case 'quick-wins': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium-term': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'long-term': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPhaseTitle = (phaseType: string) => {
    switch (phaseType) {
      case 'quick-wins': return 'Quick Wins (0-3 months)';
      case 'medium-term': return 'Medium-term (3-6 months)';
      case 'long-term': return 'Long-term (6-12 months)';
      default: return phaseType;
    }
  };

  return (
    <div className={`border rounded-lg p-4 ${getPhaseColor(phase.phase)}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">{getPhaseTitle(phase.phase)}</h3>
        <Badge variant="outline" className="text-xs">
          {phase.opportunities.length} opportunities
        </Badge>
      </div>

      <div className="space-y-3">
        <div>
          <h4 className="font-medium text-sm mb-1">Timeframe</h4>
          <p className="text-sm opacity-80">{phase.timeframe}</p>
        </div>

        <div>
          <h4 className="font-medium text-sm mb-1">Key Opportunities</h4>
          <ul className="space-y-1">
            {phase.opportunities.slice(0, 3).map((opp, index) => (
              <li key={index} className="text-sm opacity-80 flex items-center gap-2">
                <ArrowRight className="w-3 h-3" />
                {opp.processName}
              </li>
            ))}
            {phase.opportunities.length > 3 && (
              <li className="text-sm opacity-80">
                +{phase.opportunities.length - 3} more opportunities
              </li>
            )}
          </ul>
        </div>

        {phase.dependencies.length > 0 && (
          <div>
            <h4 className="font-medium text-sm mb-1">Dependencies</h4>
            <ul className="space-y-1">
              {phase.dependencies.map((dep, index) => (
                <li key={index} className="text-sm opacity-80">• {dep}</li>
              ))}
            </ul>
          </div>
        )}

        {phase.milestones.length > 0 && (
          <div>
            <h4 className="font-medium text-sm mb-1">Key Milestones</h4>
            <ul className="space-y-1">
              {phase.milestones.map((milestone, index) => (
                <li key={index} className="text-sm opacity-80 flex items-center gap-2">
                  <CheckCircle2 className="w-3 h-3" />
                  {milestone}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}