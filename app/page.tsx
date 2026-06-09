import Image from "next/image";
import Link from "next/link";

import { ProductCard } from "@/components/product-card";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { getProducts } from "@/lib/shop/data";
import { luxeImages } from "@/lib/shop/luxe-assets";

const seasonalEdits = [
  {
    title: "Le temps juste",
    label: "Montres signature",
    href: "/catalogue?categorie=montres",
    image: luxeImages.watchBrown,
  },
  {
    title: "Lumière portée",
    label: "Bijoux précieux",
    href: "/catalogue?categorie=bijoux",
    image: luxeImages.pearlNecklace,
  },
  {
    title: "Allure de ville",
    label: "Sacs & essentiels",
    href: "/catalogue?categorie=sacs",
    image: luxeImages.bag,
  },
];

const housePillars = [
  {
    value: "01",
    title: "Matières choisies",
    text: "Or, acier poli, cuir grainé et pierres lumineuses sélectionnés pour traverser les saisons.",
  },
  {
    value: "02",
    title: "Lignes maîtrisées",
    text: "Des proportions nettes, des détails discrets et une silhouette pensée pour le quotidien.",
  },
  {
    value: "03",
    title: "Service maison",
    text: "Conseil personnalisé, emballage soigné et suivi de commande pour une expérience complète.",
  },
];

const journalStories = [
  {
    title: "La montre comme manifeste",
    text: "Des cadrans profonds et des bracelets polis pour une présence précise, jamais ostentatoire.",
    href: "/catalogue?categorie=montres",
    image: luxeImages.watch,
  },
  {
    title: "Le bijou du soir",
    text: "Des reflets chauds, des volumes fins et une brillance construite autour du geste.",
    href: "/catalogue?categorie=bijoux",
    image: luxeImages.ringGold,
  },
];

const services = [
  "Conseil style privé",
  "Emballage signature",
  "Paiement sécurisé",
  "Suivi de commande",
];

export default async function HomePage() {
  const featured = await getProducts({ featured: true });

  return (
    <main className="bg-[#f7f4ee]">
      <SiteHeader variant="hero" />
      <section className="relative h-[calc(100svh-44px)] min-h-[590px] max-h-[760px] overflow-hidden bg-[#d8d1c5] text-white">
        <Image
          src={luxeImages.hero}
          alt="Bagues en or LuxeAccess"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/42" />
        <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/35 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1180px] flex-col items-center justify-center px-6 pb-14 pt-32 text-center sm:px-8 lg:px-10">
          <h1 className="max-w-4xl font-display text-[2.55rem] font-semibold leading-[1.08] text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.32)] sm:text-5xl md:text-[56px]">
            L&apos;Élégance à Votre Portée
          </h1>
          <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)] sm:text-base">
            Découvrez notre sélection exclusive de bijoux, montres et accessoires.
            <br className="hidden sm:block" />
            Une allure luxe, pensée pour le quotidien.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-[#caa14b] px-7 text-white shadow-[0_12px_24px_rgba(96,68,14,0.28)] hover:bg-[#b88d33]"
            >
              <Link href="/catalogue">Acheter Maintenant</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-[#caa14b]/80 bg-transparent px-7 text-[#f5d68b] shadow-[0_12px_24px_rgba(0,0,0,0.12)] hover:border-[#caa14b] hover:bg-[#caa14b] hover:text-white"
            >
              <Link href="/catalogue">Nouvelle Collection</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="bg-[#f7f4ee] py-20">
        <div className="container-page grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="max-w-xl">
            <p className="eyebrow">Édition de saison</p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight text-primary md:text-5xl">
              Une allure composée comme une collection.
            </h2>
            <p className="mt-5 text-sm leading-7 text-slate-600">
              La maison imagine une garde-robe d&apos;accessoires précis,
              silencieux et désirables: une montre qui structure, un bijou qui
              capte la lumière, un sac qui finit la silhouette.
            </p>
            <div className="mt-8 grid grid-cols-3 border-y border-[#d4c3a5] py-5 text-center">
              <div>
                <p className="font-display text-3xl font-semibold text-primary">18k</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Or & éclat
                </p>
              </div>
              <div className="border-x border-[#d4c3a5]">
                <p className="font-display text-3xl font-semibold text-primary">24h</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Jour & soir
                </p>
              </div>
              <div>
                <p className="font-display text-3xl font-semibold text-primary">04</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Familles
                </p>
              </div>
            </div>
            <Button
              asChild
              variant="outline"
              className="mt-8 rounded-full border-primary bg-transparent px-7 hover:bg-primary"
            >
              <Link href="/catalogue">Explorer la collection</Link>
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {seasonalEdits.map((item, index) => (
              <Link
                key={item.title}
                href={item.href}
                className={`group relative min-h-[420px] overflow-hidden rounded-md bg-primary text-white shadow-[0_22px_55px_rgba(15,23,42,0.12)] ${
                  index === 1 ? "sm:translate-y-8" : ""
                }`}
              >
                <Image
                  src={item.image}
                  alt={item.label}
                  fill
                  sizes="(min-width: 1024px) 24vw, (min-width: 640px) 30vw, 100vw"
                  className="object-cover opacity-85 transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e6c06a]">
                    {item.label}
                  </p>
                  <h3 className="mt-2 font-display text-3xl font-semibold leading-tight">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#10231d] py-20 text-white">
        <div className="container-page grid gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:items-center">
          <div className="relative min-h-[520px] overflow-hidden rounded-md bg-black">
            <Image
              src={luxeImages.bracelet}
              alt="Bracelet doré et savoir-faire LuxeAccess"
              fill
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <p className="absolute bottom-6 left-6 max-w-sm font-display text-3xl font-semibold leading-tight">
              Le détail juste, celui qui se remarque après coup.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#e6c06a]">
              Savoir-faire
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight md:text-5xl">
              Une maison d&apos;accessoires pour les gestes quotidiens.
            </h2>
            <p className="mt-5 text-sm leading-7 text-white/72">
              LuxeAccess privilégie les lignes durables, les matières tactiles
              et une finition nette. Chaque pièce est choisie pour dialoguer
              avec une tenue sans la dominer.
            </p>
            <div className="mt-9 divide-y divide-white/15 border-y border-white/15">
              {housePillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="grid gap-4 py-5 sm:grid-cols-[64px_1fr]"
                >
                  <p className="font-display text-3xl text-[#e6c06a]">
                    {pillar.value}
                  </p>
                  <div>
                    <h3 className="font-display text-2xl font-semibold">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/68">
                      {pillar.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {featured.length ? (
        <section className="container-page py-20">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="eyebrow">Sélection</p>
              <h2 className="mt-2 font-display text-4xl font-semibold text-primary">
                Les signatures de la maison
              </h2>
            </div>
            <Button asChild variant="outline" className="rounded-full border-[#caa14b]/45 bg-transparent text-primary hover:border-primary">
              <Link href="/catalogue">Voir tout</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="bg-white py-20">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <p className="eyebrow">Le journal</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-primary md:text-5xl">
              Des pièces qui racontent une présence.
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Des lignes calmes, des reflets nets et une sélection pensée pour
              passer naturellement de la montre au bijou, puis à l&apos;accessoire.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {journalStories.map((story) => (
              <Link
                key={story.title}
                href={story.href}
                className="group grid overflow-hidden rounded-md border border-[#e7dfd0] bg-[#f9f6ef] md:grid-cols-[0.95fr_1fr]"
              >
                <div className="relative min-h-[280px] overflow-hidden bg-primary">
                  <Image
                    src={story.image}
                    alt={story.title}
                    fill
                    sizes="(min-width: 768px) 25vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="flex min-h-[280px] flex-col justify-end p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
                    Regard
                  </p>
                  <h3 className="mt-3 font-display text-3xl font-semibold leading-tight text-primary">
                    {story.title}
                  </h3>
                  <p className="mt-4 text-sm leading-6 text-slate-600">
                    {story.text}
                  </p>
                  <span className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    Lire la sélection
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#4b1717] py-24 text-white">
        <Image
          src={luxeImages.sunglasses}
          alt="Accessoires de ville LuxeAccess"
          fill
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-[#4b1717]/72" />
        <div className="container-page relative z-10 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#e6c06a]">
              Rendez-vous privé
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-tight md:text-5xl">
              Construire une parure, choisir une montre, signer une silhouette.
            </h2>
          </div>
          <div>
            <p className="max-w-2xl text-sm leading-7 text-white/78">
              Notre approche est simple: guider sans imposer. Trouvez la pièce
              qui correspond à votre rythme, à votre matière et à votre façon
              de porter le luxe.
            </p>
            <Button
              asChild
              size="lg"
              className="mt-8 rounded-full bg-white px-7 text-primary hover:bg-[#e6c06a]"
            >
              <Link href="/care-guide">Demander un conseil</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="grid border-y border-[#d4c3a5] md:grid-cols-4">
          {services.map((service, index) => (
            <div
              key={service}
              className={`py-6 text-center ${
                index ? "border-t border-[#d4c3a5] md:border-l md:border-t-0" : ""
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                {service}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
