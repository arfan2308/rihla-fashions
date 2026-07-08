/**
 * SKU auto-generation utilities.
 */
export function generateSku(
  productName: string,
  attributes: Record<string, string> = {}
): string {
  const base = productName
    .toUpperCase()
    .replace(/[^A-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .map((w) => w.slice(0, 3))
    .join("")
    .slice(0, 8);

  const attrPart = Object.values(attributes)
    .map((v) => v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4))
    .join("-");

  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const parts = [base, attrPart, rand].filter(Boolean);
  return parts.join("-");
}

export function isValidSku(sku: string): boolean {
  return /^[A-Z0-9][A-Z0-9-]{1,29}$/.test(sku);
}
