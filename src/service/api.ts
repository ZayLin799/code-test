import axios from "axios";
import type { Product, ProductInput } from "@/types";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export async function fetchProducts() {
  const { data } = await api.get<{ products: Product[] }>("/products");
  return data.products;
}

export async function createProduct(payload: ProductInput) {
  const { data } = await api.post<{ product: Product }>("/products", payload);
  return data.product;
}

export async function updateProduct(productId: string, payload: ProductInput) {
  const { data } = await api.put<{ product: Product }>(`/products/${productId}`, payload);
  return data.product;
}

export async function deleteProduct(productId: string) {
  const { data } = await api.delete<{ message: string }>(`/products/${productId}`);
  return data;
}

export function getApiErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || error.message;
  }

  return error instanceof Error ? error.message : "An unexpected error occurred.";
}
