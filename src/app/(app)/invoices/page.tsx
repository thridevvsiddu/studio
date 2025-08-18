"use client"

import Link from "next/link"
import * as React from "react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { InvoiceFormValues } from "./new/schemas"
import type { InvoicePrintProps } from "@/components/invoice-print"

const generatePDF = (invoiceData: InvoicePrintProps) => {
  const doc = new jsPDF();
  
  const storedInfo = localStorage.getItem("businessInfo");
  const businessInfo = storedInfo ? JSON.parse(storedInfo) : {
    companyName: "Karnataka Bus Body Builders",
    address: "123, Industrial Area, Bengaluru, Karnataka",
    gstin: "29AABCU9567R1Z5",
    logo: null
  };

  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  if (businessInfo.logo) {
    try {
      const img = new Image();
      img.src = businessInfo.logo;
      const margin = 15;
      const imgWidth = pageWidth - margin * 2;
      const imgHeight = (img.height * imgWidth) / img.width;
      const xPos = margin;
      doc.addImage(businessInfo.logo, 'PNG', xPos, 10, imgWidth, imgHeight);
    } catch(e) {
      console.error("Error adding logo to PDF:", e);
    }
  }
  
  doc.setFontSize(20);
  doc.text(businessInfo.companyName || "Karnataka Bus Body Builders", pageWidth / 2, 45, { align: "center" });
  doc.setFontSize(10);
  doc.text(businessInfo.address || "", pageWidth / 2, 53, { align: "center" });
  doc.text(`GSTIN: ${businessInfo.gstin || ''}`, pageWidth / 2, 58, { align: "center" });
  doc.setFontSize(16);
  doc.text("Tax Invoice", pageWidth / 2, 68, { align: "center" });

  // Customer and vehicle details
  doc.setFontSize(12);
  doc.text("Bill To:", 15, 80);
  doc.setFontSize(10);
  doc.text(`Customer Name: ${invoiceData.customerName}`, 15, 87);
  doc.text(`GSTIN: ${invoiceData.customerGstin || 'N/A'}`, 15, 92);
  doc.text(`Bus Reg. No: ${invoiceData.busRegNo}`, 120, 87);
  doc.text(`Chassis No: ${invoiceData.chassisNo}`, 120, 92);
  doc.text(`Invoice Date: ${new Date().toLocaleDateString('en-IN')}`, 120, 97);

  // Invoice items table
  autoTable(doc, {
    startY: 105,
    head: [['#', 'Description', 'HSN/SAC', 'Qty', 'Rate', 'Amount']],
    body: invoiceData.invoiceItems.map((item, index) => [
      index + 1,
      item.description,
      item.hsnSacCode,
      item.quantity,
      item.rate.toFixed(2),
      (item.quantity * item.rate).toFixed(2)
    ]),
    theme: 'grid',
    headStyles: { fillColor: [41, 128, 185] }
  });

  const finalY = (doc as any).lastAutoTable.finalY;

  // Totals section
  const totalsX = 140;
  const totalsY = finalY + 7;
  const totalsWidth = 55;
  const totalsHeight = 30;
  doc.rect(totalsX, totalsY, totalsWidth, totalsHeight);
  
  doc.setFontSize(10);
  doc.text("Subtotal:", totalsX + 5, totalsY + 6);
  doc.text(`Rs. ${invoiceData.totals.subtotal.toFixed(2)}`, totalsX + totalsWidth - 5, totalsY + 6, { align: 'right' });
  
  doc.text("Discount:", totalsX + 5, totalsY + 11);
  doc.text(`Rs. ${invoiceData.totals.discount.toFixed(2)}`, totalsX + totalsWidth - 5, totalsY + 11, { align: 'right' });
  
  doc.text("CGST:", totalsX + 5, totalsY + 16);
  doc.text(`Rs. ${invoiceData.totals.cgst.toFixed(2)}`, totalsX + totalsWidth - 5, totalsY + 16, { align: 'right' });
  
  doc.text("SGST:", totalsX + 5, totalsY + 21);
  doc.text(`Rs. ${invoiceData.totals.sgst.toFixed(2)}`, totalsX + totalsWidth - 5, totalsY + 21, { align: 'right' });
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text("Total:", totalsX + 5, totalsY + 28);
  doc.text(`Rs. ${invoiceData.totals.total.toFixed(2)}`, totalsX + totalsWidth - 5, totalsY + 28, { align: 'right' });
  doc.setFont('helvetica', 'normal');


  // Signature and Stamp
  const signatureY = finalY > 220 ? finalY + 45 : 250;
  doc.setFontSize(10);
  doc.text(`For ${businessInfo.companyName}`, 195, signatureY, { align: 'right' });
  doc.text("Authorised Signatory", 195, signatureY + 20, { align: 'right' });

  doc.save(`invoice-${invoiceData.customerName.replace(/\s/g, '_')}-${new Date().getTime()}.pdf`);
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = React.useState<InvoiceFormValues[]>([])

  React.useEffect(() => {
    const storedInvoices = localStorage.getItem("invoices")
    if (storedInvoices) {
      try {
        const parsedInvoices = JSON.parse(storedInvoices);
        if (Array.isArray(parsedInvoices)) {
          setInvoices(parsedInvoices);
        }
      } catch (error) {
        console.error("Failed to parse invoices from localStorage", error);
      }
    }
  }, [])
  
  const handlePrint = (invoice: InvoiceFormValues) => {
    const subtotal = invoice.invoiceItems.reduce(
      (acc, item) => acc + (item.quantity || 0) * (item.rate || 0),
      0
    )
    const discount = invoice.discount || 0
    const taxableValue = subtotal - discount
    const gst = invoice.invoiceItems.reduce(
      (acc, item) => {
        const itemTotal = (item.quantity || 0) * (item.rate || 0)
        const gstAmount = itemTotal * (parseFloat(item.gstPercentage) / 100)
        return acc + gstAmount
      },
      0
    )
    const total = taxableValue + gst

    const invoiceToPrint: InvoicePrintProps = {
      ...invoice,
      totals: {
        subtotal,
        discount,
        taxableValue,
        cgst: gst / 2,
        sgst: gst / 2,
        total,
      },
    };

    generatePDF(invoiceToPrint);
  };


  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Invoices</h1>
        <Button asChild>
          <Link href="/invoices/new">Create New Invoice</Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Invoices</CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Bus Reg. No</TableHead>
                  <TableHead>Total Amount</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice, index) => {
                  const subtotal = invoice.invoiceItems.reduce(
                    (acc, item) => acc + (item.quantity || 0) * (item.rate || 0),
                    0
                  )
                  const discount = invoice.discount || 0
                  const taxableValue = subtotal - discount
                  const gst = invoice.invoiceItems.reduce(
                    (acc, item) => {
                      const itemTotal = (item.quantity || 0) * (item.rate || 0)
                      const gstAmount = itemTotal * (parseFloat(item.gstPercentage) / 100)
                      return acc + gstAmount
                    },
                    0
                  )
                  const total = taxableValue + gst
                  
                  return (
                    <TableRow key={index}>
                      <TableCell>{invoice.customerName}</TableCell>
                      <TableCell>{invoice.busRegNo}</TableCell>
                      <TableCell>{total.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</TableCell>
                      <TableCell>{new Date().toLocaleDateString('en-IN')}</TableCell>
                       <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => handlePrint(invoice)}>Print Invoice</Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center text-muted-foreground py-12">
              No invoices yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
