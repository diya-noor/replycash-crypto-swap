"use client";

import { useState } from "react";
import {
  CheckCircle,
  Loader2,
  X,
  ChevronRight,
  Info,
  Twitter,
  MessageCircle,
  Image as ImageIcon,
  AlertCircle,
  Instagram,
} from "lucide-react";
import { useWalletAuth } from "../../hooks/useWalletAuth";
import { useConnectWallet } from "../../hooks/useConnectWallet";
import { useTwitterAuth } from "../../hooks/useTwitterAuth";
import { ChainType } from "../../types/wallet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

interface ConnectWalletProps {
  mode?: "wallet" | "social";
}

export default function ConnectWallet({ mode = "wallet" }: ConnectWalletProps) {
  const {
    state: authState,
    authenticateWallet,
    disconnect,
    clearError,
  } = useWalletAuth();
  const { connectors, state: walletState } = useConnectWallet();
  const {
    initiateTwitterAuth,
    isLoading: twitterLoading,
    error: twitterError,
  } = useTwitterAuth();

  const [selectedWallet, setSelectedWallet] = useState<string | null>(null);

  const handleWalletAuth = async (walletId: string, chainType: ChainType) => {
    setSelectedWallet(walletId);
    clearError();

    try {
      // Find the connector for EVM wallets
      const connector = connectors.find((c) => c.id === walletId)?.connector;

      // Start the authentication process
      const success = await authenticateWallet(chainType, connector);
      if (success) {
        // Authentication completed successfully
        console.log(
          "Authentication successful, component will handle redirect"
        );
      }
    } catch (error) {
      console.error("Wallet authentication failed:", error);
    } finally {
      setSelectedWallet(null);
    }
  };

  const handleTwitterAuth = async () => {
    setSelectedWallet("twitter");
    try {
      await initiateTwitterAuth();
    } catch (error) {
      console.error("Twitter authentication failed:", error);
    } finally {
      setSelectedWallet(null);
    }
  };

  const handleDisconnect = async () => {
    await disconnect();
  };

  const isLoading =
    authState.isConnecting || authState.isAuthenticating || twitterLoading;
  const error = authState.error || twitterError;

  // Get step description
  const getStepDescription = () => {
    switch (authState.step) {
      case "connecting":
        return "Connecting to wallet...";
      case "signing":
        return "Please sign the message in your wallet";
      case "authenticating":
        return "Verifying signature...";
      case "complete":
        return "Authentication successful!";
      default:
        return "";
    }
  };

  // Get detailed step instructions
  const getStepInstructions = () => {
    switch (authState.step) {
      case "connecting":
        return "Opening wallet connection modal...";
      case "signing":
        return "Check your wallet for a signature request and approve it";
      case "authenticating":
        return "Please wait while we verify your signature";
      case "complete":
        return "You can now access all features";
      default:
        return "";
    }
  };

  // If authenticated, show success state and redirect
  if (authState.isAuthenticated && authState.step === "complete") {
    // Check for stored redirect URL
    const redirectUrl = localStorage.getItem("redirect_after_auth");

    // Auto redirect after showing success message
    setTimeout(() => {
      if (redirectUrl) {
        localStorage.removeItem("redirect_after_auth");
        window.location.href = redirectUrl;
      } else {
        window.location.href = "/dashboard";
      }
    }, 2000);

    return (
      <div className="space-y-4">
        <Card className="border-green-200 bg-green-50">
          <CardContent className="px-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="font-medium text-green-900">
                    Authentication Complete
                  </div>
                  <div className="text-sm text-green-700">
                    {walletState.address && walletState.address.length > 20
                      ? `${walletState.address.slice(
                          0,
                          6
                        )}...${walletState.address.slice(-4)}`
                      : walletState.address}
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <Badge variant="secondary" className="text-xs capitalize">
                      {walletState.chainType}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {walletState.network}
                    </Badge>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleDisconnect}
                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                Disconnect
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-3">
          <Button
            onClick={() => {
              const redirectUrl = localStorage.getItem("redirect_after_auth");
              if (redirectUrl) {
                localStorage.removeItem("redirect_after_auth");
                window.location.href = redirectUrl;
              } else {
                window.location.href = "/dashboard";
              }
            }}
            className="w-full"
          >
            Continue
          </Button>
          <div className="text-xs text-gray-500">
            Auto-redirecting in a moment...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Progress Indicator */}
      {isLoading && (
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="px-4">
            <div className="flex items-center space-x-3">
              <Loader2 className="w-5 h-5 shrink-0 text-blue-500 animate-spin" />
              <div className="flex-1">
                <div className="font-medium text-blue-900">
                  {getStepDescription()}
                </div>
                <div className="text-sm text-blue-700 mt-1">
                  {getStepInstructions()}
                </div>
                {authState.step === "connecting" && (
                  <div className="text-xs text-blue-600 mt-2">
                    Complete the connection in your wallet modal
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="px-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertCircle className="w-4 shrink-0 h-4 text-red-500" />
                <div className="text-sm text-red-700">{error}</div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearError}
                className="text-red-500 hover:text-red-700 h-auto p-1"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Wallet Mode */}
      {mode === "wallet" && (
        <div className="space-y-3">
          {/* NEAR Wallet */}
          <Button
            onClick={() => handleWalletAuth("near", ChainType.Near)}
            disabled={isLoading}
            variant="outline"
            className={`w-full h-auto p-4 justify-between ${
              isLoading && selectedWallet === "near"
                ? "border-blue-500 bg-blue-50"
                : ""
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl">
                <Image
                  src="/icons/near.svg"
                  width={24}
                  height={24}
                  alt="NEAR"
                />
              </div>
              <div className="text-left max-w-fit flex-1">
                <div className="font-medium text-gray-900">NEAR Wallet</div>
                <div className="text-sm text-gray-500">
                  Connect using NEAR Protocol wallet
                </div>
              </div>
            </div>
          </Button>

          {/* Other Wallet Options - Greyed Out */}
          {connectors
            .filter((w) => w.id !== "near")
            .map((wallet) => (
              <Button
                key={wallet.id}
                disabled={true}
                variant="outline"
                className="w-full h-auto p-4 justify-between opacity-50 cursor-not-allowed"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl">
                    {wallet.icon ? (
                      <Image
                        src={wallet.icon}
                        width={24}
                        height={24}
                        alt={wallet.name}
                        className="rounded-xs"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl">
                        {wallet.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-gray-900">
                      {wallet.name}
                    </div>
                    <div className="text-sm text-gray-500">Coming soon</div>
                  </div>
                </div>
              </Button>
            ))}
        </div>
      )}

      {/* Social Mode */}
      {mode === "social" && (
        <div className="space-y-3">
          {/* Twitter Login */}
          <Button
            onClick={handleTwitterAuth}
            disabled={isLoading}
            variant="outline"
            className={`w-full h-auto p-4 justify-between ${
              isLoading && selectedWallet === "twitter"
                ? "border-blue-500 bg-blue-50"
                : ""
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Twitter className="w-5 h-5 text-blue-500" />
              </div>
              <div className="text-left">
                <div className="font-medium text-gray-900">
                  Continue with Twitter
                </div>
                <div className="text-sm text-gray-500">
                  Sign in using your Twitter account
                </div>
              </div>
            </div>

            <div className="flex items-center">
              {isLoading && selectedWallet === "twitter" ? (
                <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
              ) : (
                <ChevronRight className="w-5 h-5 text-gray-400" />
              )}
            </div>
          </Button>

          {/* Instagram Login (Placeholder) */}
          <Button
            disabled={true}
            variant="outline"
            className="w-full h-auto p-4 justify-between opacity-50 cursor-not-allowed"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                <Instagram className="w-5 h-5 text-pink-500" />
              </div>
              <div className="text-left">
                <div className="font-medium text-gray-900">
                  Continue with Instagram
                </div>
                <div className="text-sm text-gray-500">Coming soon</div>
              </div>
            </div>
          </Button>

          {/* Discord Login (Placeholder) */}
          <Button
            disabled={true}
            variant="outline"
            className="w-full h-auto p-4 justify-between opacity-50 cursor-not-allowed"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Image
                  src="/icons/discord.svg"
                  alt="Discord"
                  width={24}
                  height={24}
                />
              </div>
              <div className="text-left">
                <div className="font-medium text-gray-900">
                  Continue with Discord
                </div>
                <div className="text-sm text-gray-500">Coming soon</div>
              </div>
            </div>
          </Button>
        </div>
      )}

      {/* Help Text */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="px-4">
          <div className="flex items-start space-x-3">
            <Info className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-blue-900 mb-1">
                {mode === "wallet"
                  ? "How wallet authentication works"
                  : "Why social login?"}
              </h4>
              <p className="text-sm text-blue-700">
                {mode === "wallet"
                  ? "We'll connect to your wallet, then ask you to sign a message to prove ownership. This creates a secure login without sharing your private keys."
                  : "Social login lets you get started immediately without needing a crypto wallet. You can always add a wallet later for more control over your funds."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
