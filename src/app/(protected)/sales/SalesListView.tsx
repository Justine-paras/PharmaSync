"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import { cancelImportAction } from "./actions";

interface StagedRow {
  id: string;
  inv: string | null;
  product: string | null;
  status: string;
}

interface ImportItem {
  id: string;
  sourceFile: string;
  importedAt: Date;
  status: "PENDING" | "SUCCESS" | "FAILED" | "PARTIAL";
  rowsTotal: number;
  rowsSuccess: number;
  rowsFailed: number;
}

interface SalesListViewProps {
  imports: ImportItem[];
}

export default function SalesListView({ imports: initialImports }: SalesListViewProps) {
  const [imports, setImports] = useState<ImportItem[]>(initialImports);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isPending, startTransition] = useTransition();
  const [cancelingId, setCancelingId] = useState<string | null>(null);

  // Filter logic
  const filteredImports = imports.filter((item) => {
    const matchesSearch = item.sourceFile.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate aggregates
  const totalImports = imports.length;
  const pendingImports = imports.filter((i) => i.status === "PENDING").length;
  const totalRows = imports.reduce((acc, curr) => acc + curr.rowsTotal, 0);
  const successRows = imports.reduce((acc, curr) => acc + curr.rowsSuccess, 0);
  const successRate = totalRows > 0 ? Math.round((successRows / totalRows) * 100) : 0;

  const handleCancelImport = (id: string) => {
    if (confirm("Are you sure you want to discard this staging import? All staged rows will be deleted.")) {
      setCancelingId(id);
      startTransition(async () => {
        const res = await cancelImportAction(id);
        if (res.success) {
          setImports((prev) => prev.filter((item) => item.id !== id));
        } else {
          alert(res.error || "Failed to discard import");
        }
        setCancelingId(null);
      });
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Daily Sales Imports
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
            Manage daily sales transaction files and CSV exports uploaded from Peddlr.
          </p>
        </div>
        <Link
          href="/sales/import"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-sm font-semibold shadow-md shadow-emerald-600/10 hover:shadow-emerald-500/20 transition-all cursor-pointer"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            className="w-4 h-4"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Import CSV File
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Total Files Uploaded
              </p>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-0.5">
                {totalImports}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Pending Review
              </p>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-0.5">
                {pendingImports}
              </h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-850 bg-white dark:bg-zinc-900 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="w-5 h-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Row Match Rate
              </p>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-white mt-0.5">
                {successRate}%
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Options */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-850 p-4 rounded-2xl shadow-sm">
        <div className="flex-grow max-w-md relative">
          <input
            type="text"
            placeholder="Search by filename..."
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
            Status:
          </label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm rounded-xl border border-zinc-200 px-3 py-2 bg-white hover:border-zinc-300 focus:outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white transition-colors"
          >
            <option value="all">All Statuses</option>
            <option value="PENDING">Pending Review</option>
            <option value="SUCCESS">Fully Committed</option>
            <option value="PARTIAL">Partially Committed</option>
            <option value="FAILED">Import Failed</option>
          </select>
        </div>
      </div>

      {/* Main List */}
      <div className="border border-zinc-200/80 dark:border-zinc-850 rounded-2xl bg-white dark:bg-zinc-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200/80 dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900/50">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Source File
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Uploaded At
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500 text-center">
                  Matched Rows
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500 text-center">
                  Failed Rows
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Status
                </th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-zinc-500 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-850">
              {filteredImports.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-zinc-500">
                    No matching imports found. Try uploading a daily Peddlr sales export.
                  </td>
                </tr>
              ) : (
                filteredImports.map((item) => {
                  const statusColors = {
                    PENDING: "bg-amber-100/70 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400 border-amber-200/40",
                    SUCCESS: "bg-emerald-100/70 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400 border-emerald-200/40",
                    PARTIAL: "bg-blue-100/70 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 border-blue-200/40",
                    FAILED: "bg-rose-100/70 text-rose-800 dark:bg-rose-900/20 dark:text-rose-400 border-rose-200/40",
                  };

                  return (
                    <tr key={item.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 24 24"
                              strokeWidth={2}
                              stroke="currentColor"
                              className="w-4 h-4"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5-3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                              />
                            </svg>
                          </div>
                          <span className="font-semibold text-sm text-zinc-900 dark:text-white">
                            {item.sourceFile}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-500">
                        {new Date(item.importedAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="px-6 py-4 text-center text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                        {item.rowsSuccess} / {item.rowsTotal}
                      </td>
                      <td className="px-6 py-4 text-center text-sm">
                        {item.rowsFailed > 0 ? (
                          <span className="font-semibold text-rose-600 dark:text-rose-400">
                            {item.rowsFailed}
                          </span>
                        ) : (
                          <span className="text-zinc-400 dark:text-zinc-500">0</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                            statusColors[item.status]
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          {item.status === "PENDING"
                            ? "Pending Review"
                            : item.status === "SUCCESS"
                            ? "Committed"
                            : item.status === "PARTIAL"
                            ? "Partially Committed"
                            : "Failed"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {item.status === "PENDING" ? (
                            <>
                              <Link
                                href={`/sales/import/${item.id}`}
                                className="inline-flex items-center justify-center rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-amber-900/40 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-900/30 px-3 py-1.5 text-xs font-bold transition-all"
                              >
                                Review Staging
                              </Link>
                              <button
                                onClick={() => handleCancelImport(item.id)}
                                disabled={cancelingId === item.id}
                                className="inline-flex items-center justify-center rounded-lg bg-zinc-50 hover:bg-rose-50 dark:bg-zinc-800 dark:hover:bg-rose-950/20 text-zinc-500 hover:text-rose-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-bold transition-all cursor-pointer"
                              >
                                {cancelingId === item.id ? "Discarding..." : "Discard"}
                              </button>
                            </>
                          ) : (
                            <Link
                              href={`/sales/import/${item.id}`}
                              className="inline-flex items-center justify-center rounded-lg bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-850 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-semibold transition-all"
                            >
                              View Details
                            </Link>
                          )}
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
    </div>
  );
}
