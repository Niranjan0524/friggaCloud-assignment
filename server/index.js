import { connectDatabase } from "./database.js";
import { start } from "./start.js";

let database;
try {
  database = await connectDatabase(process.env.MONGODB_URI);
  const server = await start(database, {
    dev: process.argv.includes("--dev"),
    port: Number(process.env.PORT || 3000),
  });
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.once(signal, () => server.close(() => database.close()));
  }
} catch (error) {
  await database?.close();
  console.error(
    "Startup failed. Check MONGODB_URI and PORT or run npm run demo.",
    error.code || error.name,
  );
  process.exitCode = 1;
}
