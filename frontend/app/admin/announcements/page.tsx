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

interface Announcement {
  id: number;
  club: number;
  club_name: string;
  title: string;
  content: string;
  posted_by: User;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

interface Club {
  id: number;
  name: string;
  slug: string;
}

export default function AdminAnnouncementsPage() {
  const router = useRouter();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [club, setClub] = useState<Club | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] =
    useState<Announcement | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    is_pinned: false,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const user = auth.getCurrentUser();
    if (!user || (user.role !== "club_admin" && user.role !== "super_admin")) {
      router.push("/dashboard");
      return;
    }
    fetchClubAndAnnouncements();
  }, []);

  const fetchClubAndAnnouncements = async () => {
    try {
      setLoading(true);

      // First, get the club admin's club
      const clubsResponse = await api.get("/clubs/clubs/?admin_view=true");
      const clubs = clubsResponse.data.results || clubsResponse.data;

      if (Array.isArray(clubs) && clubs.length > 0) {
        const userClub = clubs[0]; // Club admin should have one club
        setClub(userClub);

        // Then fetch announcements using the new announcements endpoint
        const announcementsResponse = await api.get("/clubs/announcements/");
        const announcementsData =
          announcementsResponse.data.results || announcementsResponse.data;
        setAnnouncements(
          Array.isArray(announcementsData) ? announcementsData : []
        );
      } else {
        setClub(null);
        setAnnouncements([]);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({ title: "", content: "", is_pinned: false });
    setEditingAnnouncement(null);
    setShowCreateModal(true);
  };

  const openEditModal = (announcement: Announcement) => {
    setFormData({
      title: announcement.title,
      content: announcement.content,
      is_pinned: announcement.is_pinned,
    });
    setEditingAnnouncement(announcement);
    setShowCreateModal(true);
  };

  const closeModal = () => {
    setShowCreateModal(false);
    setEditingAnnouncement(null);
    setFormData({ title: "", content: "", is_pinned: false });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!club) return;

    try {
      setSubmitting(true);

      if (editingAnnouncement) {
        // Update existing announcement
        const response = await api.patch(
          `/clubs/announcements/${editingAnnouncement.id}/`,
          formData
        );
        setAnnouncements(
          announcements.map((a) =>
            a.id === editingAnnouncement.id ? response.data : a
          )
        );
      } else {
        // Create new announcement
        const response = await api.post(`/clubs/announcements/`, {
          ...formData,
          club: club.id,
        });
        setAnnouncements([response.data, ...announcements]);
      }

      closeModal();
    } catch (error: any) {
      console.error("Failed to save announcement:", error);
      alert(
        error.response?.data?.message ||
          error.response?.data?.detail ||
          "Failed to save announcement"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const togglePin = async (announcement: Announcement) => {
    if (!club) return;

    try {
      const response = await api.patch(
        `/clubs/announcements/${announcement.id}/`,
        { is_pinned: !announcement.is_pinned }
      );
      setAnnouncements(
        announcements.map((a) => (a.id === announcement.id ? response.data : a))
      );
    } catch (error) {
      console.error("Failed to toggle pin:", error);
      alert("Failed to update announcement");
    }
  };

  const deleteAnnouncement = async (id: number) => {
    if (!club || !confirm("Are you sure you want to delete this announcement?"))
      return;

    try {
      await api.delete(`/clubs/announcements/${id}/`);
      setAnnouncements(announcements.filter((a) => a.id !== id));
    } catch (error) {
      console.error("Failed to delete announcement:", error);
      alert("Failed to delete announcement");
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const pinnedAnnouncements = announcements.filter((a) => a.is_pinned);
  const regularAnnouncements = announcements.filter((a) => !a.is_pinned);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Club Announcements
            </h1>
            <p className="text-gray-600">
              {club
                ? `Manage announcements for ${club.name}`
                : "Manage your club announcements"}
            </p>
          </div>
          <button
            onClick={openCreateModal}
            disabled={!club}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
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
            New Announcement
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="shrink-0 bg-blue-500 rounded-md p-3">
              <svg
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
                />
              </svg>
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">
                Total Announcements
              </p>
              <p className="text-2xl font-semibold text-gray-900">
                {announcements.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="shrink-0 bg-purple-500 rounded-md p-3">
              <svg
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                />
              </svg>
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Pinned</p>
              <p className="text-2xl font-semibold text-gray-900">
                {pinnedAnnouncements.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <div className="shrink-0 bg-green-500 rounded-md p-3">
              <svg
                className="h-6 w-6 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <div className="ml-5">
              <p className="text-sm font-medium text-gray-500">Regular</p>
              <p className="text-2xl font-semibold text-gray-900">
                {regularAnnouncements.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Announcements List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading announcements...</p>
        </div>
      ) : !club ? (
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
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No club found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            You need to be a club admin to manage announcements
          </p>
        </div>
      ) : announcements.length === 0 ? (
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
              d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No announcements yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Get started by creating your first announcement
          </p>
          <div className="mt-6">
            <button
              onClick={openCreateModal}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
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
              New Announcement
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pinned Announcements */}
          {pinnedAnnouncements.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <svg
                  className="w-5 h-5 mr-2 text-purple-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                </svg>
                Pinned Announcements
              </h2>
              <div className="space-y-4">
                {pinnedAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    key={announcement.id}
                    announcement={announcement}
                    onEdit={openEditModal}
                    onDelete={deleteAnnouncement}
                    onTogglePin={togglePin}
                    formatDate={formatDate}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Regular Announcements */}
          {regularAnnouncements.length > 0 && (
            <div>
              {pinnedAnnouncements.length > 0 && (
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  All Announcements
                </h2>
              )}
              <div className="space-y-4">
                {regularAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    key={announcement.id}
                    announcement={announcement}
                    onEdit={openEditModal}
                    onDelete={deleteAnnouncement}
                    onTogglePin={togglePin}
                    formatDate={formatDate}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create/Edit Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingAnnouncement
                    ? "Edit Announcement"
                    : "New Announcement"}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter announcement title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Content *
                  </label>
                  <textarea
                    required
                    rows={8}
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter announcement content"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_pinned"
                    checked={formData.is_pinned}
                    onChange={(e) =>
                      setFormData({ ...formData, is_pinned: e.target.checked })
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label
                    htmlFor="is_pinned"
                    className="ml-2 block text-sm text-gray-700"
                  >
                    Pin this announcement (appears at the top)
                  </label>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting
                      ? "Saving..."
                      : editingAnnouncement
                      ? "Update"
                      : "Create"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AnnouncementCard({
  announcement,
  onEdit,
  onDelete,
  onTogglePin,
  formatDate,
}: {
  announcement: Announcement;
  onEdit: (announcement: Announcement) => void;
  onDelete: (id: number) => void;
  onTogglePin: (announcement: Announcement) => void;
  formatDate: (date: string) => string;
}) {
  return (
    <div
      className={`bg-white rounded-lg shadow-md overflow-hidden ${
        announcement.is_pinned ? "border-2 border-purple-500" : ""
      }`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-xl font-bold text-gray-900">
                {announcement.title}
              </h3>
              {announcement.is_pinned && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                  <svg
                    className="w-3 h-3 mr-1"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                  </svg>
                  Pinned
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Posted by{" "}
              {announcement.posted_by.full_name ||
                announcement.posted_by.username}{" "}
              on {formatDate(announcement.created_at)}
              {announcement.updated_at !== announcement.created_at && (
                <span className="ml-2 text-gray-400">
                  (edited {formatDate(announcement.updated_at)})
                </span>
              )}
            </p>
          </div>
        </div>

        <div className="prose max-w-none mb-4">
          <p className="text-gray-700 whitespace-pre-wrap">
            {announcement.content}
          </p>
        </div>

        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
          <button
            onClick={() => onTogglePin(announcement)}
            className="inline-flex items-center px-3 py-1 text-sm text-purple-600 hover:text-purple-900"
          >
            <svg
              className="w-4 h-4 mr-1"
              fill={announcement.is_pinned ? "currentColor" : "none"}
              viewBox="0 0 20 20"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
              />
            </svg>
            {announcement.is_pinned ? "Unpin" : "Pin"}
          </button>
          <button
            onClick={() => onEdit(announcement)}
            className="inline-flex items-center px-3 py-1 text-sm text-blue-600 hover:text-blue-900"
          >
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
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit
          </button>
          <button
            onClick={() => onDelete(announcement.id)}
            className="inline-flex items-center px-3 py-1 text-sm text-red-600 hover:text-red-900"
          >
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
