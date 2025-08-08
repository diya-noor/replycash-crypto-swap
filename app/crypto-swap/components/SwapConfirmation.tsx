'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Token } from '../types';

interface SwapConfirmationProps {
  onClose: () => void;
  fromToken: Token;
  toToken: Token;
  fromAmount: string;
  toAmount: string;
  onConfirm: () => void;
}

export function SwapConfirmation({
  onClose,
  fromToken,
  toToken,
  fromAmount,
  toAmount,
  onConfirm,
}: SwapConfirmationProps) {

  return (
    <div className="min-h-screen bg-gray-100 flex items-start justify-center p-4 pt-20">
      <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden">
        {/* Header */}
        <div className="p-6">
          <div className="flex items-center justify-center relative">
            <button
              onClick={onClose}
              className="absolute left-0 top-0 p-2 -ml-2 text-gray-900 hover:text-gray-700"
              aria-label="Back"
            >
              <svg
                width="8"
                height="14"
                viewBox="0 0 8 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7 13L1 7L7 1"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <h2 className="text-xl font-semibold">Confirm Swap</h2>
          </div>
        </div>

        <div className="p-6 flex flex-col">
          {/* Token row */}
          <div className="flex items-end justify-between">
            {/* USDC */}
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 45 45"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M22.4998 45C34.9731 45 45 34.9731 45 22.4998C45 10.0265 34.9731 0 22.4998 0C10.0265 0 0 10.0265 0 22.4998C0 34.9731 10.0265 45 22.4998 45ZM28.6882 26.0563C28.6882 22.7801 26.7194 21.6549 22.7819 21.1909C19.9696 20.8114 19.4074 20.0659 19.4074 18.7441C19.4074 17.4363 20.3492 16.5927 22.2196 16.5927C23.9071 16.5927 24.8492 17.1551 25.3134 18.5614C25.4119 18.8426 25.6932 19.0253 25.9744 19.0253H27.4651C27.8446 19.0253 28.1259 18.7441 28.1259 18.3782V18.2799C27.7463 16.2127 26.0586 14.2441 23.9071 14.0613V11.9941C23.9071 11.6144 23.6259 11.3332 23.1619 11.2488H21.9242C21.5446 11.2488 21.1932 11.53 21.0949 11.9941V14.0613C18.2821 14.441 16.4118 16.5927 16.4118 18.9409C16.4118 22.0347 18.2821 23.2441 22.2196 23.7222C24.8492 24.1861 25.6932 24.7489 25.6932 26.2532C25.6932 27.7438 24.3711 28.7847 22.5992 28.7847C20.1523 28.7847 19.3088 27.7438 19.0276 26.338C18.943 25.9722 18.6617 25.7753 18.3805 25.7753H16.7774C16.4118 25.7753 16.1306 26.0563 16.1306 26.4364V26.5349C16.4962 28.8691 18.0009 30.4722 21.0949 30.9364V33.0176C21.0949 33.3972 21.3761 33.6501 21.8401 33.7486H23.1898C23.5557 33.7486 23.8088 33.4957 23.9071 33.0176V30.9364C26.7194 30.4722 28.6882 28.5878 28.6882 26.0563Z"
                    fill="#2775CA"
                  />
                  {/* White brackets around dollar sign */}
                  <path d="M18.5 18L19.5 20L18.5 22" stroke="white" strokeWidth="1" strokeLinecap="round" fill="none"/>
                  <path d="M26.5 18L25.5 20L26.5 22" stroke="white" strokeWidth="1" strokeLinecap="round" fill="none"/>
                </svg>
              </div>
              <div className="font-inter font-bold text-[16px] leading-none tracking-[-0.176px] text-[#404040] mt-1">
                100.00
              </div>
              <div className="font-inter font-normal text-[14px] text-black">
                USDC
              </div>
            </div>

            {/* Center line + Swap via (two lines) */}
            <div className="flex flex-col items-center justify-center mx-4">
              <svg width="89" height="2" viewBox="0 0 89 2" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect y="0.5" width="89" height="1" fill="#D9D9D9"/>
              </svg>
              <div className="flex flex-col items-center text-center mt-1">
                <span className="font-inter font-normal text-[12px] text-black">Swap via</span>
                <div className="flex items-center justify-center mt-0.5">
                  <div className="w-4 h-4 rounded-full bg-[#00EC97] flex items-center justify-center">
                    <svg
                      width="7"
                      height="7"
                      viewBox="0 0 7 7"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M5.60994 0.357579L4.14747 2.52756C4.04747 2.67754 4.24249 2.85254 4.38249 2.73004L5.65747 1.48007C5.69499 1.44757 5.74994 1.47007 5.74994 1.52507V5.43757C5.74994 5.49007 5.67994 5.5125 5.64994 5.47502L1.45999 0.265081C1.39158 0.180881 1.30497 0.113293 1.20668 0.0673903C1.10839 0.0214878 1.00096 -0.00152465 0.892493 7.83522e-05C0.442495 7.83522e-05 0 0.227578 0 0.747573V6.25002C0.000945 6.41211 0.054572 6.56957 0.152792 6.69855C0.251013 6.82752 0.388503 6.92108 0.544537 6.96511C0.700567 7.0091 0.866681 7.00123 1.01783 6.94253C1.16897 6.88391 1.29696 6.77775 1.38249 6.64003L2.84249 4.47006C2.94248 4.32002 2.74998 4.14502 2.60998 4.26752L1.34249 5.54257C1.30499 5.57505 1.24999 5.55254 1.24999 5.49752V1.59507C1.24999 1.54007 1.31999 1.52007 1.34999 1.55756L5.53245 10.735C5.67245 10.9075 5.88245 11 6.09991 11C6.55246 11 6.99993 10.775 6.99993 10.2525V4.75008C6.99972 4.58666 6.9461 4.42779 6.84733 4.29762C6.74853 4.16747 6.60986 4.07314 6.45253 4.02899C6.29521 3.98484 6.12773 3.9933 5.97569 4.05306C5.82355 4.11282 5.69517 4.22063 5.60994 4.36008V4.35758Z"
                        fill="black"
                      />
                    </svg>
                  </div>
                  <span className="font-inter font-normal text-[10px] text-black ml-0.5">
                    NEAR Intents
                  </span>
                </div>
              </div>
            </div>

            {/* NEAR */}
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 rounded-full bg-[#00EC97] flex items-center justify-center">
                <svg
                  width="27"
                  height="27"
                  viewBox="0 0 27 27"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M20.282 3.39936L15.5811 10.3743C15.2597 10.8564 15.8866 11.4189 16.3366 11.0251L20.4347 7.00737C20.5553 6.90289 20.732 6.97522 20.732 7.15201V19.7279C20.732 19.8966 20.507 19.9688 20.4105 19.8483L6.94283 3.10205C6.72294 2.8314 6.44456 2.61416 6.12861 2.46661C5.81267 2.31907 5.46738 2.2451 5.11873 2.25025C3.6723 2.25025 2.25 2.9815 2.25 4.65291V22.3394C2.25304 22.8603 2.42541 23.3665 2.74112 23.781C3.05683 24.1956 3.49876 24.4963 4.0003 24.6378C4.50182 24.7793 5.03576 24.7539 5.52159 24.5653C6.00741 24.3768 6.4188 24.0356 6.69372 23.5929L11.3866 16.6181C11.708 16.1358 11.0892 15.5733 10.6392 15.967L6.56514 20.0654C6.4446 20.1698 6.26783 20.0975 6.26783 19.9206V7.377C6.26783 7.20022 6.49283 7.13594 6.58926 7.25646L20.0329 23.8982C20.4829 24.4528 21.1579 24.75 21.8568 24.75C23.3115 24.75 24.7498 24.0269 24.7498 22.3475V4.66096C24.7491 4.13568 24.5768 3.62504 24.2593 3.20665C23.9417 2.78828 23.496 2.48508 22.9903 2.34318C22.4846 2.20128 21.9463 2.22845 21.4576 2.42054C20.9685 2.61265 20.5559 2.95917 20.282 3.4074V3.39936Z"
                    fill="black"
                  />
                </svg>
              </div>
              <div className="font-inter font-bold text-[16px] leading-none tracking-[-0.176px] text-[#404040] mt-1">
                333.00
              </div>
              <div className="font-inter font-normal text-[14px] text-black">
                NEAR
              </div>
            </div>
          </div>

          {/* Smaller spacer to create gap between tokens and details */}
          <div className="mt-6 mb-4" />

          {/* Details section */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Rate</span>
              <span>1 NEAR ≈ 2.56 USDC</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Swap Fee</span>
              <span className="font-medium">$0.30</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Network Fee</span>
              <span className="font-medium">0.001 NEAR ($0.003)</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Slippage Tolerance</span>
              <span className="font-medium">0.5%</span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-500">Estimated Time</span>
              <span className="font-medium">&lt; 15 seconds</span>
            </div>
          </div>

          {/* Spacer before warning - moved closer to details */}
          <div className="mt-4 mb-3" />

          {/* Warning */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md">
            <p className="text-sm text-yellow-700">
              The price is estimated. You will receive at least {(parseFloat(toAmount) * 0.995).toFixed(6)} {toToken.symbol} or the transaction will revert.
            </p>
          </div>

          {/* Maximum spacer before button - moved much further down */}
          <div className="mt-40 mb-20" />

          {/* Confirm button pushed far down */}
          <div className="flex justify-center">
            <Button
              className="w-[283px] h-[49px] bg-[#007AFF] hover:bg-[#0066E6] text-white text-base font-semibold rounded-[43.78px]"
              onClick={onConfirm}
            >
              Confirm Swap
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}