// Data layer. Uses MongoDB when MONGODB_URI is set, otherwise a local JSON file
// (data/db.json) so the project runs without any setup.
import { promises as fs } from "fs";
import path from "path";
import seed from "../../data/seed.json";

const DB_FILE = path.join(process.cwd(), "data", "db.json");

const initialData = () => ({
  categories: seed.categories.map((c) => ({ id: c.key, ...c })),
  products: structuredClone(seed.products),
  queries: [],
});

export class StoreError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

/* ---------- MongoDB ---------- */
async function connectMongo() {
  const { MongoClient } = await import("mongodb");
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "bercgroup");

  // Copy the seed data in once. A marker stops deleted products from coming back.
  if (!(await db.collection("meta").findOne({ _id: "seeded" }))) {
    const data = initialData();
    for (const name of ["categories", "products"]) {
      await db.collection(name).createIndex({ id: 1 }, { unique: true });
      await db.collection(name).bulkWrite(
        data[name].map((doc) => ({
          updateOne: { filter: { id: doc.id }, update: { $setOnInsert: doc }, upsert: true },
        }))
      );
    }
    await db.collection("meta").updateOne({ _id: "seeded" }, { $set: { at: new Date() } }, { upsert: true });
  }
  return db;
}

function mongo() {
  globalThis._bercMongo ??= connectMongo().catch((err) => {
    globalThis._bercMongo = undefined;
    throw err;
  });
  return globalThis._bercMongo;
}

const noId = { projection: { _id: 0 } };

const mongoStore = {
  async list(col) {
    return (await mongo()).collection(col).find({}, noId).toArray();
  },
  async insert(col, doc) {
    await (await mongo()).collection(col).insertOne({ ...doc });
    return doc;
  },
  async update(col, id, patch) {
    return (await mongo())
      .collection(col)
      .findOneAndUpdate({ id }, { $set: patch }, { returnDocument: "after", ...noId });
  },
  async remove(col, id) {
    const res = await (await mongo()).collection(col).deleteOne({ id });
    return res.deletedCount > 0;
  },
};

/* ---------- JSON file (local development) ---------- */
async function readFile() {
  try {
    return JSON.parse(await fs.readFile(DB_FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return initialData();
    throw err;
  }
}

// Writes run one after another so two requests cannot overwrite each other.
let queue = Promise.resolve();
function mutate(fn) {
  if (process.env.VERCEL) {
    return Promise.reject(new StoreError("Database connected nahi hai. Vercel me MONGODB_URI set karein.", 503));
  }
  const run = queue.then(async () => {
    const data = await readFile();
    const result = fn(data);
    await fs.writeFile(`${DB_FILE}.tmp`, JSON.stringify(data, null, 2));
    await fs.rename(`${DB_FILE}.tmp`, DB_FILE);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

const fileStore = {
  async list(col) {
    return (await readFile())[col];
  },
  insert(col, doc) {
    return mutate((data) => {
      data[col].push(doc);
      return doc;
    });
  },
  update(col, id, patch) {
    return mutate((data) => {
      const item = data[col].find((d) => d.id === id);
      if (!item) return null;
      return Object.assign(item, patch);
    });
  },
  remove(col, id) {
    return mutate((data) => {
      const before = data[col].length;
      data[col] = data[col].filter((d) => d.id !== id);
      return data[col].length < before;
    });
  },
};

export const store = process.env.MONGODB_URI ? mongoStore : fileStore;
export const usingDatabase = Boolean(process.env.MONGODB_URI);

export async function getProducts({ includeHidden = false } = {}) {
  const products = await store.list("products");
  return products.filter((p) => includeHidden || p.active !== false).sort((a, b) => a.id - b.id);
}

export async function getCategories() {
  const categories = await store.list("categories");
  return categories.sort((a, b) => a.order - b.order);
}

export async function getQueries() {
  const queries = await store.list("queries");
  return queries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
