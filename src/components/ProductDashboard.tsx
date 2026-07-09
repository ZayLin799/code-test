"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from "@/service/api";
import type { Product, ProductInput } from "@/types";

type FormState = {
  name: string;
  price: string;
  description: string;
};

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; product: Product }
  | { mode: "view"; product: Product }
  | null;

const emptyForm: FormState = {
  name: "",
  price: "",
  description: "",
};

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatDateTime(value: string) {
  const date = new Date(value);
  const pad = (part: number) => String(part).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export default function ProductDashboard() {
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<ModalState>(null);
  const [form, setForm] = useState<FormState>(emptyForm);

  const productsQuery = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const refreshProducts = () =>
    queryClient.invalidateQueries({ queryKey: ["products"] });

  const saveMutation = useMutation({
    mutationFn: (input: ProductInput) =>
      modal?.mode === "edit"
        ? updateProduct(modal.product.id, input)
        : createProduct(input),
    onSuccess: async (product) => {
      toast.success(modal?.mode === "edit" ? `Updated "${product.name}".` : `Added "${product.name}".`);
      closeModal();
      await refreshProducts();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (productId: string) => deleteProduct(productId),
    onSuccess: async () => {
      toast.success("Product deleted.");
      await refreshProducts();
    },
  });

  const openCreate = () => {
    setForm(emptyForm);
    setModal({ mode: "create" });
  };

  const openEdit = (product: Product) => {
    setForm({
      name: product.name,
      price: String(product.price),
      description: product.description,
    });
    setModal({ mode: "edit", product });
  };

  const closeModal = () => {
    setModal(null);
    setForm(emptyForm);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveMutation.mutate({
      name: form.name,
      price: Number(form.price),
      description: form.description,
    });
  };

  const handleDelete = (product: Product) => {
    if (window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      deleteMutation.mutate(product.id);
    }
  };

  const products = productsQuery.data ?? [];

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
          <div>
            <h1 className="page-title">QHRM</h1>
            <p className="page-subtitle">Product management</p>
          </div>
          <span className="session-label">
            {productsQuery.isLoading ? "Loading…" : `${products.length} products`}
          </span>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
        <section className="panel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-heading">Products</h2>
            <button className="primary-button" type="button" onClick={openCreate}>
              Add Product
            </button>
          </div>

          <div className="table-wrap mt-4">
            <table className="data-table">
              <thead>
                <tr>
                  <th>SN</th>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Description</th>
                  <th>Created</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {productsQuery.isLoading && (
                  <tr>
                    <td colSpan={6}>Loading products…</td>
                  </tr>
                )}
                {productsQuery.isError && (
                  <tr>
                    <td colSpan={6}>Could not load products. Check the database connection.</td>
                  </tr>
                )}
                {!productsQuery.isLoading && !productsQuery.isError && products.length === 0 && (
                  <tr>
                    <td colSpan={6}>No products yet. Click “Add Product” to create one.</td>
                  </tr>
                )}
                {products.map((product, index) => (
                  <tr key={product.id}>
                    <td>{index + 1}</td>
                    <td className="font-semibold">{product.name}</td>
                    <td>{priceFormatter.format(product.price)}</td>
                    <td>{product.description || "—"}</td>
                    <td>{formatDateTime(product.createdAt)}</td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="secondary-button action-button"
                          type="button"
                          onClick={() => setModal({ mode: "view", product })}
                        >
                          View
                        </button>
                        <button
                          className="primary-button action-button"
                          type="button"
                          onClick={() => openEdit(product)}
                        >
                          Edit
                        </button>
                        <button
                          className="danger-button action-button"
                          type="button"
                          onClick={() => handleDelete(product)}
                          disabled={deleteMutation.isPending}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {modal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            {modal.mode === "view" ? (
              <>
                <h2 className="section-heading">Product details</h2>
                <dl className="detail-list">
                  <div>
                    <dt>Name</dt>
                    <dd>{modal.product.name}</dd>
                  </div>
                  <div>
                    <dt>Price</dt>
                    <dd>{priceFormatter.format(modal.product.price)}</dd>
                  </div>
                  <div>
                    <dt>Description</dt>
                    <dd>{modal.product.description || "—"}</dd>
                  </div>
                  <div>
                    <dt>Created</dt>
                    <dd>{formatDateTime(modal.product.createdAt)}</dd>
                  </div>
                  <div>
                    <dt>Last updated</dt>
                    <dd>{formatDateTime(modal.product.updatedAt)}</dd>
                  </div>
                </dl>
                <div className="flex justify-end">
                  <button className="secondary-button" type="button" onClick={closeModal}>
                    Close
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="section-heading">
                  {modal.mode === "edit" ? `Edit product: ${modal.product.name}` : "Add a product"}
                </h2>
                <form className="mt-4 grid gap-4" onSubmit={handleSubmit}>
                  <label className="field">
                    <span>Name</span>
                    <input
                      required
                      autoFocus
                      value={form.name}
                      onChange={(event) => setForm({ ...form, name: event.target.value })}
                      placeholder="e.g. Wireless Keyboard"
                    />
                  </label>
                  <label className="field">
                    <span>Price (USD)</span>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(event) => setForm({ ...form, price: event.target.value })}
                      placeholder="e.g. 49.99"
                    />
                  </label>
                  <label className="field">
                    <span>Description</span>
                    <textarea
                      rows={4}
                      value={form.description}
                      onChange={(event) => setForm({ ...form, description: event.target.value })}
                      placeholder="Optional short description"
                    />
                  </label>
                  <div className="flex flex-wrap justify-end gap-3">
                    <button className="secondary-button" type="button" onClick={closeModal}>
                      Cancel
                    </button>
                    <button className="primary-button" type="submit" disabled={saveMutation.isPending}>
                      {modal.mode === "edit" ? "Save changes" : "Add product"}
                    </button>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
