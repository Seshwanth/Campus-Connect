"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { auth } from "@/lib/auth";

interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
}

interface Club {
  id: number;
  name: string;
  slug: string;
}

interface MembershipApplication {
  id: number;
  user: User;
  user_name: string;
  club: Club;
  club_name: string;
  status: "pending" | "approved" | "rejected";
  message: string;
  reviewed_by: User | null;
  reviewed_by_name: string | null;
  reviewed_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export default function MembershipApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [clubId, setClubId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("pending");
  const [reviewingAppId, setReviewingAppId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const user = auth.getCurrentUser();
    if (!user || (user.role !== "club_admin" && user.role !== "super_admin")) {
      router.push("/dashboard");
      return;
    }

    // Fetch club admin's club
    fetchClub();
  }, [router]);

  const fetchClub = async () => {
    try {
      const response = await api.get("/clubs/clubs/?admin_view=true");
      const clubs = response.data.results || response.data;

      if (clubs.length > 0) {
        const club = clubs[0];
        setClubId(club.id);
        fetchApplications(club.id, statusFilter);
      } else {
        setError("No club found for your account");
        setLoading(false);
      }
    } catch (err: any) {
      console.error("Error fetching club:", err);
      setError(err.response?.data?.message || "Failed to fetch club");
      setLoading(false);
    }
  };

  const fetchApplications = async (id: number, status: string = "pending") => {
    setLoading(true);
    setError("");

    try {
      const params = status !== "all" ? `?status=${status}` : "";
      const response = await api.get(
        `/clubs/clubs/${id}/applications/${params}`
      );
      setApplications(response.data);
    } catch (err: any) {
      console.error("Error fetching applications:", err);
      setError(err.response?.data?.message || "Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (applicationId: number) => {
    setError("");
    setSuccess("");

    try {
      await api.post(
        `/clubs/clubs/${clubId}/applications/${applicationId}/review/`,
        {
          action: "approve",
        }
      );

      setSuccess("Application approved successfully!");
      setTimeout(() => setSuccess(""), 3000);

      // Refresh applications
      if (clubId) {
        fetchApplications(clubId, statusFilter);
      }
    } catch (err: any) {
      console.error("Error approving application:", err);
      setError(err.response?.data?.message || "Failed to approve application");
    }
  };

  const handleReject = async (applicationId: number) => {
    if (!rejectionReason.trim()) {
      setError("Please provide a rejection reason");
      return;
    }

    setError("");
    setSuccess("");

    try {
      await api.post(
        `/clubs/clubs/${clubId}/applications/${applicationId}/review/`,
        {
          action: "reject",
          rejection_reason: rejectionReason,
        }
      );

      setSuccess("Application rejected");
      setReviewingAppId(null);
      setRejectionReason("");
      setTimeout(() => setSuccess(""), 3000);

      // Refresh applications
      if (clubId) {
        fetchApplications(clubId, statusFilter);
      }
    } catch (err: any) {
      console.error("Error rejecting application:", err);
      setError(err.response?.data?.message || "Failed to reject application");
    }
  };

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
    if (clubId) {
      fetchApplications(clubId, status);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/admin")}
            className="mb-4 text-blue-600 hover:text-blue-800 flex items-center"
          >
            <svg
              className="w-5 h-5 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Admin Dashboard
          </button>

          <h1 className="text-3xl font-bold text-gray-900">
            Membership Applications
          </h1>
          <p className="mt-2 text-gray-600">
            Review and manage applications to join your club
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
            {success}
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => handleStatusFilterChange(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Applications</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div className="ml-auto">
              <p className="text-sm text-gray-600">
                Total:{" "}
                <span className="font-semibold">{applications.length}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600">Loading applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">
              No applications found
            </h3>
            <p className="mt-1 text-gray-500">
              {statusFilter === "pending"
                ? "There are no pending applications at this time."
                : `No ${statusFilter} applications found.`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <div
                key={application.id}
                className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {application.user_name}
                      </h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          application.status === "pending"
                            ? "bg-yellow-100 text-yellow-800"
                            : application.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {application.status.charAt(0).toUpperCase() +
                          application.status.slice(1)}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 mb-3">
                      {application.user.email}
                    </p>

                    {application.message && (
                      <div className="bg-gray-50 rounded p-3 mb-3">
                        <p className="text-sm font-medium text-gray-700 mb-1">
                          Application Message:
                        </p>
                        <p className="text-sm text-gray-600">
                          {application.message}
                        </p>
                      </div>
                    )}

                    <div className="text-xs text-gray-500">
                      Applied: {formatDate(application.created_at)}
                    </div>

                    {application.reviewed_at && (
                      <div className="mt-2 text-xs text-gray-500">
                        Reviewed by {application.reviewed_by_name} on{" "}
                        {formatDate(application.reviewed_at)}
                      </div>
                    )}

                    {application.rejection_reason && (
                      <div className="mt-3 bg-red-50 rounded p-3">
                        <p className="text-sm font-medium text-red-700 mb-1">
                          Rejection Reason:
                        </p>
                        <p className="text-sm text-red-600">
                          {application.rejection_reason}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  {application.status === "pending" && (
                    <div className="ml-4 flex flex-col gap-2">
                      <button
                        onClick={() => handleApprove(application.id)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        Approve
                      </button>

                      <button
                        onClick={() => setReviewingAppId(application.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {/* Rejection Form */}
                {reviewingAppId === application.id && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rejection Reason *
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Please provide a reason for rejection..."
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-3 focus:ring-2 focus:ring-blue-500"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleReject(application.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        Confirm Rejection
                      </button>
                      <button
                        onClick={() => {
                          setReviewingAppId(null);
                          setRejectionReason("");
                          setError("");
                        }}
                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
