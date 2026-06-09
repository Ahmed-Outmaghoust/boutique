import Image from "next/image";
import { Plus, Search } from "lucide-react";

import { createProductAction, updateProductAction } from "@/app/actions";
import { AdminShell } from "@/components/admin-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { requireAdmin } from "@/lib/shop/auth";
import { getCategories, getProducts } from "@/lib/shop/data";
import { formatPriceMAD } from "@/lib/utils";

type AdminProductsProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminProductsPage({ searchParams }: AdminProductsProps) {
  await requireAdmin();
  const [params, categories, products] = await Promise.all([
    searchParams,
    getCategories(),
    getProducts({ includeInactive: true }),
  ]);
  const error = typeof params.error === "string" ? params.error : undefined;
  const success = params.success === "created";

  return (
    <AdminShell
      active="products"
      title="Produits"
      action={
        <Button asChild>
          <a href="#ajouter-produit">
            <Plus className="h-4 w-4" aria-hidden />
            Ajouter un produit
          </a>
        </Button>
      }
    >
      <div className="mb-7 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <p className="max-w-xl text-sm text-slate-500">
          Gérez votre catalogue de bijoux et montres de luxe.
        </p>
        <div className="flex w-full gap-2 md:w-auto">
          <Input placeholder="Rechercher un produit..." />
          <Button size="icon" aria-label="Rechercher">
            <Search className="h-4 w-4" aria-hidden />
          </Button>
        </div>
      </div>
      {success ? <p className="mb-5 rounded-md bg-success/10 p-3 text-sm text-success">Produit ajouté.</p> : null}
      {error ? <p className="mb-5 rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}

      <section className="dashboard-card overflow-x-auto p-0">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-muted text-[11px] uppercase text-slate-500">
            <tr>
              <th className="p-4"><input type="checkbox" /></th>
              <th>Produit</th>
              <th>Catégorie</th>
              <th>Prix</th>
              <th>Stock</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t border-border">
                <td className="p-4"><input type="checkbox" /></td>
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-12 overflow-hidden rounded-md bg-muted">
                      <Image src={product.imageUrl} alt={product.name} fill sizes="48px" className="object-cover" />
                    </div>
                    <div>
                      <p className="font-bold">{product.name}</p>
                      <p className="text-xs text-slate-500">{product.sku || product.slug}</p>
                    </div>
                  </div>
                </td>
                <td>{product.categoryName}</td>
                <td className="font-bold">{formatPriceMAD(product.price)}</td>
                <td>
                  <form action={updateProductAction} className="flex items-center gap-2">
                    <input type="hidden" name="productId" value={product.id} />
                    <input type="hidden" name="price" value={product.price} />
                    <input type="hidden" name="active" value={product.active ? "on" : ""} />
                    <input type="hidden" name="featured" value={product.featured ? "on" : ""} />
                    <Input name="stock" type="number" defaultValue={product.stock} className="h-8 w-20" />
                    <Button size="sm" variant="outline">OK</Button>
                  </form>
                </td>
                <td><span className="status-pill bg-muted text-slate-600">{product.active ? "Actif" : "Brouillon"}</span></td>
                <td className="text-slate-500">•••</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <form id="ajouter-produit" action={createProductAction} className="dashboard-card mt-8 grid gap-4">
        <h2 className="font-display text-2xl font-bold">Ajouter un produit</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="name">Nom</Label>
            <Input id="name" name="name" required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="categoryId">Catégorie</Label>
            <select id="categoryId" name="categoryId" className="h-10 rounded-md border border-border bg-muted px-3 text-sm">
              <option value="">Sans catégorie</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="images">Photos</Label>
            <Input id="images" name="images" type="file" accept="image/png,image/jpeg,image/webp" multiple />
          </div>
          <Input name="price" type="number" min={0} placeholder="Prix MAD" required />
          <Input name="stock" type="number" min={0} placeholder="Stock" required />
          <Input name="material" placeholder="Matière" />
          <Input name="color" placeholder="Couleur" />
          <Input name="sku" placeholder="SKU" />
          <Input name="imageUrl" placeholder="URL image optionnelle" />
          <Textarea name="description" placeholder="Description courte" className="md:col-span-2" />
          <Textarea name="details" placeholder="Description détaillée" className="md:col-span-2" />
        </div>
        <div className="flex gap-5 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked /> Actif</label>
          <label className="flex items-center gap-2"><input type="checkbox" name="featured" /> Vedette</label>
        </div>
        <Button type="submit" className="w-fit">Ajouter le produit</Button>
      </form>
    </AdminShell>
  );
}
