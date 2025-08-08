"use client";

import { useState, useEffect, useRef } from "react";
import { useNearPublicKeyVerification } from "../../utils/nearPublicKeyVerification";

interface PublicKeyVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: () => void;
  accountId: string;
  publicKeyToRegister: string | null;
}

export default function PublicKeyVerificationModal({
  isOpen,
  onClose,
  onVerified,
  accountId,
  publicKeyToRegister,
}: PublicKeyVerificationModalProps) {
  const { addPublicKey } = useNearPublicKeyVerification();
  const [step, setStep] = useState<
    "needs_registration" | "registering" | "success" | "error"
  >("needs_registration");
  const [error, setError] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      // Reset state when modal is opened
      setStep("needs_registration");
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleRegisterKey = async () => {
    if (!publicKeyToRegister) {
      setError("No public key provided for registration.");
      setStep("error");
      return;
    }

    setStep("registering");
    setError(null);

    try {
      const success = await addPublicKey(publicKeyToRegister);

      if (success) {
        setStep("success");
        setTimeout(() => {
          onVerified();
        }, 1500);
      } else {
        setError("Failed to register public key. Please try again.");
        setStep("error");
      }
    } catch (err: any) {
      console.error("Failed to register public key:", err);
      setError(
        err.message || "An unexpected error occurred during registration.",
      );
      setStep("error");
    }
  };

  const renderStep = () => {
    switch (step) {
      case "needs_registration":
        return (
          <div className="py-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-yellow-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Public Key Registration Required
              </h3>
              <p className="text-gray-600 mb-4">
                Your NEAR public key needs to be registered with the intents
                contract before you can send gifts.
              </p>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 mb-6">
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
                    Why is this needed?
                  </h4>
                  <p className="text-sm text-blue-700">
                    NEAR public keys can change over time. By registering your
                    current public key, we ensure your transactions are properly
                    authorized and secure.
                  </p>
                </div>
              </div>
            </div>

            {publicKeyToRegister && (
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Public Key to Register:
                </h4>
                <code className="text-xs bg-white p-2 rounded border block break-all">
                  {publicKeyToRegister}
                </code>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRegisterKey}
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                Register Public Key
              </button>
            </div>
          </div>
        );

      case "registering":
        return (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Registering Public Key
            </h3>
            <p className="text-gray-600 mb-4">
              Please approve the transaction in your NEAR wallet to register
              your public key.
            </p>
            <div className="bg-yellow-50 rounded-lg p-4">
              <div className="text-sm text-yellow-800">
                <strong>Note:</strong> This will require a small transaction fee
                (≈ 0.001 NEAR) for storage costs.
              </div>
            </div>
          </div>
        );

      case "success":
        return (
          <div className="text-center py-6">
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
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Public Key Verified! ✅
            </h3>
            <p className="text-gray-600">
              Your NEAR public key is now registered and you can proceed with
              sending gifts.
            </p>
          </div>
        );

      case "error":
        return (
          <div className="py-6">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Verification Failed
              </h3>
              <p className="text-gray-600 mb-4">
                {error || "An error occurred during public key verification"}
              </p>
            </div>

            <div className="bg-red-50 rounded-lg p-4 mb-6">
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
                  <h4 className="text-sm font-medium text-red-900 mb-1">
                    What you can try:
                  </h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    <li>• Ensure your NEAR wallet is connected and unlocked</li>
                    <li>• Check your network connection</li>
                    <li>• Try again in a few moments</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleRegisterKey}
                className="flex-2 py-3 px-6 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div
        className="bg-white rounded-xl shadow-xl max-w-md w-full"
        ref={modalRef}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              NEAR Public Key Verification
            </h2>
            {step !== "registering" && (
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <svg
                  className="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>

          {renderStep()}
        </div>
      </div>
    </div>
  );
}
