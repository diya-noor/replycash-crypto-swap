"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { ArrowLeft, Wallet, Users } from "lucide-react";
import ConnectWallet from "../../components/auth/ConnectWallet";
import { authUtils } from "../../utils/walletMessage";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export default function SignIn() {
  const [authMethod, setAuthMethod] = useState<"wallet" | "social">("wallet");

  // Redirect to dashboard if user is already authenticated
  useEffect(() => {
    if (authUtils.isAuthenticated()) {
      window.location.href = "/dashboard";
    }
  }, []);

  return (
    <div className="min-h-screen font-sans bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center py-10 px-4">
      <div className="max-w-md w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center space-x-2 mb-6">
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
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back
          </h1>
          <p className="text-gray-600">Sign in to start gifting crypto</p>
        </div>

        {/* Auth Content */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">
              {authMethod === "wallet" ? "Connect Your Wallet" : "Social Login"}
            </CardTitle>
            <CardDescription>
              {authMethod === "wallet"
                ? "Choose your preferred wallet to get started"
                : "Sign in with your social media account"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Auth Method Toggle */}
            <Tabs
              value={authMethod}
              onValueChange={(value) =>
                setAuthMethod(value as "wallet" | "social")
              }
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="wallet" className="flex items-center gap-2">
                  <Wallet className="w-4 h-4" />
                  Crypto Wallet
                </TabsTrigger>
                <TabsTrigger value="social" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  Social Login
                </TabsTrigger>
              </TabsList>
              <TabsContent value={authMethod} className="mt-6">
                <ConnectWallet mode={authMethod} />
              </TabsContent>
            </Tabs>

            {/* Terms */}
            <div className="text-center">
              <p className="text-xs text-gray-500">
                By signing in, you agree to our{" "}
                <Link href="/terms" className="text-blue-600 hover:underline">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-blue-600 hover:underline">
                  Privacy Policy
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Back to Home */}
        <div className="text-center mt-6">
          <Link href="/" className="text-gray-600 hover:text-gray-900 text-sm">
            <Button variant="ghost">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back to home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
