"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { authAPI } from "../utils/api";
import { authUtils } from "../utils/walletMessage";
import { useWalletContext } from "../contexts/WalletContext";
import { ChainType } from "../types/wallet";
import BottomNavigation from "../components/dashboard/BottomNavigation";

interface User {
  id: string;
  wallet_address?: string;
  wallet_chain?: string;
  is_custodial: boolean;
  created_at: string;
}

export default function SettingsPage() {
  const { signOut } = useWalletContext();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    // Check authentication
    if (!authUtils.isAuthenticated()) {
      window.location.href = "/auth/signin";
      return;
    }

    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      setUser(response as any as User);
    } catch (error) {
      console.error("Failed to fetch user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);

    // Clear local storage
    localStorage.removeItem("jwt_token");

    // Disconnect wallet if connected
    try {
      if (user?.wallet_chain) {
        const chainType = user.wallet_chain.toLowerCase();
        if (chainType === "near") {
          await signOut({ id: ChainType.Near });
        } else if (chainType === "ethereum" || chainType === "evm") {
          await signOut({ id: ChainType.EVM });
        } else if (chainType === "solana") {
          await signOut({ id: ChainType.Solana });
        }
      }
    } catch (walletError) {
      console.error("Wallet disconnect failed:", walletError);
    }

    // Redirect to home
    window.location.href = "/";
  };

  const formatAddress = (address: string) => {
    if (!address) return "";
    if (address.length <= 20) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getWalletDisplayName = () => {
    if (!user?.wallet_address) return "No wallet connected";

    // If it's a NEAR account (ends with .near)
    if (user.wallet_address.endsWith(".near")) {
      return user.wallet_address;
    }

    // For other chains, show formatted address
    return formatAddress(user.wallet_address);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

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
            <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6">
        <div className="max-w-md mx-auto space-y-6">
          {/* Account Section */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Account
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  User ID
                </label>
                <div className="text-sm text-gray-600 font-mono bg-gray-50 p-2 rounded">
                  {user?.id}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Wallet
                </label>
                <div className="text-sm text-gray-900">
                  {getWalletDisplayName()}
                </div>
                <div className="text-xs text-gray-500">
                  {user?.wallet_chain?.toUpperCase()} •{" "}
                  {user?.is_custodial ? "Custodial" : "External"}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Member Since
                </label>
                <div className="text-sm text-gray-600">
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : "Unknown"}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h2>

            <div className="space-y-3">
              <Link
                href="/claim"
                className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600">🎁</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      Check for Gifts
                    </div>
                    <div className="text-sm text-gray-500">
                      Find pending gifts by handle
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>

              <Link
                href="/send"
                className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600">💸</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Send Gift</div>
                    <div className="text-sm text-gray-500">
                      Send crypto to social handles
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>

              <Link
                href="/deposit"
                className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600">💰</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Add Funds</div>
                    <div className="text-sm text-gray-500">
                      Deposit to intent balance
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </Link>
            </div>
          </div>

          {/* Support Section */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Support
            </h2>

            <div className="space-y-3">
              <button className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg transition-colors text-left">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-orange-600">❓</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Help & FAQ</div>
                    <div className="text-sm text-gray-500">
                      Get answers to common questions
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>

              <button className="flex items-center justify-between w-full p-3 hover:bg-gray-50 rounded-lg transition-colors text-left">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600">💬</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      Contact Support
                    </div>
                    <div className="text-sm text-gray-500">
                      Get help from our team
                    </div>
                  </div>
                </div>
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-white rounded-lg shadow-sm border border-red-200 p-4">
            <h2 className="text-lg font-semibold text-red-900 mb-4">
              Account Actions
            </h2>

            <button
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="w-full flex items-center justify-center space-x-2 p-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoggingOut ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing Out...</span>
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  <span>Sign Out</span>
                </>
              )}
            </button>

            <p className="text-xs text-gray-500 mt-2 text-center">
              This will disconnect your wallet and clear all local data
            </p>
          </div>

          {/* App Info */}
          <div className="text-center text-xs text-gray-400 space-y-1">
            <div>ReplyCash v1.0.0</div>
            <div>Made with ❤️ for the crypto community</div>
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  );
}
