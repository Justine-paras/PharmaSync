import React from "react";
import { prisma } from "@/lib/prisma";
import SettingsView from "./SettingsView";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  return <SettingsView categories={categories} />;
}
