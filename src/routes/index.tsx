import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Invoice } from "@/types/invoice";
import { InvoiceForm } from "@/components/InvoiceForm";
import { InvoiceTemplate } from "@/components/InvoiceTemplate";
import { Button } from "@/components/ui/button";
import { Printer, FileText } from "lucide-react";
import { exportInvoiceDocx } from "@/lib/exportDocx";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Zart Invoice Generator" },
      {
        name: "description",
        content:
          "Create branded Zart invoices with live preview and one-click PDF export.",
      },
    ],
  }),
  component: Index,
});

const today = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

const defaultInvoice: Invoice = {
  date: today(),
  invoiceNo: "164",
  customerId: "ZRT-0164",
  customerName: "Ms. Sule",
  salesperson: "Ifedamola",
  job: "Sales",
  paymentTerms: "Due on receipt",
  dueDate: today(),
  descriptionHeader: "AC WORKS",
  serviceFeePercent: 10,
  items: [
    { id: crypto.randomUUID(), description: "Pipe (Installation)", quantity: "LMS", unitPrice: 12000 },
    { id: crypto.randomUUID(), description: "Wire- 2.5m (Yards)", quantity: "2", unitPrice: 1500 },
    { id: crypto.randomUUID(), description: "Refrigerant (Gas) Liter", quantity: "1", unitPrice: 15000 },
    { id: crypto.randomUUID(), description: "Hanger (Outdoor)", quantity: "LMS", unitPrice: 8000 },
    { id: crypto.randomUUID(), description: "Servicing (Discounted)", quantity: "LMS", unitPrice: 5000 },
    { id: crypto.randomUUID(), description: "Charging Valve (Outdoor)", quantity: "1", unitPrice: 4000 },
    { id: crypto.randomUUID(), description: "Workmanship", quantity: "LMS", unitPrice: 30000 },
  ],
  accountName: "ZART TECHNOLOGY LIMITED",
  accountNumber: "6493475414 (NGN)",
  bankName: "MONIEPOINT MFB",
  address: "26 Ilelayo Street, Surulere Lagos",
  phones: "08140633060, 08028013171",
};

function Index() {
  const [invoice, setInvoice] = useState<Invoice>(defaultInvoice);

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print sticky top-0 z-10 border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-3">
          <div>
            <h1 className="text-lg font-bold text-primary">Zart Invoice Generator</h1>
            <p className="text-xs text-muted-foreground">
              Fill the form, preview live, export as PDF.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => exportInvoiceDocx(invoice)}>
              <FileText className="size-4 mr-2" /> Download DOCX
            </Button>
            <Button onClick={() => window.print()}>
              <Printer className="size-4 mr-2" /> Download PDF
            </Button>
          </div>

        </div>
      </header>

      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[minmax(380px,520px)_1fr]">
        <section className="no-print">
          <InvoiceForm invoice={invoice} onChange={setInvoice} />
        </section>
        <section>
          <div className="overflow-auto">
            <InvoiceTemplate invoice={invoice} />
          </div>
        </section>
      </main>
    </div>
  );
}
