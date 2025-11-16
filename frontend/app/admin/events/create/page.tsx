"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { auth } from "@/lib/auth";
import { Club } from "@/lib/types";

export default function CreateEventPage() {
  const router = useRouter();
  const [clubs, setClubs] = useState<Club[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "workshop",
    status: "published",
    start_time: "",
    end_time: "",
    location: "",
    max_participants: "",
    registration_deadline: "",
    club: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      // Add admin_view=true to get only the club admin's club
      const response = await api.get("/clubs/clubs/?admin_view=true");
      const clubsList = response.data.results || response.data;
      setClubs(Array.isArray(clubsList) ? clubsList : []);
    } catch (error) {
      console.error("Failed to fetch clubs:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const submitData = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        status: formData.status,
        start_time: formData.start_time,
        end_time: formData.end_time,
        location: formData.location,
        max_participants: formData.max_participants
          ? parseInt(formData.max_participants)
          : null,
        registration_deadline: formData.registration_deadline,
        club_id: formData.club ? parseInt(formData.club) : null,
      };

      await api.post("/events/events/", submitData);
      router.push("/admin/events");
    } catch (err: any) {
      const errorData = err.response?.data;

      // Check for permission denied errors
      if (err.response?.status === 403) {
        setError(
          "Access denied: Your account is not approved or you don't have permission to create events."
        );
        return;
      }

      if (errorData) {
        const errorMessage = Object.entries(errorData)
          .map(([key, value]) => `${key}: ${value}`)
          .join(", ");
        setError(errorMessage);
      } else {
        setError("Failed to create event. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: "workshop", label: "Workshop" },
    { value: "seminar", label: "Seminar" },
    { value: "competition", label: "Competition" },
    { value: "hackathon", label: "Hackathon" },
    { value: "social", label: "Social Event" },
    { value: "cultural", label: "Cultural Event" },
    { value: "sports", label: "Sports Event" },
    { value: "conference", label: "Conference" },
    { value: "meetup", label: "Meetup" },
    { value: "other", label: "Other" },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Create New Event
        </h1>
        <p className="text-gray-600">Fill in the details for your event</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-md rounded-lg p-6 space-y-6"
      >
        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="text-sm text-red-800">{error}</div>
          </div>
        )}

        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Event Title *
          </label>
          <input
            id="title"
            type="text"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Annual Tech Workshop"
            value={formData.title}
            onChange={(e) =>
              setFormData({ ...formData, title: e.target.value })
            }
          />
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Description *
          </label>
          <textarea
            id="description"
            rows={4}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Describe your event..."
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Event Type *
            </label>
            <select
              id="category"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="club"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Club
            </label>
            <select
              id="club"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={formData.club}
              onChange={(e) =>
                setFormData({ ...formData, club: e.target.value })
              }
            >
              <option value="">No club (Independent event)</option>
              {clubs.map((club) => (
                <option key={club.id} value={club.id}>
                  {club.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="start_time"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Start Date & Time *
            </label>
            <input
              id="start_time"
              type="datetime-local"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={formData.start_time}
              onChange={(e) =>
                setFormData({ ...formData, start_time: e.target.value })
              }
            />
          </div>

          <div>
            <label
              htmlFor="end_time"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              End Date & Time *
            </label>
            <input
              id="end_time"
              type="datetime-local"
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={formData.end_time}
              onChange={(e) =>
                setFormData({ ...formData, end_time: e.target.value })
              }
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="location"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Location *
          </label>
          <input
            id="location"
            type="text"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="Main Auditorium, Building A"
            value={formData.location}
            onChange={(e) =>
              setFormData({ ...formData, location: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="max_participants"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Max Participants
            </label>
            <input
              id="max_participants"
              type="number"
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              placeholder="Leave empty for unlimited"
              value={formData.max_participants}
              onChange={(e) =>
                setFormData({ ...formData, max_participants: e.target.value })
              }
            />
          </div>

          <div>
            <label
              htmlFor="registration_deadline"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Registration Deadline
            </label>
            <input
              id="registration_deadline"
              type="datetime-local"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              value={formData.registration_deadline}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  registration_deadline: e.target.value,
                })
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-end space-x-4 pt-6 border-t">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Event"}
          </button>
        </div>
      </form>
    </div>
  );
}
