"use client";

import { useState, useEffect } from "react";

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

interface TokenAmountInputCardProps {
  availableTokens: Token[];
  selectedToken: Token | null;
  selectedTokenVariant: Token["tokens"][0] | null;
  amount: string;
  balance: string;
  isBalanceLoading: boolean;
  onTokenSelect: (token: Token) => void;
  onAmountChange: (amount: string) => void;
  walletChainType?: string;
}

export default function TokenAmountInputCard({
  availableTokens,
  selectedToken,
  selectedTokenVariant,
  amount,
  balance,
  isBalanceLoading,
  onTokenSelect,
  onAmountChange,
  walletChainType,
}: TokenAmountInputCardProps) {
  const [showTokenList, setShowTokenList] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter tokens based on search query and wallet compatibility
  const filteredTokens = availableTokens.filter((token) => {
    const matchesSearch =
      token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
      token.name.toLowerCase().includes(searchQuery.toLowerCase());

    // If wallet is connected, only show tokens supported by that chain
    if (walletChainType) {
      const hasChainSupport = token.tokens.some(
        (t) => t.chain.toLowerCase() === walletChainType.toLowerCase(),
      );
      return matchesSearch && hasChainSupport;
    }

    return matchesSearch;
  });

  const handleTokenSelect = (token: Token) => {
    onTokenSelect(token);
    setShowTokenList(false);
    setSearchQuery("");
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    // Allow only numbers and one decimal point
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      onAmountChange(value);
    }
  };

  const handleMaxClick = () => {
    if (balance && balance !== "0.00") {
      onAmountChange(balance);
    }
  };

  const getTokenIcon = (token: Token) => {
    if (token.icon_url) {
      return (
        <img
          src={token.icon_url}
          alt={token.symbol}
          className="w-8 h-8 rounded-full"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = "none";
            target.nextElementSibling?.classList.remove("hidden");
          }}
        />
      );
    }

    // Default token icons
    const getTokenEmoji = (symbol: string) => {
      switch (symbol.toLowerCase()) {
        case "near":
          return "🔷";
        case "usdc":
        case "usdt":
          return "💵";
        case "eth":
        case "ethereum":
          return "💎";
        case "btc":
        case "bitcoin":
          return "₿";
        case "sol":
        case "solana":
          return "☀️";
        default:
          return "💰";
      }
    };

    return (
      <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
        <span className="text-lg">{getTokenEmoji(token.symbol)}</span>
      </div>
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="space-y-4">
        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount
          </label>
          <div className="relative">
            <input
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="0.00"
              className="w-full text-2xl font-semibold text-gray-900 bg-transparent border-none outline-none placeholder-gray-400"
            />
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2">
              {balance && balance !== "0.00" && (
                <button
                  onClick={handleMaxClick}
                  className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-700 border border-blue-200 rounded-full hover:bg-blue-50 transition-colors"
                >
                  MAX
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Token Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Token
          </label>
          <button
            onClick={() => setShowTokenList(true)}
            className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
          >
            {selectedToken ? (
              <div className="flex items-center space-x-3">
                {getTokenIcon(selectedToken)}
                <div className="text-left">
                  <div className="font-medium text-gray-900">
                    {selectedToken.symbol}
                  </div>
                  <div className="text-sm text-gray-500">
                    {selectedToken.name}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <span className="text-gray-500">Select token</span>
              </div>
            )}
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
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
        </div>

        {/* Balance Display */}
        {selectedToken && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Balance:</span>
            <span className="font-medium text-gray-900">
              {isBalanceLoading ? (
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 border border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                  <span>Loading...</span>
                </div>
              ) : (
                `${balance} ${selectedToken.symbol}`
              )}
            </span>
          </div>
        )}
      </div>

      {/* Token Selection Modal */}
      {showTokenList && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-hidden">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  Select Token
                </h3>
                <button
                  onClick={() => {
                    setShowTokenList(false);
                    setSearchQuery("");
                  }}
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
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tokens..."
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="overflow-y-auto max-h-[50vh] p-4">
              {filteredTokens.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg
                      className="w-8 h-8 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>
                  <p className="text-gray-500">No tokens found</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredTokens.map((token) => (
                    <button
                      key={token.unified_asset_id}
                      onClick={() => handleTokenSelect(token)}
                      className="w-full p-3 flex items-center space-x-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      {getTokenIcon(token)}
                      <div className="flex-1 text-left">
                        <div className="font-medium text-gray-900">
                          {token.symbol}
                        </div>
                        <div className="text-sm text-gray-500">
                          {token.name}
                        </div>
                      </div>
                      {selectedToken?.unified_asset_id ===
                        token.unified_asset_id && (
                        <div className="w-5 h-5 text-blue-600">
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
