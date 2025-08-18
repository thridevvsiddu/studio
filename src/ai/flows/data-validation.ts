'use server';

/**
 * @fileOverview Data validation flow for invoice data using AI to identify potential errors.
 *
 * - validateInvoiceData - A function that validates invoice data and flags potential errors.
 * - ValidateInvoiceDataInput - The input type for the validateInvoiceData function.
 * - ValidateInvoiceDataOutput - The return type for the validateInvoiceData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateInvoiceDataInputSchema = z.object({
  companyName: z.string().describe('The name of the company.'),
  gstin: z.string().describe('The GSTIN of the company.'),
  customerName: z.string().describe('The name of the customer.'),
  customerGstin: z.string().optional().describe('The GSTIN of the customer, if applicable.'),
  invoiceItems: z.array(
    z.object({
      description: z.string().describe('Description of the item or service.'),
      hsnSacCode: z.string().describe('HSN/SAC code of the item or service.'),
      gstPercentage: z.number().describe('GST percentage for the item (e.g., 5, 12, 18, 28).'),
      quantity: z.number().describe('Quantity of the item or service.'),
      rate: z.number().describe('Rate per unit of the item or service.'),
    })
  ).describe('Array of items in the invoice.'),
  totalAmount: z.number().describe('Total invoice amount.'),
  cgstAmount: z.number().describe('CGST amount in the invoice.'),
  sgstAmount: z.number().describe('SGST amount in the invoice.'),
  igstAmount: z.number().describe('IGST amount in the invoice.'),
  discount: z.number().optional().describe('Discount applied to the invoice, if any.'),
});

export type ValidateInvoiceDataInput = z.infer<typeof ValidateInvoiceDataInputSchema>;

const ValidateInvoiceDataOutputSchema = z.object({
  isValid: z.boolean().describe('Whether the invoice data is valid or not.'),
  errors: z.array(
    z.string().describe('A list of potential errors identified in the invoice data.')
  ).describe('List of validation errors.'),
});

export type ValidateInvoiceDataOutput = z.infer<typeof ValidateInvoiceDataOutputSchema>;

export async function validateInvoiceData(input: ValidateInvoiceDataInput): Promise<ValidateInvoiceDataOutput> {
  return validateInvoiceDataFlow(input);
}

const validateInvoiceDataPrompt = ai.definePrompt({
  name: 'validateInvoiceDataPrompt',
  input: {schema: ValidateInvoiceDataInputSchema},
  output: {schema: ValidateInvoiceDataOutputSchema},
  prompt: `You are an AI assistant specialized in validating invoice data for accuracy and compliance with GST regulations.

  Review the following invoice data and identify any potential errors, inconsistencies, or missing information. Your goal is to ensure that the invoice is accurate and compliant before submission.

  Company Name: {{{companyName}}}
  GSTIN: {{{gstin}}}
  Customer Name: {{{customerName}}}
  Customer GSTIN: {{{customerGstin}}}

  Invoice Items:
  {{#each invoiceItems}}
  - Description: {{{description}}}, HSN/SAC Code: {{{hsnSacCode}}}, GST %: {{{gstPercentage}}}, Quantity: {{{quantity}}}, Rate: {{{rate}}}
  {{/each}}

  Total Amount: {{{totalAmount}}}
  CGST Amount: {{{cgstAmount}}}
  SGST Amount: {{{sgstAmount}}}
  IGST Amount: {{{igstAmount}}}
  Discount: {{{discount}}}

  Based on the data provided, determine if the invoice is valid and list any potential errors found. Consider the following:
  - Accuracy of GST calculations based on the GST percentages for each item.
  - Consistency of the total amount with the sum of item amounts, GST, and discounts.
  - Completeness of required information such as HSN/SAC codes and GSTINs.

  Return the output in the following JSON format:
  {
    "isValid": true/false,
    "errors": ["List of errors"]
  }
`,
});

const validateInvoiceDataFlow = ai.defineFlow(
  {
    name: 'validateInvoiceDataFlow',
    inputSchema: ValidateInvoiceDataInputSchema,
    outputSchema: ValidateInvoiceDataOutputSchema,
  },
  async input => {
    const {output} = await validateInvoiceDataPrompt(input);
    return output!;
  }
);
