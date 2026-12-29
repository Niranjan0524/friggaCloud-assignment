import { MongoMemoryServer } from "mongodb-memory-server-core";
import { connectDatabase } from "../server/database.js";
import { start } from "../server/start.js";
import { seedEmptyInventory } from "./sample.js";

const mongo = await MongoMemoryServer.create();
let database;
async function cleanup() {
  await database?.close();
  await mongo.stop();
}

try {
  database = await connectDatabase(mongo.getUri("demo"));
  await seedEmptyInventory(database.items);
  const server = await start(database, {
    port: Number(process.env.PORT || 3000),
  });
  console.log("Demo data is temporary. Stop with Ctrl+C.");
  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => server.close(cleanup));
  }
} catch (error) {
  await cleanup();
  throw error;
}
