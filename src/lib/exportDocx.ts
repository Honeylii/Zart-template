import {
  AlignmentType,
  BorderStyle,
  Document,
  HeightRule,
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
import { Invoice, fmt, lineTotal } from "@/types/invoice";
import { Brand } from "@/lib/brand";

const LIGHT = "F1F1EE";
const hex = (c: string) => c.replace("#", "").toUpperCase();

const txt = (text: string, opts: { bold?: boolean; color?: string; size?: number } = {}) =>
  new TextRun({ text, bold: opts.bold, color: opts.color, size: opts.size ?? 20, font: "Calibri" });

const para = (
  runs: TextRun[],
  opts: { alignment?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {},
) => new Paragraph({ children: runs, alignment: opts.alignment });

const cell = (
  children: Paragraph[],
  opts: { width?: number; fill?: string; bold?: boolean } = {},
) =>
  new TableCell({
    width: opts.width ? { size: opts.width, type: WidthType.DXA } : undefined,
    shading: opts.fill ? { fill: opts.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children,
  });

const noBorders = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};

export async function exportInvoiceDocx(invoice: Invoice) {
  const subtotal = invoice.items.reduce((s, i) => s + lineTotal(i), 0);
  const serviceFee = subtotal * (invoice.serviceFeePercent / 100);
  const total = subtotal + serviceFee;

  // Header
  const headerTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [4680, 4680],
    borders: noBorders,
    rows: [
      new TableRow({
        children: [
          cell([
            para([txt("ZART TECHNOLOGY LTD", { bold: true, color: GREEN, size: 28 })]),
            para([txt(invoice.address, { color: "555555" })]),
            para([txt(invoice.phones, { color: "555555" })]),
          ], { width: 4680 }),
          cell([
            para([txt("INVOICE", { bold: true, color: MAROON, size: 40 })], {
              alignment: AlignmentType.RIGHT,
            }),
            para([txt(`Invoice #: ${invoice.invoiceNo}`)], { alignment: AlignmentType.RIGHT }),
            para([txt(`Date: ${invoice.date}`)], { alignment: AlignmentType.RIGHT }),
          ], { width: 4680 }),
        ],
      }),
    ],
  });

  // Bill-to / meta
  const metaRow = (label: string, value: string) =>
    new TableRow({
      children: [
        cell([para([txt(label, { bold: true, color: "FFFFFF" })])], {
          width: 1800,
          fill: GREEN,
        }),
        cell([para([txt(value)])], { width: 2880 }),
      ],
    });

  const metaTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [1800, 2880, 1800, 2880],
    rows: [
      new TableRow({
        children: [
          cell([para([txt("CUSTOMER ID", { bold: true, color: "FFFFFF" })])], {
            width: 1800,
            fill: GREEN,
          }),
          cell([para([txt(invoice.customerId)])], { width: 2880 }),
          cell([para([txt("SALESPERSON", { bold: true, color: "FFFFFF" })])], {
            width: 1800,
            fill: GREEN,
          }),
          cell([para([txt(invoice.salesperson)])], { width: 2880 }),
        ],
      }),
      new TableRow({
        children: [
          cell([para([txt("CUSTOMER NAME", { bold: true, color: "FFFFFF" })])], {
            width: 1800,
            fill: GREEN,
          }),
          cell([para([txt(invoice.customerName)])], { width: 2880 }),
          cell([para([txt("JOB", { bold: true, color: "FFFFFF" })])], {
            width: 1800,
            fill: GREEN,
          }),
          cell([para([txt(invoice.job)])], { width: 2880 }),
        ],
      }),
      new TableRow({
        children: [
          cell([para([txt("PAYMENT TERMS", { bold: true, color: "FFFFFF" })])], {
            width: 1800,
            fill: GREEN,
          }),
          cell([para([txt(invoice.paymentTerms)])], { width: 2880 }),
          cell([para([txt("DUE DATE", { bold: true, color: "FFFFFF" })])], {
            width: 1800,
            fill: GREEN,
          }),
          cell([para([txt(invoice.dueDate)])], { width: 2880 }),
        ],
      }),
    ],
  });
  void metaRow;

  // Items table
  const headerCells = ["S/N", invoice.descriptionHeader || "DESCRIPTION", "QTY", "UNIT PRICE", "TOTAL"];
  const colWidths = [720, 4680, 900, 1530, 1530];

  const itemHeader = new TableRow({
    tableHeader: true,
    children: headerCells.map((h, i) =>
      cell([para([txt(h, { bold: true, color: "FFFFFF" })])], {
        width: colWidths[i],
        fill: GREEN,
      }),
    ),
  });

  const itemRows = invoice.items.map(
    (it, idx) =>
      new TableRow({
        children: [
          cell([para([txt(String(idx + 1).padStart(2, "0"))])], { width: colWidths[0] }),
          cell([para([txt(it.description)])], { width: colWidths[1] }),
          cell([para([txt(it.quantity)])], { width: colWidths[2] }),
          cell([para([txt(fmt(it.unitPrice))], { alignment: AlignmentType.RIGHT })], {
            width: colWidths[3],
          }),
          cell([para([txt(fmt(lineTotal(it)))], { alignment: AlignmentType.RIGHT })], {
            width: colWidths[4],
          }),
        ],
      }),
  );

  const totalsRow = (label: string, value: string, opts: { highlight?: boolean } = {}) =>
    new TableRow({
      children: [
        cell([], { width: colWidths[0] + colWidths[1] + colWidths[2] }),
        cell(
          [para([txt(label, { bold: true, color: opts.highlight ? "FFFFFF" : undefined })])],
          { width: colWidths[3], fill: opts.highlight ? MAROON : LIGHT },
        ),
        cell(
          [
            para([txt(value, { bold: true, color: opts.highlight ? "FFFFFF" : undefined })], {
              alignment: AlignmentType.RIGHT,
            }),
          ],
          { width: colWidths[4], fill: opts.highlight ? MAROON : LIGHT },
        ),
      ],
    });

  // Merge first 3 cells visually by making them empty white (simple approach)
  const itemsTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [
      itemHeader,
      ...itemRows,
      totalsRow("Subtotal", `₦${fmt(subtotal)}`),
      totalsRow(`Service Fee (${invoice.serviceFeePercent}%)`, `₦${fmt(serviceFee)}`),
      totalsRow("TOTAL", `₦${fmt(total)}`, { highlight: true }),
    ],
  });

  // Bank details
  const bankTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [9360],
    rows: [
      new TableRow({
        children: [
          cell(
            [
              para([txt("BANK DETAILS", { bold: true, color: "FFFFFF", size: 22 })]),
            ],
            { width: 9360, fill: GREEN },
          ),
        ],
      }),
      new TableRow({
        children: [
          cell(
            [
              para([
                txt("Account Name: ", { bold: true }),
                txt(invoice.accountName),
              ]),
              para([
                txt("Account Number: ", { bold: true }),
                txt(invoice.accountNumber),
              ]),
              para([txt("Bank: ", { bold: true }), txt(invoice.bankName)]),
            ],
            { width: 9360, fill: LIGHT },
          ),
        ],
      }),
    ],
  });

  const spacer = () => new Paragraph({ children: [new TextRun("")] });

  const doc = new Document({
    creator: "Zart Technology",
    title: `Invoice ${invoice.invoiceNo}`,
    styles: {
      default: { document: { run: { font: "Calibri", size: 20 } } },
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
          headerTable,
          spacer(),
          metaTable,
          spacer(),
          itemsTable,
          spacer(),
          bankTable,
          spacer(),
          para([txt("Thank you for your business!", { bold: true, color: GREEN })], {
            alignment: AlignmentType.CENTER,
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Invoice-${invoice.invoiceNo || "draft"}.docx`);
}
