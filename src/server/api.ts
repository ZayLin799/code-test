import { NextRequest, NextResponse } from "next/server";
import type { ProductInput } from "@/types";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status });
}

export function errorResponse(message: string, status: number) {
  return json({ message }, status);
}

export async function safeJson(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export type ParsedProductInput =
  | { ok: true; input: ProductInput }
  | { ok: false; message: string };

export function parseProductInput(body: unknown): ParsedProductInput {
  const candidate = body as {
    name?: unknown;
    price?: unknown;
    description?: unknown;
  } | null;

  const name = typeof candidate?.name === "string" ? candidate.name.trim() : "";
  if (!name) {
    return { ok: false, message: "Product name is required." };
  }

  const price = Number(candidate?.price);
  if (!Number.isFinite(price) || price < 0) {
    return { ok: false, message: "Price must be a number of 0 or more." };
  }

  const description =
    typeof candidate?.description === "string" ? candidate.description.trim() : "";

  return { ok: true, input: { name, price, description } };
}
