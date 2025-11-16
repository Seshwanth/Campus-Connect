"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { auth } from "@/lib/auth";

interface Event {
  id: number;
  title: string;
  description: string;
  club: number;
  club_name: string;
  start_time: string;
  end_time: string;
  venue: string;
  max_participants: number;
  registration_count: number;
  event_type: string;
  is_approved: boolean;
  created_at: string;
}

export default function EventApprovalsPage() {
  const router = useRouter();
  const [pendingEvents, setPendingEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser || currentUser.role !== "super_admin") {
      router.push("/super-admin-login");
      return;
    }

    fetchPendingEvents();
  }, []);

  const fetchPendingEvents = async () => {
    try {
      const response = await api.get("/events/events/");
      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];
      // Filter only unapproved events
      setPendingEvents(data.filter((event: Event) => !event.is_approved));
    } catch (error) {
      console.error("Failed to fetch events:", error);
      setError("Failed to load pending events");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (eventId: number, eventTitle: string) => {
    if (!confirm(`Approve event "${eventTitle}"?`)) return;

    try {
      await api.patch(`/events/events/${eventId}/`, {
        is_approved: true,
      });
      alert("Event approved successfully!");
      fetchPendingEvents();
    } catch (error) {
      alert("Failed to approve event");
    }
  };

  const handleReject = async (eventId: number, eventTitle: string) => {
    if (
      !confirm(
        `Reject and delete event "${eventTitle}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/events/events/${eventId}/`);
      alert("Event rejected and deleted successfully!");
      fetchPendingEvents();
    } catch (error) {
      alert("Failed to reject event");
    }
  };

  const getTypeBadge = (type: string) => {
    const styles = {
      workshop: "bg-blue-100 text-blue-800",
      seminar: "bg-purple-100 text-purple-800",
      competition: "bg-red-100 text-red-800",
      cultural: "bg-pink-100 text-pink-800",
      sports: "bg-green-100 text-green-800",
      other: "bg-gray-100 text-gray-800",
    };
    return styles[type as keyof typeof styles] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading pending events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Event Approvals
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Review and approve pending event submissions
              </p>
            </div>
            <button
              onClick={() => router.push("/super-admin")}
              className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Stats */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Approvals</p>
              <p className="text-3xl font-bold text-orange-600">
                {pendingEvents.length}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <svg
                className="w-8 h-8 text-orange-600"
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
            </div>
          </div>
        </div>

        {/* Pending Events */}
        {pendingEvents.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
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
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No pending approvals
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              All events have been reviewed.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {pendingEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-orange-500"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-semibold text-gray-900">
                        {event.title}
                      </h3>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${getTypeBadge(
                          event.event_type
                        )}`}
                      >
                        {event.event_type}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      {event.description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4 text-sm">
                  <div>
                    <p className="text-gray-500 mb-1">Organized by</p>
                    <p className="font-medium text-gray-900">
                      {event.club_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-1">Date & Time</p>
                    <p className="font-medium text-gray-900">
                      {new Date(event.start_time).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-1">Venue</p>
                    <p className="font-medium text-gray-900">{event.venue}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-1">Max Participants</p>
                    <p className="font-medium text-gray-900">
                      {event.max_participants || "Unlimited"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500">
                    Submitted on{" "}
                    {new Date(event.created_at).toLocaleDateString()}
                  </div>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleReject(event.id, event.title)}
                      className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(event.id, event.title)}
                      className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
                    >
                      Approve Event
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
