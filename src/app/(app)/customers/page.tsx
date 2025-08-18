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

const customerSchema = z.object({
  id: z.string(),
  customerName: z.string().min(1, "Customer name is required."),
  customerGstin: z.string().optional(),
  busRegNo: z.string().min(1, "Bus registration number is required."),
  chassisNo: z.string().min(1, "Chassis number is required."),
})

type CustomerFormValues = z.infer<typeof customerSchema>

export default function CustomersPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [customers, setCustomers] = React.useState<CustomerFormValues[]>([])
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)

  const form = useForm<Omit<CustomerFormValues, 'id'>>({
    resolver: zodResolver(customerSchema.omit({ id: true })),
    defaultValues: {
      customerName: "",
      customerGstin: "",
      busRegNo: "",
      chassisNo: "",
    },
  })

  React.useEffect(() => {
    const storedCustomers = localStorage.getItem("customers")
    if (storedCustomers) {
      try {
        const parsedCustomers = JSON.parse(storedCustomers)
        if (Array.isArray(parsedCustomers)) {
          setCustomers(parsedCustomers)
        }
      } catch (error) {
        console.error("Failed to parse customers from localStorage", error)
      }
    }
  }, [])

  const onSubmit = (data: Omit<CustomerFormValues, 'id'>) => {
    try {
      const storedCustomers = localStorage.getItem("customers")
      const allCustomers = storedCustomers ? JSON.parse(storedCustomers) : []
      const newCustomer = { ...data, id: crypto.randomUUID() };
      allCustomers.push(newCustomer)
      localStorage.setItem("customers", JSON.stringify(allCustomers))
      setCustomers(allCustomers)
      toast({
        title: "Customer Saved!",
        description: "The new customer has been added.",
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

  const handleCreateInvoice = (customer: CustomerFormValues) => {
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
              No customers found. Click "Add New Customer" to get started.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
