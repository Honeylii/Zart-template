import { Invoice, InvoiceItem } from "@/types/invoice";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2, Plus } from "lucide-react";

type Props = {
  invoice: Invoice;
  onChange: (next: Invoice) => void;
};

export function InvoiceForm({ invoice, onChange }: Props) {
  const set = <K extends keyof Invoice>(k: K, v: Invoice[K]) =>
    onChange({ ...invoice, [k]: v });

  const setItem = (id: string, patch: Partial<InvoiceItem>) =>
    onChange({
      ...invoice,
      items: invoice.items.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    });

  const addItem = () =>
    onChange({
      ...invoice,
      items: [
        ...invoice.items,
        { id: crypto.randomUUID(), description: "", quantity: "1", unitPrice: 0 },
      ],
    });

  const removeItem = (id: string) =>
    onChange({ ...invoice, items: invoice.items.filter((i) => i.id !== id) });

  return (
    <div className="space-y-6">
      <Section title="Invoice details">
        <Grid>
          <Field label="Date">
            <Input value={invoice.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
          <Field label="Invoice #">
            <Input
              value={invoice.invoiceNo}
              onChange={(e) => set("invoiceNo", e.target.value)}
            />
          </Field>
          <Field label="Customer ID">
            <Input
              value={invoice.customerId}
              onChange={(e) => set("customerId", e.target.value)}
            />
          </Field>
          <Field label="Customer name">
            <Input
              value={invoice.customerName}
              onChange={(e) => set("customerName", e.target.value)}
            />
          </Field>
          <Field label="Salesperson">
            <Input
              value={invoice.salesperson}
              onChange={(e) => set("salesperson", e.target.value)}
            />
          </Field>
          <Field label="Job">
            <Input value={invoice.job} onChange={(e) => set("job", e.target.value)} />
          </Field>
          <Field label="Payment terms">
            <Input
              value={invoice.paymentTerms}
              onChange={(e) => set("paymentTerms", e.target.value)}
            />
          </Field>
          <Field label="Due date">
            <Input
              value={invoice.dueDate}
              onChange={(e) => set("dueDate", e.target.value)}
            />
          </Field>
          <Field label="Description header (e.g. AC WORKS)">
            <Input
              value={invoice.descriptionHeader}
              onChange={(e) => set("descriptionHeader", e.target.value)}
            />
          </Field>
          <Field label="Service fee %">
            <Input
              type="number"
              value={invoice.serviceFeePercent}
              onChange={(e) =>
                set("serviceFeePercent", Number(e.target.value) || 0)
              }
            />
          </Field>
        </Grid>
      </Section>

      <Section
        title="Items"
        action={
          <Button size="sm" variant="outline" onClick={addItem}>
            <Plus className="size-4 mr-1" /> Add item
          </Button>
        }
      >
        <div className="space-y-2">
          {invoice.items.map((it, idx) => (
            <div
              key={it.id}
              className="grid grid-cols-[28px_1fr_90px_120px_36px] items-center gap-2"
            >
              <div className="text-xs text-muted-foreground text-center">
                {String(idx + 1).padStart(2, "0")}
              </div>
              <Input
                placeholder="Description"
                value={it.description}
                onChange={(e) => setItem(it.id, { description: e.target.value })}
              />
              <Input
                placeholder="Qty / LMS"
                value={it.quantity}
                onChange={(e) => setItem(it.id, { quantity: e.target.value })}
              />
              <Input
                type="number"
                placeholder="Unit price"
                value={it.unitPrice}
                onChange={(e) =>
                  setItem(it.id, { unitPrice: Number(e.target.value) || 0 })
                }
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeItem(it.id)}
                aria-label="Remove item"
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Bank details">
        <Grid>
          <Field label="Account name">
            <Input
              value={invoice.accountName}
              onChange={(e) => set("accountName", e.target.value)}
            />
          </Field>
          <Field label="Account number">
            <Input
              value={invoice.accountNumber}
              onChange={(e) => set("accountNumber", e.target.value)}
            />
          </Field>
          <Field label="Bank name">
            <Input
              value={invoice.bankName}
              onChange={(e) => set("bankName", e.target.value)}
            />
          </Field>
          <Field label="Address">
            <Input
              value={invoice.address}
              onChange={(e) => set("address", e.target.value)}
            />
          </Field>
          <Field label="Phones">
            <Input
              value={invoice.phones}
              onChange={(e) => set("phones", e.target.value)}
            />
          </Field>
        </Grid>
      </Section>
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold tracking-wide text-accent uppercase">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </div>
  );
}
function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
