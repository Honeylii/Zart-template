import logo from "@/assets/zart-logo.jpg";
import { Invoice, fmt, lineTotal } from "@/types/invoice";

export function InvoiceTemplate({ invoice }: { invoice: Invoice }) {
  const subtotal = invoice.items.reduce((s, i) => s + lineTotal(i), 0);
  const fee = subtotal * (invoice.serviceFeePercent / 100);
  const total = subtotal + fee;

  return (
    <div
      id="invoice-print"
      className="relative mx-auto bg-white text-foreground shadow-sm"
      style={{
        width: "210mm",
        minHeight: "297mm",
        padding: "18mm 16mm 22mm",
        fontSize: "11pt",
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <img src={logo} alt="Zart" className="h-16 w-auto" />
      </div>

      <div className="mt-10 text-center">
        <h1
          className="font-extrabold tracking-wide text-primary"
          style={{ fontSize: "34pt", letterSpacing: "0.02em" }}
        >
          INVOICE
        </h1>
        <div className="mt-3 h-px w-full bg-primary/30" />
      </div>

      {/* Meta */}
      <div className="mt-6 grid grid-cols-2 gap-y-4 gap-x-8">
        <div className="space-y-4">
          <Field label="DATE:" value={invoice.date} />
          <Field label="INVOICE #" value={invoice.invoiceNo} />
          <Field label="CUSTOMER ID:" value={invoice.customerId} />
        </div>
        <div className="text-right">
          <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 justify-end">
            <span className="text-accent font-semibold tracking-wide text-left">TO:</span>
            <span className="text-right break-words">{invoice.customerName}</span>
          </div>
        </div>
      </div>

      {/* Salesperson row */}
      <div className="mt-8 grid grid-cols-4 text-[10pt] font-semibold tracking-wide text-accent">
        <div>SALESPERSON</div>
        <div>JOB</div>
        <div>PAYMENT TERMS</div>
        <div>DUE DATE</div>
      </div>
      <div className="mt-1 grid grid-cols-4 rounded-sm border border-primary/20 bg-primary-soft/50">
        <Cell>{invoice.salesperson}</Cell>
        <Cell>{invoice.job}</Cell>
        <Cell>{invoice.paymentTerms}</Cell>
        <Cell>{invoice.dueDate}</Cell>
      </div>

      {/* Items table */}
      <table className="mt-8 w-full border-collapse text-[10.5pt]">
        <thead>
          <tr className="text-accent">
            <Th className="w-[8%]">S/N</Th>
            <Th className="w-[44%] text-left">
              DESCRIPTION –<span className="font-bold">{invoice.descriptionHeader}</span>
            </Th>
            <Th className="w-[12%]">QUANTITY</Th>
            <Th className="w-[18%]">UNIT PRICE</Th>
            <Th className="w-[18%]">LINE TOTAL</Th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it, i) => (
            <tr key={it.id} className="border-t border-primary/15 align-top">
              <Td className="text-center text-primary">
                {String(i + 1).padStart(2, "0")}
              </Td>
              <Td className="break-words">{it.description}</Td>
              <Td className="text-center">{it.quantity}</Td>
              <Td className="text-right">{fmt(it.unitPrice)}</Td>
              <Td className="text-right">{fmt(lineTotal(it))}</Td>
            </tr>
          ))}
          {/* spacer */}
          <tr className="border-t border-primary/15">
            <Td colSpan={5}>&nbsp;</Td>
          </tr>
          <tr className="border-t border-primary/15 bg-primary-soft/40">
            <Td colSpan={3} />
            <Td className="text-right font-semibold text-accent">SUBTOTAL</Td>
            <Td className="text-right">{fmt(subtotal)}</Td>
          </tr>
          <tr className="border-t border-primary/15 bg-primary-soft/40">
            <Td colSpan={3} />
            <Td className="text-right font-semibold text-accent">
              ZART SERVICE FEE @{invoice.serviceFeePercent}%
            </Td>
            <Td className="text-right">{fmt(fee)}</Td>
          </tr>
          <tr className="border-t border-primary/15 bg-primary-soft">
            <Td className="text-center text-accent font-bold">**</Td>
            <Td colSpan={2} />
            <Td className="text-right font-bold text-accent">TOTAL</Td>
            <Td className="text-right font-bold">{fmt(total)}</Td>
          </tr>
        </tbody>
      </table>

      {/* Bank details */}
      <div className="mt-8 space-y-1 text-[10.5pt] text-accent font-semibold">
        <div>
          <span>ACCOUNT NAME:</span> <span className="text-foreground">{invoice.accountName}</span>
        </div>
        <div>
          <span>ACCOUNT NUMBER:</span>{" "}
          <span className="text-foreground">{invoice.accountNumber}</span>
        </div>
        <div>
          <span>BANK NAME:</span> <span className="text-foreground">{invoice.bankName}</span>
        </div>
      </div>

      <div className="mt-12 text-center text-primary text-[10.5pt]">
        <div>ALL PAYMENT TO BE MADE TO ZART ACCOUNT</div>
        <div>Thank you for your business!</div>
      </div>

      {/* Footer bar */}
      <div
        className="absolute left-0 right-0 bottom-0 flex justify-end"
        style={{ marginTop: "10mm" }}
      >
        <div
          className="bg-primary text-primary-foreground text-[10pt] font-medium"
          style={{
            padding: "10px 24px 10px 32px",
            borderTopLeftRadius: "20px",
            minWidth: "60%",
          }}
        >
          <div className="flex items-center justify-end gap-6">
            <span>{invoice.address}</span>
            <span className="opacity-60">|</span>
            <span>{invoice.phones}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-accent font-semibold tracking-wide text-[10pt]">{label}</div>
      <div className="mt-0.5 break-words">{value}</div>
    </div>
  );
}
function Cell({ children }: { children: React.ReactNode }) {
  return <div className="px-3 py-2 text-[10.5pt] break-words">{children}</div>;
}
function Th({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`px-3 py-2 text-center font-semibold tracking-wide text-[10pt] ${className}`}
    >
      {children}
    </th>
  );
}
function Td({
  children,
  colSpan,
  className = "",
}: {
  children?: React.ReactNode;
  colSpan?: number;
  className?: string;
}) {
  return (
    <td colSpan={colSpan} className={`px-3 py-2 align-top ${className}`}>
      {children}
    </td>
  );
}
