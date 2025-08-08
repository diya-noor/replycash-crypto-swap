"use client";

import { WagmiProvider as WagmiProviderBase, createConfig, http } from "wagmi";
import { mainnet, sepolia } from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  injected,
  metaMask,
  coinbaseWallet,
  walletConnect,
} from "wagmi/connectors";
import React from "react";

const config = createConfig({
  chains: [mainnet, sepolia],
  transports: {
    [mainnet.id]: http(
      `https://eth-mainnet.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_ID}` ||
        "https://eth-mainnet.g.alchemy.com/v2/demo",
    ),
    [sepolia.id]: http(
      `https://eth-sepolia.g.alchemy.com/v2/${process.env.NEXT_PUBLIC_ALCHEMY_ID}` ||
        "https://eth-sepolia.g.alchemy.com/v2/demo",
    ),
  },
  connectors: [
    injected(),
    metaMask(),
    coinbaseWallet({
      appName: "ReplyCash",
      appLogoUrl: "https://replycash.com/logo.png",
    }),
    walletConnect({
      projectId:
        process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "demo-project-id",
    }),
  ],
});

const queryClient = new QueryClient();

export const WagmiProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  return (
    <WagmiProviderBase config={config}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProviderBase>
  );
};
