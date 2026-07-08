const BASE_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://rihlafashion.com";

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbList(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${BASE_URL}${item.url}`,
    })),
  };
}

export interface CollectionPageData {
  name: string;
  description?: string;
  url: string;
  image?: string;
  breadcrumb?: BreadcrumbItem[];
}

export function buildCollectionPage(data: CollectionPageData) {
  const fullUrl = data.url.startsWith("http") ? data.url : `${BASE_URL}${data.url}`;
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: data.name,
    ...(data.description ? { description: data.description } : {}),
    url: fullUrl,
    ...(data.image ? { image: data.image } : {}),
    ...(data.breadcrumb
      ? { breadcrumb: buildBreadcrumbList(data.breadcrumb) }
      : {}),
  };
}

export interface ProductSchemaData {
  name: string;
  description?: string;
  url: string;
  image?: string;
  sku?: string;
  price: number;
  salePrice?: number | null;
  currency?: string;
  availability: "InStock" | "OutOfStock" | "LimitedAvailability";
  brand?: string;
  category?: string;
  ratingValue?: number;
  reviewCount?: number;
}

export function buildProductSchema(data: ProductSchemaData) {
  const fullUrl = data.url.startsWith("http") ? data.url : `${BASE_URL}${data.url}`;
  const effectivePrice = data.salePrice ?? data.price;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: data.name,
    url: fullUrl,
    ...(data.description ? { description: data.description } : {}),
    ...(data.image ? { image: data.image } : {}),
    ...(data.sku ? { sku: data.sku } : {}),
    ...(data.brand ? { brand: { "@type": "Brand", name: data.brand } } : {}),
    ...(data.category ? { category: data.category } : {}),
    offers: {
      "@type": "Offer",
      url: fullUrl,
      priceCurrency: data.currency ?? "INR",
      price: effectivePrice.toFixed(2),
      availability: `https://schema.org/${data.availability}`,
      seller: { "@type": "Organization", name: "Rihla Fashion" },
    },
  };

  if (data.ratingValue !== undefined && data.reviewCount !== undefined && data.reviewCount > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: data.ratingValue.toFixed(1),
      reviewCount: data.reviewCount,
      bestRating: "5",
      worstRating: "1",
    };
  }

  return schema;
}

export function buildWebSite() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Rihla Fashion",
    url: BASE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${BASE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}
