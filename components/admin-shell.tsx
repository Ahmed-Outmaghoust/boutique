import Link from "next/link";
import {
  BarChart3,
  Box,
  CircleHelp,
  ExternalLink,
  LogOut,
  ShieldCheck,
  ShoppingCart,
  UsersRound,
} from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const adminNav = [
  { href: "/admin", label: "Tableau de bord", icon: BarChart3, match: "dashboard" },
  { href: "/admin/commandes", label: "Commandes", icon: ShoppingCart, match: "orders" },
  { href: "/admin/produits", label: "Produits", icon: Box, match: "products" },
  { href: "/admin/commandes?status=confirmed", label: "Clients", icon: UsersRound, match: "customers" },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3, match: "analytics" },
  { href: "/admin/admin-center", label: "Admin Center", icon: ShieldCheck, match: "admin-center" },
  { href: "/admin/aide", label: "Aide", icon: CircleHelp, match: "help" },
  { href: "/auth", label: "Déconnexion", icon: LogOut, match: "logout" },
];

export function AdminShell({
  active,
  title,
  children,
  action,
}: {
  active: string;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <main className="min-h-svh bg-background text-foreground md:flex">
      <aside className="bg-navy px-4 py-5 text-white md:fixed md:inset-y-0 md:left-0 md:w-64">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-xs font-bold">
            LA
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-none">LuxeAccess Admin</p>
            <p className="mt-1 text-[11px] text-white/60">Gestion Boutique</p>
          </div>
        </div>
        <nav className="mt-8 grid gap-1 sm:grid-cols-2 md:grid-cols-1">
          {adminNav.map(({ href, label, icon: Icon, match }) => (
            <Link
              key={label}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-white/65 transition hover:bg-white/10 hover:text-white",
                active === match && "bg-white/12 text-white",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          className="mt-8 hidden items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-bold text-white/80 hover:bg-white/10 md:absolute md:bottom-6 md:left-4 md:right-4 md:flex"
        >
          View Boutique
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </aside>
      <section className="min-w-0 flex-1 md:ml-64">
        {title ? (
          <header className="flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-6 py-4 lg:px-10">
            <h1 className="font-display text-2xl font-bold">{title}</h1>
            {action}
          </header>
        ) : null}
        <div className="px-6 py-8 lg:px-10">{children}</div>
      </section>
    </main>
  );
}
