import { AccountShell } from "@/components/account-shell";
import { SiteHeader } from "@/components/site-header";
import { WishlistContent } from "@/components/wishlist-content";
import { getProducts } from "@/lib/shop/data";

export default async function AccountWishlistPage() {
  const products = await getProducts();

  return (
    <main>
      <SiteHeader />
      <AccountShell active="wishlist">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-3xl font-bold">
            Ma Liste de Souhaits
          </h2>
        </div>
        <WishlistContent products={products} />
      </AccountShell>
    </main>
  );
}
