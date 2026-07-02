import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { connectDb, createUser, findUserByEmail, findUserById } from "./db.js";
import { scanWebsite } from "./scanner.js";

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  console.error("Missing JWT_SECRET in .env file. Copy .env.example to .env and set a secret.");
  process.exit(1);
}

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Not authenticated." });
  }

  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET);
    const user = await findUserById(payload.userId);
    if (!user) return res.status(401).json({ error: "User not found." });
    req.user = {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt instanceof Date
        ? user.createdAt.toISOString()
        : user.createdAt,
    };
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired session." });
  }
}

function signToken(userId) {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
}

app.post("/api/auth/signup", async (req, res) => {
  const { email, password } = req.body;

  console.log("[auth] signup attempt:", { email });

  if (!email?.trim() || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Please enter a valid email address." });
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({
    id: randomUUID(),
    email: email.trim(),
    passwordHash,
    createdAt: new Date().toISOString(),
  });

  const token = signToken(user.id);
  res.status(201).json({ token, user });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  console.log("[auth] login attempt:", { email });

  if (!email?.trim() || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = signToken(user.id);
  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt instanceof Date
        ? user.createdAt.toISOString()
        : user.createdAt,
    },
  });
});

app.get("/api/auth/me", authMiddleware, (req, res) => {
  console.log("[auth] /me for user:", req.user?.email);
  res.json({ user: req.user });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, database: "mongodb" });
});

app.post("/api/scanner/scan", scanWebsite);

async function start() {
  try {
    await connectDb();
    app.listen(PORT, () => {
      console.log(`Pehra API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

start();
