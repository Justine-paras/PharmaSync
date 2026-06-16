"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// --- PRODUCT ACTIONS ---

export async function createProductAction(prevState: any, formData: FormData) {
  const barcode = (formData.get("barcode") as string)?.trim() || null;
  const name = (formData.get("name") as string)?.trim();
  const variant = (formData.get("variant") as string)?.trim() || null;
  const categoryId = formData.get("categoryId") as string;
  const supplierId = formData.get("supplierId") as string;
  const unitCostStr = formData.get("unitCost") as string;
  const sellingPriceStr = formData.get("sellingPrice") as string;
  const safetyStockStr = formData.get("safetyStock") as string;

  if (!name) return { error: "Product name is required" };
  if (!categoryId) return { error: "Category is required" };
  if (!supplierId) return { error: "Supplier is required" };
  if (!unitCostStr || isNaN(Number(unitCostStr))) return { error: "Invalid unit cost" };
  if (!sellingPriceStr || isNaN(Number(sellingPriceStr))) return { error: "Invalid selling price" };

  const unitCost = Number(unitCostStr);
  const sellingPrice = Number(sellingPriceStr);
  const safetyStock = safetyStockStr ? parseInt(safetyStockStr, 10) : 0;

  if (unitCost < 0) return { error: "Unit cost cannot be negative" };
  if (sellingPrice < 0) return { error: "Selling price cannot be negative" };
  if (isNaN(safetyStock) || safetyStock < 0) return { error: "Safety stock must be a non-negative number" };

  try {
    // Unique barcode check
    if (barcode) {
      const existingBarcode = await prisma.product.findUnique({
        where: { barcode },
      });
      if (existingBarcode) {
        return { error: `Product with barcode "${barcode}" already exists` };
      }
    }

    await prisma.product.create({
      data: {
        barcode,
        name,
        variant,
        categoryId,
        supplierId,
        unitCost,
        sellingPrice,
        safetyStock,
        active: true,
      },
    });
  } catch (error: any) {
    console.error("Create product failed:", error);
    return { error: error.message || "Failed to create product" };
  }

  revalidatePath("/products");
  return { success: true };
}

export async function updateProductAction(
  id: string,
  prevState: any,
  formData: FormData
) {
  const barcode = (formData.get("barcode") as string)?.trim() || null;
  const name = (formData.get("name") as string)?.trim();
  const variant = (formData.get("variant") as string)?.trim() || null;
  const categoryId = formData.get("categoryId") as string;
  const supplierId = formData.get("supplierId") as string;
  const unitCostStr = formData.get("unitCost") as string;
  const sellingPriceStr = formData.get("sellingPrice") as string;
  const safetyStockStr = formData.get("safetyStock") as string;

  if (!id) return { error: "Product ID is missing" };
  if (!name) return { error: "Product name is required" };
  if (!categoryId) return { error: "Category is required" };
  if (!supplierId) return { error: "Supplier is required" };
  if (!unitCostStr || isNaN(Number(unitCostStr))) return { error: "Invalid unit cost" };
  if (!sellingPriceStr || isNaN(Number(sellingPriceStr))) return { error: "Invalid selling price" };

  const unitCost = Number(unitCostStr);
  const sellingPrice = Number(sellingPriceStr);
  const safetyStock = safetyStockStr ? parseInt(safetyStockStr, 10) : 0;

  if (unitCost < 0) return { error: "Unit cost cannot be negative" };
  if (sellingPrice < 0) return { error: "Selling price cannot be negative" };
  if (isNaN(safetyStock) || safetyStock < 0) return { error: "Safety stock must be a non-negative number" };

  try {
    // Unique barcode check (excluding current product)
    if (barcode) {
      const existingBarcode = await prisma.product.findFirst({
        where: {
          barcode,
          NOT: { id },
        },
      });
      if (existingBarcode) {
        return { error: `Product with barcode "${barcode}" already exists` };
      }
    }

    await prisma.product.update({
      where: { id },
      data: {
        barcode,
        name,
        variant,
        categoryId,
        supplierId,
        unitCost,
        sellingPrice,
        safetyStock,
      },
    });
  } catch (error: any) {
    console.error("Update product failed:", error);
    return { error: error.message || "Failed to update product" };
  }

  revalidatePath("/products");
  return { success: true };
}

export async function toggleProductStatusAction(id: string, active: boolean) {
  if (!id) return { error: "Product ID is missing" };

  try {
    await prisma.product.update({
      where: { id },
      data: { active },
    });
  } catch (error: any) {
    console.error("Toggle product status failed:", error);
    return { error: error.message || "Failed to update status" };
  }

  revalidatePath("/products");
  return { success: true };
}

// --- SUPPLIER ACTIONS ---

export async function createSupplierAction(prevState: any, formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const contact = (formData.get("contact") as string)?.trim() || null;
  const email = (formData.get("email") as string)?.trim() || null;
  const leadTimeDaysStr = formData.get("leadTimeDays") as string;

  if (!name) return { error: "Supplier name is required" };

  const leadTimeDays = leadTimeDaysStr ? parseInt(leadTimeDaysStr, 10) : 7;
  if (isNaN(leadTimeDays) || leadTimeDays < 0) {
    return { error: "Lead time must be a non-negative number of days" };
  }

  try {
    await prisma.supplier.create({
      data: {
        name,
        contact,
        email,
        leadTimeDays,
      },
    });
  } catch (error: any) {
    console.error("Create supplier failed:", error);
    return { error: error.message || "Failed to create supplier" };
  }

  revalidatePath("/suppliers");
  return { success: true };
}

export async function updateSupplierAction(
  id: string,
  prevState: any,
  formData: FormData
) {
  const name = (formData.get("name") as string)?.trim();
  const contact = (formData.get("contact") as string)?.trim() || null;
  const email = (formData.get("email") as string)?.trim() || null;
  const leadTimeDaysStr = formData.get("leadTimeDays") as string;

  if (!id) return { error: "Supplier ID is missing" };
  if (!name) return { error: "Supplier name is required" };

  const leadTimeDays = leadTimeDaysStr ? parseInt(leadTimeDaysStr, 10) : 7;
  if (isNaN(leadTimeDays) || leadTimeDays < 0) {
    return { error: "Lead time must be a non-negative number of days" };
  }

  try {
    await prisma.supplier.update({
      where: { id },
      data: {
        name,
        contact,
        email,
        leadTimeDays,
      },
    });
  } catch (error: any) {
    console.error("Update supplier failed:", error);
    return { error: error.message || "Failed to update supplier" };
  }

  revalidatePath("/suppliers");
  revalidatePath("/products");
  return { success: true };
}

// --- CATEGORY ACTIONS ---

export async function createCategoryAction(prevState: any, formData: FormData) {
  const name = (formData.get("name") as string)?.trim();

  if (!name) return { error: "Category name is required" };

  try {
    const existing = await prisma.category.findUnique({
      where: { name },
    });
    if (existing) {
      return { error: "Category with this name already exists" };
    }

    await prisma.category.create({
      data: { name },
    });
  } catch (error: any) {
    console.error("Create category failed:", error);
    return { error: error.message || "Failed to create category" };
  }

  revalidatePath("/settings");
  revalidatePath("/products");
  return { success: true };
}

export async function receiveInventoryAction(
  supplierId: string,
  invoiceNumber: string,
  items: Array<{
    productId: string;
    lotNumber: string;
    receivedDate: string;
    expiryDate: string;
    qtyReceived: number;
  }>
) {
  if (!supplierId) return { error: "Supplier is required" };
  if (!invoiceNumber || !invoiceNumber.trim()) return { error: "Invoice/Reference number is required" };
  if (!items || items.length === 0) return { error: "At least one product item is required" };

  try {
    // Execute all lot insertions and stock movements in a single Prisma transaction
    const result = await prisma.$transaction(async (tx) => {
      const createdLots = [];

      for (const item of items) {
        if (!item.productId) throw new Error("Product is missing on one of the rows");
        if (!item.lotNumber || !item.lotNumber.trim()) throw new Error("Lot number is missing on one of the rows");
        if (item.qtyReceived <= 0) throw new Error("Quantity received must be greater than zero");
        if (!item.expiryDate) throw new Error("Expiry date is required for all lots");

        const expiry = new Date(item.expiryDate);
        const received = item.receivedDate ? new Date(item.receivedDate) : new Date();

        if (isNaN(expiry.getTime())) throw new Error("Invalid expiry date");
        if (isNaN(received.getTime())) throw new Error("Invalid received date");
        if (expiry <= received) throw new Error(`Lot ${item.lotNumber} expiry date must be in the future relative to the received date`);

        // Fetch product's safety stock to evaluate lot status
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product) throw new Error(`Product with ID ${item.productId} not found`);

        // Calculate Lot Status
        let status: "ACTIVE" | "LOW" | "EXPIRING" | "EXPIRED" | "OUT" = "ACTIVE";
        const now = new Date();
        const daysToExpiry = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);

        if (expiry <= now) {
          status = "EXPIRED";
        } else if (daysToExpiry <= 90) {
          status = "EXPIRING";
        } else if (item.qtyReceived < product.safetyStock) {
          status = "LOW";
        }

        // Create the InventoryLot record
        const lot = await tx.inventoryLot.create({
          data: {
            productId: item.productId,
            lotNumber: item.lotNumber,
            expiryDate: expiry,
            receivedDate: received,
            qtyReceived: item.qtyReceived,
            qtyRemaining: item.qtyReceived,
            status,
          },
        });

        // Create the StockMovement record
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            lotId: lot.id,
            movementType: "RECEIVE",
            qty: item.qtyReceived,
            referenceType: "INVOICE",
            referenceId: invoiceNumber.trim(),
          },
        });

        createdLots.push(lot);
      }

      return createdLots;
    });

    revalidatePath("/inventory");
    revalidatePath("/products");
    return { success: true, count: result.length };
  } catch (error: any) {
    console.error("Receive inventory failed:", error);
    return { error: error.message || "Failed to receive inventory shipment" };
  }
}
