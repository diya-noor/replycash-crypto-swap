"use client";

import { useState } from "react";
import ConnectWallet from "../components/auth/ConnectWallet";
import { useWalletAuth } from "../hooks/useWalletAuth";
import { useConnectWallet } from "../hooks/useConnectWallet";

export default function DemoPage() {
  const { state: authState } = useWalletAuth();
  const { state: walletState } = useConnectWallet();
  const [showFlow, setShowFlow] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Smooth Wallet Authentication Flow
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience the seamless wallet connection → message signing → JWT
            authentication process
          </p>
        </div>

        {/* Flow Explanation */}
        <div className="bg-white rounded-lg shadow-sm border p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            How It Works
          </h2>

          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold">1</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-2">Connect Wallet</h3>
              <p className="text-sm text-gray-600">
                User selects and connects their preferred wallet (NEAR,
                MetaMask, Phantom, etc.)
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold">2</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-2">Sign Message</h3>
              <p className="text-sm text-gray-600">
                Wallet prompts user to sign an authentication message to prove
                ownership
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-bold">3</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-2">
                Verify Signature
              </h3>
              <p className="text-sm text-gray-600">
                Backend verifies the signature and creates a secure JWT token
              </p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-green-600 font-bold">✓</span>
              </div>
              <h3 className="font-medium text-gray-900 mb-2">Authenticated</h3>
              <p className="text-sm text-gray-600">
                User is now authenticated and can access protected features
              </p>
            </div>
          </div>
        </div>

        {/* Current State Display */}
        <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Current Authentication State
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Wallet State</h4>
              <div className="bg-gray-50 rounded p-3 text-sm">
                <div>
                  <strong>Connected:</strong>{" "}
                  {walletState.isConnected ? "Yes" : "No"}
                </div>
                <div>
                  <strong>Chain:</strong> {walletState.chainType || "None"}
                </div>
                <div>
                  <strong>Address:</strong>{" "}
                  {walletState.address
                    ? `${walletState.address.slice(0, 8)}...${walletState.address.slice(-6)}`
                    : "None"}
                </div>
                <div>
                  <strong>Network:</strong> {walletState.network || "None"}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">
                Authentication State
              </h4>
              <div className="bg-gray-50 rounded p-3 text-sm">
                <div>
                  <strong>Authenticated:</strong>{" "}
                  {authState.isAuthenticated ? "Yes" : "No"}
                </div>
                <div>
                  <strong>Step:</strong> {authState.step}
                </div>
                <div>
                  <strong>Connecting:</strong>{" "}
                  {authState.isConnecting ? "Yes" : "No"}
                </div>
                <div>
                  <strong>Signing:</strong>{" "}
                  {authState.isAuthenticating ? "Yes" : "No"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Demo Controls */}
        <div className="text-center mb-8">
          <button
            onClick={() => setShowFlow(!showFlow)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors"
          >
            {showFlow ? "Hide Authentication Flow" : "Try Authentication Flow"}
          </button>
        </div>

        {/* Authentication Component */}
        {showFlow && (
          <div className="bg-white rounded-lg shadow-sm border p-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-6 text-center">
              Wallet Authentication Demo
            </h3>
            <div className="max-w-md mx-auto">
              <ConnectWallet mode="wallet" />
            </div>
          </div>
        )}

        {/* Features */}
        <div className="mt-12 bg-white rounded-lg shadow-sm border p-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">
            Key Features
          </h3>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                ✨ Smooth User Experience
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Clear step-by-step progress indicators</li>
                <li>• Helpful messages at each stage</li>
                <li>• Visual feedback for all actions</li>
                <li>• Error handling with retry options</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                🔒 Secure Authentication
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Message signing proves wallet ownership</li>
                <li>• No private keys shared or stored</li>
                <li>• JWT tokens for secure API access</li>
                <li>• Multi-chain support (NEAR, EVM, Solana)</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                🚀 Developer Friendly
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Unified hook for all wallet types</li>
                <li>• TypeScript support throughout</li>
                <li>• Consistent error handling</li>
                <li>• Easy to extend for new wallets</li>
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-gray-900 mb-3">
                📱 Mobile Optimized
              </h4>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Responsive design for all devices</li>
                <li>• Touch-friendly interface</li>
                <li>• Mobile wallet deep linking</li>
                <li>• Progressive web app ready</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Code Example */}
        <div className="mt-8 bg-gray-900 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">
            Usage Example
          </h3>
          <pre className="text-green-400 text-sm overflow-x-auto">
            {`import { useWalletAuth } from './hooks/useWalletAuth';
import { ChainType } from './types/wallet';

function MyComponent() {
  const { state, authenticateWallet, disconnect } = useWalletAuth();

  const handleAuth = async () => {
    const success = await authenticateWallet(ChainType.Near);
    if (success) {
      // User is now authenticated with JWT token
      console.log('Authentication successful!');
    }
  };

  return (
    <div>
      {state.isAuthenticated ? (
        <button onClick={disconnect}>Disconnect</button>
      ) : (
        <button onClick={handleAuth}>
          {state.step === 'signing' ? 'Check your wallet...' : 'Connect Wallet'}
        </button>
      )}
    </div>
  );
}`}
          </pre>
        </div>
      </div>
    </div>
  );
}
