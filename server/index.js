"use strict";
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const { connect } = require("./db");
const createMovieRouter = require("./routes/movie-router");

function createApp({ model, origins = ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:5173", "http://127.0.0.1:5173"] } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(helmet());
  app.use((req, res, next) => {
    if (!["localhost", "127.0.0.1", "[::1]", "::1"].includes(req.hostname)) {
      return res.status(403).json({ success: false, error: "Host not allowed" });
    }
    const origin = req.get("origin");
    if (origin && !origins.includes(origin)) {
      return res.status(403).json({ success: false, error: "Origin not allowed" });
    }
    next();
  });
  app.use(cors({ origin: (origin, callback) => callback(null, !origin || origins.includes(origin)) }));
  app.use(express.json({ limit: "16kb", strict: true, inflate: false }));
  // Preserve the previous form encoding support without nested objects.
  app.use(express.urlencoded({ extended: false, limit: "16kb", parameterLimit: 100, inflate: false }));
  app.get("/", (req, res) => res.send("Hello World!"));
  app.use("/api", createMovieRouter(model));
  app.use((req, res) => res.status(404).json({ success: false, error: "Not found" }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.status === 413) return res.status(413).json({ success: false, error: "Request too large" });
    if (err.status === 415) return res.status(415).json({ success: false, error: "Unsupported encoding" });
    if (err.status === 400 || err.name === "ValidationError" || err.name === "CastError") {
      return res.status(400).json({ success: false, error: "Invalid request" });
    }
    console.error("Request failed:", err.name);
    res.status(500).json({ success: false, error: "Internal server error" });
  });
  return app;
}

async function start() {
  const host = process.env.HOST || "127.0.0.1";
  if (!["127.0.0.1", "::1", "localhost"].includes(host)) {
    throw new Error("This unauthenticated demo must bind to loopback");
  }
  const port = Number(process.env.PORT || 4000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid port");
  const origins = process.env.CORS_ORIGINS?.split(",").map(x => x.trim()).filter(Boolean);
  await connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/cinema");
  const server = createApp({ origins }).listen(port, host, () => console.log("Movie API listening on loopback"));
  server.on("error", async () => {
    await require("mongoose").disconnect();
    process.exitCode = 1;
  });
}

if (require.main === module) start().catch(err => {
  console.error("Startup failed:", err.name);
  process.exitCode = 1;
});
module.exports = { createApp };
