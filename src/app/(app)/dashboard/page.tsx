"use client"

import Link from "next/link"
import { IndianRupee, Users, FileText } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { InvoiceFormValues } from "../invoices/new/schemas"

export default function DashboardPage() {
  const [recentInvoices, setRecentInvoices] = React.useState<InvoiceFormValues[]>([])

  React.useEffect(() => {
    const storedInvoices = localStorage.getItem("invoices")
    if (storedInvoices) {
      try {
        const allInvoices = JSON.parse(storedInvoices)
        if (Array.isArray(allInvoices)) {
            // Reverse to get the most recent first, and take the top 5
            const recent = allInvoices.reverse().slice(0, 5)
            setRecentInvoices(recent)
        }
      } catch (error) {
        console.error("Failed to parse invoices from localStorage", error)
      }
    }
  }, [])
  
  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Button asChild>
          <Link href="/invoices/new">Create New Invoice</Link>
        </Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹4,52,318.89</div>
            <p className="text-xs text-muted-foreground">
              +20.1% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Outstanding
            </CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹23,500.00</div>
            <p className="text-xs text-muted-foreground">
              From 5 customers
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12</div>
            <p className="text-xs text-muted-foreground">
              +2 since last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Invoices This Month</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+57</div>
            <p className="text-xs text-muted-foreground">
              +19.2% from last month
            </p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Recent Invoices</CardTitle>
          <CardDescription>A list of your most recent invoices.</CardDescription>
        </CardHeader>
        <CardContent>
          {recentInvoices.length > 0 ? (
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
                {recentInvoices.map((invoice, index) => {
                  const subtotal = invoice.invoiceItems.reduce(
                    (acc, item) => acc + item.quantity * item.rate,
                    0
                  );
                  const discount = invoice.discount || 0;
                  const taxableValue = subtotal - discount;
                  const gst = invoice.invoiceItems.reduce(
                    (acc, item) => {
                      const itemTotal = item.quantity * item.rate;
                      const gstAmount =
                        itemTotal * (parseFloat(item.gstPercentage) / 100);
                      return acc + gstAmount;
                    },
                    0
                  );
                  const total = taxableValue + gst;

                  return (
                    <TableRow key={index}>
                      <TableCell>{invoice.customerName}</TableCell>
                      <TableCell>{invoice.busRegNo}</TableCell>
                      <TableCell>
                        {total.toLocaleString("en-IN", {
                          style: "currency",
                          currency: "INR",
                        })}
                      </TableCell>
                       <TableCell>{new Date().toLocaleDateString('en-IN')}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center text-muted-foreground py-12">
              No recent invoices to display.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
