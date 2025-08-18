"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm } from "react-hook-form"
import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2, IndianRupee } from "lucide-react"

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

const initialItem = {
  description: "",
  hsnSacCode: "",
  quantity: 1,
  rate: 0,
  gstPercentage: "18" as const,
}

export function InvoiceForm() {
  const { toast } = useToast()
  const router = useRouter()
  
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
      
      toast({
        title: "Invoice Saved!",
        description: "The invoice has been saved successfully.",
      })
      router.push("/invoices")
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to save invoice.",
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
