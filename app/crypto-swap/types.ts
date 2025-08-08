export interface Token {
    symbol: string
    name: string
    balance: number
    icon: string
    color: string
    logoSvg?: string
  }
  
  export interface SwapState {
    fromToken: Token
    toToken: Token
    fromAmount: string
    toAmount: string
  }
  
  export type DrawerState = "platform" | "swap" | "confirm" | "success" | null