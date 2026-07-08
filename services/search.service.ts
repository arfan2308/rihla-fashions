import { listProducts } from "@/services/product.service";

const MAX_QUERY_LENGTH = 200;
export const ALLOWED_SORT = ["newest", "price_asc", "price_desc", "name"] as const;
export type SearchSort = (typeof ALLOWED_SORT)[number];

export interface SearchParams {
  q?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: SearchSort;
  page?: number;
  limit?: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
}

function sanitizeQuery(q: string): string {
  return q
    .replace(/[<>'"`;\\]/g, "")
    .slice(0, MAX_QUERY_LENGTH)
    .trim();
}

export async function searchProducts(params: SearchParams) {
  const {
    q,
    categorySlug,
    minPrice,
    maxPrice,
    sort = "newest",
    page = 1,
    limit = 24,
  } = params;

  const sanitizedQ = q ? sanitizeQuery(q) : undefined;
  const safeSort = ALLOWED_SORT.includes(sort as SearchSort) ? sort : "newest";

  return listProducts({
    search: sanitizedQ || undefined,
    categorySlug: categorySlug || undefined,
    minPrice: minPrice ?? undefined,
    maxPrice: maxPrice ?? undefined,
    sortBy: safeSort,
    page,
    limit,
    isNewArrival: params.isNewArrival,
    isBestSeller: params.isBestSeller,
  });
}
