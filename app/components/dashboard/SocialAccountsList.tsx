"use client";

import { useState, useEffect } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { socialAPI } from "../../utils/api";
import { LinkAccountDialog } from "./LinkAccountDialog";
import { Button } from "@/components/ui/button";

interface SocialAccount {
  id: string;
  user_id: string;
  platform: string;
  handle: string;
  verification_method: string;
  verification_status: "verified" | "pending" | "expired";
  verified_at?: string;
  expires_at?: string;
  needs_reverification: boolean;
  profile_picture?: string;
  display_name?: string;
  oauth_state?: string;
  created_at: string;
}

interface SocialAccountsListProps {
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function SocialAccountsList({
  isLoading = false,
  onRefresh,
  isRefreshing = false,
}: SocialAccountsListProps) {
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [isLinking, setIsLinking] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [platformHandle, setPlatformHandle] = useState("");

  // Available platforms for linking
  const availablePlatforms = [
    {
      id: "twitter",
      name: "Twitter",
      icon: "/icons/twitter.svg",
      enabled: true,
      description: "Link your Twitter account",
    },
    {
      id: "instagram",
      name: "Instagram",
      icon: "/icons/instagram.svg",
      enabled: false,
      description: "Coming soon",
    },
    {
      id: "discord",
      name: "Discord",
      icon: "/icons/discord.svg",
      enabled: false,
      description: "Coming soon",
    },
  ];

  useEffect(() => {
    fetchSocialAccounts();
  }, []);

  const fetchSocialAccounts = async () => {
    try {
      setIsLoadingAccounts(true);
      setError(null);
      const response = await socialAPI.getSocialAccounts();
      setAccounts((response as any)?.accounts || []);
    } catch (err: any) {
      console.error("Failed to fetch social accounts:", err);
      setError(err.message || "Failed to load social accounts");
    } finally {
      setIsLoadingAccounts(false);
    }
  };

  const handleSelectPlatform = (platform: string) => {
    if (!availablePlatforms.find((p) => p.id === platform)?.enabled) {
      return;
    }
    setSelectedPlatform(platform);
    setPlatformHandle("");
  };

  const handleLinkAccount = async (platform: string, handle: string) => {
    setIsLinking(true);
    try {
      const response = await socialAPI.linkAccount({
        platform,
        handle: handle.trim(),
        verification_method: "oauth",
      });

      if ((response as any)?.oauth_url) {
        // Redirect to OAuth URL to complete the linking process
        window.location.href = (response as any).oauth_url;
      } else {
        throw new Error(
          "Failed to initiate account linking - no OAuth URL returned",
        );
      }
    } catch (err: any) {
      console.error("Failed to link account:", err);
      setError(err.message || "Failed to link account");
      setIsLinking(false);
    }
  };

  const handleBackToPlatformSelection = () => {
    setSelectedPlatform(null);
    setPlatformHandle("");
    setError(null);
  };

  const handleReverify = async (accountId: string) => {
    try {
      await socialAPI.verifyAccount(accountId);
      // Refresh accounts after verification
      await fetchSocialAccounts();
    } catch (err: any) {
      console.error("Failed to reverify account:", err);
      setError(err.message || "Failed to reverify account");
    }
  };

  const getPlatformIcon = (platform: string) => {
    const platformData = availablePlatforms.find((p) => p.id === platform);
    return platformData?.icon || "/globe.svg";
  };

  const getStatusColor = (status: string, needsReverification: boolean) => {
    if (needsReverification) return "text-orange-600 bg-orange-50";
    switch (status) {
      case "verified":
        return "text-green-600 bg-green-50";
      case "pending":
        return "text-yellow-600 bg-yellow-50";
      case "expired":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusText = (status: string, needsReverification: boolean) => {
    if (needsReverification) return "Needs Reverification";
    switch (status) {
      case "verified":
        return "Verified";
      case "pending":
        return "Pending";
      case "expired":
        return "Expired";
      default:
        return "Unknown";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getLinkedPlatforms = () => {
    return accounts.map((account) => account.platform);
  };

  const getAvailableToLink = () => {
    const linkedPlatforms = getLinkedPlatforms();
    return availablePlatforms.filter(
      (platform) => !linkedPlatforms.includes(platform.id) && platform.enabled,
    );
  };

  const linkedPlatforms = getLinkedPlatforms();

  if (isLoadingAccounts || isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Social Accounts</h3>
        <div className="flex items-center space-x-2">
          {onRefresh && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                onRefresh();
                fetchSocialAccounts();
              }}
              disabled={isRefreshing}
              className="text-gray-400 hover:text-gray-600"
              title="Refresh social accounts"
            >
              <RefreshCw
                className={`w-5 h-5 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </Button>
          )}
          <Button onClick={() => setIsLinkDialogOpen(true)}>
            + Link Account
          </Button>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="text-sm text-red-700">{error}</div>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Linked Accounts */}
      {accounts.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <svg
              className="w-6 h-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
          </div>
          <p className="text-gray-500 mb-2">No linked accounts</p>
          <Button variant="link" onClick={() => setIsLinkDialogOpen(true)}>
            Link your first account
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {accounts.map((account) => (
            <div
              key={account.id}
              className="bg-white rounded-2xl p-4 flex items-center justify-between border border-gray-100 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={getPlatformIcon(account.platform)}
                    alt={account.platform}
                    className="w-10 h-10 rounded-full border border-gray-100"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = "/globe.svg";
                    }}
                  />
                  {account.verification_status === "verified" &&
                    !account.needs_reverification && (
                      <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-0.5">
                        <svg
                          className="w-3 h-3 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    )}
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-gray-900 truncate">
                    {account.display_name || account.handle}
                  </div>
                  <div className="text-sm text-gray-500 flex items-center space-x-1">
                    <span className="truncate">@{account.handle}</span>
                    <span>•</span>
                    <span className="capitalize">{account.platform}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {account.needs_reverification ? (
                  <button
                    onClick={() => handleReverify(account.id)}
                    className="text-xs font-medium text-orange-600 hover:text-orange-700 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-full transition-colors"
                  >
                    Verify
                  </button>
                ) : (
                  <span
                    className={`text-xs font-medium px-3 py-1.5 rounded-full ${getStatusColor(
                      account.verification_status,
                      account.needs_reverification,
                    )}`}
                  >
                    {getStatusText(
                      account.verification_status,
                      account.needs_reverification,
                    )}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Benefits Section */}
      {accounts.length > 0 && (
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <div className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-medium text-green-900 mb-1">
                Account Benefits
              </h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Receive gifts sent to your social handles</li>
                <li>• Auto-claim future gifts without verification</li>
                <li>• Build trust with verified social identity</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Link Account Dialog */}
      <LinkAccountDialog
        open={isLinkDialogOpen}
        onOpenChange={setIsLinkDialogOpen}
        platforms={availablePlatforms}
        linkedPlatforms={linkedPlatforms}
        onLinkAccount={handleLinkAccount}
        isLinking={isLinking}
      />
    </div>
  );
}
