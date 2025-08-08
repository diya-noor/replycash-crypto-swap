"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import useSendModalStore from "@/stores/send-modal";
import {
  ClaimIcon,
  HistoryIcon,
  HomeIcon,
  SendIcon,
  SettingsIcon,
} from "./icons";

// Types
interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
  onClick?: () => void;
}

// Navigation configuration
const navItems: NavItem[] = [
  {
    href: "/dashboard",
    label: "Home",
    icon: <HomeIcon />,
  },
  {
    href: "#",
    label: "Send",
    icon: <SendIcon />,
    onClick: () => useSendModalStore.getState().open(),
  },
  {
    href: "/claim",
    label: "Claim",
    icon: <ClaimIcon />,
  },
  {
    href: "/history",
    label: "History",
    icon: <HistoryIcon />,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: <SettingsIcon />,
  },
];

// Helper function to determine if a nav item is active
const useIsActiveNav = () => {
  const pathname = usePathname();

  return (href: string): boolean => {
    if (href === "/dashboard") {
      return pathname === "/" || pathname === "/dashboard";
    }
    return pathname.startsWith(href);
  };
};

// Individual navigation item component
const NavItem = ({ item, isActive }: { item: NavItem; isActive: boolean }) => {
  const linkClassName = `flex flex-col gap-1.5 items-center py-2 px-3 rounded-lg transition-colors ${
    isActive ? "text-blue-600" : "black hover:text-gray-600"
  }`;

  const labelClassName = `text-xs ${
    isActive
      ? "text-[#007AFF] font-semibold font-geist"
      : "text-[#484C52] font-inter"
  }`;

  if (item.onClick) {
    return (
      <button onClick={item.onClick} className={linkClassName}>
        <div className="mb-1 size-6">{item.icon}</div>
        <span className={labelClassName}>{item.label}</span>
      </button>
    );
  }

  return (
    <Link href={item.href} className={linkClassName}>
      <div className="mb-1 size-6">{item.icon}</div>
      <span className={labelClassName}>{item.label}</span>
    </Link>
  );
};

// Main component
export default function BottomNavigation() {
  const isActiveNav = useIsActiveNav();

  return (
    <div
      className="fixed grid w-full place-items-center bottom-0 left-0 right-0 bg-white h-[86px] px-4 py-2 z-50"
      style={{
        boxShadow: "0px -1px 3px 3px #0000000D",
      }}
    >
      <div className="flex w-full max-w-md justify-between mx-auto">
        {navItems.map((item) => (
          <NavItem
            key={item.href}
            item={item}
            isActive={isActiveNav(item.href)}
          />
        ))}
      </div>
    </div>
  );
}
