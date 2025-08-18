import React from 'react';
import type { InvoiceFormValues } from '@/app/(app)/invoices/new/schemas';

export interface InvoicePrintProps extends InvoiceFormValues {
  totals: {
    subtotal: number;
    discount: number;
    taxableValue: number;
    cgst: number;
    sgst: number;
    total: number;
  };
}

export const InvoicePrintTemplate = React.forwardRef<HTMLDivElement, InvoicePrintProps>(
  (props, ref) => {
    const {
      customerName,
      customerGstin,
      busRegNo,
      chassisNo,
      invoiceItems,
      totals,
    } = props;

    const businessInfo = {
        name: "Karnataka Bus Body Builders",
        address: "123, Industrial Area, Bengaluru, Karnataka",
        gstin: "29AABCU9567R1Z5"
    }

    return (
      <div ref={ref} className="p-8 font-sans text-sm bg-white text-black">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">{businessInfo.name}</h1>
          <p>{businessInfo.address}</p>
          <p>GSTIN: {businessInfo.gstin}</p>
          <h2 className="text-2xl font-semibold mt-4">Tax Invoice</h2>
        </div>

        {/* Customer Info */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div>
            <h3 className="font-bold mb-2">Bill To:</h3>
            <p>{customerName}</p>
            {customerGstin && <p>GSTIN: {customerGstin}</p>}
          </div>
          <div className="text-right">
            <p><strong>Bus Reg. No:</strong> {busRegNo}</p>
            <p><strong>Chassis No:</strong> {chassisNo}</p>
            <p><strong>Invoice Date:</strong> {new Date().toLocaleDateString('en-IN')}</p>
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mb-8 border-collapse">
          <thead className="bg-gray-200">
            <tr>
              <th className="border p-2 text-left">#</th>
              <th className="border p-2 text-left">Description</th>
              <th className="border p-2 text-left">HSN/SAC</th>
              <th className="border p-2 text-right">Qty</th>
              <th className="border p-2 text-right">Rate</th>
              <th className="border p-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {invoiceItems.map((item, index) => (
              <tr key={item.id}>
                <td className="border p-2">{index + 1}</td>
                <td className="border p-2">{item.description}</td>
                <td className="border p-2">{item.hsnSacCode}</td>
                <td className="border p-2 text-right">{item.quantity}</td>
                <td className="border p-2 text-right">{item.rate.toFixed(2)}</td>
                <td className="border p-2 text-right">{(item.quantity * item.rate).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-1/3">
            <div className="flex justify-between mb-1">
              <span>Subtotal:</span>
              <span>{totals.subtotal.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
            </div>
            <div className="flex justify-between mb-1">
              <span>Discount:</span>
              <span>{totals.discount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
            </div>
            <hr className="my-1"/>
            <div className="flex justify-between mb-1">
                <span>Taxable Value:</span>
                <span>{totals.taxableValue.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
            </div>
             <div className="flex justify-between mb-1">
                <span>CGST:</span>
                <span>{totals.cgst.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
            </div>
             <div className="flex justify-between mb-1">
                <span>SGST:</span>
                <span>{totals.sgst.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
            </div>
            <hr className="my-1"/>
            <div className="flex justify-between font-bold text-lg">
              <span>Total:</span>
              <span>{totals.total.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

InvoicePrintTemplate.displayName = 'InvoicePrintTemplate';
