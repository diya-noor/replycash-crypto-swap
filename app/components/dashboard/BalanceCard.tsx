"use client";

import { useState } from "react";
import Link from "next/link";
import useSendModalStore from "@/stores/send-modal";
import useReceiveModalStore from "@/stores/receive-modal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUp,
  ArrowUpRight,
  RefreshCcw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface BalanceCardProps {
  balance: number;
  percentageChange?: number;
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function BalanceCard({
  balance,
  percentageChange = 0,
  isLoading = false,
  onRefresh,
  isRefreshing = false,
}: BalanceCardProps) {
  const formatAmount = (amount: number) => {
    // Handle edge cases
    if (isNaN(amount) || amount < 0) {
      return "0.00";
    }

    if (amount >= 1000000) {
      const formatted = (amount / 1000000).toFixed(1);
      return formatted.endsWith(".0")
        ? formatted.slice(0, -2) + "M"
        : formatted + "M";
    } else if (amount >= 1000) {
      const formatted = (amount / 1000).toFixed(1);
      return formatted.endsWith(".0")
        ? formatted.slice(0, -2) + "K"
        : formatted + "K";
    }
    return amount.toFixed(2);
  };

  const isPositiveChange = percentageChange >= 0;

  if (isLoading) {
    return (
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-16" />
          <div className="flex items-center space-x-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="w-4 h-4 rounded" />
          </div>
        </div>
        <Skeleton className="h-[72px] w-48 mb-4" />
        <div className="flex space-x-1">
          <Skeleton className="w-35 h-12.5 rounded-full" />
          <Skeleton className="w-35 h-12.5 rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="flex items-center justify-between">
        <span className="text-black text-sm font-inter">Balance</span>
        <div className="flex items-center space-x-2">
          <Badge variant={"outline"} className="rounded-full font-sans">
            <div
              className={`flex items-center space-x-1 text-sm ${
                isPositiveChange ? "text-green-600" : "text-red-600"
              }`}
            >
              {isPositiveChange ? (
                <ArrowUpRight className="size-4.5" />
              ) : (
                <ArrowDownRight className="size-4.5" />
              )}
              <span>{Math.abs(percentageChange).toFixed(2)}%</span>
            </div>
          </Badge>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Refresh balance"
            >
              <RefreshCcw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
          )}
        </div>
      </div>
      <div className="text-[48px] font-geist font-semibold text-black mb-4">
        {(() => {
          const formattedAmount = formatAmount(balance);
          const parts = formattedAmount.split(".");
          const wholePart = parts[0];
          const decimalPart = parts[1] || "00";

          return (
            <>
              ${wholePart}.<span className="text-[#d4d4d4]">{decimalPart}</span>
            </>
          );
        })()}
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-1">
        <Button
          onClick={() => useSendModalStore.getState().open()}
          className="w-35 h-12.5 rounded-full bg-[#007AFF] gap-1 text-lg font-semibold font-sans"
        >
          <ArrowUp className="size-5" />
          Send
        </Button>
        <Button
          onClick={() => useReceiveModalStore.getState().open()}
          className="w-35 h-12.5 rounded-full bg-[#007AFF] gap-1 text-lg font-semibold font-sans"
        >
          <ArrowDown className="size-5" />
          Receive
        </Button>
      </div>
    </div>
  );
}
