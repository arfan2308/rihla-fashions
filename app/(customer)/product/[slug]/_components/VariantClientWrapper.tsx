"use client";

import { useState } from "react";
import VariantSelector from "@/components/products/VariantSelector";
import AddToCartButton from "@/components/products/AddToCartButton";
import StockIndicator from "@/components/products/StockIndicator";
import PriceDisplay from "@/components/products/PriceDisplay";
import { useVariantSelection } from "@/hooks/useVariantSelection";
import { useCart } from "@/features/cart/useCart";
import { notify } from "@/components/common/Toast";

interface Variant {
  id: string; sku: string;
  attributes: Record<string, string>;
  price: number | null; salePrice: number | null;
  stockQuantity: number; reservedQuantity: number;
  lowStockThreshold: number; isActive: boolean;
}

interface VariantClientWrapperProps {
  variants: Variant[];
  basePrice: number;
  baseSalePrice: number | null;
  productId: string;
  productName: string;
  productSlug: string;
  imageUrl: string | null;
}

export default function VariantClientWrapper({
  variants, basePrice, baseSalePrice,
  productId, productName, productSlug, imageUrl,
}: VariantClientWrapperProps) {
  const { selectedId, setSelectedId, selected, effectivePrice, effectiveSalePrice, inStock } =
    useVariantSelection(variants, basePrice, baseSalePrice);
  const cart = useCart();
  const [adding, setAdding] = useState(false);

  async function handleAddToCart() {
    if (!selected || !inStock || adding) return;
    setAdding(true);
    try {
      await cart.add({
        productId,
        variantId: selected.id,
        quantity: 1,
        name: productName,
        slug: productSlug,
        price: effectivePrice,
        salePrice: effectiveSalePrice,
        image: imageUrl,
        sku: selected.sku,
        attributes: selected.attributes,
        stockQuantity: Math.max(0, selected.stockQuantity - selected.reservedQuantity),
      });
      notify.success("Added to cart");
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="space-y-4">
      <VariantSelector variants={variants} selected={selectedId} onSelect={setSelectedId} />

      {selected && (
        <>
          <PriceDisplay price={effectivePrice} salePrice={effectiveSalePrice} />
          <StockIndicator
            stockQuantity={selected.stockQuantity}
            reservedQuantity={selected.reservedQuantity}
            lowStockThreshold={selected.lowStockThreshold}
          />
        </>
      )}

      <AddToCartButton
        onClick={handleAddToCart}
        loading={adding}
        outOfStock={selected ? !inStock : false}
        noVariantSelected={!selectedId}
      />
    </div>
  );
}
