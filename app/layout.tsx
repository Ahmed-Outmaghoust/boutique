import type { Metadata } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";

import { CartProvider } from "@/components/cart-provider";
import { FloatingCart } from "@/components/floating-cart";
import { SiteFooter } from "@/components/site-footer";
import { WishlistProvider } from "@/components/wishlist-provider";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "LuxeAccess",
  description:
    "Boutique LuxeAccess pour bijoux, montres, sacs et accessoires avec admin Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${montserrat.variable} ${playfair.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        <WishlistProvider>
          <CartProvider>
            {children}
            <FloatingCart />
            <SiteFooter />
          </CartProvider>
        </WishlistProvider>
      </body>
    </html>
  );
}
