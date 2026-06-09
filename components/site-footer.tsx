"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();

  if (pathname === "/auth" || pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="container-page flex flex-col gap-6 py-9 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="brand-logo">
          LuxeAccess
        </Link>
        <nav className="flex flex-wrap gap-5 text-[11px] text-slate-600">
          <Link href="/legal" className="hover:text-primary">À propos</Link>
          <Link href="/shipping" className="hover:text-primary">Livraison</Link>
          <Link href="/shipping#retours" className="hover:text-primary">Retours</Link>
          <Link href="/legal" className="hover:text-primary">Confidentialité</Link>
          <Link href="/suivi" className="hover:text-primary">Contact</Link>
        </nav>
        <p className="text-[11px] text-slate-500">
          © 2024 LuxeAccess Morocco. Tous droits réservés.
        </p>
      </div>
    </footer>
  );
}
