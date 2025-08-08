import { ChainType } from "../types/wallet";

interface NearDepositTransaction {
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

interface UnifiedAsset {
  unified_asset_id: string;
  symbol: string;
  name: string;
  icon_url?: string;
}

const FT_DEPOSIT_GAS = "30000000000000"; // 30 TGAS
const FT_TRANSFER_GAS = "50000000000000"; // 50 TGAS

/**
 * Get the contract ID for deposits
 */
function getContractId(): string {
  return process.env.NEXT_PUBLIC_NEAR_CONTRACT_ID || "intents.near";
}

/**
 * Get token address for NEAR network based on asset symbol
 */
export function getTokenAddressForNear(asset: UnifiedAsset): string | null {
  const nearTokenAddresses: { [key: string]: string } = {
    NEAR: "wrap.near",
    USDC: "17208628f84f5d6ad33f0da3bbbeb27ffcb398eac501a31bd6ad2011e36133a1",
    USDT: "dac17f958d2ee523a2206206994597c13d831ec7.factory.bridge.near",
    ETH: "aurora",
    WETH: "aurora",
  };

  return nearTokenAddresses[asset.symbol] || null;
}

/**
 * Convert amount to yocto units (10^24)
 */
export function amountToYocto(amount: string, decimals: number = 24): bigint {
  // Remove whitespace
  amount = amount.trim();

  // Find decimal point
  const decimalIndex = amount.indexOf(".");
  let integerPart: string;
  let fractionalPart: string = "";
  if (decimalIndex === -1) {
    integerPart = amount;
  } else {
    integerPart = amount.substring(0, decimalIndex);
    fractionalPart = amount.substring(decimalIndex + 1);
  }

  // Form s = integerPart + fractionalPart
  let s = integerPart + fractionalPart;

  // Remove leading zeros from s (optional, but makes it cleaner)
  s = s.replace(/^0+/, "");
  if (s === "") s = "0"; // Handle all zeros

  const fractionalDigits = fractionalPart.length;

  if (fractionalDigits > decimals) {
    const shift = fractionalDigits - decimals;
    const divisor = 10n ** BigInt(shift);
    return BigInt(s) / divisor;
  } else {
    const zerosToAppend = decimals - fractionalDigits;
    const paddedS = s + "0".repeat(zerosToAppend);
    return BigInt(paddedS);
  }
}

/**
 * Create NEAR native token deposit transaction (through wrap.near)
 */
export function createNearNativeDepositTransaction(
  amount: bigint,
  storagePayment: bigint = BigInt(0),
): NearDepositTransaction[] {
  const contractId = getContractId();
  const actions: NearDepositTransaction["actions"] = [];

  // First action: wrap NEAR tokens
  if (amount > BigInt(0) || storagePayment > BigInt(0)) {
    actions.push({
      type: "FunctionCall",
      params: {
        methodName: "near_deposit",
        args: {},
        gas: FT_DEPOSIT_GAS,
        deposit: (amount + storagePayment).toString(),
      },
    });
  }

  // Second action: transfer wrapped NEAR to contract
  actions.push({
    type: "FunctionCall",
    params: {
      methodName: "ft_transfer_call",
      args: {
        receiver_id: contractId,
        amount: amount.toString(),
        msg: "",
      },
      gas: FT_TRANSFER_GAS,
      deposit: "1",
    },
  });

  return [
    {
      receiverId: "wrap.near",
      actions,
    },
  ];
}

/**
 * Create NEP-141 token deposit transaction
 */
export function createNep141DepositTransaction(
  tokenAddress: string,
  amount: bigint,
  storageDepositPayment: bigint = BigInt(0),
): NearDepositTransaction[] {
  const contractId = getContractId();
  const actions: NearDepositTransaction["actions"] = [];

  // Add storage deposit if needed
  if (storageDepositPayment > BigInt(0)) {
    actions.push({
      type: "FunctionCall",
      params: {
        methodName: "storage_deposit",
        args: {
          account_id: contractId,
          registration_only: true,
        },
        gas: FT_DEPOSIT_GAS,
        deposit: storageDepositPayment.toString(),
      },
    });
  }

  // Transfer token to contract
  actions.push({
    type: "FunctionCall",
    params: {
      methodName: "ft_transfer_call",
      args: {
        receiver_id: contractId,
        amount: amount.toString(),
        msg: "",
      },
      gas: FT_TRANSFER_GAS,
      deposit: "1",
    },
  });

  return [
    {
      receiverId: tokenAddress,
      actions,
    },
  ];
}

/**
 * Create NEAR deposit transactions based on asset type
 */
export function createNearDepositTransactions(
  asset: UnifiedAsset,
  amount: bigint,
  storagePayment: bigint = BigInt(0),
): NearDepositTransaction[] {
  if (asset.symbol === "NEAR") {
    return createNearNativeDepositTransaction(amount, storagePayment);
  } else {
    const tokenAddress = getTokenAddressForNear(asset);
    if (!tokenAddress) {
      throw new Error(`Token ${asset.symbol} not supported on NEAR`);
    }
    return createNep141DepositTransaction(tokenAddress, amount, storagePayment);
  }
}

/**
 * Get token decimals for NEAR tokens
 */
export function getTokenDecimals(asset: UnifiedAsset): number {
  const decimalsMap: { [key: string]: number } = {
    NEAR: 24,
    USDC: 6,
    USDT: 6,
    ETH: 18,
    WETH: 18,
  };

  return decimalsMap[asset.symbol] || 24;
}

/**
 * Validate NEAR deposit parameters
 */
export function validateNearDepositParams(
  asset: UnifiedAsset,
  amount: string,
  accountId: string,
): { isValid: boolean; error?: string } {
  if (!asset) {
    return { isValid: false, error: "Asset is required" };
  }

  if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return { isValid: false, error: "Valid amount is required" };
  }

  if (!accountId || !accountId.includes(".near")) {
    return { isValid: false, error: "Valid NEAR account ID is required" };
  }

  const tokenAddress = getTokenAddressForNear(asset);
  if (!tokenAddress && asset.symbol !== "NEAR") {
    return {
      isValid: false,
      error: `Token ${asset.symbol} not supported on NEAR`,
    };
  }

  return { isValid: true };
}

/**
 * Calculate minimum storage deposit for NEP-141 tokens
 */
export function calculateStorageDeposit(): bigint {
  // Standard storage deposit for NEP-141 registration
  // This is a typical amount, but should ideally be fetched from the token contract
  return BigInt("0"); // 0.00125 NEAR
}

/**
 * Format amount for display
 */
export function formatNearAmount(
  amount: bigint,
  decimals: number = 24,
): string {
  const divisor = BigInt(Math.pow(10, decimals));
  const wholePart = amount / divisor;
  const fractionalPart = amount % divisor;

  if (fractionalPart === BigInt(0)) {
    return wholePart.toString();
  }

  const fractionalStr = fractionalPart.toString().padStart(decimals, "0");
  const trimmedFractional = fractionalStr.replace(/0+$/, "");

  if (trimmedFractional === "") {
    return wholePart.toString();
  }

  return `${wholePart}.${trimmedFractional}`;
}

/**
 * Check if an asset is a native NEAR token
 */
export function isNearNativeToken(asset: UnifiedAsset): boolean {
  return asset.symbol === "NEAR";
}

/**
 * Get gas cost estimate for deposit transaction
 */
export function estimateDepositGasCost(asset: UnifiedAsset): bigint {
  const baseGasCost = BigInt("5000000000000000000000"); // 0.005 NEAR for gas

  if (isNearNativeToken(asset)) {
    // Native NEAR deposits require more gas due to wrapping
    return baseGasCost * BigInt(2);
  }

  return baseGasCost;
}

/**
 * Helper to check if amount exceeds available balance
 */
export function checkSufficientBalance(
  amount: bigint,
  balance: bigint,
  gasCost: bigint,
): { sufficient: boolean; required: bigint } {
  const required = amount + gasCost;
  return {
    sufficient: balance >= required,
    required,
  };
}

export default {
  createNearDepositTransactions,
  createNearNativeDepositTransaction,
  createNep141DepositTransaction,
  getTokenAddressForNear,
  amountToYocto,
  getTokenDecimals,
  validateNearDepositParams,
  calculateStorageDeposit,
  formatNearAmount,
  isNearNativeToken,
  estimateDepositGasCost,
  checkSufficientBalance,
};
