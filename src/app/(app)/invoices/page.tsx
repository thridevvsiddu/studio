"use client"

import Link from "next/link"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { InvoiceFormValues } from "./new/schemas"

export default function InvoicesPage() {
  const [invoices, setInvoices] = React.useState<InvoiceFormValues[]>([])

  React.useEffect(() => {
    const storedInvoices = localStorage.getItem("invoices")
    if (storedInvoices) {
      setInvoices(JSON.parse(storedInvoices))
    }
  }, [])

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
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice, index) => {
                  const subtotal = invoice.invoiceItems.reduce(
                    (acc, item) => acc + item.quantity * item.rate,
                    0
                  )
                  const discount = invoice.discount || 0
                  const taxableValue = subtotal - discount
                  const gst = invoice.invoiceItems.reduce(
                    (acc, item) => {
                      const itemTotal = item.quantity * item.rate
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
