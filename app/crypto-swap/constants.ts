import { Token } from './types'

export const TOKENS: Token[] = [
  { 
    symbol: "USDC", 
    name: "USD Coin", 
    balance: 2300, 
    icon: "💵", 
    color: "bg-blue-500",
    logoSvg: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="16" fill="#2775CA"/>
      <path d="M15.75 8.5C19.75 8.5 23 11.75 23 15.75C23 19.75 19.75 23 15.75 23C11.75 23 8.5 19.75 8.5 15.75C8.5 11.75 11.75 8.5 15.75 8.5Z" fill="white"/>
      <path d="M15.75 10C12.44 10 9.75 12.69 9.75 16S12.44 22 15.75 22S21.75 19.31 21.75 16S19.06 10 15.75 10Z" fill="#2775CA"/>
      <path d="M15.75 18.5C14.23 18.5 13 17.27 13 15.75C13 14.23 14.23 13 15.75 13C17.27 13 18.5 14.23 18.5 15.75C18.5 17.27 17.27 18.5 15.75 18.5Z" fill="white"/>
    </svg>`
  },
  { 
    symbol: "USDT", 
    name: "Tether", 
    balance: 2300, 
    icon: "💰", 
    color: "bg-green-500",
    logoSvg: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="16" fill="#26A17B"/>
      <path d="M17.9 17.8c-.7 0-1.3-.6-1.3-1.3s.6-1.3 1.3-1.3 1.3.6 1.3 1.3-.6 1.3-1.3 1.3zm-3.8 0c-.7 0-1.3-.6-1.3-1.3s.6-1.3 1.3-1.3 1.3.6 1.3 1.3-.6 1.3-1.3 1.3z" fill="white"/>
      <path d="M20.1 14.2V13h-8.2v1.2c-1.1.1-2 .3-2.7.6v1.4c.8-.3 1.8-.5 3-.5h5.6c1.2 0 2.2.2 3 .5v-1.4c-.7-.3-1.6-.5-2.7-.6z" fill="white"/>
    </svg>`
  },
  { 
    symbol: "SOL", 
    name: "Solana", 
    balance: 0, 
    icon: "🟣", 
    color: "bg-purple-500",
    logoSvg: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M19.1253 7.44673C19.0007 7.56131 18.8382 7.62572 18.6689 7.62756H2.64414C2.07542 7.62756 1.78814 6.97717 2.18187 6.59657L4.81402 4.05921C4.93635 3.9411 5.09897 3.87386 5.26899 3.87109H21.3565C21.931 3.87109 22.2125 4.52731 21.8129 4.90937L19.1253 7.44673Z" fill="url(#paint0_linear_sol)"/>
      <path d="M19.1253 19.9527C18.9999 20.0651 18.8373 20.1274 18.6689 20.1277H2.64414C2.07542 20.1277 1.78814 19.4831 2.18187 19.1025L4.81402 16.5579C4.93667 16.4412 5.09969 16.3763 5.26899 16.377H21.3565C21.931 16.377 22.2125 17.0274 21.8129 17.408L19.1253 19.9527Z" fill="url(#paint1_linear_sol)"/>
      <path d="M19.1253 10.302C18.9999 10.1896 18.8373 10.1273 18.6689 10.127H2.64414C2.07542 10.127 1.78814 10.7716 2.18187 11.1522L4.81402 13.6968C4.93825 13.811 5.10024 13.8755 5.26899 13.8777H21.3565C21.931 13.8777 22.2125 13.2273 21.8129 12.8467L19.1253 10.302Z" fill="url(#paint2_linear_sol)"/>
      <defs>
        <linearGradient id="paint0_linear_sol" x1="2.00105" y1="59.8227" x2="22.5098" y2="59.6347" gradientUnits="userSpaceOnUse">
          <stop stop-color="#599DB0"/>
          <stop offset="1" stop-color="#47F8C3"/>
        </linearGradient>
        <linearGradient id="paint1_linear_sol" x1="2.00105" y1="8.85169" x2="22.3794" y2="8.69574" gradientUnits="userSpaceOnUse">
          <stop stop-color="#C44FE2"/>
          <stop offset="1" stop-color="#73B0D0"/>
        </linearGradient>
        <linearGradient id="paint2_linear_sol" x1="3.15161" y1="12.0023" x2="21.2252" y2="12.0023" gradientUnits="userSpaceOnUse">
          <stop stop-color="#778CBF"/>
          <stop offset="1" stop-color="#5DCDC9"/>
        </linearGradient>
      </defs>
    </svg>`
  },
  { 
    symbol: "NEAR", 
    name: "NEAR Protocol", 
    balance: 0, 
    icon: "🔷", 
    color: "bg-emerald-500",
    logoSvg: `<svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="16" fill="#00C08B"/>
      <path d="M11.5 8L16 16L20.5 8L24 12V24H20V16L16 8L12 16V24H8V12L11.5 8Z" fill="white"/>
    </svg>`
  },
]