import { utils } from "near-api-js";
import {
  generateSecureNonceBase64,
  createStandardAuthMessage,
  createNearAuthMessage,
  createEvmAuthMessage,
  createSolanaAuthMessage,
  generateSecureNonce,
} from "./cryptoUtils";
import { getAuthToken } from "./api";

// Message template for NEAR wallet authentication (deprecated - use createStandardAuthMessage)
export const createAuthMessage = (accountId: string, nonce: string): string => {
  return createStandardAuthMessage(accountId, nonce);
};

// Generate a cryptographically secure nonce for authentication
export const generateNonce = (): string => {
  return generateSecureNonceBase64(32);
};

// Create simple NEAR authentication data (for NEAR wallet compatibility)
export const createSimpleNearAuthMessage = (
  recipient?: string,
): {
  message: string;
  nonce: Buffer;
  recipient: string;
  callbackUrl: undefined;
} => {
  return {
    message: "log me in",
    nonce: generateSecureNonce(),
    recipient: recipient || "http://localhost:3100",
    callbackUrl: undefined,
  };
};

// Enhanced message creators using secure crypto utilities
export const createSecureAuthMessage = (
  accountId: string,
  chainType: "near" | "evm" | "solana" = "near",
  domain?: string,
): { message: string; nonce: string } => {
  const nonce = generateSecureNonceBase64();
  let message: string;

  switch (chainType) {
    case "near":
      message = createNearAuthMessage(
        accountId,
        nonce,
        domain || "replycash.near",
      );
      break;
    case "evm":
      message = createEvmAuthMessage(
        accountId,
        nonce,
        domain || "replycash.com",
      );
      break;
    case "solana":
      message = createSolanaAuthMessage(accountId, nonce);
      break;
    default:
      message = createStandardAuthMessage(accountId, nonce);
  }

  return { message, nonce };
};

// Verify NEAR signature (client-side validation)
export const verifyNearSignature = (
  message: string,
  signature: string,
  publicKey: string,
  accountId: string,
): boolean => {
  try {
    // Convert message to bytes
    const messageBytes = new TextEncoder().encode(message);

    // Convert signature from base64
    const signatureBytes = utils.serialize.base_decode(signature);

    // Convert public key
    const pubKey = utils.PublicKey.fromString(publicKey);

    // Verify signature
    return pubKey.verify(messageBytes, signatureBytes);
  } catch (error) {
    console.error("Error verifying NEAR signature:", error);
    return false;
  }
};

// Twitter OAuth utilities
export const twitterOAuth = {
  // Generate Twitter OAuth URL
  generateAuthUrl: (
    clientId: string,
    redirectUri: string,
    state: string,
  ): string => {
    const params = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "tweet.read users.read",
      state: state,
      code_challenge_method: "plain",
      code_challenge: state, // Using state as code challenge for simplicity
    });

    return `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
  },

  // Generate state parameter for OAuth
  generateState: (): string => {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  },

  // Parse OAuth callback parameters
  parseCallback: (
    url: string,
  ): { code?: string; state?: string; error?: string } => {
    const urlParams = new URLSearchParams(url.split("?")[1]);
    return {
      code: urlParams.get("code") || undefined,
      state: urlParams.get("state") || undefined,
      error: urlParams.get("error") || undefined,
    };
  },
};

// General authentication utilities
export const authUtils = {
  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    if (typeof window === "undefined") return false;
    const token = getAuthToken();
    return !!token;
  },

  // Get user data from JWT token (basic parsing)
  getUserFromToken: (): any => {
    if (typeof window === "undefined") return null;

    const token = localStorage.getItem("jwt_token");
    if (!token) return null;

    try {
      // Parse JWT payload (basic implementation)
      const payload = token.split(".")[1];
      const decoded = atob(payload);
      return JSON.parse(decoded);
    } catch (error) {
      console.error("Error parsing JWT token:", error);
      return null;
    }
  },

  // Check if token is expired
  isTokenExpired: (): boolean => {
    const user = authUtils.getUserFromToken();
    if (!user || !user.exp) return true;

    const currentTime = Math.floor(Date.now() / 1000);
    return user.exp < currentTime;
  },
};

// Validation utilities
export const validation = {
  // Validate social media handle
  validateHandle: (platform: string, handle: string): boolean => {
    const patterns = {
      twitter: /^@?[A-Za-z0-9_]{1,15}$/,
      instagram: /^@?[A-Za-z0-9_.]{1,30}$/,
      discord: /^.{2,32}#[0-9]{4}$|^@?[A-Za-z0-9_.]{2,32}$/,
    };

    const pattern = patterns[platform as keyof typeof patterns];
    return pattern ? pattern.test(handle) : false;
  },

  // Validate email
  validateEmail: (email: string): boolean => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email);
  },

  // Validate amount
  validateAmount: (amount: string | number): boolean => {
    const num = typeof amount === "string" ? parseFloat(amount) : amount;
    return !isNaN(num) && num > 0 && num <= 1000000; // Max 1M for safety
  },

  // Validate NEAR account ID
  validateNearAccountId: (accountId: string): boolean => {
    // Basic NEAR account ID validation
    const nearPattern = /^[a-z0-9._-]+\.near$|^[a-f0-9]{64}$/;
    return nearPattern.test(accountId);
  },
};

// Error handling utilities
export const errorUtils = {
  // Parse API error
  parseApiError: (error: any): string => {
    if (typeof error === "string") return error;
    if (error?.message) return error.message;
    if (error?.data?.error) return error.data.error;
    if (error?.data?.message) return error.data.message;
    return "An unexpected error occurred";
  },

  // Check if error is network related
  isNetworkError: (error: any): boolean => {
    return (
      error?.code === "NETWORK_ERROR" ||
      error?.message?.includes("Network Error") ||
      error?.status === 0
    );
  },

  // Check if error is authentication related
  isAuthError: (error: any): boolean => {
    return error?.status === 401 || error?.status === 403;
  },
};

export default {
  createAuthMessage,
  generateNonce,
  createSimpleNearAuthMessage,
  verifyNearSignature,
  twitterOAuth,
  authUtils,
  validation,
  errorUtils,
};
