"use client";

import { usePathname } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactWidget from '@/components/ContactWidget';
import ChatbotWidget from '@/components/ChatbotWidget';

export default function LayoutWrapper({ children }) {
  const pathname = usePathname();
  
  // Define paths that should NOT have the global Navbar/Footer/Widgets
  const isDashboard = 
    pathname?.startsWith('/admin') || 
    pathname?.startsWith('/dashboard') || 
    pathname?.startsWith('/mobile-dashboard') ||
    pathname?.startsWith('/store-dashboard'); // Include old path just in case

  if (isDashboard) {
    return (
      <>
        <main className="flex-grow">
          {children}
        </main>
        {/* Hide widgets in dashboard as well to keep UI clean */}
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex-grow pt-24 md:pt-32">
        {children}
      </main>
      <Footer />
      <ContactWidget />
      <ChatbotWidget />
    </>
  );
}
