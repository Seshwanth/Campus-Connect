"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { auth } from "@/lib/auth";
import { Club } from "@/lib/types";

export default function AdminClubPage() {
  const router = useRouter();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.getCurrentUser();
    if (!user || (user.role !== "club_admin" && user.role !== "super_admin")) {
      router.push("/dashboard");
      return;
    }
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    try {
      setLoading(true);
      // Add admin_view=true parameter to filter clubs for club admins
      const response = await api.get("/clubs/clubs/?admin_view=true");
      const clubsList = response.data.results || response.data;
      setClubs(Array.isArray(clubsList) ? clubsList : []);
    } catch (error) {
      console.error("Failed to fetch clubs:", error);
      setClubs([]);
    } finally {
      setLoading(false);
    }
  };

  const deleteClub = async (id: number) => {
    if (
      !confirm(
        "Are you sure you want to delete this club? This action cannot be undone."
      )
    )
      return;

    try {
      await api.delete(`/clubs/clubs/${id}/`);
      setClubs(clubs.filter((c) => c.id !== id));
    } catch (error) {
      console.error("Failed to delete club:", error);
      alert("Failed to delete club");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Manage Clubs
            </h1>
            <p className="text-gray-600">Create and manage student clubs</p>
          </div>
          <Link
            href="/admin/club/create"
            className="inline-flex items-center px-6 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 transition"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create Club
          </Link>
        </div>
      </div>

      {/* Clubs List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          <p className="mt-4 text-gray-600">Loading clubs...</p>
        </div>
      ) : clubs.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No clubs</h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating a new club.
          </p>
          <div className="mt-6">
            <Link
              href="/admin/club/create"
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
            >
              <svg
                className="mr-2 h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Create Club
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.map((club) => (
            <div
              key={club.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition"
            >
              {club.logo && (
                <img
                  src={club.logo}
                  alt={club.name}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {club.name}
                </h3>
                <p className="text-sm text-gray-600 mb-2">{club.category}</p>
                <p className="text-gray-700 mb-4 line-clamp-2">
                  {club.description}
                </p>
                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <svg
                    className="w-4 h-4 mr-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  {club.member_count} members
                </div>
                <div className="flex items-center justify-between">
                  <Link
                    href={`/admin/club/${club.id}/edit`}
                    className="text-purple-600 hover:text-purple-900 font-medium"
                  >
                    Edit
                  </Link>
                  <Link
                    href={`/admin/club/${club.id}/members`}
                    className="text-blue-600 hover:text-blue-900 font-medium"
                  >
                    Members
                  </Link>
                  <button
                    onClick={() => deleteClub(club.id)}
                    className="text-red-600 hover:text-red-900 font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
