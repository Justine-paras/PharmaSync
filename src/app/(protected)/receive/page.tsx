import React from "react";
import { prisma } from "@/lib/prisma";
import ReceiveInventoryView from "./ReceiveInventoryView";

export const dynamic = "force-dynamic";

export default async function ReceivePage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });

  const suppliers = await prisma.supplier.findMany({
    orderBy: { name: "asc" },
  });

  return (
    <ReceiveInventoryView
      products={products}
      suppliers={suppliers}
    />
  );
}
