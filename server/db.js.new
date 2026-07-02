import { MongoClient } from "mongodb";
import { readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const DATA_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "data", "users.json");

let mode = "mongo"; // 'mongo' or 'file'
let client;
let db;
let users; // Mongo Collection or array for file mode

async function loadFileUsers() {
  try {
    const raw = await readFile(DATA_FILE, "utf-8");
    const arr = JSON.parse(raw || "[]");
    return arr;
  } catch (err) {
    return [];
  }
}

async function persistFileUsers(arr) {
  await writeFile(DATA_FILE, JSON.stringify(arr, null, 2), "utf-8");
}

function buildMongoUri() {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;

  const user = process.env.MONGODB_USER;
  const password = process.env.MONGODB_PASSWORD;
  const host = process.env.MONGODB_HOST;

  if (!user || !password || !host) {
    return null;
  }

  if (host.includes("xxxxx") || host.includes("REPLACE")) {
    return null;
  }

  const encodedUser = encodeURIComponent(user);
  const encodedPassword = encodeURIComponent(password);
  return `mongodb+srv://${encodedUser}:${encodedPassword}@${host}/?retryWrites=true&w=majority`;
}

const MONGODB_URI = buildMongoUri();
const DB_NAME = process.env.MONGODB_DB_NAME || "pehra";

export async function connectDb() {
  if (db || users) return { mode };

  if (MONGODB_URI) {
    try {
      client = new MongoClient(MONGODB_URI);
      await client.connect();
      db = client.db(DB_NAME);
      users = db.collection("users");
      await users.createIndex({ email: 1 }, { unique: true });
      mode = "mongo";
      console.log(`Connected to MongoDB Atlas (${DB_NAME})`);
      return { mode };
    } catch (err) {
      console.error("MongoDB connection failed, falling back to local JSON store:", err.message);
    }
  } else {
    console.warn("MongoDB config not provided — using local JSON user store.");
  }

  // fallback to file-based users
  const arr = await loadFileUsers();
  users = arr;
  mode = "file";
  console.log("Using local JSON user store at", DATA_FILE);
  return { mode };
}

export async function findUserByEmail(email) {
  if (mode === "mongo") {
    return users.findOne({ email: email.toLowerCase() });
  }
  const e = email.toLowerCase();
  return users.find((u) => u.email === e) || null;
}

export async function findUserById(id) {
  if (mode === "mongo") {
    return users.findOne({ id });
  }
  return users.find((u) => u.id === id) || null;
}

export async function createUser({ id, email, passwordHash, createdAt }) {
  if (mode === "mongo") {
    const doc = {
      id,
      email: email.toLowerCase(),
      passwordHash,
      createdAt: new Date(createdAt),
    };
    await users.insertOne(doc);
    return {
      id: doc.id,
      email: doc.email,
      createdAt: doc.createdAt.toISOString(),
    };
  }

  const doc = {
    id,
    email: email.toLowerCase(),
    passwordHash,
    createdAt: new Date(createdAt).toISOString(),
  };
  users.push(doc);
  await persistFileUsers(users);
  return {
    id: doc.id,
    email: doc.email,
    createdAt: doc.createdAt,
  };
}

export async function closeDb() {
  if (client) {
    await client.close();
    client = null;
    db = null;
    users = null;
  }
}
