import { InvoiceForm } from "@/components/invoice-form"

export default function NewInvoicePage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Create New Invoice</h1>
      </div>
      <InvoiceForm />
    </div>
  )
}
