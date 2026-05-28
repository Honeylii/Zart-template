import { Brand } from "@/lib/brand";
import { Invoice, fmt, lineTotal } from "@/types/invoice";

export function InvoiceTemplate({ invoice, brand }: { invoice: Invoice; brand: Brand }) {
  const subtotal = invoice.items.reduce((s, i) => s + lineTotal(i), 0);
  const fee = subtotal * (invoice.serviceFeePercent / 100);
  const total = subtotal + fee;
  const primary = brand.primaryColor;
  const accent = brand.accentColor;

  return (
    <div
      id="invoice-print"
      className="relative mx-auto bg-white shadow-sm"
      style={{
        width: "210mm",
        minHeight: "297mm",
        padding: "18mm 16mm 22mm",
        fontSize: "11pt",
        color: "#222",
      }}
    >
      <div className="flex items-start justify-between">
        {brand.logoUrl ? (
          <img src={brand.logoUrl} alt={brand.businessName} className="h-16 w-auto object-contain" />
        ) : (
          <div style={{ color: primary }} className="text-xl font-bold">{brand.businessName}</div>
        )}
      </div>

      <div className="mt-10 text-center">
        <h1 className="font-extrabold tracking-wide" style={{ fontSize: "34pt", letterSpacing: "0.02em", color: primary }}>
          INVOICE
        </h1>
        <div className="mt-3 h-px w-full" style={{ background: `${primary}55` }} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-y-4 gap-x-8">
        <div className="space-y-4">
          <Field label="DATE:" value={invoice.date} accent={accent} />
          <Field label="INVOICE #" value={invoice.invoiceNo} accent={accent} />
          <Field label="CUSTOMER ID:" value={invoice.customerId} accent={accent} />
        </div>
        <div className="text-right">
          <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 justify-end">
            <span className="font-semibold tracking-wide text-left" style={{ color: accent }}>TO:</span>
            <span className="text-right break-words">{invoice.customerName}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-4 text-[10pt] font-semibold tracking-wide" style={{ color: accent }}>
        <div>SALESPERSON</div><div>JOB</div><div>PAYMENT TERMS</div><div>DUE DATE</div>
      </div>
      <div className="mt-1 grid grid-cols-4 rounded-sm" style={{ border: `1px solid ${primary}33`, background: `${primary}14` }}>
        <Cell>{invoice.salesperson}</Cell>
        <Cell>{invoice.job}</Cell>
        <Cell>{invoice.paymentTerms}</Cell>
        <Cell>{invoice.dueDate}</Cell>
      </div>

      <table className="mt-8 w-full border-collapse text-[10.5pt]">
        <thead>
          <tr style={{ color: accent }}>
            <Th className="w-[8%]">S/N</Th>
            <Th className="w-[44%] text-left">DESCRIPTION – <span className="font-bold">{invoice.descriptionHeader}</span></Th>
            <Th className="w-[12%]">QUANTITY</Th>
            <Th className="w-[18%]">UNIT PRICE</Th>
            <Th className="w-[18%]">LINE TOTAL</Th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it, i) => (
            <tr key={it.id} className="align-top" style={{ borderTop: `1px solid ${primary}26` }}>
              <Td className="text-center" style={{ color: primary }}>{String(i + 1).padStart(2, "0")}</Td>
              <Td className="break-words">{it.description}</Td>
              <Td className="text-center">{it.quantity}</Td>
              <Td className="text-right">{fmt(it.unitPrice)}</Td>
              <Td className="text-right">{fmt(lineTotal(it))}</Td>
            </tr>
          ))}
          <tr style={{ borderTop: `1px solid ${primary}26` }}><Td colSpan={5}>&nbsp;</Td></tr>
          <tr style={{ borderTop: `1px solid ${primary}26`, background: `${primary}10` }}>
            <Td colSpan={3} />
            <Td className="text-right font-semibold" style={{ color: accent }}>SUBTOTAL</Td>
            <Td className="text-right">{fmt(subtotal)}</Td>
          </tr>
          <tr style={{ borderTop: `1px solid ${primary}26`, background: `${primary}10` }}>
            <Td colSpan={3} />
            <Td className="text-right font-semibold" style={{ color: accent }}>SERVICE FEE @{invoice.serviceFeePercent}%</Td>
            <Td className="text-right">{fmt(fee)}</Td>
          </tr>
          <tr style={{ borderTop: `1px solid ${primary}26`, background: `${primary}1f` }}>
            <Td className="text-center font-bold" style={{ color: accent }}>**</Td>
            <Td colSpan={2} />
            <Td className="text-right font-bold" style={{ color: accent }}>TOTAL</Td>
            <Td className="text-right font-bold">{fmt(total)}</Td>
          </tr>
        </tbody>
      </table>

      <div className="mt-8 space-y-1 text-[10.5pt] font-semibold" style={{ color: accent }}>
        <div><span>ACCOUNT NAME:</span> <span style={{ color: "#222" }}>{invoice.accountName}</span></div>
        <div><span>ACCOUNT NUMBER:</span> <span style={{ color: "#222" }}>{invoice.accountNumber}</span></div>
        <div><span>BANK NAME:</span> <span style={{ color: "#222" }}>{invoice.bankName}</span></div>
      </div>

      <div className="mt-12 text-center text-[10.5pt]" style={{ color: primary }}>
        <div>ALL PAYMENT TO BE MADE TO {brand.businessName.toUpperCase()} ACCOUNT</div>
        <div>Thank you for your business!</div>
      </div>

      <div className="absolute left-0 right-0 bottom-0 flex justify-end">
        <div
          className="text-[10pt] font-medium"
          style={{
            background: primary,
            color: "#fff",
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

function Field({ label, value, accent }: { label: string; value: string; accent: string }) {
  return (
    <div>
      <div className="font-semibold tracking-wide text-[10pt]" style={{ color: accent }}>{label}</div>
      <div className="mt-0.5 break-words">{value}</div>
    </div>
  );
}
function Cell({ children }: { children: React.ReactNode }) {
  return <div className="px-3 py-2 text-[10.5pt] break-words">{children}</div>;
}
function Th({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <th className={`px-3 py-2 text-center font-semibold tracking-wide text-[10pt] ${className}`}>{children}</th>;
}
function Td({ children, colSpan, className = "", style }: { children?: React.ReactNode; colSpan?: number; className?: string; style?: React.CSSProperties }) {
  return <td colSpan={colSpan} className={`px-3 py-2 align-top ${className}`} style={style}>{children}</td>;
}
