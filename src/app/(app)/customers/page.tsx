"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useToast } from "@/hooks/use-toast"
import type { InvoiceFormValues } from "../invoices/new/schemas"

const customerSchema = z.object({
  id: z.string(),
  customerName: z.string().min(1, "Customer name is required."),
  customerGstin: z.string().optional(),
  busRegNo: z.string().min(1, "Bus registration number is required."),
  chassisNo: z.string().min(1, "Chassis number is required."),
})

export type Customer = z.infer<typeof customerSchema>;

export default function CustomersPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [customers, setCustomers] = React.useState<Customer[]>([])
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)

  const form = useForm<Omit<Customer, 'id'>>({
    resolver: zodResolver(customerSchema.omit({ id: true })),
    defaultValues: {
      customerName: "",
      customerGstin: "",
      busRegNo: "",
      chassisNo: "",
    },
  })

  React.useEffect(() => {
    const storedInvoices = localStorage.getItem("invoices");
    const storedCustomers = localStorage.getItem("customers");
    const allCustomersMap = new Map<string, Customer>();

    // Process manually added customers first
    if (storedCustomers) {
      try {
        const parsedCustomers: Customer[] = JSON.parse(storedCustomers);
        if (Array.isArray(parsedCustomers)) {
          parsedCustomers.forEach(customer => {
            allCustomersMap.set(customer.busRegNo.toUpperCase(), customer);
          });
        }
      } catch (error) {
        console.error("Failed to parse customers from localStorage", error);
      }
    }

    // Process customers from invoices, overwriting if busRegNo is the same
    if (storedInvoices) {
        try {
            const parsedInvoices: InvoiceFormValues[] = JSON.parse(storedInvoices);
            if (Array.isArray(parsedInvoices)) {
                parsedInvoices.forEach((invoice, index) => {
                    const customerFromInvoice: Customer = {
                        id: `${invoice.busRegNo}-${index}`,
                        customerName: invoice.customerName,
                        customerGstin: invoice.customerGstin,
                        busRegNo: invoice.busRegNo,
                        chassisNo: invoice.chassisNo,
                    };
                    allCustomersMap.set(customerFromInvoice.busRegNo.toUpperCase(), customerFromInvoice);
                });
            }
        } catch (error) {
            console.error("Failed to parse invoices from localStorage", error);
        }
    }
    
    setCustomers(Array.from(allCustomersMap.values()));

  }, [])

  const onSubmit = (data: Omit<Customer, 'id'>) => {
    try {
      const storedCustomers = localStorage.getItem("customers")
      const allCustomers = storedCustomers ? JSON.parse(storedCustomers) : []
      const newCustomer = { ...data, id: crypto.randomUUID() };
      
      const existingCustomerIndex = allCustomers.findIndex(
        (c: Customer) => c.busRegNo.toUpperCase() === newCustomer.busRegNo.toUpperCase()
      );

      if (existingCustomerIndex !== -1) {
        allCustomers[existingCustomerIndex] = newCustomer;
      } else {
        allCustomers.push(newCustomer);
      }
      
      localStorage.setItem("customers", JSON.stringify(allCustomers))

      // Refresh the merged customer list in the state
      const allCustomersMap = new Map<string, Customer>();
      allCustomers.forEach(customer => {
        allCustomersMap.set(customer.busRegNo.toUpperCase(), customer);
      });
       const storedInvoices = localStorage.getItem("invoices");
       if (storedInvoices) {
         const parsedInvoices: InvoiceFormValues[] = JSON.parse(storedInvoices);
          parsedInvoices.forEach((invoice, index) => {
              const customerFromInvoice: Customer = {
                  id: `${invoice.busRegNo}-${index}`,
                  customerName: invoice.customerName,
                  customerGstin: invoice.customerGstin,
                  busRegNo: invoice.busRegNo,
                  chassisNo: invoice.chassisNo,
              };
              allCustomersMap.set(customerFromInvoice.busRegNo.toUpperCase(), customerFromInvoice);
          });
       }
      setCustomers(Array.from(allCustomersMap.values()));

      toast({
        title: "Customer Saved!",
        description: "The customer has been added/updated.",
      })
      form.reset()
      setIsDialogOpen(false)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save customer.",
        variant: "destructive",
      })
    }
  }

  const handleCreateInvoice = (customer: Customer) => {
    sessionStorage.setItem('newInvoiceCustomer', JSON.stringify(customer));
    router.push('/invoices/new');
  };

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Customers</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>Add New Customer</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle>Add New Customer</DialogTitle>
              <DialogDescription>
                Enter the customer and vehicle details below.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  </div>
                <DialogFooter>
                  <Button type="submit">Save Customer</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Customer List</CardTitle>
        </CardHeader>
        <CardContent>
          {customers.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer Name</TableHead>
                  <TableHead>Bus Reg. No</TableHead>
                  <TableHead>Chassis No</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>{customer.customerName}</TableCell>
                    <TableCell>{customer.busRegNo}</TableCell>
                    <TableCell>{customer.chassisNo}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" onClick={() => handleCreateInvoice(customer)}>Create Invoice</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center text-muted-foreground py-12">
              No customers found. Create an invoice or click "Add New Customer" to get started.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
