import express from "express";
import { ZodError } from "zod";
import { itemRoutes } from "./items.js";

export function createApp(items) {
  const app = express();
  app.disable("x-powered-by");
  app.use("/api", express.json({ limit: "12kb" }));
  app.use("/api/items", itemRoutes(items));
  app.use("/api", (_req, res) =>
    res.status(404).json({ error: "Unknown endpoint." }),
  );

  app.use((error, _req, res, _next) => {
    if (error instanceof ZodError) {
      const issue = error.issues[0];
      const field = issue.path.join(".") || "Request";
      return res.status(400).json({ error: field + ": " + issue.message });
    }
    if (error.code === 11000) {
      return res
        .status(409)
        .json({
          error: "SKU already exists. Check active and archived items.",
        });
    }
    if (error.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body is too large." });
    }
    if (error.status >= 400 && error.status < 500) {
      return res.status(error.status).json({ error: "Invalid JSON request." });
    }
    console.error("API failure", error.name, error.code);
    res
      .status(500)
      .json({ error: "Could not complete the request. Please try again." });
  });
  return app;
}
