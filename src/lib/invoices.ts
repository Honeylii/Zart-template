import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { Invoice, lineTotal } from "@/types/invoice";

export type InvoiceRow = {
  id: string;
  invoice_no: string;
  customer_name: string;
  total: number;
  data: Invoice;
  created_at: string;
  updated_at: string;
};

function totalOf(inv: Invoice) {
  const sub = inv.items.reduce((s, i) => s + lineTotal(i), 0);
  return sub + sub * (inv.serviceFeePercent / 100);
}

export async function saveInvoice(
  invoice: Invoice,
  userId: string,
  existingId?: string | null,
): Promise<string> {
  const payload = {
    user_id: userId,
    invoice_no: invoice.invoiceNo,
    customer_name: invoice.customerName,
    total: totalOf(invoice),
    data: invoice as unknown as Json,
  };
  if (existingId) {
    const { error } = await supabase.from("invoices").update(payload).eq("id", existingId);
    if (error) throw error;
    return existingId;
  }
  const { data, error } = await supabase
    .from("invoices")
    .insert(payload)
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function listInvoices(search: string): Promise<InvoiceRow[]> {
  let q = supabase
    .from("invoices")
    .select("id,invoice_no,customer_name,total,data,created_at,updated_at")
    .order("created_at", { ascending: false })
    .limit(200);
  const term = search.trim();
  if (term) {
    q = q.or(`invoice_no.ilike.%${term}%,customer_name.ilike.%${term}%`);
  }
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as unknown as InvoiceRow[];
}

export async function getInvoice(id: string): Promise<InvoiceRow | null> {
  const { data, error } = await supabase
    .from("invoices")
    .select("id,invoice_no,customer_name,total,data,created_at,updated_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as InvoiceRow | null;
}

export async function deleteInvoice(id: string) {
  const { error } = await supabase.from("invoices").delete().eq("id", id);
  if (error) throw error;
}
