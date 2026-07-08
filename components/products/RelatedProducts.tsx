import ProductCard from "./ProductCard";

interface RelatedProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number | null;
  images: { url: string; alt?: string | null; isPrimary?: boolean }[];
  category?: { name: string } | null;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
}

interface RelatedProductsProps {
  products: RelatedProduct[];
}

export default function RelatedProducts({ products }: RelatedProductsProps) {
  if (!products.length) return null;
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">You may also like</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => {
          const primary = p.images.find((i) => i.isPrimary) ?? p.images[0];
          return (
            <ProductCard
              key={p.id}
              id={p.id}
              name={p.name}
              slug={p.slug}
              price={p.price}
              salePrice={p.salePrice ?? null}
              image={primary?.url}
              imageAlt={primary?.alt ?? p.name}
              category={p.category?.name}
              isFeatured={p.isFeatured}
              isNewArrival={p.isNewArrival}
              isBestSeller={p.isBestSeller}
            />
          );
        })}
      </div>
    </section>
  );
}
