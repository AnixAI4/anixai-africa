"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import axios from "axios";
import { Search, Download, Filter, Eye, X, LogOut } from "lucide-react";
import Link from "next/link";

interface Assessment {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  industry: string;
  totalScore: number;
  scorePercentage: number;
  segment: "RED" | "AMBER" | "GREEN";
  preferredSolution: string;
  createdAt: string;
  callBooked: boolean;
}

interface CyberAssessment {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  role: string;
  industry: string;
  totalScore: number;
  scorePercentage: number;
  segment: "RED" | "AMBER" | "GREEN";
  createdAt: string;
  callBooked: boolean;
  emailSequenceStep: number;
  nextEmailDate: string | null;
  lastEmailSentAt: string | null;
  q1Score?: number;
  q2Score?: number;
  q3Score?: number;
  q4Score?: number;
  q5Score?: number;
  q6Score?: number;
  q7Score?: number;
  q8Score?: number;
  q9Score?: number;
  q10Score?: number;
  q11Score?: number;
  q12Score?: number;
  q13Score?: number;
  q14Score?: number;
  q15Score?: number;
}

export default function AdminAssessmentsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"ai-readiness" | "cybersecurity">("ai-readiness");
  const [submissions, setSubmissions] = useState<Assessment[]>([]);
  const [cyberSubmissions, setCyberSubmissions] = useState<CyberAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] =
    useState<Assessment | null>(null);
  const [selectedCyberSubmission, setSelectedCyberSubmission] =
    useState<CyberAssessment | null>(null);
  const [filters, setFilters] = useState({
    segment: "",
    industry: "",
    role: "",
    search: "",
    emailSequenceStatus: "",
  });
  const [sortBy, setSortBy] = useState<"date" | "score" | "segment">("date");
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

  const fetchSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sortBy: sortBy,
        sortOrder: sortOrder,
        ...Object.fromEntries(
          Object.entries(filters).filter(([key, v]) => v !== "" && key !== "emailSequenceStatus")
        ),
      });

      const response = await axios.get(`/api/admin/assessments?${params}`, {
        headers: getAuthHeaders(),
      });
      setSubmissions(response.data.submissions);
      setPagination(response.data.pagination);
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
        console.error("Error fetching submissions:", error);
      } else {
        console.error("Error fetching submissions:", error);
      }
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit, sortBy, sortOrder, router]);

  const fetchCyberSubmissions = useCallback(async () => {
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

      const response = await axios.get(`/api/admin/cybersecurity-assessments?${params}`, {
        headers: getAuthHeaders(),
      });
      setCyberSubmissions(response.data.submissions);
      setPagination(response.data.pagination);
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
        console.error("Error fetching cybersecurity submissions:", error);
      } else {
        console.error("Error fetching cybersecurity submissions:", error);
      }
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit, sortBy, sortOrder, router]);

  useEffect(() => {
    if (activeTab === "ai-readiness") {
      fetchSubmissions();
    } else {
      fetchCyberSubmissions();
    }
  }, [activeTab, fetchSubmissions, fetchCyberSubmissions]);

  const handleExport = async () => {
    try {
      const params = new URLSearchParams(
        Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ""))
      );

      const endpoint = activeTab === "ai-readiness" 
        ? `/api/admin/assessments/export?${params}`
        : `/api/admin/cybersecurity-assessments/export?${params}`;

      const response = await axios.get(endpoint, {
        responseType: "blob",
        headers: getAuthHeaders(),
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      const filename = activeTab === "ai-readiness" 
        ? `ai-readiness-assessments-${new Date().toISOString().split("T")[0]}.csv`
        : `cybersecurity-assessments-${new Date().toISOString().split("T")[0]}.csv`;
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

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case "RED":
        return "bg-red-500/20 text-red-300 dark:text-red-400";
      case "AMBER":
        return "bg-amber-500/20 text-amber-300 dark:text-amber-400";
      case "GREEN":
        return "bg-green-500/20 text-green-300 dark:text-green-400";
      default:
        return "";
    }
  };

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-background min-h-screen">
      <div className="container px-4 md:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Assessment Submissions</h1>
          <div className="flex flex-wrap gap-2">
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
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button onClick={handleLogout} variant="destructive" size="sm">
              <LogOut className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => {
          setActiveTab(v as "ai-readiness" | "cybersecurity");
          setPagination({ page: 1, limit: 50, total: 0, totalPages: 0 });
          setFilters({ segment: "", industry: "", role: "", search: "", emailSequenceStatus: "" });
        }} className="mb-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="ai-readiness">AI Readiness</TabsTrigger>
            <TabsTrigger value="cybersecurity">Cybersecurity</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Filters */}
        <Card className="border-border/40 bg-card/60 mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Search</label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Name, email, company..."
                    value={filters.search}
                    onChange={(e) =>
                      setFilters({ ...filters, search: e.target.value })
                    }
                    className="pl-8"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Segment
                </label>
                <select
                  value={filters.segment}
                  onChange={(e) =>
                    setFilters({ ...filters, segment: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                >
                  <option value="" className="bg-black text-white">All</option>
                  <option value="RED" className="bg-black text-white">RED</option>
                  <option value="AMBER" className="bg-black text-white">AMBER</option>
                  <option value="GREEN" className="bg-black text-white">GREEN</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">
                  Industry
                </label>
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
                  {activeTab === "ai-readiness" && (
                    <option value="LOGISTICS" className="bg-black text-white">Logistics</option>
                  )}
                  {activeTab === "cybersecurity" && (
                    <>
                      <option value="HEALTHCARE" className="bg-black text-white">Healthcare</option>
                      <option value="TECHNOLOGY" className="bg-black text-white">Technology</option>
                    </>
                  )}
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
                  {activeTab === "cybersecurity" && (
                    <>
                      <option value="CISO" className="bg-black text-white">CISO</option>
                      <option value="SECURITY_DIRECTOR" className="bg-black text-white">Security Director</option>
                    </>
                  )}
                  <option value="DIRECTOR" className="bg-black text-white">Director</option>
                  <option value="HEAD_OF_AI_DIGITAL" className="bg-black text-white">Head of AI/Digital</option>
                  <option value="ENTERPRISE_ARCHITECT" className="bg-black text-white">
                    Enterprise Architect
                  </option>
                  <option value="OTHER" className="bg-black text-white">Other</option>
                </select>
              </div>
              {activeTab === "cybersecurity" && (
                <div>
                  <label className="text-sm font-medium mb-1 block">Email Sequence</label>
                  <select
                    value={filters.emailSequenceStatus}
                    onChange={(e) =>
                      setFilters({ ...filters, emailSequenceStatus: e.target.value })
                    }
                    className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                  >
                    <option value="" className="bg-black text-white">All</option>
                    <option value="not_started" className="bg-black text-white">Not Started</option>
                    <option value="in_progress" className="bg-black text-white">In Progress</option>
                    <option value="completed" className="bg-black text-white">Completed</option>
                    <option value="stopped" className="bg-black text-white">Stopped (Call Booked)</option>
                  </select>
                </div>
              )}
              <div>
                <label className="text-sm font-medium mb-1 block">Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "date" | "score" | "segment")}
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm"
                >
                  <option value="date" className="bg-black text-white">Date</option>
                  <option value="score" className="bg-black text-white">Score</option>
                  <option value="segment" className="bg-black text-white">Segment</option>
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
              <Button onClick={activeTab === "ai-readiness" ? fetchSubmissions : fetchCyberSubmissions} className="bg-gradient">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              <Button
                onClick={() => {
                  setFilters({
                    segment: "",
                    industry: "",
                    role: "",
                    search: "",
                    emailSequenceStatus: "",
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

        {/* Results Count */}
        <div className="mb-4 text-sm text-muted-foreground">
          Showing {activeTab === "ai-readiness" ? submissions.length : cyberSubmissions.length} of {pagination.total} submissions
        </div>

        {/* AI Readiness Table */}
        {activeTab === "ai-readiness" && (
          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-0">
              {loading ? (
                <div className="p-8 text-center">Loading...</div>
              ) : submissions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No submissions found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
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
                          Score
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium">
                          Segment
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium">
                          Solution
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
                      {submissions.map((submission) => (
                        <tr
                          key={submission.id}
                          className="border-t border-border/40 hover:bg-muted/30"
                        >
                          <td className="px-4 py-3 text-sm">
                            {submission.firstName} {submission.lastName}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.email}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.company}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.totalScore}/50 (
                            {submission.scorePercentage}%)
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${getSegmentColor(
                                submission.segment
                              )}`}
                            >
                              {submission.segment}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.preferredSolution.replace(/_/g, " ")}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {new Date(submission.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedSubmission(submission)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Cybersecurity Table */}
        {activeTab === "cybersecurity" && (
          <Card className="border-border/40 bg-card/60">
            <CardContent className="p-0">
              {loading ? (
                <div className="p-8 text-center">Loading...</div>
              ) : cyberSubmissions.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  No submissions found
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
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
                          Score
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium">
                          Segment
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium">
                          Email Seq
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
                      {cyberSubmissions.map((submission) => (
                        <tr
                          key={submission.id}
                          className="border-t border-border/40 hover:bg-muted/30"
                        >
                          <td className="px-4 py-3 text-sm">
                            {submission.firstName} {submission.lastName}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.email}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.company}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.totalScore}/60 (
                            {submission.scorePercentage.toFixed(1)}%)
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${getSegmentColor(
                                submission.segment
                              )}`}
                            >
                              {submission.segment}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {submission.callBooked ? (
                              <span className="text-green-400">Stopped</span>
                            ) : submission.emailSequenceStep === 5 ? (
                              <span className="text-blue-400">Completed</span>
                            ) : submission.emailSequenceStep === 0 ? (
                              <span className="text-gray-400">Not Started</span>
                            ) : (
                              <span className="text-yellow-400">Step {submission.emailSequenceStep}/5</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {new Date(submission.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-3">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedCyberSubmission(submission)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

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

        {/* AI Readiness Detail Modal */}
        {selectedSubmission && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Submission Details</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedSubmission(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-4">
                  <div>
                    <strong>Name:</strong> {selectedSubmission.firstName}{" "}
                    {selectedSubmission.lastName}
                  </div>
                  <div>
                    <strong>Email:</strong> {selectedSubmission.email}
                  </div>
                  <div>
                    <strong>Company:</strong> {selectedSubmission.company}
                  </div>
                  <div>
                    <strong>Role:</strong>{" "}
                    {selectedSubmission.role.replace(/_/g, " ")}
                  </div>
                  <div>
                    <strong>Industry:</strong>{" "}
                    {selectedSubmission.industry.replace(/_/g, " ")}
                  </div>
                  <div>
                    <strong>Score:</strong> {selectedSubmission.totalScore}/50 (
                    {selectedSubmission.scorePercentage}%)
                  </div>
                  <div>
                    <strong>Segment:</strong>{" "}
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${getSegmentColor(
                        selectedSubmission.segment
                      )}`}
                    >
                      {selectedSubmission.segment}
                    </span>
                  </div>
                  <div>
                    <strong>Preferred Solution:</strong>{" "}
                    {selectedSubmission.preferredSolution.replace(/_/g, " ")}
                  </div>
                  <div>
                    <strong>Call Booked:</strong>{" "}
                    {selectedSubmission.callBooked ? "Yes" : "No"}
                  </div>
                  <div>
                    <strong>Date:</strong>{" "}
                    {new Date(selectedSubmission.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="mt-6">
                  <Link
                    href={`/ai-readiness-assessment/results?id=${selectedSubmission.id}`}
                    target="_blank"
                  >
                    <Button variant="destructive">View Results Page</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Cybersecurity Detail Modal */}
        {selectedCyberSubmission && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Cybersecurity Assessment Details</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedCyberSubmission(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <strong>Name:</strong> {selectedCyberSubmission.firstName}{" "}
                      {selectedCyberSubmission.lastName}
                    </div>
                    <div>
                      <strong>Email:</strong> {selectedCyberSubmission.email}
                    </div>
                    <div>
                      <strong>Company:</strong> {selectedCyberSubmission.company}
                    </div>
                    <div>
                      <strong>Role:</strong>{" "}
                      {selectedCyberSubmission.role.replace(/_/g, " ")}
                    </div>
                    <div>
                      <strong>Industry:</strong>{" "}
                      {selectedCyberSubmission.industry.replace(/_/g, " ")}
                    </div>
                    <div>
                      <strong>Score:</strong> {selectedCyberSubmission.totalScore}/60 (
                      {selectedCyberSubmission.scorePercentage.toFixed(1)}%)
                    </div>
                    <div>
                      <strong>Segment:</strong>{" "}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getSegmentColor(
                          selectedCyberSubmission.segment
                        )}`}
                      >
                        {selectedCyberSubmission.segment}
                      </span>
                    </div>
                    <div>
                      <strong>Call Booked:</strong>{" "}
                      {selectedCyberSubmission.callBooked ? "Yes" : "No"}
                    </div>
                    <div>
                      <strong>Date:</strong>{" "}
                      {new Date(selectedCyberSubmission.createdAt).toLocaleString()}
                    </div>
                  </div>

                  <div className="border-t border-border/40 pt-4 mt-4">
                    <h3 className="text-lg font-semibold mb-3">Email Sequence Status</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <strong>Current Step:</strong> {selectedCyberSubmission.emailSequenceStep}/5
                      </div>
                      <div>
                        <strong>Next Email:</strong>{" "}
                        {selectedCyberSubmission.nextEmailDate
                          ? new Date(selectedCyberSubmission.nextEmailDate).toLocaleString()
                          : "N/A"}
                      </div>
                      <div>
                        <strong>Last Sent:</strong>{" "}
                        {selectedCyberSubmission.lastEmailSentAt
                          ? new Date(selectedCyberSubmission.lastEmailSentAt).toLocaleString()
                          : "N/A"}
                      </div>
                    </div>
                  </div>

                  {/* <div className="border-t border-border/40 pt-4 mt-4">
                    <h3 className="text-lg font-semibold mb-3">Question Scores (1-4 scale)</h3>
                    <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((num) => (
                        <div key={num} className="text-center p-2 bg-muted/30 rounded">
                          <div className="text-xs text-muted-foreground">Q{num}</div>
                          <div className="text-lg font-semibold">
                            {selectedCyberSubmission[`q${num}Score` as keyof CyberAssessment] || "N/A"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div> */}
                </div>
                <div className="mt-6">
                  <Link
                    href={`/ai-cybersecurity-assessment/results?id=${selectedCyberSubmission.id}`}
                    target="_blank"
                  >
                    <Button variant="destructive">View Results Page</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
