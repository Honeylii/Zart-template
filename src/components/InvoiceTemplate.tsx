import { Brand, InvoiceColorPalette } from "@/lib/brand";
import { Invoice, fmt, lineTotal, isLumpSum, isBlankItem } from "@/types/invoice";

// These colors are used in the actual invoice PDF but aren't present in the
// invoiceColors palette (verified via pixel sampling). Swap for real tokens
// once they're added to InvoiceColorPalette.
const FALLBACK = {
  metaText: "#604052", // meta labels, info-bar values, subtotal/fee/total labels, account block
  indexText: "#1D3451", // S/N numbers, ** marks
  footerBg: "#115847", // footer band (darker than brandPrimary)
};

export function InvoiceTemplate({
  invoice,
  brand,
  invoiceColors,
}: {
  invoice: Invoice;
  brand: Brand;
  invoiceColors: InvoiceColorPalette;
}) {
  const subtotal = invoice.items.reduce((s, i) => s + lineTotal(i), 0);
  const fee = subtotal * (invoice.serviceFeePercent / 100);
  const total = subtotal + fee;
  const border = invoiceColors.brandSecondary; // actual PDF border color, not tableBorder
  const cellBorder = `1px solid ${border}`;
  const tint = invoiceColors.tableHeaderBackground; // the light green info-bar tint

  return (
    <div
      id="invoice-print"
      className="relative mx-auto bg-white shadow-sm"
      style={{
        width: "100vh",
        height: "297mm",
        padding: "18mm 16mm 22mm",
        fontSize: "9pt",
        color: invoiceColors.primaryText,
        fontFamily: 'Aptos, "Aptos Display", Calibri, "Segoe UI", sans-serif',
        boxSizing: "border-box",
        overflow: "hidden",
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      <div className="flex flex-col items-start justify-between gap-8">
        {brand.logoUrl ? (
          <img
            src={brand.logoUrl}
            alt={brand.businessName}
            className="h-16 w-auto object-contain"
          />
        ) : (
          <div style={{ color: invoiceColors.brandPrimary }} className="text-xl font-bold">
            {brand.businessName}
          </div>
        )}
      </div>

      <div
        className="pt-6 mt-15 flex justify-center w-full text-[30pt] font-semibold"
        style={{ color: invoiceColors.invoiceHeading }}
      >
        <p className="text-center">INVOICE</p>
      </div>

      <div className="h-px w-full" style={{ background: invoiceColors.brandSecondary }} />

      <div className="mt-6 grid grid-cols-2 gap-y-4 gap-x-8">
        <div className="space-y-4">
          <Field
            label="DATE:"
            value={invoice.date}
            labelColor={FALLBACK.metaText}
            valueColor={invoiceColors.primaryText}
          />
          <Field
            label="INVOICE #"
            value={invoice.invoiceNo}
            labelColor={FALLBACK.metaText}
            valueColor={invoiceColors.primaryText}
          />
          <Field
            label="CUSTOMER ID:"
            value={invoice.customerId}
            labelColor={FALLBACK.metaText}
            valueColor={invoiceColors.primaryText}
          />
        </div>
        <div className="text-right">
          <div className="grid grid-cols-[auto_1fr] items-baseline gap-x-6 justify-end">
            <span
              className="font-semibold tracking-wide text-left text-[8pt]"
              style={{ color: FALLBACK.metaText }}
            >
              TO:
            </span>
            <span
              className="text-right break-words text-[9.5pt]"
              style={{ color: invoiceColors.customerName }}
            >
              {invoice.customerName}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-4 text-[9pt] font-semibold tracking-wide">
        <div style={{ color: invoiceColors.salespersonLabel }}>SALESPERSON</div>
        <div style={{ color: invoiceColors.jobLabel }}>JOB</div>
        <div style={{ color: invoiceColors.paymentTermsLabel }}>PAYMENT TERMS</div>
        <div style={{ color: invoiceColors.dueDateLabel }}>DUE DATE</div>
      </div>
      <div
        className="mt-1 grid grid-cols-4"
        style={{
          border: cellBorder,
          borderBottom: `3px solid ${invoiceColors.brandSecondary}`,
          background: tint,
        }}
      >
        <Cell border={border} color={FALLBACK.metaText}>
          {invoice.salesperson}
        </Cell>
        <Cell border={border} color={FALLBACK.metaText}>
          {invoice.job}
        </Cell>
        <Cell border={border} color={FALLBACK.metaText}>
          {invoice.paymentTerms}
        </Cell>
        <Cell border={border} color={FALLBACK.metaText} last>
          {invoice.dueDate}
        </Cell>
      </div>

      <table
        className="mt-8 w-full border-collapse text-[9.5pt]"
        style={{ border: `1px solid ${border}` }}
      >
        <thead style={{ border: `1px solid ${border}` }}>
          <tr style={{ color: invoiceColors.tableHeaderText }} className="text-[9pt]">
            <Th className="w-[8%]" border={border}>
              S/N
            </Th>
            <Th className="w-[44%] text-left" border={border}>
              DESCRIPTION – <span className="font-bold">{invoice.descriptionHeader}</span>
            </Th>
            <Th className="w-[12%]" border={border}>
              QUANTITY
            </Th>
            <Th className="w-[18%]" border={border}>
              UNIT PRICE
            </Th>
            <Th className="w-[18%]" border={border}>
              LINE TOTAL
            </Th>
          </tr>
        </thead>
        <tbody style={{ border: `1px solid ${border}` }}>
          {invoice.items.map((it, i) => {
            const blank = isBlankItem(it);
            return (
              <tr key={it.id} className="align-top">
                <Td border={border} className="text-center" style={{ color: FALLBACK.indexText }}>
                  {blank ? "" : String(i + 1).padStart(2, "0")}
                </Td>
                <Td
                  border={border}
                  className="break-words"
                  style={{ color: invoiceColors.tableBodyText }}
                >
                  {it.description}
                </Td>
                <Td
                  border={border}
                  className="text-center"
                  style={{ color: invoiceColors.tableBodyText }}
                >
                  {blank ? "" : isLumpSum(it.quantity) ? "LMS" : it.quantity}
                </Td>
                <Td
                  border={border}
                  className="text-right"
                  style={{ color: invoiceColors.tableBodyText }}
                >
                  {blank ? "" : fmt(it.unitPrice)}
                </Td>
                <Td
                  border={border}
                  className="text-right"
                  style={{ color: invoiceColors.tableBodyText }}
                >
                  {blank ? "" : fmt(lineTotal(it))}
                </Td>
              </tr>
            );
          })}
          <tr>
            <Td border={border} colSpan={3} />
            <Td border={border} className="font-semibold" style={{ color: FALLBACK.metaText }}>
              SUBTOTAL
            </Td>
            <Td
              border={border}
              className="text-right"
              style={{ color: invoiceColors.subtotalValue, background: tint }}
            >
              {fmt(subtotal)}
            </Td>
          </tr>

          <tr>
            <Td border={border} colSpan={3} />
            <Td border={border} className="font-semibold" style={{ color: FALLBACK.metaText }}>
              {brand.businessName.split(" ")[0].toUpperCase()} SERVICE FEE@
              {invoice.serviceFeePercent}%
            </Td>
            <Td
              border={border}
              className="text-right"
              style={{ color: invoiceColors.serviceFeeValue, background: tint }}
            >
              {fmt(fee)}
            </Td>
          </tr>

          <tr>
            <Td
              border={border}
              className="text-center font-bold"
              style={{ color: invoiceColors.leadTimeText }}
            ></Td>
            <Td
              border={border}
              className="font-bold"
              colSpan={2}
              style={{ color: invoiceColors.leadTimeText }}
            >
              {invoice.leads}
            </Td>
            <Td border={border} className="text-right font-bold"></Td>
            <Td border={border} className="text-right font-bold" style={{}} />
          </tr>
          <tr>
            <Td
              border={border}
              className="text-center font-bold"
              style={{ color: FALLBACK.indexText }}
            >
              **
            </Td>
            <Td border={border} colSpan={2} />
            <Td border={border} className=" font-bold" style={{ color: FALLBACK.metaText }}>
              TOTAL
            </Td>
            <Td
              border={border}
              className="text-right font-bold"
              style={{ color: invoiceColors.totalValue, background: tint }}
            >
              {fmt(total)}
            </Td>
          </tr>
        </tbody>
      </table>

      <div className="mt-8 space-y-1 text-[9pt] font-bold" style={{ color: FALLBACK.metaText }}>
        <div>ACCOUNT NAME: {invoice.accountName}</div>
        <div>ACCOUNT NUMBER: {invoice.accountNumber}</div>
        <div>BANK NAME: {invoice.bankName}</div>
      </div>

      <div
        className="mt-12 text-center text-[9pt]"
        style={{
          color:
            invoiceColors.paymentNotice === "#000000"
              ? invoiceColors.brandPrimary
              : invoiceColors.paymentNotice,
        }}
      >
        <div>ALL PAYMENT TO BE MADE TO {brand.businessName.toUpperCase()} ACCOUNT</div>
        <div style={{ color: invoiceColors.thankYouText }}>Thank you for your business!</div>
      </div>

      <div
        className="text-[9pt] font-medium"
        style={{
          position: "absolute",
          right: 0,
          bottom: 0,
          background: FALLBACK.footerBg,
          color: invoiceColors.white,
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
  );
}

function Field({
  label,
  value,
  labelColor,
  valueColor,
}: {
  label: string;
  value: string;
  labelColor: string;
  valueColor: string;
}) {
  return (
    <div>
      <div className="font-semibold tracking-wide text-[8pt]" style={{ color: labelColor }}>
        {label}
      </div>
      <div className="mt-0.5 break-words text-[9.5pt]" style={{ color: valueColor }}>
        {value}
      </div>
    </div>
  );
}
function Cell({
  children,
  border,
  color,
  last,
}: {
  children: React.ReactNode;
  border: string;
  color: string;
  last?: boolean;
}) {
  return (
    <div
      className="px-3 py-2 text-[9.5pt] break-words"
      style={{ borderRight: last ? undefined : `1px solid ${border}`, color }}
    >
      {children}
    </div>
  );
}
function Th({
  children,
  className = "",
  border,
}: {
  children: React.ReactNode;
  className?: string;
  border: string;
}) {
  return (
    <th
      className={`px-3 py-2 text-center font-semibold tracking-wide ${className}`}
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
