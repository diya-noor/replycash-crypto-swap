"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Search, Calendar } from "lucide-react"
import { Token } from '../types'

interface TokenSelectorProps {
  tokens: Token[]
  onSelect: (token: Token) => void
  onBack: () => void
  title: string
}

export function TokenSelector({ tokens, onSelect, onBack, title }: TokenSelectorProps) {
  return (
    <div className="bg-white w-full h-full">
      <div className="flex items-center justify-between px-4 py-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="p-2 -ml-2">
          <svg width="8" height="14" viewBox="0 0 8 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7 13L1 7L7 1" stroke="#020617" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Button>
        <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
        <Button variant="ghost" size="sm" className="p-2 -mr-2">
          <Calendar className="h-5 w-5 text-gray-600" />
        </Button>
      </div>

      

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input 
            placeholder="Search" 
            className="pl-10 bg-gray-50 border-0 rounded-xl h-12 text-gray-900 placeholder:text-gray-400"
          />
        </div>
      </div>

      <div className="px-4 space-y-1 pb-96">
        {tokens.map((token) => (
          <div 
            key={token.symbol}
            className="flex items-center justify-between py-3 cursor-pointer hover:bg-gray-50 -mx-4 px-4 transition-colors"
            onClick={() => onSelect(token)}
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center">
                {token.symbol === 'USDC' && (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center">
                    <svg width="40" height="40" viewBox="0 0 40 41" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path fillRule="evenodd" clipRule="evenodd" d="M19.9999 37.1673C29.2394 37.1673 36.6667 29.74 36.6667 20.5005C36.6667 11.261 29.2394 3.83398 19.9999 3.83398C10.7604 3.83398 3.33337 11.261 3.33337 20.5005C3.33337 29.74 10.7604 37.1673 19.9999 37.1673ZM24.5839 23.135C24.5839 20.7082 23.1255 19.8747 20.2089 19.531C18.1257 19.2498 17.7092 18.6977 17.7092 17.7185C17.7092 16.7498 18.4069 16.1249 19.7924 16.1249C21.0424 16.1249 21.7402 16.5415 22.084 17.5832C22.157 17.7915 22.3654 17.9268 22.5737 17.9268H23.6779C23.959 17.9268 24.1674 17.7185 24.1674 17.4475V17.3747C23.8862 15.8434 22.636 14.3852 21.0424 14.2498V12.7185C21.0424 12.4373 20.834 12.2289 20.4904 12.1664H19.5735C19.2924 12.1664 19.032 12.3748 18.9592 12.7185V14.2498C16.8757 14.531 15.4903 16.1249 15.4903 17.8643C15.4903 20.156 16.8757 21.0518 19.7924 21.406C21.7402 21.7497 22.3654 22.1665 22.3654 23.2808C22.3654 24.385 21.386 25.156 20.0735 25.156C18.261 25.156 17.6362 24.385 17.4279 23.3437C17.3652 23.0727 17.1569 22.9268 16.9485 22.9268H15.7611C15.4903 22.9268 15.282 23.135 15.282 23.4165V23.4895C15.5528 25.2185 16.6674 26.406 18.9592 26.7498V28.2915C18.9592 28.5727 19.1675 28.76 19.5112 28.833H20.511C20.782 28.833 20.9695 28.6457 21.0424 28.2915V26.7498C23.1255 26.406 24.5839 25.0102 24.5839 23.135ZM12.9869 28.324C13.9941 29.2473 15.1741 29.962 16.4589 30.4265C16.6674 30.5723 16.8757 30.8433 16.8757 31.0517V32.0307C16.8757 32.1662 16.8757 32.2392 16.8027 32.3017C16.7404 32.5828 16.4589 32.7182 16.1777 32.5828C13.6499 31.7783 11.4435 30.1907 9.87779 28.0493C8.31206 25.908 7.46814 23.3242 7.46814 20.6715C7.46814 18.0187 8.31206 15.4347 9.87779 13.2934C11.4435 11.1521 13.6499 9.56434 16.1777 8.75995C16.2506 8.69743 16.3859 8.69743 16.4589 8.69743C16.7404 8.75995 16.8757 8.96827 16.8757 9.24953V10.2183C16.8757 10.5724 16.7404 10.7808 16.4589 10.9162C13.6152 11.9579 11.3236 14.1766 10.2819 17.0932C9.80557 18.3738 9.58769 19.7362 9.64077 21.1013C9.69386 22.4667 10.0169 23.8078 10.5912 25.0473C11.1656 26.2872 11.9798 27.4008 12.9869 28.324ZM23.1985 9.04118C23.261 8.75995 23.5422 8.62452 23.8234 8.75995C25.7329 9.38055 27.4664 10.4483 28.8794 11.8742C30.2929 13.3001 31.345 15.0431 31.9485 16.9578C34.0317 23.5517 30.4172 30.5723 23.8234 32.6557C23.7505 32.7182 23.6152 32.7182 23.5422 32.7182C23.261 32.6557 23.1255 32.4475 23.1255 32.1662V31.1975C23.1255 30.8433 23.261 30.635 23.5422 30.4993C26.3859 29.4578 28.6777 27.239 29.7194 24.3223C30.1955 23.042 30.4135 21.6797 30.3604 20.3143C30.3074 18.9492 29.9844 17.608 29.41 16.3682C28.8357 15.1285 28.0215 14.0149 27.0142 13.0916C26.0072 12.1683 24.8272 11.4538 23.5422 10.9891C23.3339 10.8433 23.1255 10.5724 23.1255 10.2912V9.32245C23.1255 9.17662 23.1255 9.1141 23.1985 9.04118Z" fill="#007AFF"/>
                    </svg>
                  </div>
                )}
                {token.symbol === 'USDT' && (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center">
                    <svg width="34" height="28" viewBox="0 0 34 28" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M16.9999 27.3346L0.333374 10.893L6.69169 0.667969H27.3084L33.6667 10.893L16.9999 27.3346ZM18.6667 12.3346V10.3013C21.6665 10.4512 24.4665 11.0345 25.3334 11.7928C24.325 12.6763 20.7167 13.318 16.9999 13.318C13.2833 13.318 9.67502 12.6763 8.66667 11.7928C9.52502 11.0345 12.3334 10.4596 15.3334 10.2929V12.3346H18.6667ZM8.66667 11.7846V13.0096C9.52502 13.768 12.325 14.343 15.3334 14.5096V19.0013H18.6667V14.5013C21.6665 14.3513 24.4749 13.768 25.3334 13.0096V10.5679C24.4749 9.80954 21.6665 9.22622 18.6667 9.06794V7.33462H23.6667V4.83464H10.3334V7.33462H15.3334V9.06794C12.325 9.22622 9.52502 9.80954 8.66667 10.5679V11.7846Z" fill="#16A34A"/>
                    </svg>
                  </div>
                )}
                {token.symbol === 'SOL' && (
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
                {token.symbol === 'NEAR' && (
                  <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#00EC97]">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M18.0284 3.02165L13.8499 9.22161C13.5642 9.65012 14.1214 10.1501 14.5214 9.80011L18.1642 6.22877C18.2714 6.1359 18.4284 6.20019 18.4284 6.35734V17.5359C18.4284 17.6859 18.2284 17.75 18.1427 17.6429L6.1714 2.75737C5.97595 2.5168 5.7285 2.32369 5.44765 2.19254C5.16682 2.06139 4.85989 1.99564 4.54998 2.00022C3.26427 2.00022 2 2.65022 2 4.13592V19.8572C2.0027 20.3203 2.15592 20.7702 2.43655 21.1387C2.71718 21.5072 3.11001 21.7745 3.55582 21.9003C4.00162 22.026 4.47623 22.0035 4.90808 21.8358C5.33992 21.6683 5.7056 21.365 5.94997 20.9715L10.1214 14.7716C10.4071 14.3429 9.8571 13.8429 9.4571 14.1929L5.83568 17.8359C5.72853 17.9287 5.5714 17.8644 5.5714 17.7072V6.55733C5.5714 6.40019 5.7714 6.34305 5.85712 6.45018L17.807 21.2428C18.207 21.7358 18.807 22 19.4283 22C20.7213 22 21.9998 21.3572 21.9998 19.8644V4.14307C21.9992 3.67616 21.846 3.22225 21.5638 2.85035C21.2815 2.47847 20.8853 2.20896 20.4358 2.08282C19.9863 1.95669 19.5078 1.98084 19.0734 2.15159C18.6387 2.32235 18.2719 2.63037 18.0284 3.0288V3.02165Z" fill="#020617"/>
                    </svg>
                  </div>
                )}
              </div>
              <div>
                <div className="font-medium text-gray-900 text-base">{token.symbol}</div>
                <div className="text-sm text-gray-500">{token.name}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold text-gray-900 text-base">
                {token.balance.toLocaleString()}
              </div>
              <div className="text-sm text-gray-400">
                ${token.balance > 0 ? '0.7123' : '0.00'}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}