"use client";

import React, { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createCategoryAction } from "@/app/(protected)/actions";

interface Category {
  id: string;
  name: string;
  createdAt: Date;
}

interface SettingsViewProps {
  categories: Category[];
}

export default function SettingsView({ categories }: SettingsViewProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [formState, formAction, isPending] = useActionState(
    createCategoryAction,
    null
  );

  useEffect(() => {
    if (formState?.success) {
      if (formRef.current) {
        formRef.current.reset();
      }
      router.refresh();
    }
  }, [formState, router]);

  return (
    <div className="flex flex-col gap-8 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
          System Settings
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Manage system lookup values, classifications, and system configurations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: Create Category Form */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <div>
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Product Categories
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Add new therapeutic classifications or product types.
              </p>
            </div>

            {/* Error Message */}
            {formState?.error && (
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
                <div>{formState.error}</div>
              </div>
            )}

            <form ref={formRef} action={formAction} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Category Name *
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Analgesics"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm transition-all focus:border-emerald-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-600/15 transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {isPending ? "Creating..." : "Create Category"}
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Category List Table */}
        <div className="lg:col-span-7">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-150 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Registered Categories
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Total Categories: {categories.length}
              </p>
            </div>
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 text-zinc-500 text-xs font-bold uppercase tracking-wider sticky top-0">
                    <th className="py-3 px-6">Name</th>
                    <th className="py-3 px-6 text-right">Created Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-150 dark:divide-zinc-850 text-sm text-zinc-700 dark:text-zinc-300">
                  {categories.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="py-8 text-center text-zinc-400 text-sm">
                        No categories registered yet.
                      </td>
                    </tr>
                  ) : (
                    categories.map((c) => (
                      <tr
                        key={c.id}
                        className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30 transition-colors"
                      >
                        <td className="py-3.5 px-6 font-semibold text-zinc-900 dark:text-zinc-100">
                          {c.name}
                        </td>
                        <td className="py-3.5 px-6 text-right text-xs text-zinc-400 font-mono">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
