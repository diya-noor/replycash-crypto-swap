"use client";

import { useState, useEffect } from "react";
import { useWalletContext } from "../../contexts/WalletContext";
import { depositAPI, tokenAPI, authAPI } from "../../utils/api";
import { useWalletSelector } from "../../providers/WalletSelectorProvider";
import { ChainType } from "../../types/wallet";
import {
  createNearDepositTransactions,
  validateNearDepositParams,
  amountToYocto,
  getTokenDecimals,
  calculateStorageDeposit,
  estimateDepositGasCost,
  formatNearAmount,
} from "../../utils/nearDeposit";
import {
  fetchWalletBalance,
  validateAmount,
  getMaxSpendableAmount,
} from "../../utils/walletBalance";
import { authUtils } from "../../utils/walletMessage";

export type DepositMethod = "active" | "passive";

interface UnifiedAsset {
  unified_asset_id: string;
  symbol: string;
  name: string;
  icon_url?: string;
}

interface Network {
  id: string;
  name: string;
  icon: string;
  chainType: string;
}

interface DepositRoute {
  active_deposit: boolean;
  passive_deposit: boolean;
}

interface DepositResult {
  success: boolean;
  transaction_hash?: string;
  deposit_address?: string;
  amount?: number;
  currency?: string;
  method?: DepositMethod;
  network?: string;
}

interface UserProfile {
  id: string;
  wallet_address?: string;
  wallet_chain?: string;
  is_custodial: boolean;
  auth_method?: "wallet" | "oauth";
}

export default function DepositWidget() {
  const { state: walletState } = useWalletContext();
  const [step, setStep] = useState<
    "asset" | "network" | "method" | "amount" | "address" | "result"
  >("asset");
  const [selectedAsset, setSelectedAsset] = useState<UnifiedAsset | null>(null);
  const [availableAssets, setAvailableAssets] = useState<UnifiedAsset[]>([]);
  const [selectedNetwork, setSelectedNetwork] = useState<Network | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<DepositMethod | null>(
    null,
  );
  const [amount, setAmount] = useState("");
  const [depositRoutes, setDepositRoutes] = useState<DepositRoute | null>(null);
  const [depositAddress, setDepositAddress] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [depositResult, setDepositResult] = useState<DepositResult | null>(
    null,
  );
  const [walletBalance, setWalletBalance] = useState<{
    balance: string;
    balanceInYocto: bigint;
    symbol: string;
    decimals: number;
    isLoading: boolean;
    error?: string;
  } | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isOAuthUser, setIsOAuthUser] = useState(false);

  const nearWallet = useWalletSelector();

  // Fetch unified assets and user profile on mount
  useEffect(() => {
    const initializeComponent = async () => {
      try {
        setIsLoading(true);

        // Fetch user profile to determine auth method
        if (authUtils.isAuthenticated()) {
          try {
            const profile = await authAPI.getCurrentUser();
            const profileData = profile as any as UserProfile;
            setUserProfile(profileData);

            // Determine if user is OAuth user (no connected wallet but has profile)
            const hasConnectedWallet =
              walletState.isConnected && walletState.address;
            const hasProfileWallet = profileData.wallet_address;

            // OAuth user if authenticated but no connected wallet
            setIsOAuthUser(!hasConnectedWallet && !!hasProfileWallet);
          } catch (err) {
            console.warn("Failed to fetch user profile:", err);
          }
        }

        // Fetch available assets
        const response = await tokenAPI.getSupportedTokens();
        setAvailableAssets((response as any)?.tokens || []);
      } catch (err: any) {
        console.error("Failed to initialize:", err);
        setError("Failed to load available assets");
      } finally {
        setIsLoading(false);
      }
    };

    initializeComponent();
  }, [walletState.isConnected, walletState.address]);

  // Available networks
  const networks: Network[] = [
    { id: "near", name: "NEAR Protocol", icon: "🔷", chainType: "near" },
    { id: "ethereum", name: "Ethereum", icon: "💎", chainType: "evm" },
    { id: "polygon", name: "Polygon", icon: "🟣", chainType: "evm" },
    { id: "bsc", name: "BSC", icon: "🟡", chainType: "evm" },
    { id: "solana", name: "Solana", icon: "☀️", chainType: "solana" },
  ];

  // Check deposit routes when asset and network are selected
  useEffect(() => {
    if (selectedAsset && selectedNetwork) {
      checkDepositRoutes();
    }
  }, [
    selectedAsset,
    selectedNetwork,
    walletState.chainType,
    isOAuthUser,
    userProfile,
  ]);

  const checkDepositRoutes = async () => {
    if (!selectedAsset || !selectedNetwork) return;

    setIsLoading(true);
    setError(null);

    try {
      // Determine chain type for route checking
      let chainType: string;

      if (isOAuthUser && userProfile?.wallet_chain) {
        // OAuth user - use chain from profile
        let chain = userProfile.wallet_chain;
        chainType = chain[0].toUpperCase() + chain.slice(1);
      } else if (walletState.chainType) {
        // Connected wallet user
        chainType = walletState.chainType;
      } else {
        // Default fallback - still check routes but may be limited
        chainType = "Near"; // Default to NEAR for OAuth users
      }
      console.log("chain una..", chainType);

      const response = await depositAPI.checkDepositRoutes({
        chain_type_from_wallet: chainType,
        network: selectedNetwork.id.toUpperCase(),
      });

      const routes = response as any as DepositRoute;
      setDepositRoutes(routes);

      // OAuth users can only use passive deposits
      if (isOAuthUser) {
        setSelectedMethod("passive");
        setStep("address");
      } else {
        // Regular logic for wallet users
        if (routes.active_deposit && routes.passive_deposit) {
          setStep("method");
        } else if (routes.active_deposit) {
          setSelectedMethod("active");
          setStep("amount");
        } else if (routes.passive_deposit) {
          setSelectedMethod("passive");
          setStep("address");
        } else {
          setError("No deposit routes available for this combination");
        }
      }
    } catch (err: any) {
      console.error("Failed to check deposit routes:", err);
      setError("Failed to check deposit routes. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssetSelect = (asset: UnifiedAsset) => {
    setSelectedAsset(asset);
    setStep("network");
    setError(null);
  };

  const handleNetworkSelect = (network: Network) => {
    console.log("setting netti....", network);
    setSelectedNetwork(network);
    setError(null);
    // Route checking will be triggered by useEffect
  };

  const handleMethodSelect = (method: DepositMethod) => {
    // Prevent OAuth users from selecting active deposits
    if (isOAuthUser && method === "active") {
      setError(
        "Active deposits require a connected wallet. Please use passive deposit instead.",
      );
      return;
    }

    setSelectedMethod(method);
    if (method === "active") {
      // Fetch wallet balance when entering amount step
      fetchBalance();
      setStep("amount");
    } else {
      setStep("address");
    }
  };

  const fetchBalance = async () => {
    if (!selectedAsset || !walletState.address || !walletState.chainType) {
      return;
    }

    setWalletBalance((prev) => ({
      ...prev,
      isLoading: true,
      balance: "0",
      balanceInYocto: BigInt(0),
      symbol: selectedAsset.symbol,
      decimals: getTokenDecimals(selectedAsset),
      error: undefined,
    }));

    try {
      const balance = await fetchWalletBalance(
        walletState.address,
        selectedAsset,
        walletState.chainType,
      );
      setWalletBalance(balance);
    } catch (error: any) {
      console.error("Failed to fetch wallet balance:", error);
      setWalletBalance((prev) => ({
        ...prev!,
        isLoading: false,
        error: error.message || "Failed to fetch balance",
      }));
    }
  };

  const handleAmountSubmit = async () => {
    console.log("handleAmountSubmit");
    if (!selectedAsset || !selectedNetwork || !amount || !walletBalance) return;

    // Validate amount before proceeding
    const gasCost = estimateDepositGasCost(selectedAsset);
    console.log("gasCost:", gasCost, amount);
    const validation = validateAmount(amount, walletBalance, gasCost);

    if (!validation.isValid) {
      setError(validation.error || "Invalid amount");
      return;
    }

    setIsLoading(true);
    try {
      if (
        walletState.chainType === ChainType.Near &&
        selectedNetwork.chainType === "near"
      ) {
        // Handle NEAR active deposit
        await handleNearActiveDeposit();
      } else {
        // Simulate other chain deposits for now
        await new Promise((resolve) => setTimeout(resolve, 3000));

        setDepositResult({
          success: true,
          transaction_hash: "0x123...abc",
          amount: parseFloat(amount),
          currency: selectedAsset.symbol,
          method: "active",
          network: selectedNetwork.name,
        });
        setStep("result");
      }
    } catch (error: any) {
      setError(
        error.message || "Deposit transaction failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaxClick = () => {
    if (!walletBalance) return;

    const gasCost = estimateDepositGasCost(selectedAsset!);
    const maxAmount = getMaxSpendableAmount(walletBalance, gasCost);
    setAmount(maxAmount);
  };

  const handleNearActiveDeposit = async () => {
    console.log("handleNearActiveDeposit");
    if (!selectedAsset || !amount || !nearWallet.accountId) {
      throw new Error("Missing required parameters for NEAR deposit");
    }

    try {
      // Validate deposit parameters
      const validation = validateNearDepositParams(
        selectedAsset,
        amount,
        nearWallet.accountId,
      );

      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      const wallet = await nearWallet.selector.wallet();

      // Get token decimals and convert amount
      const decimals = getTokenDecimals(selectedAsset);
      const amountInYocto = amountToYocto(amount, decimals);

      console.log("amountInYocto in the kolofin:", amountInYocto, amount);

      // Calculate storage deposit if needed (for NEP-141 tokens)
      const storagePayment =
        selectedAsset.symbol === "NEAR" ? BigInt(0) : calculateStorageDeposit();

      // Create NEAR deposit transactions
      const transactions = createNearDepositTransactions(
        selectedAsset,
        amountInYocto,
        storagePayment,
      );

      console.log("Sending NEAR deposit transactions:", transactions);

      // Sign and send transaction
      const result = await wallet.signAndSendTransactions({
        transactions,
      });

      if (result && result.length > 0) {
        // Extract transaction hash from NEAR result
        const transactionHash =
          typeof result[0] === "string"
            ? result[0]
            : result[0]?.transaction?.hash || "unknown";

        setDepositResult({
          success: true,
          transaction_hash: transactionHash,
          amount: parseFloat(amount),
          currency: selectedAsset.symbol,
          method: "active",
          network: selectedNetwork?.name,
        });
        setStep("result");
      } else {
        throw new Error("Transaction failed or was rejected");
      }
    } catch (error: any) {
      console.error("NEAR deposit failed:", error);
      throw new Error(error.message || "NEAR deposit transaction failed");
    }
  };

  const generateDepositAddress = async () => {
    if (!selectedAsset || !selectedNetwork) return;

    setIsLoading(true);
    try {
      const response = await depositAPI.generateDepositAddress({
        chain: selectedNetwork.id,
        currency: selectedAsset.symbol,
      });

      const address =
        (response as any)?.address ||
        "0x1234567890abcdef1234567890abcdef12345678";
      setDepositAddress(address);

      setDepositResult({
        success: true,
        deposit_address: address,
        currency: selectedAsset.symbol,
        method: "passive",
        network: selectedNetwork.name,
      });
      setStep("result");
    } catch (error: any) {
      setError("Failed to generate deposit address. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestart = () => {
    setStep("asset");
    setSelectedAsset(null);
    setSelectedNetwork(null);
    setSelectedMethod(null);
    setAmount("");
    setDepositRoutes(null);
    setDepositAddress("");
    setDepositResult(null);
    setError(null);
  };

  const getStepNumber = () => {
    switch (step) {
      case "asset":
        return 1;
      case "network":
        return 2;
      case "method":
        return 3;
      case "amount":
      case "address":
        return 4;
      case "result":
        return 5;
      default:
        return 1;
    }
  };

  const renderStep = () => {
    switch (step) {
      case "asset":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Select Asset
              </h3>
              <p className="text-gray-600">
                Choose the cryptocurrency you want to deposit
              </p>
            </div>

            <div className="space-y-3">
              {availableAssets.map((asset) => (
                <button
                  key={asset.unified_asset_id}
                  onClick={() => handleAssetSelect(asset)}
                  className="w-full p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left"
                >
                  <div className="flex items-center space-x-3">
                    {asset.icon_url ? (
                      <img
                        src={asset.icon_url}
                        alt={asset.symbol}
                        className="w-8 h-8 rounded-full"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = "none";
                          target.nextElementSibling?.classList.remove("hidden");
                        }}
                      />
                    ) : null}
                    <span
                      className={`text-2xl ${asset.icon_url ? "hidden" : ""}`}
                    >
                      {getDefaultIcon(asset.symbol)}
                    </span>
                    <div>
                      <div className="font-medium text-gray-900">
                        {asset.symbol}
                      </div>
                      <div className="text-sm text-gray-500">{asset.name}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );

      case "network":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Select Network
              </h3>
              <p className="text-gray-600">
                Choose the network to deposit {selectedAsset?.symbol} from
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {networks.map((network) => (
                <button
                  key={network.id}
                  onClick={() => handleNetworkSelect(network)}
                  disabled={isLoading}
                  className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{network.icon}</span>
                    <div>
                      <div className="font-medium text-gray-900">
                        {network.name}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setStep("asset")}
              className="w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Back to Asset Selection
            </button>
          </div>
        );

      case "method":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Choose Deposit Method
              </h3>
              <p className="text-gray-600">
                {isOAuthUser
                  ? `Passive deposit available for ${selectedAsset?.symbol} on ${selectedNetwork?.name}`
                  : `Both methods are available for ${selectedAsset?.symbol} on ${selectedNetwork?.name}`}
              </p>
            </div>

            {/* OAuth User Notice */}
            {isOAuthUser && (
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <div className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-blue-900 mb-1">
                      Social Login Account
                    </h4>
                    <p className="text-sm text-blue-700">
                      Since you signed in with social media, you can only use
                      passive deposits. To enable active deposits, connect a
                      crypto wallet to your account.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <button
                onClick={() => handleMethodSelect("active")}
                disabled={!depositRoutes?.active_deposit || isOAuthUser}
                className={`w-full p-4 border rounded-lg transition-all text-left ${
                  isOAuthUser
                    ? "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                    : "border-gray-200 hover:border-green-300 hover:bg-green-50"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      isOAuthUser ? "bg-gray-100" : "bg-green-100"
                    }`}
                  >
                    <span
                      className={`text-2xl ${
                        isOAuthUser ? "text-gray-400" : "text-green-600"
                      }`}
                    >
                      ⚡
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      Active Deposit
                      {isOAuthUser && (
                        <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          Requires Wallet
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      {isOAuthUser
                        ? "Connect a wallet to use this feature"
                        : "Deposit directly from your connected wallet"}
                    </div>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleMethodSelect("passive")}
                disabled={!depositRoutes?.passive_deposit}
                className="w-full p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all text-left"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 text-2xl">📍</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">
                      Passive Deposit
                      {isOAuthUser && (
                        <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                          Recommended
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">
                      Get an address to send funds from any wallet
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <button
              onClick={() => setStep("network")}
              className="w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Back to Network Selection
            </button>
          </div>
        );

      case "amount":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Enter Amount
              </h3>
              <p className="text-gray-600">
                How much {selectedAsset?.symbol} do you want to deposit?
              </p>
            </div>

            {/* Wallet Balance Display */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-medium text-gray-700">
                  Wallet Balance
                </div>
                <button
                  onClick={fetchBalance}
                  disabled={walletBalance?.isLoading}
                  className="text-xs text-blue-600 hover:text-blue-700 disabled:opacity-50"
                >
                  {walletBalance?.isLoading ? "Refreshing..." : "Refresh"}
                </button>
              </div>

              {walletBalance?.isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
                  <span className="text-sm text-gray-600">
                    Loading balance...
                  </span>
                </div>
              ) : walletBalance?.error ? (
                <div className="text-sm text-red-600">
                  Error: {walletBalance.error}
                </div>
              ) : walletBalance ? (
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-gray-900">
                    {walletBalance.balance} {walletBalance.symbol}
                  </span>
                  {parseFloat(walletBalance.balance) > 0 && (
                    <button
                      onClick={handleMaxClick}
                      className="px-3 py-1 text-sm font-medium text-blue-600 hover:text-blue-700 border border-blue-200 rounded-full hover:bg-blue-50 transition-colors"
                    >
                      MAX
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-sm text-gray-500">
                  Connect wallet to see balance
                </div>
              )}
            </div>

            {/* Amount Input */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Amount to Deposit
              </label>
              <div className="relative">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  step="any"
                  min="0"
                  className="w-full text-2xl font-semibold text-gray-900 bg-transparent border-none outline-none placeholder-gray-400"
                />
                <div className="absolute right-0 top-1/2 transform -translate-y-1/2">
                  <span className="text-lg font-medium text-gray-500">
                    {selectedAsset?.symbol}
                  </span>
                </div>
              </div>
              <div className="text-sm text-gray-500 mt-1">
                Depositing to {selectedNetwork?.name} network
              </div>
            </div>

            {/* Amount Validation Error */}
            {amount &&
              walletBalance &&
              (() => {
                const gasCost = estimateDepositGasCost(selectedAsset!);
                const validation = validateAmount(
                  amount,
                  walletBalance,
                  gasCost,
                );
                if (!validation.isValid) {
                  return (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 text-red-500">
                          <svg fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <p className="text-sm text-red-700">
                          {validation.error}
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

            {/* Wallet Connection Info */}
            {walletState.isConnected && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="text-sm text-blue-700">
                  Connected: {walletState.address?.slice(0, 8)}...
                  {walletState.address?.slice(-6)}
                </div>
              </div>
            )}

            {/* Gas Cost Info */}
            {selectedAsset && (
              <div className="bg-yellow-50 rounded-lg p-3">
                <div className="text-sm text-yellow-800">
                  <strong>Gas fee:</strong> ~
                  {formatNearAmount(estimateDepositGasCost(selectedAsset), 24)}{" "}
                  NEAR
                  <div className="text-xs text-yellow-700 mt-1">
                    This amount will be deducted for transaction fees
                  </div>
                </div>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() =>
                  depositRoutes?.passive_deposit
                    ? setStep("method")
                    : setStep("network")
                }
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleAmountSubmit}
                disabled={
                  !amount ||
                  parseFloat(amount) <= 0 ||
                  isLoading ||
                  !walletBalance ||
                  walletBalance.isLoading ||
                  (walletBalance &&
                    !validateAmount(
                      amount,
                      walletBalance,
                      estimateDepositGasCost(selectedAsset!),
                    ).isValid)
                }
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading
                  ? "Processing..."
                  : `Deposit ${amount || "0"} ${selectedAsset?.symbol}`}
              </button>
            </div>
          </div>
        );

      case "address":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Generate Deposit Address
              </h3>
              <p className="text-gray-600">
                Get an address to send {selectedAsset?.symbol} from any wallet
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-center">
                <div className="text-lg font-medium text-gray-900 mb-2">
                  {selectedAsset?.symbol} on {selectedNetwork?.name}
                </div>
                <div className="text-sm text-gray-600">
                  Click below to generate your unique deposit address
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() =>
                  depositRoutes?.active_deposit
                    ? setStep("method")
                    : setStep("network")
                }
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Back
              </button>
              <button
                onClick={generateDepositAddress}
                disabled={isLoading}
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? "Generating..." : "Generate Address"}
              </button>
            </div>
          </div>
        );

      case "result":
        return (
          <div className="space-y-4">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {depositResult?.method === "active"
                  ? "Deposit Successful!"
                  : "Address Generated!"}
              </h3>
              <p className="text-gray-600">
                {depositResult?.method === "active"
                  ? "Your funds have been deposited successfully"
                  : "Your deposit address is ready to use"}
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h4 className="font-medium text-gray-900">Details</h4>

              <div className="flex justify-between">
                <span className="text-gray-600">Asset:</span>
                <span className="font-medium">{depositResult?.currency}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-600">Network:</span>
                <span className="font-medium">{depositResult?.network}</span>
              </div>

              {depositResult?.amount && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Amount:</span>
                  <span className="font-medium">
                    {depositResult.amount} {depositResult.currency}
                  </span>
                </div>
              )}

              {depositResult?.transaction_hash && (
                <div className="space-y-1">
                  <span className="text-gray-600 text-sm">
                    Transaction Hash:
                  </span>
                  <div className="font-mono text-sm bg-white p-2 rounded border">
                    {depositResult.transaction_hash}
                  </div>
                </div>
              )}

              {depositResult?.deposit_address && (
                <div className="space-y-1">
                  <span className="text-gray-600 text-sm">
                    Deposit Address:
                  </span>
                  <div className="font-mono text-sm bg-white p-2 rounded border break-all">
                    {depositResult.deposit_address}
                  </div>
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleRestart}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Make Another Deposit
              </button>
              <button
                onClick={() => (window.location.href = "/dashboard")}
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full">
      {/* Progress Indicator */}
      <div className="flex items-center justify-center mb-6">
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4, 5].map((stepNumber) => (
            <div key={stepNumber} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  stepNumber <= getStepNumber()
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {stepNumber}
              </div>
              {stepNumber < 5 && (
                <div
                  className={`w-8 h-0.5 mx-1 ${
                    stepNumber < getStepNumber() ? "bg-blue-600" : "bg-gray-300"
                  }`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <div className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-red-700">{error}</p>
              <button
                onClick={() => setError(null)}
                className="mt-2 text-sm font-medium text-red-600 hover:text-red-700"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && step === "network" && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <div>
              <div className="font-medium text-blue-900">
                Checking deposit routes...
              </div>
              <div className="text-sm text-blue-700">
                Verifying available methods for {selectedAsset?.symbol} on{" "}
                {selectedNetwork?.name}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step Content */}
      <div className="min-h-[400px]">{renderStep()}</div>
    </div>
  );

  // Helper function to get default icons for tokens
  function getDefaultIcon(symbol: string): string {
    switch (symbol.toLowerCase()) {
      case "near":
        return "🔷";
      case "usdc":
      case "usdt":
        return "💵";
      case "eth":
      case "ethereum":
        return "💎";
      case "btc":
      case "bitcoin":
        return "₿";
      case "sol":
      case "solana":
        return "☀️";
      default:
        return "💰";
    }
  }
}
