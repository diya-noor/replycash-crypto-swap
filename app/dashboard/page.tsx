"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authAPI, balanceAPI, giftAPI, setAuthToken } from "../utils/api";
import { authUtils } from "../utils/walletMessage";
import { useWalletContext } from "../contexts/WalletContext";
import { ChainType } from "../types/wallet";
import BalanceCard from "../components/dashboard/BalanceCard";
import BottomNavigation from "../components/dashboard/BottomNavigation";
import UserHeader from "../components/dashboard/UserHeader";
import NotificationsCarousel from "../components/dashboard/NotificationsCarousel";
import DashboardTabs from "../components/dashboard/DashboardTabs";

interface User {
  id: string;
  wallet_address?: string;
  wallet_chain?: string;
  is_custodial: boolean;
  created_at: string;
}

interface Balance {
  token_id: string;
  symbol: string;
  name: string;
  total_amount_decimal: number;
  total_usd_value: number;
  icon_url?: string;
  decimals: number;
}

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

export default function Dashboard() {
  const router = useRouter();
  const { signOut } = useWalletContext();
  const [user, setUser] = useState<User | null>(null);
  const [balances, setBalances] = useState<Balance[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [totalUsdValue, setTotalUsdValue] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"activity" | "coins" | "social">(
    "activity",
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const token = window.location.hash.split("=")[1];
    if (token) {
      setAuthToken(token);
      router.replace("/dashboard");
    }
    const fetchDashboardData = async () => {
      console.log("just nego 1...");
      try {
        // Check if user is authenticated
        if (!authUtils.isAuthenticated()) {
          window.location.href = "/auth/signin";
          return;
        }

        // Fetch all data in parallel
        const [userResponse, balancesResponse, activitiesResponse] =
          await Promise.all([
            authAPI.getCurrentUser(),
            balanceAPI.getBalances(),
            // Fetch activities with a limit of 10
            giftAPI.getUserActivities(10),
          ]);

        setUser(userResponse as any as User);
        console.log("User data:", userResponse);
        console.log("Balances data:", balancesResponse);
        setBalances((balancesResponse as any)?.balances || []);
        setTotalUsdValue((balancesResponse as any)?.total_usd_value || 0);
        setActivities((activitiesResponse as any)?.activities || []);
      } catch (err: any) {
        console.error("Failed to fetch dashboard data:", err);
        setError(err.message || "Failed to load dashboard");

        // If unauthorized, redirect to login
        if (err.status === 401) {
          window.location.href = "/auth/signin";
        }
      } finally {
        setIsLoading(false);
      }
    };

    // need to fetch user

    fetchDashboardData();
  }, [router]);

  const handleRefreshBalances = async () => {
    setIsRefreshing(true);
    try {
      await balanceAPI.refreshBalances();
      const balancesResponse = await balanceAPI.getBalances();
      setBalances((balancesResponse as any)?.balances || []);
      setTotalUsdValue((balancesResponse as any)?.total_usd_value || 0);
    } catch (error) {
      console.error("Failed to refresh balances:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Call backend logout
      await authAPI.logout();
    } catch (error) {
      console.error("Backend logout failed:", error);
    } finally {
      // Clear local storage
      localStorage.removeItem("jwt_token");

      // Disconnect wallet if connected
      try {
        if (user?.wallet_chain) {
          const chainType = user.wallet_chain.toLowerCase();
          if (chainType === "near") {
            await signOut({ id: ChainType.Near });
          } else if (chainType === "ethereum" || chainType === "evm") {
            await signOut({ id: ChainType.EVM });
          } else if (chainType === "solana") {
            await signOut({ id: ChainType.Solana });
          }
        }
      } catch (walletError) {
        console.error("Wallet disconnect failed:", walletError);
      }

      // Redirect to home
      window.location.href = "/";
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-6 h-6 text-red-600"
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
          </div>
          <h2 className="text-lg font-semibold text-gray-900 mb-2">
            Error Loading Dashboard
          </h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-md mx-auto bg-white pb-20">
      {/* Header Section */}
      <div className="bg-white px-4 py-6">
        {/* User Header */}
        <UserHeader user={user} isLoading={isLoading} onLogout={handleLogout} />

        {/* Balance Section */}
        <BalanceCard
          balance={totalUsdValue}
          percentageChange={6.31}
          isLoading={isLoading}
          onRefresh={handleRefreshBalances}
          isRefreshing={isRefreshing}
        />

        <NotificationsCarousel isLoading={isLoading} />
        <DashboardTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activities={activities}
          balances={balances}
          isLoading={isLoading}
          onRefresh={handleRefreshBalances}
          isRefreshing={isRefreshing}
        />
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}
