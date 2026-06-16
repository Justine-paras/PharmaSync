"use client";

import React, { useState, useEffect, useActionState } from "react";
import { useRouter } from "next/navigation";
import { createSupplierAction, updateSupplierAction } from "@/app/(protected)/actions";

interface Supplier {
  id: string;
  name: string;
  contact: string | null;
  email: string | null;
  leadTimeDays: number;
}

interface SupplierViewProps {
  suppliers: Supplier[];
}

export default function SupplierView({ suppliers }: SupplierViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const actionToRun = editingSupplier
    ? updateSupplierAction.bind(null, editingSupplier.id)
    : createSupplierAction;

  const [formState, formAction, isPending] = useActionState(actionToRun, null);

  useEffect(() => {
    if (formState?.success) {
      setIsModalOpen(false);
      setEditingSupplier(null);
      router.refresh();
    }
  }, [formState, router]);

  const handleOpenCreate = () => {
    setEditingSupplier(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setIsModalOpen(true);
  };

  const filteredSuppliers = suppliers.filter((s) => {
    const query = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(query) ||
      (s.contact && s.contact.toLowerCase().includes(query)) ||
      (s.email && s.email.toLowerCase().includes(query))
    );
  });

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Suppliers Registry
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage vendor profiles, contact information, and delivery lead times.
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
          Add Supplier
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 p-3 rounded-2xl shadow-sm">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400"
        >
          <path
            fillRule="evenodd"
            d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
            clipRule="evenodd"
          />
        </svg>
        <input
          type="text"
          placeholder="Search suppliers by name, contact, or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200/80 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:bg-zinc-950 dark:border-zinc-800 transition-colors"
        />
      </div>

      {/* Supplier Table */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                <th className="py-4 px-6">Supplier Name</th>
                <th className="py-4 px-6">Contact Representative</th>
                <th className="py-4 px-6">Email Address</th>
                <th className="py-4 px-6 text-center">Lead Time Days</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850 text-sm text-zinc-700 dark:text-zinc-300">
              {filteredSuppliers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-zinc-400">
                    No suppliers found.
                  </td>
                </tr>
              ) : (
                filteredSuppliers.map((supplier) => (
                  <tr
                    key={supplier.id}
                    className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors"
                  >
                    <td className="py-4 px-6 font-semibold text-zinc-950 dark:text-zinc-50">
                      {supplier.name}
                    </td>
                    <td className="py-4 px-6">
                      {supplier.contact || (
                        <span className="text-zinc-400 italic text-xs">None</span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                      {supplier.email || (
                        <span className="text-zinc-400 italic text-xs">None</span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-center font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                      {supplier.leadTimeDays} days
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleOpenEdit(supplier)}
                        className="text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400 font-semibold text-xs cursor-pointer"
                      >
                        Edit Profile
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsModalOpen(false)}
          />

          <div className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="p-6 border-b border-zinc-150 dark:border-zinc-800 flex items-center justify-between">
              <h2 className="text-lg font-bold text-zinc-950 dark:text-zinc-50">
                {editingSupplier ? "Edit Supplier Profile" : "Register Supplier"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            </div>

            {/* Error Message */}
            {formState?.error && (
              <div className="mx-6 mt-4 flex gap-2 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400">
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
            <form action={formAction} id="supplierForm" className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Supplier Name *
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. United Laboratories, Inc."
                  defaultValue={editingSupplier?.name || ""}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Contact Person / Representative
                </label>
                <input
                  name="contact"
                  type="text"
                  placeholder="e.g. John Doe"
                  defaultValue={editingSupplier?.contact || ""}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Email Address
                </label>
                <input
                  name="email"
                  type="email"
                  placeholder="e.g. orders@unilab.com"
                  defaultValue={editingSupplier?.email || ""}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Delivery Lead Time (Days)
                </label>
                <input
                  name="leadTimeDays"
                  type="number"
                  min="0"
                  placeholder="7"
                  defaultValue={editingSupplier?.leadTimeDays ?? 7}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
            </form>

            {/* Actions */}
            <div className="border-t border-zinc-150 dark:border-zinc-800 p-6 bg-zinc-50 dark:bg-zinc-900/50 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="supplierForm"
                disabled={isPending}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {isPending ? "Saving..." : "Save Supplier"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
