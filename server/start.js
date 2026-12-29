import { createServer } from "node:http";
import express from "express";
import { createApp } from "./app.js";

export async function start(database, { dev = false, port = 3000 } = {}) {
  const app = createApp(database.items);
  const server = createServer(app);
  if (dev) {
    const { createServer: createVite } = await import("vite");
    const vite = await createVite({
      server: { middlewareMode: true, hmr: { server } },
    });
    app.use(vite.middlewares);
    server.once("close", () => vite.close());
  } else {
    app.use(express.static("dist"));
  }
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  console.log("Stockwell running at http://127.0.0.1:" + server.address().port);
  return server;
}
