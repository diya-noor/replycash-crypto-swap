"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { claimAPI, authAPI } from "../../utils/api";
import { authUtils } from "../../utils/walletMessage";

interface GiftDetails {
  id: string;
  platform: string;
  platform_handle: string;
  amount: number;
  currency: string;
  message?: string;
  status: "pending" | "claimed" | "expired";
  sender_info?: {
    display_name?: string;
    avatar_url?: string;
  };
  created_at: string;
  expires_at?: string;
}

interface ClaimState {
  step:
    | "loading"
    | "details"
    | "auth_required"
    | "verify"
    | "claiming"
    | "success"
    | "error";
  isAuthenticated: boolean;
  needsVerification: boolean;
  verificationMethod?: "oauth" | "code";
}

export default function GiftClaimPage() {
  const params = useParams();
  const giftId = params.giftId as string;

  const [gift, setGift] = useState<GiftDetails | null>(null);
  const [claimState, setClaimState] = useState<ClaimState>({
    step: "loading",
    isAuthenticated: false,
    needsVerification: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const checkAuthAndLoadGift = async () => {
      const isAuth = authUtils.isAuthenticated();
      setClaimState((prev) => ({ ...prev, isAuthenticated: isAuth }));

      // Always load gift details first to show what they're claiming
      await loadGiftDetails();
    };

    checkAuthAndLoadGift();
  }, [giftId]);

  // Check for redirect after authentication
  useEffect(() => {
    const redirectUrl = localStorage.getItem("redirect_after_auth");
    if (redirectUrl && authUtils.isAuthenticated()) {
      localStorage.removeItem("redirect_after_auth");
      // If this is the redirect URL, refresh the page to reload with auth
      if (redirectUrl === window.location.href) {
        window.location.reload();
      }
    }
  }, []);

  const loadGiftDetails = async () => {
    if (!giftId) {
      setError("Invalid gift link");
      setClaimState((prev) => ({ ...prev, step: "error" }));
      return;
    }

    try {
      setClaimState((prev) => ({ ...prev, step: "loading" }));
      const response = (await claimAPI.getGiftDetails(giftId)) as any;

      setGift(response);

      // Check if user is authenticated
      const isAuth = authUtils.isAuthenticated();
      if (!isAuth) {
        setClaimState((prev) => ({
          ...prev,
          step: "auth_required",
          isAuthenticated: false,
        }));
      } else {
        setClaimState((prev) => ({
          ...prev,
          step: "details",
          needsVerification: !response.can_claim_directly,
          isAuthenticated: true,
        }));
      }
    } catch (err: any) {
      console.error("Failed to load gift details:", err);
      setError(err.message || "Failed to load gift details");
      setClaimState((prev) => ({ ...prev, step: "error" }));
    }
  };

  const handleDirectClaim = async () => {
    if (!gift) return;

    // Ensure user is authenticated before direct claiming
    if (!authUtils.isAuthenticated()) {
      setClaimState((prev) => ({ ...prev, step: "auth_required" }));
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      setClaimState((prev) => ({ ...prev, step: "claiming" }));

      const response = (await claimAPI.directClaim(giftId)) as any;

      if (response.success) {
        setClaimState((prev) => ({ ...prev, step: "success" }));
      } else {
        throw new Error(response.error || "Failed to claim gift");
      }
    } catch (err: any) {
      console.error("Direct claim failed:", err);
      setError(err.message || "Failed to claim gift");
      setClaimState((prev) => ({ ...prev, step: "details" }));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInitiateVerification = async () => {
    console.log("no gift ke??", gift);
    if (!gift) return;

    // Ensure user is authenticated before starting verification
    if (!authUtils.isAuthenticated()) {
      console.log("pinky auht");
      setClaimState((prev) => ({ ...prev, step: "auth_required" }));
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const response = (await claimAPI.bulkClaim(
        gift.platform,
        gift.platform_handle,
      )) as any;

      setClaimState((prev) => ({
        ...prev,
        step: "verify",
        verificationMethod: response.verification_method || "oauth",
      }));

      console.log("responsiaaa...", response);

      if (response.oauth_url) {
        // Redirect to OAuth verification
        window.location.href = response.oauth_url;
      }
    } catch (err: any) {
      console.error("Failed to initiate verification:", err);
      setError(err.message || "Failed to start verification");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleVerifyWithCode = async () => {
    if (!gift || !verificationCode.trim()) {
      setError("Please enter the verification code");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const response = (await claimAPI.verifyHandleForClaim(giftId, {
        platform: gift.platform,
        handle: gift.platform_handle,
        verification_code: verificationCode.trim(),
      })) as any;

      if (response.success) {
        // Proceed to claim
        await handleDirectClaim();
      } else {
        throw new Error(response.error || "Verification failed");
      }
    } catch (err: any) {
      console.error("Verification failed:", err);
      setError(err.message || "Verification failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatAmount = (amount: number, currency: string) => {
    return `${amount} ${currency}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getPlatformIcon = (platform: string) => {
    const icons: { [key: string]: string } = {
      twitter: "/icons/twitter.svg",
      instagram: "/icons/instagram.svg",
      discord: "/icons/discord.svg",
    };
    return icons[platform] || "/globe.svg";
  };

  const isGiftExpired = () => {
    if (!gift?.expires_at) return false;
    return new Date(gift.expires_at) < new Date();
  };

  const isGiftClaimed = () => {
    return gift?.status === "claimed";
  };

  const renderStep = () => {
    switch (claimState.step) {
      case "loading":
        return (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading gift details...</p>
          </div>
        );

      case "error":
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Gift Not Found
            </h2>
            <p className="text-gray-600 mb-6">
              {error || "This gift link is invalid or has expired."}
            </p>
            <Link
              href="/claim"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Check for Other Gifts
            </Link>
          </div>
        );

      case "auth_required":
        if (!gift) return null;

        return (
          <div className="space-y-6">
            {/* Gift Preview */}
            <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                  <span className="text-2xl">💝</span>
                </div>
              </div>

              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                You've received a gift!
              </h1>

              <div className="text-4xl font-bold text-green-600 mb-2">
                {formatAmount(gift.amount, gift.currency)}
              </div>

              {gift.message && (
                <p className="text-gray-700 italic mb-4 max-w-sm mx-auto">
                  "{gift.message}"
                </p>
              )}

              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                <img
                  src={getPlatformIcon(gift.platform)}
                  alt={gift.platform}
                  className="w-6 h-6"
                />
                <span>
                  For @{gift.platform_handle} on {gift.platform}
                </span>
              </div>
            </div>

            {/* Authentication Required */}
            <div className="bg-blue-50 rounded-lg p-6 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Sign In to Claim Your Gift
              </h2>
              <p className="text-gray-600 mb-6">
                To claim your {formatAmount(gift.amount, gift.currency)} gift,
                please sign in with your wallet or social account.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    // Store current claim URL for redirect after auth
                    localStorage.setItem(
                      "redirect_after_auth",
                      window.location.href,
                    );
                    window.location.href = "/auth/signin";
                  }}
                  className="block w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors"
                >
                  Sign In to Claim Gift
                </button>

                <Link
                  href="/"
                  className="block w-full py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
                >
                  Back to Home
                </Link>
              </div>
            </div>

            {/* Help Section */}
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5">
                  <svg fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-yellow-900 mb-1">
                    New to ReplyCash?
                  </h4>
                  <p className="text-sm text-yellow-800">
                    No worries! You can sign in with your {gift.platform}{" "}
                    account or connect a crypto wallet. After signing in, you'll
                    be able to claim this gift and send gifts to others.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case "details":
        if (!gift) return null;

        if (isGiftClaimed()) {
          return (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Gift Already Claimed
              </h2>
              <p className="text-gray-600 mb-6">
                This gift has already been claimed.
              </p>
              <Link
                href="/claim"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Check for Other Gifts
              </Link>
            </div>
          );
        }

        if (isGiftExpired()) {
          return (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg
                  className="w-8 h-8 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Gift Expired
              </h2>
              <p className="text-gray-600 mb-6">
                This gift has expired and can no longer be claimed.
              </p>
              <Link
                href="/claim"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Check for Other Gifts
              </Link>
            </div>
          );
        }

        return (
          <div className="space-y-6">
            {/* Gift Display */}
            <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-green-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                  <span className="text-2xl">💝</span>
                </div>
              </div>

              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                You've received a gift!
              </h1>

              {gift.sender_info?.display_name && (
                <p className="text-gray-600 mb-4">
                  From {gift.sender_info.display_name}
                </p>
              )}

              <div className="text-4xl font-bold text-green-600 mb-2">
                {formatAmount(gift.amount, gift.currency)}
              </div>

              {gift.message && (
                <p className="text-gray-700 italic mb-4 max-w-sm mx-auto">
                  "{gift.message}"
                </p>
              )}

              <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                <img
                  src={getPlatformIcon(gift.platform)}
                  alt={gift.platform}
                  className="w-6 h-6"
                />
                <span>
                  For @{gift.platform_handle} on {gift.platform}
                </span>
              </div>
            </div>

            {/* Gift Details */}
            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
              <h3 className="font-medium text-gray-900">Gift Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">
                    {formatAmount(gift.amount, gift.currency)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">To:</span>
                  <span className="font-medium">@{gift.platform_handle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform:</span>
                  <span className="font-medium capitalize">
                    {gift.platform}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sent:</span>
                  <span className="font-medium">
                    {formatDate(gift.created_at)}
                  </span>
                </div>
                {gift.expires_at && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Expires:</span>
                    <span className="font-medium">
                      {formatDate(gift.expires_at)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {!claimState.needsVerification ? (
                <button
                  onClick={handleDirectClaim}
                  disabled={isProcessing}
                  className="w-full py-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-semibold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? "Claiming..." : "Claim Gift"}
                </button>
              ) : (
                <button
                  onClick={handleInitiateVerification}
                  disabled={isProcessing}
                  className="w-full py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing
                    ? "Starting..."
                    : `Verify @${gift.platform_handle} & Claim`}
                </button>
              )}

              <Link
                href="/claim"
                className="block w-full py-3 text-center border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Check for Other Gifts
              </Link>
            </div>

            {/* Help Text */}
            <div className="bg-blue-50 rounded-lg p-4">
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
                    How to claim
                  </h4>
                  <p className="text-sm text-blue-700">
                    {claimState.needsVerification
                      ? `You'll need to verify that you own the @${gift.platform_handle} ${gift.platform} account before claiming this gift.`
                      : "Click the claim button above to add this gift to your balance."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case "verify":
        if (!gift) return null;

        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <img
                  src={getPlatformIcon(gift.platform)}
                  alt={gift.platform}
                  className="w-8 h-8"
                />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Verify Your {gift.platform} Account
              </h2>
              <p className="text-gray-600 mb-6">
                Confirm that you own @{gift.platform_handle} to claim your{" "}
                {formatAmount(gift.amount, gift.currency)} gift
              </p>
            </div>

            {claimState.verificationMethod === "code" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Verification Code
                  </label>
                  <input
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    placeholder="Enter verification code"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <button
                  onClick={handleVerifyWithCode}
                  disabled={isProcessing || !verificationCode.trim()}
                  className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isProcessing ? "Verifying..." : "Verify & Claim"}
                </button>
              </div>
            )}

            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="text-sm text-yellow-800">
                <strong>Note:</strong> If verification is taking too long, you
                can try again or contact support for assistance.
              </div>
            </div>
          </div>
        );

      case "claiming":
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Claiming Your Gift
            </h2>
            <p className="text-gray-600">
              Please wait while we process your claim...
            </p>
          </div>
        );

      case "success":
        if (!gift) return null;

        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Gift Claimed Successfully! 🎉
            </h2>
            <p className="text-gray-600 mb-2">
              {formatAmount(gift.amount, gift.currency)} has been added to your
              balance
            </p>
            <p className="text-sm text-gray-500 mb-8">
              You can now use these funds to send gifts to others!
            </p>

            <div className="space-y-3">
              <Link
                href="/dashboard"
                className="block w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors text-center"
              >
                Go to Dashboard
              </Link>
              <Link
                href="/send"
                className="block w-full py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors text-center"
              >
                Send a Gift
              </Link>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 pt-12 pb-6 border-b border-gray-200">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <Link
            href="/"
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
          <h1 className="text-xl font-semibold text-gray-900">Gift Claim</h1>
          <div className="w-10"></div> {/* Spacer for centering */}
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-8">
        <div className="max-w-md mx-auto">
          {/* Error Display */}
          {error && claimState.step !== "error" && (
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

          {/* Step Content */}
          {renderStep()}
        </div>
      </div>
    </div>
  );
}
