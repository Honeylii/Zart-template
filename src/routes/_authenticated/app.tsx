import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Invoice } from "@/types/invoice";
import { InvoiceForm } from "@/components/InvoiceForm";
import { InvoiceTemplate } from "@/components/InvoiceTemplate";
import { AppNav } from "@/components/AppNav";
import { Button } from "@/components/ui/button";
import { Printer, FileText, Save } from "lucide-react";
import { exportInvoiceDocx } from "@/lib/exportDocx";
import { useAuth } from "@/hooks/useAuth";
import { getMyBrand } from "@/lib/profile";
import { getInvoice, saveInvoice } from "@/lib/invoices";
import { DEFAULT_BRAND } from "@/lib/brand";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/app")({
  head: () => ({ meta: [{ title: "New invoice — Zart Invoices" }] }),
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
  items: [
    { id: crypto.randomUUID(), description: "", quantity: "1", unitPrice: 0 },
  ],
  accountName: DEFAULT_BRAND.accountName,
  accountNumber: DEFAULT_BRAND.accountNumber,
  bankName: DEFAULT_BRAND.bankName,
  address: DEFAULT_BRAND.address,
  phones: DEFAULT_BRAND.phones,
});

function AppPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useSearch({ from: "/_authenticated/app" });
  const [invoice, setInvoice] = useState<Invoice>(blankInvoice);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const { data: brand } = useQuery({
    queryKey: ["brand", user?.id],
    queryFn: () => getMyBrand(user!.id),
    enabled: !!user,
  });

  // Load existing invoice if ?id=
  useEffect(() => {
    if (!id) return;
    getInvoice(id).then((row) => {
      if (row) {
        setInvoice(row.data);
        setCurrentId(row.id);
      }
    });
  }, [id]);

  // Apply brand bank info to blank invoice
  useEffect(() => {
    if (!brand || currentId) return;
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

  const effectiveBrand = brand ?? DEFAULT_BRAND;

  const handleSave = async () => {
    if (!user) return;
    if (!invoice.invoiceNo.trim()) {
      toast.error("Add an invoice number first");
      return;
    }
    setSaving(true);
    try {
      const savedId = await saveInvoice(invoice, user.id, currentId);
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
          <Button variant="outline" onClick={() => exportInvoiceDocx(invoice, effectiveBrand)}>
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
            <InvoiceTemplate invoice={invoice} brand={effectiveBrand} />
          </div>
        </section>
      </main>
    </div>
  );
}
