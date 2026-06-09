import { CheckoutForm } from "@/components/checkout-form";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/shop/auth";
import {
  getCurrentCustomerAddresses,
  getCurrentCustomerProfile,
  getProducts,
} from "@/lib/shop/data";

type CheckoutPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const [params, products, user, profile, addresses] = await Promise.all([
    searchParams,
    getProducts(),
    getCurrentUser(),
    getCurrentCustomerProfile(),
    getCurrentCustomerAddresses(),
  ]);
  const error = typeof params.error === "string" ? params.error : undefined;

  return (
    <main>
      <SiteHeader />
      <section className="container-page py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="page-title">Paiement sécurisé</h1>
          <p className="text-xs text-slate-500">Paiement 100% sécurisé</p>
        </div>
        <CheckoutForm
          products={products}
          userEmail={user?.email ?? ""}
          userName={profile?.fullName ?? ""}
          userPhone={profile?.phone ?? ""}
          userCity={profile?.city ?? ""}
          addresses={addresses}
          error={error}
        />
      </section>
    </main>
  );
}
