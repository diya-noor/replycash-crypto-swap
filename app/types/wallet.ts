export enum ChainType {
  Near = "Near",
  EVM = "EVM",
  Solana = "Solana",
  WebAuthn = "WebAuthn",
}

export interface WalletState {
  chainType?: ChainType;
  network?: string;
  address?: string;
  isVerified: boolean;
  isConnected: boolean;
}

export interface WalletConnector {
  id: string;
  name: string;
  icon?: string;
  type: ChainType;
  connector?: any; // For EVM connectors from wagmi
}

export interface ConnectWalletAction {
  signIn: (params: { id: ChainType; connector?: any }) => Promise<void>;
  signOut: (params: { id: ChainType }) => Promise<void>;
  connectors: WalletConnector[];
  state: WalletState;
  isLoading: boolean;
  error?: string;
}

export interface AuthUser {
  id: string;
  address?: string;
  socialAccounts?: SocialAccount[];
  walletType?: ChainType;
  createdAt: string;
}

export interface SocialAccount {
  id: string;
  platform: "twitter" | "instagram" | "discord";
  handle: string;
  status: "verified" | "pending" | "expired";
  verifiedAt?: string;
}

export interface Gift {
  id: string;
  senderId: string;
  recipientHandle: string;
  platform: string;
  amount: number;
  currency: string;
  message?: string;
  status: "pending" | "claimed" | "expired";
  claimLink: string;
  createdAt: string;
  claimedAt?: string;
}

export interface Balance {
  currency: string;
  amount: number;
  source: "intent" | "wallet" | "transit";
  network?: string;
}
