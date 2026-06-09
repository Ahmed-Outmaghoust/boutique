import Link from "next/link";
import {
  Heart,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  ShoppingBag,
  UserRound,
} from "lucide-react";

import { CartCounter, WishlistCounter } from "@/components/site-header-client";
import { SiteSearch } from "@/components/site-search";
import { SiteNavLinks } from "@/components/site-nav-links";
import { Button } from "@/components/ui/button";
import { getCurrentProfile, getCurrentUser } from "@/lib/shop/auth";
import { getProducts } from "@/lib/shop/data";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  variant?: "default" | "hero";
};

export async function SiteHeader({ variant = "default" }: SiteHeaderProps) {
  const [user, profile, products] = await Promise.all([
    getCurrentUser(),
    getCurrentProfile(),
    getProducts(),
  ]);
  const isHero = variant === "hero";

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 z-50",
          isHero
            ? "top-4 border-0 bg-transparent px-4 sm:top-7"
            : "top-0 border-b border-border bg-card/95 backdrop-blur",
        )}
      >
        <div
          className={cn(
            "container-page flex h-16 items-center justify-between gap-3",
            isHero &&
              "max-w-[calc(100%-2rem)] rounded-md border border-white/50 bg-white/80 shadow-[0_18px_36px_rgba(5,5,5,0.22)] backdrop-blur-xl sm:max-w-[1180px]",
          )}
        >
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Button asChild variant="ghost" size="icon" className="md:hidden" aria-label="Menu">
              <Link href="/catalogue">
                <Menu className="h-5 w-5" aria-hidden />
              </Link>
            </Button>
            <Link href="/" className="brand-logo truncate text-[24px] sm:text-[28px]">
              LuxeAccess
            </Link>
          </div>

          <SiteNavLinks />

          <div className="flex shrink-0 items-center justify-end gap-0.5 sm:gap-2">
            <SiteSearch products={products} />
            <Button asChild variant="ghost" size="icon" className="hidden sm:inline-flex" aria-label="Liste de souhaits">
              <Link href="/wishlist" className="relative">
                <Heart className="h-4 w-4" aria-hidden />
                <WishlistCounter />
              </Link>
            </Button>
            {isHero ? (
              <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex" aria-label="Catalogue">
                <Link href="/catalogue">
                  <LayoutGrid className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
            ) : profile?.role === "admin" ? (
              <Button asChild variant="ghost" size="icon" className="hidden md:inline-flex" aria-label="Admin">
                <Link href="/admin">
                  <LayoutDashboard className="h-4 w-4" aria-hidden />
                </Link>
              </Button>
            ) : null}
            <Button asChild variant="ghost" size="icon" aria-label={user ? "Mon compte" : "Connexion"}>
              <Link href={user ? "/compte" : "/auth"}>
                <UserRound className="h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="ghost" size="icon" aria-label="Panier">
              <Link href="/panier" className="relative">
                <ShoppingBag className="h-4 w-4" aria-hidden />
                <CartCounter />
              </Link>
            </Button>
          </div>
        </div>
      </header>
      {isHero ? null : <div className="h-16" aria-hidden />}
    </>
  );
}
