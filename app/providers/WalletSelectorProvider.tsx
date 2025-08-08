"use client";

import { setupWalletSelector } from "@near-wallet-selector/core";
import { setupModal } from "@near-wallet-selector/modal-ui";
import { setupMyNearWallet } from "@near-wallet-selector/my-near-wallet";
import { setupHereWallet } from "@near-wallet-selector/here-wallet";
import { setupMeteorWallet } from "@near-wallet-selector/meteor-wallet";
import type {
  WalletSelector,
  AccountState,
  WalletModuleFactory,
} from "@near-wallet-selector/core";
import type { WalletSelectorModal } from "@near-wallet-selector/modal-ui";
import React, { useCallback, useContext, useEffect, useState } from "react";
import { Spinner } from "@/components/ui/spinner";
import type { Wallet } from "@near-wallet-selector/core";

declare global {
  interface Window {
    selector: WalletSelector;
    modal: WalletSelectorModal;
  }
}

interface WalletSelectorContextValue {
  selector: WalletSelector;
  modal: WalletSelectorModal;
  accounts: AccountState[];
  accountId: string | null;
}

const WalletSelectorContext =
  React.createContext<WalletSelectorContextValue | null>(null);

export const WalletSelectorProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [selector, setSelector] = useState<WalletSelector | null>(null);
  const [modal, setModal] = useState<WalletSelectorModal | null>(null);
  const [accounts, setAccounts] = useState<AccountState[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const init = useCallback(async () => {
    try {
      const _selector = await setupWalletSelector({
        network:
          (process.env.NEXT_PUBLIC_NEAR_NETWORK as "testnet" | "mainnet") ||
          "testnet",
        debug: true,
        modules: [
          setupMyNearWallet() as WalletModuleFactory<Wallet>,
          setupHereWallet() as WalletModuleFactory<Wallet>,
          setupMeteorWallet() as WalletModuleFactory<Wallet>,
        ],
      });

      const _modal = setupModal(_selector, {
        contractId: process.env.NEXT_PUBLIC_NEAR_CONTRACT_ID || "intents.near",
        theme: "light", // or "dark" - specify theme explicitly
      });

      const state = _selector.store.getState();
      setAccounts(state.accounts);

      // Global access for debugging
      if (typeof window !== "undefined") {
        window.selector = _selector;
        window.modal = _modal;
      }

      setSelector(_selector);
      setModal(_modal);
      setLoading(false);
    } catch (err) {
      console.error("Failed to initialize NEAR wallet selector:", err);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    init().catch((err) => {
      console.error("Failed to initialize NEAR wallet selector:", err);
      setLoading(false);
    });
  }, [init]);

  useEffect(() => {
    if (!selector) {
      return;
    }

    const subscription = selector.store.observable.subscribe((state) => {
      setAccounts(state.accounts);
    });

    return () => subscription.unsubscribe();
  }, [selector]);

  if (loading || !selector || !modal) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white">
        <div className="flex flex-col items-center space-y-4">
          <Spinner />
          <p className="text-gray-600 font-medium">Loading NEAR wallet...</p>
        </div>
      </div>
    );
  }

  const accountId =
    accounts.find((account) => account.accountId)?.accountId || null;

  return (
    <WalletSelectorContext.Provider
      value={{
        selector,
        modal,
        accounts,
        accountId,
      }}
    >
      {children}
    </WalletSelectorContext.Provider>
  );
};

export function useWalletSelector() {
  const context = useContext(WalletSelectorContext);

  if (!context) {
    throw new Error(
      "useWalletSelector must be used within a WalletSelectorProvider"
    );
  }

  return context;
}
