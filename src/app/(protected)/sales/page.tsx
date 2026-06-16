import React from "react";
import { prisma } from "@/lib/prisma";
import SalesListView from "./SalesListView";

export const dynamic = "force-dynamic";

export default async function SalesPage() {
  const imports = await prisma.salesImport.findMany({
    orderBy: { importedAt: "desc" }
  });

  return <SalesListView imports={imports} />;
}
