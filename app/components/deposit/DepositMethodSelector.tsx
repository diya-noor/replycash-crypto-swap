"use client";

import { useState } from "react";

export type DepositMethod = "active" | "passive";

interface DepositRoute {
  active_deposit: boolean;
  passive_deposit: boolean;
}

interface UserProfile {
  id: string;
  wallet_address?: string;
  wallet_chain?: string;
  is_custodial: boolean;
  auth_method?: "wallet" | "oauth";
}

interface DepositMethodSelectorProps {
  onMethodSelect: (method: DepositMethod) => void;
  depositRoutes: DepositRoute | null;
  isWalletConnected: boolean;
  isLoading: boolean;
  userProfile?: UserProfile | null;
  isOAuthUser?: boolean;
}

export default function DepositMethodSelector({
  onMethodSelect,
  depositRoutes,
  isWalletConnected,
  isLoading,
  userProfile,
  isOAuthUser = false,
}: DepositMethodSelectorProps) {
  const [selectedMethod, setSelectedMethod] = useState<DepositMethod | null>(
    null,
  );

  const handleMethodSelect = (method: DepositMethod) => {
    setSelectedMethod(method);
    onMethodSelect(method);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Choose Deposit Method
          </h3>
          <p className="text-gray-600">Checking available deposit options...</p>
        </div>
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="p-4 border border-gray-200 rounded-lg animate-pulse"
            >
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-32 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-48"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const canUseActive =
    isWalletConnected && depositRoutes?.active_deposit && !isOAuthUser;
  const canUsePassive = depositRoutes?.passive_deposit !== false; // Default to true if not specified

  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Choose Deposit Method
        </h3>
        <p className="text-gray-600">
          {isOAuthUser
            ? "Passive deposit available for your account"
            : "Select how you'd like to deposit funds to your intent balance"}
        </p>
      </div>

      {/* OAuth User Notice */}
      {isOAuthUser && (
        <div className="bg-blue-50 rounded-lg p-4 mb-6">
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
                Social Login Account
              </h4>
              <p className="text-sm text-blue-700">
                Since you signed in with social media, you can only use passive
                deposits. To enable active deposits, connect a crypto wallet to
                your account.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {/* Active Deposit */}
        <button
          onClick={() => handleMethodSelect("active")}
          disabled={!canUseActive}
          className={`w-full p-4 border rounded-lg text-left transition-all ${
            canUseActive
              ? "border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer"
              : "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
          }`}
        >
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                canUseActive ? "bg-green-100" : "bg-gray-100"
              }`}
            >
              <span
                className={`text-2xl ${canUseActive ? "text-green-600" : "text-gray-400"}`}
              >
                ⚡
              </span>
            </div>
            <div className="flex-1">
              <div className="flex items-center space-x-2">
                <h4 className="font-medium text-gray-900">Active Deposit</h4>
                {canUseActive && !isOAuthUser && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                    Recommended
                  </span>
                )}
                {isOAuthUser && (
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                    Requires Wallet
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600 mt-1">
                {isOAuthUser
                  ? "Connect a crypto wallet to use this feature"
                  : "Deposit directly from your connected wallet with instant processing"}
              </p>
              {!canUseActive && !isOAuthUser && (
                <p className="text-xs text-gray-500 mt-1">
                  {!isWalletConnected
                    ? "Connect your wallet to use this method"
                    : "Not available for your wallet type"}
                </p>
              )}
            </div>
            <div className="flex items-center">
              <svg
                className={`w-5 h-5 ${canUseActive ? "text-gray-400" : "text-gray-300"}`}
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
            </div>
          </div>
        </button>

        {/* Passive Deposit */}
        <button
          onClick={() => handleMethodSelect("passive")}
          disabled={!canUsePassive}
          className={`w-full p-4 border rounded-lg text-left transition-all ${
            canUsePassive
              ? "border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer"
              : "border-gray-200 bg-gray-50 cursor-not-allowed opacity-60"
          }`}
        >
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                canUsePassive ? "bg-blue-100" : "bg-gray-100"
              }`}
            >
              <span
                className={`text-2xl ${canUsePassive ? "text-blue-600" : "text-gray-400"}`}
              >
                📍
              </span>
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900">Passive Deposit</h4>
              <p className="text-sm text-gray-600 mt-1">
                Get a deposit address to send funds from any wallet or exchange
              </p>
              {!canUsePassive && (
                <p className="text-xs text-gray-500 mt-1">
                  Currently unavailable
                </p>
              )}
            </div>
            <div className="flex items-center">
              <svg
                className={`w-5 h-5 ${canUsePassive ? "text-gray-400" : "text-gray-300"}`}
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
            </div>
          </div>
        </button>
      </div>

      {/* Wallet Connection Prompt - Only show for non-OAuth users */}
      {!isWalletConnected && !isOAuthUser && (
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <div className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-medium text-yellow-900 mb-1">
                Wallet Not Connected
              </h4>
              <p className="text-sm text-yellow-700">
                Connect your wallet to access more deposit options and faster
                processing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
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
              About Intent Balance
            </h4>
            <p className="text-sm text-blue-700">
              Your intent balance is separate from your wallet balance and is
              used specifically for sending crypto gifts. This keeps your main
              funds secure while allowing easy gifting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
