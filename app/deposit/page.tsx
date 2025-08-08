"use client";

import Link from "next/link";
import { useState } from "react";
import BottomNavigation from "../components/dashboard/BottomNavigation";
import DepositWidget from "../components/deposit/DepositWidget";

export default function DepositPage() {
  const [showDepositModal, setShowDepositModal] = useState(false);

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
            <h1 className="text-xl font-semibold text-gray-900">Deposit</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-8">
        <div className="text-center">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-blue-600"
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
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Deposit Funds
          </h2>
          <p className="text-gray-600 mb-8 max-w-md mx-auto">
            Add funds to your intent balance to start sending crypto gifts.
            Choose between active deposits (from your wallet) or passive
            deposits (via deposit address).
          </p>

          {/* Quick Start Button */}
          <button
            onClick={() => setShowDepositModal(true)}
            className="w-full max-w-sm py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-lg transition-colors mb-8"
          >
            Start Deposit
          </button>

          {/* Deposit Methods Info */}
          <div className="space-y-4 max-w-md mx-auto">
            <div className="p-4 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <span className="text-green-600">⚡</span>
                </div>
                <span className="font-medium text-gray-900">
                  Active Deposit
                </span>
              </div>
              <p className="text-sm text-gray-600 text-left">
                Deposit directly from your connected wallet with instant
                processing
              </p>
            </div>

            <div className="p-4 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600">📍</span>
                </div>
                <span className="font-medium text-gray-900">
                  Passive Deposit
                </span>
              </div>
              <p className="text-sm text-gray-600 text-left">
                Get a deposit address to send funds from any wallet or exchange
              </p>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-4 mt-8">
            <div className="flex items-start space-x-3">
              <div className="w-5 h-5 text-blue-500 mt-0.5">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="text-left">
                <h4 className="text-sm font-medium text-blue-900 mb-1">
                  How deposits work
                </h4>
                <p className="text-sm text-blue-700">
                  Your deposited funds go to your "Intent Balance" which is used
                  for sending gifts. This keeps your main wallet funds separate
                  and secure.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">
                Deposit Funds
              </h3>
              <button
                onClick={() => setShowDepositModal(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-6">
              <DepositWidget />
            </div>
          </div>
        </div>
      )}

      <BottomNavigation />
    </div>
  );
}
