import {
  Activity,
  PackageCheck,
  ShoppingBag,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/shop/auth";
import { getAdminOrders, getProducts } from "@/lib/shop/data";
import { formatPriceMAD } from "@/lib/utils";

const weekLabels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

function percent(value: number, total: number) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

export default async function AdminAnalyticsPage() {
  await requireAdmin();
  const [orders, products] = await Promise.all([
    getAdminOrders(),
    getProducts({ includeInactive: true }),
  ]);

  const revenue = orders
    .filter((order) => order.status === "confirmed")
    .reduce((sum, order) => sum + order.total, 0);
  const pending = orders.filter((order) => order.status === "pending").length;
  const confirmed = orders.filter((order) => order.status === "confirmed").length;
  const cancelled = orders.filter((order) => order.status === "cancelled").length;
  const averageOrder = orders.length ? revenue / Math.max(confirmed, 1) : 0;
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);

  const weekdaySales = weekLabels.map((label, index) => {
    const total = orders
      .filter((order) => {
        const day = new Date(order.createdAt).getDay();
        const mondayIndex = day === 0 ? 6 : day - 1;
        return mondayIndex === index && order.status !== "cancelled";
      })
      .reduce((sum, order) => sum + order.total, 0);
    return { label, total };
  });
  const maxWeekday = Math.max(...weekdaySales.map((item) => item.total), 1);

  const stockByCategory = products.reduce<Record<string, number>>((acc, product) => {
    acc[product.categoryName] = (acc[product.categoryName] ?? 0) + product.stock;
    return acc;
  }, {});

  const topProducts = products
    .slice()
    .sort((left, right) => right.price - left.price)
    .slice(0, 5);
  const summaryCards: Array<[string, string | number, LucideIcon]> = [
    ["Revenu confirmé", formatPriceMAD(revenue), WalletCards],
    ["Commandes en attente", pending, ShoppingBag],
    ["Taux confirmation", `${percent(confirmed, orders.length)}%`, PackageCheck],
    ["Stock total", totalStock, Activity],
  ];

  return (
    <AdminShell active="analytics" title="Analytics">
      <div className="mb-7">
        <p className="text-sm text-slate-500">
          Vue analytique des ventes, commandes, stocks et performances boutique.
        </p>
        <h1 className="page-title mt-1">Performance Boutique</h1>
      </div>

      <div className="grid gap-5 lg:grid-cols-4">
        {summaryCards.map(([label, value, Icon]) => (
          <section key={String(label)} className="dashboard-card">
            <div className="flex items-center justify-between text-slate-500">
              <p className="text-[11px] font-bold uppercase">{String(label)}</p>
              <Icon className="h-4 w-4" aria-hidden />
            </div>
            <p className="mt-5 text-2xl font-bold text-primary">{String(value)}</p>
            <p className="mt-2 text-xs text-slate-500">Données Supabase live</p>
          </section>
        ))}
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_340px]">
        <section className="dashboard-card">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold">Ventes par jour</h2>
              <p className="mt-1 text-sm text-slate-500">Total des commandes non annulées.</p>
            </div>
            <span className="status-pill bg-accent-soft text-accent">MAD</span>
          </div>
          <div className="flex h-72 items-end gap-2 overflow-hidden border-b border-border pb-5 sm:gap-5">
            {weekdaySales.map((item, index) => (
              <div key={item.label} className="flex flex-1 flex-col items-center gap-3">
                <div
                  className={`w-full max-w-11 rounded-t ${index === 4 ? "bg-accent" : "bg-navy"}`}
                  style={{ height: `${Math.max(8, (item.total / maxWeekday) * 100)}%` }}
                  title={formatPriceMAD(item.total)}
                />
                <span className="text-[10px] text-slate-400">{item.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-card">
          <h2 className="font-display text-2xl font-bold">Statuts commandes</h2>
          <div className="mt-6 space-y-5">
            {[
              ["Confirmées", confirmed, "bg-success"],
              ["En attente", pending, "bg-accent"],
              ["Annulées", cancelled, "bg-danger"],
            ].map(([label, value, color]) => (
              <div key={String(label)}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{String(label)}</span>
                  <span className="font-bold">{String(value)}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className={`h-2 rounded-full ${String(color)}`}
                    style={{ width: `${percent(Number(value), orders.length)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-7 rounded-md bg-muted p-4">
            <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Panier moyen</p>
            <p className="mt-2 text-2xl font-bold">{formatPriceMAD(averageOrder)}</p>
          </div>
        </section>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <section className="dashboard-card">
          <h2 className="font-display text-2xl font-bold">Stock par catégorie</h2>
          <div className="mt-6 space-y-4">
            {Object.entries(stockByCategory).map(([category, stock]) => (
              <div key={category}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{category}</span>
                  <span className="font-bold">{stock}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-accent"
                    style={{ width: `${percent(stock, Math.max(totalStock, 1))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="dashboard-card">
          <h2 className="font-display text-2xl font-bold">Produits premium</h2>
          <div className="mt-5 divide-y divide-border">
            {topProducts.map((product) => (
              <div key={product.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-bold">{product.name}</p>
                  <p className="text-xs text-slate-500">{product.categoryName} · stock {product.stock}</p>
                </div>
                <p className="font-bold">{formatPriceMAD(product.price)}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
