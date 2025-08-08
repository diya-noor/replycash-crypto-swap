"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import ActivityList from "./ActivityList";
import TokenList from "./TokenList";
import SocialAccountsList from "./SocialAccountsList";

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

interface DashboardTabsProps {
  activeTab: "activity" | "coins" | "social";
  setActiveTab: (tab: "activity" | "coins" | "social") => void;
  activities: Activity[];
  balances: Balance[];
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export default function DashboardTabs({
  activeTab,
  setActiveTab,
  activities,
  balances,
  isLoading = false,
  onRefresh,
  isRefreshing = false,
}: DashboardTabsProps) {
  const tabClass =
    "pb-2 px-4 text-center font-semibold text-sm font-sans bg-transparent border-0 rounded-none border-b-2 border-transparent data-[state=active]:border-gray-900 data-[state=active]:shadow-none data-[state=active]:text-black data-[state=inactive]:text-muted-foreground";

  if (isLoading) {
    return (
      <div>
        {/* Tabs Loading State */}
        <div className="flex space-x-8 mb-6">
          <Skeleton className="h-6 w-16" />
          <Skeleton className="h-6 w-12" />
          <Skeleton className="h-6 w-14" />
        </div>

        {/* Content Loading State */}
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) =>
        setActiveTab(value as "activity" | "coins" | "social")
      }
    >
      <TabsList className="bg-transparent rounded-none border-b mt-6 p-0 h-auto justify-start mb-6">
        <TabsTrigger value="activity" className={cn(tabClass, "")}>
          Activity
        </TabsTrigger>
        <TabsTrigger value="coins" className={cn(tabClass, "")}>
          Coins
        </TabsTrigger>
        <TabsTrigger value="social" className={cn(tabClass, "")}>
          Social
        </TabsTrigger>
      </TabsList>

      <TabsContent value="activity">
        <ActivityList
          activities={activities}
          isLoading={isLoading}
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
        />
      </TabsContent>

      <TabsContent value="coins">
        <TokenList
          tokens={balances}
          isLoading={isLoading}
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
        />
      </TabsContent>

      <TabsContent value="social">
        <SocialAccountsList
          isLoading={isLoading}
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
        />
      </TabsContent>
    </Tabs>
  );
}
