import { useState, useCallback } from "react";
import { useWalletSelector } from "../providers/WalletSelectorProvider";
import { authAPI } from "../utils/api";
import {
  verifyNearSignature,
  createSimpleNearAuthMessage,
} from "../utils/walletMessage";

interface UseNearAuthReturn {
  isLoading: boolean;
  error: string | null;
  authenticateWithNear: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

export const useNearAuth = (): UseNearAuthReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { selector, modal, accountId } = useWalletSelector();

  const authenticateWithNear = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if wallet is connected
      if (!accountId) {
        setError("No NEAR wallet connected. Please connect your wallet first.");
        modal.show();
        return false;
      }

      // Get wallet instance
      const wallet = await selector.wallet();

      // Create simple authentication message
      const messageData = createSimpleNearAuthMessage();

      console.log("messageData", messageData);

      const signResult = await wallet.signMessage(messageData);

      if (!signResult) {
        throw new Error(
          "Message signing failed. Please approve the signature request in your NEAR wallet.",
        );
      }

      // Extract signature and public key
      const { signature, publicKey } = signResult;
      const signatureBase64 = Buffer.from(signature).toString("base64");
      const publicKeyString = publicKey.toString();

      // Send authentication request to backend with correct payload structure
      const authResponse = await authAPI.authenticateWithWallet({
        account_id: accountId,
        public_key: publicKeyString,
        signature: signatureBase64,
        message: messageData.message,
        recipient: messageData.recipient,
        nonce: Array.from(messageData.nonce),
      });

      if (authResponse.success || authResponse.token) {
        return true;
      } else {
        throw new Error(
          authResponse.error ||
            "Backend authentication failed. Please try again.",
        );
      }
    } catch (err: any) {
      console.error("NEAR authentication error:", err);
      setError(getDetailedNearErrorMessage(err));
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [accountId, selector, modal]);

  const signOut = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);

    try {
      // Sign out from backend
      await authAPI.logout();

      // Sign out from NEAR wallet
      const wallet = await selector.wallet();
      await wallet.signOut();
    } catch (err: any) {
      console.error("Sign out error:", err);
      setError(err.message || "Sign out failed");
    } finally {
      setIsLoading(false);
    }
  }, [selector]);

  return {
    isLoading,
    error,
    authenticateWithNear,
    signOut,
  };
};

// Helper function to provide detailed error messages for NEAR-specific errors
const getDetailedNearErrorMessage = (error: any): string => {
  const errorMessage = error.message || error.toString();

  // User rejection errors
  if (
    errorMessage.includes("rejected") ||
    errorMessage.includes("denied") ||
    errorMessage.includes("cancelled")
  ) {
    return "Signature request was rejected. Please approve the signature request in your NEAR wallet to authenticate.";
  }

  // Wallet not connected errors
  if (
    errorMessage.includes("not connected") ||
    errorMessage.includes("AccountDoesNotExist")
  ) {
    return "NEAR wallet not properly connected. Please ensure your wallet is connected and try again.";
  }

  // Network errors
  if (errorMessage.includes("Network") || errorMessage.includes("fetch")) {
    return "Network error occurred. Please check your connection and try again.";
  }

  // Signature verification errors
  if (errorMessage.includes("signature") || errorMessage.includes("verify")) {
    return "Signature verification failed. Please try signing the message again.";
  }

  // Backend errors
  if (errorMessage.includes("401") || errorMessage.includes("unauthorized")) {
    return "Authentication failed on the server. The signature could not be verified.";
  }

  // Invalid account errors
  if (errorMessage.includes("InvalidAccountId")) {
    return "Invalid NEAR account ID. Please check your account name and try again.";
  }

  // Modal or wallet selector errors
  if (errorMessage.includes("modal") || errorMessage.includes("selector")) {
    return "Wallet selector error. Please refresh the page and try again.";
  }

  // Generic fallback with more helpful message
  return (
    errorMessage ||
    "NEAR authentication failed. Please ensure your wallet is connected and try again."
  );
};
