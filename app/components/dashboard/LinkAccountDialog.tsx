"use client";

import { useState, ChangeEvent } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Platform {
  id: string;
  name: string;
  icon: string;
  enabled: boolean;
  description: string;
}

interface LinkAccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  platforms: Platform[];
  linkedPlatforms: string[];
  onLinkAccount: (platform: string, handle: string) => void;
  isLinking: boolean;
}

export function LinkAccountDialog({
  open,
  onOpenChange,
  platforms,
  linkedPlatforms,
  onLinkAccount,
  isLinking,
}: LinkAccountDialogProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [platformHandle, setPlatformHandle] = useState("");
  const [error, setError] = useState<string | null>(null);

  const availableToLink = platforms.filter(
    (platform) => !linkedPlatforms.includes(platform.id) && platform.enabled,
  );

  const handleSelectPlatform = (platformId: string) => {
    setSelectedPlatform(platformId);
    setPlatformHandle("");
    setError(null);
  };

  const handleBackToPlatformSelection = () => {
    setSelectedPlatform(null);
    setPlatformHandle("");
    setError(null);
  };

  const handleSubmit = () => {
    if (!selectedPlatform || !platformHandle.trim()) {
      setError("Please enter a valid platform handle");
      return;
    }
    onLinkAccount(selectedPlatform, platformHandle.trim());
  };

  const selectedPlatformData = selectedPlatform
    ? platforms.find((p) => p.id === selectedPlatform)
    : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Link Social Account</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <p className="text-sm text-gray-600">
            Choose a platform to link to your account. This will allow you to
            receive gifts sent to your social handles.
          </p>

          <div className="space-y-3">
            {!selectedPlatform ? (
              <>
                {availableToLink.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">
                    All available platforms are already linked!
                  </p>
                ) : (
                  availableToLink.map((platform) => (
                    <button
                      key={platform.id}
                      onClick={() => handleSelectPlatform(platform.id)}
                      disabled={isLinking}
                      className="w-full p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={platform.icon}
                          alt={platform.name}
                          className="w-8 h-8"
                        />
                        <div>
                          <div className="font-medium text-gray-900">
                            {platform.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {platform.description}
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                )}

                {platforms
                  .filter((p) => !p.enabled)
                  .map((platform) => (
                    <div
                      key={platform.id}
                      className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 opacity-50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <img
                            src={platform.icon}
                            alt={platform.name}
                            className="w-8 h-8 opacity-50"
                          />
                          <div>
                            <div className="font-medium text-gray-900">
                              {platform.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {platform.description}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          Coming Soon
                        </span>
                      </div>
                    </div>
                  ))}
              </>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                  <img
                    src={selectedPlatformData?.icon}
                    alt={selectedPlatform}
                    className="w-8 h-8"
                  />
                  <div>
                    <div className="font-medium text-gray-900">
                      {selectedPlatformData?.name}
                    </div>
                    <div className="text-sm text-gray-500">
                      Enter your {selectedPlatform} handle
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="handle" className="mb-2 block">
                    {selectedPlatform === "twitter"
                      ? "Twitter Username"
                      : selectedPlatform === "instagram"
                        ? "Instagram Username"
                        : selectedPlatform === "discord"
                          ? "Discord Username"
                          : "Platform Handle"}
                  </Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                      @
                    </span>
                    <Input
                      id="handle"
                      value={platformHandle}
                      onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        setPlatformHandle(e.target.value)
                      }
                      placeholder={`Enter your ${selectedPlatform} handle`}
                      className="pl-8"
                      disabled={isLinking}
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Enter your handle without the @ symbol
                  </p>
                </div>

                <div className="flex space-x-3 pt-2">
                  <Button
                    variant="outline"
                    onClick={handleBackToPlatformSelection}
                    disabled={isLinking}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={isLinking || !platformHandle.trim()}
                    className="flex-1"
                  >
                    {isLinking ? "Linking..." : "Link Account"}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {!selectedPlatform && (
            <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-700">
              <div className="flex items-start space-x-3">
                <div className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5">
                  <svg
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    className="w-4 h-4"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <p>
                    Enter your social media handle to link your account. Once
                    verified, you can receive gifts sent to your social handle.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
