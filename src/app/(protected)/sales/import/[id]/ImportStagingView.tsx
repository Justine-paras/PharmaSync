"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { commitImportAction, cancelImportAction } from "../../actions";

interface ImportedRow {
  id: string;
  inv: string | null;
  product: string | null;
  variant: string | null;
  sellingMethod: string | null;
  note: string | null;
  customerName: string | null;
  price: any; // Decimal or number
  cost: any;
  qty: number | null;
  totalProductPrice: any;
  totalProductCost: any;
  margin: any;
  datetime: Date | null;
  status: "PENDING" | "SUCCESS" | "FAILED";
}

interface ProductItem {
  id: string;
  name: string;
  variant: string | null;
}

interface ImportRecord {
  id: string;
  sourceFile: string;
  importedAt: Date;
  status: "PENDING" | "SUCCESS" | "FAILED" | "PARTIAL";
  rowsTotal: number;
  rowsSuccess: number;
  rowsFailed: number;
  rows: ImportedRow[];
}

interface ImportStagingViewProps {
  importRecord: ImportRecord;
  products: ProductItem[];
}

export default function ImportStagingView({ importRecord, products }: ImportStagingViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useState("");
  const [rowStatusFilter, setRowStatusFilter] = useState("all");

  const productSet = new Set(
    products.map((p) => `${p.name.trim().toLowerCase()}|${(p.variant || "").trim().toLowerCase()}`)
  );

  const getRowError = (row: ImportedRow) => {
    if (!row.product) return "Product name is missing";
    const key = `${row.product.trim().toLowerCase()}|${(row.variant || "").trim().toLowerCase()}`;
    if (!productSet.has(key)) {
      return `Product "${row.product}"${row.variant ? ` (${row.variant})` : ""} not found in registry`;
    }
    if (row.qty === null || isNaN(row.qty) || row.qty <= 0) {
      return "Quantity must be a positive integer";
    }
    if (row.price === null || isNaN(Number(row.price)) || Number(row.price) < 0) {
      return "Price must be a non-negative number";
    }
    if (row.cost === null || isNaN(Number(row.cost)) || Number(row.cost) < 0) {
      return "Cost must be a non-negative number";
    }
    return null;
  };

  const handleCommit = () => {
    if (confirm("Are you sure you want to commit all valid staged sales rows to the database? Stock levels will be updated in FIFO order.")) {
      startTransition(async () => {
        const res = await commitImportAction(importRecord.id);
        if (res.success) {
          router.push("/sales");
          router.refresh();
        } else {
          alert(res.error || "Failed to commit import");
        }
      });
    }
  };

  const handleCancel = () => {
    if (confirm("Are you sure you want to discard this staging import? All staged rows will be deleted.")) {
      startTransition(async () => {
        const res = await cancelImportAction(importRecord.id);
        if (res.success) {
          router.push("/sales");
          router.refresh();
        } else {
          alert(res.error || "Failed to discard import");
        }
      });
    }
  };

  // Filter rows
  const filteredRows = importRecord.rows.filter((row) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      (row.product || "").toLowerCase().includes(query) ||
      (row.inv || "").toLowerCase().includes(query) ||
      (row.variant || "").toLowerCase().includes(query);

    const matchesStatus =
      rowStatusFilter === "all" ||
      (rowStatusFilter === "SUCCESS" && row.status === "SUCCESS") ||
      (rowStatusFilter === "FAILED" && row.status === "FAILED");

    return matchesSearch && matchesStatus;
  });

  // Calculate totals for valid rows
  const totalValue = importRecord.rows
    .filter((r) => r.status === "SUCCESS")
    .reduce((acc, curr) => acc + Number(curr.totalProductPrice || 0), 0);

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
        <Link href="/sales" className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
          Sales
        </Link>
        <span>/</span>
        <span className="text-zinc-900 dark:text-white">Import Staging</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Staging Review: {importRecord.sourceFile}
            </h1>
            {importRecord.status !== "PENDING" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                Committed ({importRecord.status})
              </span>
            )}
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Review matching status, prices, and quantities before committing transactions.
          </p>
        </div>

        {importRecord.status === "PENDING" && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleCancel}
              disabled={isPending}
              className="inline-flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer"
            >
              Discard Import
            </button>
            <button
              onClick={handleCommit}
              disabled={isPending || importRecord.rowsSuccess === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 dark:disabled:text-zinc-600 px-4 py-2.5 text-sm font-semibold shadow-md shadow-emerald-600/10 hover:shadow-emerald-500/20 disabled:shadow-none transition-all cursor-pointer"
            >
              {isPending ? "Processing..." : "Commit Valid Rows"}
            </button>
          </div>
        )}
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Matched Rows
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {importRecord.rowsSuccess}
            </span>
            <span className="text-sm text-zinc-400">/ {importRecord.rowsTotal} total rows</span>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Unresolved Matches
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span
              className={`text-2xl font-bold ${
                importRecord.rowsFailed > 0 ? "text-rose-600 dark:text-rose-400" : "text-zinc-500"
              }`}
            >
              {importRecord.rowsFailed}
            </span>
            <span className="text-sm text-zinc-400">require registry matching</span>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Staged Gross Sales Value
          </p>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold text-zinc-900 dark:text-white">
              ₱{totalValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-sm text-zinc-400">for matched items</span>
          </div>
        </div>
      </div>

      {/* Warnings & Notices */}
      {importRecord.rowsFailed > 0 && importRecord.status === "PENDING" && (
        <div className="rounded-2xl border border-rose-200/80 dark:border-rose-950/40 bg-rose-50/30 dark:bg-rose-950/10 p-4 flex gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-5 h-5 text-rose-600 dark:text-rose-400 mt-0.5 flex-shrink-0"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.008v.008H12v-.008Z"
            />
          </svg>
          <div>
            <h4 className="text-sm font-semibold text-rose-800 dark:text-rose-400">
              Unresolved Items will be Skipped
            </h4>
            <p className="text-xs text-rose-700 dark:text-rose-500 mt-1 leading-relaxed">
              There are {importRecord.rowsFailed} rows that could not be matched with products in your registry. If you commit this import, these {importRecord.rowsFailed} rows will be omitted and only the {importRecord.rowsSuccess} successfully matched rows will be logged.
            </p>
          </div>
        </div>
      )}

      {/* Table Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-850 p-4 rounded-2xl shadow-sm">
        <div className="flex-grow max-w-md relative">
          <input
            type="text"
            placeholder="Search by invoice or product name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-zinc-200 hover:border-zinc-300 focus:outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white transition-colors"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.602 10.602Z"
            />
          </svg>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
            Match Status:
          </label>
          <select
            value={rowStatusFilter}
            onChange={(e) => setRowStatusFilter(e.target.value)}
            className="text-sm rounded-xl border border-zinc-200 px-3 py-2 bg-white hover:border-zinc-300 focus:outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white transition-colors"
          >
            <option value="all">All Rows</option>
            <option value="SUCCESS">Matched Rows</option>
            <option value="FAILED">Unresolved Rows</option>
          </select>
        </div>
      </div>

      {/* Grid Table */}
      <div className="border border-zinc-200/80 dark:border-zinc-850 rounded-2xl bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200/80 dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Invoice
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Product Details
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500 text-center">
                  Qty
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500 text-right">
                  Price
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500 text-right">
                  Total Price
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Match Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-850">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-zinc-500">
                    No rows match current search or filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const errorMsg = getRowError(row);

                  return (
                    <tr key={row.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="px-6 py-4 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        {row.inv || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-sm text-zinc-900 dark:text-white">
                            {row.product || "Unknown Product"}
                          </span>
                          {row.variant && (
                            <span className="text-xs text-zinc-400 dark:text-zinc-500">
                              Variant: {row.variant}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
                        {row.qty ?? 0}
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-zinc-600 dark:text-zinc-400">
                        ₱{Number(row.price ?? 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                        ₱{Number(row.totalProductPrice ?? 0).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        {row.status === "SUCCESS" ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Matched
                          </span>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-200/30 w-fit">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                              Unresolved
                            </span>
                            {errorMsg && (
                              <span className="text-[10px] text-rose-500 font-medium max-w-xs leading-tight">
                                {errorMsg}
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
