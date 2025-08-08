"use client";

import { useCallback, useState, useEffect } from "react";
import {
  useConnection as useSolanaConnection,
  useWallet as useSolanaWallet,
} from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useWalletSelector } from "../providers/WalletSelectorProvider";
import { useAccount, useConnect, useConnections, useDisconnect } from "wagmi";
import type { Connector } from "wagmi";
import {
  ChainType,
  WalletState,
  ConnectWalletAction,
  WalletConnector,
} from "../types/wallet";

const defaultState: WalletState = {
  chainType: undefined,
  network: undefined,
  address: undefined,
  isVerified: false,
  isConnected: false,
};

export const useConnectWallet = (): ConnectWalletAction => {
  const [state, setState] = useState<WalletState>(defaultState);

  // NEAR Wallet Handling
  const nearWallet = useWalletSelector();
  const handleSignInViaNearWalletSelector = async (): Promise<void> => {
    nearWallet.modal.show();
  };
  const handleSignOutViaNearWalletSelector = async () => {
    try {
      const wallet = await nearWallet.selector.wallet();
      await wallet.signOut();
    } catch (e) {
      console.log("Failed to sign out from NEAR wallet", e);
    }
  };

  // EVM Wallet Handling
  const evmWalletConnect = useConnect();
  const evmWalletDisconnect = useDisconnect();
  const evmWalletAccount = useAccount();
  const evmWalletConnections = useConnections();
  const handleSignInViaWagmi = async ({
    connector,
  }: {
    connector: Connector;
  }): Promise<void> => {
    if (!connector) {
      throw new Error("Invalid connector");
    }
    await evmWalletConnect.connectAsync({ connector });
  };
  const handleSignOutViaWagmi = async () => {
    for (const { connector } of evmWalletConnections) {
      evmWalletDisconnect.disconnect({ connector });
    }
  };

  // Solana Wallet Handling
  const { setVisible } = useWalletModal();
  const solanaWallet = useSolanaWallet();
  const solanaConnection = useSolanaConnection();
  const handleSignInViaSolanaSelector = async () => {
    setVisible(true);
  };
  const handleSignOutViaSolanaSelector = async () => {
    await solanaWallet.disconnect();
    await handleSignOutViaWagmi(); // Handle Phantom wallet EVM connection issue
  };

  // State Determination - Update state reactively
  useEffect(() => {
    let newState: WalletState = defaultState;

    console.log("Checking wallet states...", state, nearWallet);

    // Check NEAR wallet first
    if (nearWallet.accountId != null) {
      newState = {
        address: nearWallet.accountId,
        network: "near",
        chainType: ChainType.Near,
        isVerified: false,
        isConnected: true,
      };
    }
    // Check EVM wallet
    else if (evmWalletAccount.address != null && evmWalletAccount.chainId) {
      newState = {
        address: evmWalletAccount.address,
        network: evmWalletAccount.chainId
          ? `eth:${evmWalletAccount.chainId}`
          : "unknown",
        chainType: ChainType.EVM,
        isVerified: false,
        isConnected: true,
      };
    }
    // Check Solana wallet
    else if (solanaWallet.publicKey != null) {
      newState = {
        address: solanaWallet.publicKey.toBase58(),
        network: "sol",
        chainType: ChainType.Solana,
        isVerified: false,
        isConnected: true,
      };
    }

    console.log("New wallet state:", newState);
    setState(newState);
  }, [
    nearWallet.accountId,
    evmWalletAccount.address,
    evmWalletAccount.chainId,
    solanaWallet.publicKey,
  ]);

  const signIn = useCallback(
    async (params: { id: ChainType; connector?: Connector }): Promise<void> => {
      switch (params.id) {
        case ChainType.Near:
          return handleSignInViaNearWalletSelector();
        case ChainType.EVM:
          if (!params.connector) {
            throw new Error("EVM connector required");
          }
          return handleSignInViaWagmi({
            connector: params.connector,
          });
        case ChainType.Solana:
          return handleSignInViaSolanaSelector();
        default:
          throw new Error(`Unsupported chain type: ${params.id}`);
      }
    },
    []
  );

  const signOut = useCallback(
    async (params: { id: ChainType }): Promise<void> => {
      switch (params.id) {
        case ChainType.Near:
          return handleSignOutViaNearWalletSelector();
        case ChainType.EVM:
          return handleSignOutViaWagmi();
        case ChainType.Solana:
          return handleSignOutViaSolanaSelector();
        default:
          throw new Error(`Unsupported chain type: ${params.id}`);
      }
    },
    []
  );

  // Get available connectors from wagmi
  const connectors: WalletConnector[] = [
    {
      id: "near",
      name: "NEAR Wallet",
      icon: "/icons/near.svg",
      type: ChainType.Near,
    },
    {
      id: "phantom",
      name: "Phantom",
      icon: "/icons/Phantom_SVG_Icon.svg",
      type: ChainType.Solana,
    },
    ...evmWalletConnect.connectors.map((connector) => ({
      id: connector.id,
      name: connector.name,
      icon: getConnectorIcon(connector.id),
      type: ChainType.EVM,
      connector,
    })),
  ];

  return {
    signIn,
    signOut,
    connectors,
    state,
    isLoading: evmWalletConnect.isPending || solanaWallet.connecting,
    error: evmWalletConnect.error?.message,
  };
};

function getConnectorIcon(connectorId: string): string {
  switch (connectorId) {
    case "metaMaskSDK":
    case "metaMask":
      return "/icons/MetaMask_Fox.svg.png";
    case "walletConnect":
      return "/icons/Walletconnect-logo.png";
    case "coinbaseWalletSDK":
    case "coinbaseWallet":
      return "/icons/coinbase_wallet.svg";
    case "injected":
      return "/icons/injective-inj-logo.svg";
    default:
      return "/icons/Walletconnect-logo.png";
  }
}
