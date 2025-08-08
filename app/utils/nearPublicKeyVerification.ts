import { providers } from "near-api-js";
import type {
  BlockId,
  BlockReference,
  Finality,
} from "near-api-js/lib/providers/provider";
import { useWalletSelector } from "../providers/WalletSelectorProvider";

interface QueryContractParams {
  nearClient: providers.Provider;
  contractId: string;
  methodName: string;
  args: Record<string, any>;
  blockId?: Finality;
}

interface NearTransaction {
  receiverId: string;
  actions: Array<{
    type: "FunctionCall";
    params: {
      methodName: string;
      args: Record<string, any>;
      gas: string;
      deposit: string;
    };
  }>;
}

// Get the intents contract ID from environment or default
const getIntentsContractId = (): string => {
  return process.env.NEXT_PUBLIC_NEAR_CONTRACT_ID || "intents.near";
};

// Get NEAR RPC provider
const getNearProvider = (): providers.Provider => {
  const rpcUrl =
    process.env.NEXT_PUBLIC_NEAR_RPC_URL || "https://rpc.mainnet.near.org";
  return new providers.JsonRpcProvider({ url: rpcUrl });
};

// Query a contract method
export async function queryContract({
  nearClient,
  contractId,
  methodName,
  args,
}: QueryContractParams): Promise<any> {
  try {
    const result = await nearClient.query({
      request_type: "call_function",
      finality: "optimistic",
      account_id: contractId,
      method_name: methodName,
      args_base64: Buffer.from(JSON.stringify(args)).toString("base64"),
    });

    console.log("where you been used blud...", result);

    if ("result" in result && result.result) {
      const resultString = Buffer.from(result.result as any).toString();
      try {
        return JSON.parse(resultString);
      } catch {
        return resultString;
      }
    }

    throw new Error("No result returned from contract query");
  } catch (error) {
    console.error(
      `Error querying contract ${contractId}.${methodName}:`,
      error,
    );
    throw error;
  }
}

// Check if a public key is registered for an account on the intents contract
export async function hasPublicKey({
  accountId,
  publicKey,
}: {
  accountId: string;
  publicKey: string;
}): Promise<boolean> {
  try {
    const nearClient = getNearProvider();
    const contractId = getIntentsContractId();

    const result = await queryContract({
      nearClient,
      contractId,
      methodName: "has_public_key",
      args: {
        account_id: accountId,
        public_key: publicKey,
      },
    });

    return Boolean(result);
  } catch (error) {
    console.error("Error checking public key:", error);
    return false;
  }
}

// Add a public key to the intents contract
export async function addPublicKeyToContract({
  publicKey,
  wallet,
}: {
  publicKey: string;
  wallet: any; // NEAR wallet instance
}): Promise<boolean> {
  try {
    const contractId = getIntentsContractId();

    const transaction: NearTransaction = {
      receiverId: contractId,
      actions: [
        {
          type: "FunctionCall",
          params: {
            methodName: "add_public_key",
            args: { public_key: publicKey },
            gas: "5000000000000", // 5 TGas
            deposit: "1", // 1 yoctoNEAR for storage
          },
        },
      ],
    };

    const result = await wallet.signAndSendTransactions({
      transactions: [transaction],
    });

    return result != null && result.length > 0;
  } catch (error) {
    console.error("Error adding public key to contract:", error);
    return false;
  }
}

// Get the current public key from a connected NEAR wallet
export async function getCurrentPublicKey(wallet: any): Promise<string | null> {
  try {
    const accounts = await wallet.getAccounts();
    if (accounts.length === 0) {
      return null;
    }

    console.log("aaccount....", accounts);

    // Get the public key for the first account
    const account = accounts[0];
    if (account.publicKey) {
      return account.publicKey.toString();
    }

    return null;
  } catch (error) {
    console.error("Error getting current public key:", error);
    return null;
  }
}

// Main verification function that checks and optionally adds the public key
export async function verifyPublicKeyForIntents({
  accountId,
  wallet,
  autoAdd = false,
}: {
  accountId: string;
  wallet: any;
  autoAdd?: boolean;
}): Promise<{
  isVerified: boolean;
  publicKey?: string;
  needsRegistration: boolean;
  error?: string;
}> {
  try {
    // Get current public key from wallet
    const publicKey = await getCurrentPublicKey(wallet);
    if (!publicKey) {
      return {
        isVerified: false,
        needsRegistration: false,
        error: "Could not retrieve public key from wallet",
      };
    }

    // Check if public key is registered
    const hasKey = await hasPublicKey({ accountId, publicKey });

    if (hasKey) {
      return {
        isVerified: true,
        publicKey,
        needsRegistration: false,
      };
    }

    // Public key is not registered
    if (autoAdd) {
      const added = await addPublicKeyToContract({ publicKey, wallet });
      return {
        isVerified: added,
        publicKey,
        needsRegistration: !added,
        error: added ? undefined : "Failed to add public key to contract",
      };
    }

    return {
      isVerified: false,
      publicKey,
      needsRegistration: true,
    };
  } catch (error) {
    console.error("Error verifying public key for intents:", error);
    return {
      isVerified: false,
      needsRegistration: false,
      error: error instanceof Error ? error.message : "Unknown error occurred",
    };
  }
}

// Hook for React components to verify public key
export function useNearPublicKeyVerification() {
  const { selector, accountId } = useWalletSelector();

  const verifyPublicKey = async (autoAdd: boolean = false) => {
    if (!accountId) {
      throw new Error("No NEAR account connected");
    }

    const wallet = await selector.wallet();
    return verifyPublicKeyForIntents({
      accountId,
      wallet,
      autoAdd,
    });
  };

  const checkPublicKey = async () => {
    if (!accountId) {
      return false;
    }

    const wallet = await selector.wallet();
    const publicKey = await getCurrentPublicKey(wallet);

    if (!publicKey) {
      return false;
    }

    return hasPublicKey({ accountId, publicKey });
  };

  const addPublicKey = async (publicKeyToAdd?: string | null) => {
    if (!accountId) {
      throw new Error("No NEAR account connected");
    }

    const wallet = await selector.wallet();
    let keyToAdd = publicKeyToAdd;

    if (!keyToAdd) {
      keyToAdd = await getCurrentPublicKey(wallet);
    }

    if (!keyToAdd) {
      throw new Error("Could not retrieve public key from wallet");
    }

    return addPublicKeyToContract({ publicKey: keyToAdd, wallet });
  };

  return {
    verifyPublicKey,
    checkPublicKey,
    addPublicKey,
    accountId,
  };
}

// Error types for better error handling
export enum PublicKeyVerificationError {
  NO_WALLET_CONNECTED = "NO_WALLET_CONNECTED",
  NO_PUBLIC_KEY = "NO_PUBLIC_KEY",
  NOT_REGISTERED = "NOT_REGISTERED",
  REGISTRATION_FAILED = "REGISTRATION_FAILED",
  CONTRACT_ERROR = "CONTRACT_ERROR",
  NETWORK_ERROR = "NETWORK_ERROR",
}

// Helper to check if an account is a NEAR account
export function isNearAccount(address: string): boolean {
  // NEAR accounts end with .near or are 64-character hex strings (implicit accounts)
  return address.endsWith(".near") || /^[a-f0-9]{64}$/.test(address);
}

// Wrapper function to check if public key verification is needed
export function needsPublicKeyVerification(
  chainType: string,
  address: string,
): boolean {
  return chainType.toLowerCase() === "near" && isNearAccount(address);
}
