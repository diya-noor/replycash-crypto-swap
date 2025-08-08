"use client";

import { useState } from "react";

interface DepositResult {
  success: boolean;
  transaction_hash?: string;
  deposit_address?: string;
  amount?: number;
  currency?: string;
  method?: "active" | "passive";
  chain?: string;
}

interface DepositResultProps {
  result: DepositResult | null;
  onRestart: () => void;
}

export default function DepositResult({
  result,
  onRestart,
}: DepositResultProps) {
  const [copied, setCopied] = useState(false);

  if (!result) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No deposit result to display</p>
      </div>
    );
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const truncateHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-8)}`;
  };

  const shortenText = (text: string, maxLength: number = 40) => {
    if (text.length <= maxLength) return text;
    return `${text.slice(0, maxLength - 3)}...`;
  };

  if (result.success) {
    return (
      <div className="space-y-6">
        {/* Success Header */}
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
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
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {result.method === "active"
              ? "Deposit Successful!"
              : "Deposit Address Ready!"}
          </h3>
          <p className="text-gray-600">
            {result.method === "active"
              ? "Your funds have been deposited to your intent balance"
              : "Your deposit address has been generated and is ready to use"}
          </p>
        </div>

        {/* Deposit Details */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-3">
          <h4 className="font-medium text-gray-900">Deposit Details</h4>

          {result.method === "active" && result.amount && result.currency && (
            <div className="flex justify-between">
              <span className="text-gray-600">Amount:</span>
              <span className="font-medium text-gray-900">
                {result.amount} {result.currency}
              </span>
            </div>
          )}

          {result.currency && (
            <div className="flex justify-between">
              <span className="text-gray-600">Token:</span>
              <span className="font-medium text-gray-900">
                {result.currency}
              </span>
            </div>
          )}

          {result.chain && (
            <div className="flex justify-between">
              <span className="text-gray-600">Network:</span>
              <span className="font-medium text-gray-900 capitalize">
                {result.chain}
              </span>
            </div>
          )}

          <div className="flex justify-between">
            <span className="text-gray-600">Method:</span>
            <span className="font-medium text-gray-900 capitalize">
              {result.method} Deposit
            </span>
          </div>

          {result.transaction_hash && (
            <div className="space-y-2">
              <span className="text-gray-600">Transaction Hash:</span>
              <div className="flex items-center justify-between bg-white p-3 rounded border">
                <span className="font-mono text-sm text-gray-900">
                  {truncateHash(result.transaction_hash)}
                </span>
                <button
                  onClick={() => handleCopy(result.transaction_hash!)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {copied ? (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}

          {result.deposit_address && (
            <div className="space-y-2">
              <span className="text-gray-600">Deposit Address:</span>
              <div className="flex items-center justify-between bg-white p-3 rounded border">
                <span className="font-mono text-sm text-gray-900">
                  {shortenText(result.deposit_address)}
                </span>
                <button
                  onClick={() => handleCopy(result.deposit_address!)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {copied ? (
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Next Steps */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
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
                What's Next?
              </h4>
              {result.method === "active" ? (
                <p className="text-sm text-blue-700">
                  Your funds are now available in your intent balance. You can
                  start sending crypto gifts to your friends on social media!
                </p>
              ) : (
                <div className="text-sm text-blue-700 space-y-1">
                  <p>
                    • Send {result.currency} to the deposit address from any
                    wallet
                  </p>
                  <p>
                    • Funds will appear in your intent balance after network
                    confirmation
                  </p>
                  <p>• This address can be reused for future deposits</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <button
            onClick={onRestart}
            className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
          >
            Make Another Deposit
          </button>
          <button
            onClick={() => (window.location.href = "/dashboard")}
            className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // Error state
  return (
    <div className="space-y-6">
      {/* Error Header */}
      <div className="text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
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
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          Deposit Failed
        </h3>
        <p className="text-gray-600">
          There was an issue processing your deposit. Please try again.
        </p>
      </div>

      {/* Error Details */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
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
            <h4 className="text-sm font-medium text-red-900 mb-1">
              What went wrong?
            </h4>
            <p className="text-sm text-red-700">
              The deposit transaction could not be completed. This might be due
              to network issues, insufficient gas fees, or transaction
              rejection.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button
          onClick={onRestart}
          className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
        >
          Try Again
        </button>
        <button
          onClick={() => (window.location.href = "/dashboard")}
          className="flex-1 py-3 px-4 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-medium transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
}
