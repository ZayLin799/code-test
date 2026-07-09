import { NextRequest } from "next/server";
import { errorResponse, json, parseProductInput, safeJson } from "@/server/api";
import { getDb, productsCollection, serializeProduct } from "@/server/db";

export const runtime = "nodejs";

export async function GET() {
  const db = await getDb();
  const products = await productsCollection(db).find().sort({ createdAt: -1 }).toArray();

  return json({ products: products.map(serializeProduct) });
}

export async function POST(request: NextRequest) {
  const parsed = parseProductInput(await safeJson(request));
  if (!parsed.ok) {
    return errorResponse(parsed.message, 400);
  }

  const db = await getDb();
  const now = new Date();
  const document = { ...parsed.input, createdAt: now, updatedAt: now };
  const result = await productsCollection(db).insertOne(document);

  return json({ product: serializeProduct({ _id: result.insertedId, ...document }) }, 201);
}
