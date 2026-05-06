import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from '@/context/LanguageContext';
import { CartProvider } from '@/context/CartContext';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

import LayoutWrapper from '@/components/LayoutWrapper';

export const metadata = {
  title: "FixNow - Motorcycle Repair Service",
  description: "Request a mechanic to your location instantly.",
};

export default function RootLayout({ children }) {
  return (
    <html suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <LanguageProvider>
          <CartProvider>
            {/* Global Background - Clean & Neutral */}
            <div className="fixed inset-0 z-[-1] min-h-screen bg-slate-50 dark:bg-slate-950">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-blue-100/20 via-transparent to-transparent dark:from-primary-900/10"></div>
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] contrast-150 mix-blend-overlay"></div>
            </div>
            
            <LayoutWrapper>
              {children}
            </LayoutWrapper>
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
