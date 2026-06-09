import Link from "next/link";
import { Grid2X2, List, Search } from "lucide-react";

import { CataloguePriceFilter } from "@/components/catalogue-price-filter";
import { ProductCard } from "@/components/product-card";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategories, getProducts } from "@/lib/shop/data";

type CatalogueProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CataloguePage({ searchParams }: CatalogueProps) {
  const params = await searchParams;
  const category = typeof params.categorie === "string" ? params.categorie : undefined;
  const query = typeof params.q === "string" ? params.q : undefined;
  const requestedMinPrice = Number(typeof params.minPrice === "string" ? params.minPrice : 0);
  const requestedMaxPrice = Number(typeof params.maxPrice === "string" ? params.maxPrice : 0);
  const sort = typeof params.sort === "string" ? params.sort : "newest";
  const [categories, catalogueProducts] = await Promise.all([
    getCategories(),
    getProducts({ category, query }),
  ]);
  const highestPrice = catalogueProducts.reduce(
    (highest, product) => Math.max(highest, product.price),
    0,
  );
  const maxBound = Math.max(10000, Math.ceil(highestPrice / 1000) * 1000);
  const minPrice = Number.isFinite(requestedMinPrice)
    ? Math.min(Math.max(0, requestedMinPrice), maxBound - 100)
    : 0;
  const maxPrice = Number.isFinite(requestedMaxPrice) && requestedMaxPrice > 0
    ? Math.max(minPrice + 100, Math.min(requestedMaxPrice, maxBound))
    : maxBound;
  const products = catalogueProducts
    .filter((product) => {
      const underMax = maxPrice >= maxBound ? true : product.price <= maxPrice;
      return product.price >= minPrice && underMax;
    })
    .sort((left, right) => {
      if (sort === "price-asc") return left.price - right.price;
      if (sort === "price-desc") return right.price - left.price;
      return Number(right.featured) - Number(left.featured);
    });

  return (
    <main>
      <SiteHeader />
      <section className="container-page py-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs text-slate-500">Accueil / Boutique</p>
            <h1 className="page-title mt-2">Nos Collections</h1>
          </div>
          <form action="/catalogue" className="flex w-full gap-2 md:w-[360px]">
            {category ? <input type="hidden" name="categorie" value={category} /> : null}
            <Input name="q" defaultValue={query} placeholder="Rechercher..." />
            <Button type="submit" size="icon" aria-label="Rechercher">
              <Search className="h-4 w-4" aria-hidden />
            </Button>
          </form>
        </div>

        <div className="grid gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-md border border-border bg-card p-4">
              <h2 className="mb-4 text-sm font-bold">Catégories</h2>
              <div className="space-y-3 text-sm text-slate-600">
                <Link href="/catalogue" className={!category ? "block font-bold text-primary" : "block hover:text-primary"}>
                  Toutes
                </Link>
                {categories.map((item) => (
                  <Link
                    key={item.id}
                    href={`/catalogue?categorie=${item.slug}`}
                    className={category === item.slug ? "block font-bold text-primary" : "block hover:text-primary"}
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </div>
            <CataloguePriceFilter
              minBound={0}
              maxBound={maxBound}
              initialMin={minPrice}
              initialMax={maxPrice}
            />
            <div className="rounded-md border border-border bg-card p-4">
              <h2 className="mb-4 text-sm font-bold">Matière</h2>
              <div className="space-y-3 text-sm text-slate-600">
                {["Or 18k", "Argent 925", "Platine", "Cuir premium"].map((item) => (
                  <label key={item} className="flex items-center gap-2">
                    <input type="checkbox" className="rounded border-border text-accent" readOnly />
                    {item}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          <div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-500">
                {products.length} produit{products.length > 1 ? "s" : ""}
              </p>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <form action="/catalogue" className="flex min-w-0">
                  {category ? <input type="hidden" name="categorie" value={category} /> : null}
                  {query ? <input type="hidden" name="q" value={query} /> : null}
                  {minPrice > 0 ? <input type="hidden" name="minPrice" value={minPrice} /> : null}
                  {maxPrice < maxBound ? <input type="hidden" name="maxPrice" value={maxPrice} /> : null}
                  <select
                    name="sort"
                    defaultValue={sort}
                    className="h-10 rounded-md border border-border bg-card px-3 text-xs text-slate-600"
                  >
                    <option value="newest">Trier par - Nouveautés</option>
                    <option value="price-asc">Prix croissant</option>
                    <option value="price-desc">Prix décroissant</option>
                  </select>
                  <Button type="submit" variant="outline" size="sm" className="ml-2 h-10">
                    Trier
                  </Button>
                </form>
                <Button variant="ghost" size="icon" aria-label="Grille" className="hidden sm:inline-flex">
                  <Grid2X2 className="h-4 w-4" aria-hidden />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Liste" className="hidden sm:inline-flex">
                  <List className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <div className="mt-10 flex justify-center gap-2">
              {[1, 2, 3].map((page) => (
                <span
                  key={page}
                  className={`flex h-8 w-8 items-center justify-center rounded-md text-xs ${page === 1 ? "bg-primary text-white" : "bg-card text-slate-600"}`}
                >
                  {page}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
