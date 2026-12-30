import "./globals.css";
import { cn } from "cn";
import { ThemeProvider } from "next-themes";
import localFont from "next/font/local";

import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const fontSans = localFont({
  src: [
    {
      path: "../fonts/geist-v5-latin-400.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/geist-v5-latin-700.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-sans",
});

export { metadata, viewport } from "@/lib/metadata";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      className={cn("h-full antialiased", fontSans.variable)}
      lang="es"
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          disableTransitionOnChange
          enableSystem
        >
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
