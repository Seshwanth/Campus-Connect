"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function VerifyClubAdminPage() {
  const params = useParams();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [message, setMessage] = useState("");
  const [errorDetails, setErrorDetails] = useState("");

  useEffect(() => {
    if (params.token) {
      verifyToken(params.token as string);
    }
  }, [params.token]);

  const verifyToken = async (token: string) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/users/club-admin-requests/verify/${token}/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setStatus("success");
        setMessage(data.message || "Email verified successfully!");
      } else {
        setStatus("error");
        setErrorDetails(data.error || data.detail || "Verification failed");
      }
    } catch (error) {
      setStatus("error");
      setErrorDetails(
        "Failed to connect to the server. Please try again later."
      );
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-600">Verifying your request...</p>
        </div>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          {/* Success Icon */}
          <div className="text-center mb-8">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <svg
                className="h-10 w-10 text-green-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Email Verified!
            </h1>
            <p className="text-gray-600">{message}</p>
          </div>

          {/* Info Card */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-3">What's next?</h2>
            <p className="text-sm text-gray-600 mb-4">
              The club admin request has been email verified. A super
              administrator will now review the request and either approve or
              reject it.
            </p>
            <p className="text-sm text-gray-600">
              The applicant will receive an email notification once a decision
              has been made.
            </p>
          </div>

          {/* Action */}
          <Link
            href="/"
            className="block text-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  // Error state
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Error Icon */}
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
            <svg
              className="h-10 w-10 text-red-600"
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
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Verification Failed
          </h1>
          <p className="text-gray-600">Unable to verify this request</p>
        </div>

        {/* Error Details */}
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-red-700">{errorDetails}</p>
        </div>

        {/* Possible Reasons */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-3">
            Possible reasons:
          </h2>
          <ul className="text-sm text-gray-600 space-y-2 list-disc list-inside">
            <li>The verification link has expired</li>
            <li>The request has already been verified</li>
            <li>The link is invalid or has been tampered with</li>
            <li>The request may have been cancelled</li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col space-y-3">
          <Link
            href="/contact"
            className="block text-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            Contact Support
          </Link>
          <Link
            href="/"
            className="block text-center px-6 py-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
