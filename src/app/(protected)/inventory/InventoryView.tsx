"use client";

import React, { useState } from "react";

interface ProductSummary {
  id: string;
  name: string;
  variant: string | null;
  categoryName: string;
  supplierName: string;
  unitCost: number;
  safetyStock: number;
  currentStock: number;
  totalValue: number;
}

interface LotDetail {
  id: string;
  productId: string;
  productName: string;
  productVariant: string | null;
  lotNumber: string;
  receivedDate: string;
  expiryDate: string;
  qtyReceived: number;
  qtyRemaining: number;
  status: string;
  safetyStock: number;
}

interface InventoryViewProps {
  summaries: ProductSummary[];
  lots: LotDetail[];
}

export default function InventoryView({ summaries, lots }: InventoryViewProps) {
  const [activeTab, setActiveTab] = useState<"summary" | "lots">("summary");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSummaries = summaries.filter((s) => {
    const query = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(query) ||
      (s.variant && s.variant.toLowerCase().includes(query)) ||
      s.categoryName.toLowerCase().includes(query) ||
      s.supplierName.toLowerCase().includes(query)
    );
  });

  const filteredLots = lots.filter((l) => {
    const query = searchQuery.toLowerCase();
    return (
      l.productName.toLowerCase().includes(query) ||
      (l.productVariant && l.productVariant.toLowerCase().includes(query)) ||
      l.lotNumber.toLowerCase().includes(query)
    );
  });

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Inventory Ledger & Batches
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Audit overall stock levels, remaining quantities, and batch expiration dates.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900 self-start">
          <button
            onClick={() => setActiveTab("summary")}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "summary"
                ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            Stock Summary
          </button>
          <button
            onClick={() => setActiveTab("lots")}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === "lots"
                ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-800 dark:text-white"
                : "text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300"
            }`}
          >
            Active Lots Tracker
          </button>
        </div>
      </div>

      {/* Search Bar Panel */}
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
          placeholder={
            activeTab === "summary"
              ? "Search summary by name, category, supplier..."
              : "Search active lots by product name, batch number..."
          }
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 text-sm bg-zinc-50 border border-zinc-200/80 rounded-xl focus:outline-none focus:border-emerald-500 focus:bg-white dark:bg-zinc-950 dark:border-zinc-800 transition-colors"
        />
      </div>

      {/* Tabs Views */}
      {activeTab === "summary" ? (
        /* TAB 1: STOCK SUMMARY TABLE */
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Product / Variant</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Supplier</th>
                  <th className="py-4 px-6 text-center">Safety Stock</th>
                  <th className="py-4 px-6 text-center">Current Stock</th>
                  <th className="py-4 px-6 text-right">Unit Cost</th>
                  <th className="py-4 px-6 text-right">Total Valuation</th>
                  <th className="py-4 px-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850 text-sm text-zinc-700 dark:text-zinc-300">
                {filteredSummaries.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-zinc-400">
                      No stock summaries found.
                    </td>
                  </tr>
                ) : (
                  filteredSummaries.map((summary) => {
                    const isOutOfStock = summary.currentStock === 0;
                    const isLowStock = summary.currentStock < summary.safetyStock;

                    let statusBadge = (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 px-2.5 py-0.5 text-xs font-semibold">
                        In Stock
                      </span>
                    );
                    if (isOutOfStock) {
                      statusBadge = (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400 px-2.5 py-0.5 text-xs font-semibold">
                          Out of Stock
                        </span>
                      );
                    } else if (isLowStock) {
                      statusBadge = (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 px-2.5 py-0.5 text-xs font-semibold animate-pulse">
                          Low Stock
                        </span>
                      );
                    }

                    return (
                      <tr
                        key={summary.id}
                        className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors"
                      >
                        <td className="py-4 px-6">
                          <div className="flex flex-col">
                            <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                              {summary.name}
                            </span>
                            {summary.variant && (
                              <span className="text-xs text-zinc-400 mt-0.5">
                                {summary.variant}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">{summary.categoryName}</td>
                        <td className="py-4 px-6">{summary.supplierName}</td>
                        <td className="py-4 px-6 text-center font-mono">
                          {summary.safetyStock}
                        </td>
                        <td className="py-4 px-6 text-center font-semibold font-mono">
                          {summary.currentStock}
                        </td>
                        <td className="py-4 px-6 text-right font-mono text-xs text-zinc-500">
                          ₱{summary.unitCost.toFixed(2)}
                        </td>
                        <td className="py-4 px-6 text-right font-semibold font-mono text-zinc-900 dark:text-zinc-100">
                          ₱{summary.totalValue.toFixed(2)}
                        </td>
                        <td className="py-4 px-6 text-center">{statusBadge}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* TAB 2: ACTIVE LOTS TRACKER */
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Product Batch</th>
                  <th className="py-4 px-6">Lot Number</th>
                  <th className="py-4 px-6 text-center">Received Date</th>
                  <th className="py-4 px-6 text-center">Expiry Date</th>
                  <th className="py-4 px-6 text-center">Initial Qty</th>
                  <th className="py-4 px-6 text-center">Remaining Qty</th>
                  <th className="py-4 px-6 text-center">Batch Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850 text-sm text-zinc-700 dark:text-zinc-300">
                {filteredLots.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-zinc-400">
                      No active lots found.
                    </td>
                  </tr>
                ) : (
                  filteredLots.map((lot) => {
                    let statusBadgeClass =
                      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400";
                    let statusLabel = lot.status;

                    if (lot.status === "EXPIRED") {
                      statusBadgeClass =
                        "bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:text-rose-400";
                    } else if (lot.status === "EXPIRING") {
                      statusBadgeClass =
                        "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 animate-pulse";
                      statusLabel = "Expiring Soon";
                    } else if (lot.status === "LOW") {
                      statusBadgeClass =
                        "bg-orange-50 text-orange-700 dark:bg-orange-950/20 dark:text-orange-400";
                      statusLabel = "Low Quantity";
                    } else if (lot.status === "OUT") {
                      statusBadgeClass =
                        "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400";
                    }

                    return (
                      <tr
                        key={lot.id}
                        className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors"
                      >
                        <td className="py-4 px-6">
                          <div className="flex flex-col">
                            <span className="font-semibold text-zinc-950 dark:text-zinc-50">
                              {lot.productName}
                            </span>
                            {lot.productVariant && (
                              <span className="text-xs text-zinc-400 mt-0.5">
                                {lot.productVariant}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6 font-mono font-bold text-zinc-900 dark:text-zinc-100">
                          {lot.lotNumber}
                        </td>
                        <td className="py-4 px-6 text-center font-mono text-xs text-zinc-500">
                          {new Date(lot.receivedDate).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-center font-mono font-semibold">
                          {new Date(lot.expiryDate).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-center font-mono text-zinc-500 text-xs">
                          {lot.qtyReceived}
                        </td>
                        <td className="py-4 px-6 text-center font-mono font-bold text-zinc-900 dark:text-zinc-100">
                          {lot.qtyRemaining}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadgeClass}`}
                          >
                            {statusLabel}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
