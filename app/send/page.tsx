"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Base58 from "bs58";
import { useWalletContext } from "../contexts/WalletContext";
import { giftAPI, balanceAPI, tokenAPI, authAPI } from "../utils/api";
import { authUtils } from "../utils/walletMessage";
import BottomNavigation from "../components/dashboard/BottomNavigation";
import { useWalletSelector } from "../providers/WalletSelectorProvider";
import { ChainType } from "../types/wallet";
import { base58, base64 } from "@scure/base";
import PublicKeyVerificationModal from "../components/modals/PublicKeyVerificationModal";
import {
  verifyPublicKeyForIntents,
  hasPublicKey,
} from "../utils/nearPublicKeyVerification";

interface Platform {
  id: string;
  name: string;
  icon: string;
  placeholder: string;
  validation: RegExp;
  enabled: boolean;
}

interface UnifiedAsset {
  unified_asset_id: string;
  symbol: string;
  name: string;
  icon_url?: string;
}

interface Balance {
  token_id: string;
  symbol: string;
  name: string;
  total_amount_decimal: number;
  total_usd_value?: number;
  icon_url?: string;
  decimals: number;
}

interface GiftData {
  platform: string;
  platform_handle: string;
  amount: number;
  currency: string;
  message?: string;
}

interface SignMessageParams {
  message: string;
  recipient: string;
  nonce: Buffer;
  callbackUrl?: string;
  state?: string;
}

interface User {
  id: string;
  wallet_address?: string;
  wallet_chain?: string;
  is_custodial: boolean;
  created_at: string;
}

export default function SendPage() {
  const { state: walletState } = useWalletContext();
  const nearWallet = useWalletSelector();

  const [step, setStep] = useState<
    "platform" | "handle" | "amount" | "review" | "signing" | "success"
  >("platform");
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(
    null,
  );
  const [handle, setHandle] = useState("");
  const [selectedToken, setSelectedToken] = useState<Balance | null>(null);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [balances, setBalances] = useState<Balance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [claimLink, setClaimLink] = useState<string | null>(null);
  const [showPubKeyModal, setShowPubKeyModal] = useState(false);
  const [pubKeyToRegister, setPubKeyToRegister] = useState<string | null>(null);
  const [pendingSignature, setPendingSignature] = useState<any>(null);
  const [pubKeyVerificationError, setPubKeyVerificationError] = useState<
    string | null
  >(null);
  const [user, setUser] = useState<User | null>(null);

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

  // Check authentication and fetch balances on mount
  useEffect(() => {
    if (!authUtils.isAuthenticated()) {
      window.location.href = "/auth/signin";
      return;
    }

    fetchUserData();
    fetchBalances();
  }, []);

  const fetchUserData = async () => {
    try {
      const userResponse = await authAPI.getCurrentUser();
      setUser(userResponse as any as User);
    } catch (err: any) {
      console.error("Failed to fetch user data:", err);
      setError("Failed to load user data");
    }
  };

  const fetchBalances = async () => {
    try {
      setIsLoading(true);
      const response = await balanceAPI.getIntentBalances();
      setBalances((response as any)?.balances || []);
    } catch (err: any) {
      console.error("Failed to fetch balances:", err);
      setError("Failed to load balances");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlatformSelect = (platform: Platform) => {
    if (!platform.enabled) return;
    setSelectedPlatform(platform);
    setStep("handle");
    setError(null);
  };

  const handleHandleSubmit = () => {
    if (!selectedPlatform || !handle.trim()) {
      setError("Please enter a valid handle");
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

    setHandle(cleanHandle);
    setStep("amount");
    setError(null);
  };

  const handleTokenSelect = (token: Balance) => {
    setSelectedToken(token);
    setError(null);
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
    setError(null);
  };

  const validateAmount = () => {
    if (!amount || !selectedToken) return false;

    const amountFloat = parseFloat(amount);
    if (isNaN(amountFloat) || amountFloat <= 0) {
      setError("Please enter a valid amount");
      return false;
    }

    if (amountFloat > selectedToken.total_amount_decimal) {
      setError(
        `Insufficient balance. Available: ${selectedToken.total_amount_decimal} ${selectedToken.symbol}`,
      );
      return false;
    }

    return true;
  };

  const handleAmountSubmit = () => {
    if (!validateAmount()) return;
    setStep("review");
    setError(null);
  };

  const completeGift = async (
    signature: string,
    publicKey: string,
    prepareResponse: any,
    nonceBuffer: Buffer,
  ) => {
    const completeResponse = (await giftAPI.completeGift({
      gift_id: prepareResponse.gift_id,
      signature: `ed25519:${signature}`,
      public_key: publicKey,
      nonce: Array.isArray(prepareResponse.intent_data.nonce)
        ? prepareResponse.intent_data.nonce
        : Array.from(nonceBuffer),
    })) as any;

    if (completeResponse.intent_hash || completeResponse.transaction_hash) {
      if (completeResponse.gift.status == "claimed") {
        setStep("success");
        fetchBalances();
      } else {
        const claimResponse = (await giftAPI.getClaimLink(
          prepareResponse.gift_id,
        )) as any;
        setClaimLink(
          claimResponse.claim_link || `/claim/${prepareResponse.gift_id}`,
        );
        setStep("success");
        fetchBalances();
      }
    } else {
      throw new Error(
        completeResponse.error || "Failed to complete gift transaction",
      );
    }
  };

  const handleSendGift = async () => {
    if (!selectedPlatform || !handle || !selectedToken || !amount) {
      setError("Missing required information");
      return;
    }

    setIsLoading(true);
    setStep("signing");
    setError(null);

    try {
      const giftData: GiftData = {
        platform: selectedPlatform.id,
        platform_handle: handle,
        amount: parseFloat(amount),
        currency: selectedToken.token_id,
        message: message.trim() || undefined,
      };

      // Check if user is custodial
      if (user?.is_custodial) {
        // Use custodial gift flow
        const custodialResponse = (await giftAPI.sendCustodialGift(
          giftData,
        )) as any;

        if (custodialResponse.gift) {
          // Handle success response like completeGift
          if (custodialResponse.gift.status === "claimed") {
            setStep("success");
            fetchBalances();
          } else {
            // Get claim link
            setClaimLink(
              custodialResponse.gift.claim_link ||
                `/claim/${custodialResponse.gift.id}`,
            );
            setStep("success");
            fetchBalances();
          }
        } else {
          throw new Error(
            custodialResponse.error || "Failed to send custodial gift",
          );
        }
      } else {
        // Use regular gift flow with wallet signing
        const prepareResponse = (await giftAPI.prepareGift(giftData)) as any;

        if (!prepareResponse.intent_data || !prepareResponse.gift_id) {
          throw new Error(prepareResponse.error || "Failed to prepare gift");
        }

        // Step 2: Sign the intent data
        if (walletState.chainType === ChainType.Near && nearWallet.accountId) {
          const wallet = await nearWallet.selector.wallet();

          // Handle nonce properly - it might come as array or buffer
          let nonceBuffer: Buffer;
          if (Array.isArray(prepareResponse.intent_data.nonce)) {
            nonceBuffer = Buffer.from(prepareResponse.intent_data.nonce);
          } else if (typeof prepareResponse.intent_data.nonce === "string") {
            nonceBuffer = Buffer.from(
              prepareResponse.intent_data.nonce,
              "base64",
            );
          } else {
            nonceBuffer = Buffer.from(prepareResponse.intent_data.nonce);
          }
          const messageToSign = JSON.stringify(
            prepareResponse.intent_data.message,
          );

          const params: SignMessageParams = {
            message: messageToSign,
            recipient: "intents.near",
            nonce: nonceBuffer,
            callbackUrl: prepareResponse.intent_data.callback_url,
          };

          const signResult = await wallet.signMessage(params);

          if (!signResult || !signResult.signature) {
            throw new Error(
              "Message signing was cancelled or failed. Please try again.",
            );
          }

          const signature = base58.encode(base64.decode(signResult.signature));
          const publicKey = signResult.publicKey.toString();

          // Step 3: Verify public key registration
          const isKeyRegistered = await hasPublicKey({
            accountId: nearWallet.accountId,
            publicKey,
          });

          if (isKeyRegistered) {
            // Key is registered, complete the gift
            await completeGift(
              signature,
              publicKey,
              prepareResponse,
              nonceBuffer,
            );
          } else {
            // Key not registered, show modal
            setPubKeyToRegister(publicKey);
            setPendingSignature({
              signature,
              publicKey,
              prepareResponse,
              nonceBuffer,
            });
            setShowPubKeyModal(true);
            setStep("review"); // Go back to review step while modal is open
          }
        } else {
          throw new Error(
            "NEAR wallet required for gift sending. Please connect a NEAR wallet.",
          );
        }
      }
    } catch (err: any) {
      console.error("Gift sending failed:", err);

      // Provide more user-friendly error messages
      let errorMessage = "Failed to send gift";

      if (err.message?.includes("insufficient")) {
        errorMessage =
          "Insufficient balance. Please check your intent balance and try again.";
      } else if (
        err.message?.includes("cancelled") ||
        err.message?.includes("rejected")
      ) {
        errorMessage =
          "Transaction was cancelled. Please try again and approve the signature request.";
      } else if (
        err.message?.includes("network") ||
        err.message?.includes("fetch")
      ) {
        errorMessage =
          "Network error. Please check your connection and try again.";
      } else if (err.message?.includes("wallet")) {
        errorMessage =
          "Wallet connection error. Please ensure your NEAR wallet is connected.";
      } else if (err.message) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      setStep("review");
    } finally {
      setIsLoading(false);
    }
  };

  // Handler for modal verification success
  const handlePubKeyVerified = () => {
    setShowPubKeyModal(false);
    // Retry sending gift after successful registration
    if (pendingSignature) {
      setIsLoading(true);
      completeGift(
        pendingSignature.signature,
        pendingSignature.publicKey,
        pendingSignature.prepareResponse,
        pendingSignature.nonceBuffer,
      )
        .catch((err) => {
          console.error(
            "Failed to complete gift after pubkey verification:",
            err,
          );
          setError(err.message || "Failed to complete gift after registration");
          setStep("review");
        })
        .finally(() => {
          setIsLoading(false);
          setPendingSignature(null);
          setPubKeyToRegister(null);
        });
    }
  };

  // Handler for modal close/cancel
  const handlePubKeyModalClose = () => {
    setShowPubKeyModal(false);
    setPendingSignature(null);
    setPubKeyToRegister(null);
  };

  const handleRestart = () => {
    setStep("platform");
    setSelectedPlatform(null);
    setHandle("");
    setSelectedToken(null);
    setAmount("");
    setMessage("");
    setClaimLink(null);
    setError(null);
  };

  const renderStep = () => {
    switch (step) {
      case "platform":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Choose Platform
              </h2>
              <p className="text-gray-600">
                Select where you want to send the gift
              </p>
            </div>

            <div className="space-y-3">
              {platforms.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => handlePlatformSelect(platform)}
                  disabled={!platform.enabled}
                  className={`w-full p-4 border rounded-lg text-left transition-all ${
                    platform.enabled
                      ? "border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer"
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
                          Send gifts to {platform.name} users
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
        );

      case "handle":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Enter {selectedPlatform?.name} Handle
              </h2>
              <p className="text-gray-600">
                Who would you like to send the gift to?
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {selectedPlatform?.name} Handle
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder={selectedPlatform?.placeholder}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div className="bg-blue-50 rounded-lg p-3">
                <div className="text-sm text-blue-700">
                  <strong>Note:</strong> The recipient will receive a
                  notification with a claim link. They'll need to verify their{" "}
                  {selectedPlatform?.name} account to claim the gift.
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setStep("platform")}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleHandleSubmit}
                disabled={!handle.trim()}
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </div>
          </div>
        );

      case "amount":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Choose Amount
              </h2>
              <p className="text-gray-600">Select token and amount to send</p>
            </div>

            {/* Token Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Select Token
              </label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {balances.map((token) => (
                  <button
                    key={token.token_id}
                    onClick={() => handleTokenSelect(token)}
                    className={`w-full p-3 border rounded-lg text-left transition-all ${
                      selectedToken?.token_id === token.token_id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          {token.icon_url ? (
                            <img
                              src={token.icon_url}
                              alt={token.symbol}
                              className="w-6 h-6 rounded-full"
                            />
                          ) : (
                            <span className="text-sm">💰</span>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {token.symbol}
                          </div>
                          <div className="text-sm text-gray-500">
                            {token.name}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-gray-900">
                          {token.total_amount_decimal.toFixed(4)}
                        </div>
                        {token.total_usd_value && (
                          <div className="text-sm text-gray-500">
                            ${token.total_usd_value.toFixed(2)}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Amount Input */}
            {selectedToken && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => handleAmountChange(e.target.value)}
                    placeholder="0.00"
                    step="any"
                    min="0"
                    max={selectedToken.total_amount_decimal}
                    className="w-full p-3 pr-16 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <span className="text-gray-500 font-medium">
                      {selectedToken.symbol}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <div className="text-sm text-gray-500">
                    Available: {selectedToken.total_amount_decimal.toFixed(4)}{" "}
                    {selectedToken.symbol}
                  </div>
                  <button
                    onClick={() =>
                      setAmount(selectedToken.total_amount_decimal.toString())
                    }
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    MAX
                  </button>
                </div>
              </div>
            )}

            {/* Message Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a personal message..."
                rows={3}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setStep("handle")}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleAmountSubmit}
                disabled={!selectedToken || !amount || parseFloat(amount) <= 0}
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Review Gift
              </button>
            </div>
          </div>
        );

      case "review":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Review Gift
              </h2>
              <p className="text-gray-600">
                Confirm the details before sending
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600">To:</span>
                <span className="font-medium">
                  @{handle} on {selectedPlatform?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-medium">
                  {amount} {selectedToken?.symbol}
                </span>
              </div>
              {message && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Message:</span>
                  <span className="font-medium italic text-right">
                    "{message}"
                  </span>
                </div>
              )}
            </div>

            <div className="bg-yellow-50 rounded-lg p-3">
              <div className="text-sm text-yellow-800">
                <strong>Important:</strong> The recipient will need to verify
                their {selectedPlatform?.name} account to claim this gift. If
                they don't claim it within the expiration period, the funds will
                be returned to your balance.
              </div>
            </div>

            {user?.is_custodial && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="text-sm text-blue-800">
                  <strong>Custodial Account:</strong> This gift will be sent
                  instantly without requiring wallet signatures.
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => setStep("amount")}
                disabled={isLoading}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
              >
                Back
              </button>
              <button
                onClick={() => handleSendGift()}
                disabled={isLoading}
                className="flex-2 py-3 px-6 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {user?.is_custodial ? "Send Gift" : "Sign & Send"}
              </button>
            </div>
          </div>
        );

      case "signing":
        return (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {user?.is_custodial ? "Sending Gift..." : "Sign Transaction"}
            </h3>
            <p className="text-gray-600 mb-4">
              {user?.is_custodial
                ? "Processing your gift transaction..."
                : "Please check your NEAR wallet and approve the signature request to complete the gift."}
            </p>
            <div className="bg-blue-50 rounded-lg p-4 mb-4">
              <div className="text-sm text-blue-700">
                <strong>Sending:</strong> {amount} {selectedToken?.symbol}
                <br />
                <strong>To:</strong> @{handle} on {selectedPlatform?.name}
                {message && (
                  <>
                    <br />
                    <strong>Message:</strong> "{message}"
                  </>
                )}
              </div>
            </div>
            {!user?.is_custodial && (
              <div className="text-xs text-gray-500">
                This will not cost any gas fees from your wallet - only the gift
                amount will be deducted from your intent balance
              </div>
            )}
          </div>
        );

      case "success":
        return (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Gift Sent Successfully! 🎉
              </h2>
              <p className="text-gray-600 mb-4">
                Your gift has been sent to @{handle} on {selectedPlatform?.name}
              </p>
              <div className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Pending Claim
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-xl p-6">
              <h4 className="font-semibold text-gray-900 mb-4 text-lg">
                Gift Summary
              </h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-bold text-lg text-green-600">
                    {amount} {selectedToken?.symbol}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">To:</span>
                  <span className="font-medium">@{handle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Platform:</span>
                  <span className="font-medium">{selectedPlatform?.name}</span>
                </div>
                {message && (
                  <div className="pt-3 border-t border-gray-200">
                    <div className="text-gray-600 text-sm mb-1">Message:</div>
                    <div className="italic text-gray-700">"{message}"</div>
                  </div>
                )}
              </div>
            </div>

            {claimLink && (
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2">
                  📲 Share Claim Link
                </h4>
                <div className="text-sm text-blue-700 mb-3">
                  Send this link to @{handle} so they can claim their gift:
                </div>
                <div className="bg-white border border-blue-200 rounded-lg p-3 mb-3">
                  <code className="text-xs break-all text-gray-700">
                    {claimLink}
                  </code>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(claimLink)}
                    className="flex-1 py-2 px-3 text-sm text-blue-600 hover:text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-50 font-medium transition-colors"
                  >
                    📋 Copy Link
                  </button>
                  <button
                    onClick={() => {
                      const shareText = `Hey @${handle}! You've received a ${amount} ${selectedToken?.symbol} gift on ReplyCash! 🎁\n\nClaim it here: ${claimLink}`;
                      if (navigator.share) {
                        navigator.share({
                          text: shareText,
                        });
                      } else {
                        navigator.clipboard.writeText(shareText);
                      }
                    }}
                    className="flex-1 py-2 px-3 text-sm text-blue-600 hover:text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-50 font-medium transition-colors"
                  >
                    📤 Share
                  </button>
                </div>
              </div>
            )}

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
                  <h5 className="text-sm font-medium text-yellow-900 mb-1">
                    What happens next?
                  </h5>
                  <div className="text-sm text-yellow-800 space-y-1">
                    <p>
                      • @{handle} will receive a notification to claim the gift
                    </p>
                    <p>
                      • They'll need to verify their {selectedPlatform?.name}{" "}
                      account
                    </p>
                    <p>
                      • Once verified, future gifts to them will be auto-claimed
                    </p>
                    <p>
                      • If unclaimed after 30 days, the gift returns to your
                      balance
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleRestart}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Send Another Gift
              </button>
              <button
                onClick={() => (window.location.href = "/dashboard")}
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!authUtils.isAuthenticated()) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Checking authentication...</p>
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
            <h1 className="text-xl font-semibold text-gray-900">Send Gift</h1>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-8">
        <div className="max-w-md mx-auto">
          {/* Progress Indicator */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-2">
              {["platform", "handle", "amount", "review"].map(
                (stepName, index) => (
                  <div key={stepName} className="flex items-center">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        ["platform", "handle", "amount", "review"].indexOf(
                          step,
                        ) >= index
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {index + 1}
                    </div>
                    {index < 3 && (
                      <div
                        className={`w-8 h-0.5 mx-1 ${
                          ["platform", "handle", "amount", "review"].indexOf(
                            step,
                          ) > index
                            ? "bg-blue-600"
                            : "bg-gray-300"
                        }`}
                      />
                    )}
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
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

      <BottomNavigation />

      <PublicKeyVerificationModal
        isOpen={showPubKeyModal}
        onClose={handlePubKeyModalClose}
        onVerified={handlePubKeyVerified}
        accountId={nearWallet.accountId || ""}
        publicKeyToRegister={pubKeyToRegister}
      />
      {pubKeyVerificationError && (
        <div className="text-red-600 text-sm text-center my-2">
          {pubKeyVerificationError}
        </div>
      )}
    </div>
  );
}
