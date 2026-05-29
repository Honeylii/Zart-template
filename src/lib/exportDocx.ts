import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import fileSaver from "file-saver";
const { saveAs } = fileSaver;
import { Invoice, fmt, lineTotal, isLumpSum } from "@/types/invoice";
import { Brand } from "@/lib/brand";

const hex = (c: string) => c.replace("#", "").toUpperCase().padEnd(6, "0").slice(0, 6);
// Soft tint approximation by blending with white (alpha ~0.12)
function tintHex(c: string) {
  const h = hex(c);
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const mix = (v: number) => Math.round(v + (255 - v) * 0.88);
  return [mix(r), mix(g), mix(b)]
    .map((v) => v.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

const FONT = "Aptos";

const txt = (text: string, opts: { bold?: boolean; color?: string; size?: number } = {}) =>
  new TextRun({ text, bold: opts.bold, color: opts.color, size: opts.size ?? 20, font: FONT });

const para = (
  runs: TextRun[],
  opts: { alignment?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {},
) => new Paragraph({ children: runs, alignment: opts.alignment });

const thinBorder = (color: string) => ({
  style: BorderStyle.SINGLE,
  size: 4,
  color,
});
const cellBorders = (color: string, bottomSize = 4) => ({
  top: thinBorder(color),
  bottom: { style: BorderStyle.SINGLE, size: bottomSize, color },
  left: thinBorder(color),
  right: thinBorder(color),
});

const cell = (
  children: Paragraph[],
  opts: { width?: number; fill?: string; borderColor?: string; borderBottomSize?: number } = {},
) =>
  new TableCell({
    width: opts.width ? { size: opts.width, type: WidthType.DXA } : undefined,
    shading: opts.fill
      ? { fill: opts.fill, type: ShadingType.CLEAR, color: "auto" }
      : undefined,
    borders: opts.borderColor ? cellBorders(opts.borderColor, opts.borderBottomSize) : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children,
  });

export async function exportInvoiceDocx(invoice: Invoice, brand: Brand) {
  const PRIMARY = hex(brand.primaryColor);
  const ACCENT = hex(brand.accentColor);
  const TINT = tintHex(brand.primaryColor);
  const BORDER = tintHex(brand.primaryColor); // light border that matches palette

  const subtotal = invoice.items.reduce((s, i) => s + lineTotal(i), 0);
  const serviceFee = subtotal * (invoice.serviceFeePercent / 100);
  const total = subtotal + serviceFee;

  // Top info: date/invoice/customer | TO
  const infoTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [4680, 4680],
    borders: {
      top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
      left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
      right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
    },
    rows: [
      new TableRow({
        children: [
          cell(
            [
              para([txt("DATE:", { bold: true, color: ACCENT })]),
              para([txt(invoice.date)]),
              para([txt("")]),
              para([txt("INVOICE #", { bold: true, color: ACCENT })]),
              para([txt(invoice.invoiceNo)]),
              para([txt("")]),
              para([txt("CUSTOMER ID:", { bold: true, color: ACCENT })]),
              para([txt(invoice.customerId)]),
            ],
            { width: 4680 },
          ),
          cell(
            [
              para([txt("TO:", { bold: true, color: ACCENT })], {
                alignment: AlignmentType.RIGHT,
              }),
              para([txt(invoice.customerName)], { alignment: AlignmentType.RIGHT }),
            ],
            { width: 4680 },
          ),
        ],
      }),
    ],
  });

  // Salesperson / Job / Payment Terms / Due Date
  const metaHeader = new TableRow({
    children: ["SALESPERSON", "JOB", "PAYMENT TERMS", "DUE DATE"].map((h) =>
      cell([para([txt(h, { bold: true, color: ACCENT })])], { width: 2340 }),
    ),
  });
  const metaRow = new TableRow({
    children: [invoice.salesperson, invoice.job, invoice.paymentTerms, invoice.dueDate].map(
      (v) =>
        cell([para([txt(v)])], {
          width: 2340,
          fill: TINT,
          borderColor: BORDER,
          borderBottomSize: 12,
        }),
    ),
  });
  const metaTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2340, 2340, 2340, 2340],
    rows: [metaHeader, metaRow],
  });

  // Items
  const colWidths = [720, 4140, 1140, 1680, 1680];
  const headerCells = ["S/N", `DESCRIPTION – ${invoice.descriptionHeader || ""}`, "QUANTITY", "UNIT PRICE", "LINE TOTAL"];

  const itemHeader = new TableRow({
    tableHeader: true,
    children: headerCells.map((h, i) =>
      cell([para([txt(h, { bold: true, color: ACCENT })], i === 1 ? {} : { alignment: AlignmentType.CENTER })], {
        width: colWidths[i],
        borderColor: BORDER,
      }),
    ),
  });

  const itemRows = invoice.items.map(
    (it, idx) =>
      new TableRow({
        children: [
          cell([para([txt(String(idx + 1).padStart(2, "0"), { color: PRIMARY })], { alignment: AlignmentType.CENTER })], {
            width: colWidths[0],
            borderColor: BORDER,
          }),
          cell([para([txt(it.description)])], { width: colWidths[1], borderColor: BORDER }),
          cell(
            [
              para([txt(isLumpSum(it.quantity) ? "LMS" : it.quantity)], {
                alignment: AlignmentType.CENTER,
              }),
            ],
            { width: colWidths[2], borderColor: BORDER },
          ),
          cell([para([txt(fmt(it.unitPrice))], { alignment: AlignmentType.RIGHT })], {
            width: colWidths[3],
            borderColor: BORDER,
          }),
          cell([para([txt(fmt(lineTotal(it)))], { alignment: AlignmentType.RIGHT })], {
            width: colWidths[4],
            borderColor: BORDER,
          }),
        ],
      }),
  );

  const totalsRow = (label: string, value: string) =>
    new TableRow({
      children: [
        cell([para([txt("")])], { width: colWidths[0], borderColor: BORDER }),
        cell([para([txt("")])], { width: colWidths[1], borderColor: BORDER }),
        cell([para([txt("")])], { width: colWidths[2], borderColor: BORDER }),
        cell(
          [para([txt(label, { bold: true, color: ACCENT })], { alignment: AlignmentType.RIGHT })],
          { width: colWidths[3], fill: TINT, borderColor: BORDER },
        ),
        cell(
          [para([txt(value, { bold: true })], { alignment: AlignmentType.RIGHT })],
          { width: colWidths[4], fill: TINT, borderColor: BORDER },
        ),
      ],
    });

  const firstWord = brand.businessName.split(" ")[0]?.toUpperCase() || "";

  const itemsTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      itemHeader,
      ...itemRows,
      totalsRow("SUBTOTAL", fmt(subtotal)),
      totalsRow(`${firstWord} SERVICE FEE@${invoice.serviceFeePercent}%`, fmt(serviceFee)),
      totalsRow("TOTAL", fmt(total)),
    ],
  });

  const spacer = () => new Paragraph({ children: [new TextRun({ text: "", font: FONT })] });

  const doc = new Document({
    creator: brand.businessName,
    title: `Invoice ${invoice.invoiceNo}`,
    styles: {
      default: { document: { run: { font: FONT, size: 22 } } },
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1080, right: 1440, bottom: 1080, left: 1440 },
          },
        },
        children: [
          new Table({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [4680, 4680],
            borders: {
              top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            },
            rows: [
              new TableRow({
                children: [
                  cell([para([txt(brand.businessName, { bold: true, color: PRIMARY, size: 28 })])], {
                    width: 4680,
                  }),
                  cell(
                    [
                      para([txt("INVOICE", { bold: true, color: ACCENT, size: 24 })], {
                        alignment: AlignmentType.RIGHT,
                      }),
                    ],
                    { width: 4680 },
                  ),
                ],
              }),
            ],
          }),
          spacer(),
          infoTable,
          spacer(),
          metaTable,
          spacer(),
          itemsTable,
          spacer(),
          para([txt("ACCOUNT NAME: ", { bold: true, color: ACCENT }), txt(invoice.accountName)]),
          para([txt("ACCOUNT NUMBER: ", { bold: true, color: ACCENT }), txt(invoice.accountNumber)]),
          para([txt("BANK NAME: ", { bold: true, color: ACCENT }), txt(invoice.bankName)]),
          spacer(),
          para(
            [txt(`ALL PAYMENT TO BE MADE TO ${brand.businessName.toUpperCase()} ACCOUNT`, { color: PRIMARY })],
            { alignment: AlignmentType.CENTER },
          ),
          para([txt("Thank you for your business!", { bold: true, color: PRIMARY })], {
            alignment: AlignmentType.CENTER,
          }),
          spacer(),
          new Table({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [2808, 6552],
            borders: {
              top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
              insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
            },
            rows: [
              new TableRow({
                children: [
                  cell([para([txt("")])], { width: 2808 }),
                  cell(
                    [
                      para([txt(`${invoice.address}  |  ${invoice.phones}`, { color: "FFFFFF" })], {
                        alignment: AlignmentType.RIGHT,
                      }),
                    ],
                    { width: 6552, fill: PRIMARY },
                  ),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Invoice-${invoice.invoiceNo || "draft"}.docx`);
}
