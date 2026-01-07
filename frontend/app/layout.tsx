import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/lib/context/AuthContext";
import { SocketProvider } from "@/lib/context/SocketContext";
import { ProfileProvider } from "@/lib/context/ProfileContext";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EduClash - Convert Skills into Opportunities",
  description: "Learn, compete, and unlock real opportunities through coding duels",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <AuthProvider>
          <ProfileProvider>
            <SocketProvider>
              {children}
              <Toaster />
              <SonnerToaster position="top-right" richColors />
            </SocketProvider>
          </ProfileProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
