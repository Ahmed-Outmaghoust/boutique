import Link from "next/link";
import {
  AlertTriangle,
  CircleHelp,
  ClipboardCheck,
  MailWarning,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  UploadCloud,
  type LucideIcon,
} from "lucide-react";

import { AdminShell } from "@/components/admin-shell";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/shop/auth";
import { getAdminOrders, getProducts } from "@/lib/shop/data";

const helpCards: Array<{
  title: string;
  description: string;
  href: string;
  action: string;
  icon: LucideIcon;
}> = [
  {
    title: "Traiter une commande",
    description:
      "Vérifiez les coordonnées, confirmez uniquement si le stock est suffisant, puis suivez la préparation et la livraison.",
    href: "/admin/commandes?status=pending",
    action: "Voir les commandes",
    icon: ShoppingCart,
  },
  {
    title: "Ajouter un produit",
    description:
      "Ajoutez nom, prix MAD, stock, catégorie, description, photos et statut actif avant publication boutique.",
    href: "/admin/produits#ajouter-produit",
    action: "Ajouter un produit",
    icon: UploadCloud,
  },
  {
    title: "Contrôler les performances",
    description:
      "Séparez revenu théorique, confirmé et livré pour rester juste avec le paiement à la livraison.",
    href: "/admin/analytics",
    action: "Ouvrir analytics",
    icon: Sparkles,
  },
  {
    title: "Gérer les accès admin",
    description:
      "Le chef admin peut inviter un admin, assigner une mission et retirer un rôle admin si nécessaire.",
    href: "/admin/admin-center",
    action: "Admin Center",
    icon: ShieldCheck,
  },
];

const orderChecklist = [
  "Vérifier le nom, téléphone, ville et adresse avant toute confirmation.",
  "Ne jamais confirmer une commande si un article manque de stock.",
  "Après confirmation, le stock doit être décrémenté une seule fois.",
  "Si une commande confirmée est annulée, vérifier que le stock est restauré une seule fois.",
  "Passer la commande en préparation, expédiée puis livrée selon l’état réel de livraison.",
];

const productChecklist = [
  "Utiliser un SKU clair pour retrouver rapidement le produit.",
  "Ajouter au moins une photo nette et choisir une image principale.",
  "Renseigner matière, couleur, prix, stock et statut actif.",
  "Désactiver un produit au lieu de le supprimer si des commandes l’utilisent déjà.",
  "Faire un ajustement manuel du stock uniquement quand le stock physique a été vérifié.",
];

const troubleshooting = [
  {
    title: "L’email client n’est pas envoyé",
    text: "Vérifiez RESEND_API_KEY et RESEND_FROM_EMAIL dans .env.local. L’action admin ne doit pas casser si Resend n’est pas configuré.",
    icon: MailWarning,
  },
  {
    title: "Une photo produit ne s’affiche pas",
    text: "Vérifiez que le bucket Supabase product-images existe, qu’il est public en lecture et que l’upload admin est autorisé.",
    icon: UploadCloud,
  },
  {
    title: "Un admin ne peut pas accéder au dashboard",
    text: "Vérifiez son profil Supabase: role doit être admin. Le premier admin reste celui de INITIAL_ADMIN_EMAIL.",
    icon: ShieldCheck,
  },
  {
    title: "Le stock semble incohérent",
    text: "Contrôlez les mouvements d’inventaire liés à la commande. Les confirmations, annulations et ajustements doivent laisser une trace.",
    icon: AlertTriangle,
  },
];

export default async function AdminHelpPage() {
  await requireAdmin();
  const [orders, products] = await Promise.all([
    getAdminOrders(),
    getProducts({ includeInactive: true }),
  ]);
  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const lowStockProducts = products.filter((product) => product.stock <= 3).length;
  const inactiveProducts = products.filter((product) => !product.active).length;

  return (
    <AdminShell active="help" title="Aide">
      <div className="mb-7 grid gap-5 lg:grid-cols-[1fr_320px]">
        <section className="dashboard-card">
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
              <CircleHelp className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm text-slate-500">Centre d’aide administrateur</p>
              <h1 className="page-title mt-1">Piloter LuxeAccess sans friction</h1>
              <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">
                Retrouvez les procédures essentielles pour gérer les commandes, les produits,
                les stocks, les emails et les accès admin. Cette page sert de guide rapide pour
                garder un workflow propre en production.
              </p>
            </div>
          </div>
        </section>

        <section className="dashboard-card">
          <h2 className="font-display text-2xl font-bold">À surveiller</h2>
          <div className="mt-5 space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <span>Commandes en attente</span>
              <strong className="text-accent">{pendingOrders}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Produits stock faible</span>
              <strong className="text-danger">{lowStockProducts}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Produits brouillon</span>
              <strong>{inactiveProducts}</strong>
            </div>
          </div>
          <Button asChild className="mt-6 w-full">
            <Link href="/admin/commandes?status=pending">Traiter les urgences</Link>
          </Button>
        </section>
      </div>

      <section className="grid gap-5 lg:grid-cols-4">
        {helpCards.map(({ title, description, href, action, icon: Icon }) => (
          <article key={title} className="dashboard-card">
            <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-muted text-primary">
              <Icon className="h-5 w-5" aria-hidden />
            </div>
            <h2 className="font-display text-2xl font-bold">{title}</h2>
            <p className="mt-3 min-h-24 text-sm leading-6 text-slate-500">{description}</p>
            <Button asChild variant="outline" size="sm" className="mt-5">
              <Link href={href}>{action}</Link>
            </Button>
          </article>
        ))}
      </section>

      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <ChecklistCard
          title="Checklist commandes"
          icon={PackageCheck}
          items={orderChecklist}
        />
        <ChecklistCard
          title="Checklist catalogue"
          icon={ClipboardCheck}
          items={productChecklist}
        />
      </div>

      <section className="dashboard-card mt-7">
        <div className="mb-5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
            Dépannage
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold">Problèmes fréquents</h2>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {troubleshooting.map(({ title, text, icon: Icon }) => (
            <article key={title} className="rounded-md border border-border bg-muted p-4">
              <div className="flex items-start gap-3">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden />
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </AdminShell>
  );
}

function ChecklistCard({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: LucideIcon;
  items: string[];
}) {
  return (
    <section className="dashboard-card">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="font-display text-2xl font-bold">{title}</h2>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item} className="flex gap-3 text-sm leading-6 text-slate-600">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span>{item}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
