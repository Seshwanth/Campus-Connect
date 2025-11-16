"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import api from "@/lib/api";
import { Club } from "@/lib/types";

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState(auth.getCurrentUser());
  const [userClub, setUserClub] = useState<Club | null>(null);
  const [loadingClub, setLoadingClub] = useState(true);

  useEffect(() => {
    if (!auth.isAuthenticated()) {
      router.push("/login");
      return;
    }

    const currentUser = auth.getCurrentUser();
    if (
      currentUser?.role !== "club_admin" &&
      currentUser?.role !== "super_admin"
    ) {
      router.push("/dashboard");
      return;
    }
    setUser(currentUser);
    fetchUserClub();
  }, []);

  const fetchUserClub = async () => {
    try {
      // Fetch clubs where the user is admin with admin_view parameter
      const response = await api.get("/clubs/clubs/?admin_view=true");
      const clubs = response.data.results || response.data;
      const currentUser = auth.getCurrentUser();

      // Find the club where current user is admin
      const adminClub = clubs.find(
        (club: Club) => club.admin.id === currentUser?.id
      );

      if (adminClub) {
        setUserClub(adminClub);
      }
    } catch (error) {
      console.error("Failed to fetch user's club:", error);
    } finally {
      setLoadingClub(false);
    }
  };

  if (!user) {
    return null;
  }

  const adminSections = [
    {
      title: "Manage Events",
      description: "Create, edit, and manage events for your club",
      icon: (
        <svg
          className="w-12 h-12 text-blue-600"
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
      ),
      href: "/admin/events",
      color: "blue",
    },
    {
      title: "Manage Club",
      description: "Update club information and settings",
      icon: (
        <svg
          className="w-12 h-12 text-purple-600"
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
      ),
      href: "/admin/club",
      color: "purple",
    },
    {
      title: "View Registrations",
      description: "See who registered for your events",
      icon: (
        <svg
          className="w-12 h-12 text-green-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
          />
        </svg>
      ),
      href: "/admin/registrations",
      color: "green",
    },
    {
      title: "Send Announcements",
      description: "Notify members about updates and news",
      icon: (
        <svg
          className="w-12 h-12 text-yellow-600"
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
      ),
      href: "/admin/announcements",
      color: "yellow",
    },
    {
      title: "Membership Applications",
      description: "Review and approve student applications to join your club",
      icon: (
        <svg
          className="w-12 h-12 text-indigo-600"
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
      ),
      href: "/admin/membership-applications",
      color: "indigo",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Portal</h1>
        <p className="text-gray-600">Manage your club and events</p>
      </div>

      {/* Approval Status Banner */}
      {user.role === "club_admin" && !user.is_approved && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 mb-8">
          <div className="flex">
            <svg
              className="w-6 h-6 text-yellow-400 mr-3"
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
            <div>
              <h3 className="text-lg font-semibold text-yellow-900 mb-1">
                Account Pending Approval
              </h3>
              <p className="text-sm text-yellow-700">
                Your club admin account is currently pending approval from the
                college administration. You will not be able to create or modify
                events and clubs until your account is approved. Please check
                back later or contact the college admin for more information.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="bg-linear-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-8 mb-8 text-white">
        <h2 className="text-2xl font-bold mb-2">Welcome, {user.first_name}!</h2>
        <p className="text-blue-100">
          You are logged in as a{" "}
          <span className="font-semibold">
            {user.role === "super_admin"
              ? "Super Administrator"
              : "Club Administrator"}
          </span>
        </p>
        <p className="mt-4 text-sm text-blue-100">
          Use the tools below to manage your club activities, create events, and
          engage with members.
        </p>
      </div>

      {/* Admin Sections Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {adminSections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="bg-white rounded-lg shadow-md p-8 hover:shadow-lg transition-shadow"
          >
            <div
              className={`inline-flex p-3 bg-${section.color}-100 rounded-lg mb-4`}
            >
              {section.icon}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {section.title}
            </h3>
            <p className="text-gray-600">{section.description}</p>
            <div className="mt-4 text-blue-600 font-semibold flex items-center">
              Go to {section.title.toLowerCase()} →
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-8">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {user.role === "super_admin" && (
            <Link
              href="/admin/approvals"
              className="px-6 py-3 bg-orange-600 text-white rounded-lg font-semibold hover:bg-orange-700 text-center"
            >
              Approve Club Admins
            </Link>
          )}
          <Link
            href="/admin/events/create"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 text-center"
          >
            Create New Event
          </Link>
          {userClub ? (
            <Link
              href={`/admin/club/${userClub.id}/edit`}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 text-center"
            >
              Edit Club Info
            </Link>
          ) : (
            <button
              disabled
              className="px-6 py-3 bg-gray-300 text-gray-500 rounded-lg font-semibold cursor-not-allowed text-center"
            >
              {loadingClub ? "Loading..." : "No Club Found"}
            </button>
          )}
          <Link
            href="/dashboard"
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 text-center"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Note */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex">
          <svg
            className="w-6 h-6 text-blue-600 mr-3"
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
              Admin Portal Note
            </h3>
            <p className="text-sm text-blue-700">
              This is a basic admin portal interface. The detailed event
              creation, club management, and registration viewing features can
              be implemented by connecting to the Django backend APIs. Each
              section above is a placeholder for full CRUD functionality.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
