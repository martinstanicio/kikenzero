import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: {
    template: "%s | Kikenzero",
    default: "Kikenzero",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};
