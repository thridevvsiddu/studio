import { z } from "zod";

export const invoiceItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required."),
  hsnSacCode: z.string().min(1, "HSN/SAC code is required."),
  quantity: z.coerce.number().min(0.01, "Quantity must be greater than 0."),
  rate: z.coerce.number().min(0, "Rate cannot be negative."),
  gstPercentage: z.enum(["0", "5", "12", "18", "28"]),
});

export const invoiceFormSchema = z.object({
  customerName: z.string().min(1, "Customer name is required."),
  customerGstin: z.string().optional(),
  busRegNo: z.string().min(1, "Bus registration number is required."),
  chassisNo: z.string().min(1, "Chassis number is required."),
  invoiceItems: z.array(invoiceItemSchema).min(1, "At least one item is required."),
  discount: z.coerce.number().min(0, "Discount cannot be negative.").optional(),
});

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;
