"use client";

import { Minus, Plus, RefreshCcw } from "lucide-react";
import { useState } from "react";
import { WalletIcon } from "./icons";
import { Button } from "@/components/ui/button";

interface Activity {
  id: string;
  direction: "in" | "out";
  platform: string;
  platform_handle: string;
  amount: number;
  currency: string;
  message?: string;
  status: "claimed" | "pending" | "cancelled";
  created_at: string;
  counterparty: string;
}

interface ActivityListProps {
  activities?: Activity[];
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function ActivityList({
  activities,
  isLoading = false,
  onRefresh,
  isRefreshing = false,
}: ActivityListProps) {
  // Use dummy data if specified or if no activities provided
  const getActivityIcon = (activity: Activity) => {
    if (activity.direction === "out") {
      return activity.status === "pending" ? (
        <div className="size-2.5 bg-destructive text-white rounded-full flex items-center justify-center">
          <Minus className="size-2.5" />
        </div>
      ) : (
        <div className="size-2.5 bg-[#34C759] text-white rounded-full flex items-center justify-center">
          <Plus className="size-2.5" />
        </div>
      );
    } else {
      return activity.status === "pending" ? (
        <div className="size-2.5 bg-destructive text-white rounded-full flex items-center justify-center">
          <Minus className="size-2.5" />
        </div>
      ) : (
        <div className="size-2.5 bg-[#34C759] text-white rounded-full flex items-center justify-center">
          <Plus className="size-2.5" />
        </div>
      );
    }
  };

  const getActivityDescription = (activity: Activity) => {
    const action =
      activity.direction === "out" ? (
        <>
          <strong className="font-bold">Sent</strong> to
        </>
      ) : (
        <>
          <strong className="font-bold">Received</strong> from
        </>
      );
    // return `${action} ${activity.platform_handle}`;
    return (
      <>
        {action} {activity.platform_handle}
      </>
    );
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (
    amount: number,
    currency: string,
    direction: "in" | "out",
  ) => {
    const sign = direction === "out" ? "-" : "+";
    return `${sign}${amount} ${currency}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-orange-600";
      case "claimed":
        return "text-green-600";
      case "cancelled":
        return "text-red-600";
      default:
        return "text-gray-500";
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-lg p-4 flex items-center justify-between animate-pulse"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
              <div>
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-16"></div>
              </div>
            </div>
            <div className="text-right">
              <div className="h-4 bg-gray-200 rounded w-16 mb-2"></div>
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
        <h3 className="text-base font-sans font-medium text-black">Today</h3>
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

      {activities?.length === 0 ? (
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
                d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          </div>
          <p className="text-gray-500">No recent activity</p>
          <p className="text-sm text-gray-400 mt-1">
            Your transactions will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {activities?.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between"
            >
              <div className="flex items-center space-x-3">
                <div className="size-10.5 shrink-0 relative bg-[#eff6ff] border border-[#bfdbfe] rounded-full flex items-center justify-center">
                  <span className="text-[#007aff]">
                    <WalletIcon />
                  </span>
                  <div className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2">
                    {getActivityIcon(activity)}
                  </div>
                </div>
                <div>
                  <div className="font-inter text-[#21201C] text-sm font-medium">
                    {getActivityDescription(activity)}
                  </div>
                  <div className="text-xs font-inter text-neutral-400">
                    {formatTime(activity.created_at).toUpperCase()}
                    {activity.message && (
                      <span className="ml-2 italic">"{activity.message}"</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className={`font-inter text-sm text-neutral-400`}>
                  {formatAmount(
                    activity.amount,
                    activity.currency,
                    activity.direction,
                  )}
                </div>
                <div
                  className={`text-xs font-inter capitalize ${getStatusColor(
                    activity.status,
                  )}`}
                >
                  {activity.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
