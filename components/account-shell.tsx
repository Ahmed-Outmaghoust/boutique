import Link from "next/link";
import { Heart, Home, LogOut, Package, UserRound } from "lucide-react";
import type { ReactNode } from "react";

import { signOutAction } from "@/app/actions";
import { getCurrentCustomerProfile } from "@/lib/shop/data";
import { cn } from "@/lib/utils";

const links = [
  { href: "/compte", label: "Profil", icon: UserRound, match: "profile" },
  { href: "/compte/commandes", label: "Mes Commandes", icon: Package, match: "orders" },
  { href: "/compte/adresses", label: "Adresses", icon: Home, match: "addresses" },
  { href: "/compte/wishlist", label: "Liste de souhaits", icon: Heart, match: "wishlist" },
];

export async function AccountShell({
  active,
  children,
}: {
  active: string;
  children: ReactNode;
}) {
  const profile = await getCurrentCustomerProfile();
  const firstName = profile?.fullName?.split(" ")[0] || "Client";

  return (
    <div className="container-page py-8">
      <div className="mb-7 flex items-center justify-between border-b border-border pb-5">
        <h1 className="page-title">Mon Compte</h1>
        <p className="text-sm text-slate-500">Bienvenue, {firstName}</p>
      </div>
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <nav className="space-y-2">
            {links.map(({ href, label, icon: Icon, match }) => (
              <Link
                key={label}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-4 py-3 text-sm text-slate-600 hover:bg-muted hover:text-primary",
                  active === match && "bg-muted font-bold text-primary",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            ))}
          </nav>
          <form action={signOutAction}>
            <button className="mt-8 flex items-center gap-3 px-4 text-sm font-bold text-danger">
              <LogOut className="h-4 w-4" aria-hidden />
              Déconnexion
            </button>
          </form>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}
