"use client";

import React, { useActionState, useState, useRef } from "react";
import { uploadCSVAction } from "../actions";
import Link from "next/link";

export default function CSVImportPage() {
  const [state, formAction, isPending] = useActionState(uploadCSVAction, null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".csv")) {
        setSelectedFile(file);
      } else {
        alert("Only CSV files are supported.");
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleClearFile = (e: React.MouseEvent) => {
    e.preventDefault();
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
        <Link href="/sales" className="hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors">
          Sales
        </Link>
        <span>/</span>
        <span className="text-zinc-900 dark:text-white">Import File</span>
      </nav>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Upload Daily Sales Report
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Upload a daily sales CSV exported from Peddlr. The system will match items to the product registry and stage them for review.
        </p>
      </div>

      {/* Main Upload Panel */}
      <form action={formAction} className="flex flex-col gap-5">
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center gap-4 cursor-pointer transition-all ${
            dragActive
              ? "border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/10"
              : selectedFile
              ? "border-emerald-500/50 bg-emerald-50/10 dark:bg-emerald-950/5"
              : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            name="file"
            accept=".csv"
            onChange={handleChange}
            className="hidden"
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 16.5V9.75m0 0 3 3m-3-3-3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3 3 0 0 1 3.758 3.848A3.752 3.752 0 0 1 18 19.5H6.75Z"
              />
            </svg>
          </div>

          <div className="text-center">
            <p className="text-sm font-semibold text-zinc-950 dark:text-white">
              {selectedFile ? selectedFile.name : "Drag & drop your CSV file here"}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {selectedFile
                ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                : "Or click to select a file from your computer"}
            </p>
          </div>

          {selectedFile && (
            <button
              onClick={handleClearFile}
              className="text-xs font-semibold text-rose-600 hover:text-rose-500 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-950/50 hover:bg-rose-50/50 dark:hover:bg-rose-950/10 transition-colors"
            >
              Remove File
            </button>
          )}
        </div>

        {/* Column specification notice */}
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-900/50 p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
            Expected CSV Structure
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5 leading-relaxed">
            The CSV must contain headers: <code className="font-mono text-emerald-600 dark:text-emerald-400">INV</code>, <code className="font-mono text-emerald-600 dark:text-emerald-400">PRODUCT</code>, <code className="font-mono text-emerald-600 dark:text-emerald-400">VARIANT</code>, <code className="font-mono text-emerald-600 dark:text-emerald-400">QTY</code>, <code className="font-mono text-emerald-600 dark:text-emerald-400">PRICE</code>, <code className="font-mono text-emerald-600 dark:text-emerald-400">COST</code>, and <code className="font-mono text-emerald-600 dark:text-emerald-400">DATETIME</code>. The system matches rows case-insensitively using the combined product name and variant.
          </p>
        </div>

        {/* Server action error alert */}
        {state?.error && (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/10 p-4 flex gap-3">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-5 h-5 text-rose-600 dark:text-rose-400 flex-shrink-0 mt-0.5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
              />
            </svg>
            <div>
              <h4 className="text-sm font-semibold text-rose-800 dark:text-rose-400">
                Import Error
              </h4>
              <p className="text-xs text-rose-700 dark:text-rose-500 mt-1 leading-relaxed">
                {state.error}
              </p>
            </div>
          </div>
        )}

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 mt-2">
          <Link
            href="/sales"
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 px-4 py-2.5 text-sm font-semibold transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={!selectedFile || isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white disabled:bg-zinc-200 dark:disabled:bg-zinc-800 disabled:text-zinc-400 dark:disabled:text-zinc-600 px-5 py-2.5 text-sm font-semibold shadow-md shadow-emerald-600/10 hover:shadow-emerald-500/20 disabled:shadow-none transition-all cursor-pointer"
          >
            {isPending ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-current"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Staging Records...
              </>
            ) : (
              "Validate & Stage Sales"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
