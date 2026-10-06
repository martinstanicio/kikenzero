import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const fontSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html className={`${fontSans.variable} h-full antialiased`} lang="es">
      <body>{children}</body>
    </html>
  );
}
