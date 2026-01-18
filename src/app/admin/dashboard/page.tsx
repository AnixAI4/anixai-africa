"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import axios from "axios";
import {
  Users,
  Mail,
  FileText,
  Shield,
  Cog,
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart3,
  Clock,
} from "lucide-react";

interface DashboardStats {
  overview: {
    totalLeads: number;
    totalContacts: number;
    totalAIAssessments: number;
    totalCyberAssessments: number;
    totalAutomationAnalyses: number;
    totalEntries: number;
  };
  recentActivity: {
    leads: number;
    contacts: number;
    aiAssessments: number;
    cyberAssessments: number;
    automationAnalyses: number;
  };
  leadStats: {
    new: number;
    qualified: number;
    won: number;
    conversionRate: string;
  };
  contactStats: {
    replied: number;
    pending: number;
    responseRate: string;
  };
  recentEntries: {
    leads: Array<{
      id: string;
      firstName: string;
      lastName: string;
      company: string;
      createdAt: string;
    }>;
    contacts: Array<{
      id: string;
      firstName: string;
      lastName: string;
      company: string;
      createdAt: string;
    }>;
  };
  industryBreakdown: {
    aiAssessments: Array<{ industry: string; _count: { industry: number } }>;
    cyberAssessments: Array<{ industry: string; _count: { industry: number } }>;
  };
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/admin/login");
    }
  }, [router]);

  const getAuthHeaders = () => {
    const token = localStorage.getItem("admin_token");
    return {
      Authorization: `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get("/api/admin/dashboard/stats", {
          headers: getAuthHeaders(),
        });
        setStats(response.data);
      } catch (error: any) {
        if (error.response?.status === 401) {
          localStorage.removeItem("admin_token");
          router.push("/admin/login");
        } else {
          console.error("Error fetching stats:", error);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [router]);

  if (loading) {
    return (
      <section className="pt-10 sm:pt-20 pb-16 bg-black text-white min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Activity className="w-12 h-12 animate-pulse mx-auto mb-4" />
              <p className="text-muted-foreground">Loading dashboard...</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!stats) {
    return (
      <section className="pt-10 sm:pt-20 pb-16 bg-black text-white min-h-screen">
        <div className="container px-4 md:px-8">
          <div className="text-center text-red-500">
            Failed to load dashboard statistics
          </div>
        </div>
      </section>
    );
  }


  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-black text-white min-h-screen">
      <div className="container px-4 md:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your admin panel activities
          </p>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
          <Card className="border-2 border-white/30 bg-card/60 hover:bg-card/80 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Leads</p>
                  <p className="text-2xl font-bold">{stats.overview.totalLeads}</p>
                  <p className="text-xs text-green-500 mt-1">
                    +{stats.recentActivity.leads} this month
                  </p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-white/30 bg-card/60 hover:bg-card/80 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Contacts</p>
                  <p className="text-2xl font-bold">{stats.overview.totalContacts}</p>
                  <p className="text-xs text-green-500 mt-1">
                    +{stats.recentActivity.contacts} this month
                  </p>
                </div>
                <Mail className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-white/30 bg-card/60 hover:bg-card/80 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">AI Assessments</p>
                  <p className="text-2xl font-bold">{stats.overview.totalAIAssessments}</p>
                  <p className="text-xs text-green-500 mt-1">
                    +{stats.recentActivity.aiAssessments} this month
                  </p>
                </div>
                <FileText className="w-8 h-8 text-cyan-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-white/30 bg-card/60 hover:bg-card/80 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Cyber Assessments</p>
                  <p className="text-2xl font-bold">{stats.overview.totalCyberAssessments}</p>
                  <p className="text-xs text-green-500 mt-1">
                    +{stats.recentActivity.cyberAssessments} this month
                  </p>
                </div>
                <Shield className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-white/30 bg-card/60 hover:bg-card/80 transition-colors">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Automation</p>
                  <p className="text-2xl font-bold">{stats.overview.totalAutomationAnalyses}</p>
                  <p className="text-xs text-green-500 mt-1">
                    +{stats.recentActivity.automationAnalyses} this month
                  </p>
                </div>
                <Cog className="w-8 h-8 text-amber-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Lead Performance */}
          <Card className="border-2 border-white/30 bg-card/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Lead Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">New Leads</span>
                  <span className="text-lg font-semibold">{stats.leadStats.new}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Qualified Leads</span>
                  <span className="text-lg font-semibold text-blue-500">
                    {stats.leadStats.qualified}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Won Deals</span>
                  <span className="text-lg font-semibold text-green-500">
                    {stats.leadStats.won}
                  </span>
                </div>
                <div className="pt-4 border-t border-white/20">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Conversion Rate</span>
                    <span className="text-2xl font-bold text-green-500">
                      {stats.leadStats.conversionRate}%
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Performance */}
          <Card className="border-2 border-white/30 bg-card/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-purple-500" />
                Contact Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Replied</span>
                  <span className="text-lg font-semibold text-green-500">
                    {stats.contactStats.replied}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <span className="text-lg font-semibold text-amber-500">
                    {stats.contactStats.pending}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Contacts</span>
                  <span className="text-lg font-semibold">
                    {stats.overview.totalContacts}
                  </span>
                </div>
                <div className="pt-4 border-t border-white/20">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Response Rate</span>
                    <span className="text-2xl font-bold text-purple-500">
                      {stats.contactStats.responseRate}%
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>


        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Leads */}
          <Card className="border-2 border-white/30 bg-card/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                Recent Leads
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentEntries.leads.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentEntries.leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex justify-between items-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors border border-white/10"
                    >
                      <div>
                        <p className="font-medium">
                          {lead.firstName} {lead.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">{lead.company}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No recent leads</p>
              )}
            </CardContent>
          </Card>

          {/* Recent Contacts */}
          <Card className="border-2 border-white/30 bg-card/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-500" />
                Recent Contacts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.recentEntries.contacts.length > 0 ? (
                <div className="space-y-3">
                  {stats.recentEntries.contacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="flex justify-between items-center p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors border border-white/10"
                    >
                      <div>
                        <p className="font-medium">
                          {contact.firstName} {contact.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground">{contact.company}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(contact.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No recent contacts</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Industry Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* AI Assessments by Industry */}
          <Card className="border-2 border-white/30 bg-card/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-500" />
                AI Assessments by Industry
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.industryBreakdown.aiAssessments.length > 0 ? (
                <div className="space-y-3">
                  {stats.industryBreakdown.aiAssessments.map((item, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium capitalize">
                          {item.industry.toLowerCase().replace(/_/g, " ")}
                        </span>
                        <span className="text-sm font-semibold">{item._count.industry}</span>
                      </div>
                      <div className="w-full bg-muted/30 rounded-full h-2 border border-white/10">
                        <div
                          className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${(item._count.industry / stats.overview.totalAIAssessments) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No assessment data available
                </p>
              )}
            </CardContent>
          </Card>

          {/* Cyber Assessments by Industry */}
          <Card className="border-2 border-white/30 bg-card/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-red-500" />
                Cyber Assessments by Industry
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.industryBreakdown.cyberAssessments.length > 0 ? (
                <div className="space-y-3">
                  {stats.industryBreakdown.cyberAssessments.map((item, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium capitalize">
                          {item.industry.toLowerCase().replace(/_/g, " ")}
                        </span>
                        <span className="text-sm font-semibold">{item._count.industry}</span>
                      </div>
                      <div className="w-full bg-muted/30 rounded-full h-2 border border-white/10">
                        <div
                          className="bg-gradient-to-r from-red-500 to-orange-500 h-2 rounded-full transition-all"
                          style={{
                            width: `${(item._count.industry / stats.overview.totalCyberAssessments) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No assessment data available
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
