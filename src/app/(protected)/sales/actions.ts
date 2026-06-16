"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

// --- CSV PARSER HELPER ---
function parseCSV(text: string): string[][] {
  const result: string[][] = [];
  let row: string[] = [];
  let curr = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        curr += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(curr.trim());
      curr = "";
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(curr.trim());
      if (row.length > 1 || row[0] !== "") {
        result.push(row);
      }
      row = [];
      curr = "";
    } else {
      curr += char;
    }
  }
  if (curr !== "" || row.length > 0) {
    row.push(curr.trim());
    result.push(row);
  }
  return result;
}

// --- SERVER ACTIONS ---

export async function uploadCSVAction(prevState: any, formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) {
    return { error: "No file uploaded" };
  }

  if (file.size === 0) {
    return { error: "Uploaded file is empty" };
  }

  let csvText: string;
  try {
    csvText = await file.text();
  } catch (error) {
    console.error("Failed to read CSV:", error);
    return { error: "Failed to read CSV file content" };
  }

  const rows = parseCSV(csvText);
  if (rows.length < 2) {
    return { error: "CSV must contain a header row and at least one data row" };
  }

  const headers = rows[0].map(h => h.trim().toUpperCase());

  // Expected headers validation
  const requiredHeaders = [
    "INV", "PRODUCT", "VARIANT", "SELLING METHOD", "NOTE",
    "CUSTOMER NAME", "PRICE", "COST", "QTY",
    "TOTAL PRODUCT PRICE", "TOTAL PRODUCT COST", "MARGIN", "DATETIME"
  ];

  for (const req of requiredHeaders) {
    if (!headers.includes(req)) {
      return { error: `Missing required column header: "${req}"` };
    }
  }

  // Map header name to columns
  const headerMap: { [key: string]: number } = {};
  headers.forEach((header, index) => {
    headerMap[header] = index;
  });

  let redirectUrl = "";

  try {
    // Fetch active products for in-memory matching
    const products = await prisma.product.findMany({
      where: { active: true }
    });

    const productMap = new Map<string, string>();
    products.forEach(p => {
      const key = `${p.name.trim().toLowerCase()}|${(p.variant || "").trim().toLowerCase()}`;
      productMap.set(key, p.id);
    });

    const parsedDataRows = [];
    let totalRows = 0;
    let successCount = 0;
    let failedCount = 0;

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      if (row.length === 0 || (row.length === 1 && row[0] === "")) {
        continue;
      }

      totalRows++;

      const getValue = (colName: string) => {
        const idx = headerMap[colName];
        return idx !== undefined && idx < row.length ? row[idx] : "";
      };

      const inv = getValue("INV") || null;
      const productName = getValue("PRODUCT") || "";
      const variant = getValue("VARIANT") || null;
      const sellingMethod = getValue("SELLING METHOD") || null;
      const note = getValue("NOTE") || null;
      const customerName = getValue("CUSTOMER NAME") || null;
      const priceStr = getValue("PRICE");
      const costStr = getValue("COST");
      const qtyStr = getValue("QTY");
      const totalProductPriceStr = getValue("TOTAL PRODUCT PRICE");
      const totalProductCostStr = getValue("TOTAL PRODUCT COST");
      const marginStr = getValue("MARGIN");
      const datetimeStr = getValue("DATETIME");

      const price = priceStr ? parseFloat(priceStr) : null;
      const cost = costStr ? parseFloat(costStr) : null;
      const qty = qtyStr ? parseInt(qtyStr, 10) : null;
      const totalProductPrice = totalProductPriceStr ? parseFloat(totalProductPriceStr) : null;
      const totalProductCost = totalProductCostStr ? parseFloat(totalProductCostStr) : null;
      const margin = marginStr ? parseFloat(marginStr) : null;

      let datetime: Date | null = null;
      if (datetimeStr) {
        const parsedDate = new Date(datetimeStr);
        if (!isNaN(parsedDate.getTime())) {
          datetime = parsedDate;
        }
      }

      // Match products
      const matchKey = `${productName.trim().toLowerCase()}|${(variant || "").trim().toLowerCase()}`;
      const matchedProductId = productMap.get(matchKey);

      let status: "SUCCESS" | "FAILED" = "SUCCESS";

      if (!productName) {
        status = "FAILED";
      } else if (!matchedProductId) {
        status = "FAILED";
      } else if (qty === null || isNaN(qty) || qty <= 0) {
        status = "FAILED";
      } else if (price === null || isNaN(price) || price < 0) {
        status = "FAILED";
      } else if (cost === null || isNaN(cost) || cost < 0) {
        status = "FAILED";
      }

      if (status === "SUCCESS") {
        successCount++;
      } else {
        failedCount++;
      }

      parsedDataRows.push({
        inv,
        product: productName,
        variant,
        sellingMethod,
        note,
        customerName,
        price,
        cost,
        qty,
        totalProductPrice,
        totalProductCost,
        margin,
        datetime,
        status
      });
    }

    const salesImport = await prisma.salesImport.create({
      data: {
        sourceFile: file.name,
        status: "PENDING",
        rowsTotal: totalRows,
        rowsSuccess: successCount,
        rowsFailed: failedCount,
        rows: {
          create: parsedDataRows.map(r => ({
            inv: r.inv,
            product: r.product,
            variant: r.variant,
            sellingMethod: r.sellingMethod,
            note: r.note,
            customerName: r.customerName,
            price: r.price,
            cost: r.cost,
            qty: r.qty,
            totalProductPrice: r.totalProductPrice,
            totalProductCost: r.totalProductCost,
            margin: r.margin,
            datetime: r.datetime,
            status: r.status
          }))
        }
      }
    });

    redirectUrl = `/sales/import/${salesImport.id}`;
  } catch (error: any) {
    console.error("CSV upload processing failed:", error);
    return { error: error.message || "Failed to process CSV file upload" };
  }

  if (redirectUrl) {
    redirect(redirectUrl);
  }
}

// FIFO Stock Deduction helper within transaction
async function deductFIFO(
  tx: any,
  product: { id: string; unitCost: any },
  qtyNeeded: number
) {
  // Find active inventory lots for this product with remaining stock, sorted by expiryDate
  const lots = await tx.inventoryLot.findMany({
    where: { productId: product.id, qtyRemaining: { gt: 0 } },
    orderBy: [
      { expiryDate: "asc" },
      { receivedDate: "asc" }
    ]
  });

  let remainingToDeduct = qtyNeeded;
  const deductions: Array<{ lotId: string; qtyDeducted: number; cost: number }> = [];

  for (const lot of lots) {
    if (remainingToDeduct <= 0) break;

    const deductQty = Math.min(lot.qtyRemaining, remainingToDeduct);
    remainingToDeduct -= deductQty;

    const newQtyRemaining = lot.qtyRemaining - deductQty;
    let newStatus = lot.status;
    if (newQtyRemaining === 0) {
      newStatus = "OUT";
    }

    await tx.inventoryLot.update({
      where: { id: lot.id },
      data: {
        qtyRemaining: newQtyRemaining,
        status: newStatus
      }
    });

    deductions.push({
      lotId: lot.id,
      qtyDeducted: deductQty,
      cost: Number(product.unitCost)
    });
  }

  // If still remaining, let it go negative on the oldest/first lot (or create a system lot)
  if (remainingToDeduct > 0) {
    let fallbackLot = await tx.inventoryLot.findFirst({
      where: { productId: product.id },
      orderBy: { expiryDate: "asc" }
    });

    if (!fallbackLot) {
      // Create a system default lot
      fallbackLot = await tx.inventoryLot.create({
        data: {
          productId: product.id,
          lotNumber: "SYSTEM-AUTO",
          expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
          qtyReceived: 0,
          qtyRemaining: 0,
          status: "ACTIVE"
        }
      });
    }

    const newQtyRemaining = fallbackLot.qtyRemaining - remainingToDeduct;
    await tx.inventoryLot.update({
      where: { id: fallbackLot.id },
      data: {
        qtyRemaining: newQtyRemaining,
        status: newQtyRemaining <= 0 ? "OUT" : fallbackLot.status
      }
    });

    deductions.push({
      lotId: fallbackLot.id,
      qtyDeducted: remainingToDeduct,
      cost: Number(product.unitCost)
    });
  }

  return deductions;
}

export async function commitImportAction(importId: string) {
  try {
    const importRecord = await prisma.salesImport.findUnique({
      where: { id: importId },
      include: { rows: true }
    });

    if (!importRecord) {
      return { error: "Import record not found" };
    }

    if (importRecord.status !== "PENDING") {
      return { error: "Import has already been processed" };
    }

    const successRows = importRecord.rows.filter(r => r.status === "SUCCESS");

    if (successRows.length === 0) {
      return { error: "No valid rows to commit" };
    }

    // Load active products to map them
    const products = await prisma.product.findMany({
      where: { active: true }
    });

    const productMap = new Map<string, typeof products[0]>();
    products.forEach(p => {
      const key = `${p.name.trim().toLowerCase()}|${(p.variant || "").trim().toLowerCase()}`;
      productMap.set(key, p);
    });

    // Execute the database modifications inside a transaction
    await prisma.$transaction(async (tx) => {
      // Group rows by Invoice ID (inv)
      const salesGroups = new Map<string, typeof successRows>();
      successRows.forEach(row => {
        const invKey = row.inv || `TX-${row.id.substring(0, 8)}`;
        if (!salesGroups.has(invKey)) {
          salesGroups.set(invKey, []);
        }
        salesGroups.get(invKey)!.push(row);
      });

      for (const [invKey, groupRows] of salesGroups.entries()) {
        const existingSale = await tx.sale.findUnique({
          where: { transactionNumber: invKey }
        });

        // Append random suffix if invoice is duplicate
        let transactionNumber = invKey;
        if (existingSale) {
          transactionNumber = `${invKey}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
        }

        // Initialize sale
        const sale = await tx.sale.create({
          data: {
            transactionNumber,
            saleDate: groupRows[0].datetime || new Date(),
            grossSales: 0,
            netSales: 0,
            profit: 0
          }
        });

        let calculatedGross = 0;
        let calculatedNet = 0;
        let calculatedProfit = 0;

        for (const row of groupRows) {
          const key = `${(row.product || "").trim().toLowerCase()}|${(row.variant || "").trim().toLowerCase()}`;
          const product = productMap.get(key);

          if (!product) continue;

          const qty = row.qty || 0;
          const price = Number(row.price || 0);

          // Deduct from inventory lots in FIFO order
          const deductions = await deductFIFO(tx, product, qty);

          for (const ded of deductions) {
            const itemPrice = price;
            const itemCost = ded.cost;
            const itemProfit = itemPrice - itemCost;

            calculatedGross += itemPrice * ded.qtyDeducted;
            calculatedNet += itemPrice * ded.qtyDeducted;
            calculatedProfit += itemProfit * ded.qtyDeducted;

            // Create SaleItem
            await tx.saleItem.create({
              data: {
                saleId: sale.id,
                productId: product.id,
                lotId: ded.lotId,
                qty: ded.qtyDeducted,
                price: itemPrice,
                cost: itemCost,
                profit: itemProfit
              }
            });

            // Create StockMovement record
            await tx.stockMovement.create({
              data: {
                productId: product.id,
                lotId: ded.lotId,
                movementType: "SALE",
                qty: -ded.qtyDeducted,
                referenceType: "SALE",
                referenceId: sale.id
              }
            });
          }
        }

        // Update Sale with calculated aggregates
        await tx.sale.update({
          where: { id: sale.id },
          data: {
            grossSales: calculatedGross,
            netSales: calculatedNet,
            profit: calculatedProfit
          }
        });
      }

      // Mark the SalesImport job status
      const finalStatus = importRecord.rowsFailed > 0 ? "PARTIAL" : "SUCCESS";
      await tx.salesImport.update({
        where: { id: importId },
        data: { status: finalStatus }
      });
    });

    revalidatePath("/sales");
    revalidatePath("/inventory");
    revalidatePath("/products");
    return { success: true };
  } catch (error: any) {
    console.error("Commit import failed:", error);
    return { error: error.message || "Failed to commit sales import" };
  }
}

export async function cancelImportAction(importId: string) {
  try {
    await prisma.salesImport.delete({
      where: { id: importId }
    });
    revalidatePath("/sales");
    return { success: true };
  } catch (error: any) {
    console.error("Cancel import failed:", error);
    return { error: error.message || "Failed to cancel import" };
  }
}
