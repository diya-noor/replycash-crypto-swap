"use client";

import { createContext, useContext } from "react";
import { WalletState, ChainType, WalletConnector } from "../types/wallet";
import { Connector } from "wagmi";

const defaultState: WalletState = {
  chainType: undefined,
  network: undefined,
  address: undefined,
  isVerified: false,
  isConnected: false,
};

export const WalletContext = createContext<{
  state: WalletState;
  connectors: WalletConnector[];
  isLoading: boolean;
  error: string | undefined;
  signIn: (params: { id: ChainType; connector?: Connector }) => Promise<void>;
  signOut: (params: { id: ChainType }) => Promise<void>;
}>({
  state: defaultState,
  connectors: [],
  isLoading: false,
  error: undefined,
  signIn: async () => {},
  signOut: async () => {},
});

export const useWalletContext = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWalletContext must be used within a WalletProvider");
  }
  return context;
};
