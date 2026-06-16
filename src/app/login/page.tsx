"use client";

import React, { useActionState, useState } from "react";
import { loginAction } from "@/app/auth/actions";
import Link from "next/link";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-zinc-50 dark:bg-zinc-950 font-sans text-zinc-900 dark:text-zinc-50">
      {/* Split screen layout */}
      <div className="grid w-full grid-cols-1 md:grid-cols-12">
        {/* Left Side: Brand Panel (Visible on MD and up) */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-800 p-12 text-white md:col-span-5 md:flex">
          {/* Subtle background graphics */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.4),transparent)]" />
          <div className="absolute -left-12 -top-12 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />
          <div className="absolute -bottom-16 -right-16 h-80 w-80 rounded-full bg-cyan-400/20 blur-3xl" />

          {/* Top Brand Header */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 backdrop-blur-md border border-white/20">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                className="h-6 w-6 text-emerald-300 animate-pulse"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12h6m-3-3v6m-9-3h.01M21 12h.01M9 16.5h.01M21 16.5h.01M9 7.5h.01M21 7.5h.01m-12 9h.01m-6 3h12a3 3 0 0 0 3-3V7.5a3 3 0 0 0-3-3H4.5a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3Z"
                />
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-emerald-100 to-teal-200 bg-clip-text text-transparent">
              PharmaSync
            </span>
          </div>

          {/* Center Brand Text & Mock Dashboard Card */}
          <div className="relative z-10 my-auto flex flex-col gap-6">
            <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
              Synchronize your pharmacy operations.
            </h2>
            <p className="max-w-md text-emerald-100/80 leading-relaxed text-sm">
              Empower your staff with real-time stock alerts, FIFO batch tracking,
              and instant sales reconciliation. No more manual spreadsheets.
            </p>

            {/* Premium Mockup Card representing the Dashboard */}
            <div className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Live Status Tracker
                </span>
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 rounded-xl bg-white/5 p-3 border border-white/5">
                  <span className="text-xs text-white/60">Today Profit</span>
                  <span className="text-lg font-bold text-white">₱12,850.00</span>
                </div>
                <div className="flex flex-col gap-1 rounded-xl bg-white/5 p-3 border border-white/5">
                  <span className="text-xs text-white/60">Active Lots</span>
                  <span className="text-lg font-bold text-white">342 batches</span>
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-xl bg-amber-500/10 p-3 border border-amber-500/20">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    <span className="text-xs text-amber-200">Expiring in 30 days</span>
                  </div>
                  <span className="text-xs font-bold text-amber-200">12 items</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Copyright */}
          <div className="relative z-10 text-xs text-emerald-100/50">
            © {new Date().getFullYear()} PharmaSync. Secure Inventory Systems.
          </div>
        </div>

        {/* Right Side: Form Container */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-16 md:col-span-7 lg:px-24">
          <div className="mx-auto w-full max-w-md">
            {/* Header */}
            <div className="flex flex-col gap-3">
              {/* Brand Logo for small devices */}
              <div className="flex items-center gap-2 md:hidden">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={2.5}
                    stroke="currentColor"
                    className="h-5 w-5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 9v6m3-3H9m12 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                    />
                  </svg>
                </div>
                <span className="font-bold text-lg tracking-tight">PharmaSync</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                Sign in to your account
              </h1>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Enter your credentials to access the management portal.
              </p>
            </div>

            {/* Error Message Box */}
            {state?.error && (
              <div className="mt-6 flex gap-2 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/50 dark:text-rose-400 animate-in fade-in slide-in-from-top-2 duration-300">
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
                <div>{state.error}</div>
              </div>
            )}

            {/* Form */}
            <form action={formAction} className="mt-8 flex flex-col gap-5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="email"
                  className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="name@pharmacy.com"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm placeholder-zinc-400 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:placeholder-zinc-600 dark:focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label
                    htmlFor="password"
                    className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-200 bg-white pl-4 pr-11 py-3 text-sm placeholder-zinc-400 transition-all focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:placeholder-zinc-600 dark:focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
                  >
                    {showPassword ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-5 w-5"
                      >
                        <path
                          fillRule="evenodd"
                          d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l14.5 14.5a.75.75 0 1 0 1.06-1.06l-1.745-1.745a10.029 10.029 0 0 0 3.3-4.38a.75.75 0 0 0 0-.535a11.024 11.024 0 0 0-15.004 0a9.764 9.764 0 0 0 2.212 3.03l-3.28-3.28ZM12.5 10a2.5 2.5 0 0 1-4.707 1.185l3.522-3.522A2.5 2.5 0 0 1 12.5 10Z"
                          clipRule="evenodd"
                        />
                        <path d="m11.233 5.918l1.455-1.455a11.043 11.043 0 0 0-7.684-.57a.75.75 0 0 0 .53 1.41a9.543 9.543 0 0 1 5.7 1.156Z" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="h-5 w-5"
                      >
                        <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                        <path
                          fillRule="evenodd"
                          d="M.664 10.59a1.651 1.651 0 0 1 0-.58A12.083 12.083 0 0 1 12 2.23a12.084 12.084 0 0 1 11.336 7.78a1.65 1.65 0 0 1 0 .58a12.084 12.084 0 0 1-11.336 7.78A12.083 12.083 0 0 1 .664 10.59ZM12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-2 w-full flex items-center justify-center rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none hover:shadow-emerald-600/30"
              >
                {isPending ? (
                  <div className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-5 w-5 text-white"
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
                    <span>Signing in...</span>
                  </div>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-zinc-150 pt-4 text-center dark:border-zinc-800">
              <span className="text-xs text-zinc-500">Don't have an account? </span>
              <Link
                href="/register"
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
              >
                Create one
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
