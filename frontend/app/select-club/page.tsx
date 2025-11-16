"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import api from "@/lib/api";

interface Club {
  id: number;
  name: string;
  description: string;
  category: string;
  logo?: string;
  contact_email?: string;
}

export default function SelectClubPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedClubId, setSelectedClubId] = useState<number | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("coordinator");
  const [error, setError] = useState("");

  useEffect(() => {
    // Allow any authenticated user to request club admin access
    // No longer restricted to only new signups
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    try {
      const response = await api.get("/clubs/clubs/");
      const clubsList = response.data.results || response.data;
      setClubs(Array.isArray(clubsList) ? clubsList : []);
    } catch (error) {
      console.error("Failed to fetch clubs:", error);
      setError("Failed to load clubs. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedClubId) {
      setError("Please select a club");
      return;
    }

    if (!selectedRole) {
      setError("Please select a role");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");
      const response = await fetch(
        "http://localhost:8000/api/users/club-admin-requests/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            club: selectedClubId,
            requested_role: selectedRole,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to submit request");
      }

      const data = await response.json();

      // Show success and redirect
      router.push(`/club-admin-request-sent?club=${selectedClubId}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-gray-600">Loading clubs...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Request Club Admin Access
          </h1>
          <p className="text-gray-600">
            Choose the club you want to become an administrator for. You can
            continue using the portal as a student while your request is being
            processed.
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <div className="flex">
            <svg
              className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                How it works
              </h3>
              <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                <li>Select the club you want to manage</li>
                <li>
                  A verification email will be sent to the club's official email
                  address
                </li>
                <li>
                  The club must verify your request by clicking the link in the
                  email
                </li>
                <li>
                  After email verification, a super admin will review and
                  approve your request
                </li>
                <li>
                  Once approved, you'll be able to access the admin portal for
                  that club
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Clubs List */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Available Clubs
          </h2>

          {clubs.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No clubs available at this time.
            </p>
          ) : (
            <div className="space-y-3 mb-6">
              {clubs.map((club) => (
                <label
                  key={club.id}
                  className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition ${
                    selectedClubId === club.id
                      ? "border-blue-600 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="club"
                    value={club.id}
                    checked={selectedClubId === club.id}
                    onChange={() => setSelectedClubId(club.id)}
                    className="mt-1 h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <div className="ml-4 flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">
                          {club.name}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {club.description}
                        </p>
                        <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
                          <span className="inline-flex items-center px-2 py-1 bg-gray-100 rounded">
                            {club.category}
                          </span>
                          {club.contact_email && (
                            <span className="flex items-center">
                              <svg
                                className="w-3 h-3 mr-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                                />
                              </svg>
                              {club.contact_email}
                            </span>
                          )}
                        </div>
                      </div>
                      {club.logo && (
                        <img
                          src={club.logo}
                          alt={club.name}
                          className="w-12 h-12 rounded-lg object-cover ml-4"
                        />
                      )}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}

          {/* Role Selection */}
          {selectedClubId && (
            <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Select Your Role in the Club
              </label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="coordinator">Coordinator</option>
                <option value="vice_president">Vice President</option>
                <option value="president">President</option>
              </select>
              <p className="mt-2 text-xs text-gray-500">
                Choose the role that best describes your position in the club.
                This will determine your responsibilities and permissions once
                approved.
              </p>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-between items-center pt-4 border-t">
            <button
              onClick={() => router.push("/login")}
              className="px-6 py-2 text-gray-700 hover:text-gray-900"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!selectedClubId || submitting}
              className="px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
