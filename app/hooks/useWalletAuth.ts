"use client";

import { useState, useCallback, useEffect } from "react";
import { useWalletContext } from "../contexts/WalletContext";
import { ChainType } from "../types/wallet";
import { authAPI } from "../utils/api";
import {
  createSecureAuthMessage,
  createSimpleNearAuthMessage,
} from "../utils/walletMessage";
import { useWalletSelector } from "../providers/WalletSelectorProvider";
import { useSignMessage, useAccount } from "wagmi";
import { useWallet } from "@solana/wallet-adapter-react";

interface AuthState {
  isConnecting: boolean;
  isAuthenticating: boolean;
  isAuthenticated: boolean;
  error: string | null;
  step: "idle" | "connecting" | "signing" | "authenticating" | "complete";
}

interface UseWalletAuthReturn {
  state: AuthState;
  authenticateWallet: (
    chainType: ChainType,
    connector?: any,
  ) => Promise<boolean>;
  disconnect: () => Promise<void>;
  clearError: () => void;
}

export const useWalletAuth = (): UseWalletAuthReturn => {
  const { signIn, signOut, state: walletState } = useWalletContext();
  const nearWallet = useWalletSelector();
  const { signMessageAsync } = useSignMessage();
  const evmWalletAccount = useAccount();
  const solanaWallet = useWallet();

  const [authState, setAuthState] = useState<AuthState>({
    isConnecting: false,
    isAuthenticating: false,
    isAuthenticated: false,
    error: null,
    step: "idle",
  });

  const [pendingChainType, setPendingChainType] = useState<ChainType | null>(
    null,
  );

  // React to wallet connection changes
  useEffect(() => {
    if (
      walletState.isConnected &&
      authState.step === "connecting" &&
      pendingChainType &&
      walletState.address
    ) {
      console.log("Wallet connected, proceeding to signing...");
      // Move to signing and start the signing process
      handleSigning(pendingChainType, walletState.address);
    }
  }, [
    walletState.isConnected,
    walletState.address,
    authState.step,
    pendingChainType,
  ]);

  const clearError = useCallback(() => {
    setAuthState((prev) => ({ ...prev, error: null }));
  }, []);

  const updateState = useCallback((updates: Partial<AuthState>) => {
    setAuthState((prev) => ({ ...prev, ...updates }));
  }, []);

  const getCurrentWalletAddress = useCallback(
    (chainType: ChainType): string | undefined => {
      switch (chainType) {
        case ChainType.Near:
          return nearWallet.accountId || walletState.address;
        case ChainType.EVM:
          return evmWalletAccount.address || walletState.address;
        case ChainType.Solana:
          return solanaWallet.publicKey?.toBase58() || walletState.address;
        default:
          return walletState.address;
      }
    },
    [
      nearWallet.accountId,
      evmWalletAccount.address,
      solanaWallet.publicKey,
      walletState.address,
    ],
  );

  const signMessageForChain = useCallback(
    async (
      chainType: ChainType,
      message: string,
      address: string,
    ): Promise<{ signature: string; publicKey: string; nonce: any }> => {
      switch (chainType) {
        case ChainType.Near: {
          const wallet = await nearWallet.selector.wallet();

          // Use simple message format for NEAR
          const authData = createSimpleNearAuthMessage();

          // Sign the message
          const signedMessage = await wallet.signMessage({
            ...authData,
          });

          if (!signedMessage) {
            throw new Error("Failed to sign message with NEAR wallet");
          }

          console.log(
            "signedMessage",
            signedMessage,
            Buffer.from(signedMessage.signature).toString("base64"),
            authData,
          );

          return {
            signature: signedMessage.signature,
            publicKey: signedMessage.publicKey.toString(),
            nonce: Array.from(authData.nonce),
          };
        }

        case ChainType.EVM: {
          if (!signMessageAsync) {
            throw new Error("EVM signing not available");
          }

          const signature = await signMessageAsync({ message });

          return {
            signature,
            publicKey: address, // For EVM, we use the address as identifier
            nonce: message,
          };
        }

        case ChainType.Solana: {
          if (!solanaWallet.signMessage || !solanaWallet.publicKey) {
            throw new Error(
              "Solana wallet not connected or signing not supported",
            );
          }

          const messageBytes = new TextEncoder().encode(message);
          const signatureBytes = await solanaWallet.signMessage(messageBytes);

          return {
            signature: Buffer.from(signatureBytes).toString("base64"),
            publicKey: solanaWallet.publicKey.toString(),
            nonce: message,
          };
        }

        default:
          throw new Error(`Unsupported chain type: ${chainType}`);
      }
    },
    [nearWallet, signMessageAsync, solanaWallet],
  );

  const handleSigning = useCallback(
    async (chainType: ChainType, address: string) => {
      try {
        console.log("Starting signing process for:", chainType, address);

        // Move to signing step
        updateState({
          isConnecting: false,
          isAuthenticating: true,
          step: "signing",
        });

        // Create authentication message
        let message: string;
        let nonce: string;

        if (chainType === ChainType.Near) {
          // For NEAR, use simple format
          message = "log me in";
          nonce = "simple-nonce"; // This will be overridden in signMessageForChain
        } else {
          // For other chains, use secure format
          const chainTypeStr = chainType === ChainType.EVM ? "evm" : "solana";
          const secureAuth = createSecureAuthMessage(
            address,
            chainTypeStr,
            chainType === ChainType.EVM ? "replycash.com" : undefined,
          );
          message = secureAuth.message;
          nonce = secureAuth.nonce;
        }

        // Sign the message
        const {
          signature,
          publicKey,
          nonce: signedNonce,
        } = await signMessageForChain(chainType, message, address);

        updateState({ step: "authenticating" });

        // Send to backend for verification and JWT
        const authData = {
          account_id: address,
          signature,
          public_key: publicKey,
          nonce: Array.isArray(signedNonce)
            ? signedNonce
            : Array.from(new TextEncoder().encode(signedNonce)),
          message: chainType === ChainType.Near ? "log me in" : message,
          recipient:
            chainType === ChainType.Near
              ? "http://localhost:3100"
              : "replycash",
        };

        const response = await authAPI.authenticateWithWallet(authData);

        updateState({
          isConnecting: false,
          isAuthenticating: false,
          isAuthenticated: true,
          error: null,
          step: "complete",
        });

        // Clear pending chain type
        setPendingChainType(null);
      } catch (error: any) {
        console.error("Wallet signing failed:", error);

        updateState({
          isConnecting: false,
          isAuthenticating: false,
          isAuthenticated: false,
          error: getDetailedErrorMessage(error, chainType),
          step: "idle",
        });

        // Clear pending chain type on error
        setPendingChainType(null);
      }
    },
    [updateState, signMessageForChain],
  );

  const authenticateWallet = useCallback(
    async (chainType: ChainType, connector?: any): Promise<boolean> => {
      try {
        updateState({
          isConnecting: true,
          isAuthenticating: false,
          error: null,
          step: "connecting",
        });

        // Check if wallet is already connected
        const currentAddress = getCurrentWalletAddress(chainType);
        console.log("Current wallet state:", {
          chainType,
          address: currentAddress,
          isConnected: walletState.isConnected,
          walletState,
        });

        if (currentAddress && walletState.isConnected) {
          console.log("Wallet already connected, proceeding to signing");
          await handleSigning(chainType, currentAddress);
          return authState.isAuthenticated;
        } else {
          console.log("Initiating wallet connection for:", chainType);

          // Set pending chain type so useEffect can handle when connection completes
          setPendingChainType(chainType);

          // Initiate wallet connection
          await signIn({ id: chainType, connector });

          // Return true - the actual authentication will complete via useEffect
          return true;
        }
      } catch (error: any) {
        console.error("Wallet authentication failed:", error);

        updateState({
          isConnecting: false,
          isAuthenticating: false,
          isAuthenticated: false,
          error: getDetailedErrorMessage(error, chainType),
          step: "idle",
        });

        // Clear pending chain type on error
        setPendingChainType(null);
        return false;
      }
    },
    [
      signIn,
      getCurrentWalletAddress,
      handleSigning,
      updateState,
      walletState,
      authState.isAuthenticated,
    ],
  );

  const disconnect = useCallback(async () => {
    try {
      // Determine which wallet to disconnect based on current connections
      let chainToDisconnect: ChainType | null = null;

      if (nearWallet.accountId || walletState.chainType === ChainType.Near) {
        chainToDisconnect = ChainType.Near;
      } else if (
        evmWalletAccount.address ||
        walletState.chainType === ChainType.EVM
      ) {
        chainToDisconnect = ChainType.EVM;
      } else if (
        solanaWallet.publicKey ||
        walletState.chainType === ChainType.Solana
      ) {
        chainToDisconnect = ChainType.Solana;
      }

      if (chainToDisconnect) {
        await signOut({ id: chainToDisconnect });
      }

      // Clear auth state
      updateState({
        isConnecting: false,
        isAuthenticating: false,
        isAuthenticated: false,
        error: null,
        step: "idle",
      });

      // Clear pending chain type
      setPendingChainType(null);

      // Clear any stored tokens
      if (typeof window !== "undefined") {
        localStorage.removeItem("jwt_token");
      }
    } catch (error: any) {
      console.error("Disconnect failed:", error);
      updateState({ error: error.message || "Disconnect failed" });
    }
  }, [
    nearWallet.accountId,
    evmWalletAccount.address,
    solanaWallet.publicKey,
    walletState.chainType,
    signOut,
    updateState,
  ]);

  return {
    state: authState,
    authenticateWallet,
    disconnect,
    clearError,
  };
};

// Helper function to provide detailed error messages based on error type and chain
const getDetailedErrorMessage = (error: any, chainType: ChainType): string => {
  const errorMessage = error.message || error.toString();

  // Network-related errors
  if (
    errorMessage.includes("Network Error") ||
    errorMessage.includes("fetch")
  ) {
    return "Network connection failed. Please check your internet connection and try again.";
  }

  // Wallet connection errors
  if (
    errorMessage.includes("connection failed") ||
    errorMessage.includes("not connected") ||
    errorMessage.includes("timeout")
  ) {
    return `Failed to connect to your ${chainType.toUpperCase()} wallet. Please ensure it's installed and unlocked.`;
  }

  // User rejection errors
  if (
    errorMessage.includes("rejected") ||
    errorMessage.includes("denied") ||
    errorMessage.includes("cancelled")
  ) {
    return "Transaction was rejected. Please approve the signature request in your wallet to authenticate.";
  }

  // Signature-related errors
  if (errorMessage.includes("sign") || errorMessage.includes("signature")) {
    return "Failed to sign authentication message. Please try again and approve the signature request.";
  }

  // Backend authentication errors
  if (errorMessage.includes("401") || errorMessage.includes("unauthorized")) {
    return "Authentication failed. The signature could not be verified. Please try connecting again.";
  }

  // Chain-specific error messages
  switch (chainType) {
    case ChainType.Near:
      if (errorMessage.includes("AccountDoesNotExist")) {
        return "NEAR account not found. Please ensure you're using the correct account.";
      }
      if (errorMessage.includes("InvalidAccountId")) {
        return "Invalid NEAR account ID. Please check your account name.";
      }
      break;
    case ChainType.EVM:
      if (
        errorMessage.includes("MetaMask") ||
        errorMessage.includes("wallet_")
      ) {
        return "MetaMask error occurred. Please ensure MetaMask is unlocked and try again.";
      }
      break;
    case ChainType.Solana:
      if (errorMessage.includes("WalletNotConnectedError")) {
        return "Solana wallet not connected. Please connect your wallet first.";
      }
      break;
  }

  // Generic fallback
  return errorMessage || "Authentication failed. Please try again.";
};
