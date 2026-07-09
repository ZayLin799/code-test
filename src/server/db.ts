import { Db, MongoClient, ObjectId, type WithId } from "mongodb";
import type { Product } from "@/types";

function getUri() {
  const uri = process.env.DATABASE_URL;

  if (!uri) {
    throw new Error("DATABASE_URL is required");
  }

  return uri;
}

export type ProductDocument = {
  name: string;
  price: number;
  description: string;
  createdAt: Date;
  updatedAt: Date;
};

let client: MongoClient | undefined;
let db: Db | undefined;

export function toObjectId(id: string) {
  if (!ObjectId.isValid(id)) {
    return null;
  }

  return new ObjectId(id);
}

export async function getDb() {
  if (db) {
    return db;
  }

  client = new MongoClient(getUri());
  await client.connect();
  db = client.db();
  await ensureIndexes(db);
  return db;
}

export async function closeDb() {
  if (!client) {
    return;
  }

  await client.close();
  client = undefined;
  db = undefined;
}

export function productsCollection(database: Db) {
  return database.collection<ProductDocument>("products");
}

async function ensureIndexes(database: Db) {
  await productsCollection(database).createIndex({ name: 1 });
}

export function serializeProduct(product: WithId<ProductDocument>): Product {
  return {
    id: product._id.toString(),
    name: product.name,
    price: product.price,
    description: product.description,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}
