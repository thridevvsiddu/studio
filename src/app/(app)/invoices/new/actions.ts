"use server"

import { validateInvoiceData } from "@/ai/flows/data-validation"
import type { InvoiceFormValues } from "./schemas"
import type { ValidateInvoiceDataOutput } from "@/ai/flows/data-validation"

export async function runInvoiceValidation(data: InvoiceFormValues): Promise<{
  success: boolean;
  data?: ValidateInvoiceDataOutput;
  error?: string;
}> {
  // This is mock data for now. In a real app, this would come from the user's settings.
  const companyInfo = {
    companyName: "Karnataka Bus Body Builders",
    gstin: "29AABCU9567R1Z5",
  }

  const items = data.invoiceItems.map(item => ({
    ...item,
    gstPercentage: parseFloat(item.gstPercentage),
  }))

  const subtotal = items.reduce(
    (acc, item) => acc + item.quantity * item.rate,
    0
  )
  const discountAmount = data.discount || 0
  const taxableValue = subtotal - discountAmount

  // Simplified GST calculation for validation purposes
  // Assuming intra-state transaction, so CGST & SGST are applied.
  const totalGst = items
    .reduce(
      (acc, item) =>
        acc +
        (item.quantity * item.rate * (parseFloat(item.gstPercentage) / 100)),
      0
    )
  
  const cgstAmount = totalGst / 2
  const sgstAmount = totalGst / 2
  const totalAmount = taxableValue + totalGst

  try {
    const result = await validateInvoiceData({
      ...companyInfo,
      customerName: data.customerName,
      customerGstin: data.customerGstin,
      invoiceItems: items,
      totalAmount: Math.round(totalAmount * 100) / 100,
      cgstAmount: Math.round(cgstAmount * 100) / 100,
      sgstAmount: Math.round(sgstAmount * 100) / 100,
      igstAmount: 0, // Assuming intra-state for now
      discount: discountAmount,
    })
    return { success: true, data: result }
  } catch (error) {
    console.error("AI validation failed:", error)
    return { success: false, error: "Failed to run AI validation." }
  }
}
