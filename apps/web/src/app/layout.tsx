import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";
import Header from "@/components/Header"; // <-- 1. Header Import kiya

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TripSphere",
  description: "Travel Search & Hotel Reservation Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Header /> {/* <-- 2. Header yahan add kiya */}
          {children}
        </Providers>
      </body>
    </html>
  );
}