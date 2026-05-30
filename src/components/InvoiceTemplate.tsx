import { Brand } from "@/lib/brand";
import { Invoice, fmt, lineTotal, isLumpSum, isBlankItem } from "@/types/invoice";

export function InvoiceTemplate({ invoice, brand }: { invoice: Invoice; brand: Brand }) {
  const subtotal = invoice.items.reduce((s, i) => s + lineTotal(i), 0);
  const fee = subtotal * (invoice.serviceFeePercent / 100);
  const total = subtotal + fee;
  const primary = brand.primaryColor;
  const accent = brand.accentColor;
  const tint = `${primary}1A`; // soft green tint
  const border = `${primary}40`;
  const cellBorder = `1px solid ${border}`;

  return (
    <div
      id="invoice-print"
      className="relative mx-auto bg-white shadow-sm"
      style={{
        width: "210mm",
        height: "297mm",
        padding: "18mm 16mm 22mm",
        fontSize: "11pt",
        color: "#222",
        fontFamily: 'Aptos, "Aptos Display", Calibri, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        overflow: "hidden",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      <div className="flex items-start justify-between gap-8">
        {brand.logoUrl ? (
          <img src={brand.logoUrl} alt={brand.businessName} className="h-16 w-auto object-contain" />
        ) : (
          <div style={{ color: primary }} className="text-xl font-bold">{brand.businessName}</div>
        )}

        <div
          className="pt-2 text-right text-[17pt] font-semibold tracking-[0.22em]"
          style={{ color: accent }}
        >
          INVOICE
        </div>
      </div>

      <div className="mt-6 h-px w-full" style={{ background: `${primary}55` }} />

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
      <div
        className="mt-1 grid grid-cols-4"
        style={{ border: cellBorder, borderBottom: `3px solid ${primary}`, background: tint }}
      >
        <Cell border={border}>{invoice.salesperson}</Cell>
        <Cell border={border}>{invoice.job}</Cell>
        <Cell border={border}>{invoice.paymentTerms}</Cell>
        <Cell border={border} last>{invoice.dueDate}</Cell>
      </div>

      <table className="mt-8 w-full border-collapse text-[10.5pt]" style={{ border: cellBorder }}>
        <thead>
          <tr style={{ color: accent }}>
            <Th className="w-[8%]" border={border}>S/N</Th>
            <Th className="w-[44%] text-left" border={border}>
              DESCRIPTION – <span className="font-bold">{invoice.descriptionHeader}</span>
            </Th>
            <Th className="w-[12%]" border={border}>QUANTITY</Th>
            <Th className="w-[18%]" border={border}>UNIT PRICE</Th>
            <Th className="w-[18%]" border={border}>LINE TOTAL</Th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it, i) => {
            const blank = isBlankItem(it);
            return (
              <tr key={it.id} className="align-top">
                <Td border={border} className="text-center" style={{ color: primary }}>
                  {blank ? "" : String(i + 1).padStart(2, "0")}
                </Td>
                <Td border={border} className="break-words">{it.description}</Td>
                <Td border={border} className="text-center">
                  {blank ? "" : isLumpSum(it.quantity) ? "LMS" : it.quantity}
                </Td>
                <Td border={border} className="text-right">{blank ? "" : fmt(it.unitPrice)}</Td>
                <Td border={border} className="text-right">{blank ? "" : fmt(lineTotal(it))}</Td>
              </tr>
            );
          })}
          <tr>
            <Td border={border} colSpan={3} />
            <Td border={border} className="text-right font-semibold" style={{ color: accent, background: tint }}>
              SUBTOTAL
            </Td>
            <Td border={border} className="text-right" style={{ background: tint }}>{fmt(subtotal)}</Td>
          </tr>
          <tr>
            <Td border={border} colSpan={3} />
            <Td border={border} className="text-right font-semibold" style={{ color: accent, background: tint }}>
              {brand.businessName.split(" ")[0].toUpperCase()} SERVICE FEE@{invoice.serviceFeePercent}%
            </Td>
            <Td border={border} className="text-right" style={{ background: tint }}>{fmt(fee)}</Td>
          </tr>
          <tr>
            <Td border={border} className="text-center font-bold" style={{ color: accent }}>**</Td>
            <Td border={border} colSpan={2} />
            <Td border={border} className="text-right font-bold" style={{ color: accent, background: tint }}>TOTAL</Td>
            <Td border={border} className="text-right font-bold" style={{ background: tint }}>{fmt(total)}</Td>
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
            WebkitPrintColorAdjust: "exact",
            printColorAdjust: "exact",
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
function Cell({ children, border, last }: { children: React.ReactNode; border: string; last?: boolean }) {
  return (
    <div
      className="px-3 py-2 text-[10.5pt] break-words"
      style={{ borderRight: last ? undefined : `1px solid ${border}` }}
    >
      {children}
    </div>
  );
}
function Th({ children, className = "", border }: { children: React.ReactNode; className?: string; border: string }) {
  return (
    <th
      className={`px-3 py-2 text-center font-semibold tracking-wide text-[10pt] ${className}`}
      style={{ border: `1px solid ${border}` }}
    >
      {children}
    </th>
  );
}
function Td({
  children,
  colSpan,
  className = "",
  style,
  border,
}: {
  children?: React.ReactNode;
  colSpan?: number;
  className?: string;
  style?: React.CSSProperties;
  border: string;
}) {
  return (
    <td
      colSpan={colSpan}
      className={`px-3 py-2 align-top ${className}`}
      style={{ border: `1px solid ${border}`, ...style }}
    >
      {children}
    </td>
  );
}
