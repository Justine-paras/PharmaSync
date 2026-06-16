import React from "react";
import { prisma } from "@/lib/prisma";
import InventoryView from "./InventoryView";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  // 1. Fetch all products with their active categories and suppliers, and all related active inventory lots
  const products = await prisma.product.findMany({
    include: {
      category: { select: { name: true } },
      supplier: { select: { name: true } },
      inventoryLots: {
        where: { qtyRemaining: { gt: 0 } },
      },
    },
    orderBy: { name: "asc" },
  });

  // 2. Fetch all active inventory lots to populate the batch tracker tab
  const activeLots = await prisma.inventoryLot.findMany({
    where: { qtyRemaining: { gt: 0 } },
    include: {
      product: {
        select: {
          name: true,
          variant: true,
          safetyStock: true,
        },
      },
    },
    orderBy: { expiryDate: "asc" }, // oldest expiring first
  });

  // 3. Compute summaries
  const summaries = products.map((p) => {
    // Current stock is the sum of remaining quantities across active lots
    const currentStock = p.inventoryLots.reduce((acc, lot) => acc + lot.qtyRemaining, 0);
    const unitCost = Number(p.unitCost);
    const totalValue = currentStock * unitCost;

    return {
      id: p.id,
      name: p.name,
      variant: p.variant,
      categoryName: p.category.name,
      supplierName: p.supplier.name,
      unitCost,
      safetyStock: p.safetyStock,
      currentStock,
      totalValue,
    };
  });

  // 4. Map lot details
  const lots = activeLots.map((lot) => {
    let status = lot.status;
    const now = new Date();
    const expiry = new Date(lot.expiryDate);
    const daysToExpiry = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

    if (expiry <= now) {
      status = "EXPIRED";
    } else if (daysToExpiry <= 90) {
      status = "EXPIRING";
    } else if (lot.qtyRemaining < lot.product.safetyStock) {
      status = "LOW";
    } else if (lot.qtyRemaining <= 0) {
      status = "OUT";
    } else {
      status = "ACTIVE";
    }

    return {
      id: lot.id,
      productId: lot.productId,
      productName: lot.product.name,
      productVariant: lot.product.variant,
      lotNumber: lot.lotNumber,
      receivedDate: lot.receivedDate.toISOString(),
      expiryDate: lot.expiryDate.toISOString(),
      qtyReceived: lot.qtyReceived,
      qtyRemaining: lot.qtyRemaining,
      status,
      safetyStock: lot.product.safetyStock,
    };
  });

  return <InventoryView summaries={summaries} lots={lots} />;
}
