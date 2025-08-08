"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { authUtils } from "./utils/walletMessage";

export default function Home() {
  // Redirect to dashboard if user is already authenticated
  useEffect(() => {
    if (authUtils.isAuthenticated()) {
      window.location.href = "/dashboard";
    }
  }, []);
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 flex items-center justify-center">
              <Image
                src="/logo.svg"
                alt="ReplyCash Logo"
                width={32}
                height={32}
                className="w-8 h-8"
              />
            </div>
            <span className="text-xl font-bold text-gray-900">ReplyCash</span>
          </div>
          <div className="flex items-center space-x-4">
            <Link
              href="/claim"
              className="px-4 py-2 text-green-600 hover:text-green-700 font-medium"
            >
              Claim Gift
            </Link>
            <Link
              href="/auth/signin"
              className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              Sign In
            </Link>
            <Link
              href="/auth/signin"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Column - Text Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  Send <span className="text-blue-600">stablecoins</span> to{" "}
                  <span className="text-blue-600">anyone</span>,
                </h1>
                <h2 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-tight">
                  on <span className="text-blue-600">any platform</span>,
                  without a wallet.
                </h2>
              </div>

              <p className="text-xl text-gray-600 leading-relaxed">
                No more 0x23..11, routing #s, what's your .... etc.. Send $$
                directly to people on the messaging & social apps you already
                have them on.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  href="/auth/signin"
                  className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-lg transition-colors text-center"
                >
                  Start Gifting
                </Link>
                <Link
                  href="/how-it-works"
                  className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 font-semibold text-lg transition-colors text-center"
                >
                  How It Works
                </Link>
              </div>

              {/* Features */}
              <div className="grid sm:grid-cols-3 gap-6 pt-8">
                <div className="text-center">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <span className="text-green-600 text-xl">💰</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Easy Gifting
                  </h3>
                  <p className="text-sm text-gray-600">
                    Send crypto with just a social handle
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <span className="text-blue-600 text-xl">🔗</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Multi-Platform
                  </h3>
                  <p className="text-sm text-gray-600">
                    Works on Twitter, Instagram, Discord
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                    <span className="text-purple-600 text-xl">🚀</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    No Wallet Needed
                  </h3>
                  <p className="text-sm text-gray-600">
                    Recipients claim without setup
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Visual */}
            <div className="relative">
              <div className="relative z-10 bg-white rounded-2xl shadow-2xl p-8">
                {/* Mock Gift Card */}
                <div className="text-center space-y-6">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-green-500 rounded-full mx-auto flex items-center justify-center">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                      <span className="text-2xl">💝</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      You've received a gift!
                    </h3>
                    <p className="text-gray-600 mb-4">@alice sent you</p>
                    <div className="text-4xl font-bold text-green-600 mb-2">
                      $25 USDC
                    </div>
                    <p className="text-sm text-gray-500 italic">
                      "Thanks for the help! 🙏"
                    </p>
                  </div>

                  <button className="w-full py-3 bg-gradient-to-r from-blue-600 to-green-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-green-700 transition-all">
                    Claim Gift
                  </button>

                  <p className="text-xs text-gray-400">
                    Verify your @username to claim
                  </p>
                </div>
              </div>

              {/* Background decoration */}
              <div className="absolute inset-0 bg-gradient-to-br from-blue-200 to-green-200 rounded-2xl transform rotate-3 scale-105 opacity-20"></div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="max-w-4xl mx-auto mt-20 text-center">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">$1M+</div>
              <div className="text-gray-600">Gifts Sent</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">10K+</div>
              <div className="text-gray-600">Happy Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-gray-900 mb-2">3</div>
              <div className="text-gray-600">Supported Platforms</div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 mt-20 border-t border-gray-200">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <div className="w-6 h-6 flex items-center justify-center">
              <Image
                src="/logo.svg"
                alt="ReplyCash Logo"
                width={24}
                height={24}
                className="w-6 h-6"
              />
            </div>
            <span className="text-gray-600">
              © 2024 ReplyCash. All rights reserved.
            </span>
          </div>
          <div className="flex space-x-6">
            <Link href="/privacy" className="text-gray-600 hover:text-gray-900">
              Privacy
            </Link>
            <Link href="/terms" className="text-gray-600 hover:text-gray-900">
              Terms
            </Link>
            <Link href="/support" className="text-gray-600 hover:text-gray-900">
              Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
