import React from "react"
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";

import "./globals.css";
import { AppSidebar } from "@/components/app-sidebar";

const _inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Hot Coffee - Management System",
  description: "Coffee shop management system for orders, menu, and inventory",
};

export const viewport: Viewport = {
  themeColor: "#6B3A1F",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <div className="flex h-screen overflow-hidden">
          <AppSidebar />
          <main className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-7xl px-6 py-6">{children}</div>
          </main>
        </div>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}

