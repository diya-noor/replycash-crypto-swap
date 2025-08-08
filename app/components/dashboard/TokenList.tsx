"use client";

import { RefreshCcw, Coins, DollarSign, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Token {
  token_id: string;
  symbol: string;
  name: string;
  total_amount_decimal: number;
  total_usd_value?: number;
  icon_url?: string;
  decimals: number;
}

interface TokenListProps {
  tokens: Token[];
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function TokenList({
  tokens,
  isLoading = false,
  onRefresh,
  isRefreshing = false,
}: TokenListProps) {
  const formatTokenAmount = (amount: number, decimals: number = 4) => {
    if (amount === 0) return "0";
    if (amount < 0.0001) return "<0.0001";
    return amount.toFixed(Math.min(decimals, 8));
  };

  const formatUsdValue = (value?: number) => {
    if (!value || value === 0) return null;
    if (value < 0.01) return "<$0.01";
    return `$${value.toFixed(2)}`;
  };

  const getTokenIcon = (token: Token) => {
    if (token.icon_url) {
      return (
        <img
          src={token.icon_url}
          alt={token.symbol}
          className="size-10 rounded-full"
          onError={(e) => {
            // Fallback to emoji if image fails to load
            const target = e.target as HTMLImageElement;
            target.style.display = "none";
            target.nextElementSibling?.classList.remove("hidden");
          }}
        />
      );
    }

    // Default token icons based on symbol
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

    return <span className="text-lg">{getTokenEmoji(token.symbol)}</span>;
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-lg p-4 flex items-center justify-between animate-pulse"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div>
                <div className="h-4 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-24"></div>
              </div>
            </div>
            <div className="text-right">
              <div className="h-4 bg-gray-200 rounded w-20 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-12"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-sans font-medium text-black">
          Your Tokens
        </h3>

        {onRefresh && (
          <Button
            onClick={onRefresh}
            disabled={isRefreshing}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-gray-600"
            title="Refresh token balances"
          >
            <RefreshCcw
              className={`size-4 ${isRefreshing ? "animate-spin" : ""}`}
            />
          </Button>
        )}
      </div>

      {tokens.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Coins className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500">No tokens found</p>
          <p className="text-sm text-gray-400 mt-1">
            Your token balances will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {tokens.map((token) => (
            <div
              key={token.token_id}
              className="flex items-center justify-between cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className="size-10 rounded-full flex items-center justify-center relative">
                  {getTokenIcon(token)}
                  <span className="hidden text-lg">💰</span>
                </div>
                <div>
                  <div className="font-medium font-sans text-[#21201C]">
                    {token.symbol}
                  </div>
                  <div className="text-xs text-neutral-400 font-inter">
                    {token.name}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-sans font-medium text-[#21201C] text-sm">
                  {formatTokenAmount(
                    token.total_amount_decimal,
                    token.decimals,
                  )}
                </div>
                {token.total_usd_value && (
                  <div className="text-xs text-neutral-400 font-inter">
                    {formatUsdValue(token.total_usd_value)}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions for Tokens */}
      {tokens.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg font-sans">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-blue-900">Portfolio Overview</h4>
              <p className="text-sm text-blue-700 mt-1">
                {tokens.length} token{tokens.length !== 1 ? "s" : ""} • Total
                value: $
                {tokens
                  .reduce((sum, token) => sum + (token.total_usd_value || 0), 0)
                  .toFixed(2)}
              </p>
            </div>
            <Button className="bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              View Details
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
