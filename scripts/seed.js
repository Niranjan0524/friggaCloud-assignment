import { connectDatabase } from "../server/database.js";
import { seedEmptyInventory } from "./sample.js";

let database;
try {
  database = await connectDatabase(process.env.MONGODB_URI);
  await seedEmptyInventory(database.items);
  console.log("Added the sample inventory.");
} catch (error) {
  console.error(
    "Could not seed. Check MONGODB_URI and make sure the inventory is empty.",
    error.code || error.name,
  );
  process.exitCode = 1;
} finally {
  await database?.close();
}
