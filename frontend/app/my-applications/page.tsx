"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { auth } from "@/lib/auth";
import { MembershipApplication } from "@/lib/types";

export default function MyApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = auth.getCurrentUser();

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }

    fetchApplications();
  }, [user, router]);

  const fetchApplications = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/clubs/my-applications/");
      // Handle both array and paginated response formats
      const apps = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];
      setApplications(apps);
    } catch (err: any) {
      console.error("Error fetching applications:", err);
      setError(err.response?.data?.message || "Failed to fetch applications");
      setApplications([]);
    } finally {
      setLoading(false);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "approved":
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/dashboard"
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
            Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold text-gray-900">
            My Club Applications
          </h1>
          <p className="mt-2 text-gray-600">
            Track the status of your club membership applications
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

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
              No applications yet
            </h3>
            <p className="mt-1 text-gray-500">
              You haven't applied to any clubs. Browse clubs to get started!
            </p>
            <Link
              href="/clubs"
              className="mt-4 inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Browse Clubs
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <div
                key={application.id}
                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <Link
                        href={`/clubs/${application.club.id}`}
                        className="text-xl font-bold text-gray-900 hover:text-blue-600"
                      >
                        {application.club_name}
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        Applied on {formatDate(application.created_at)}
                      </p>
                    </div>

                    <span
                      className={`px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(
                        application.status
                      )}`}
                    >
                      {application.status.charAt(0).toUpperCase() +
                        application.status.slice(1)}
                    </span>
                  </div>

                  {/* Application Message */}
                  {application.message && (
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        Your Application Message:
                      </p>
                      <p className="text-sm text-gray-600">
                        {application.message}
                      </p>
                    </div>
                  )}

                  {/* Status-specific information */}
                  {application.status === "pending" && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                      <div className="flex">
                        <svg
                          className="w-5 h-5 text-yellow-400 mr-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-yellow-800">
                            Awaiting Review
                          </p>
                          <p className="text-sm text-yellow-700">
                            The club admin will review your application soon.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {application.status === "approved" && (
                    <div className="bg-green-50 border-l-4 border-green-400 p-4">
                      <div className="flex">
                        <svg
                          className="w-5 h-5 text-green-400 mr-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-green-800">
                            Application Approved!
                          </p>
                          <p className="text-sm text-green-700">
                            You are now a member of {application.club_name}.
                          </p>
                          {application.reviewed_at && (
                            <p className="text-xs text-green-600 mt-1">
                              Approved on {formatDate(application.reviewed_at)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {application.status === "rejected" && (
                    <div className="bg-red-50 border-l-4 border-red-400 p-4">
                      <div className="flex">
                        <svg
                          className="w-5 h-5 text-red-400 mr-3"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <div>
                          <p className="text-sm font-medium text-red-800">
                            Application Not Approved
                          </p>
                          <p className="text-sm text-red-700">
                            Your application was rejected. Try again next year.
                          </p>
                          {application.rejection_reason && (
                            <div className="mt-2">
                              <p className="text-xs font-semibold text-red-700">
                                Reason:
                              </p>
                              <p className="text-xs text-red-600">
                                {application.rejection_reason}
                              </p>
                            </div>
                          )}
                          {application.reviewed_at && (
                            <p className="text-xs text-red-600 mt-1">
                              Reviewed on {formatDate(application.reviewed_at)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* View Club Button */}
                  <div className="mt-4">
                    <Link
                      href={`/clubs/${application.club.id}`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Club Details →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
