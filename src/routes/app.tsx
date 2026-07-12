import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Invoice } from "@/types/invoice";
import { InvoiceForm } from "@/components/InvoiceForm";
import { InvoiceTemplate } from "@/components/InvoiceTemplate";
import { AppNav } from "@/components/AppNav";
import { Button } from "@/components/ui/button";
import { Printer, FileText, Save } from "lucide-react";
import { exportInvoiceDocx } from "@/lib/exportDocx";
import { getBrand } from "@/lib/profile";
import { getInvoice, saveInvoice } from "@/lib/invoices";
import { DEFAULT_BRAND, invoiceColors } from "@/lib/brand";
import { toast } from "sonner";

export const Route = createFileRoute("/app")({
  validateSearch: (s: Record<string, unknown>) => ({ id: (s.id as string) || undefined }),
  component: AppPage,
});

const today = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

const blankInvoice = (): Invoice => ({
  date: today(),
  invoiceNo: "",
  customerId: "",
  customerName: "",
  salesperson: "",
  job: "",
  paymentTerms: "Due on receipt",
  dueDate: today(),
  descriptionHeader: "AC WORKS",
  serviceFeePercent: 10,
  items: [{ id: crypto.randomUUID(), description: "", quantity: "1", unitPrice: 0 }],
  accountName: DEFAULT_BRAND.accountName,
  accountNumber: DEFAULT_BRAND.accountNumber,
  bankName: DEFAULT_BRAND.bankName,
  address: DEFAULT_BRAND.address,
  phones: DEFAULT_BRAND.phones,
  leads: "",
});

function AppPage() {
  const navigate = useNavigate();
  const { id } = useSearch({ from: "/app" });
  const [invoice, setInvoice] = useState<Invoice>(blankInvoice);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [brand, setBrand] = useState(DEFAULT_BRAND);

  useEffect(() => {
    document.title = "New invoice — Zart Invoices";
    setBrand(getBrand());
  }, []);

  useEffect(() => {
    if (!id) return;
    getInvoice(id).then((row) => {
      if (row) {
        setInvoice(row.data);
        setCurrentId(row.id);
      }
    });
  }, [id]);

  useEffect(() => {
    if (currentId) return;
    setInvoice((prev) =>
      prev.invoiceNo || prev.customerName
        ? prev
        : {
            ...prev,
            accountName: brand.accountName,
            accountNumber: brand.accountNumber,
            bankName: brand.bankName,
            address: brand.address,
            phones: brand.phones,
          },
    );
  }, [brand, currentId]);

  const handleSave = async () => {
    if (!invoice.invoiceNo.trim()) {
      toast.error("Add an invoice number first");
      return;
    }
    setSaving(true);
    try {
      const savedId = await saveInvoice(invoice, null, currentId);
      setCurrentId(savedId);
      navigate({ to: "/app", search: { id: savedId }, replace: true });
      toast.success(currentId ? "Invoice updated" : "Invoice saved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <div className="no-print mx-auto max-w-[1600px] px-6 pt-4 flex items-center justify-between">
        <div>
          <h1 className="text-base font-semibold">
            {currentId ? `Editing invoice #${invoice.invoiceNo}` : "New invoice"}
          </h1>
          <p className="text-xs text-muted-foreground">
            Fill the form, preview live, save and export.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSave} disabled={saving}>
            <Save className="size-4 mr-2" /> {currentId ? "Update" : "Save"}
          </Button>
          <Button variant="outline" onClick={() => exportInvoiceDocx(invoice, brand, invoiceColors)}>
            <FileText className="size-4 mr-2" /> DOCX
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="size-4 mr-2" /> PDF
          </Button>
        </div>
      </div>
      <main className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 px-6 py-6 lg:grid-cols-[minmax(380px,520px)_1fr]">
        <section className="no-print">
          <InvoiceForm invoice={invoice} onChange={setInvoice} />
        </section>
        <section>
          <div className="overflow-auto">
            <InvoiceTemplate invoice={invoice} brand={brand} invoiceColors={invoiceColors} />
          </div>
        </section>
      </main>
    </div>
  );
}
