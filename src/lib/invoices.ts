import { Invoice, lineTotal } from "@/types/invoice";

const KEY = "zart.invoices";

export type InvoiceRow = {
  id: string;
  invoice_no: string;
  customer_name: string;
  total: number;
  data: Invoice;
  created_at: string;
  updated_at: string;
};

function readAll(): InvoiceRow[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as InvoiceRow[]) : [];
  } catch {
    return [];
  }
}

function writeAll(rows: InvoiceRow[]) {
  localStorage.setItem(KEY, JSON.stringify(rows));
}

function totalOf(inv: Invoice) {
  const sub = inv.items.reduce((s, i) => s + lineTotal(i), 0);
  return sub + sub * (inv.serviceFeePercent / 100);
}

export async function saveInvoice(
  invoice: Invoice,
  _userId: string | null,
  existingId?: string | null,
): Promise<string> {
  const rows = readAll();
  const now = new Date().toISOString();
  if (existingId) {
    const idx = rows.findIndex((r) => r.id === existingId);
    if (idx >= 0) {
      rows[idx] = {
        ...rows[idx],
        invoice_no: invoice.invoiceNo,
        customer_name: invoice.customerName,
        total: totalOf(invoice),
        data: invoice,
        updated_at: now,
      };
      writeAll(rows);
      return existingId;
    }
  }
  const id = crypto.randomUUID();
  rows.unshift({
    id,
    invoice_no: invoice.invoiceNo,
    customer_name: invoice.customerName,
    total: totalOf(invoice),
    data: invoice,
    created_at: now,
    updated_at: now,
  });
  writeAll(rows);
  return id;
}

export async function listInvoices(search: string): Promise<InvoiceRow[]> {
  const rows = readAll();
  const term = search.trim().toLowerCase();
  if (!term) return rows;
  return rows.filter(
    (r) =>
      r.invoice_no.toLowerCase().includes(term) ||
      (r.customer_name || "").toLowerCase().includes(term),
  );
}

export async function getInvoice(id: string): Promise<InvoiceRow | null> {
  return readAll().find((r) => r.id === id) ?? null;
}

export async function deleteInvoice(id: string) {
  writeAll(readAll().filter((r) => r.id !== id));
}
