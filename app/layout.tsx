import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import Navigation from "@/components/ui/Navigation";
import StorageNotice from "@/components/ui/StorageNotice";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Semester Learning Plan Assistant",
  description: "Asisten AI untuk membantu guru SMP membuat dokumen rencana pembelajaran semester",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="id" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-gray-50">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-3 focus:text-indigo-700 focus:shadow-lg">
          Lewati ke konten utama
        </a>
        <ToastProvider>
          <StorageNotice />
          <Navigation />
          <div id="main-content" className="flex-1" tabIndex={-1}>{children}</div>
        </ToastProvider>
      </body>
    </html>
  );
}
