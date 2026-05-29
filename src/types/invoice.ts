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
};

export const isLumpSum = (q: string) => /lms/i.test(q || "");

export const lineTotal = (it: InvoiceItem) => {
  const price = Number(it.unitPrice) || 0;
  if (isLumpSum(it.quantity)) return price;
  const q = Number(it.quantity);
  const qty = Number.isFinite(q) && it.quantity.trim() !== "" ? q : 1;
  return qty * price;
};

export const fmt = (n: number) =>
  new Intl.NumberFormat("en-NG", { maximumFractionDigits: 2 }).format(n);
