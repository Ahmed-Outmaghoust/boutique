"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const navItems = [
  { href: "/catalogue", label: "Collections" },
  { href: "/catalogue?categorie=bijoux", label: "Bijoux", category: "bijoux" },
  { href: "/catalogue?categorie=montres", label: "Montres", category: "montres" },
  { href: "/care-guide", label: "Héritage" },
];

export function SiteNavLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const category = searchParams.get("categorie");

  return (
    <nav className="hidden items-center gap-5 md:flex lg:gap-8">
      {navItems.map((item) => {
        const active = item.category
          ? pathname === "/catalogue" && category === item.category
          : item.href === "/catalogue"
            ? pathname === "/catalogue" && !category
            : pathname === item.href;

        return (
          <Link key={item.href + item.label} href={item.href} className="nav-link" data-active={active}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
