export type InvoiceItem = {
  id: string;
  description: string;
  quantity: string; // string to allow "LMS"
  unitPrice: number;
};

export type Invoice = {
  date: string;
  invoiceNo: string;
  customerId: string;
  customerName: string;
  salesperson: string;
  job: string;
  paymentTerms: string;
  dueDate: string;
  descriptionHeader: string; // e.g. "AC WORKS"
  items: InvoiceItem[];
  serviceFeePercent: number;
  accountName: string;
  accountNumber: string;
  bankName: string;
  address: string;
  phones: string;
  leads: string;
};

export const isLumpSum = (q: string) => /lms/i.test(q || "");

export const isBlankItem = (it: InvoiceItem) =>
  !(it.description || "").trim() && !(it.quantity || "").trim() && !Number(it.unitPrice);

export const quantityValue = (q: string) => {
  const raw = (q || "").trim();
  if (!raw || isLumpSum(raw)) return 1;

  const match = raw.replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
  const parsed = match ? Number(match[0]) : NaN;

  return Number.isFinite(parsed) ? parsed : 1;
};

export const lineTotal = (it: InvoiceItem) => {
  if (isBlankItem(it)) return 0;
  const price = Number(it.unitPrice) || 0;
  if (isLumpSum(it.quantity)) return price;
  return quantityValue(it.quantity) * price;
};

export const fmt = (n: number) =>
  new Intl.NumberFormat("en-NG", { maximumFractionDigits: 2 }).format(n);
