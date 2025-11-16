"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import api from "@/lib/api";
import { auth } from "@/lib/auth";
import { Event } from "@/lib/types";

interface Registration {
  id: number;
  user: {
    id: number;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
  };
  status: string;
  registered_at: string;
  checked_in: boolean;
}

export default function EventRegistrationsPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params?.id;

  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.getCurrentUser();
    if (!user || (user.role !== "club_admin" && user.role !== "super_admin")) {
      router.push("/dashboard");
      return;
    }
    fetchData();
  }, [eventId]);

  const fetchData = async () => {
    try {
      const [eventRes, regsRes] = await Promise.all([
        api.get(`/events/events/${eventId}/`),
        api.get(`/events/registrations/?event=${eventId}`),
      ]);

      setEvent(eventRes.data);
      const regsList = regsRes.data.results || regsRes.data;
      setRegistrations(Array.isArray(regsList) ? regsList : []);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateRegistrationStatus = async (regId: number, status: string) => {
    try {
      await api.patch(`/events/registrations/${regId}/`, { status });
      setRegistrations(
        registrations.map((reg) =>
          reg.id === regId ? { ...reg, status } : reg
        )
      );
    } catch (error) {
      console.error("Failed to update status:", error);
      alert("Failed to update registration status");
    }
  };

  const toggleAttendance = async (regId: number, checked_in: boolean) => {
    try {
      await api.patch(`/events/registrations/${regId}/`, {
        checked_in: !checked_in,
      });
      setRegistrations(
        registrations.map((reg) =>
          reg.id === regId ? { ...reg, checked_in: !checked_in } : reg
        )
      );
    } catch (error) {
      console.error("Failed to update attendance:", error);
      alert("Failed to update attendance");
    }
  };

  const exportToCSV = () => {
    const headers = [
      "Name",
      "Email",
      "Username",
      "Status",
      "Registered At",
      "Attended",
    ];
    const rows = registrations.map((reg) => [
      `${reg.user.first_name} ${reg.user.last_name}`,
      reg.user.email,
      reg.user.username,
      reg.status,
      new Date(reg.registered_at).toLocaleString(),
      reg.checked_in ? "Yes" : "No",
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${event?.title}-registrations.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600">Loading registrations...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-600">Event not found</p>
      </div>
    );
  }

  const confirmedCount = registrations.filter(
    (r) => r.status === "confirmed"
  ).length;
  const attendedCount = registrations.filter((r) => r.checked_in).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Event Registrations
            </h1>
            <p className="text-lg text-gray-600">{event.title}</p>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={exportToCSV}
              className="inline-flex items-center px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition"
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
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Export CSV
            </button>
            <button
              onClick={() => router.back()}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Back
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-sm text-gray-600 mb-1">Total Registrations</p>
          <p className="text-3xl font-bold text-blue-600">
            {registrations.length}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-sm text-gray-600 mb-1">Confirmed</p>
          <p className="text-3xl font-bold text-green-600">{confirmedCount}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-sm text-gray-600 mb-1">Attended</p>
          <p className="text-3xl font-bold text-purple-600">{attendedCount}</p>
        </div>
      </div>

      {/* Registrations Table */}
      {registrations.length === 0 ? (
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
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No registrations yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Registrations will appear here as users sign up for this event.
          </p>
        </div>
      ) : (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Registered At
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Attended
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {registrations.map((reg) => (
                <tr key={reg.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {reg.user.first_name} {reg.user.last_name}
                    </div>
                    <div className="text-sm text-gray-500">
                      @{reg.user.username}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {reg.user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        reg.status === "confirmed"
                          ? "bg-green-100 text-green-800"
                          : reg.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {reg.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(reg.registered_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => toggleAttendance(reg.id, reg.checked_in)}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        reg.checked_in
                          ? "bg-purple-100 text-purple-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {reg.checked_in ? "Present" : "Absent"}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {reg.status !== "confirmed" && (
                      <button
                        onClick={() =>
                          updateRegistrationStatus(reg.id, "confirmed")
                        }
                        className="text-green-600 hover:text-green-900 mr-4"
                      >
                        Approve
                      </button>
                    )}
                    {reg.status !== "cancelled" && (
                      <button
                        onClick={() =>
                          updateRegistrationStatus(reg.id, "cancelled")
                        }
                        className="text-red-600 hover:text-red-900"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
