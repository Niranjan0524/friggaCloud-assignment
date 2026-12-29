export const categories = [
  "Coffee",
  "Dairy",
  "Tea",
  "Syrups",
  "Packaging",
  "Other",
];
export const units = [
  "bags",
  "bottles",
  "cartons",
  "tins",
  "packs",
  "pieces",
  "kg",
  "L",
];
export const maxQuantity = 999999;

export function stockStatus({ quantity, minimum }) {
  if (quantity === 0) return "Out of stock";
  return quantity <= minimum ? "Low stock" : "In stock";
}
