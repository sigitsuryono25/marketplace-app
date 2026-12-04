import type { Metadata } from "next";
import "./globals.css";
import { MarketplaceProvider } from "@/lib/marketplace-store";
import { Header } from "@/components/layout/header";

export const metadata: Metadata = {
  title: "Marketplace | Buy and Sell Locally",
  description:
    "Facebook-style local marketplace built with Next.js, Tailwind CSS, and Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f0f2f5] text-[#050505]">
        <MarketplaceProvider>
          <Header />
          <div className="flex-1 flex flex-col">{children}</div>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
