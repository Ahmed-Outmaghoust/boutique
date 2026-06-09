import { SiteHeader } from "@/components/site-header";
import { WishlistContent } from "@/components/wishlist-content";
import { getProducts } from "@/lib/shop/data";

export default async function WishlistPage() {
  const products = await getProducts();

  return (
    <main>
      <SiteHeader />
      <section className="container-page py-8 sm:py-14">
        <div className="mb-7 flex items-end justify-between border-b border-border pb-5">
          <div>
            <p className="text-xs text-slate-500">Accueil / Wishlist</p>
            <h1 className="page-title mt-2">Ma Wishlist</h1>
          </div>
          <p className="hidden text-sm text-slate-500 sm:block">
            Vos pièces favorites LuxeAccess.
          </p>
        </div>
        <WishlistContent products={products} />
      </section>
    </main>
  );
}
