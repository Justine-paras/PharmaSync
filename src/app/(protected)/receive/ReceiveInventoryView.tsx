"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { receiveInventoryAction } from "@/app/(protected)/actions";

interface Product {
  id: string;
  name: string;
  variant: string | null;
  barcode: string | null;
}

interface Supplier {
  id: string;
  name: string;
}

interface ReceiveInventoryViewProps {
  products: Product[];
  suppliers: Supplier[];
}

interface ItemRow {
  localId: number;
  productId: string;
  lotNumber: string;
  receivedDate: string;
  expiryDate: string;
  qtyReceived: number;
}

export default function ReceiveInventoryView({
  products,
  suppliers,
}: ReceiveInventoryViewProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [supplierId, setSupplierId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Default date values
  const getTodayString = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const [rows, setRows] = useState<ItemRow[]>([
    {
      localId: Date.now(),
      productId: "",
      lotNumber: "",
      receivedDate: getTodayString(),
      expiryDate: "",
      qtyReceived: 1,
    },
  ]);

  const handleAddRow = () => {
    setRows([
      ...rows,
      {
        localId: Date.now(),
        productId: "",
        lotNumber: "",
        receivedDate: getTodayString(),
        expiryDate: "",
        qtyReceived: 1,
      },
    ]);
  };

  const handleRemoveRow = (localId: number) => {
    if (rows.length === 1) return; // keep at least one row
    setRows(rows.filter((r) => r.localId !== localId));
  };

  const handleRowChange = (
    localId: number,
    field: keyof ItemRow,
    value: any
  ) => {
    setRows(
      rows.map((row) => {
        if (row.localId === localId) {
          return { ...row, [field]: value };
        }
        return row;
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supplierId) {
      setError("Please select a supplier");
      return;
    }

    if (!invoiceNumber.trim()) {
      setError("Please enter an invoice or reference number");
      return;
    }

    // Row validations
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row.productId) {
        setError(`Row ${i + 1}: Please select a product`);
        return;
      }
      if (!row.lotNumber.trim()) {
        setError(`Row ${i + 1}: Please enter a lot number`);
        return;
      }
      if (row.qtyReceived <= 0) {
        setError(`Row ${i + 1}: Quantity must be greater than zero`);
        return;
      }
      if (!row.expiryDate) {
        setError(`Row ${i + 1}: Expiry date is required`);
        return;
      }

      const received = new Date(row.receivedDate);
      const expiry = new Date(row.expiryDate);
      if (expiry <= received) {
        setError(`Row ${i + 1}: Expiry date must be in the future relative to the received date`);
        return;
      }
    }

    // Trigger Server Action inside transition
    startTransition(async () => {
      const res = await receiveInventoryAction(supplierId, invoiceNumber, rows);
      if (res.error) {
        setError(res.error);
      } else {
        setSuccess(`Shipment successfully checked in! Received ${res.count} lots.`);
        // Reset form
        setSupplierId("");
        setInvoiceNumber("");
        setRows([
          {
            localId: Date.now(),
            productId: "",
            lotNumber: "",
            receivedDate: getTodayString(),
            expiryDate: "",
            qtyReceived: 1,
          },
        ]);
        router.refresh();
      }
    });
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          Receive Stock Shipment
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Record stock arrivals, assign batch numbers, and verify expiration dates.
        </p>
      </div>

      {/* Error & Success Banners */}
      {error && (
        <div className="flex gap-2 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400">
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
          <div>{error}</div>
        </div>
      )}

      {success && (
        <div className="flex gap-2 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/50 dark:text-emerald-400">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className="h-5 w-5 flex-shrink-0"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
              clipRule="evenodd"
            />
          </svg>
          <div>{success}</div>
        </div>
      )}

      {/* Main Receiving Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Shipment Details Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 p-6 rounded-2xl shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Supplier *
            </label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              required
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
            >
              <option value="" disabled>Select Supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Invoice Reference / PO Number *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. INV-10294"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
            />
          </div>
        </div>

        {/* Dynamic Lot Grid Card */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-zinc-150 dark:border-zinc-800">
            <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
              Shipment Items & Lots
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Specify product types, quantities, and their corresponding batch lot identifiers.
            </p>
          </div>

          <div className="overflow-x-auto p-6">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="pb-3 w-1/3">Product *</th>
                  <th className="pb-3 px-3">Lot Number *</th>
                  <th className="pb-3 px-3">Qty Received *</th>
                  <th className="pb-3 px-3">Received Date *</th>
                  <th className="pb-3 px-3">Expiry Date *</th>
                  <th className="pb-3 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-850">
                {rows.map((row, index) => (
                  <tr key={row.localId} className="group">
                    {/* Product Selection */}
                    <td className="py-4 pr-3">
                      <select
                        value={row.productId}
                        onChange={(e) =>
                          handleRowChange(row.localId, "productId", e.target.value)
                        }
                        required
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        <option value="" disabled>Select Product</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} {p.variant ? `(${p.variant})` : ""}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Lot Number */}
                    <td className="py-4 px-3">
                      <input
                        type="text"
                        required
                        placeholder="e.g. BATCH-A2"
                        value={row.lotNumber}
                        onChange={(e) =>
                          handleRowChange(row.localId, "lotNumber", e.target.value)
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 font-mono"
                      />
                    </td>

                    {/* Qty Received */}
                    <td className="py-4 px-3 w-28">
                      <input
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={row.qtyReceived}
                        onChange={(e) =>
                          handleRowChange(
                            row.localId,
                            "qtyReceived",
                            parseInt(e.target.value, 10) || 0
                          )
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 font-mono"
                      />
                    </td>

                    {/* Received Date */}
                    <td className="py-4 px-3">
                      <input
                        type="date"
                        required
                        value={row.receivedDate}
                        onChange={(e) =>
                          handleRowChange(row.localId, "receivedDate", e.target.value)
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 font-mono"
                      />
                    </td>

                    {/* Expiry Date */}
                    <td className="py-4 px-3">
                      <input
                        type="date"
                        required
                        value={row.expiryDate}
                        onChange={(e) =>
                          handleRowChange(row.localId, "expiryDate", e.target.value)
                        }
                        className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 font-mono"
                      />
                    </td>

                    {/* Delete Action */}
                    <td className="py-4 text-right pl-3">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(row.localId)}
                        disabled={rows.length === 1}
                        className="text-zinc-400 hover:text-rose-600 disabled:opacity-30 disabled:pointer-events-none transition-colors p-1"
                        title="Remove row"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="h-5 w-5"
                        >
                          <path
                            fillRule="evenodd"
                            d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .223 1.484l.22-.032v9.112A2.75 2.75 0 0 0 6.828 18h6.344a2.75 2.75 0 0 0 2.75-2.72V5.937l.22.035a.75.75 0 1 0 .222-1.484C15.584 4.37 14.796 4.27 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM6.07 5.926c.394-.037.79-.068 1.187-.093a.75.75 0 0 1 .843.743v7.678a.75.75 0 0 1-1.5 0V6.575a.75.75 0 0 1 .47-.649ZM13.93 5.926a.75.75 0 0 1 .47.65v7.677a.75.75 0 0 1-1.5 0V6.575a.75.75 0 0 1 .843-.743c.397.025.793.056 1.187.093Z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Row Button Row */}
          <div className="border-t border-zinc-150 dark:border-zinc-800 p-6 bg-zinc-50/50 dark:bg-zinc-900/10 flex justify-between items-center">
            <button
              type="button"
              onClick={handleAddRow}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 px-4 py-2 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4"
              >
                <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
              </svg>
              Add Item Row
            </button>

            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/10 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Checking in..." : "Submit Shipment"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
