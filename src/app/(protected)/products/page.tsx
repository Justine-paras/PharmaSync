import React from "react";
import { prisma } from "@/lib/prisma";
import ProductView from "./ProductView";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    supplier?: string;
    status?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const q = params.q || "";
  const category = params.category || "";
  const supplier = params.supplier || "";
  const status = params.status || "active";

  const where: any = {};
  if (q) {
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { barcode: { contains: q, mode: "insensitive" } },
      { variant: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category && category !== "all") {
    where.categoryId = category;
  }
  if (supplier && supplier !== "all") {
    where.supplierId = supplier;
  }
  if (status === "active") {
    where.active = true;
  } else if (status === "archived") {
    where.active = false;
  }

  const products = await prisma.product.findMany({
    where,
    include: {
      category: { select: { name: true } },
      supplier: { select: { name: true } },
    },
    orderBy: { name: "asc" },
  });

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  const suppliers = await prisma.supplier.findMany({
    orderBy: { name: "asc" },
  });

  // Serialize Decimal objects to numbers to prevent Next.js serializability errors
  const serializedProducts = products.map((p) => ({
    ...p,
    unitCost: Number(p.unitCost),
    sellingPrice: Number(p.sellingPrice),
  }));

  return (
    <ProductView
      products={serializedProducts}
      categories={categories}
      suppliers={suppliers}
    />
  );
}
