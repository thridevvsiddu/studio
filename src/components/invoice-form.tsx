"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"
import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, IndianRupee } from "lucide-react"
import jsPDF from "jspdf"
import autoTable from "jspdf-autotable"


import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  type InvoiceFormValues,
  invoiceFormSchema,
} from "@/app/(app)/invoices/new/schemas"
import { useToast } from "@/hooks/use-toast"
import { Separator } from "./ui/separator"
import { InvoicePrintTemplate, type InvoicePrintProps } from "./invoice-print"

const initialItem = {
  description: "",
  hsnSacCode: "",
  quantity: 1,
  rate: 0,
  gstPercentage: "18" as const,
}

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


export function InvoiceForm() {
  const { toast } = useToast()
  const router = useRouter()
  const [printData, setPrintData] = React.useState<InvoicePrintProps | null>(null);

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      customerName: "",
      customerGstin: "",
      busRegNo: "",
      chassisNo: "",
      invoiceItems: [ { ...initialItem, id: crypto.randomUUID() } ],
      discount: 0,
    },
  })

  React.useEffect(() => {
    const newInvoiceCustomer = sessionStorage.getItem('newInvoiceCustomer');
    if (newInvoiceCustomer) {
      try {
        const customerData = JSON.parse(newInvoiceCustomer);
        form.reset({
          ...form.getValues(),
          customerName: customerData.customerName,
          customerGstin: customerData.customerGstin,
          busRegNo: customerData.busRegNo,
          chassisNo: customerData.chassisNo,
        });
      } catch (e) {
        console.error("Failed to parse customer data for new invoice", e);
      } finally {
        sessionStorage.removeItem('newInvoiceCustomer');
      }
    }
  }, [form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "invoiceItems",
  })

  const watchedItems = form.watch("invoiceItems")
  const watchedDiscount = form.watch("discount")

  const totals = React.useMemo(() => {
    const subtotal = watchedItems.reduce(
      (acc, item) => acc + (item.quantity || 0) * (item.rate || 0),
      0
    )
    const discount = watchedDiscount || 0
    const taxableValue = subtotal - discount
    const gst = watchedItems.reduce(
      (acc, item) => {
        const itemTotal = (item.quantity || 0) * (item.rate || 0)
        const gstAmount = itemTotal * (parseFloat(item.gstPercentage) / 100)
        return acc + gstAmount
      },
      0
    )
    const total = taxableValue + gst

    return { subtotal, discount, taxableValue, cgst: gst / 2, sgst: gst / 2, total }
  }, [watchedItems, watchedDiscount])

  const onSubmit = (data: InvoiceFormValues) => {
    try {
      const storedInvoices = localStorage.getItem("invoices")
      const invoices = storedInvoices ? JSON.parse(storedInvoices) : []
      invoices.push(data)
      localStorage.setItem("invoices", JSON.stringify(invoices))

      const invoiceToPrint: InvoicePrintProps = {
        ...data,
        totals,
      };

      generatePDF(invoiceToPrint);
      
      toast({
        title: "Invoice Saved!",
        description: "The invoice has been saved and is downloading.",
      })
      router.push("/invoices")
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to save or print invoice.",
        variant: "destructive",
      })
    }
  }
  
  const handleItemKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (index === fields.length - 1) { // Only for the last item
        append({ ...initialItem, id: crypto.randomUUID() });
      }
    }
  };

  return (
    <>
      {printData && (
        <div style={{ display: 'none' }}>
          <InvoicePrintTemplate {...printData} />
        </div>
      )}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Customer & Vehicle Details</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. VRL Logistics" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerGstin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Customer GSTIN (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 29AAFCE... " {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="busRegNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bus Reg. No</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. KA-01-AB-1234" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="chassisNo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Chassis No</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. MKL123..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Invoice Items</CardTitle>
                  <CardDescription>Add services and spare parts.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table className="min-w-full">
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[30%] min-w-[200px]">Description</TableHead>
                          <TableHead className="w-[15%] min-w-[100px]">HSN/SAC</TableHead>
                          <TableHead className="w-[10%] min-w-[80px]">Qty</TableHead>
                          <TableHead className="w-[15%] min-w-[120px]">Rate</TableHead>
                          <TableHead className="w-[10%] min-w-[100px]">GST</TableHead>
                          <TableHead className="text-right w-[15%] min-w-[120px]">Amount</TableHead>
                          <TableHead className="w-[5%]"> </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {fields.map((field, index) => (
                          <TableRow key={field.id}>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`invoiceItems.${index}.description`}
                                render={({ field }) => (
                                  <Input placeholder="e.g. Chassis Painting" {...field} />
                                )}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`invoiceItems.${index}.hsnSacCode`}
                                render={({ field }) => <Input placeholder="9988" {...field} />}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`invoiceItems.${index}.quantity`}
                                render={({ field }) => <Input type="number" {...field} />}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`invoiceItems.${index}.rate`}
                                render={({ field }) => <Input type="number" {...field} onKeyDown={(e) => handleItemKeyDown(e, index)} />}
                              />
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`invoiceItems.${index}.gstPercentage`}
                                render={({ field }) => (
                                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {["0", "5", "12", "18", "28"].map(rate => (
                                        <SelectItem key={rate} value={rate}>{rate}%</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                )}
                              />
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.rate || 0)).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="icon" onClick={() => remove(index)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => append({ ...initialItem, id: crypto.randomUUID() })}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Add Item
                  </Button>
                </CardFooter>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-20">
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span className="font-medium">{totals.subtotal.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                    </div>
                     <FormField
                        control={form.control}
                        name="discount"
                        render={({ field }) => (
                           <FormItem className="flex items-center justify-between">
                            <FormLabel className="flex items-center">Discount</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <IndianRupee className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                  type="number"
                                  className="w-32 pl-7"
                                  {...field}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                    }
                                  }}
                                />
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                  </div>
                  <Separator />
                  <div className="space-y-2">
                     <div className="flex justify-between">
                        <span>CGST</span>
                        <span className="font-medium">{totals.cgst.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                      </div>
                       <div className="flex justify-between">
                        <span>SGST</span>
                        <span className="font-medium">{totals.sgst.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                      </div>
                  </div>
                  <Separator />
                   <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span>{totals.total.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</span>
                      </div>
                </CardContent>
                <CardFooter className="flex-col gap-2">
                  <Button type="submit" className="w-full">Save and Print</Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </form>
      </Form>
    </>
  )
}
