import React from "react";
import { prisma } from "@/lib/prisma";
import SupplierView from "./SupplierView";

export const dynamic = "force-dynamic";

export default async function SuppliersPage() {
  const suppliers = await prisma.supplier.findMany({
    orderBy: { name: "asc" },
  });

  return <SupplierView suppliers={suppliers} />;
}
