import type { Metadata } from "next";
import { Fraunces, Figtree, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import "./storefront.css";
import "./(Adminpage)/admin-editorial.css";
import { StorefrontProvider } from "@/app/(component)/StorefrontContext";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CACAO Chocolate House",
  description:
    "Small-batch, thoughtfully made chocolate. Browse the collection, save your favorites and order for delivery.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${figtree.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ClerkProvider signInUrl="/auth" signUpUrl="/auth">
          <StorefrontProvider>{children}</StorefrontProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
