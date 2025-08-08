"use client";

import { useState } from "react";
import Link from "next/link";
import { claimAPI } from "../utils/api";
import BottomNavigation from "../components/dashboard/BottomNavigation";

interface Platform {
  id: string;
  name: string;
  icon: string;
  placeholder: string;
  validation: RegExp;
  enabled: boolean;
}

interface Gift {
  id: string;
  platform: string;
  platform_handle: string;
  amount: number;
  currency: string;
  message?: string;
  status: string;
  claim_link: string;
  created_at: string;
}

export default function ClaimPage() {
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(
    null,
  );
  const [handle, setHandle] = useState("");
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Supported platforms
  const platforms: Platform[] = [
    {
      id: "twitter",
      name: "Twitter",
      icon: "/icons/twitter.svg",
      placeholder: "@username or username",
      validation: /^@?[A-Za-z0-9_]{1,15}$/,
      enabled: true,
    },
    {
      id: "instagram",
      name: "Instagram",
      icon: "/icons/instagram.svg",
      placeholder: "@username or username",
      validation: /^@?[A-Za-z0-9_.]{1,30}$/,
      enabled: false,
    },
    {
      id: "discord",
      name: "Discord",
      icon: "/icons/discord.svg",
      placeholder: "username#1234 or @username",
      validation: /^.{2,32}#[0-9]{4}$|^@?[A-Za-z0-9_.]{2,32}$/,
      enabled: false,
    },
  ];

  const handleSearch = async () => {
    if (!selectedPlatform || !handle.trim()) {
      setError("Please select a platform and enter a handle");
      return;
    }

    // Clean handle (remove @ if present)
    const cleanHandle = handle.trim().startsWith("@")
      ? handle.trim().slice(1)
      : handle.trim();

    // Validate handle format
    if (!selectedPlatform.validation.test(cleanHandle)) {
      setError(`Invalid ${selectedPlatform.name} handle format`);
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      // Check for pending gifts for this handle
      const response = (await claimAPI.checkGiftsForHandle(
        selectedPlatform.id,
        cleanHandle,
      )) as any;
      setGifts(response.gifts || []);
    } catch (err: any) {
      console.error("Failed to check gifts:", err);
      setError(err.message || "Failed to check for pending gifts");
      setGifts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimGift = (claimLink: string) => {
    // Navigate to specific gift claim page
    window.location.href = claimLink;
  };

  const formatAmount = (amount: number, currency: string) => {
    return `${amount} ${currency}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Link
              href="/dashboard"
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <h1 className="text-xl font-semibold text-gray-900">Claim Gifts</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-8">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Check for Gifts
            </h2>
            <p className="text-gray-600">
              Enter your social media handle to check for pending crypto gifts
            </p>
          </div>

          {/* Platform Selection */}
          <div className="space-y-4 mb-6">
            <label className="block text-sm font-medium text-gray-700">
              Select Platform
            </label>
            <div className="space-y-2">
              {platforms.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() =>
                    platform.enabled && setSelectedPlatform(platform)
                  }
                  disabled={!platform.enabled}
                  className={`w-full p-3 border rounded-lg text-left transition-all ${
                    selectedPlatform?.id === platform.id
                      ? "border-blue-500 bg-blue-50"
                      : platform.enabled
                        ? "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        : "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img
                        src={platform.icon}
                        alt={platform.name}
                        className="w-8 h-8"
                      />
                      <div>
                        <div className="font-medium text-gray-900">
                          {platform.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          Check for gifts on {platform.name}
                        </div>
                      </div>
                    </div>
                    {!platform.enabled && (
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        Coming Soon
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Handle Input */}
          {selectedPlatform && (
            <div className="space-y-4 mb-6">
              <label className="block text-sm font-medium text-gray-700">
                Your {selectedPlatform.name} Handle
              </label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder={selectedPlatform.placeholder}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          )}

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={!selectedPlatform || !handle.trim() || isLoading}
            className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed mb-6"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Checking for gifts...</span>
              </div>
            ) : (
              "Check for Gifts"
            )}
          </button>

          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-sm text-red-700">{error}</p>
                  <button
                    onClick={() => setError(null)}
                    className="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Results */}
          {hasSearched && !isLoading && (
            <div className="space-y-4">
              {gifts.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No Gifts Found
                  </h3>
                  <p className="text-gray-500">
                    No pending gifts found for @{handle} on{" "}
                    {selectedPlatform?.name}
                  </p>
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Pending Gifts ({gifts.length})
                  </h3>
                  <div className="space-y-3">
                    {gifts.map((gift) => (
                      <div
                        key={gift.id}
                        className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                              <span className="text-green-600 text-xl">💝</span>
                            </div>
                            <div>
                              <div className="font-medium text-gray-900">
                                {formatAmount(gift.amount, gift.currency)}
                              </div>
                              <div className="text-sm text-gray-500">
                                Sent {formatDate(gift.created_at)}
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => handleClaimGift(gift.claim_link)}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
                          >
                            Claim Gift
                          </button>
                        </div>

                        {gift.message && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <div className="text-sm text-gray-600 italic">
                              "{gift.message}"
                            </div>
                          </div>
                        )}

                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="text-gray-500">
                            To: @{gift.platform_handle} on{" "}
                            {selectedPlatform?.name}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              gift.status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-green-100 text-green-800"
                            }`}
                          >
                            {gift.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Help Section */}
          <div className="mt-8 bg-blue-50 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-medium text-blue-900 mb-1">
                  How it works
                </h4>
                <div className="text-sm text-blue-700 space-y-1">
                  <p>
                    • Enter your social media handle to check for pending gifts
                  </p>
                  <p>
                    • Click "Claim Gift" to verify your account and claim the
                    crypto
                  </p>
                  <p>
                    • Once verified, future gifts will be automatically added to
                    your balance
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
