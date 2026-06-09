"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { logAdminAudit } from "@/lib/shop/audit";
import {
  getOrderByToken,
  getSeedProductById,
  mapProduct,
  productSelect,
} from "@/lib/shop/data";
import {
  sendAdminTaskEmail,
  sendOrderCancellation,
  sendOrderConfirmation,
} from "@/lib/shop/email";
import {
  type DeliveryStatus,
  type OrderStatus,
  type PaymentStatus,
  isDeliveryStatus,
  isOrderStatus,
  isPaymentStatus,
} from "@/lib/shop/status";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import {
  isChiefAdminEmail,
  requireAdmin,
  requireChiefAdmin,
  requireUser,
} from "@/lib/shop/auth";

type CartPayloadItem = {
  productId: string;
  quantity: number;
};

type ProductRowForAction = Parameters<typeof mapProduct>[0];
type AdminClient = NonNullable<ReturnType<typeof createAdminClient>>;

function text(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function numberValue(formData: FormData, key: string, fallback = 0) {
  const value = Number(text(formData, key));
  return Number.isFinite(value) ? value : fallback;
}

function booleanValue(formData: FormData, key: string) {
  return formData.get(key) === "on" || formData.get(key) === "true";
}

function redirectWithError(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function normalizeMoroccanPhone(value: string) {
  return value.replace(/[\s.-]/g, "");
}

function isValidMoroccanPhone(value: string) {
  const phone = normalizeMoroccanPhone(value);
  return /^(?:\+212|00212|0)(?:5|6|7)\d{8}$/.test(phone);
}

function parseCartPayload(value: string): CartPayloadItem[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value) as unknown;
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const aggregated = new Map<string, number>();
  parsed
    .map((item) => {
      if (
        typeof item === "object" &&
        item !== null &&
        "productId" in item &&
        "quantity" in item
      ) {
        const productId = String(item.productId);
        const quantity = Number(item.quantity);
        return Number.isInteger(quantity) && quantity > 0
          ? { productId, quantity }
          : null;
      }
      return null;
    })
    .filter((item): item is CartPayloadItem => Boolean(item))
    .forEach((item) => {
      aggregated.set(item.productId, (aggregated.get(item.productId) ?? 0) + item.quantity);
    });

  return [...aggregated.entries()].map(([productId, quantity]) => ({ productId, quantity }));
}

async function findAuthUserIdByEmail(admin: AdminClient, email: string) {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error) return null;

    const match = data.users.find(
      (candidate) => candidate.email?.toLowerCase() === email,
    );
    if (match) return match.id;
    if (data.users.length < 100) return null;
  }

  return null;
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function createOrderAction(formData: FormData) {
  const admin = createAdminClient();
  if (!admin) redirectWithError("/panier", "Supabase non configuré");

  const cart = parseCartPayload(text(formData, "cart"));
  if (!cart.length) redirectWithError("/panier", "Votre panier est vide");

  const customerEmail = text(formData, "customerEmail").toLowerCase();
  const customerPhone = normalizeMoroccanPhone(text(formData, "customerPhone"));
  const customerName = text(formData, "customerName");
  const city = text(formData, "city");
  const address = text(formData, "address");
  const deliveryNote = text(formData, "deliveryNote");

  if (!isValidEmail(customerEmail)) {
    redirectWithError("/checkout", "Adresse e-mail invalide");
  }
  if (!isValidMoroccanPhone(customerPhone)) {
    redirectWithError("/checkout", "Numéro de téléphone marocain invalide");
  }
  if (customerName.length < 2) redirectWithError("/checkout", "Nom complet requis");
  if (city.length < 2) redirectWithError("/checkout", "Ville requise");
  if (address.length < 8) redirectWithError("/checkout", "Adresse de livraison trop courte");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const productIds = cart.map((item) => item.productId);
  const { data: productRows, error: productError } = await admin
    .from("products")
    .select(productSelect)
    .in("id", productIds)
    .eq("active", true);

  if (productError) {
    redirectWithError("/checkout", "Produits indisponibles");
  }

  const databaseProducts = ((productRows ?? []) as unknown as ProductRowForAction[]).map(mapProduct);
  const databaseProductIds = new Set(databaseProducts.map((product) => product.id));
  const fallbackProducts = productIds
    .filter((productId) => !databaseProductIds.has(productId))
    .map(getSeedProductById)
    .filter((product): product is NonNullable<typeof product> => Boolean(product));
  const products = [...databaseProducts, ...fallbackProducts];

  if (products.length !== new Set(productIds).size) {
    redirectWithError("/checkout", "Un produit du panier n'est plus disponible");
  }

  const lines = cart
    .map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) return null;
      if (!product.active) return null;
      if (item.quantity > product.stock) {
        redirectWithError(
          "/checkout",
          `Stock insuffisant pour ${product.name}. Disponible: ${product.stock}`,
        );
      }
      return {
        product,
        quantity: item.quantity,
      };
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));

  if (!lines.length || lines.some((line) => line.quantity < 1)) {
    redirectWithError("/checkout", "Panier invalide");
  }

  const subtotal = lines.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0,
  );
  const shipping = subtotal > 0 ? 350 : 0;
  const total = subtotal + shipping;

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: user?.id ?? null,
      total,
      status: "pending",
      payment_status: "unpaid",
      delivery_status: "pending",
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      city,
      address,
      delivery_note: deliveryNote || null,
    })
    .select("id,public_token")
    .single();

  if (orderError || !order) redirectWithError("/checkout", "Commande impossible");

  const { error: itemsError } = await admin.from("order_items").insert(
    lines.map((line) => ({
      order_id: order.id,
      product_id: databaseProductIds.has(line.product.id) ? line.product.id : null,
      product_name: line.product.name,
      product_image: line.product.imageUrl,
      quantity: line.quantity,
      unit_price: line.product.price,
      line_total: line.product.price * line.quantity,
    })),
  );

  if (itemsError) redirectWithError("/checkout", "Lignes commande impossibles");

  if (user && booleanValue(formData, "saveAddress")) {
    if (booleanValue(formData, "makeDefaultAddress")) {
      await admin
        .from("customer_addresses")
        .update({ is_default: false })
        .eq("user_id", user.id);
    }

    await admin.from("customer_addresses").insert({
      user_id: user.id,
      full_name: customerName,
      phone: customerPhone,
      city,
      address_line: address,
      delivery_note: deliveryNote || null,
      is_default: booleanValue(formData, "makeDefaultAddress"),
    });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  revalidatePath("/compte/commandes");
  redirect(`/commande/${order.public_token}?created=1`);
}

export async function updateProfileAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?message=Connexion requise");

  const fullName = text(formData, "fullName");
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      phone: text(formData, "phone"),
      city: text(formData, "city"),
      birth_date: text(formData, "birthDate") || null,
    })
    .eq("id", user.id);

  if (error) redirect(`/compte?error=${encodeURIComponent(error.message)}`);

  await supabase.auth.updateUser({
    data: { full_name: fullName },
  });

  revalidatePath("/compte");
  redirect("/compte?success=profile");
}

export async function updateCommunicationPreferencesAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?message=Connexion requise");

  const { error } = await supabase
    .from("profiles")
    .update({
      newsletter_opt_in: formData.get("newsletterOptIn") === "on",
      events_opt_in: formData.get("eventsOptIn") === "on",
    })
    .eq("id", user.id);

  if (error) redirect(`/compte?error=${encodeURIComponent(error.message)}`);

  revalidatePath("/compte");
  redirect("/compte?success=preferences");
}

export async function updatePasswordAction(formData: FormData) {
  const password = text(formData, "password");
  const confirmation = text(formData, "passwordConfirmation");

  if (password.length < 6) {
    redirect("/compte?error=Le mot de passe doit contenir au moins 6 caracteres");
  }

  if (password !== confirmation) {
    redirect("/compte?error=Les mots de passe ne correspondent pas");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) redirect(`/compte?error=${encodeURIComponent(error.message)}`);

  redirect("/compte?success=password");
}

export async function createProductAction(formData: FormData) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/admin/produits", "Supabase non configuré");

  const name = text(formData, "name");
  const slug = slugify(text(formData, "slug") || name);
  const imageEntries = [
    ...formData.getAll("images"),
    ...formData.getAll("image"),
  ];
  let imageUrl = text(formData, "imageUrl");
  const imageUrls: string[] = [];

  if (!name || !slug) redirectWithError("/admin/produits", "Nom requis");

  for (const [index, image] of imageEntries.entries()) {
    if (!(image instanceof File) || image.size <= 0) continue;
    const extension = image.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${slug}-${Date.now()}-${index}.${extension}`;
    const { error: uploadError } = await admin.storage
      .from("product-images")
      .upload(path, image, {
        contentType: image.type || "image/jpeg",
      });

    if (uploadError) {
      redirectWithError("/admin/produits", uploadError.message);
    }

    imageUrls.push(admin.storage.from("product-images").getPublicUrl(path).data.publicUrl);
  }

  imageUrl = imageUrls[0] ?? imageUrl;

  const { data: createdProduct, error } = await admin.from("products").insert({
    category_id: text(formData, "categoryId") || null,
    slug,
    name,
    description: text(formData, "description"),
    details: text(formData, "details"),
    short_description: text(formData, "shortDescription") || text(formData, "description"),
    long_description: text(formData, "longDescription") || text(formData, "details"),
    brand: text(formData, "brand") || "LuxeAccess",
    audience: text(formData, "audience"),
    compare_at_price: numberValue(formData, "compareAtPrice") > 0
      ? numberValue(formData, "compareAtPrice")
      : null,
    tags: text(formData, "tags")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    meta_title: text(formData, "metaTitle"),
    meta_description: text(formData, "metaDescription"),
    price: Math.max(0, numberValue(formData, "price")),
    stock: Math.max(0, numberValue(formData, "stock")),
    image_url: imageUrl,
    material: text(formData, "material"),
    color: text(formData, "color"),
    sku: text(formData, "sku"),
    featured: formData.get("featured") === "on",
    active: formData.get("active") === "on",
  }).select("id").single();

  if (error) redirectWithError("/admin/produits", error.message);

  const galleryUrls = imageUrls.length ? imageUrls : imageUrl ? [imageUrl] : [];
  if (createdProduct?.id && galleryUrls.length) {
    const { error: imageError } = await admin.from("product_images").insert(
      galleryUrls.map((url, index) => ({
        product_id: createdProduct.id,
        url,
        alt: `${name} image ${index + 1}`,
        alt_text: `${name} image ${index + 1}`,
        sort_order: index,
        position: index,
        is_main: index === 0,
      })),
    );

    if (imageError) redirectWithError("/admin/produits", imageError.message);
  }

  if (createdProduct?.id) {
    await logAdminAudit(admin, {
      actorUserId: user.id,
      action: "PRODUCT_CREATED",
      targetType: "product",
      targetId: createdProduct.id,
      metadata: { name, slug },
    });
  }

  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/admin");
  revalidatePath("/admin/produits");
  redirect("/admin/produits?success=created");
}

export async function updateProductAction(formData: FormData) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/admin/produits", "Supabase non configuré");

  const id = text(formData, "productId");
  const { data: existing } = await admin
    .from("products")
    .select("stock,price,name")
    .eq("id", id)
    .maybeSingle();
  const nextStock = Math.max(0, numberValue(formData, "stock"));
  const previousStock = Number(existing?.stock ?? nextStock);
  const { error } = await admin
    .from("products")
    .update({
      price: Math.max(0, numberValue(formData, "price")),
      stock: nextStock,
      active: formData.get("active") === "on",
      featured: formData.get("featured") === "on",
    })
    .eq("id", id);

  if (error) redirectWithError("/admin/produits", error.message);

  if (nextStock !== previousStock) {
    await admin.from("inventory_movements").insert({
      product_id: id,
      actor_id: user.id,
      delta: nextStock - previousStock,
      movement_type: "manual_adjustment",
      reason: "manual_adjustment",
      note: `Ajustement manuel: ${previousStock} -> ${nextStock}`,
    });
    await logAdminAudit(admin, {
      actorUserId: user.id,
      action: "STOCK_ADJUSTED",
      targetType: "product",
      targetId: id,
      metadata: { previousStock, nextStock },
    });
  } else {
    await logAdminAudit(admin, {
      actorUserId: user.id,
      action: "PRODUCT_UPDATED",
      targetType: "product",
      targetId: id,
      metadata: { name: existing?.name ?? id },
    });
  }

  revalidatePath("/");
  revalidatePath("/catalogue");
  revalidatePath("/admin/produits");
}

export async function confirmOrderAction(formData: FormData) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/admin/commandes", "Supabase non configuré");

  const orderId = text(formData, "orderId");
  const order = await getOrderByToken(text(formData, "publicToken"));
  if (!order) redirectWithError("/admin/commandes", "Commande introuvable");
  if (order.stockDecrementedAt) redirectWithError("/admin/commandes", "Stock déjà décrémenté pour cette commande");
  if (!["pending", "confirmed"].includes(order.status)) {
    redirectWithError("/admin/commandes", "Cette commande ne peut plus être confirmée");
  }

  for (const item of order.items) {
    if (!item.productId) continue;
    const { data: product } = await admin
      .from("products")
      .select("stock,name")
      .eq("id", item.productId)
      .single();
    const stock = Number(product?.stock ?? 0);
    if (stock < item.quantity) {
      redirectWithError("/admin/commandes", `Stock insuffisant pour ${item.productName}`);
    }
  }

  for (const item of order.items) {
    if (!item.productId) continue;
    const { data: current } = await admin
      .from("products")
      .select("stock")
      .eq("id", item.productId)
      .single();
    await admin
      .from("products")
      .update({ stock: Number(current?.stock ?? 0) - item.quantity })
      .eq("id", item.productId);
    await admin.from("inventory_movements").insert({
      product_id: item.productId,
      order_id: orderId,
      actor_id: user.id,
      delta: -item.quantity,
      movement_type: "order_confirmed",
      reason: "order_confirmed",
      note: `Commande ${orderId}`,
    });
  }

  const emailStatus = await sendOrderConfirmation(order);
  await admin
    .from("orders")
    .update({
      status: "confirmed",
      delivery_status: "preparing",
      payment_status: "unpaid",
      stock_decremented_at: new Date().toISOString(),
      email_status: emailStatus,
    })
    .eq("id", orderId);

  await logAdminAudit(admin, {
    actorUserId: user.id,
    action: "ORDER_CONFIRMED",
    targetType: "order",
    targetId: orderId,
    metadata: { total: order.total, emailStatus },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  redirect("/admin/commandes?success=confirmed");
}

export async function cancelOrderAction(formData: FormData) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/admin/commandes", "Supabase non configuré");

  const orderId = text(formData, "orderId");
  const publicToken = text(formData, "publicToken");
  const order = publicToken ? await getOrderByToken(publicToken) : null;

  if (order?.stockDecrementedAt && !order.stockRestoredAt) {
    for (const item of order.items) {
      if (!item.productId) continue;
      const { data: current } = await admin
        .from("products")
        .select("stock")
        .eq("id", item.productId)
        .single();
      await admin
        .from("products")
        .update({ stock: Number(current?.stock ?? 0) + item.quantity })
        .eq("id", item.productId);
      await admin.from("inventory_movements").insert({
        product_id: item.productId,
        order_id: orderId,
        actor_id: user.id,
        delta: item.quantity,
        movement_type: "order_cancelled",
        reason: "order_cancelled",
        note: `Restauration stock commande ${orderId}`,
      });
    }
  }

  const emailStatus = order ? await sendOrderCancellation(order) : "not_configured";

  await admin
    .from("orders")
    .update({
      status: "cancelled",
      delivery_status: "pending",
      payment_status: "unpaid",
      stock_restored_at: order?.stockDecrementedAt && !order.stockRestoredAt
        ? new Date().toISOString()
        : order?.stockRestoredAt ?? null,
      email_status: emailStatus,
      admin_note: text(formData, "adminNote") || "Commande annulee par admin",
    })
    .eq("id", orderId);

  await logAdminAudit(admin, {
    actorUserId: user.id,
    action: "ORDER_CANCELLED",
    targetType: "order",
    targetId: orderId,
    metadata: { emailStatus },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  redirect("/admin/commandes?success=cancelled");
}

export async function updateOrderStatusAction(formData: FormData) {
  const { user } = await requireAdmin();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/admin/commandes", "Supabase non configuré");

  const orderId = text(formData, "orderId");
  const nextStatusRaw = text(formData, "status");
  const nextDeliveryRaw = text(formData, "deliveryStatus");
  const nextPaymentRaw = text(formData, "paymentStatus");
  const nextStatus = isOrderStatus(nextStatusRaw) ? nextStatusRaw : null;
  const nextDelivery = isDeliveryStatus(nextDeliveryRaw) ? nextDeliveryRaw : null;
  const nextPayment = isPaymentStatus(nextPaymentRaw) ? nextPaymentRaw : null;

  if (!orderId || !nextStatus) redirectWithError("/admin/commandes", "Statut invalide");

  const updates: {
    status: OrderStatus;
    delivery_status?: DeliveryStatus;
    payment_status?: PaymentStatus;
  } = { status: nextStatus };
  if (nextDelivery) updates.delivery_status = nextDelivery;
  if (nextPayment) updates.payment_status = nextPayment;

  if (nextStatus === "delivered" && !nextPayment) {
    updates.payment_status = "paid";
    updates.delivery_status = "delivered";
  }
  if (nextStatus === "shipped" && !nextDelivery) updates.delivery_status = "shipped";
  if (nextStatus === "preparing" && !nextDelivery) updates.delivery_status = "preparing";
  if (nextStatus === "failed_delivery" && !nextDelivery) updates.delivery_status = "failed_delivery";
  if (nextStatus === "returned" && !nextDelivery) updates.delivery_status = "returned";

  const { error } = await admin.from("orders").update(updates).eq("id", orderId);
  if (error) redirectWithError("/admin/commandes", error.message);

  await logAdminAudit(admin, {
    actorUserId: user.id,
    action: "ORDER_STATUS_CHANGED",
    targetType: "order",
    targetId: orderId,
    metadata: updates,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${orderId}`);
  redirect("/admin/commandes?success=status");
}

export async function saveCustomerAddressAction(formData: FormData) {
  const { user } = await requireUser();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/compte/adresses", "Supabase non configuré");

  const id = text(formData, "addressId");
  const fullName = text(formData, "fullName");
  const phone = normalizeMoroccanPhone(text(formData, "phone"));
  const city = text(formData, "city");
  const addressLine = text(formData, "addressLine");
  const deliveryNote = text(formData, "deliveryNote");
  const isDefault = booleanValue(formData, "isDefault");

  if (fullName.length < 2) redirectWithError("/compte/adresses", "Nom requis");
  if (!isValidMoroccanPhone(phone)) redirectWithError("/compte/adresses", "Téléphone marocain invalide");
  if (city.length < 2) redirectWithError("/compte/adresses", "Ville requise");
  if (addressLine.length < 8) redirectWithError("/compte/adresses", "Adresse trop courte");

  if (isDefault) {
    await admin.from("customer_addresses").update({ is_default: false }).eq("user_id", user.id);
  }

  const payload = {
    user_id: user.id,
    full_name: fullName,
    phone,
    city,
    address_line: addressLine,
    delivery_note: deliveryNote || null,
    is_default: isDefault,
  };

  const query = id
    ? admin.from("customer_addresses").update(payload).eq("id", id).eq("user_id", user.id)
    : admin.from("customer_addresses").insert(payload);

  const { error } = await query;
  if (error) redirectWithError("/compte/adresses", error.message);

  revalidatePath("/compte/adresses");
  redirect("/compte/adresses?success=saved");
}

export async function deleteCustomerAddressAction(formData: FormData) {
  const { user } = await requireUser();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/compte/adresses", "Supabase non configuré");

  const { error } = await admin
    .from("customer_addresses")
    .delete()
    .eq("id", text(formData, "addressId"))
    .eq("user_id", user.id);

  if (error) redirectWithError("/compte/adresses", error.message);

  revalidatePath("/compte/adresses");
  redirect("/compte/adresses?success=deleted");
}

export async function setDefaultCustomerAddressAction(formData: FormData) {
  const { user } = await requireUser();
  const admin = createAdminClient();
  if (!admin) redirectWithError("/compte/adresses", "Supabase non configuré");

  const addressId = text(formData, "addressId");
  await admin.from("customer_addresses").update({ is_default: false }).eq("user_id", user.id);
  const { error } = await admin
    .from("customer_addresses")
    .update({ is_default: true })
    .eq("id", addressId)
    .eq("user_id", user.id);

  if (error) redirectWithError("/compte/adresses", error.message);

  revalidatePath("/compte/adresses");
  redirect("/compte/adresses?success=default");
}

export async function inviteAdminAction(formData: FormData) {
  const { user } = await requireChiefAdmin();
  const admin = createAdminClient();
  if (!admin) redirect("/admin/admin-center?error=Supabase non configure");

  const email = text(formData, "email").toLowerCase();
  const fullName = text(formData, "fullName") || "Admin LuxeAccess";
  const taskTitle = text(formData, "taskTitle") || "Accès admin LuxeAccess";
  const taskDescription =
    text(formData, "taskDescription") ||
    "Merci de rejoindre le dashboard LuxeAccess et de prendre connaissance de vos missions.";

  if (!email) redirect("/admin/admin-center?error=Email requis");

  let targetUserId = await findAuthUserIdByEmail(admin, email);

  if (!targetUserId) {
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName },
    });

    if (error || !data.user) {
      redirect(
        `/admin/admin-center?error=${encodeURIComponent(
          error?.message ?? "Invitation impossible",
        )}`,
      );
    }

    targetUserId = data.user.id;
  }

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: targetUserId,
      email,
      full_name: fullName,
      role: "admin",
    },
    { onConflict: "id" },
  );

  if (profileError) {
    redirect(`/admin/admin-center?error=${encodeURIComponent(profileError.message)}`);
  }

  const emailStatus = await sendAdminTaskEmail({
    email,
    fullName,
    title: taskTitle,
    description: taskDescription,
    invited: true,
  });

  const { error: taskError } = await admin.from("admin_tasks").insert({
    admin_id: targetUserId,
    admin_email: email,
    title: taskTitle,
    description: taskDescription,
    created_by: user.id,
    email_status: emailStatus,
  });

  if (taskError) {
    redirect(`/admin/admin-center?error=${encodeURIComponent(taskError.message)}`);
  }

  await logAdminAudit(admin, {
    actorUserId: user.id,
    action: "ADMIN_ADDED",
    targetUserId,
    targetType: "profile",
    targetId: targetUserId,
    metadata: { email, taskTitle, emailStatus },
  });

  revalidatePath("/admin/admin-center");
  redirect("/admin/admin-center?success=invited");
}

export async function assignAdminTaskAction(formData: FormData) {
  const { user } = await requireChiefAdmin();
  const admin = createAdminClient();
  if (!admin) redirect("/admin/admin-center?error=Supabase non configure");

  const adminId = text(formData, "adminId");
  const email = text(formData, "email").toLowerCase();
  const fullName = text(formData, "fullName") || "Admin LuxeAccess";
  const title = text(formData, "taskTitle");
  const description = text(formData, "taskDescription");

  if (!adminId || !email || !title || !description) {
    redirect("/admin/admin-center?error=Tache incomplete");
  }

  const emailStatus = await sendAdminTaskEmail({
    email,
    fullName,
    title,
    description,
    invited: false,
  });

  const { error } = await admin.from("admin_tasks").insert({
    admin_id: adminId,
    admin_email: email,
    title,
    description,
    created_by: user.id,
    email_status: emailStatus,
  });

  if (error) redirect(`/admin/admin-center?error=${encodeURIComponent(error.message)}`);

  await logAdminAudit(admin, {
    actorUserId: user.id,
    action: "TASK_ASSIGNED",
    targetUserId: adminId,
    targetType: "admin_task",
    metadata: { email, title, emailStatus },
  });

  revalidatePath("/admin/admin-center");
  redirect("/admin/admin-center?success=task");
}

export async function removeAdminAction(formData: FormData) {
  const { user } = await requireChiefAdmin();
  const admin = createAdminClient();
  if (!admin) redirect("/admin/admin-center?error=Supabase non configure");

  const adminId = text(formData, "adminId");
  const email = text(formData, "email");

  if (isChiefAdminEmail(email)) {
    redirect("/admin/admin-center?error=Le chef admin ne peut pas etre supprime");
  }

  const { error } = await admin
    .from("profiles")
    .update({ role: "customer" })
    .eq("id", adminId);

  if (error) redirect(`/admin/admin-center?error=${encodeURIComponent(error.message)}`);

  await logAdminAudit(admin, {
    actorUserId: user.id,
    action: "ADMIN_REMOVED",
    targetUserId: adminId,
    targetType: "profile",
    targetId: adminId,
    metadata: { email },
  });

  revalidatePath("/admin/admin-center");
  redirect("/admin/admin-center?success=removed");
}
