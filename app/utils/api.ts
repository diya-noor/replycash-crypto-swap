import axios, { AxiosInstance, AxiosResponse } from "axios";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://0.0.0.0:3100/api";

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 30000, // 30 seconds timeout
});

// Request interceptor to add JWT token
apiClient.interceptors.request.use(
  (config) => {
    // Get JWT token from localStorage or cookies
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response.data;
  },
  (error) => {
    // Handle specific error codes
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      clearAuthToken();
      if (typeof window !== "undefined") {
        window.location.href = "/auth/signin";
      }
    }

    // Return structured error
    const errorMessage =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred";

    return Promise.reject({
      status: error.response?.status,
      message: errorMessage,
      data: error.response?.data,
    });
  },
);

// Token management functions
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;

  // Try to get from localStorage first, then from cookies
  const token = localStorage.getItem("jwt_token");
  if (token) return token;

  // Fallback to cookies for HttpOnly tokens
  const cookies = document.cookie.split(";");
  const authCookie = cookies.find((cookie) =>
    cookie.trim().startsWith("auth_token="),
  );
  if (authCookie) {
    return authCookie.split("=")[1];
  }

  return null;
}

function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("jwt_token", token);
}

function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("jwt_token");
  // Also clear cookie if it exists
  document.cookie =
    "auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

// Authentication API calls
export const authAPI = {
  // NEAR wallet authentication
  authenticateWithWallet: async (authData: {
    account_id: string;
    signature: string;
    public_key: string;
    nonce: number[];
    message: string;
    recipient: string;
  }) => {
    const response: any = await apiClient.post("/auth/wallet", authData);
    if (response.token) {
      setAuthToken(response.token);
    }
    return response;
  },

  // OAuth authentication
  initiateOAuth: async (provider: "twitter" | "instagram" | "discord") => {
    return apiClient.post("/auth/oauth", { platform: provider });
  },

  // OAuth callback handling
  handleOAuthCallback: async (
    provider: string,
    code: string,
    state?: string,
  ) => {
    const response: any = await apiClient.post("/auth/oauth/callback", {
      provider,
      code,
      state,
    });
    if (response.token) {
      setAuthToken(response.token);
    }
    return response;
  },

  // Get current user
  getCurrentUser: async () => {
    return apiClient.get("/user/profile");
  },

  // Logout
  logout: async () => {
    try {
      await apiClient.post("/auth/logout");
    } finally {
      clearAuthToken();
    }
  },
};

// Social accounts API calls
export const socialAPI = {
  // Link social account
  linkAccount: async (accountData: {
    platform: string;
    handle: string;
    verification_method?: string;
  }) => {
    return apiClient.post("/social-accounts", accountData);
  },

  // Verify social account
  verifyAccount: async (accountId: string) => {
    return apiClient.post(`/social-accounts/${accountId}/verify`);
  },

  // Get user's social accounts
  getSocialAccounts: async () => {
    return apiClient.get("/social-accounts");
  },
};

// Gift API calls
export const giftAPI = {
  // Prepare gift
  prepareGift: async (giftData: {
    platform: string;
    platform_handle: string;
    amount: number;
    currency: string;
    message?: string;
  }) => {
    return apiClient.post("/gifts/prepare", giftData);
  },

  // Complete gift
  completeGift: async (completionData: {
    gift_id: string;
    signature: string;
    public_key: string;
    nonce: string;
  }) => {
    return apiClient.post("/gifts/complete", completionData);
  },

  // Send custodial gift
  sendCustodialGift: async (giftData: {
    platform: string;
    platform_handle: string;
    amount: number;
    currency: string;
    message?: string;
  }) => {
    return apiClient.post("/gifts/custodial", giftData);
  },

  // Get sent gifts
  getSentGifts: async () => {
    return apiClient.get("/gifts/sent");
  },

  // get user activities
  getUserActivities: async (limit: number = 10) => {
    return apiClient.get("/user/activities", { params: { limit } });
  },

  // Get received gifts
  getReceivedGifts: async () => {
    return apiClient.get("/gifts/received");
  },

  // Get pending gifts
  getPendingGifts: async () => {
    return apiClient.get("/gifts/pending");
  },

  // Get claim link for a gift
  getClaimLink: async (giftId: string) => {
    return apiClient.get(`/gifts/${giftId}/claim-link`);
  },
};

// Claim API calls
export const claimAPI = {
  // Get gift details for claiming
  getGiftDetails: async (giftId: string) => {
    return apiClient.get(`/claim/${giftId}`);
  },

  // Initiate gift claim
  initiateClaim: async (giftId: string) => {
    return apiClient.post(`/claim/${giftId}/initiate`, {
      verification_method: "oauth",
    }); // hardcode for now
  },

  bulkClaim: async (
    platform: string,
    handle: string,
    method: string = "oauth",
  ) => {
    return apiClient.post(`/social-accounts`, {
      platform,
      handle,
      verification_method: method,
    }); // hardcode for now
  },

  // Direct claim
  directClaim: async (giftId: string) => {
    return apiClient.post(`/claim/${giftId}/direct`);
  },

  // Check gifts for a specific handle on a platform
  checkGiftsForHandle: async (platform: string, handle: string) => {
    return apiClient.get(`/gifts/pending/by-handle`, {
      params: {
        platform,
        handle,
      },
    });
  },

  // Verify handle ownership for claiming
  verifyHandleForClaim: async (
    giftId: string,
    verificationData: {
      platform: string;
      handle: string;
      verification_code?: string;
    },
  ) => {
    return apiClient.post(`/claim/${giftId}/verify`, verificationData);
  },
};

// Balance API calls
export const balanceAPI = {
  // Get balances
  getBalances: async () => {
    return apiClient.get("/balances");
  },

  // Get wallet balances
  getWalletBalances: async () => {
    return apiClient.get("/balances/wallet");
  },

  // Get intent balances
  getIntentBalances: async () => {
    return apiClient.get("/balances/intent");
  },

  // Get transit balances
  getTransitBalances: async () => {
    return apiClient.get("/balances/transit");
  },

  // Refresh balances
  refreshBalances: async () => {
    return apiClient.post("/balances/refresh", {});
  },

  // Get unified balances
  getUnifiedBalances: async (unifiedId: string) => {
    return apiClient.get(`/balances/unified/${unifiedId}`);
  },
};

// Wallet API calls
export const walletAPI = {
  // Create custodial wallet
  createCustodialWallet: async () => {
    return apiClient.post("/custodial-wallet");
  },

  // Get custodial wallet
  getCustodialWallet: async () => {
    return apiClient.get("/custodial-wallet");
  },

  // Export custodial wallet
  exportCustodialWallet: async () => {
    return apiClient.post("/custodial-wallet/export");
  },
};

// Token API calls
export const tokenAPI = {
  // Get supported tokens
  getSupportedTokens: async () => {
    return apiClient.get("/unified-tokens");
  },
};

// Deposit API calls
export const depositAPI = {
  // Check available deposit routes
  checkDepositRoutes: async (routeData: {
    chain_type_from_wallet: string;
    network: string;
  }) => {
    return apiClient.post("/deposit/routes", routeData);
  },

  // Generate deposit address
  generateDepositAddress: async (addressData: {
    chain: string;
    currency: string;
  }) => {
    return apiClient.post("/deposit/address", addressData);
  },
};

// Export utility functions
export { getAuthToken, setAuthToken, clearAuthToken };

// Export the main client for custom requests
export default apiClient;
