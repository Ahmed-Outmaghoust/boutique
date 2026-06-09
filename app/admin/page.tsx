import Link from "next/link";
import Image from "next/image";
import { AlertTriangle, CalendarDays, Eye, WalletCards, type LucideIcon } from "lucide-react";

import { AdminShell } from "@/components/admin-shell";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/shop/auth";
import { getAdminOrders, getProducts } from "@/lib/shop/data";
import { formatPriceMAD } from "@/lib/utils";

export default async function AdminDashboard() {
  await requireAdmin();
  const [orders, products] = await Promise.all([
    getAdminOrders(),
    getProducts({ includeInactive: true }),
  ]);
  const revenue = orders.filter((order) => order.status === "confirmed").reduce((sum, order) => sum + order.total, 0);
  const pending = orders.filter((order) => order.status === "pending").length;
  const lowStock = products.filter((product) => product.stock <= 3).length;
  const stats: Array<[string, string | number, string, LucideIcon]> = [
    ["Revenu total", formatPriceMAD(revenue), "+2.5%", WalletCards],
    ["Commandes", pending, "+5.2%", CalendarDays],
    ["Stock faible", lowStock, "-1.0%", AlertTriangle],
    ["Clients", orders.length + 18, "+3.8%", Eye],
  ];

  return (
    <AdminShell active="dashboard">
      <div className="mb-7">
        <p className="text-sm text-slate-500">Aperçu de l&apos;activité de la boutique aujourd&apos;hui.</p>
        <h1 className="page-title mt-1">Vue d&apos;ensemble</h1>
      </div>
      <div className="grid gap-5 lg:grid-cols-4">
        {stats.map(([label, value, trend, Icon]) => (
          <div key={String(label)} className="dashboard-card">
            <div className="flex items-center justify-between text-slate-500">
              <p className="text-[11px] font-bold uppercase">{String(label)}</p>
              <Icon className="h-4 w-4" aria-hidden />
            </div>
            <p className="mt-5 text-2xl font-bold text-primary">{String(value)}</p>
            <p className={`mt-2 text-xs ${String(trend).startsWith("-") ? "text-danger" : "text-success"}`}>
              {String(trend)} vs hier
            </p>
          </div>
        ))}
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_270px]">
        <section className="dashboard-card">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Ventes Hebdomadaires</h2>
            <select className="rounded-md border border-border bg-card px-3 py-2 text-xs text-slate-500">
              <option>Cette semaine</option>
            </select>
          </div>
          <div className="flex h-64 items-end gap-5 border-b border-border pb-5">
            {[28, 55, 44, 70, 92, 68, 88].map((height, index) => (
              <div key={index} className="flex flex-1 flex-col items-center gap-3">
                <div className={`w-full max-w-9 rounded-t ${index === 4 ? "bg-accent" : "bg-muted"}`} style={{ height: `${height}%` }} />
                <span className="text-[10px] text-slate-400">{["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"][index]}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="dashboard-card">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Top Ventes</h2>
            <Link href="/admin/produits" className="text-xs text-slate-500">Voir tout</Link>
          </div>
          <div className="space-y-4">
            {products.slice(0, 3).map((product) => (
              <div key={product.id} className="flex items-center gap-3">
                <div className="relative h-10 w-10 overflow-hidden rounded bg-muted">
                  <Image src={product.imageUrl} alt={product.name} fill sizes="40px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{product.name}</p>
                  <p className="text-xs text-slate-500">{product.stock} ventes</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="dashboard-card mt-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">Commandes Récentes</h2>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/commandes">Toutes les commandes</Link>
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-[11px] uppercase text-slate-500">
              <tr className="border-b border-border">
                <th className="py-3">Commande</th>
                <th>Client</th>
                <th>Date</th>
                <th>Total</th>
                <th>Statut</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order) => (
                <tr key={order.id} className="border-b border-border last:border-0">
                  <td className="py-3 font-bold">#{order.id.slice(0, 8)}</td>
                  <td>{order.customerName}</td>
                  <td>{new Date(order.createdAt).toLocaleDateString("fr-FR")}</td>
                  <td className="font-bold">{formatPriceMAD(order.total)}</td>
                  <td><span className="status-pill bg-accent-soft text-accent">{order.status}</span></td>
                  <td className="text-right">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={`/admin/commandes/${order.id}`}>Voir</Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
