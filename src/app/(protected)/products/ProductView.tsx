"use client";

import React, { useState, useEffect, useActionState, startTransition } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import {
  createProductAction,
  updateProductAction,
  toggleProductStatusAction,
} from "@/app/(protected)/actions";

interface Category {
  id: string;
  name: string;
}

interface Supplier {
  id: string;
  name: string;
}

interface Product {
  id: string;
  barcode: string | null;
  name: string;
  variant: string | null;
  categoryId: string;
  category: { name: string };
  supplierId: string;
  supplier: { name: string };
  unitCost: number;
  sellingPrice: number;
  safetyStock: number;
  active: boolean;
}

interface ProductViewProps {
  products: Product[];
  categories: Category[];
  suppliers: Supplier[];
}

export default function ProductView({
  products,
  categories,
  suppliers,
}: ProductViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Search & Filter state synced with URL
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [selectedSupplier, setSelectedSupplier] = useState(searchParams.get("supplier") || "all");
  const [selectedStatus, setSelectedStatus] = useState(searchParams.get("status") || "active");

  // Drawer states
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form actions using useActionState
  const actionToRun = editingProduct
    ? updateProductAction.bind(null, editingProduct.id)
    : createProductAction;

  const [formState, formAction, isPending] = useActionState(actionToRun, null);

  // Watch form success to close drawer and refresh
  useEffect(() => {
    if (formState?.success) {
      setIsDrawerOpen(false);
      setEditingProduct(null);
      router.refresh();
    }
  }, [formState, router]);

  // Handle filter changes
  const applyFilters = (filters: {
    q?: string;
    category?: string;
    supplier?: string;
    status?: string;
  }) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (filters.q !== undefined) {
      if (filters.q) params.set("q", filters.q);
      else params.delete("q");
    }
    if (filters.category !== undefined) {
      if (filters.category !== "all") params.set("category", filters.category);
      else params.delete("category");
    }
    if (filters.supplier !== undefined) {
      if (filters.supplier !== "all") params.set("supplier", filters.supplier);
      else params.delete("supplier");
    }
    if (filters.status !== undefined) {
      if (filters.status !== "active") params.set("status", filters.status);
      else params.delete("status");
    }

    router.push(`${pathname}?${params.toString()}`);
  };

  // Debounce query search triggers
  useEffect(() => {
    const timer = setTimeout(() => {
      applyFilters({ q: searchQuery });
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setIsDrawerOpen(true);
  };

  const handleToggleActive = async (id: string, currentStatus: boolean) => {
    const res = await toggleProductStatusAction(id, !currentStatus);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || "Failed to update product status");
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Title & Add Button */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Product Registry
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage pharmaceutical catalog, barcodes, pricing, and safety stock levels.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/10 transition-all hover:bg-emerald-700 active:scale-[0.98] cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-5 w-5"
          >
            <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
          </svg>
          Add Product
        </button>
      </div>

      {/* Filter Controls Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 p-4 rounded-2xl shadow-sm">
        {/* Search Query */}
        <div className="relative col-span-1 sm:col-span-1">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400"
          >
            <path
              fillRule="evenodd"
              d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
              clipRule="evenodd"
            />
          </svg>
          <input
            type="text"
            placeholder="Search by name, variant, barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200/80 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:bg-zinc-950 dark:border-zinc-800 transition-colors"
          />
        </div>

        {/* Category Filter */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              applyFilters({ category: e.target.value });
            }}
            className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-200/80 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:bg-zinc-950 dark:border-zinc-800 transition-colors"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Supplier Filter */}
        <div>
          <select
            value={selectedSupplier}
            onChange={(e) => {
              setSelectedSupplier(e.target.value);
              applyFilters({ supplier: e.target.value });
            }}
            className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-200/80 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:bg-zinc-950 dark:border-zinc-800 transition-colors"
          >
            <option value="all">All Suppliers</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              applyFilters({ status: e.target.value });
            }}
            className="w-full px-3 py-2 text-sm bg-zinc-50 border border-zinc-200/80 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:bg-zinc-950 dark:border-zinc-800 transition-colors"
          >
            <option value="active">Active Products</option>
            <option value="archived">Archived Products</option>
            <option value="all">All Products</option>
          </select>
        </div>
      </div>

      {/* Product Table View */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                <th className="py-4 px-6">Barcode / ID</th>
                <th className="py-4 px-6">Name / Variant</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">Supplier</th>
                <th className="py-4 px-6 text-right">Unit Cost</th>
                <th className="py-4 px-6 text-right">Selling Price</th>
                <th className="py-4 px-6 text-right">Markup / Margin</th>
                <th className="py-4 px-6 text-center">Safety Stock</th>
                <th className="py-4 px-6 text-center">Status</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850 text-sm text-zinc-700 dark:text-zinc-300">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-zinc-400">
                    No products found matching filters.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const profit = product.sellingPrice - product.unitCost;
                  const marginPercent = product.sellingPrice > 0
                    ? (profit / product.sellingPrice) * 100
                    : 0;

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors"
                    >
                      <td className="py-4 px-6 font-mono text-xs text-zinc-500">
                        {product.barcode || "No Barcode"}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                            {product.name}
                          </span>
                          {product.variant && (
                            <span className="text-xs text-zinc-400 mt-0.5">
                              {product.variant}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">{product.category.name}</td>
                      <td className="py-4 px-6">{product.supplier.name}</td>
                      <td className="py-4 px-6 text-right font-mono">
                        ₱{product.unitCost.toFixed(2)}
                      </td>
                      <td className="py-4 px-6 text-right font-mono text-zinc-950 dark:text-zinc-50 font-medium">
                        ₱{product.sellingPrice.toFixed(2)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex flex-col items-end">
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold font-mono text-xs">
                            +₱{profit.toFixed(2)}
                          </span>
                          <span className="text-zinc-400 text-xs">
                            ({marginPercent.toFixed(0)}%)
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center font-mono">
                        {product.safetyStock}
                      </td>
                      <td className="py-4 px-6 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.active
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400"
                              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                          }`}
                        >
                          {product.active ? "Active" : "Archived"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2.5">
                          <button
                            onClick={() => handleOpenEdit(product)}
                            className="text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400 font-semibold text-xs cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() =>
                              handleToggleActive(product.id, product.active)
                            }
                            className="text-zinc-400 hover:text-rose-600 dark:hover:text-rose-400 font-medium text-xs cursor-pointer"
                          >
                            {product.active ? "Archive" : "Unarchive"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slide-over Drawer for Add / Edit */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsDrawerOpen(false)} />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white dark:bg-zinc-900 shadow-2xl flex flex-col justify-between border-l border-zinc-200 dark:border-zinc-800 animate-in slide-in-from-right duration-300">
              {/* Drawer Content */}
              <div className="flex-1 py-6 px-6 overflow-y-auto">
                <div className="flex items-center justify-between pb-6 border-b border-zinc-150 dark:border-zinc-800">
                  <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                    {editingProduct ? "Edit Product Details" : "Register New Product"}
                  </h2>
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="h-6 w-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18 18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                {/* Form State Error Alerts */}
                {formState?.error && (
                  <div className="mt-4 flex gap-2 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-5 w-5 flex-shrink-0"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22Z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <div>{formState.error}</div>
                  </div>
                )}

                {/* Form Fields */}
                <form action={formAction} id="productForm" className="mt-6 flex flex-col gap-5">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Barcode
                    </label>
                    <input
                      name="barcode"
                      type="text"
                      placeholder="e.g. 480123456789"
                      defaultValue={editingProduct?.barcode || ""}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Product Name *
                    </label>
                    <input
                      name="name"
                      type="text"
                      required
                      placeholder="e.g. Paracetamol"
                      defaultValue={editingProduct?.name || ""}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Variant / Strength
                    </label>
                    <input
                      name="variant"
                      type="text"
                      placeholder="e.g. 500mg tablet"
                      defaultValue={editingProduct?.variant || ""}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Category *
                    </label>
                    <select
                      name="categoryId"
                      required
                      defaultValue={editingProduct?.categoryId || ""}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <option value="" disabled>Select Category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Default Supplier *
                    </label>
                    <select
                      name="supplierId"
                      required
                      defaultValue={editingProduct?.supplierId || ""}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      <option value="" disabled>Select Supplier</option>
                      {suppliers.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        Unit Cost (₱) *
                      </label>
                      <input
                        name="unitCost"
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        defaultValue={editingProduct?.unitCost || ""}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                        Selling Price (₱) *
                      </label>
                      <input
                        name="sellingPrice"
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        placeholder="0.00"
                        defaultValue={editingProduct?.sellingPrice || ""}
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                      Safety Stock Threshold *
                    </label>
                    <input
                      name="safetyStock"
                      type="number"
                      min="0"
                      required
                      placeholder="e.g. 50"
                      defaultValue={editingProduct?.safetyStock ?? 50}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                    />
                  </div>
                </form>
              </div>

              {/* Drawer Footer Actions */}
              <div className="border-t border-zinc-150 dark:border-zinc-800 p-6 bg-zinc-50 dark:bg-zinc-900/50 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsDrawerOpen(false)}
                  className="rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  form="productForm"
                  disabled={isPending}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isPending ? "Saving..." : "Save Product"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
