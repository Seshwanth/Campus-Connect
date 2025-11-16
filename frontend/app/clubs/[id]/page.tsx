"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { Club, Event, MembershipApplication } from "@/lib/types";
import { auth } from "@/lib/auth";
import EventCard from "@/components/EventCard";

export default function ClubDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [club, setClub] = useState<Club | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [application, setApplication] = useState<MembershipApplication | null>(
    null
  );
  const [applicationMessage, setApplicationMessage] = useState("");
  const user = auth.getCurrentUser();

  useEffect(() => {
    if (params.id) {
      fetchClub();
      fetchClubEvents();
      if (user) {
        fetchUserApplication();
      }
    }
  }, [params.id, user]);

  const fetchClub = async () => {
    try {
      const response = await api.get(`/clubs/clubs/${params.id}/`);
      setClub(response.data);
    } catch (error) {
      console.error("Failed to fetch club:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchClubEvents = async () => {
    try {
      const response = await api.get(`/clubs/clubs/${params.id}/events/`);
      setEvents(response.data.results || response.data);
    } catch (error) {
      console.error("Failed to fetch club events:", error);
    }
  };

  const fetchUserApplication = async () => {
    try {
      // Fetch user's applications
      const response = await api.get("/clubs/my-applications/");
      // Handle both array and paginated response formats
      const apps = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      // Find application for this club
      const clubApp = apps.find(
        (app: MembershipApplication) => app.club.id === Number(params.id)
      );
      setApplication(clubApp || null);
    } catch (error) {
      console.error("Failed to fetch application:", error);
      setApplication(null);
    }
  };

  const handleJoin = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      setJoining(true);
      const response = await api.post(`/clubs/clubs/${params.id}/join/`, {
        message: applicationMessage,
      });

      // Refresh club and application data
      await fetchClub();
      await fetchUserApplication();

      alert(
        response.data.message ||
          "Application submitted successfully! Awaiting approval."
      );
      setApplicationMessage("");
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.detail ||
        "Failed to apply to club";
      alert(errorMsg);
    } finally {
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    try {
      setJoining(true);
      await api.post(`/clubs/clubs/${params.id}/leave/`);
      await fetchClub();
      alert("Successfully left the club");
    } catch (error: any) {
      alert(error.response?.data?.detail || "Failed to leave club");
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading club...</p>
        </div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Club not found</h2>
          <Link
            href="/clubs"
            className="mt-4 inline-block text-blue-600 hover:text-blue-700"
          >
            Back to Clubs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Back Button */}
      <Link
        href="/clubs"
        className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6"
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
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Back to Clubs
      </Link>

      {/* Club Banner */}
      {club.banner_image && (
        <div className="mb-6 rounded-lg overflow-hidden">
          <img
            src={club.banner_image}
            alt={club.name}
            className="w-full h-64 object-cover"
          />
        </div>
      )}

      {/* Club Header */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <div className="flex items-start space-x-6">
          {/* Club Logo */}
          {club.logo ? (
            <img
              src={club.logo}
              alt={club.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-3xl border-4 border-white shadow-lg">
              {club.name.charAt(0).toUpperCase()}
            </div>
          )}

          {/* Club Info */}
          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {club.name}
                </h1>
                <p className="text-gray-600 mb-2">{club.category}</p>
                <div className="flex items-center text-sm text-gray-500">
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
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                    />
                  </svg>
                  <span>{club.member_count} members</span>
                </div>
              </div>

              {club.is_member && (
                <span className="px-4 py-2 rounded-full text-sm font-semibold bg-blue-100 text-blue-800">
                  Member
                </span>
              )}
            </div>

            {/* Contact & Social */}
            <div className="mt-4 pt-4 border-t flex items-center justify-between">
              <div className="flex items-center text-sm text-gray-600">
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
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <a
                  href={`mailto:${club.contact_email}`}
                  className="hover:text-blue-600"
                >
                  {club.contact_email}
                </a>
              </div>

              {/* Social Links */}
              {club.social_links &&
                Object.keys(club.social_links).length > 0 && (
                  <div className="flex space-x-3">
                    {club.social_links.instagram && (
                      <a
                        href={club.social_links.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-pink-600"
                      >
                        <svg
                          className="w-6 h-6"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073z" />
                          <path d="M12 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                        </svg>
                      </a>
                    )}
                    {club.social_links.twitter && (
                      <a
                        href={club.social_links.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-blue-400"
                      >
                        <svg
                          className="w-6 h-6"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                        </svg>
                      </a>
                    )}
                    {club.social_links.website && (
                      <a
                        href={club.social_links.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-blue-600"
                      >
                        <svg
                          className="w-6 h-6"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                          />
                        </svg>
                      </a>
                    )}
                  </div>
                )}
            </div>

            {/* Join/Leave Button */}
            {user && (
              <div className="mt-4">
                {club.is_member ? (
                  <button
                    onClick={handleLeave}
                    disabled={joining}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50"
                  >
                    {joining ? "Processing..." : "Leave Club"}
                  </button>
                ) : application ? (
                  <div>
                    {application.status === "pending" && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-center">
                          <svg
                            className="w-6 h-6 text-yellow-600 mr-3"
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
                            <p className="font-semibold text-yellow-800">
                              Application Pending
                            </p>
                            <p className="text-sm text-yellow-700">
                              Your application is awaiting admin approval
                            </p>
                            {application.message && (
                              <p className="text-xs text-yellow-600 mt-1">
                                Your message: "{application.message}"
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    {application.status === "rejected" && (
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center">
                          <svg
                            className="w-6 h-6 text-red-600 mr-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                          <div>
                            <p className="font-semibold text-red-800">
                              Application Rejected
                            </p>
                            <p className="text-sm text-red-700">
                              Your application was not approved. Please try
                              again next year.
                            </p>
                            {application.rejection_reason && (
                              <p className="text-xs text-red-600 mt-1">
                                Reason: {application.rejection_reason}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : club.is_registration_open ? (
                  <div>
                    <textarea
                      value={applicationMessage}
                      onChange={(e) => setApplicationMessage(e.target.value)}
                      placeholder="Why do you want to join this club? (optional)"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      rows={3}
                    />
                    <button
                      onClick={handleJoin}
                      disabled={joining}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
                    >
                      {joining ? "Submitting..." : "Apply to Join"}
                    </button>
                  </div>
                ) : (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-gray-700 font-semibold">
                      Registration Closed
                    </p>
                    <p className="text-sm text-gray-600">
                      This club is not currently accepting new members.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">About</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{club.description}</p>
      </div>

      {/* Upcoming Events */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Upcoming Events
        </h2>
        {events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <p className="text-gray-600">No upcoming events scheduled</p>
        )}
      </div>
    </div>
  );
}
