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
    phone: "N/A",
    logo: null
  };

  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header
  const header = () => {
    // Logo
    if (businessInfo.logo) {
      try {
        doc.addImage(businessInfo.logo, 'PNG', 15, 10, 40, 20);
      } catch(e) {
        console.error("Error adding logo to PDF:", e);
      }
    }
  
    // Company Info
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(businessInfo.companyName, pageWidth / 2, 15, { align: "center" });
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(businessInfo.address, pageWidth / 2, 22, { align: "center" });
    doc.text(`GSTIN: ${businessInfo.gstin}`, pageWidth / 2, 29, { align: "center" });
    
    // Phone
    doc.text(`Ph: ${businessInfo.phone || 'N/A'}`, pageWidth - 15, 15, { align: 'right' });
    
    // Line Separator
    doc.setDrawColor(180);
    doc.line(15, 35, pageWidth - 15, 35);
  };
  
  // Footer
  const footer = () => {
    const pageCount = doc.internal.pages.length;
    doc.setFontSize(8);
    doc.text(`Page ${doc.internal.getCurrentPageInfo().pageNumber} of ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.setFontSize(10);
    doc.text("NAGENDRAPPA P: 9880053110", 15, pageHeight - 20);
    doc.text("VIVEK N PAIYLDAR: 7090865487", 15, pageHeight - 15);
  };
  
  header();

  doc.setFontSize(16);
  doc.text("Tax Invoice", pageWidth / 2, 48, { align: "center" });

  // Customer and vehicle details
  doc.setFontSize(12);
  doc.text("Bill To:", 15, 60);
  doc.setFontSize(10);
  doc.text(`Customer Name: ${invoiceData.customerName}`, 15, 67);
  doc.text(`GSTIN: ${invoiceData.customerGstin || 'N/A'}`, 15, 72);
  doc.text(`Bus Reg. No: ${invoiceData.busRegNo}`, 120, 67);
  doc.text(`Chassis No: ${invoiceData.chassisNo}`, 120, 72);
  doc.text(`Invoice Date: ${new Date().toLocaleDateString('en-IN')}`, 120, 77);

  // Invoice items table
  autoTable(doc, {
    startY: 85,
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
    headStyles: { fillColor: [41, 128, 185] },
    didDrawPage: (data) => {
      if (data.pageNumber === doc.internal.pages.length) {
        footer();
      }
      header();
    }
  });

  const finalY = (doc as any).lastAutoTable.finalY;

  // Totals section
  const totalsX = 140;
  let totalsY = finalY + 7;
  // If totals section overflows, add a new page
  if (totalsY > pageHeight - 60) {
    doc.addPage();
    totalsY = 40; 
  }

  const totalsWidth = 55;
  const totalsHeight = 35; // Increased height
  doc.rect(totalsX, totalsY, totalsWidth, totalsHeight);
  
  doc.setFontSize(10);
  let yPos = totalsY + 6;
  doc.text("Subtotal:", totalsX + 5, yPos);
  doc.text(`Rs. ${invoiceData.totals.subtotal.toFixed(2)}`, totalsX + totalsWidth - 5, yPos, { align: 'right' });
  
  yPos += 6;
  doc.text("Discount:", totalsX + 5, yPos);
  doc.text(`Rs. ${invoiceData.totals.discount.toFixed(2)}`, totalsX + totalsWidth - 5, yPos, { align: 'right' });
  
  yPos += 6;
  doc.text("CGST:", totalsX + 5, yPos);
  doc.text(`Rs. ${invoiceData.totals.cgst.toFixed(2)}`, totalsX + totalsWidth - 5, yPos, { align: 'right' });
  
  yPos += 6;
  doc.text("SGST:", totalsX + 5, yPos);
  doc.text(`Rs. ${invoiceData.totals.sgst.toFixed(2)}`, totalsX + totalsWidth - 5, yPos, { align: 'right' });
  
  doc.setLineWidth(0.5);
  doc.line(totalsX, yPos + 3, totalsX + totalsWidth, yPos + 3);

  yPos += 9;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text("Total:", totalsX + 5, yPos);
  doc.text(`Rs. ${invoiceData.totals.total.toFixed(2)}`, totalsX + totalsWidth - 5, yPos, { align: 'right' });
  doc.setFont('helvetica', 'normal');

  // Signature and Stamp
  let signatureY = finalY + 10;
  if (signatureY > pageHeight - 40) {
    doc.addPage();
    signatureY = 40;
  }
  doc.setFontSize(10);
  doc.text(`For ${businessInfo.companyName}`, 195, signatureY, { align: 'right' });
  doc.text("Authorised Signatory", 195, signatureY + 20, { align: 'right' });
  doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 195, signatureY + 10, { align: 'right' });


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
