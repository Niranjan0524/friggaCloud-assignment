import { z } from "zod";
import { categories, maxQuantity, units } from "../shared/inventory.js";

const quantity = z.int().min(0).max(maxQuantity);

export const details = z.strictObject({
  name: z.string().trim().min(1).max(70),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z0-9][A-Z0-9-]{0,19}$/,
      "Use 1–20 letters, numbers or hyphens. Start with a letter or number.",
    ),
  category: z.enum(categories),
  minimum: quantity,
});

export const newItem = details.extend({
  unit: z.enum(units),
  quantity,
});

export const movement = z.strictObject({
  type: z.enum(["received", "used"]),
  amount: quantity.min(1),
  note: z.string().trim().max(160).default(""),
});

export const archiveState = z.strictObject({ archived: z.boolean() });
