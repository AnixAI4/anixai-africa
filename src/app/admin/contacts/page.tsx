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
  LogOut,
  CheckCircle,
} from "lucide-react";

interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  interest: string;
  aiJourneyStage: string;
  message: string;
  replied: boolean;
  repliedAt: string | null;
  createdAt: string;
}

export default function AdminContactsPage() {
  const router = useRouter();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [filters, setFilters] = useState({
    search: "",
    replied: "",
  });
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

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== "")
        ),
      });

      const response = await axios.get(`/api/admin/contacts?${params}`, {
        headers: getAuthHeaders(),
      });
      setContacts(response.data.contacts);
      setPagination(response.data.pagination);
    } catch (error: any) {
      if (error.response?.status === 401) {
        localStorage.removeItem("admin_token");
        router.push("/admin/login");
      } else {
        console.error("Error fetching contacts:", error);
      }
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.page, pagination.limit, router]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleExport = async () => {
    try {
      const params = new URLSearchParams(
        Object.fromEntries(Object.entries(filters).filter(([_, v]) => v !== ""))
      );

      const response = await axios.get(`/api/admin/contacts/export?${params}`, {
        responseType: "blob",
        headers: getAuthHeaders(),
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `contacts-${new Date().toISOString().split("T")[0]}.csv`
      );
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

  const handleMarkAsReplied = async (contactId: string, replied: boolean) => {
    try {
      await axios.patch(
        `/api/admin/contacts/${contactId}`,
        { replied },
        { headers: getAuthHeaders() }
      );

      // Refresh the contacts list
      fetchContacts();

      // Close modal if open
      if (selectedContact?.id === contactId) {
        setSelectedContact(null);
      }
    } catch (error) {
      console.error("Error updating contact:", error);
      alert("Failed to update contact status");
    }
  };

  return (
    <section className="pt-10 sm:pt-20 pb-16 bg-black text-white min-h-screen">
      <div className="container px-4 md:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">
            Contact Submissions
          </h1>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => router.push("/admin/assessments")}
              variant="outline"
              size="sm"
            >
              Assessments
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

        {/* Filters */}
        <Card className="border-border/40 bg-card/60 mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  value={filters.replied}
                  onChange={(e) =>
                    setFilters({ ...filters, replied: e.target.value })
                  }
                  className="flex h-9 w-full rounded-md border border-white/30 bg-black text-white px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="" className="bg-black text-white">All</option>
                  <option value="false" className="bg-black text-white">Not Replied</option>
                  <option value="true" className="bg-black text-white">Replied</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button onClick={fetchContacts} className="bg-gradient">
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              <Button
                onClick={() => {
                  setFilters({
                    search: "",
                    replied: "",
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
          Showing {contacts.length} of {pagination.total} contacts
        </div>

        {/* Table */}
        <Card className="border-border/40 bg-card/60">
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center">Loading...</div>
            ) : contacts.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No contacts found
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
                        Interest
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium">
                        Status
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
                    {contacts.map((contact) => (
                      <tr
                        key={contact.id}
                        className="border-t border-border/40 hover:bg-muted/30"
                      >
                        <td className="px-4 py-3 text-sm">
                          {contact.firstName} {contact.lastName}
                        </td>
                        <td className="px-4 py-3 text-sm">{contact.email}</td>
                        <td className="px-4 py-3 text-sm">{contact.company}</td>
                        <td className="px-4 py-3 text-sm">
                          {contact.interest}
                        </td>
                        <td className="px-4 py-3">
                          {contact.replied ? (
                            <span className="flex items-center text-green-600">
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Replied
                            </span>
                          ) : (
                            <span className="text-amber-600">Pending</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-sm">
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setSelectedContact(contact)}
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {!contact.replied && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  handleMarkAsReplied(contact.id, true)
                                }
                                title="Mark as Replied"
                                className="text-green-600 hover:text-green-700"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                            )}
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
        {selectedContact && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold">Contact Details</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedContact(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="space-y-4">
                  <div>
                    <strong>Name:</strong> {selectedContact.firstName}{" "}
                    {selectedContact.lastName}
                  </div>
                  <div>
                    <strong>Email:</strong>{" "}
                    <a
                      href={`mailto:${selectedContact.email}`}
                      className="text-blue-600 hover:underline"
                    >
                      {selectedContact.email}
                    </a>
                  </div>
                  <div>
                    <strong>Phone:</strong> {selectedContact.phone}
                  </div>
                  <div>
                    <strong>Company:</strong> {selectedContact.company}
                  </div>
                  <div>
                    <strong>Interest:</strong> {selectedContact.interest}
                  </div>
                  <div>
                    <strong>AI Journey Stage:</strong>{" "}
                    {selectedContact.aiJourneyStage}
                  </div>
                  <div>
                    <strong>Message:</strong>
                    <p className="mt-2 p-4 bg-muted/50 rounded-md">
                      {selectedContact.message}
                    </p>
                  </div>
                  <div>
                    <strong>Status:</strong>{" "}
                    {selectedContact.replied ? (
                      <span className="text-green-600">Replied</span>
                    ) : (
                      <span className="text-amber-600">Pending</span>
                    )}
                  </div>
                  <div>
                    <strong>Submitted:</strong>{" "}
                    {new Date(selectedContact.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="mt-6 flex gap-2">
                  <Button
                    onClick={() =>
                      window.open(`mailto:${selectedContact.email}`, "_blank")
                    }
                  >
                    Reply via Email
                  </Button>
                  {!selectedContact.replied ? (
                    <Button
                      onClick={() =>
                        handleMarkAsReplied(selectedContact.id, true)
                      }
                      variant="outline"
                      className="text-green-600 hover:text-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Mark as Replied
                    </Button>
                  ) : (
                    <Button
                      onClick={() =>
                        handleMarkAsReplied(selectedContact.id, false)
                      }
                      variant="outline"
                    >
                      Mark as Pending
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
