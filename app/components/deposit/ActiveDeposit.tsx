"use client";

import { useState, useEffect } from "react";
import { WalletState } from "../../types/wallet";
import { depositAPI } from "../../utils/api";
import TokenAmountInputCard from "./TokenAmountInputCard";
import { useWalletContext } from "../../contexts/WalletContext";
import { useWalletSelector } from "../../providers/WalletSelectorProvider";
import { useSignMessage } from "wagmi";
import { useWallet } from "@solana/wallet-adapter-react";

interface Token {
  unified_asset_id: string;
  symbol: string;
  name: string;
  icon_url?: string;
  tokens: Array<{
    defuse_asset_id: string;
    token_type: string;
    symbol: string;
    name: string;
    decimals: number;
    icon_url?: string;
    chain: string;
    bridge?: string;
    address?: string;
  }>;
}

interface ActiveDepositProps {
  availableTokens: Token[];
  walletState: WalletState;
  onComplete: (result: any) => void;
  onError: (error: string) => void;
  onBack: () => void;
}

interface DepositFormValues {
  amount: string;
  selectedToken: Token | null;
  selectedTokenVariant: Token["tokens"][0] | null;
}

export default function ActiveDeposit({
  availableTokens,
  walletState,
  onComplete,
  onError,
  onBack,
}: ActiveDepositProps) {
  const { signOut } = useWalletContext();
  const nearWallet = useWalletSelector();
  const { signMessageAsync } = useSignMessage();
  const solanaWallet = useWallet();

  const [formValues, setFormValues] = useState<DepositFormValues>({
    amount: "",
    selectedToken: null,
    selectedTokenVariant: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<"form" | "signing" | "processing">("form");
  const [balanceInfo, setBalanceInfo] = useState<{
    balance: string;
    isLoading: boolean;
  }>({
    balance: "0.00",
    isLoading: false,
  });

  // Get balance for selected token
  useEffect(() => {
    if (formValues.selectedTokenVariant && walletState.address) {
      fetchBalance();
    }
  }, [formValues.selectedTokenVariant, walletState.address]);

  const fetchBalance = async () => {
    if (!formValues.selectedTokenVariant || !walletState.address) return;

    setBalanceInfo((prev) => ({ ...prev, isLoading: true }));

    try {
      // In a real implementation, you'd fetch the actual balance from the blockchain
      // For now, we'll simulate a balance
      setTimeout(() => {
        setBalanceInfo({
          balance: "100.00", // Mock balance
          isLoading: false,
        });
      }, 1000);
    } catch (error) {
      console.error("Error fetching balance:", error);
      setBalanceInfo({ balance: "0.00", isLoading: false });
    }
  };

  const handleTokenSelect = (token: Token) => {
    // Default to first variant (usually the native token)
    const defaultVariant =
      token.tokens.find((t) => t.chain === walletState.chainType) ||
      token.tokens[0];
    setFormValues((prev) => ({
      ...prev,
      selectedToken: token,
      selectedTokenVariant: defaultVariant,
    }));
  };

  const handleAmountChange = (amount: string) => {
    setFormValues((prev) => ({ ...prev, amount }));
  };

  const isValidAmount = () => {
    const amount = parseFloat(formValues.amount);
    const balance = parseFloat(balanceInfo.balance);
    return amount > 0 && amount <= balance;
  };

  const isFormValid = () => {
    return (
      formValues.selectedToken &&
      formValues.selectedTokenVariant &&
      formValues.amount &&
      isValidAmount()
    );
  };

  const handleDeposit = async () => {
    if (!isFormValid()) return;

    setIsLoading(true);
    setStep("signing");

    try {
      // Create deposit transaction based on wallet type
      await processDeposit();

      onComplete({
        success: true,
        transaction_hash: "0x123...abc", // Mock transaction hash
        amount: parseFloat(formValues.amount),
        currency: formValues.selectedToken!.symbol,
        method: "active",
      });
    } catch (error: any) {
      console.error("Deposit failed:", error);
      onError(error.message || "Deposit failed. Please try again.");
      setStep("form");
    } finally {
      setIsLoading(false);
    }
  };

  const processDeposit = async () => {
    if (!formValues.selectedTokenVariant) throw new Error("No token selected");

    setStep("processing");

    // Simulate transaction processing
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate 90% success rate
        if (Math.random() > 0.1) {
          resolve("Transaction successful");
        } else {
          reject(new Error("Transaction failed"));
        }
      }, 3000);
    });
  };

  const renderDepositButtonText = () => {
    if (step === "signing") return "Sign Transaction...";
    if (step === "processing") return "Processing...";
    if (!formValues.selectedToken) return "Select Token";
    if (!formValues.amount) return "Enter Amount";
    if (!isValidAmount()) return "Insufficient Balance";
    return `Deposit ${formValues.amount} ${formValues.selectedToken.symbol}`;
  };

  const isInsufficientBalance = () => {
    if (!formValues.amount) return false;
    const amount = parseFloat(formValues.amount);
    const balance = parseFloat(balanceInfo.balance);
    return amount > balance;
  };

  if (step === "signing" || step === "processing") {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {step === "signing" ? "Sign Transaction" : "Processing Deposit"}
        </h3>
        <p className="text-gray-600 mb-4">
          {step === "signing"
            ? "Please sign the transaction in your wallet to complete the deposit."
            : "Your deposit is being processed. This may take a few moments."}
        </p>
        <div className="text-sm text-gray-500">
          Depositing {formValues.amount} {formValues.selectedToken?.symbol}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Active Deposit
        </h3>
        <p className="text-gray-600">
          Deposit directly from your connected wallet
        </p>
      </div>

      {/* Wallet Info */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">
              Connected Wallet
            </p>
            <p className="text-sm text-gray-600">
              {walletState.address && walletState.address.length > 20
                ? `${walletState.address.slice(0, 8)}...${walletState.address.slice(-6)}`
                : walletState.address}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-900">
              {walletState.chainType?.toUpperCase()}
            </p>
            <p className="text-sm text-gray-600">{walletState.network}</p>
          </div>
        </div>
      </div>

      {/* Token Selection and Amount Input */}
      <TokenAmountInputCard
        availableTokens={availableTokens}
        selectedToken={formValues.selectedToken}
        selectedTokenVariant={formValues.selectedTokenVariant}
        amount={formValues.amount}
        balance={balanceInfo.balance}
        isBalanceLoading={balanceInfo.isLoading}
        onTokenSelect={handleTokenSelect}
        onAmountChange={handleAmountChange}
        walletChainType={walletState.chainType}
      />

      {/* Insufficient Balance Warning */}
      {isInsufficientBalance() && (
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
              Insufficient balance. You have {balanceInfo.balance}{" "}
              {formValues.selectedToken?.symbol}.
            </p>
          </div>
        </div>
      )}

      {/* Deposit Info */}
      <div className="bg-blue-50 rounded-lg p-4">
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
              Transaction Details
            </h4>
            <p className="text-sm text-blue-700">
              Your funds will be transferred from your wallet to your ReplyCash
              intent balance. This transaction will require approval in your
              wallet.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button
          onClick={onBack}
          disabled={isLoading}
          className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Back
        </button>
        <button
          onClick={handleDeposit}
          disabled={!isFormValid() || isLoading}
          className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {renderDepositButtonText()}
        </button>
      </div>
    </div>
  );
}
