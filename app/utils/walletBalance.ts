import { ChainType } from "../types/wallet";

interface UnifiedAsset {
  unified_asset_id: string;
  symbol: string;
  name: string;
  icon_url?: string;
}

interface WalletBalance {
  balance: string;
  balanceInYocto: bigint;
  symbol: string;
  decimals: number;
  isLoading: boolean;
  error?: string;
}

/**
 * Get NEAR RPC URL
 */
function getNearRpcUrl(): string {
  return process.env.NEXT_PUBLIC_NEAR_RPC_URL || "https://rpc.mainnet.near.org";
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
 * Get token address for NEAR network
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
 * Format yocto amount to human readable format
 */
export function formatYoctoAmount(
  yoctoAmount: bigint,
  decimals: number,
): string {
  const divisor = BigInt(Math.pow(10, decimals));
  const wholePart = yoctoAmount / divisor;
  const fractionalPart = yoctoAmount % divisor;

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
 * Fetch NEAR native token balance
 */
export async function fetchNearNativeBalance(
  accountId: string,
): Promise<bigint> {
  try {
    const rpcUrl = getNearRpcUrl();
    const response = await fetch(rpcUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "dontcare",
        method: "query",
        params: {
          request_type: "view_account",
          finality: "final",
          account_id: accountId,
        },
      }),
    });

    const data = await response.json();
    if (data.result && data.result.amount) {
      return BigInt(data.result.amount);
    }

    return BigInt(0);
  } catch (error) {
    console.error("Error fetching NEAR balance:", error);
    return BigInt(0);
  }
}

/**
 * Fetch NEP-141 token balance
 */
export async function fetchNep141Balance(
  accountId: string,
  tokenAddress: string,
): Promise<bigint> {
  try {
    const rpcUrl = getNearRpcUrl();
    const args = JSON.stringify({ account_id: accountId });
    const args_base64 = btoa(args);

    const response = await fetch(rpcUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "dontcare",
        method: "query",
        params: {
          request_type: "call_function",
          finality: "final",
          account_id: tokenAddress,
          method_name: "ft_balance_of",
          args_base64: args_base64,
        },
      }),
    });

    const data = await response.json();
    if (data.result && data.result.result) {
      const resultString = String.fromCharCode(...data.result.result);
      const balance = JSON.parse(resultString);
      return BigInt(balance);
    }

    return BigInt(0);
  } catch (error) {
    console.error(`Error fetching ${tokenAddress} balance:`, error);
    return BigInt(0);
  }
}

/**
 * Fetch wallet balance for a specific asset
 */
export async function fetchWalletBalance(
  accountId: string,
  asset: UnifiedAsset,
  chainType: ChainType,
): Promise<WalletBalance> {
  const decimals = getTokenDecimals(asset);

  const defaultBalance: WalletBalance = {
    balance: "0",
    balanceInYocto: BigInt(0),
    symbol: asset.symbol,
    decimals,
    isLoading: false,
    error: undefined,
  };

  // Only support NEAR chain for now
  if (chainType !== ChainType.Near) {
    return {
      ...defaultBalance,
      error: `Balance fetching not implemented for ${chainType}`,
    };
  }

  try {
    let balanceInYocto: bigint;

    if (asset.symbol === "NEAR") {
      // Fetch native NEAR balance
      balanceInYocto = await fetchNearNativeBalance(accountId);
    } else {
      // Fetch NEP-141 token balance
      const tokenAddress = getTokenAddressForNear(asset);
      if (!tokenAddress) {
        return {
          ...defaultBalance,
          error: `Token ${asset.symbol} not supported on NEAR`,
        };
      }
      balanceInYocto = await fetchNep141Balance(accountId, tokenAddress);
    }

    const formattedBalance = formatYoctoAmount(balanceInYocto, decimals);

    return {
      balance: formattedBalance,
      balanceInYocto,
      symbol: asset.symbol,
      decimals,
      isLoading: false,
    };
  } catch (error) {
    console.error("Error fetching wallet balance:", error);
    return {
      ...defaultBalance,
      error: error instanceof Error ? error.message : "Failed to fetch balance",
    };
  }
}

/**
 * Check if amount is valid and within balance limits
 */
export function validateAmount(
  amount: string,
  balance: WalletBalance,
  gasCost: bigint = BigInt(0),
): { isValid: boolean; error?: string } {
  if (!amount || amount.trim() === "") {
    return { isValid: false, error: "Amount is required" };
  }

  const amountFloat = parseFloat(amount);
  if (isNaN(amountFloat) || amountFloat <= 0) {
    return { isValid: false, error: "Invalid amount" };
  }

  // Convert amount to yocto for comparison
  const amountInYocto = BigInt(
    Math.floor(amountFloat * Math.pow(10, balance.decimals)),
  );
  // const totalRequired = amountInYocto + gasCost; // comment for now

  console.log("KEKULE GBOOOO", amountInYocto);
  console.log("totalRequired: ", amountInYocto, "balance: ", balance);

  if (amountInYocto > balance.balanceInYocto) {
    const availableFormatted = formatYoctoAmount(
      balance.balanceInYocto - gasCost,
      balance.decimals,
    );
    console.log("availableFOrmated: ", availableFormatted);
    return {
      isValid: false,
      error: `Insufficient balance. Available: ${availableFormatted} ${balance.symbol}`,
    };
  }

  return { isValid: true };
}

/**
 * Get maximum spendable amount (balance - gas cost)
 */
export function getMaxSpendableAmount(
  balance: WalletBalance,
  gasCost: bigint = BigInt(0),
): string {
  if (balance.balanceInYocto <= gasCost) {
    return "0";
  }

  const maxSpendable = balance.balanceInYocto - gasCost;
  return formatYoctoAmount(maxSpendable, balance.decimals);
}

/**
 * Convert human readable amount to yocto
 */
export function amountToYocto(amount: string, decimals: number): bigint {
  const amountFloat = parseFloat(amount);
  if (isNaN(amountFloat) || amountFloat <= 0) {
    throw new Error("Invalid amount");
  }

  return BigInt(Math.floor(amountFloat * Math.pow(10, decimals)));
}

/**
 * Estimate gas cost for deposit transactions
 */
export function estimateDepositGasCost(asset: UnifiedAsset): bigint {
  // Base gas cost for transactions (approximately 0.005 NEAR)
  const baseGasCost = BigInt("5000000000000000000000");

  if (asset.symbol === "NEAR") {
    // Native NEAR deposits require more gas due to wrapping
    return baseGasCost * BigInt(2);
  }

  return baseGasCost;
}

export default {
  fetchWalletBalance,
  validateAmount,
  getMaxSpendableAmount,
  amountToYocto,
  estimateDepositGasCost,
  formatYoctoAmount,
  getTokenDecimals,
  getTokenAddressForNear,
};
