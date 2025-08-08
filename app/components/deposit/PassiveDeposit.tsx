"use client";

import { useState, useEffect } from "react";
import { depositAPI } from "../../utils/api";

interface Token {
  unified_asset_id: string;
  symbol: string;
  name: string;
  icon_url?: string;
  tokens: Array<{
    defuse_asset_id: string;
    token_type: string;
    symbol: string;
    name: string;
    decimals: number;
    icon_url?: string;
    chain: string;
    bridge?: string;
    address?: string;
  }>;
}

interface UserProfile {
  id: string;
  wallet_address?: string;
  wallet_chain?: string;
  is_custodial: boolean;
  auth_method?: "wallet" | "oauth";
}

interface PassiveDepositProps {
  availableTokens: Token[];
  onComplete: (result: any) => void;
  onError: (error: string) => void;
  onBack: () => void;
  userProfile?: UserProfile | null;
  isOAuthUser?: boolean;
}

interface DepositFormValues {
  selectedToken: Token | null;
  selectedTokenVariant: Token["tokens"][0] | null;
  selectedChain: string;
}

export default function PassiveDeposit({
  availableTokens,
  onComplete,
  onError,
  onBack,
  userProfile,
  isOAuthUser = false,
}: PassiveDepositProps) {
  const [formValues, setFormValues] = useState<DepositFormValues>({
    selectedToken: null,
    selectedTokenVariant: null,
    selectedChain: "",
  });
  const [depositAddress, setDepositAddress] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrCodeVisible, setQrCodeVisible] = useState(false);

  // Available chains for passive deposit
  let availableChains = [
    { id: "near", name: "NEAR Protocol", icon: "🔷" },
    { id: "ethereum", name: "Ethereum", icon: "💎" },
    { id: "polygon", name: "Polygon", icon: "🟣" },
    { id: "bsc", name: "BSC", icon: "🟡" },
    { id: "solana", name: "Solana", icon: "☀️" },
  ];

  // For OAuth users, filter to their wallet chain or default to all
  if (isOAuthUser && userProfile?.wallet_chain) {
    const userChain = userProfile.wallet_chain.toLowerCase();
    const userChainData = availableChains.find(
      (chain) =>
        chain.id === userChain ||
        (userChain === "evm" &&
          ["ethereum", "polygon", "bsc"].includes(chain.id)),
    );
    if (userChainData) {
      availableChains = [userChainData];
      // Auto-select the user's chain
      if (!formValues.selectedChain) {
        setFormValues((prev) => ({
          ...prev,
          selectedChain: userChainData.id,
        }));
      }
    }
  }

  const handleChainSelect = (chainId: string) => {
    setFormValues((prev) => ({ ...prev, selectedChain: chainId }));
    setDepositAddress(""); // Clear previous address
  };

  const handleTokenSelect = (token: Token) => {
    // Find token variant for selected chain
    const tokenVariant =
      token.tokens.find(
        (t) => t.chain.toLowerCase() === formValues.selectedChain.toLowerCase(),
      ) || token.tokens[0];

    setFormValues((prev) => ({
      ...prev,
      selectedToken: token,
      selectedTokenVariant: tokenVariant,
    }));
    setDepositAddress(""); // Clear previous address
  };

  const generateDepositAddress = async () => {
    if (!formValues.selectedChain || !formValues.selectedToken) {
      onError("Please select both a chain and token");
      return;
    }

    setIsLoading(true);
    try {
      const response = await depositAPI.generateDepositAddress({
        chain: formValues.selectedChain,
        currency: formValues.selectedToken.symbol,
      });

      setDepositAddress((response as any)?.address || "");

      // Auto-complete with the generated address
      onComplete({
        success: true,
        deposit_address: (response as any)?.address || "",
        currency: formValues.selectedToken.symbol,
        chain: formValues.selectedChain,
        method: "passive",
      });
    } catch (error: any) {
      console.error("Failed to generate deposit address:", error);
      onError(error.message || "Failed to generate deposit address");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyAddress = () => {
    if (depositAddress) {
      navigator.clipboard.writeText(depositAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const truncateAddress = (address: string) => {
    if (address.length <= 20) return address;
    return `${address.slice(0, 8)}...${address.slice(-8)}`;
  };

  const isFormValid = () => {
    return formValues.selectedChain && formValues.selectedToken;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Passive Deposit
        </h3>
        <p className="text-gray-600">
          {isOAuthUser
            ? "Generate a deposit address for your account"
            : "Get a deposit address to send funds from any wallet or exchange"}
        </p>
      </div>

      {/* OAuth User Info */}
      {isOAuthUser && userProfile && (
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
                Account Info
              </h4>
              <p className="text-sm text-blue-700">
                Deposits will be sent to your{" "}
                {userProfile.wallet_chain?.toUpperCase()} address:{" "}
                {userProfile.wallet_address}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Chain Selection */}
      {availableChains.length > 1 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Network
          </label>
          <div className="grid grid-cols-2 gap-3">
            {availableChains.map((chain) => (
              <button
                key={chain.id}
                onClick={() => handleChainSelect(chain.id)}
                className={`p-3 border rounded-lg text-left transition-all ${
                  formValues.selectedChain === chain.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <span className="text-lg">{chain.icon}</span>
                  <span className="font-medium text-gray-900">
                    {chain.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Auto-selected Chain Display for OAuth users */}
      {isOAuthUser && availableChains.length === 1 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Network (Auto-selected)
          </label>
          <div className="p-3 border border-blue-500 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <span className="text-lg">{availableChains[0].icon}</span>
              <span className="font-medium text-gray-900">
                {availableChains[0].name}
              </span>
              <span className="ml-auto text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                Your Account
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Token Selection */}
      {formValues.selectedChain && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Select Token
          </label>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {availableTokens.map((token) => {
              const hasChainSupport = token.tokens.some(
                (t) =>
                  t.chain.toLowerCase() ===
                  formValues.selectedChain.toLowerCase(),
              );

              return (
                <button
                  key={token.unified_asset_id}
                  onClick={() => handleTokenSelect(token)}
                  disabled={!hasChainSupport}
                  className={`w-full p-3 border rounded-lg text-left transition-all ${
                    formValues.selectedToken?.unified_asset_id ===
                    token.unified_asset_id
                      ? "border-blue-500 bg-blue-50"
                      : hasChainSupport
                        ? "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                        : "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                  }`}
                >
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
                      <div className="text-sm text-gray-500">{token.name}</div>
                    </div>
                    {!hasChainSupport && (
                      <div className="ml-auto">
                        <span className="text-xs text-gray-400">
                          Not available on {formValues.selectedChain}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Generate Address Button */}
      {isFormValid() && !depositAddress && (
        <button
          onClick={generateDepositAddress}
          disabled={isLoading}
          className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="flex items-center justify-center space-x-2">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Generating Address...</span>
            </div>
          ) : (
            "Generate Deposit Address"
          )}
        </button>
      )}

      {/* Deposit Address Display */}
      {depositAddress && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <div className="w-5 h-5 text-green-600">
                <svg fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <h4 className="font-medium text-green-900">
                Deposit Address Generated
              </h4>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-green-800 mb-1">
                  {formValues.selectedChain.toUpperCase()} Address for{" "}
                  {formValues.selectedToken?.symbol}
                </label>
                <div className="bg-white border border-green-200 rounded p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm text-gray-900 break-all">
                      {depositAddress}
                    </span>
                    <button
                      onClick={handleCopyAddress}
                      className="ml-2 p-2 text-green-600 hover:text-green-700 hover:bg-green-100 rounded transition-colors"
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
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={handleCopyAddress}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    copied
                      ? "bg-green-600 text-white"
                      : "bg-white border border-green-300 text-green-700 hover:bg-green-50"
                  }`}
                >
                  {copied ? "Copied!" : "Copy Address"}
                </button>
                <button
                  onClick={() => setQrCodeVisible(!qrCodeVisible)}
                  className="py-2 px-4 bg-white border border-green-300 text-green-700 rounded-lg hover:bg-green-50 font-medium transition-colors"
                >
                  QR Code
                </button>
              </div>

              {/* QR Code Placeholder */}
              {qrCodeVisible && (
                <div className="bg-white p-4 rounded-lg border border-green-200">
                  <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center mx-auto">
                    <div className="grid grid-cols-8 gap-1">
                      {[...Array(64)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-1 h-1 ${
                            Math.random() > 0.5 ? "bg-gray-800" : "bg-white"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-center text-sm text-gray-600 mt-2">
                    Scan with your wallet app
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Instructions */}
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
                  How to use this address
                </h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>
                    • Send {formValues.selectedToken?.symbol} to this address
                    from any wallet or exchange
                  </li>
                  <li>
                    • Only send {formValues.selectedToken?.symbol} on{" "}
                    {formValues.selectedChain} network
                  </li>
                  <li>
                    • Funds will appear in your intent balance after
                    confirmation
                  </li>
                  <li>
                    • This address is unique to your account and can be reused
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button
          onClick={onBack}
          disabled={isLoading}
          className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Back
        </button>
        {depositAddress && (
          <button
            onClick={() =>
              onComplete({
                success: true,
                deposit_address: depositAddress,
                currency: formValues.selectedToken?.symbol,
                chain: formValues.selectedChain,
                method: "passive",
              })
            }
            className="flex-2 py-3 px-6 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
          >
            Complete
          </button>
        )}
      </div>
    </div>
  );
}
