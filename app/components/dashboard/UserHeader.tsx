"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, ChevronDown, Copy } from "lucide-react";

import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User, Settings, HelpCircle, LogOut } from "lucide-react";

interface User {
  id: string;
  wallet_address?: string;
  wallet_chain?: string;
  is_custodial: boolean;
  created_at: string;
}

interface UserHeaderProps {
  user: User | null;
  isLoading?: boolean;
  onLogout?: () => void;
}

export default function UserHeader({
  user,
  isLoading = false,
  onLogout,
}: UserHeaderProps) {
  const formatAddress = (address: string) => {
    if (!address) return "";
    if (address.length <= 20) return address;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getWalletDisplayName = () => {
    console.log("User named:", user);
    if (!user?.wallet_address) return "Guest User";

    // If it's a NEAR account (ends with .near)
    if (user.wallet_address.endsWith(".near")) {
      return user.wallet_address;
    }

    // For other chains, show formatted address
    return formatAddress(user.wallet_address);
  };

  const getWalletTypeDisplay = () => {
    if (!user) return "";

    const chain = user.wallet_chain
      ? user.wallet_chain.toUpperCase()
      : "Unknown";
    const type = user.is_custodial ? "Custodial" : "External";

    return `${chain} • ${type}`;
  };

  const getUserAvatar = () => {
    // Generate a simple avatar based on wallet address
    const colors = [
      "from-blue-500 to-purple-600",
      "from-green-500 to-blue-600",
      "from-purple-500 to-pink-600",
      "from-yellow-500 to-red-600",
      "from-indigo-500 to-purple-600",
    ];

    const colorIndex = user?.wallet_address
      ? user.wallet_address.charCodeAt(0) % colors.length
      : 0;

    return colors[colorIndex];
  };

  if (isLoading) {
    return (
      <div className="flex flex-col justify-between gap-6 mb-6">
        <div className="flex items-center justify-end">
          <Skeleton className="w-6 h-6 rounded" />
        </div>
        <div className="flex items-center space-x-3">
          <Skeleton className="w-12 h-12 rounded-full" />
          <div>
            <div className="flex items-center gap-0">
              <Skeleton className="h-6 w-32 mb-1" />
              <Skeleton className="w-8 h-8 ml-1" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-6 mb-6">
      <div className="flex items-center justify-end">
        <Link href="/notifications">
          <Bell />
        </Link>
      </div>
      <div className="flex items-center space-x-3">
        <div
          className={`w-12 h-12 bg-gradient-to-br ${getUserAvatar()} rounded-full flex items-center justify-center`}
        >
          <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
            <span className="text-lg">
              {user?.wallet_address
                ? user.wallet_address.charAt(0).toUpperCase()
                : "👤"}
            </span>
          </div>
        </div>
        <div>
          <h1 className="text-xl font-inter flex items-center gap-0 font-semibold text-black">
            <span>{getWalletDisplayName()} </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="p-0 h-8 w-8">
                  <ChevronDown className="size-5 text-neutral-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Account</p>
                    <p className="text-xs text-gray-500 truncate">{user?.id}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link
                    href="/settings"
                    className="flex items-center space-x-2"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuItem asChild>
                  <Link href="/help" className="flex items-center space-x-2">
                    <HelpCircle className="h-4 w-4" />
                    <span>Help & Support</span>
                  </Link>
                </DropdownMenuItem>

                {onLogout && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={onLogout}
                      className="text-red-600 focus:text-red-600 focus:bg-red-50"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      <span>Sign Out</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </h1>
          <p className="font-inter text-neutral-400 text-sm flex items-center gap-3">
            <span>{getWalletTypeDisplay()}</span>
            <Button
              variant={"ghost"}
              size="icon"
              className="size-auto"
              onClick={() => {
                navigator.clipboard.writeText(user?.wallet_address || "");
                toast.success("Wallet address copied to clipboard");
              }}
            >
              <Copy className="size-5" />
            </Button>
          </p>
        </div>
      </div>
    </div>
  );
}
