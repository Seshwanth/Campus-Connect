"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { Event } from "@/lib/types";
import { auth } from "@/lib/auth";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const user = auth.getCurrentUser();

  useEffect(() => {
    if (params.id) {
      fetchEvent();
    }
  }, [params.id]);

  const fetchEvent = async () => {
    try {
      const response = await api.get(`/events/events/${params.id}/`);
      setEvent(response.data);
    } catch (error) {
      console.error("Failed to fetch event:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      setRegistering(true);
      await api.post(`/events/events/${params.id}/register/`, {
        event_id: parseInt(params.id as string),
      });
      await fetchEvent(); // Refresh event data
      alert("Successfully registered for the event!");
    } catch (error: any) {
      console.error("Registration error:", error.response?.data);
      console.error("Full error object:", error);

      let errorMsg = "Failed to register for event";

      if (error.response?.data) {
        const data = error.response.data;

        console.log("Error data type:", typeof data);
        console.log("Error data keys:", Object.keys(data));

        // Handle different error formats
        if (typeof data === "string") {
          errorMsg = data;
        } else if (data.detail) {
          errorMsg =
            typeof data.detail === "string"
              ? data.detail
              : JSON.stringify(data.detail);
        } else if (data.message) {
          errorMsg = data.message;
        } else if (data.event_id) {
          // Handle field-specific errors
          console.log("event_id error:", data.event_id);
          errorMsg = Array.isArray(data.event_id)
            ? data.event_id[0]
            : data.event_id;
          console.log("Extracted error message:", errorMsg);
        } else if (Object.keys(data).length > 0) {
          // Handle any other field errors
          const firstKey = Object.keys(data)[0];
          const firstError = data[firstKey];
          errorMsg = Array.isArray(firstError) ? firstError[0] : firstError;
        }
      }

      alert(errorMsg);
    } finally {
      setRegistering(false);
    }
  };

  const handleUnregister = async () => {
    try {
      setRegistering(true);
      await api.post(`/events/events/${params.id}/unregister/`);
      await fetchEvent();
      alert("Successfully unregistered from the event");
    } catch (error: any) {
      alert(error.response?.data?.detail || "Failed to unregister");
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading event...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">Event not found</h2>
          <Link
            href="/events"
            className="mt-4 inline-block text-blue-600 hover:text-blue-700"
          >
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const startDate = new Date(event.start_time);
  const endDate = new Date(event.end_time);
  const isPastEvent = endDate < new Date();
  const registeredCount =
    event.registered_count || event.participant_count || 0;
  const canRegister =
    !isPastEvent &&
    event.is_registration_open !== false &&
    (!event.max_participants || registeredCount < event.max_participants);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Back Button */}
      <Link
        href="/events"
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
        Back to Events
      </Link>

      {/* Event Image */}
      {event.image && (
        <div className="mb-6 rounded-lg overflow-hidden">
          <img
            src={event.image}
            alt={event.title}
            className="w-full h-96 object-cover"
          />
        </div>
      )}

      {/* Event Header */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 mb-2">
              {event.category}
            </span>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {event.title}
            </h1>
            <p className="text-gray-600">
              Organized by{" "}
              {event.club ? (
                <Link
                  href={`/clubs/${event.club.id}`}
                  className="text-blue-600 hover:text-blue-700 font-semibold"
                >
                  {event.club.name}
                </Link>
              ) : (
                <span className="font-semibold">
                  {event.club_name || "Unknown Club"}
                </span>
              )}
            </p>
          </div>
          {event.is_registered && (
            <span className="px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-800">
              Registered
            </span>
          )}
        </div>

        {/* Event Details */}
        <div className="grid md:grid-cols-2 gap-6 mt-6 pt-6 border-t">
          <div className="flex items-start">
            <svg
              className="w-6 h-6 text-gray-400 mr-3 mt-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <div>
              <p className="font-semibold text-gray-900">Date & Time</p>
              <p className="text-gray-600">
                {startDate.toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="text-gray-600">
                {startDate.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                })}{" "}
                -{" "}
                {endDate.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <svg
              className="w-6 h-6 text-gray-400 mr-3 mt-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <div>
              <p className="font-semibold text-gray-900">Location</p>
              <p className="text-gray-600">{event.location}</p>
            </div>
          </div>

          <div className="flex items-start">
            <svg
              className="w-6 h-6 text-gray-400 mr-3 mt-1"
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
            <div>
              <p className="font-semibold text-gray-900">Participants</p>
              <p className="text-gray-600">
                {registeredCount}
                {event.max_participants && ` / ${event.max_participants}`}{" "}
                registered
              </p>
            </div>
          </div>

          {event.registration_deadline && (
            <div className="flex items-start">
              <svg
                className="w-6 h-6 text-gray-400 mr-3 mt-1"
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
                <p className="font-semibold text-gray-900">
                  Registration Deadline
                </p>
                <p className="text-gray-600">
                  {new Date(event.registration_deadline).toLocaleDateString(
                    "en-US",
                    { month: "long", day: "numeric", year: "numeric" }
                  )}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Registration Button */}
        {user && (
          <div className="mt-6 pt-6 border-t">
            {event.is_registered ? (
              <button
                onClick={handleUnregister}
                disabled={registering}
                className="w-full md:w-auto px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50"
              >
                {registering ? "Processing..." : "Unregister"}
              </button>
            ) : canRegister ? (
              <button
                onClick={handleRegister}
                disabled={registering}
                className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
              >
                {registering ? "Registering..." : "Register for Event"}
              </button>
            ) : (
              <p className="text-red-600 font-semibold">
                {isPastEvent ? "This event has ended" : "Registration is full"}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Event Description */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          About This Event
        </h2>
        <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
      </div>
    </div>
  );
}
