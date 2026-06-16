import React from "react";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import ImportStagingView from "./ImportStagingView";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ImportDetailPage({ params }: PageProps) {
  const { id } = await params;

  const importRecord = await prisma.salesImport.findUnique({
    where: { id },
    include: {
      rows: {
        orderBy: { datetime: "asc" }
      }
    }
  });

  if (!importRecord) {
    notFound();
  }

  const products = await prisma.product.findMany({
    where: { active: true },
    select: {
      id: true,
      name: true,
      variant: true
    }
  });

  // Serialize decimals to numbers to avoid Next.js serialization issues
  const serializedRecord = {
    ...importRecord,
    rows: importRecord.rows.map((row) => ({
      ...row,
      price: row.price ? Number(row.price) : null,
      cost: row.cost ? Number(row.cost) : null,
      totalProductPrice: row.totalProductPrice ? Number(row.totalProductPrice) : null,
      totalProductCost: row.totalProductCost ? Number(row.totalProductCost) : null,
      margin: row.margin ? Number(row.margin) : null,
    }))
  };

  return (
    <ImportStagingView
      importRecord={serializedRecord}
      products={products}
    />
  );
}
