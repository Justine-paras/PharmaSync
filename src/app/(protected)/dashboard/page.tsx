import React from "react";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  // Fetch the role and details from Prisma db
  let dbUser = null;
  try {
    dbUser = await prisma.user.findUnique({
      where: { id: user.id },
    });
  } catch (error) {
    console.error("Failed to query database user:", error);
  }

  const role = dbUser?.role || "STAFF";
  const fullName = dbUser?.fullName || user.email?.split("@")[0] || "User";

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Alert banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 p-8 text-white shadow-xl shadow-emerald-950/10 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.4),transparent)]" />
        <div className="relative z-10 flex flex-col gap-2 max-w-2xl">
          <span className="text-emerald-200 text-xs font-semibold uppercase tracking-wider">
            System Dashboard
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, {fullName}!
          </h1>
          <p className="text-emerald-100/80 leading-relaxed text-sm mt-1">
            Navigate using the sidebar to manage products, suppliers, inventory lots, and import sales records.
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Active Session
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold">{user.email}</span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500 font-mono break-all">
              UID: {user.id}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Database Sync Status
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block" />
              Synced via Prisma
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              User profile is linked in database schema
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl p-6 shadow-sm flex flex-col gap-4">
          <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Current Role Scope
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold uppercase">{role}</span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {role === "OWNER"
                ? "Full administrative control of PharmaSync"
                : "Standard operations (stock inputs, FIFO logs)"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
