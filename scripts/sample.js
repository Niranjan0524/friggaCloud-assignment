import { makeItem } from "../server/items.js";

// name, SKU, category, unit, opening count, reorder point, latest movement
const samples = [
  ["House Blend Espresso", "COF-001", "Coffee", "bags", 20, 8, 4],
  ["Barista Oat Milk", "MLK-002", "Dairy", "cartons", 12, 10, -6],
  ["Ceremonial Matcha", "TEA-003", "Tea", "tins", 2, 4, -2],
  ["Vanilla Syrup", "SYR-004", "Syrups", "bottles", 8, 5, 4],
  ["Takeaway Cups · 12 oz", "PKG-005", "Packaging", "packs", 20, 6, -2],
  ["Decaf Espresso", "COF-006", "Coffee", "bags", 6, 5, -3],
  ["Whole Milk", "MLK-007", "Dairy", "cartons", 10, 8, 12],
  ["Earl Grey", "TEA-008", "Tea", "tins", 11, 4, -1],
  ["Caramel Syrup", "SYR-009", "Syrups", "bottles", 6, 3, -2],
  ["Paper Straws", "PKG-010", "Packaging", "packs", 4, 5, -4],
  ["Ethiopia Single Origin", "COF-011", "Coffee", "bags", 6, 4, 4],
  ["Almond Milk", "MLK-012", "Dairy", "cartons", 7, 4, -3],
];

export async function seedEmptyInventory(items) {
  if (await items.findOne({}))
    throw new Error("Inventory already contains items. No samples were added.");
  const now = Date.now();
  const documents = samples.map(
    ([name, sku, category, unit, quantity, minimum, delta], i) => {
      const opening = new Date(now - (24 + i) * 3600000);
      const item = makeItem(
        { name, sku, category, unit, quantity, minimum },
        opening,
      );
      item.updatedAt = new Date(now - (i + 1) * 1800000);
      item.quantity += delta;
      item.history.push({
        type: delta > 0 ? "received" : "used",
        amount: Math.abs(delta),
        note: delta > 0 ? "Supplier delivery" : "Café service",
        date: item.updatedAt,
      });
      return item;
    },
  );
  await items.insertMany(documents);
}
