"use client";

import React from "react";
import NotificationHeader from "../components/notifications/NotificationHeader";
import FilterTab from "../components/notifications/FilterTab";
import NotificationList from "../components/notifications/NotificationList";
import BottomNavigation from "../components/dashboard/BottomNavigation";

const NotificationPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = React.useState("All");

  const filterTabs = [
    "All",
    "Transaction",
    "System Notification",
    "Latest Event",
    "Payments",
    "Security",
    "Updates",
  ];

  const handleFilterChange = (filter: string) => {
    setActiveFilter(filter);
  };

  return (
    <div
      className="bg-white mx-auto max-w-md"
      style={{
        height: "800px",
        position: "relative",
      }}
    >
      {/* Header */}
      <NotificationHeader />

      {/* Filter Tabs */}
      <div className="px-4 py-2">
        <div
          className="flex gap-2 overflow-x-auto"
          style={{
            WebkitOverflowScrolling: "touch",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          {filterTabs.map((tab) => (
            <FilterTab
              key={tab}
              label={tab}
              isActive={activeFilter === tab}
              onClick={() => handleFilterChange(tab)}
            />
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <NotificationList activeFilter={activeFilter} />

      {/* Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
};

export default NotificationPage;
