import { unstable_noStore as noStore } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { luxeImages } from "@/lib/shop/luxe-assets";
import {
  isDeliveryStatus,
  isOrderStatus,
  isPaymentStatus,
} from "@/lib/shop/status";
import { hasSupabaseEnv } from "@/lib/utils";
import type {
  AuditLog,
  AdminProfile,
  AdminTask,
  Category,
  CustomerAddress,
  CustomerProfile,
  EmailLog,
  Order,
  OrderItem,
  Product,
} from "@/lib/shop/types";

type CategoryRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
};

type ProductRow = {
  id: string;
  category_id: string | null;
  slug: string;
  name: string;
  description: string | null;
  details: string | null;
  short_description?: string | null;
  long_description?: string | null;
  brand?: string | null;
  audience?: string | null;
  compare_at_price?: number | null;
  tags?: string[] | null;
  meta_title?: string | null;
  meta_description?: string | null;
  price: number;
  stock: number;
  image_url: string | null;
  material: string | null;
  color: string | null;
  sku: string | null;
  featured: boolean;
  active: boolean;
  categories: CategoryRow | null;
  product_images?: ProductImageRow[] | null;
};

type ProductImageRow = {
  url: string;
  alt: string | null;
  sort_order: number;
  alt_text?: string | null;
  position?: number | null;
  is_main?: boolean | null;
};

type OrderItemRow = {
  id: string;
  product_id: string | null;
  product_name: string;
  product_image: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type OrderRow = {
  id: string;
  public_token: string;
  status: string;
  payment_status?: string | null;
  delivery_status?: string | null;
  total: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  city: string;
  address: string;
  delivery_note: string | null;
  admin_note: string | null;
  email_status: string;
  stock_decremented_at?: string | null;
  stock_restored_at?: string | null;
  created_at: string;
  order_items?: OrderItemRow[];
};

type CustomerAddressRow = {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  city: string;
  address_line: string;
  delivery_note: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

type AuditLogRow = {
  id: string;
  actor_user_id: string | null;
  action: string;
  target_user_id: string | null;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

type EmailLogRow = {
  id: string;
  recipient: string;
  email_type: string;
  status: "pending" | "sent" | "failed" | "not_configured" | "skipped";
  provider: string;
  provider_message_id: string | null;
  error_message: string | null;
  created_at: string;
};

type AdminProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "customer" | "admin";
  created_at: string;
};

type CustomerProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: "customer" | "admin";
  phone: string | null;
  city: string | null;
  birth_date?: string | null;
  newsletter_opt_in?: boolean | null;
  events_opt_in?: boolean | null;
  created_at: string;
};

type AdminTaskRow = {
  id: string;
  admin_email: string;
  title: string;
  description: string | null;
  email_status: "sent" | "failed" | "not_configured";
  created_at: string;
};

export const productSelect = `
  id,
  category_id,
  slug,
  name,
  description,
  details,
  short_description,
  long_description,
  brand,
  audience,
  compare_at_price,
  tags,
  meta_title,
  meta_description,
  price,
  stock,
  image_url,
  material,
  color,
  sku,
  featured,
  active,
  categories (
    id,
    name,
    slug,
    description
  ),
  product_images (
    url,
    alt,
    sort_order,
    alt_text,
    position,
    is_main
  )
`;

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? "",
  };
}

const boutiqueCategories: Category[] = [
  {
    id: "10000000-0000-0000-0000-000000000001",
    name: "Bijoux",
    slug: "bijoux",
    description: "Bagues, colliers, bracelets et boucles elegantes.",
  },
  {
    id: "10000000-0000-0000-0000-000000000002",
    name: "Montres",
    slug: "montres",
    description: "Montres habillees, sport chic et pieces cadeau.",
  },
  {
    id: "10000000-0000-0000-0000-000000000003",
    name: "Sacs",
    slug: "sacs",
    description: "Sacs, pochettes et petite maroquinerie.",
  },
  {
    id: "10000000-0000-0000-0000-000000000004",
    name: "Accessoires",
    slug: "accessoires",
    description: "Lunettes, foulards et details de style.",
  },
];

const boutiqueCategoryBySlug = new Map(
  boutiqueCategories.map((category) => [category.slug, category]),
);

type BoutiqueProductInput = {
  id: string;
  categorySlug: string;
  slug: string;
  name: string;
  description: string;
  details: string;
  price: number;
  stock: number;
  imageUrl: string;
  imageUrls?: string[];
  material: string;
  color: string;
  sku: string;
  featured?: boolean;
  compareAtPrice?: number;
  audience?: string;
  tags?: string[];
};

const boutiqueProductInputs: BoutiqueProductInput[] = [
  {
    id: "20000000-0000-0000-0000-000000000001",
    categorySlug: "bijoux",
    slug: "collier-atlas-lumineux",
    name: "Collier Atlas Lumineux",
    description: "Collier raffine en or jaune 18k avec details diamants.",
    details: "Chaine ajustable, finition haute joaillerie, fermoir securise et ecrin signature LuxeAccess.",
    price: 12500,
    stock: 18,
    imageUrl: luxeImages.necklace,
    imageUrls: [luxeImages.necklace, luxeImages.pearlNecklace, luxeImages.ringGold],
    material: "Or jaune 18k, diamants",
    color: "Or classique",
    sku: "LA-COL-001",
    featured: true,
    compareAtPrice: 14800,
    audience: "Femme",
    tags: ["collier", "or", "diamants"],
  },
  {
    id: "20000000-0000-0000-0000-000000000002",
    categorySlug: "bijoux",
    slug: "bague-eternite",
    name: "Bague Eternite",
    description: "Bague lumineuse en or blanc, sertissage pierre centrale.",
    details: "Or blanc 18k, pierre centrale sertie griffes, polissage miroir et certificat inclus.",
    price: 24000,
    stock: 8,
    imageUrl: luxeImages.ring,
    imageUrls: [luxeImages.ring, luxeImages.ringGold],
    material: "Or blanc 18k",
    color: "Argent",
    sku: "LA-BAG-002",
    featured: true,
    compareAtPrice: 26800,
    audience: "Femme",
    tags: ["bague", "or blanc", "ceremonie"],
  },
  {
    id: "20000000-0000-0000-0000-000000000003",
    categorySlug: "bijoux",
    slug: "bracelet-clou-oria",
    name: "Bracelet Clou Oria",
    description: "Bracelet jonc dore aux lignes minimales et finition miroir.",
    details: "Or vermeil poli, forme ouverte confortable, volume fin et ecrin LuxeAccess inclus.",
    price: 6300,
    stock: 12,
    imageUrl: luxeImages.bracelet,
    imageUrls: [luxeImages.bracelet, luxeImages.ringGold],
    material: "Or vermeil",
    color: "Or classique",
    sku: "LA-BRA-003",
    featured: true,
    compareAtPrice: 7200,
    audience: "Femme",
    tags: ["bracelet", "jonc", "vermeil"],
  },
  {
    id: "20000000-0000-0000-0000-000000000004",
    categorySlug: "bijoux",
    slug: "creoles-oria-rose",
    name: "Creoles Oria Rose",
    description: "Creoles fines en or rose 18k pour une brillance douce.",
    details: "Charniere invisible, poids leger, courbe polie et finition hypoallergenique.",
    price: 8900,
    stock: 14,
    imageUrl: luxeImages.earrings,
    imageUrls: [luxeImages.earrings, luxeImages.necklace],
    material: "Or rose 18k",
    color: "Rose poudree",
    sku: "LA-BOU-004",
    compareAtPrice: 10100,
    audience: "Femme",
    tags: ["boucles", "creoles", "or rose"],
  },
  {
    id: "20000000-0000-0000-0000-000000000005",
    categorySlug: "bijoux",
    slug: "collier-perles-nacre",
    name: "Collier Perles Nacre",
    description: "Rang de perles nacrees avec fermoir dore discret.",
    details: "Perles selectionnees a la main, longueur ras-de-cou ajustable et pochette de protection.",
    price: 7600,
    stock: 16,
    imageUrl: luxeImages.pearlNecklace,
    imageUrls: [luxeImages.pearlNecklace, luxeImages.necklace],
    material: "Perles nacrees, laiton dore",
    color: "Ivoire",
    sku: "LA-COL-005",
    featured: true,
    audience: "Femme",
    tags: ["collier", "perles", "nacre"],
  },
  {
    id: "20000000-0000-0000-0000-000000000006",
    categorySlug: "bijoux",
    slug: "bague-saphir-minuit",
    name: "Bague Saphir Minuit",
    description: "Bague en argent rhodie avec pierre bleue facettee.",
    details: "Sertissage clos, anneau fin, pierre taille coussin et entretien offert pendant douze mois.",
    price: 18200,
    stock: 6,
    imageUrl: luxeImages.ring,
    imageUrls: [luxeImages.ring, luxeImages.earrings],
    material: "Argent rhodie, saphir",
    color: "Bleu nuit",
    sku: "LA-BAG-006",
    compareAtPrice: 20400,
    audience: "Femme",
    tags: ["bague", "saphir", "argent"],
  },
  {
    id: "20000000-0000-0000-0000-000000000007",
    categorySlug: "bijoux",
    slug: "bracelet-tennis-lumiere",
    name: "Bracelet Tennis Lumiere",
    description: "Bracelet tennis aux cristaux clairs et fermoir invisible.",
    details: "Monture souple, pierres taille brillante, double securite et brillance equilibree.",
    price: 14500,
    stock: 7,
    imageUrl: luxeImages.bracelet,
    imageUrls: [luxeImages.bracelet, luxeImages.ring],
    material: "Argent 925, cristaux",
    color: "Cristal",
    sku: "LA-BRA-007",
    featured: true,
    compareAtPrice: 16900,
    audience: "Femme",
    tags: ["bracelet", "tennis", "cristal"],
  },
  {
    id: "20000000-0000-0000-0000-000000000008",
    categorySlug: "bijoux",
    slug: "boucles-goutte-cristal",
    name: "Boucles Goutte Cristal",
    description: "Boucles pendantes avec gouttes transparentes taillees.",
    details: "Tige confortable, tombant elegant, reflets lumineux et boite cadeau incluse.",
    price: 5200,
    stock: 20,
    imageUrl: luxeImages.earrings,
    imageUrls: [luxeImages.earrings, luxeImages.pearlNecklace],
    material: "Laiton dore, cristal",
    color: "Transparent",
    sku: "LA-BOU-008",
    audience: "Femme",
    tags: ["boucles", "cristal", "soir"],
  },
  {
    id: "20000000-0000-0000-0000-000000000009",
    categorySlug: "bijoux",
    slug: "manchette-nova-doree",
    name: "Manchette Nova Doree",
    description: "Manchette sculptee a reliefs doux et surface polie.",
    details: "Largeur confortable, ouverture souple, metal dore resistant et silhouette graphique.",
    price: 6900,
    stock: 11,
    imageUrl: luxeImages.ringGold,
    imageUrls: [luxeImages.ringGold, luxeImages.bracelet],
    material: "Acier dore",
    color: "Or solaire",
    sku: "LA-MAN-009",
    audience: "Mixte",
    tags: ["manchette", "dore", "graphique"],
  },
  {
    id: "20000000-0000-0000-0000-000000000010",
    categorySlug: "bijoux",
    slug: "pendentif-rose-des-sables",
    name: "Pendentif Rose des Sables",
    description: "Pendentif mineral aux reflets chauds sur chaine fine.",
    details: "Pierre naturelle polie, chaine reglable, finition doree mate et certificat matiere.",
    price: 4300,
    stock: 22,
    imageUrl: luxeImages.necklace,
    imageUrls: [luxeImages.necklace, luxeImages.ringGold],
    material: "Pierre naturelle, laiton dore",
    color: "Sable dore",
    sku: "LA-PEN-010",
    audience: "Femme",
    tags: ["pendentif", "pierre", "dore"],
  },
  {
    id: "20000000-0000-0000-0000-000000000011",
    categorySlug: "montres",
    slug: "montre-chronographe-heritage",
    name: "Montre Chronographe Heritage",
    description: "Montre chronographe en cuir brun, cadran noir et boitier dore.",
    details: "Mouvement quartz premium, bracelet cuir interchangeable, verre mineral renforce et garantie boutique LuxeAccess.",
    price: 24800,
    stock: 9,
    imageUrl: luxeImages.watchBrown,
    imageUrls: [luxeImages.watchBrown, luxeImages.watch],
    material: "Cuir brun et acier dore",
    color: "Or classique",
    sku: "LA-MON-011",
    featured: true,
    compareAtPrice: 27900,
    audience: "Homme",
    tags: ["montre", "chronographe", "cuir"],
  },
  {
    id: "20000000-0000-0000-0000-000000000012",
    categorySlug: "montres",
    slug: "montre-minuit-navy",
    name: "Montre Minuit Navy",
    description: "Cadran bleu profond, indexes polis et bracelet acier fin.",
    details: "Boitier 40 mm, etancheite quotidienne, mouvement quartz suisse et boucle deployante.",
    price: 18900,
    stock: 10,
    imageUrl: luxeImages.watch,
    imageUrls: [luxeImages.watch, luxeImages.watchBrown],
    material: "Acier inoxydable",
    color: "Bleu marine",
    sku: "LA-MON-012",
    compareAtPrice: 21400,
    audience: "Mixte",
    tags: ["montre", "acier", "bleu"],
  },
  {
    id: "20000000-0000-0000-0000-000000000013",
    categorySlug: "montres",
    slug: "montre-avenue-acier",
    name: "Montre Avenue Acier",
    description: "Montre urbaine a bracelet maille et cadran argent brosse.",
    details: "Maille milanaise ajustable, aiguilles luminescentes, boitier plat et allure tailleur.",
    price: 11200,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1200&q=90",
      luxeImages.watch,
    ],
    material: "Acier brosse",
    color: "Argent",
    sku: "LA-MON-013",
    audience: "Mixte",
    tags: ["montre", "maille", "acier"],
  },
  {
    id: "20000000-0000-0000-0000-000000000014",
    categorySlug: "montres",
    slug: "montre-dune-ivoire",
    name: "Montre Dune Ivoire",
    description: "Montre habillee avec bracelet cuir ivoire et cadran clair.",
    details: "Profil mince, verre mineral, indexes dores et bracelet cuir pleine fleur.",
    price: 13800,
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1200&q=90",
      luxeImages.watchBrown,
    ],
    material: "Cuir pleine fleur",
    color: "Ivoire",
    sku: "LA-MON-014",
    audience: "Femme",
    tags: ["montre", "cuir", "ivoire"],
  },
  {
    id: "20000000-0000-0000-0000-000000000015",
    categorySlug: "montres",
    slug: "montre-atlas-automatique",
    name: "Montre Atlas Automatique",
    description: "Montre automatique a cadran noir et lunette polie.",
    details: "Mouvement automatique visible, reserve de marche 40h, verre saphir et fond transparent.",
    price: 28500,
    stock: 5,
    imageUrl: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=1200&q=90",
      luxeImages.watch,
    ],
    material: "Acier poli, verre saphir",
    color: "Noir",
    sku: "LA-MON-015",
    featured: true,
    compareAtPrice: 31900,
    audience: "Homme",
    tags: ["montre", "automatique", "saphir"],
  },
  {
    id: "20000000-0000-0000-0000-000000000016",
    categorySlug: "montres",
    slug: "montre-riviera-petite",
    name: "Montre Riviera Petite",
    description: "Petit boitier dore, bracelet acier fin et cadran champagne.",
    details: "Boitier 28 mm, maillons polis, cadran soleille et fermeture bijou.",
    price: 9700,
    stock: 18,
    imageUrl: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1200&q=90",
      luxeImages.watchBrown,
    ],
    material: "Acier dore",
    color: "Champagne",
    sku: "LA-MON-016",
    audience: "Femme",
    tags: ["montre", "doree", "petite"],
  },
  {
    id: "20000000-0000-0000-0000-000000000017",
    categorySlug: "montres",
    slug: "montre-onyx-mesh",
    name: "Montre Onyx Mesh",
    description: "Bracelet mesh noir et cadran minimal aux indexes argent.",
    details: "Maille acier noire, boitier fin, mouvement silencieux et reglage rapide.",
    price: 12100,
    stock: 13,
    imageUrl: "https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=1200&q=90",
      luxeImages.watch,
    ],
    material: "Acier noir",
    color: "Onyx",
    sku: "LA-MON-017",
    audience: "Mixte",
    tags: ["montre", "mesh", "noir"],
  },
  {
    id: "20000000-0000-0000-0000-000000000018",
    categorySlug: "sacs",
    slug: "sac-atelier-caramel",
    name: "Sac Atelier Caramel",
    description: "Sac structure en cuir caramel avec bijouterie doree.",
    details: "Cuir graine, bandouliere reglable, poche interieure zippee et doublure ton sur ton.",
    price: 11500,
    stock: 9,
    imageUrl: luxeImages.bag,
    imageUrls: [luxeImages.bag, "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=90"],
    material: "Cuir graine",
    color: "Caramel",
    sku: "LA-SAC-018",
    featured: true,
    compareAtPrice: 13200,
    audience: "Femme",
    tags: ["sac", "cuir", "caramel"],
  },
  {
    id: "20000000-0000-0000-0000-000000000019",
    categorySlug: "sacs",
    slug: "pochette-nuit-satin",
    name: "Pochette Nuit Satin",
    description: "Pochette du soir en satin noir avec chaine doree fine.",
    details: "Format telephone, fermoir aimante, chaine amovible et doublure douce.",
    price: 6400,
    stock: 17,
    imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=90",
      luxeImages.bag,
    ],
    material: "Satin, chaine acier dore",
    color: "Noir",
    sku: "LA-SAC-019",
    audience: "Femme",
    tags: ["pochette", "soir", "satin"],
  },
  {
    id: "20000000-0000-0000-0000-000000000020",
    categorySlug: "sacs",
    slug: "sac-seau-medina",
    name: "Sac Seau Medina",
    description: "Sac seau souple en cuir lisse avec cordon tresse.",
    details: "Volume quotidien, base renforcee, cordon coulissant et bandouliere large.",
    price: 9800,
    stock: 11,
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=90",
      luxeImages.bag,
    ],
    material: "Cuir lisse",
    color: "Cognac",
    sku: "LA-SAC-020",
    audience: "Femme",
    tags: ["sac", "seau", "cuir"],
  },
  {
    id: "20000000-0000-0000-0000-000000000021",
    categorySlug: "sacs",
    slug: "mini-sac-celeste",
    name: "Mini Sac Celeste",
    description: "Mini sac bleu ciel avec anse bijou et rabat arrondi.",
    details: "Format compact, bandouliere detachable, fermoir magnetique et poche cartes.",
    price: 7200,
    stock: 14,
    imageUrl: "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=1200&q=90",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=90",
    ],
    material: "Cuir saffiano",
    color: "Bleu ciel",
    sku: "LA-SAC-021",
    audience: "Femme",
    tags: ["mini sac", "bleu", "saffiano"],
  },
  {
    id: "20000000-0000-0000-0000-000000000022",
    categorySlug: "sacs",
    slug: "portefeuille-grain-dore",
    name: "Portefeuille Grain Dore",
    description: "Portefeuille compact en cuir graine avec pression doree.",
    details: "Six emplacements cartes, compartiment monnaie zippe et couture bord a bord.",
    price: 2400,
    stock: 28,
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=90",
      luxeImages.bag,
    ],
    material: "Cuir graine",
    color: "Taupe",
    sku: "LA-MAR-022",
    audience: "Mixte",
    tags: ["portefeuille", "cuir", "compact"],
  },
  {
    id: "20000000-0000-0000-0000-000000000023",
    categorySlug: "sacs",
    slug: "cabas-signature-ivoire",
    name: "Cabas Signature Ivoire",
    description: "Cabas spacieux en cuir ivoire pour journee active.",
    details: "Anses confortables, fermeture aimantee, poche ordinateur 13 pouces et pieds de protection.",
    price: 8900,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=90",
      luxeImages.bag,
    ],
    material: "Cuir ivoire",
    color: "Ivoire",
    sku: "LA-SAC-023",
    featured: true,
    audience: "Femme",
    tags: ["cabas", "cuir", "ivoire"],
  },
  {
    id: "20000000-0000-0000-0000-000000000024",
    categorySlug: "sacs",
    slug: "trousse-voyage-alma",
    name: "Trousse Voyage Alma",
    description: "Trousse de voyage en cuir souple pour essentiels beaute.",
    details: "Interieur lavable, zip metal, tirette cuir et format cabine.",
    price: 3600,
    stock: 21,
    imageUrl: "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=1200&q=90",
      luxeImages.bag,
    ],
    material: "Cuir souple",
    color: "Noisette",
    sku: "LA-VOY-024",
    audience: "Mixte",
    tags: ["trousse", "voyage", "cuir"],
  },
  {
    id: "20000000-0000-0000-0000-000000000025",
    categorySlug: "accessoires",
    slug: "lunettes-riviera",
    name: "Lunettes Riviera",
    description: "Lunettes solaires a monture ecaille et verres bruns.",
    details: "Protection UV400, branches polies, etui rigide et chiffon microfibre inclus.",
    price: 3100,
    stock: 25,
    imageUrl: luxeImages.sunglasses,
    imageUrls: [luxeImages.sunglasses, "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1200&q=90"],
    material: "Acetate premium",
    color: "Ecaille",
    sku: "LA-LUN-025",
    featured: true,
    audience: "Mixte",
    tags: ["lunettes", "soleil", "ecaille"],
  },
  {
    id: "20000000-0000-0000-0000-000000000026",
    categorySlug: "accessoires",
    slug: "lunettes-sahara-ecaille",
    name: "Lunettes Sahara Ecaille",
    description: "Monture solaire oversize avec verres degrade ambre.",
    details: "Pont confortable, branches signees, protection categorie 3 et etui de voyage.",
    price: 3400,
    stock: 19,
    imageUrl: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=1200&q=90",
      luxeImages.sunglasses,
    ],
    material: "Acetate poli",
    color: "Ambre",
    sku: "LA-LUN-026",
    audience: "Femme",
    tags: ["lunettes", "oversize", "ambre"],
  },
  {
    id: "20000000-0000-0000-0000-000000000027",
    categorySlug: "accessoires",
    slug: "foulard-soie-majorelle",
    name: "Foulard Soie Majorelle",
    description: "Carre de soie imprime bleu profond et bord roule.",
    details: "Soie twill, impression nette, dimension 70 x 70 cm et finition main.",
    price: 2200,
    stock: 26,
    imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=90",
      luxeImages.sunglasses,
    ],
    material: "Soie twill",
    color: "Bleu Majorelle",
    sku: "LA-FOU-027",
    audience: "Femme",
    tags: ["foulard", "soie", "bleu"],
  },
  {
    id: "20000000-0000-0000-0000-000000000028",
    categorySlug: "accessoires",
    slug: "ceinture-atelier-noir",
    name: "Ceinture Atelier Noir",
    description: "Ceinture en cuir noir avec boucle doree arrondie.",
    details: "Cuir pleine fleur, cinq reglages, tranche teintee et boucle signature.",
    price: 2900,
    stock: 18,
    imageUrl: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1200&q=90",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=90",
    ],
    material: "Cuir pleine fleur",
    color: "Noir",
    sku: "LA-CEI-028",
    audience: "Mixte",
    tags: ["ceinture", "cuir", "noir"],
  },
  {
    id: "20000000-0000-0000-0000-000000000029",
    categorySlug: "accessoires",
    slug: "porte-cartes-almaz",
    name: "Porte-cartes Almaz",
    description: "Porte-cartes mince en cuir taupe avec logo discret.",
    details: "Quatre fentes cartes, poche centrale, cuir resistant aux rayures et format poche.",
    price: 1800,
    stock: 30,
    imageUrl: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=90",
      luxeImages.bag,
    ],
    material: "Cuir saffiano",
    color: "Taupe",
    sku: "LA-CAR-029",
    audience: "Mixte",
    tags: ["porte-cartes", "cuir", "taupe"],
  },
  {
    id: "20000000-0000-0000-0000-000000000030",
    categorySlug: "accessoires",
    slug: "etui-voyage-bijoux",
    name: "Etui Voyage Bijoux",
    description: "Etui compact pour bagues, colliers et boucles en voyage.",
    details: "Interieur velours, separateurs amovibles, fermeture zip et coque semi-rigide.",
    price: 2600,
    stock: 19,
    imageUrl: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=90",
    imageUrls: [
      "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=90",
      luxeImages.ring,
    ],
    material: "Velours, cuir vegan",
    color: "Rose poudre",
    sku: "LA-ETU-030",
    audience: "Femme",
    tags: ["etui", "voyage", "bijoux"],
  },
];

const boutiqueProducts: Product[] = boutiqueProductInputs.map((item) => {
  const category = boutiqueCategoryBySlug.get(item.categorySlug);

  if (!category) {
    throw new Error(`Unknown boutique category: ${item.categorySlug}`);
  }

  const imageUrls = item.imageUrls?.length ? item.imageUrls : [item.imageUrl];

  return {
    id: item.id,
    categoryId: category.id,
    categoryName: category.name,
    categorySlug: category.slug,
    slug: item.slug,
    name: item.name,
    description: item.description,
    details: item.details,
    shortDescription: item.description,
    longDescription: item.details,
    brand: "LuxeAccess",
    audience: item.audience ?? "Mixte",
    compareAtPrice: item.compareAtPrice ?? null,
    tags: item.tags ?? [],
    metaTitle: `${item.name} | LuxeAccess`,
    metaDescription: item.description,
    price: item.price,
    stock: item.stock,
    imageUrl: item.imageUrl,
    imageUrls,
    material: item.material,
    color: item.color,
    sku: item.sku,
    featured: item.featured ?? false,
    active: true,
  };
});

const boutiqueProductById = new Map(
  boutiqueProducts.map((product) => [product.id, product]),
);
const boutiqueProductBySlug = new Map(
  boutiqueProducts.map((product) => [product.slug, product]),
);
const boutiqueProductOrder = new Map(
  boutiqueProducts.map((product, index) => [product.slug, index]),
);

export function getSeedProductById(id: string) {
  return boutiqueProductById.get(id) ?? null;
}

function getSeedProductBySlug(slug: string) {
  return boutiqueProductBySlug.get(slug) ?? null;
}

function mergeCategories(remoteCategories: Category[]) {
  const categoriesBySlug = new Map(
    boutiqueCategories.map((category) => [category.slug, category]),
  );

  remoteCategories.forEach((category) => {
    categoriesBySlug.set(category.slug, category);
  });

  return [...categoriesBySlug.values()].sort((left, right) => {
    const leftIndex = boutiqueCategories.findIndex((category) => category.slug === left.slug);
    const rightIndex = boutiqueCategories.findIndex((category) => category.slug === right.slug);
    return (leftIndex === -1 ? 999 : leftIndex) - (rightIndex === -1 ? 999 : rightIndex);
  });
}

function sortProducts(products: Product[]) {
  return products.slice().sort((left, right) => {
    const featured = Number(right.featured) - Number(left.featured);
    if (featured !== 0) return featured;

    const leftOrder = boutiqueProductOrder.get(left.slug) ?? 9999;
    const rightOrder = boutiqueProductOrder.get(right.slug) ?? 9999;
    if (leftOrder !== rightOrder) return leftOrder - rightOrder;

    return left.name.localeCompare(right.name, "fr");
  });
}

function mergeProducts(remoteProducts: Product[]) {
  const productsBySlug = new Map(
    boutiqueProducts.map((product) => [product.slug, product]),
  );

  remoteProducts.forEach((product) => {
    const seedProduct = boutiqueProductBySlug.get(product.slug);

    productsBySlug.set(
      product.slug,
      seedProduct
        ? {
            ...seedProduct,
            id: product.id,
            price: product.price,
            stock: product.stock,
            active: product.active,
            featured: product.featured,
            compareAtPrice: product.compareAtPrice ?? seedProduct.compareAtPrice,
          }
        : product,
    );
  });

  return sortProducts([...productsBySlug.values()]);
}

export function mapProduct(row: ProductRow): Product {
  const sortedImages =
    row.product_images
      ?.slice()
      .sort((left, right) => {
        if (left.is_main && !right.is_main) return -1;
        if (!left.is_main && right.is_main) return 1;
        return (left.position ?? left.sort_order) - (right.position ?? right.sort_order);
      })
      .map((image) => image.url) ?? [];
  const fallbackImage = row.image_url ?? "/placeholder-product.jpg";

  const overrides: Record<string, Partial<Product>> = {
    "collier-ambre-dore": {
      slug: "collier-atlas-lumineux",
      name: "Collier Atlas Lumineux",
      description: "Collier raffine en or jaune 18k avec details diamants.",
      details: "Finition haute joaillerie, chaine ajustable, emballage signature LuxeAccess et certificat inclus.",
      price: 12500,
      imageUrl: luxeImages.necklace,
      imageUrls: [luxeImages.necklace, luxeImages.pearlNecklace, luxeImages.ringGold],
      material: "Or jaune 18k, diamants",
      color: "Or classique",
      sku: "LA-COL-001",
    },
    "montre-minuit-navy": {
      slug: "montre-chronographe-heritage",
      name: "Montre Chronographe Heritage",
      description: "Montre chronographe en cuir brun, cadran noir et boitier dore.",
      details: "Mouvement quartz premium, bracelet cuir interchangeable, verre mineral renforce et garantie boutique LuxeAccess.",
      price: 24800,
      imageUrl: luxeImages.watchBrown,
      imageUrls: [luxeImages.watchBrown, luxeImages.watch],
      material: "Cuir brun et acier dore",
      color: "Or classique",
      sku: "LA-MON-002",
    },
    "lunettes-riviera": {
      slug: "bague-eternite",
      name: "Bague Eternite",
      description: "Bague lumineuse en or blanc, sertissage pierre centrale.",
      details: "Or blanc 18k, pierre centrale sertie griffes, polissage miroir et certificat inclus.",
      price: 24000,
      imageUrl: luxeImages.ring,
      imageUrls: [luxeImages.ring, luxeImages.ringGold],
      material: "Or blanc 18k",
      color: "Argent",
      sku: "LA-BAG-004",
    },
    "sac-atelier-caramel": {
      slug: "bracelet-clou-oria",
      name: "Bracelet Clou Oria",
      description: "Bracelet jonc dore aux lignes minimales et finition miroir.",
      details: "Or vermeil poli, forme ouverte confortable, ecrin LuxeAccess inclus.",
      price: 6300,
      imageUrl: luxeImages.ringGold,
      imageUrls: [luxeImages.ringGold, luxeImages.bracelet],
      material: "Or vermeil",
      color: "Or classique",
      sku: "LA-BRA-003",
    },
  };

  const product = {
    id: row.id,
    categoryId: row.category_id,
    categoryName: row.categories?.name ?? "Collection",
    categorySlug: row.categories?.slug ?? "collection",
    slug: row.slug,
    name: row.name,
    description: row.description ?? "",
    details: row.details ?? "",
    shortDescription: row.short_description ?? row.description ?? "",
    longDescription: row.long_description ?? row.details ?? "",
    brand: row.brand ?? "LuxeAccess",
    audience: row.audience ?? "",
    compareAtPrice: row.compare_at_price ? Number(row.compare_at_price) : null,
    tags: row.tags ?? [],
    metaTitle: row.meta_title ?? "",
    metaDescription: row.meta_description ?? "",
    price: Number(row.price),
    stock: row.stock,
    imageUrl: sortedImages[0] ?? fallbackImage,
    imageUrls: sortedImages.length ? sortedImages : [fallbackImage],
    material: row.material ?? "",
    color: row.color ?? "",
    sku: row.sku ?? "",
    featured: row.featured,
    active: row.active,
  };

  return { ...product, ...overrides[row.slug] };
}

function mapOrderItem(row: OrderItemRow): OrderItem {
  return {
    id: row.id,
    productId: row.product_id,
    productName: row.product_name,
    productImage: row.product_image,
    quantity: row.quantity,
    unitPrice: Number(row.unit_price),
    lineTotal: Number(row.line_total),
  };
}

function mapOrder(row: OrderRow): Order {
  const status = isOrderStatus(row.status) ? row.status : "pending";
  const paymentStatus = row.payment_status && isPaymentStatus(row.payment_status) ? row.payment_status : "unpaid";
  const deliveryStatus = row.delivery_status && isDeliveryStatus(row.delivery_status) ? row.delivery_status : "pending";

  return {
    id: row.id,
    publicToken: row.public_token,
    status,
    paymentStatus,
    deliveryStatus,
    total: Number(row.total),
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    city: row.city,
    address: row.address,
    deliveryNote: row.delivery_note,
    adminNote: row.admin_note,
    emailStatus: row.email_status,
    stockDecrementedAt: row.stock_decremented_at ?? null,
    stockRestoredAt: row.stock_restored_at ?? null,
    createdAt: row.created_at,
    items: row.order_items?.map(mapOrderItem) ?? [],
  };
}

function mapCustomerAddress(row: CustomerAddressRow): CustomerAddress {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    phone: row.phone,
    city: row.city,
    addressLine: row.address_line,
    deliveryNote: row.delivery_note ?? "",
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getCategories() {
  noStore();
  if (!hasSupabaseEnv) return boutiqueCategories;

  const supabase = await createClient();
  const { data } = await supabase
    .from("categories")
    .select("id,name,slug,description")
    .order("name");

  return mergeCategories(((data ?? []) as CategoryRow[]).map(mapCategory));
}

export async function getProducts(options?: {
  query?: string;
  category?: string;
  featured?: boolean;
  includeInactive?: boolean;
}) {
  noStore();
  let remoteProducts: Product[] = [];

  if (hasSupabaseEnv) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("products")
      .select(productSelect)
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    remoteProducts = ((data ?? []) as unknown as ProductRow[]).map(mapProduct);
  }

  const query = options?.query?.trim().toLowerCase();

  return mergeProducts(remoteProducts)
    .filter((product) => {
      if (!options?.includeInactive && !product.active) return false;
      if (options?.featured && !product.featured) return false;
      if (options?.category && product.categorySlug !== options.category) return false;
      if (!query) return true;
      return [
        product.name,
        product.description,
        product.categoryName,
        product.material,
        product.color,
        product.tags.join(" "),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
}

export async function getProductBySlug(slug: string) {
  noStore();
  if (!hasSupabaseEnv) return null;

  const slugAliases: Record<string, string> = {
    "collier-atlas-lumineux": "collier-ambre-dore",
    "montre-chronographe-heritage": "montre-minuit-navy",
    "bague-eternite": "lunettes-riviera",
    "bracelet-clou-oria": "sac-atelier-caramel",
  };

  const fallbackProduct = getSeedProductBySlug(slug);
  if (!hasSupabaseEnv) return fallbackProduct;

  const supabase = await createClient();
  const candidateSlugs = [slug, slugAliases[slug]].filter(
    (value, index, values): value is string =>
      Boolean(value) && values.indexOf(value) === index,
  );

  for (const candidateSlug of candidateSlugs) {
    const { data } = await supabase
      .from("products")
      .select(productSelect)
      .eq("slug", candidateSlug)
      .maybeSingle();

    if (!data) continue;

    const mappedProduct = mapProduct(data as unknown as ProductRow);
    const product =
      mergeProducts([mappedProduct]).find((item) => item.slug === mappedProduct.slug) ??
      mappedProduct;

    return product.active ? product : null;
  }

  return fallbackProduct;
}

export async function getAdminOrders(status?: string) {
  noStore();
  const admin = createAdminClient();
  if (!admin) return [];

  let query = admin
    .from("orders")
    .select("*, order_items(*)")
    .order("created_at", { ascending: false });

  if (status && status !== "all") {
    query = query.eq("status", status);
  }

  const { data } = await query;
  return ((data ?? []) as unknown as OrderRow[]).map(mapOrder);
}

export async function getPendingOrderCount() {
  noStore();
  const admin = createAdminClient();
  if (!admin) return 0;

  const { count } = await admin
    .from("orders")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");

  return count ?? 0;
}

export async function getOrderByToken(token: string) {
  noStore();
  const admin = createAdminClient();
  if (!admin) return null;

  const { data } = await admin
    .from("orders")
    .select("*, order_items(*)")
    .eq("public_token", token)
    .maybeSingle();

  return data ? mapOrder(data as unknown as OrderRow) : null;
}

export async function getOrderForTracking(input: {
  token?: string;
  reference?: string;
  email?: string;
  phone?: string;
}) {
  noStore();
  const admin = createAdminClient();
  if (!admin) return null;

  if (input.token) {
    return getOrderByToken(input.token);
  }

  const reference = input.reference?.trim();
  if (!reference || (!input.email && !input.phone)) return null;

  const uuidMatch = reference.match(
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
  );
  if (!uuidMatch) return null;

  let query = admin
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", uuidMatch[0])
    .limit(1);

  if (input.email) query = query.eq("customer_email", input.email.trim().toLowerCase());
  if (input.phone) query = query.eq("customer_phone", input.phone.trim());

  const { data } = await query.maybeSingle();
  return data ? mapOrder(data as unknown as OrderRow) : null;
}

export async function getCurrentCustomerProfile() {
  noStore();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  const row = data as CustomerProfileRow | null;
  const metadataName =
    typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "Client LuxeAccess";

  return {
    id: user.id,
    email: row?.email ?? user.email ?? "",
    fullName: row?.full_name ?? metadataName,
    role: row?.role ?? "customer",
    phone: row?.phone ?? "",
    city: row?.city ?? "",
    birthDate: row?.birth_date ?? "",
    newsletterOptIn: row?.newsletter_opt_in ?? true,
    eventsOptIn: row?.events_opt_in ?? false,
    createdAt: row?.created_at ?? new Date().toISOString(),
  } satisfies CustomerProfile;
}

export async function getCurrentUserOrders() {
  noStore();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return ((data ?? []) as unknown as OrderRow[]).map(mapOrder);
}

export async function getCurrentCustomerAddresses() {
  noStore();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("customer_addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  return ((data ?? []) as CustomerAddressRow[]).map(mapCustomerAddress);
}

export async function getCurrentWishlistProductIds() {
  noStore();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("wishlists")
    .select("product_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => String(row.product_id));
}

export async function getAdminProfiles() {
  noStore();
  const admin = createAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from("profiles")
    .select("id,email,full_name,role,created_at")
    .eq("role", "admin")
    .order("created_at", { ascending: true });

  const chiefEmail = process.env.INITIAL_ADMIN_EMAIL?.toLowerCase();

  return ((data ?? []) as AdminProfileRow[]).map(
    (profile): AdminProfile => ({
      id: profile.id,
      email: profile.email ?? "",
      fullName: profile.full_name ?? "Admin LuxeAccess",
      role: profile.role,
      isChief: Boolean(chiefEmail && profile.email?.toLowerCase() === chiefEmail),
      createdAt: profile.created_at,
    }),
  );
}

export async function getAdminTasks() {
  noStore();
  const admin = createAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from("admin_tasks")
    .select("id,admin_email,title,description,email_status,created_at")
    .order("created_at", { ascending: false })
    .limit(12);

  return ((data ?? []) as AdminTaskRow[]).map(
    (task): AdminTask => ({
      id: task.id,
      adminEmail: task.admin_email,
      title: task.title,
      description: task.description ?? "",
      status: task.email_status,
      createdAt: task.created_at,
    }),
  );
}

export async function getAuditLogs() {
  noStore();
  const admin = createAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from("admin_audit_logs")
    .select("id,actor_user_id,action,target_user_id,target_type,target_id,metadata,created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return ((data ?? []) as AuditLogRow[]).map(
    (log): AuditLog => ({
      id: log.id,
      actorUserId: log.actor_user_id,
      action: log.action,
      targetUserId: log.target_user_id,
      targetType: log.target_type ?? "",
      targetId: log.target_id ?? "",
      metadata: log.metadata ?? {},
      createdAt: log.created_at,
    }),
  );
}

export async function getEmailLogs() {
  noStore();
  const admin = createAdminClient();
  if (!admin) return [];

  const { data } = await admin
    .from("email_logs")
    .select("id,recipient,email_type,status,provider,provider_message_id,error_message,created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  return ((data ?? []) as EmailLogRow[]).map(
    (log): EmailLog => ({
      id: log.id,
      recipient: log.recipient,
      emailType: log.email_type,
      status: log.status,
      provider: log.provider,
      providerMessageId: log.provider_message_id,
      errorMessage: log.error_message,
      createdAt: log.created_at,
    }),
  );
}
