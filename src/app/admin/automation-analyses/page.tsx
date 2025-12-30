"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import axios from "axios";
import { Search, Download, Filter, Eye, X, LogOut, BarChart3, TrendingUp, Clock } from "lucide-react";

interface AutomationAnalysis {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  industry: string;
  status: "processing" | "completed" | "failed";
  createdAt: string;
  updatedAt: string;
  processingStartedAt: string | null;
  processingCompletedAt: string | null;
  processingTimeSeconds: number | null;
  processName: string;
  processOwner: string;
  processVolume: string;
  budgetRange: string;
  stepsCount: number;
  systemsCount: number;
  painPointsCount: number;
}

interface AnalysisSummary {
  totalAnalyses: number;
  statusBreakdown: Record<string, number>;
  industryBreakdown: Array<{ industry: string; count: number }>;
  recentActivity: Array<{
    id: string;
    name: string;
    company: string;
    processName: string;
    status: string;
    createdAt: string;
  }>;
}

export default function AdminAutomationAnalysesPage() {
  const router = useRouter();
  const [analyses, setAnalyses] = useState<AutomationAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAnalyses, setSelectedAnalyses] = useState<string[]>([]);
  const [bulkOperationLoading, setBulkOperationLoading] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<AutomationAnalysis | null>(null);
  const [summary, setSummary] = useState<AnalysisSummary | null>(null);
  const [filters, setFilters] = useState({
    status: "",
    industry: "",
    role: "",
    search: "",
  });
  const [sortBy, setSortBy] = useState<"date" | "status" | "company" | "industry">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  });

  // Check authentication on mount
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

  const fetchAnalyses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sortBy: sortBy,
        sortOrder: sortOrder,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== "")
        ),
      });

      const response = await axios.get(`/api/admin/automation-analyses?${params}`, {
        headers: getAuthHeaders(),
      });
      
      setAnalyses(response.data.analyses);
      setPagination(response.data.pagination);
      setSummary(response.data.summary);
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
      } else {
        console.error("Error fetching automation analyses:", error);
      }
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit, sortBy, sortOrder, router]);

  useEffect(() => {
    fetchAnalyses();
  }, [fetchAnalyses]);

  const handleExport = async (format: "csv" | "json" = "csv") => {
    try {
      const params = new URLSearchParams({
        format,
        ...Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ""))
      });

      const response = await axios.get(`/api/admin/automation-analyses/export?${params}`, {
        responseType: "blob",
        headers: getAuthHeaders(),
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      const extension = format === "json" ? "json" : "csv";
      const filename = `automation-analyses-${new Date().toISOString().split("T")[0]}.${extension}`;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error("Error exporting:", error);
    }
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem("admin_token");
      await axios.post("/api/admin/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = "/admin/login";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/20 text-green-300 dark:text-green-400";
      case "processing":
        return "bg-blue-500/20 text-blue-300 dark:text-blue-400";
      case "failed":
        return "bg-red-500/20 text-red-300 dark:text-red-400";
      default:
        return "bg-gray-500/20 text-gray-300 dark:text-gray-400";
    }
  };

  const formatProcessingTime = (seconds: number | null) => {
    if (!seconds) return "N/A";
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${Math.round(seconds / 3600)}h`;
  };

  const handleSelectAll = () => {
    if (selectedAnalyses.length === analyses.length) {
      setSelectedAnalyses([]);
    } else {
      setSelectedAnalyses(analyses.map(a => a.id));
    }
  };

  const handleSelectAnalysis = (id: string) => {
    setSelectedAnalyses(prev => 
      prev.includes(id) 
        ? prev.filter(analysisId => analysisId !== id)
        : [...prev, id]
    );
  };

  const handleBulkDelete = async () => {
    if (selectedAnalyses.length === 0) return;
    
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedAnalyses.length} selected analyses? This action cannot be undone.`
    );
    
    if (!confirmed) return;

    setBulkOperationLoading(true);
    try {
      const deletePromises = selectedAnalyses.map(id =>
        axios.delete(`/api/admin/automation-analyses/${id}`, {
          headers: getAuthHeaders(),
        })
      );

      await Promise.all(deletePromises);
      
      // Refresh the list
      await fetchAnalyses();
      setSelectedAnalyses([]);
      
      alert(`Successfully deleted ${selectedAnalyses.length} analyses.`);
    } catch (error) {
      console.error("Error deleting analyses:", error);
      alert("Failed to delete some analyses. Please try again.");
    } finally {
      setBulkOperationLoading(false);
    }
  };

  const handleDeleteSingle = async (id: string, name: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the analysis for ${name}? This action cannot be undone.`
    );
    
    if (!confirmed) return;

    try {
      await axios.delete(`/api/admin/automation-analyses/${id}`, {
        headers: getAuthHeaders(),
      });
      
      // Refresh the list
      await fetchAnalyses();
      
      alert(`Successfully deleted analysis for ${name}.`);
    } catch (error) {
      console.error("Error deleting analysis:", error);
      alert("Failed to delete analysis. Please try again.");
    }
  };

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
      <div className="container px-4 md:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Automation Analyses</h1>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => router.push("/admin/assessments")}
              variant="outline"
              size="sm"
            >
              Assessments
            </Button>
            <Button
              onClick={() => router.push("/admin/contacts")}
              variant="outline"
              size="sm"
            >
              Contacts
            </Button>
            <Button
              onClick={() => router.push("/admin/internship")}
              variant="outline"
              size="sm"
            >
              Internship
            </Button>
            <Button onClick={() => handleExport("csv")} variant="outline" size="sm">
              <Download className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
            <Button onClick={() => handleExport("json")} variant="outline" size="sm">
              <Download className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Export JSON</span>
            </Button>
            <Button onClick={handleLogout} variant="destructive" size="sm">
              <LogOut className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>

        {/* Analytics Dashboard */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Analyses</p>
                    <p className="text-2xl font-bold">{summary.totalAnalyses}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Completed</p>
                    <p className="text-2xl font-bold text-green-500">
                      {summary.statusBreakdown.completed || 0}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Processing</p>
                    <p className="text-2xl font-bold text-blue-500">
                      {summary.statusBreakdown.processing || 0}
                    </p>
                  </div>
                  <Clock className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Failed</p>
                    <p className="text-2xl font-bold text-red-500">
                      {summary.statusBreakdown.failed || 0}
                    </p>
                  </div>
                  <X className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Industry Breakdown and Recent Activity */}
        {summary && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Top Industries</h3>
                <div className="space-y-2">
                  {summary.industryBreakdown.slice(0, 5).map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{item.industry.replace(/_/g, " ")}</span>
                      <span className="text-sm font-medium">{item.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-card/60">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {summary.recentActivity.map((activity) => (
                    <div key={activity.id} className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.name}</p>
                        <p className="text-xs text-muted-foreground">{activity.company}</p>
                        <p className="text-xs text-muted-foreground">{activity.processName}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                          {activity.status}
                        </span>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(activity.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        {/* Filters */}
        <Card className="border-border/40 bg-card/60 mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Name, email, company, process..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters({ ...filters, search: e.target.value })
                    }
                    className="pl-8"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                >
                  <option value="" className="bg-black text-white">All</option>
                  <option value="completed" className="bg-black text-white">Completed</option>
                  <option value="processing" className="bg-black text-white">Processing</option>
                  <option value="failed" className="bg-black text-white">Failed</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Industry</label>
                <select
                  value={filters.industry}
                  onChange={(e) =>
                    setFilters({ ...filters, industry: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                >
                  <option value="" className="bg-black text-white">All</option>
                  <option value="TELECOM" className="bg-black text-white">Telecom</option>
                  <option value="BFSI" className="bg-black text-white">BFSI</option>
                  <option value="MANUFACTURING" className="bg-black text-white">Manufacturing</option>
                  <option value="EDUCATION" className="bg-black text-white">Education</option>
                  <option value="GOVERNMENT" className="bg-black text-white">Government</option>
                  <option value="HEALTHCARE" className="bg-black text-white">Healthcare</option>
                  <option value="TECHNOLOGY" className="bg-black text-white">Technology</option>
                  <option value="LOGISTICS" className="bg-black text-white">Logistics</option>
                  <option value="OTHER" className="bg-black text-white">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Role</label>
                <select
                  value={filters.role}
                  onChange={(e) =>
                    setFilters({ ...filters, role: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                >
                  <option value="" className="bg-black text-white">All</option>
                  <option value="CXO" className="bg-black text-white">CXO</option>
                  <option value="CTO_CIO" className="bg-black text-white">CTO/CIO</option>
                  <option value="DIRECTOR" className="bg-black text-white">Director</option>
                  <option value="HEAD_OF_AI_DIGITAL" className="bg-black text-white">Head of AI/Digital</option>
                  <option value="ENTERPRISE_ARCHITECT" className="bg-black text-white">Enterprise Architect</option>
                  <option value="OTHER" className="bg-black text-white">Other</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "date" | "status" | "company" | "industry")}
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                >
                  <option value="date" className="bg-black text-white">Date</option>
                  <option value="status" className="bg-black text-white">Status</option>
                  <option value="company" className="bg-black text-white">Company</option>
                  <option value="industry" className="bg-black text-white">Industry</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Order</label>
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                >
                  <option value="desc" className="bg-black text-white">Descending</option>
                  <option value="asc" className="bg-black text-white">Ascending</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={fetchAnalyses} className="bg-gradient">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              <Button
                onClick={() => {
                  setFilters({
                    status: "",
                    industry: "",
                    role: "",
                    search: "",
                  });
                  setPagination({ ...pagination, page: 1 });
                }}
                variant="outline"
              >
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bulk Operations */}
        {selectedAnalyses.length > 0 && (
          <Card className="border-border/40 bg-card/60 mb-4">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {selectedAnalyses.length} analyses selected
                </span>
                <div className="flex gap-2">
                  <Button
                    onClick={() => handleExport("csv")}
                    variant="outline"
                    size="sm"
                    disabled={bulkOperationLoading}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export Selected
                  </Button>
                  <Button
                    onClick={handleBulkDelete}
                    variant="destructive"
                    size="sm"
                    disabled={bulkOperationLoading}
                  >
                    {bulkOperationLoading ? "Deleting..." : "Delete Selected"}
                  </Button>
                  <Button
                    onClick={() => setSelectedAnalyses([])}
                    variant="ghost"
                    size="sm"
                  >
                    Clear Selection
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Count */}
        <div className="mb-4 text-sm text-muted-foreground">
          Showing {analyses.length} of {pagination.total} analyses
        </div>

        {/* Table */}
        <Card className="border-border/40 bg-card/60">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center">Loading...</div>
            ) : analyses.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No analyses found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        <input
                          type="checkbox"
                          checked={selectedAnalyses.length === analyses.length && analyses.length > 0}
                          onChange={handleSelectAll}
                          className="rounded border-gray-300"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Company
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Process
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Processing Time
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyses.map((analysis) => (
                      <tr
                        key={analysis.id}
                        className="border-t border-border/40 hover:bg-muted/30"
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedAnalyses.includes(analysis.id)}
                            onChange={() => handleSelectAnalysis(analysis.id)}
                            className="rounded border-gray-300"
                          />
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {analysis.firstName} {analysis.lastName}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {analysis.email}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {analysis.company}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {analysis.processName}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                              analysis.status
                            )}`}
                          >
                            {analysis.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {formatProcessingTime(analysis.processingTimeSeconds)}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {new Date(analysis.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedAnalysis(analysis)}
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDeleteSingle(analysis.id, `${analysis.firstName} ${analysis.lastName}`)}
                              title="Delete Analysis"
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() =>
                setPagination({ ...pagination, page: pagination.page - 1 })
              }
              disabled={pagination.page === 1}
            >
              Previous
            </Button>
            <span className="flex items-center px-4">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() =>
                setPagination({ ...pagination, page: pagination.page + 1 })
              }
              disabled={pagination.page === pagination.totalPages}
            >
              Next
            </Button>
          </div>
        )}

        {/* Detail Modal */}
        {selectedAnalysis && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Analysis Details</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedAnalysis(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Contact Information</h3>
                    <div>
                      <strong>Name:</strong> {selectedAnalysis.firstName}{" "}
                      {selectedAnalysis.lastName}
                    </div>
                    <div>
                      <strong>Email:</strong> {selectedAnalysis.email}
                    </div>
                    <div>
                      <strong>Company:</strong> {selectedAnalysis.company}
                    </div>
                    <div>
                      <strong>Role:</strong>{" "}
                      {selectedAnalysis.role.replace(/_/g, " ")}
                    </div>
                    <div>
                      <strong>Industry:</strong>{" "}
                      {selectedAnalysis.industry.replace(/_/g, " ")}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Process Information</h3>
                    <div>
                      <strong>Process Name:</strong> {selectedAnalysis.processName}
                    </div>
                    <div>
                      <strong>Process Owner:</strong> {selectedAnalysis.processOwner}
                    </div>
                    <div>
                      <strong>Volume:</strong> {selectedAnalysis.processVolume}
                    </div>
                    <div>
                      <strong>Budget Range:</strong> {selectedAnalysis.budgetRange}
                    </div>
                    <div>
                      <strong>Steps Count:</strong> {selectedAnalysis.stepsCount}
                    </div>
                    <div>
                      <strong>Systems Count:</strong> {selectedAnalysis.systemsCount}
                    </div>
                    <div>
                      <strong>Pain Points:</strong> {selectedAnalysis.painPointsCount}
                    </div>
                  </div>
                </div>
                <div className="mt-6 space-y-4">
                  <div>
                    <strong>Status:</strong>{" "}
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                        selectedAnalysis.status
                      )}`}
                    >
                      {selectedAnalysis.status}
                    </span>
                  </div>
                  <div>
                    <strong>Processing Time:</strong>{" "}
                    {formatProcessingTime(selectedAnalysis.processingTimeSeconds)}
                  </div>
                  <div>
                    <strong>Created:</strong>{" "}
                    {new Date(selectedAnalysis.createdAt).toLocaleString()}
                  </div>
                  {selectedAnalysis.processingCompletedAt && (
                    <div>
                      <strong>Completed:</strong>{" "}
                      {new Date(selectedAnalysis.processingCompletedAt).toLocaleString()}
                    </div>
                  )}
                </div>
                <div className="mt-6 flex gap-2">
                  {selectedAnalysis.status === "completed" && (
                    <Button
                      onClick={() =>
                        window.open(`/ai-automation-opportunity-finder/results?id=${selectedAnalysis.id}`, "_blank")
                      }
                    >
                      View Results
                    </Button>
                  )}
                  <Button
                    onClick={() =>
                      window.open(`mailto:${selectedAnalysis.email}`, "_blank")
                    }
                    variant="outline"
                  >
                    Contact User
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}