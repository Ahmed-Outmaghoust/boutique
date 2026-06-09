import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronDown, ShieldCheck, Star, Truck } from "lucide-react";

import { AddToCartButton } from "@/components/add-to-cart-button";
import { AddToWishlistButton } from "@/components/add-to-wishlist-button";
import { ProductCard } from "@/components/product-card";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { getProductBySlug, getProducts } from "@/lib/shop/data";
import { formatPriceMAD } from "@/lib/utils";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const allProducts = (await getProducts()).filter((item) => item.id !== product.id);
  const sameCategory = allProducts.filter(
    (item) => item.categorySlug === product.categorySlug,
  );
  const related = [...sameCategory, ...allProducts]
    .filter(
      (item, index, products) =>
        products.findIndex((candidate) => candidate.id === item.id) === index,
    )
    .slice(0, 3);

  return (
    <main>
      <SiteHeader />
      <section className="container-page py-8">
        <p className="mb-5 text-xs text-slate-500">
          Accueil / Montres / {product.categoryName}
        </p>
        <div className="grid gap-6 lg:grid-cols-[90px_minmax(0,1fr)_420px] lg:gap-9">
          <div className="hidden space-y-3 lg:block">
            {product.imageUrls.slice(0, 4).map((image) => (
              <div key={image} className="relative h-20 overflow-hidden rounded-md border border-border bg-card">
                <Image src={image} alt="" fill sizes="90px" className="object-cover" />
              </div>
            ))}
          </div>
          <div className="relative min-h-[330px] rounded-md bg-card sm:min-h-[460px] lg:min-h-[560px]">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain p-4 sm:p-8"
            />
          </div>
          <aside className="rounded-md bg-card p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold leading-tight tracking-[-0.04em] text-primary sm:text-4xl">
                  {product.name}
                </h1>
                <p className="mt-2 text-2xl font-bold text-primary">
                  {formatPriceMAD(product.price)}
                </p>
              </div>
              <AddToWishlistButton product={product} />
            </div>
            <div className="mt-4 flex items-center gap-1 text-accent">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star key={index} className="h-4 w-4 fill-accent" aria-hidden />
              ))}
              <span className="ml-2 text-xs text-slate-500">22 avis</span>
            </div>
            <p className="mt-5 text-sm leading-7 text-slate-600">
              {product.details || product.description}
            </p>
            <div className="mt-6">
              <p className="mb-2 text-sm font-bold">Couleur: Or Classique</p>
              <div className="flex gap-2">
                {["#b88724", "#d9d9d9", "#111827"].map((color) => (
                  <span key={color} className="h-7 w-7 rounded-full border border-border" style={{ background: color }} />
                ))}
              </div>
            </div>
            <div className="mt-6">
              <p className="mb-2 text-sm font-bold">Quantité</p>
              <div className="grid h-9 w-28 grid-cols-3 rounded-md border border-border text-sm">
                <button type="button">-</button>
                <span className="flex items-center justify-center">1</span>
                <button type="button">+</button>
              </div>
            </div>
            <div className="mt-6 grid gap-3 [&>button]:h-11 [&>button]:w-full">
              <AddToCartButton product={product} />
              <Button asChild variant="secondary">
                <Link href="/checkout">Acheter maintenant</Link>
              </Button>
            </div>
            <div className="mt-5 grid gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4" aria-hidden />
                Livraison gratuite
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" aria-hidden />
                Paiement sécurisé
              </span>
            </div>
          </aside>
        </div>

        <div className="mt-10 rounded-md bg-card p-6">
          <div className="flex flex-wrap gap-8 border-b border-border pb-4 text-sm font-bold">
            <span>Description</span>
            <span>Détails techniques</span>
            <span>Livraison & Retours</span>
            <span>Avis (12)</span>
          </div>
          <div className="grid gap-6 py-6 text-sm leading-7 text-slate-600 md:grid-cols-[1fr_260px]">
            <p>
              {product.description} Cette pièce associe finitions soignées,
              détails premium et allure contemporaine pour une expérience
              LuxeAccess fidèle à nos standards.
            </p>
            <ul className="space-y-2">
              <li>Dimension: {product.material || "Premium"}</li>
              <li>Couleur: {product.color || "Signature"}</li>
              <li>Référence: {product.sku || product.slug}</li>
              <li>Stock disponible: {product.stock}</li>
            </ul>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="container-page pb-12">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="section-title">Produits Similaires</h2>
            <ChevronDown className="h-5 w-5 text-slate-400" aria-hidden />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
