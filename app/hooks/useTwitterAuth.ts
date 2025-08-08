import { useState, useCallback, useEffect } from "react";
import { authAPI } from "../utils/api";
import { twitterOAuth, errorUtils } from "../utils/walletMessage";

interface UseTwitterAuthReturn {
  isLoading: boolean;
  error: string | null;
  initiateTwitterAuth: () => Promise<void>;
  handleCallback: (code: string, state: string) => Promise<boolean>;
  isAuthenticated: boolean;
}

export const useTwitterAuth = (): UseTwitterAuthReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check authentication status on mount
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    setIsAuthenticated(!!token);
  }, []);

  const initiateTwitterAuth = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      // Get OAuth URL from backend
      const response: any = await authAPI.initiateOAuth("twitter");

      if (response.oauth_url) {
        // Redirect to Twitter OAuth - backend will handle the callback
        window.location.href = response.oauth_url;
      } else {
        throw new Error("Failed to get Twitter OAuth URL");
      }
    } catch (err: any) {
      console.error("Twitter OAuth initiation error:", err);
      setError(errorUtils.parseApiError(err));
      setIsLoading(false);
    }
  }, []);

  const handleCallback = useCallback(
    async (code: string, state: string): Promise<boolean> => {
      setIsLoading(true);
      setError(null);

      try {
        // Verify state parameter
        const storedState = sessionStorage.getItem("twitter_oauth_state");
        if (!storedState || storedState !== state) {
          throw new Error("Invalid OAuth state parameter");
        }

        // Clear stored state
        sessionStorage.removeItem("twitter_oauth_state");

        // Exchange code for token
        const response = await authAPI.handleOAuthCallback(
          "twitter",
          code,
          state,
        );

        if (response.success && response.user) {
          setIsAuthenticated(true);
          setIsLoading(false);
          return true;
        } else {
          throw new Error(response.error || "OAuth callback failed");
        }
      } catch (err: any) {
        console.error("Twitter OAuth callback error:", err);
        setError(errorUtils.parseApiError(err));
        setIsLoading(false);
        return false;
      }
    },
    [],
  );

  return {
    isLoading,
    error,
    initiateTwitterAuth,
    handleCallback,
    isAuthenticated,
  };
};

// Hook for handling OAuth callback in components
export const useOAuthCallback = () => {
  const { handleCallback } = useTwitterAuth();

  useEffect(() => {
    // Check if current URL contains OAuth callback parameters
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get("code");
    const state = urlParams.get("state");
    const error = urlParams.get("error");

    if (error) {
      console.error("OAuth error:", error);
      // Handle OAuth error
      return;
    }

    if (code && state) {
      // Handle OAuth callback
      handleCallback(code, state).then((success) => {
        if (success) {
          // Clean up URL and redirect to dashboard
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname,
          );
          window.location.href = "/dashboard";
        }
      });
    }
  }, [handleCallback]);
};
