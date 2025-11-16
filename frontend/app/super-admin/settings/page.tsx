"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/auth";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [changePasswordForm, setChangePasswordForm] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  useEffect(() => {
    const currentUser = auth.getCurrentUser();
    if (!currentUser || currentUser.role !== "super_admin") {
      router.push("/super-admin-login");
      return;
    }
    setUser(currentUser);
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      changePasswordForm.new_password !== changePasswordForm.confirm_password
    ) {
      alert("New passwords do not match!");
      return;
    }

    if (changePasswordForm.new_password.length < 8) {
      alert("Password must be at least 8 characters long!");
      return;
    }

    // This would normally call an API endpoint
    alert(
      "Password change functionality would be implemented with API integration"
    );
    setChangePasswordForm({
      old_password: "",
      new_password: "",
      confirm_password: "",
    });
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                System Settings
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Configure system-wide settings and preferences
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Account Information */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Account Information
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Username</span>
              <span className="font-medium text-gray-900">{user.username}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Full Name</span>
              <span className="font-medium text-gray-900">
                {user.full_name}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Email</span>
              <span className="font-medium text-gray-900">{user.email}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">College Email</span>
              <span className="font-medium text-gray-900">
                {user.college_email}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Role</span>
              <span className="px-3 py-1 text-sm font-semibold text-red-800 bg-red-100 rounded-full">
                Super Admin
              </span>
            </div>
          </div>
        </div>

        {/* Change Password */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Change Password
          </h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                value={changePasswordForm.old_password}
                onChange={(e) =>
                  setChangePasswordForm({
                    ...changePasswordForm,
                    old_password: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                value={changePasswordForm.new_password}
                onChange={(e) =>
                  setChangePasswordForm({
                    ...changePasswordForm,
                    new_password: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                minLength={8}
              />
              <p className="mt-1 text-xs text-gray-500">
                Must be at least 8 characters long
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                value={changePasswordForm.confirm_password}
                onChange={(e) =>
                  setChangePasswordForm({
                    ...changePasswordForm,
                    confirm_password: e.target.value,
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Update Password
            </button>
          </form>
        </div>

        {/* System Information */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            System Information
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Platform</span>
              <span className="font-medium text-gray-900">
                Campus Portal v1.0
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Backend</span>
              <span className="font-medium text-gray-900">Django 5.2.8</span>
            </div>
            <div className="flex justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600">Frontend</span>
              <span className="font-medium text-gray-900">Next.js 16.0</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-gray-600">Database</span>
              <span className="font-medium text-gray-900">PostgreSQL</span>
            </div>
          </div>
        </div>

        {/* System Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            System Actions
          </h2>
          <div className="space-y-3">
            <button
              onClick={() => {
                if (
                  confirm(
                    "Clear all cache? This may temporarily slow down the system."
                  )
                ) {
                  alert("Cache clearing would be implemented with backend API");
                }
              }}
              className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors border border-gray-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Clear System Cache</div>
                  <div className="text-xs text-gray-500">
                    Clear all cached data to improve performance
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>

            <button
              onClick={() => {
                router.push("/super-admin/users");
              }}
              className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors border border-gray-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Manage Users</div>
                  <div className="text-xs text-gray-500">
                    View and manage all system users
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>

            <button
              onClick={() => {
                if (
                  confirm(
                    "Export system logs? This will generate a downloadable file."
                  )
                ) {
                  alert("Log export would be implemented with backend API");
                }
              }}
              className="w-full px-4 py-3 text-left text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors border border-gray-300"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Export System Logs</div>
                  <div className="text-xs text-gray-500">
                    Download system activity logs
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 mt-6">
          <h2 className="text-lg font-semibold text-red-900 mb-4">
            Danger Zone
          </h2>
          <p className="text-sm text-red-700 mb-4">
            These actions are irreversible. Please be certain before proceeding.
          </p>
          <button
            onClick={() => {
              if (
                confirm(
                  "Are you absolutely sure you want to reset the entire database? ALL DATA WILL BE LOST!"
                )
              ) {
                if (
                  confirm(
                    "This action CANNOT be undone! Type 'RESET' in the next prompt to confirm."
                  )
                ) {
                  const confirmation = prompt(
                    "Type 'RESET' to confirm database reset:"
                  );
                  if (confirmation === "RESET") {
                    alert(
                      "Database reset would be implemented with backend API and proper authentication"
                    );
                  }
                }
              }
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Reset Database
          </button>
        </div>
      </main>
    </div>
  );
}
