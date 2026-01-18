"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import axios from "axios";
import {
  Search,
  Download,
  Filter,
  Eye,
  X,
  Edit,
  Trash2,
  Plus,
  Phone,
  Mail,
  Calendar,
} from "lucide-react";
import { toast, Toaster } from "sonner";
import { validateLeadForm } from "@/lib/validation/lead-validation";

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  company: string;
  jobTitle: string | null;
  industry: string | null;
  leadSource: string;
  leadStatus: string;
  priority: string;
  estimatedValue: number | null;
  notes: string | null;
  assignedTo: string | null;
  lastContactedAt: string | null;
  nextFollowUpAt: string | null;
  convertedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

const LEAD_SOURCES = [
  "WEBSITE",
  "REFERRAL",
  "SOCIAL_MEDIA",
  "EMAIL_CAMPAIGN",
  "COLD_OUTREACH",
  "EVENT",
  "PARTNER",
  "OTHER",
];

const LEAD_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL_SENT",
  "NEGOTIATION",
  "WON",
  "LOST",
  "NURTURING",
];

const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function AdminLeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<Lead>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    source: "",
    priority: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 0,
  });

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

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== "")
        ),
      });

      const response = await axios.get(`/api/admin/leads?${params}`, {
        headers: getAuthHeaders(),
      });
      setLeads(response.data.leads);
      setPagination(response.data.pagination);
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
      } else {
        console.error("Error fetching leads:", error);
      }
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit, router]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleExport = async () => {
    try {
      toast.loading("Exporting leads...");
      const params = new URLSearchParams(
        Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ""))
      );

      const response = await axios.get(`/api/admin/leads/export?${params}`, {
        responseType: "blob",
        headers: getAuthHeaders(),
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `leads-${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.dismiss();
      toast.success("Leads exported successfully!");
    } catch (error) {
      console.error("Error exporting:", error);
      toast.dismiss();
      toast.error("Failed to export leads");
    }
  };

  const handleCreate = () => {
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
      jobTitle: "",
      industry: "",
      leadSource: "WEBSITE",
      leadStatus: "NEW",
      priority: "MEDIUM",
      estimatedValue: null,
      notes: "",
      assignedTo: "",
      nextFollowUpAt: null,
    });
    setFormErrors({});
    setIsCreating(true);
  };

  const handleEdit = (lead: Lead) => {
    setFormData(lead);
    setFormErrors({});
    setIsEditing(true);
  };

  const validateForm = (): boolean => {
    const validation = validateLeadForm({
      firstName: formData.firstName || "",
      lastName: formData.lastName || "",
      email: formData.email || "",
      phone: formData.phone || "",
      company: formData.company || "",
      jobTitle: formData.jobTitle || "",
      industry: formData.industry || "",
      leadSource: formData.leadSource || "WEBSITE",
      leadStatus: formData.leadStatus || "NEW",
      priority: formData.priority || "MEDIUM",
      estimatedValue: formData.estimatedValue,
      notes: formData.notes || "",
      assignedTo: formData.assignedTo || "",
      nextFollowUpAt: formData.nextFollowUpAt || null,
    });

    if (!validation.success) {
      setFormErrors(validation.errors || {});
      const firstError = Object.values(validation.errors || {})[0];
      toast.error(firstError || "Please fix the form errors");
      return false;
    }

    setFormErrors({});
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const loadingToast = toast.loading(
        isCreating ? "Creating lead..." : "Updating lead..."
      );

      if (isCreating) {
        await axios.post("/api/admin/leads", formData, {
          headers: getAuthHeaders(),
        });
        toast.dismiss(loadingToast);
        toast.success("Lead created successfully!");
      } else if (isEditing && formData.id) {
        await axios.patch(`/api/admin/leads/${formData.id}`, formData, {
          headers: getAuthHeaders(),
        });
        toast.dismiss(loadingToast);
        toast.success("Lead updated successfully!");
      }
      
      fetchLeads();
      setIsCreating(false);
      setIsEditing(false);
      setFormData({});
      setFormErrors({});
    } catch (error: any) {
      console.error("Error saving lead:", error);
      toast.error(
        error.response?.data?.error || "Failed to save lead. Please try again."
      );
    }
  };

  const handleDelete = async (leadId: string) => {
    if (!confirm("Are you sure you want to delete this lead?")) return;

    try {
      const loadingToast = toast.loading("Deleting lead...");
      await axios.delete(`/api/admin/leads/${leadId}`, {
        headers: getAuthHeaders(),
      });
      toast.dismiss(loadingToast);
      toast.success("Lead deleted successfully!");
      fetchLeads();
      if (selectedLead?.id === leadId) {
        setSelectedLead(null);
      }
    } catch (error) {
      console.error("Error deleting lead:", error);
      toast.error("Failed to delete lead. Please try again.");
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "text-red-600";
      case "HIGH":
        return "text-orange-600";
      case "MEDIUM":
        return "text-yellow-600";
      case "LOW":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "NEW":
        return "text-blue-600";
      case "CONTACTED":
        return "text-purple-600";
      case "QUALIFIED":
        return "text-indigo-600";
      case "PROPOSAL_SENT":
        return "text-cyan-600";
      case "NEGOTIATION":
        return "text-amber-600";
      case "WON":
        return "text-green-600";
      case "LOST":
        return "text-red-600";
      case "NURTURING":
        return "text-yellow-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-black text-white min-h-screen">
      <Toaster position="top-right" richColors />
      <div className="container px-4 md:px-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Lead Management</h1>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleCreate} className="bg-gradient">
              <Plus className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Add Lead</span>
            </Button>
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </div>
        </div>

        <Card className="border-border/40 bg-card/60 mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                <label className="text-sm font-medium mb-1 block">Status</label>
                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  {LEAD_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium mb-1 block">Source</label>
                <select
                  value={filters.source}
                  onChange={(e) =>
                    setFilters({ ...filters, source: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  {LEAD_SOURCES.map((source) => (
                    <option key={source} value={source}>
                      {source.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Priority</label>
                <select
                  value={filters.priority}
                  onChange={(e) =>
                    setFilters({ ...filters, priority: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All</option>
                  {PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={fetchLeads} className="bg-gradient">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              <Button
                onClick={() => {
                  setFilters({
                    search: "",
                    status: "",
                    source: "",
                    priority: "",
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

        <div className="mb-4 text-sm text-muted-foreground">
          Showing {leads.length} of {pagination.total} leads
        </div>

        <Card className="border-border/40 bg-card/60">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center">Loading...</div>
            ) : leads.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No leads found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">Name</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Company</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Status</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Priority</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Source</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Value</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead) => (
                      <tr
                        key={lead.id}
                        className="border-t border-border/40 hover:bg-muted/30"
                      >
                        <td className="px-4 py-3 text-sm">
                          {lead.firstName} {lead.lastName}
                        </td>
                        <td className="px-4 py-3 text-sm">{lead.company}</td>
                        <td className="px-4 py-3 text-sm">{lead.email}</td>
                        <td className="px-4 py-3">
                          <span className={getStatusColor(lead.leadStatus)}>
                            {lead.leadStatus.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={getPriorityColor(lead.priority)}>
                            {lead.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {lead.leadSource.replace(/_/g, " ")}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {lead.estimatedValue
                            ? `$${lead.estimatedValue.toLocaleString()}`
                            : "-"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedLead(lead)}
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(lead)}
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(lead.id)}
                              title="Delete"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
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

        {/* View Modal */}
        {selectedLead && !isEditing && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-dark">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Lead Details</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedLead(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <strong>Name:</strong> {selectedLead.firstName}{" "}
                      {selectedLead.lastName}
                    </div>
                    <div>
                      <strong>Company:</strong> {selectedLead.company}
                    </div>
                    <div>
                      <strong>Email:</strong>{" "}
                      <a
                        href={`mailto:${selectedLead.email}`}
                        className="text-blue-600 hover:underline"
                      >
                        {selectedLead.email}
                      </a>
                    </div>
                    <div>
                      <strong>Phone:</strong> {selectedLead.phone || "N/A"}
                    </div>
                    <div>
                      <strong>Job Title:</strong> {selectedLead.jobTitle || "N/A"}
                    </div>
                    <div>
                      <strong>Industry:</strong> {selectedLead.industry || "N/A"}
                    </div>
                    <div>
                      <strong>Source:</strong>{" "}
                      {selectedLead.leadSource.replace(/_/g, " ")}
                    </div>
                    <div>
                      <strong>Status:</strong>{" "}
                      <span className={getStatusColor(selectedLead.leadStatus)}>
                        {selectedLead.leadStatus.replace(/_/g, " ")}
                      </span>
                    </div>
                    <div>
                      <strong>Priority:</strong>{" "}
                      <span className={getPriorityColor(selectedLead.priority)}>
                        {selectedLead.priority}
                      </span>
                    </div>
                    <div>
                      <strong>Estimated Value:</strong>{" "}
                      {selectedLead.estimatedValue
                        ? `$${selectedLead.estimatedValue.toLocaleString()}`
                        : "N/A"}
                    </div>
                    <div>
                      <strong>Assigned To:</strong>{" "}
                      {selectedLead.assignedTo || "Unassigned"}
                    </div>
                    <div>
                      <strong>Next Follow Up:</strong>{" "}
                      {selectedLead.nextFollowUpAt
                        ? new Date(selectedLead.nextFollowUpAt).toLocaleDateString()
                        : "N/A"}
                    </div>
                  </div>
                  {selectedLead.notes && (
                    <div>
                      <strong>Notes:</strong>
                      <p className="mt-2 p-4 bg-muted/50 rounded-md">
                        {selectedLead.notes}
                      </p>
                    </div>
                  )}
                  <div className="text-sm text-muted-foreground">
                    Created: {new Date(selectedLead.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="mt-6 flex gap-2">
                  <Button
                    onClick={() =>
                      window.open(`mailto:${selectedLead.email}`, "_blank")
                    }
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Email
                  </Button>
                  {selectedLead.phone && (
                    <Button
                      onClick={() =>
                        window.open(`tel:${selectedLead.phone}`, "_blank")
                      }
                      variant="outline"
                    >
                      <Phone className="w-4 h-4 mr-2" />
                      Call
                    </Button>
                  )}
                  <Button
                    onClick={() => handleEdit(selectedLead)}
                    variant="outline"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Create/Edit Modal */}
        {(isCreating || isEditing) && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto scrollbar-dark">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">
                    {isCreating ? "Create New Lead" : "Edit Lead"}
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      setFormData({});
                    }}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        First Name *
                      </label>
                      <Input
                        value={formData.firstName || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, firstName: e.target.value });
                          if (formErrors.firstName) {
                            setFormErrors({ ...formErrors, firstName: "" });
                          }
                        }}
                        className={formErrors.firstName ? "border-red-500" : ""}
                        required
                      />
                      {formErrors.firstName && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.firstName}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Last Name *
                      </label>
                      <Input
                        value={formData.lastName || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, lastName: e.target.value });
                          if (formErrors.lastName) {
                            setFormErrors({ ...formErrors, lastName: "" });
                          }
                        }}
                        className={formErrors.lastName ? "border-red-500" : ""}
                        required
                      />
                      {formErrors.lastName && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.lastName}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Email *
                      </label>
                      <Input
                        type="email"
                        value={formData.email || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, email: e.target.value });
                          if (formErrors.email) {
                            setFormErrors({ ...formErrors, email: "" });
                          }
                        }}
                        className={formErrors.email ? "border-red-500" : ""}
                        placeholder="example@company.com"
                        required
                      />
                      {formErrors.email && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">Phone</label>
                      <Input
                        value={formData.phone || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, phone: e.target.value });
                          if (formErrors.phone) {
                            setFormErrors({ ...formErrors, phone: "" });
                          }
                        }}
                        className={formErrors.phone ? "border-red-500" : ""}
                        placeholder="+1 (555) 123-4567"
                      />
                      {formErrors.phone && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Company *
                      </label>
                      <Input
                        value={formData.company || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, company: e.target.value });
                          if (formErrors.company) {
                            setFormErrors({ ...formErrors, company: "" });
                          }
                        }}
                        className={formErrors.company ? "border-red-500" : ""}
                        required
                      />
                      {formErrors.company && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.company}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Job Title
                      </label>
                      <Input
                        value={formData.jobTitle || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, jobTitle: e.target.value });
                          if (formErrors.jobTitle) {
                            setFormErrors({ ...formErrors, jobTitle: "" });
                          }
                        }}
                        className={formErrors.jobTitle ? "border-red-500" : ""}
                      />
                      {formErrors.jobTitle && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.jobTitle}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Industry
                      </label>
                      <Input
                        value={formData.industry || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, industry: e.target.value });
                          if (formErrors.industry) {
                            setFormErrors({ ...formErrors, industry: "" });
                          }
                        }}
                        className={formErrors.industry ? "border-red-500" : ""}
                      />
                      {formErrors.industry && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.industry}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Lead Source *
                      </label>
                      <select
                        value={formData.leadSource || "WEBSITE"}
                        onChange={(e) =>
                          setFormData({ ...formData, leadSource: e.target.value })
                        }
                        className={`flex h-9 w-full rounded-md border bg-black text-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          formErrors.leadSource ? "border-red-500" : "border-white/30"
                        }`}
                      >
                        {LEAD_SOURCES.map((source) => (
                          <option key={source} value={source}>
                            {source.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                      {formErrors.leadSource && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.leadSource}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Status *
                      </label>
                      <select
                        value={formData.leadStatus || "NEW"}
                        onChange={(e) =>
                          setFormData({ ...formData, leadStatus: e.target.value })
                        }
                        className={`flex h-9 w-full rounded-md border bg-black text-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          formErrors.leadStatus ? "border-red-500" : "border-white/30"
                        }`}
                      >
                        {LEAD_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                      {formErrors.leadStatus && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.leadStatus}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Priority *
                      </label>
                      <select
                        value={formData.priority || "MEDIUM"}
                        onChange={(e) =>
                          setFormData({ ...formData, priority: e.target.value })
                        }
                        className={`flex h-9 w-full rounded-md border bg-black text-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          formErrors.priority ? "border-red-500" : "border-white/30"
                        }`}
                      >
                        {PRIORITIES.map((priority) => (
                          <option key={priority} value={priority}>
                            {priority}
                          </option>
                        ))}
                      </select>
                      {formErrors.priority && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.priority}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Estimated Value ($)
                      </label>
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.estimatedValue || ""}
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            estimatedValue: e.target.value
                              ? parseFloat(e.target.value)
                              : null,
                          });
                          if (formErrors.estimatedValue) {
                            setFormErrors({ ...formErrors, estimatedValue: "" });
                          }
                        }}
                        className={formErrors.estimatedValue ? "border-red-500" : ""}
                        placeholder="50000"
                      />
                      {formErrors.estimatedValue && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.estimatedValue}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Assigned To
                      </label>
                      <Input
                        value={formData.assignedTo || ""}
                        onChange={(e) => {
                          setFormData({ ...formData, assignedTo: e.target.value });
                          if (formErrors.assignedTo) {
                            setFormErrors({ ...formErrors, assignedTo: "" });
                          }
                        }}
                        className={formErrors.assignedTo ? "border-red-500" : ""}
                        placeholder="John Doe"
                      />
                      {formErrors.assignedTo && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.assignedTo}</p>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-1 block">
                        Next Follow Up
                      </label>
                      <Input
                        type="datetime-local"
                        value={
                          formData.nextFollowUpAt
                            ? new Date(formData.nextFollowUpAt)
                                .toISOString()
                                .slice(0, 16)
                            : ""
                        }
                        onChange={(e) => {
                          setFormData({
                            ...formData,
                            nextFollowUpAt: e.target.value
                              ? new Date(e.target.value).toISOString()
                              : null,
                          });
                          if (formErrors.nextFollowUpAt) {
                            setFormErrors({ ...formErrors, nextFollowUpAt: "" });
                          }
                        }}
                        className={formErrors.nextFollowUpAt ? "border-red-500" : ""}
                      />
                      {formErrors.nextFollowUpAt && (
                        <p className="text-red-500 text-xs mt-1">{formErrors.nextFollowUpAt}</p>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Notes</label>
                    <textarea
                      value={formData.notes || ""}
                      onChange={(e) => {
                        setFormData({ ...formData, notes: e.target.value });
                        if (formErrors.notes) {
                          setFormErrors({ ...formErrors, notes: "" });
                        }
                      }}
                      className={`flex min-h-[100px] w-full rounded-md border bg-black text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        formErrors.notes ? "border-red-500" : "border-white/30"
                      }`}
                      rows={4}
                      placeholder="Additional notes about this lead..."
                      maxLength={2000}
                    />
                    {formErrors.notes && (
                      <p className="text-red-500 text-xs mt-1">{formErrors.notes}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {(formData.notes || "").length}/2000 characters
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex gap-2">
                  <Button onClick={handleSave} className="bg-gradient">
                    {isCreating ? "Create Lead" : "Save Changes"}
                  </Button>
                  <Button
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      setFormData({});
                    }}
                    variant="outline"
                  >
                    Cancel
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
