import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { cn } from "cn";

const fontSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html className={cn("h-full antialiased", fontSans.variable)} lang="es">
      <body>{children}</body>
    </html>
  );
}
