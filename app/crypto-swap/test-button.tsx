'use client';

import { Button } from "@/components/ui/button";
import { useState } from "react";

export function TestButton() {
  const [clicked, setClicked] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('Button clicked!');
    setClicked(true);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t z-50">
      <div className="max-w-md mx-auto">
        <Button 
          onClick={handleClick}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-bold"
        >
          {clicked ? 'Button Clicked!' : 'Click Me (Test Button)'}
        </Button>
        <div className="mt-2 text-center text-sm text-gray-500">
          Check browser console for logs
        </div>
      </div>
    </div>
  );
}
