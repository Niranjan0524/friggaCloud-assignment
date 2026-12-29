import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import request from "supertest";
import { createApp } from "../server/app.js";
import { connectDatabase } from "../server/database.js";
import { maxQuantity, stockStatus } from "../shared/inventory.js";

const details = {
  name: "Oat milk",
  sku: "OAT-01",
  category: "Dairy",
  minimum: 2,
};
const sample = { ...details, quantity: 3, unit: "cartons" };
const path = "/api/items";
let mongo, database, api;

before(async () => {
  mongo = await MongoMemoryServer.create();
  database = await connectDatabase(mongo.getUri("test"));
  api = request(createApp(database.items));
});
beforeEach(() => database.items.deleteMany({}));
after(async () => {
  await database?.close();
  await mongo?.stop();
});

async function createItem() {
  const response = await api.post(path).send(sample).expect(201);
  return path + "/" + response.body._id;
}

test("normalizes SKU and rejects duplicates including differently cased entries", async () => {
  const response = await api
    .post(path)
    .send({ ...sample, sku: " oat-01 " })
    .expect(201);
  assert.equal(response.body.sku, details.sku);
  await api.post(path).send(sample).expect(409);
});

test("editing details cannot overwrite the balance or history", async () => {
  const url = await createItem();
  await api.put(url).send(sample).expect(400);
  const { body } = await api
    .put(url)
    .send({ ...details, name: "Barista oat milk" })
    .expect(200);
  assert.equal(body.name, "Barista oat milk");
  assert.equal(body.quantity, 3);
  assert.equal(body.history.length, 1);
});

test("rejects invalid input, malformed JSON and unknown records", async () => {
  for (const invalid of [
    { name: " " },
    { sku: "-BAD" },
    { quantity: -1 },
    { minimum: 1.5 },
    { category: "unknown" },
    { unit: "" },
    { quantity: "2" },
    { archived: true },
  ]) {
    await api
      .post(path)
      .send({ ...sample, ...invalid })
      .expect(400);
  }
  await api.post(path).type("json").send("{").expect(400);
  await api
    .post(path)
    .send({ name: "x".repeat(13000) })
    .expect(413);
  await api
    .put(path + "/bad")
    .send(details)
    .expect(400);
  await api
    .put(path + "/" + "f".repeat(24))
    .send(details)
    .expect(404);
  await api.get("/api/missing").expect(404);
});

test("concurrent withdrawals cannot oversell or insert phantom entries", async () => {
  const url = (await createItem()) + "/movements";
  const takeLast = () =>
    api.post(url).send({ type: "used", amount: 3, note: "Morning shift" });
  const results = await Promise.all([takeLast(), takeLast()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  const [item] = (await api.get(path)).body;
  assert.equal(item.quantity, 0);
  assert.equal(item.history.length, 2);
  assert.equal(item.history.at(-1).note, "Morning shift");
  assert.equal(stockStatus(item), "Out of stock");
});

test("only accepts valid movements, caps history and enforces stock limits", async () => {
  const url = (await createItem()) + "/movements";
  await api.post(url).send({ type: "set", amount: 1 }).expect(400);
  await api
    .post(url)
    .send({ type: "used", amount: 1, note: "x".repeat(161) })
    .expect(400);
  for (const amount of [0, -1, 0.5, "1"]) {
    await api.post(url).send({ type: "used", amount }).expect(400);
  }
  await api
    .post(url)
    .send({ type: "received", amount: maxQuantity })
    .expect(409);
  for (let i = 0; i < 51; i++) {
    await api
      .post(url)
      .send({ type: "received", amount: 1, note: String(i) })
      .expect(200);
  }
  const [item] = (await api.get(path)).body;
  assert.equal(item.quantity, 54);
  assert.equal(item.history.length, 50);
  assert.equal(item.history[0].note, "1");
  assert.equal(item.history.at(-1).note, "50");
});

test("archive blocks movements until restored and preserves history", async () => {
  const url = await createItem();
  const change = () =>
    api.post(url + "/movements").send({ type: "used", amount: 1 });
  await api
    .patch(url + "/archive")
    .send({ archived: true })
    .expect(200);
  await change().expect(409);
  await api
    .patch(url + "/archive")
    .send({ archived: false })
    .expect(200);
  const { body } = await change().expect(200);
  assert.equal(body.history.length, 2);
  assert.equal(stockStatus(body), "Low stock");
  assert.equal(stockStatus(sample), "In stock");
});
