import type { Metadata } from "next";
import { Toaster as SonnerToaster } from "sonner";
import { Toaster as HotToaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "TalentLens AI - Smarter Hiring Starts with Intelligent Talent Discovery",
  description: "AI-Powered Recruitment Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <SonnerToaster richColors position="top-right" />
        <HotToaster position="top-right" />
      </body>
    </html>
  );
}
