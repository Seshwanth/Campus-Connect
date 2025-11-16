"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { auth } from "@/lib/auth";
import { Notification } from "@/lib/types";

interface ClubAnnouncement {
  id: number;
  club: number;
  club_name: string;
  title: string;
  content: string;
  posted_by: {
    id: number;
    username: string;
    full_name: string;
  };
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

interface CombinedNotification {
  id: string;
  type: "notification" | "announcement";
  title: string;
  message: string;
  created_at: string;
  is_read: boolean;
  notification_type: string;
  related_event?: number;
  related_club?: number;
  club_name?: string;
  is_pinned?: boolean;
  originalId?: number;
}

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [announcements, setAnnouncements] = useState<ClubAnnouncement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [showAnnouncements, setShowAnnouncements] = useState(true);

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch notifications
      const notifResponse = await api.get("/notifications/notifications/");
      const notifData = notifResponse.data.results || notifResponse.data;
      setNotifications(Array.isArray(notifData) ? notifData : []);

      // Fetch club announcements from clubs the user is a member of
      try {
        const clubsResponse = await api.get("/clubs/clubs/");
        const clubs = clubsResponse.data.results || clubsResponse.data;

        // Get announcements from all clubs (backend will filter to user's clubs if needed)
        const announcementsResponse = await api.get("/clubs/announcements/");
        const announcementsData =
          announcementsResponse.data.results || announcementsResponse.data;
        setAnnouncements(
          Array.isArray(announcementsData) ? announcementsData : []
        );
      } catch (err) {
        console.error("Failed to fetch announcements:", err);
        setAnnouncements([]);
      }
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (id: number) => {
    try {
      await api.post(`/notifications/notifications/${id}/mark_read/`);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === id ? { ...notif, is_read: true } : notif
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post("/notifications/notifications/mark-all-read/");
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, is_read: true }))
      );
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  // Combine notifications and announcements
  const combinedItems: CombinedNotification[] = [
    ...notifications.map((n) => ({
      id: `notif-${n.id}`,
      type: "notification" as const,
      title: n.title,
      message: n.message,
      created_at: n.created_at,
      is_read: n.is_read,
      notification_type: n.notification_type,
      related_event: n.related_event,
      related_club: n.related_club,
      originalId: n.id,
    })),
    ...(showAnnouncements
      ? announcements.map((a) => ({
          id: `announce-${a.id}`,
          type: "announcement" as const,
          title: a.title,
          message: a.content,
          created_at: a.created_at,
          is_read: true, // Announcements are always "read"
          notification_type: "CLUB_ANNOUNCEMENT",
          club_name: a.club_name,
          is_pinned: a.is_pinned,
          related_club: a.club,
        }))
      : []),
  ].sort((a, b) => {
    // Sort by pinned first (only announcements have this), then by date
    const aPinned = "is_pinned" in a ? a.is_pinned : false;
    const bPinned = "is_pinned" in b ? b.is_pinned : false;
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const filteredNotifications = combinedItems.filter((item) => {
    if (filter === "unread") {
      return !item.is_read;
    }
    return true;
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "EVENT_REMINDER":
        return (
          <div className="p-2 bg-blue-100 rounded-full">
            <svg
              className="w-6 h-6 text-blue-600"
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
          </div>
        );
      case "CLUB_ANNOUNCEMENT":
        return (
          <div className="p-2 bg-purple-100 rounded-full">
            <svg
              className="w-6 h-6 text-purple-600"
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
        );
      case "REGISTRATION_CONFIRMATION":
        return (
          <div className="p-2 bg-green-100 rounded-full">
            <svg
              className="w-6 h-6 text-green-600"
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
          </div>
        );
      case "EVENT_UPDATE":
        return (
          <div className="p-2 bg-yellow-100 rounded-full">
            <svg
              className="w-6 h-6 text-yellow-600"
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
          </div>
        );
      default:
        return (
          <div className="p-2 bg-gray-100 rounded-full">
            <svg
              className="w-6 h-6 text-gray-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </div>
        );
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading notifications...</p>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Notifications & Announcements
        </h1>
        <p className="text-gray-600">
          {unreadCount > 0
            ? `You have ${unreadCount} unread notification${
                unreadCount !== 1 ? "s" : ""
              }`
            : "You're all caught up!"}
          {announcements.length > 0 &&
            ` • ${announcements.length} club announcement${
              announcements.length !== 1 ? "s" : ""
            }`}
        </p>
      </div>

      {/* Filter & Actions */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex space-x-4">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === "all"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              All ({combinedItems.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-4 py-2 rounded-lg font-medium ${
                filter === "unread"
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Unread ({unreadCount})
            </button>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-sm text-blue-600 hover:text-blue-700 font-semibold"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* Toggle for announcements */}
        <div className="flex items-center pt-4 border-t border-gray-200">
          <input
            type="checkbox"
            id="show-announcements"
            checked={showAnnouncements}
            onChange={(e) => setShowAnnouncements(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label
            htmlFor="show-announcements"
            className="ml-2 block text-sm text-gray-700"
          >
            Show club announcements ({announcements.length})
          </label>
        </div>
      </div>

      {/* Notifications List */}
      {filteredNotifications.length > 0 ? (
        <div className="space-y-4">
          {filteredNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`bg-white rounded-lg shadow-sm p-6 ${
                !notification.is_read ? "border-l-4 border-blue-600" : ""
              } ${notification.is_pinned ? "border-2 border-purple-500" : ""}`}
            >
              <div className="flex items-start space-x-4">
                {getNotificationIcon(notification.notification_type)}

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {notification.title}
                        </h3>
                        {notification.is_pinned && (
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
                        {notification.type === "announcement" &&
                          notification.club_name && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                              {notification.club_name}
                            </span>
                          )}
                      </div>
                      <p className="text-gray-600 mb-2 whitespace-pre-wrap">
                        {notification.message}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(notification.created_at).toLocaleDateString(
                          "en-US",
                          {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                            hour: "numeric",
                            minute: "2-digit",
                          }
                        )}
                      </p>
                    </div>

                    {!notification.is_read &&
                      notification.type === "notification" &&
                      notification.originalId && (
                        <button
                          onClick={() => markAsRead(notification.originalId!)}
                          className="ml-4 text-sm text-blue-600 hover:text-blue-700 font-semibold whitespace-nowrap"
                        >
                          Mark as read
                        </button>
                      )}
                  </div>

                  {/* Action Links */}
                  {notification.related_event && (
                    <Link
                      href={`/events/${notification.related_event}`}
                      className="inline-block mt-3 text-sm text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      View Event →
                    </Link>
                  )}
                  {notification.related_club && (
                    <Link
                      href={`/clubs/${notification.related_club}`}
                      className="inline-block mt-3 text-sm text-blue-600 hover:text-blue-700 font-semibold"
                    >
                      View Club →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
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
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No notifications
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            {filter === "unread"
              ? "You're all caught up!"
              : "You haven't received any notifications yet"}
          </p>
        </div>
      )}
    </div>
  );
}
