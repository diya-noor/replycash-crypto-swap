import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Poppins } from "next/font/google";
import "./globals.css";
import "@radix-ui/themes/styles.css";
import "@solana/wallet-adapter-react-ui/styles.css";
import { Theme } from "@radix-ui/themes";
import { WagmiProvider } from "./providers/WagmiProvider";
import { WalletSelectorProvider } from "./providers/WalletSelectorProvider";
import { SolanaWalletProvider } from "./providers/SolanaWalletProvider";
import { WalletProvider } from "./providers/WalletProvider";
import { Toaster } from "@/components/ui/sonner";
import ModalsProvider from "@/app/components/modals/ModalsProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "ReplyCash - Social Gifting Platform",
  description:
    "Send and receive cryptocurrency gifts linked to your social media identities",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${poppins.variable} antialiased`}
      >
        <Theme>
          <WagmiProvider>
            <WalletSelectorProvider>
              <SolanaWalletProvider>
                <WalletProvider>
                  {children}
                  <ModalsProvider />
                </WalletProvider>
                <Toaster position="top-center" richColors />
              </SolanaWalletProvider>
            </WalletSelectorProvider>
          </WagmiProvider>
        </Theme>
      </body>
    </html>
  );
}
