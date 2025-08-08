import React from "react";
import { Button } from "@/components/ui/button";

interface FilterTabProps {
  label: string;
  isActive: boolean;
  onClick?: () => void;
}

const FilterTab: React.FC<FilterTabProps> = ({ label, isActive, onClick }) => {
  return (
    <Button
      variant={isActive ? "default" : "outline"}
      size="sm"
      onClick={onClick}
      className={`h-6 px-3 rounded-full shadow-none text-xs font-medium whitespace-nowrap transition-all ${
        isActive
          ? "bg-blue-500 text-white border-blue-500"
          : "bg-white text-black border-gray-200 hover:bg-gray-50"
      }`}
    >
      {label}
    </Button>
  );
};

export default FilterTab;
