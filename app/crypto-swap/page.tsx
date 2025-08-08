"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { 
  Drawer, 
  DrawerContent, 
  DrawerHeader, 
  DrawerTitle, 
  DrawerTrigger 
} from "@/components/ui/drawer"
import { TokenSelector } from "./components/TokenSelector"
import { SwapInterface } from "./components/SwapInterface"
import { TOKENS } from "./constants"
import { Token } from "./types"
import { SwapConfirmation } from "./components/SwapConfirmation"
import { SwapInProgress } from "./components/SwapInProgress"

export default function CryptoSwapPage() {
  // State for tokens and amounts
  const [fromToken, setFromToken] = useState<Token | null>(null)
  const [toToken, setToToken] = useState<Token | null>(null)
  const [fromAmount, setFromAmount] = useState('')
  const [toAmount, setToAmount] = useState('')
  
  // State for navigation
  const [currentScreen, setCurrentScreen] = useState<'token-selector' | 'swap-interface' | 'confirmation' | 'in-progress'>('token-selector')
  
  // State for token selection
  const [selectingFor, setSelectingFor] = useState<'from' | 'to'>('from')

  // Handle token selection from TokenSelector
  const handleTokenSelect = (token: Token) => {
    if (selectingFor === 'from') {
      setFromToken(token)
    } else {
      setToToken(token)
    }
    setCurrentScreen('swap-interface')
  }

  // Handle swap tokens
  const handleSwapTokens = () => {
    const tempToken = fromToken
    setFromToken(toToken)
    setToToken(tempToken)
    
    // Swap amounts if they exist
    if (fromAmount || toAmount) {
      const tempAmount = fromAmount
      setFromAmount(toAmount)
      setToAmount(tempAmount)
    }
  }

  // Handle token selection button click in SwapInterface
  const handleSelectToken = (type: 'from' | 'to') => {
    setSelectingFor(type)
    setCurrentScreen('token-selector')
  }

  // Handle amount change
  const handleFromAmountChange = (amount: string) => {
    setFromAmount(amount)
    // Here you would typically calculate the toAmount based on the rate
    // For now, we'll just set a placeholder
    if (amount) {
      setToAmount((parseFloat(amount) * 1.5).toString())
    } else {
      setToAmount('')
    }
  }

  // Handle review swap
  const handleReviewSwap = () => {
    console.log('1. Review Swap button clicked')
    console.log('2. Current screen before change:', currentScreen)
    
    // Force a state update with a callback to verify the update
    setCurrentScreen(prev => {
      console.log('3. Inside setCurrentScreen, previous state:', prev)
      return 'confirmation'
    })
    
    // Log after state update
    setTimeout(() => {
      console.log('4. After state update, currentScreen should be confirmation')
      console.log('5. Actual currentScreen:', currentScreen)
    }, 0)
  }

  // Handle confirm swap
  const handleConfirmSwap = () => {
    setCurrentScreen('in-progress')
    
    // Here you would typically execute the swap
    console.log('Executing swap:', { fromToken, toToken, fromAmount, toAmount })
    
    // Simulate swap completion after 3 seconds
    setTimeout(() => {
      // After completion, you can decide where to go next
      // For example, back to swap interface or to a success screen
      setCurrentScreen('swap-interface')
    }, 3000)
  }

  // Render the appropriate screen based on current state
  switch (currentScreen) {
    case 'token-selector':
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden">
            <TokenSelector
              tokens={TOKENS}
              onSelect={handleTokenSelect}
              onBack={() => setCurrentScreen('swap-interface')}
              title="Swap"
            />
          </div>
        </div>
      )

    case 'swap-interface':
      if (!fromToken) {
        setCurrentScreen('token-selector')
        setSelectingFor('from')
        return null
      }
      
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden">
            <SwapInterface
              fromToken={fromToken}
              toToken={toToken || TOKENS[0]}
              fromAmount={fromAmount}
              toAmount={toAmount}
              onFromAmountChange={handleFromAmountChange}
              onSwapTokens={handleSwapTokens}
              onSelectToken={handleSelectToken}
              onBack={() => setCurrentScreen('token-selector')}
              onReviewSwap={handleReviewSwap}
            />
          </div>
        </div>
      )

    case 'confirmation':
      if (!fromToken || !toToken) {
        setCurrentScreen('swap-interface')
        return null
      }
      
      return (
        <div className="min-h-screen bg-gray-100 flex items-start justify-center p-4 pt-20">
          <div className="w-full max-w-sm">
            <SwapConfirmation
              onClose={() => setCurrentScreen('swap-interface')}
              fromToken={fromToken}
              toToken={toToken}
              fromAmount={fromAmount}
              toAmount={toAmount}
              onConfirm={handleConfirmSwap}
            />
          </div>
        </div>
      )

    case 'in-progress':
      if (!fromToken || !toToken) {
        setCurrentScreen('swap-interface')
        return null
      }
      
      return (
        <div className="min-h-screen bg-gray-100 flex items-start justify-center p-4 pt-20">
          <div className="w-full max-w-sm">
            <SwapInProgress
              onClose={() => setCurrentScreen('swap-interface')}
              fromToken={fromToken}
              toToken={toToken}
              fromAmount={fromAmount}
              toAmount={toAmount}
              onComplete={() => setCurrentScreen('swap-interface')}
            />
          </div>
        </div>
      )

    default:
      // Fallback to token selector if something goes wrong
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl overflow-hidden">
            <TokenSelector
              tokens={TOKENS}
              onSelect={handleTokenSelect}
              onBack={() => setCurrentScreen('swap-interface')}
              title="Swap"
            />
          </div>
        </div>
      )
  }
}