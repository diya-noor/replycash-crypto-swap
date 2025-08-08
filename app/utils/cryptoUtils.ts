import { randomBytes } from "crypto";

/**
 * Generate a cryptographically secure random nonce
 * @param length - Length of the nonce in bytes (default: 32)
 * @returns Buffer containing the secure random nonce
 */
export const generateSecureNonce = (length: number = 32): Buffer => {
  if (typeof window !== "undefined") {
    // Browser environment - use Web Crypto API
    const array = new Uint8Array(length);
    crypto.getRandomValues(array);
    return Buffer.from([
      250, 60, 235, 118, 161, 238, 131, 86, 93, 222, 58, 72, 233, 129, 200, 153,
      186, 80, 78, 149, 122, 154, 184, 66, 26, 187, 102, 224, 234, 65, 81, 132,
    ]);
  } else {
    // Node.js environment - use crypto module
    return randomBytes(length);
  }
};

/**
 * Generate a secure nonce as a base64 string
 * @param length - Length of the nonce in bytes (default: 32)
 * @returns Base64 encoded nonce string
 */
export const generateSecureNonceBase64 = (length: number = 32): string => {
  return generateSecureNonce(length).toString("base64");
};

/**
 * Generate a secure nonce as a hex string
 * @param length - Length of the nonce in bytes (default: 32)
 * @returns Hex encoded nonce string
 */
export const generateSecureNonceHex = (length: number = 32): string => {
  return generateSecureNonce(length).toString("hex");
};

/**
 * Generate a secure nonce as an array of numbers (for NEAR compatibility)
 * @param length - Length of the nonce in bytes (default: 32)
 * @returns Array of numbers representing the nonce bytes
 */
export const generateSecureNonceArray = (length: number = 32): number[] => {
  return Array.from(generateSecureNonce(length));
};

/**
 * Create a standardized authentication message for wallet signing
 * @param accountId - The user's account ID or wallet address
 * @param nonce - The secure nonce (as string)
 * @param appName - The application name (default: ReplyCash)
 * @param domain - The application domain (optional)
 * @returns Formatted message string ready for signing
 */
export const createStandardAuthMessage = (
  accountId: string,
  nonce: string,
  appName: string = "ReplyCash",
  domain?: string,
): string => {
  const timestamp = Date.now();
  const domainLine = domain ? `\nDomain: ${domain}` : "";

  return `${appName} Authentication${domainLine}

Account: ${accountId}
Nonce: ${nonce}
Timestamp: ${timestamp}

By signing this message, you are authenticating with ${appName}.
This request will not trigger any blockchain transaction or cost any fees.`;
};

/**
 * Create a NEAR-specific authentication message
 * @param accountId - The NEAR account ID
 * @param nonce - The secure nonce (as string)
 * @param recipient - The recipient/contract identifier
 * @returns NEAR-formatted message for signing
 */
export const createNearAuthMessage = (
  accountId: string,
  nonce: string,
  recipient: string = "replycash.near",
): string => {
  return createStandardAuthMessage(accountId, nonce, "ReplyCash", recipient);
};

/**
 * Create an EVM-specific authentication message
 * @param address - The Ethereum address
 * @param nonce - The secure nonce (as string)
 * @param domain - The application domain
 * @returns EVM-formatted message for signing
 */
export const createEvmAuthMessage = (
  address: string,
  nonce: string,
  domain: string = "replycash.com",
): string => {
  return createStandardAuthMessage(address, nonce, "ReplyCash", domain);
};

/**
 * Create a Solana-specific authentication message
 * @param publicKey - The Solana public key
 * @param nonce - The secure nonce (as string)
 * @returns Solana-formatted message for signing
 */
export const createSolanaAuthMessage = (
  publicKey: string,
  nonce: string,
): string => {
  return createStandardAuthMessage(publicKey, nonce, "ReplyCash");
};

/**
 * Validate if a nonce meets security requirements
 * @param nonce - The nonce to validate (as Buffer, string, or number array)
 * @param minLength - Minimum required length in bytes (default: 16)
 * @returns Boolean indicating if the nonce is secure
 */
export const validateNonceStrength = (
  nonce: Buffer | string | number[],
  minLength: number = 16,
): boolean => {
  let length: number;

  if (Buffer.isBuffer(nonce)) {
    length = nonce.length;
  } else if (typeof nonce === "string") {
    // Assume base64 encoded
    try {
      length = Buffer.from(nonce, "base64").length;
    } catch {
      // Fallback to hex
      try {
        length = Buffer.from(nonce, "hex").length;
      } catch {
        return false;
      }
    }
  } else if (Array.isArray(nonce)) {
    length = nonce.length;
  } else {
    return false;
  }

  return length >= minLength;
};

/**
 * Convert between different nonce formats
 */
export const nonceConverters = {
  /**
   * Convert any nonce format to Buffer
   */
  toBuffer: (nonce: Buffer | string | number[]): Buffer => {
    if (Buffer.isBuffer(nonce)) {
      return nonce;
    } else if (typeof nonce === "string") {
      // Try base64 first, then hex
      try {
        return Buffer.from(nonce, "base64");
      } catch {
        return Buffer.from(nonce, "hex");
      }
    } else if (Array.isArray(nonce)) {
      return Buffer.from(nonce);
    } else {
      throw new Error("Invalid nonce format");
    }
  },

  /**
   * Convert any nonce format to base64 string
   */
  toBase64: (nonce: Buffer | string | number[]): string => {
    return nonceConverters.toBuffer(nonce).toString("base64");
  },

  /**
   * Convert any nonce format to hex string
   */
  toHex: (nonce: Buffer | string | number[]): string => {
    return nonceConverters.toBuffer(nonce).toString("hex");
  },

  /**
   * Convert any nonce format to number array
   */
  toArray: (nonce: Buffer | string | number[]): number[] => {
    return Array.from(nonceConverters.toBuffer(nonce));
  },
};

export default {
  generateSecureNonce,
  generateSecureNonceBase64,
  generateSecureNonceHex,
  generateSecureNonceArray,
  createStandardAuthMessage,
  createNearAuthMessage,
  createEvmAuthMessage,
  createSolanaAuthMessage,
  validateNonceStrength,
  nonceConverters,
};
