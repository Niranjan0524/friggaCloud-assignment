import { MongoClient } from "mongodb";

export async function connectDatabase(uri) {
  if (!uri)
    throw new Error(
      "MONGODB_URI is required. Copy .env.example to .env or run npm run demo.",
    );
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const items = client.db().collection("items");
    await items.createIndex({ sku: 1 }, { unique: true });
    return { items, close: () => client.close() };
  } catch (error) {
    await client.close();
    throw error;
  }
}
