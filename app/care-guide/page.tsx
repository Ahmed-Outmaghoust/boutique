import { SiteHeader } from "@/components/site-header";

const guides = [
  ["Jewelry", "Garde tes bijoux a l'abri de l'humidite, du parfum et des surfaces abrasives. Nettoie-les avec un chiffon doux apres chaque port."],
  ["Watches", "Evite les chocs thermiques et magnetiques. Essuie le bracelet apres usage et conserve la montre dans son ecrin."],
  ["Leather", "Protege les sacs et bracelets cuir de l'eau directe. Hydrate legerement le cuir avec un soin adapte deux fois par an."],
];

export default function CareGuidePage() {
  return (
    <main>
      <SiteHeader />
      <section className="container-page py-16 sm:py-24">
        <p className="eyebrow">LuxeAccess Service</p>
        <h1 className="page-title mt-3">
          Héritage & Entretien
        </h1>
        <p className="mt-8 max-w-2xl text-base leading-8 text-muted-foreground">
          Des gestes simples pour preserver la brillance, le toucher et la
          précision de chaque pièce LuxeAccess.
        </p>
        <div className="mt-14 grid gap-0 border-y border-border md:grid-cols-3">
          {guides.map(([title, copy]) => (
            <article key={title} className="border-b border-border p-7 md:border-b-0 md:border-r md:last:border-r-0">
              <h2 className="font-display text-3xl font-medium text-primary">{title}</h2>
              <p className="mt-5 text-sm leading-7 text-muted-foreground">{copy}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
