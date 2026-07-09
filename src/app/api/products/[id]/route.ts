import { NextRequest } from "next/server";
import { errorResponse, json, parseProductInput, safeJson } from "@/server/api";
import { getDb, productsCollection, serializeProduct, toObjectId } from "@/server/db";

export const runtime = "nodejs";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const _id = toObjectId(id);
  if (!_id) {
    return errorResponse("Invalid product id.", 400);
  }

  const db = await getDb();
  const product = await productsCollection(db).findOne({ _id });
  if (!product) {
    return errorResponse("Product not found.", 404);
  }

  return json({ product: serializeProduct(product) });
}

export async function PUT(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const _id = toObjectId(id);
  if (!_id) {
    return errorResponse("Invalid product id.", 400);
  }

  const parsed = parseProductInput(await safeJson(request));
  if (!parsed.ok) {
    return errorResponse(parsed.message, 400);
  }

  const db = await getDb();
  const product = await productsCollection(db).findOneAndUpdate(
    { _id },
    { $set: { ...parsed.input, updatedAt: new Date() } },
    { returnDocument: "after" }
  );

  if (!product) {
    return errorResponse("Product not found.", 404);
  }

  return json({ product: serializeProduct(product) });
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const _id = toObjectId(id);
  if (!_id) {
    return errorResponse("Invalid product id.", 400);
  }

  const db = await getDb();
  const result = await productsCollection(db).deleteOne({ _id });
  if (result.deletedCount === 0) {
    return errorResponse("Product not found.", 404);
  }

  return json({ message: "Product deleted." });
}
