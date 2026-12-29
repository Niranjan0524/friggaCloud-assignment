import { Router } from "express";
import { ObjectId } from "mongodb";
import { maxQuantity } from "../shared/inventory.js";
import { archiveState, details, movement, newItem } from "./validation.js";

export function makeItem(input, date = new Date()) {
  const item = newItem.parse(input);
  return {
    ...item,
    archived: false,
    createdAt: date,
    updatedAt: date,
    history: [{ type: "opening", amount: item.quantity, date, note: "" }],
  };
}

function sendItem(res, item) {
  if (!item) return res.status(404).json({ error: "Item not found." });
  return res.json(item);
}

export function itemRoutes(items) {
  const router = Router();

  router.param("id", (req, res, next, id) => {
    if (!ObjectId.isValid(id))
      return res.status(400).json({ error: "Invalid item ID." });
    req.itemId = new ObjectId(id);
    next();
  });

  router.get("/", async (_req, res) => {
    res.json(await items.find().sort({ createdAt: -1, _id: -1 }).toArray());
  });

  router.post("/", async (req, res) => {
    const item = makeItem(req.body);
    await items.insertOne(item);
    res.status(201).json(item);
  });

  router.put("/:id", async (req, res) => {
    const changes = details.parse(req.body);
    const item = await items.findOneAndUpdate(
      { _id: req.itemId, archived: false },
      { $set: { ...changes, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    sendItem(res, item);
  });

  router.patch("/:id/archive", async (req, res) => {
    const { archived } = archiveState.parse(req.body);
    const item = await items.findOneAndUpdate(
      { _id: req.itemId },
      { $set: { archived, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    sendItem(res, item);
  });

  router.post("/:id/movements", async (req, res) => {
    const entry = movement.parse(req.body);
    const adding = entry.type === "received";
    const date = new Date();
    const quantity = adding
      ? { $lte: maxQuantity - entry.amount }
      : { $gte: entry.amount };

    // Check the current balance, apply the change and log it in one document write.
    const item = await items.findOneAndUpdate(
      { _id: req.itemId, archived: false, quantity },
      {
        $inc: { quantity: adding ? entry.amount : -entry.amount },
        $set: { updatedAt: date },
        $push: { history: { $each: [{ ...entry, date }], $slice: -50 } },
      },
      { returnDocument: "after" },
    );
    if (item) return res.json(item);

    const current = await items.findOne({ _id: req.itemId });
    if (!current) return sendItem(res, null);
    const error = current.archived
      ? "Restore the item before adjusting stock."
      : adding
        ? "This delivery exceeds the stock limit."
        : "Insufficient stock. Refresh and check the balance.";
    res.status(409).json({ error });
  });

  return router;
}
