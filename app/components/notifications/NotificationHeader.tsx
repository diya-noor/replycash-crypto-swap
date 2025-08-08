import React from "react";
import { ChevronLeft, Settings, BrushCleaning } from "lucide-react";
import Link from "next/link";

const NotificationHeader: React.FC = () => {
  return (
    <div className="flex items-center justify-between p-4">
      <Link href="/dashboard">
        <button className="p-1">
          <ChevronLeft />
        </button>
      </Link>
      <h1 className="text-lg font-semibold text-gray-900">Notification</h1>
      <div className="flex items-center gap-2">
        <button className="p-1">
          <BrushCleaning className="w-5 h-5 text-gray-600" />
        </button>
        <Link href="/settings">
          <button className="p-1">
            <Settings className="w-5 h-5 text-gray-600" />
          </button>
        </Link>
      </div>
    </div>
  );
};

export default NotificationHeader;
