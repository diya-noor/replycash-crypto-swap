

'use client';

import { Button } from '@/components/ui/button';
import { ArrowLeft, Calendar } from 'lucide-react';
import { Token } from '../types';
import React from 'react';


interface SwapInterfaceProps {
  fromToken: Token;
  toToken: Token;
  fromAmount: string;
  toAmount: string;
  onFromAmountChange: (amount: string) => void;
  onSwapTokens: () => void;
  onSelectToken: (type: 'from' | 'to') => void;
  onBack: () => void;
  onReviewSwap: () => void;
}

export function SwapInterface({
  fromToken,
  toToken,
  fromAmount,
  toAmount,
  onFromAmountChange,
  onSwapTokens,
  onSelectToken,
  onBack,
  onReviewSwap,
}: SwapInterfaceProps) {
  return (
    <div className="bg-white w-full h-full relative overflow-auto">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white p-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="absolute left-2 top-1/2 -translate-y-1/2">
          <svg width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 13L1 7L7 1" stroke="#020617" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Button>
        
      </div>

      
      <div className="px-4 pb-8">
        
        <div className="mb-4">
          <div className="flex items-center rounded-2xl p-4">
            <div className="flex-1">
              <div className="mb-2 font-inter font-normal text-sm leading-[22px] text-black">
                You Send
              </div>
              <Button
                variant="ghost"
                className="flex items-center space-x-2 h-auto px-3 py-2 border border-gray-200 rounded-full hover:bg-transparent"
                onClick={() => onSelectToken('from')}
              >
                <div className="w-10 h-10 rounded-full flex items-center justify-center">
                  {fromToken.symbol === 'USDC' && (
                    <div className="w-10 h-10 rounded-full flex items-center justify-center">
                      <svg width="40" height="40" viewBox="0 0 40 41" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" clipRule="evenodd" d="M19.9999 37.1673C29.2394 37.1673 36.6667 29.74 36.6667 20.5005C36.6667 11.261 29.2394 3.83398 19.9999 3.83398C10.7604 3.83398 3.33337 11.261 3.33337 20.5005C3.33337 29.74 10.7604 37.1673 19.9999 37.1673ZM24.5839 23.135C24.5839 20.7082 23.1255 19.8747 20.2089 19.531C18.1257 19.2498 17.7092 18.6977 17.7092 17.7185C17.7092 16.7498 18.4069 16.1249 19.7924 16.1249C21.0424 16.1249 21.7402 16.5415 22.084 17.5832C22.157 17.7915 22.3654 17.9268 22.5737 17.9268H23.6779C23.959 17.9268 24.1674 17.7185 24.1674 17.4475V17.3747C23.8862 15.8434 22.636 14.3852 21.0424 14.2498V12.7185C21.0424 12.4373 20.834 12.2289 20.4904 12.1664H19.5735C19.2924 12.1664 19.032 12.3748 18.9592 12.7185V14.2498C16.8757 14.531 15.4903 16.1249 15.4903 17.8643C15.4903 20.156 16.8757 21.0518 19.7924 21.406C21.7402 21.7497 22.3654 22.1665 22.3654 23.2808C22.3654 24.385 21.386 25.156 20.0735 25.156C18.261 25.156 17.6362 24.385 17.4279 23.3437C17.3652 23.0727 17.1569 22.9268 16.9485 22.9268H15.7611C15.4903 22.9268 15.282 23.135 15.282 23.4165V23.4895C15.5528 25.2185 16.6674 26.406 18.9592 26.7498V28.2915C18.9592 28.5727 19.1675 28.76 19.5112 28.833H20.511C20.782 28.833 20.9695 28.6457 21.0424 28.2915V26.7498C23.1255 26.406 24.5839 25.0102 24.5839 23.135Z" fill="#007AFF"/>
                      </svg>
                    </div>
                  )}
                  {fromToken.symbol === 'USDT' && (
                    <div className="w-10 h-10 rounded-full flex items-center justify-center">
                      <svg width="34" height="28" viewBox="0 0 34 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M16.9999 27.3346L0.333374 10.893L6.69169 0.667969H27.3084L33.6667 10.893L16.9999 27.3346ZM18.6667 12.3346V10.3013C21.6665 10.4512 24.4665 11.0345 25.3334 11.7928C24.325 12.6763 20.7167 13.318 16.9999 13.318C13.2833 13.318 9.67502 12.6763 8.66667 11.7928C9.52502 11.0345 12.3334 10.4596 15.3334 10.2929V12.3346H18.6667ZM8.66667 11.7846V13.0096C9.52502 13.768 12.325 14.343 15.3334 14.5096V19.0013H18.6667V14.5013C21.6665 14.3513 24.4749 13.768 25.3334 13.0096V10.5679C24.4749 9.80954 21.6665 9.22622 18.6667 9.06794V7.33462H23.6667V4.83464H10.3334V7.33462H15.3334V9.06794C12.325 9.22622 9.52502 9.80954 8.66667 10.5679V11.7846Z" fill="#16A34A"/>
                      </svg>
                    </div>
                  )}
                  {fromToken.symbol === 'SOL' && (
                    <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M19.1253 7.44673C19.0007 7.56131 18.8382 7.62572 18.6689 7.62756H2.64414C2.07542 7.62756 1.78814 6.97717 2.18187 6.59657L4.81402 4.05921C4.93635 3.9411 5.09897 3.87386 5.26899 3.87109H21.3565C21.931 3.87109 22.2125 4.52731 21.8129 4.90937L19.1253 7.44673Z" fill="url(#paint0_linear_3151_4710)"/>
                        <path d="M19.1253 19.9527C18.9999 20.0651 18.8373 20.1274 18.6689 20.1277H2.64414C2.07542 20.1277 1.78814 19.4831 2.18187 19.1025L4.81402 16.5579C4.93667 16.4412 5.09969 16.3763 5.26899 16.377H21.3565C21.931 16.377 22.2125 17.0274 21.8129 17.408L19.1253 19.9527Z" fill="url(#paint1_linear_3151_4710)"/>
                        <path d="M19.1253 10.302C18.9999 10.1896 18.8373 10.1273 18.6689 10.127H2.64414C2.07542 10.127 1.78814 10.7716 2.18187 11.1522L4.81402 13.6968C4.93825 13.811 5.10024 13.8755 5.26899 13.8777H21.3565C21.931 13.8777 22.2125 13.2273 21.8129 12.8467L19.1253 10.302Z" fill="url(#paint2_linear_3151_4710)"/>
                        <defs>
                          <linearGradient id="paint0_linear_3151_4710" x1="2.00105" y1="59.8227" x2="22.5098" y2="59.6347" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#599DB0"/>
                            <stop offset="1" stopColor="#47F8C3"/>
                          </linearGradient>
                          <linearGradient id="paint1_linear_3151_4710" x1="2.00105" y1="8.85169" x2="22.3794" y2="8.69574" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#C44FE2"/>
                            <stop offset="1" stopColor="#73B0D0"/>
                          </linearGradient>
                          <linearGradient id="paint2_linear_3151_4710" x1="3.15161" y1="12.0023" x2="21.2252" y2="12.0023" gradientUnits="userSpaceOnUse">
                            <stop stopColor="#778CBF"/>
                            <stop offset="1" stopColor="#5DCDC9"/>
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  )}
                  {fromToken.symbol === 'NEAR' && (
                    <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#00EC97]">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18.0284 3.02165L13.8499 9.22161C13.5642 9.65012 14.1214 10.1501 14.5214 9.80011L18.1642 6.22877C18.2714 6.1359 18.4284 6.20019 18.4284 6.35734V17.5359C18.4284 17.6859 18.2284 17.75 18.1427 17.6429L6.1714 2.75737C5.97595 2.5168 5.7285 2.32369 5.44765 2.19254C5.16682 2.06139 4.85989 1.99564 4.54998 2.00022C3.26427 2.00022 2 2.65022 2 4.13592V19.8572C2.0027 20.3203 2.15592 20.7702 2.43655 21.1387C2.71718 21.5072 3.11001 21.7745 3.55582 21.9003C4.00162 22.026 4.47623 22.0035 4.90808 21.8358C5.33992 21.6683 5.7056 21.365 5.94997 20.9715L10.1214 14.7716C10.4071 14.3429 9.8571 13.8429 9.4571 14.1929L5.83568 17.8359C5.72853 17.9287 5.5714 17.8644 5.5714 17.7072V6.55733C5.5714 6.40019 5.7714 6.34305 5.85712 6.45018L17.807 21.2428C18.207 21.7358 18.807 22 19.4283 22C20.7213 22 21.9998 21.3572 21.9998 19.8644V4.14307C21.9992 3.67616 21.846 3.22225 21.5638 2.85035C21.2815 2.47847 20.8853 2.20896 20.4358 2.08282C19.9863 1.95669 19.5078 1.98084 19.0734 2.15159C18.6387 2.32235 18.2719 2.63037 18.0284 3.0288V3.02165Z" fill="#020617"/>
                      </svg>
                    </div>
                  )}
                </div>
                <span className="font-inter text-base font-normal text-gray-900">{fromToken.symbol}</span>
                <svg
                  width="24"
                  height="25"
                  viewBox="0 0 24 25"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M6 9.5L12 15.5L18 9.5"
                    stroke="#020617"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Button>
              <div className="mt-1 font-inter font-normal text-sm leading-[22px]">
                <span className="text-black">Max: </span>
                <span className="text-gray-500">0.1912</span>
              </div>
            </div>
            <div className="flex-1 text-right">
              <div className="text-[32px] leading-tight tracking-tight font-bold text-[#007AFF]">
                10.00
              </div>
              <div className="text-sm text-gray-500">$25.57</div>
            </div>
          </div>
        </div>

        
        <div className="relative flex justify-center my-2">
          
          <Button
            variant="outline"
            size="icon"
            onClick={onSwapTokens}
            className="relative z-10 w-10 h-10 rounded-full bg-white border-2 border-gray-200 hover:bg-gray-50 shadow-none"
          >
            <svg
              width="20"
              height="22"
              viewBox="0 0 20 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M14.75 1L18.75 5M18.75 5L14.75 9M18.75 5H4.75C3.68913 5 2.67172 5.42143 1.92157 6.17157C1.17143 6.92172 0.75 7.93913 0.75 9V10M4.75 21L0.75 17M0.75 17L4.75 13M0.75 17H14.75C15.8109 17 16.8283 16.5786 17.5784 15.8284C18.3286 15.0783 18.75 14.0609 18.75 13V12"
                stroke="#020617"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        </div>

        
        <div className="relative">
          <div className="flex items-center rounded-2xl p-4">
            <div className="flex-1">

            <div className="mb-2 font-inter font-normal text-sm leading-[22px] text-black">
  You Receive
</div>
              <Button
                variant="ghost"
                className="flex items-center space-x-2 h-auto px-3 py-2 border border-gray-200 rounded-full hover:bg-transparent"
                onClick={() => onSelectToken('from')}
              >

                <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                  {toToken.symbol === 'NEAR' ? (
                    <div className="w-6 h-6 rounded-full bg-[#EFF6FF] flex items-center justify-center">
                      <svg width="12" height="13" viewBox="0 0 12 13" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9.61704 1.11299L7.10994 4.83297C6.93852 5.09007 7.27284 5.39006 7.51284 5.18007L9.69852 3.03726C9.76284 2.98154 9.85704 3.02012 9.85704 3.11441V9.82154C9.85704 9.91154 9.73704 9.95 9.68562 9.88574L2.50284 0.954424C2.38557 0.810082 2.2371 0.694216 2.06859 0.615526C1.90009 0.536836 1.71593 0.497386 1.52999 0.500134C0.758562 0.500134 0 0.890134 0 1.78155V11.2143C0.00162 11.4922 0.0935519 11.7621 0.26193 11.9832C0.430308 12.2043 0.666006 12.3647 0.933492 12.4402C1.20097 12.5156 1.48574 12.5021 1.74485 12.4015C2.00395 12.301 2.22336 12.119 2.36998 11.8829L4.87284 8.16296C5.04426 7.90574 4.71426 7.60574 4.47426 7.81574L2.30141 10.0015C2.23712 10.0572 2.14284 10.0186 2.14284 9.92432V3.2344C2.14284 3.14012 2.26284 3.10583 2.31427 3.17011L9.4842 12.0457C9.7242 12.3415 10.0842 12.5 10.457 12.5C11.2328 12.5 11.9999 12.1143 11.9999 11.2186V1.78584C11.9995 1.5057 11.9076 1.23335 11.7383 1.01021C11.5689 0.787084 11.3312 0.625378 11.0615 0.549694C10.7918 0.474016 10.5047 0.488506 10.244 0.590956C9.98322 0.693412 9.76314 0.878224 9.61704 1.11728V1.11299Z" fill="#00EC97"/>
                      </svg>
                    </div>
                  ) : toToken.symbol === 'USDC' ? (
                    <svg width="24" height="25" viewBox="0 0 24 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" clipRule="evenodd" d="M11.9999 24.5C18.6523 24.5 24 19.1523 24 12.4999C24 5.84747 18.6523 0.5 11.9999 0.5C5.34747 0.5 0 5.84747 0 12.4999C0 19.1523 5.34747 24.5 11.9999 24.5ZM15.3004 14.3967C15.3004 12.6494 14.2504 12.0493 12.1504 11.8018C10.6505 11.5994 10.3506 11.2018 10.3506 10.4968C10.3506 9.79935 10.8529 9.34942 11.8505 9.34942C12.7505 9.34942 13.2529 9.64937 13.5005 10.3994C13.553 10.5494 13.703 10.6468 13.853 10.6468H14.648C14.8505 10.6468 15.0005 10.4968 15.0005 10.3017V10.2493C14.798 9.14677 13.8979 8.09686 12.7505 7.99935V6.89686C12.7505 6.69436 12.6005 6.54435 12.353 6.49936H11.6929C11.4905 6.49936 11.303 6.64935 11.2506 6.89686V7.99935C9.75048 8.20186 8.75298 9.34942 8.75298 10.6018C8.75298 12.2518 9.75048 12.8968 11.8505 13.1518C13.2529 13.3993 13.703 13.6994 13.703 14.5017C13.703 15.2967 12.9979 15.8518 12.0529 15.8518C10.7479 15.8518 10.298 15.2967 10.148 14.547C10.1029 14.3518 9.95292 14.2468 9.80292 14.2468H8.94793C8.75298 14.2468 8.603 14.3967 8.603 14.5994V14.652C8.79796 15.8968 9.60048 16.7518 11.2506 16.9994V18.1094C11.2506 18.3118 11.4006 18.4467 11.648 18.4993H12.3679C12.563 18.4993 12.698 18.3644 12.7505 18.1094V16.9994C14.2504 16.7518 15.3004 15.7468 15.3004 14.3967ZM6.95055 18.1328C7.6757 18.7976 8.5253 19.3122 9.45035 19.6466C9.60048 19.7516 9.75048 19.9467 9.75048 20.0967V20.8016C9.75048 20.8992 9.75048 20.9517 9.69792 20.9967C9.65304 21.1992 9.45035 21.2966 9.24788 21.1992C7.4279 20.6199 5.83931 19.4768 4.71198 17.935C3.58465 16.3933 2.97703 14.5329 2.97703 12.623C2.97703 10.713 3.58465 8.85253 4.71198 7.31077C5.83931 5.76901 7.4279 4.62585 9.24788 4.0467C9.30038 4.00168 9.39785 4.00168 9.45035 4.00168C9.65304 4.0467 9.75048 4.19668 9.75048 4.3992V5.0967C9.75048 5.35168 9.65304 5.5017 9.45035 5.59918C7.40293 6.34918 5.75293 7.94668 5.00293 10.0466C4.65998 10.9687 4.50311 11.9496 4.54133 12.9325C4.57955 13.9155 4.81213 14.8812 5.22565 15.7736C5.63916 16.6663 6.22543 17.4681 6.95055 18.1328ZM14.3029 4.24918C14.3479 4.0467 14.5504 3.94918 14.7528 4.0467C16.1276 4.49353 17.3758 5.26227 18.3931 6.28897C19.4108 7.31563 20.1684 8.57054 20.6029 9.94915C22.1028 14.6967 19.5004 19.7516 14.7528 21.2516C14.7004 21.2966 14.6029 21.2966 14.5504 21.2966C14.3479 21.2516 14.2504 21.1017 14.2504 20.8992V20.2017C14.2504 19.9467 14.3479 19.7967 14.5504 19.699C16.5978 18.9492 18.2479 17.3516 18.9979 15.2516C19.3408 14.3298 19.4977 13.3489 19.4594 12.3658C19.4213 11.3829 19.1887 10.4173 18.7752 9.5246C18.3617 8.63205 17.7755 7.83024 17.0502 7.16548C16.3252 6.50073 15.4756 5.98623 14.5504 5.65168C14.4004 5.54668 14.2504 5.35168 14.2504 5.1492V4.4517C14.2504 4.3467 14.2504 4.30168 14.3029 4.24918Z" fill="#2775CA"/>
                    </svg>
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#00EC97]" />
                  )}
                </div>
                <span className="font-inter text-base font-normal text-gray-900">{toToken.symbol}</span>
                <svg
                  width="24"
                  height="25"
                  viewBox="0 0 24 25"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M6 9.5L12 15.5L18 9.5"
                    stroke="#020617"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </Button>
            </div>
            <div className="flex-1 flex flex-col justify-center items-end pt-2">
              <div className="text-[32px] leading-tight tracking-tight font-bold text-[#007AFF]">
                25.60764
              </div>
              <div className="text-sm text-gray-500">$25.57</div>
            </div>
          </div>

         
          <div className="mt-8 mb-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Rate</span>
                <div className="flex items-center space-x-2">
                  <span className="font-medium">1 NEAR = 2.56 USDT</span>
                  <button className="text-gray-500 hover:text-gray-700">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M19 10C19 7.61305 18.0518 5.32387 16.364 3.63604C14.6761 1.94821 12.3869 1 10 1C7.48395 1.00947 5.06897 1.99122 3.26 3.74L1 6M1 6V1M1 6H6M1 10C1 12.3869 1.94821 14.6761 3.63604 16.364C5.32387 18.0518 7.61305 19 10 19C12.516 18.9905 14.931 18.0088 16.74 16.26L19 14M19 14H14M19 14V19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Route</span>
                  <div className="flex items-center space-x-1">
                    <div className="w-4 h-4 rounded-full flex items-center justify-center bg-[#00EC97]">
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M0 12C0 5.37258 5.37258 0 12 0C18.6274 0 24 5.37258 24 12C24 18.6274 18.6274 24 12 24C5.37258 24 0 18.6274 0 12Z"
                          fill="#00EC97"
                        />
                        <path
                          d="M15.617 6.61299L13.1099 10.333C12.9385 10.5901 13.2728 10.8901 13.5128 10.6801L15.6985 8.53726C15.7628 8.48154 15.857 8.52012 15.857 8.61441V15.3215C15.857 15.4115 15.737 15.45 15.6856 15.3857L8.50284 6.45442C8.38557 6.31008 8.2371 6.19422 8.06859 6.11553C7.90009 6.03684 7.71593 5.99739 7.52999 6.00013C6.75856 6.00013 6 6.39013 6 7.28155V16.7143C6.00162 16.9922 6.09355 17.2621 6.26193 17.4832C6.43031 17.7043 6.66601 17.8647 6.93349 17.9402C7.20097 18.0156 7.48574 18.0021 7.74485 17.9015C8.00395 17.801 8.22336 17.619 8.36998 17.3829L10.8728 13.663C11.0443 13.4057 10.7143 13.1057 10.4743 13.3157L8.30141 15.5015C8.23712 15.5572 8.14284 15.5186 8.14284 15.4243V8.7344C8.14284 8.64012 8.26284 8.60583 8.31427 8.67011L15.4842 17.5457C15.7242 17.8415 16.0842 18 16.457 18C17.2328 18 17.9999 17.6143 17.9999 16.7186V7.28584C17.9995 7.0057 17.9076 6.73335 17.7383 6.51021C17.5689 6.28708 17.3312 6.12538 17.0615 6.04969C16.7918 5.97402 16.5047 5.98851 16.244 6.09096C15.9832 6.19341 15.7631 6.37822 15.617 6.61728V6.61299Z"
                          fill="black"
                        />
                      </svg>
                    </div>
                    <span className="font-medium">NEAR Intents</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Swap</span>
                  <span className="font-medium">0.5% Fee</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Network Fee</span>
                  <span className="font-medium">0.001 {fromToken.symbol}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Slippage Tolerance</span>
                  <span className="font-medium">0.5%</span>
                </div>
              </div>
            </div>
          </div>

          
          <div className="h-20" />

          <div className="flex justify-center mt-4">
            <Button
              className="w-[283px] h-[49px] bg-[#007AFF] hover:bg-[#0066E6] text-white text-base font-semibold rounded-[43.78px] px-[13.14px] py-[4.38px]"
              onClick={() => {
                console.log('Review Swap button clicked')
                onReviewSwap()
              }}
            >
              Review Swap
            </Button>
          </div>

          
          <div className="flex justify-center mt-6">
            <svg
              width="375"
              height="24"
              viewBox="0 0 375 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                width="139"
                height="5"
                rx="2.5"
                transform="matrix(-1 0 0 1 257 11)"
                fill="black"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}



