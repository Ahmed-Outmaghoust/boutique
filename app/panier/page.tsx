import { SiteHeader } from "@/components/site-header";
import { CartCheckout } from "@/components/cart-checkout";
import { getProducts } from "@/lib/shop/data";
import { getCurrentUser } from "@/lib/shop/auth";

type CartPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CartPage({ searchParams }: CartPageProps) {
  const [params, products, user] = await Promise.all([
    searchParams,
    getProducts(),
    getCurrentUser(),
  ]);
  const error = typeof params.error === "string" ? params.error : undefined;

  return (
    <main>
      <SiteHeader />
      <section className="container-page py-8 sm:py-16">
        <h1 className="page-title">
          Panier
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Vos articles LuxeAccess sont réservés pendant votre session.
        </p>
        <CartCheckout products={products} userEmail={user?.email ?? ""} error={error} />
      </section>
    </main>
  );
}
