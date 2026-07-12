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
import { Brand, InvoiceColorPalette } from "@/lib/brand";

const hex = (c: string) => c.replace("#", "").toUpperCase().padEnd(6, "0").slice(0, 6);

// Same fallback colors used in InvoiceTemplate.tsx — these aren't in
// InvoiceColorPalette yet. Keep in sync with the component's FALLBACK object.
const FALLBACK = {
  metaText: "604052",
  indexText: "1D3451",
  footerBg: "115847",
};

const FONT = "Aptos";
// docx sizes are in half-points: pt * 2
const pt = (n: number) => n * 2;

const txt = (text: string, opts: { bold?: boolean; color?: string; size?: number } = {}) =>
  new TextRun({ text, bold: opts.bold, color: opts.color, size: opts.size ?? pt(9), font: FONT });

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
    shading: opts.fill ? { fill: opts.fill, type: ShadingType.CLEAR, color: "auto" } : undefined,
    borders: opts.borderColor ? cellBorders(opts.borderColor, opts.borderBottomSize) : undefined,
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

export async function exportInvoiceDocx(
  invoice: Invoice,
  brand: Brand,
  invoiceColors: InvoiceColorPalette,
) {
  // Pulled from the same source of truth as InvoiceTemplate.tsx, not brand.*
  const HEADING = hex(invoiceColors.invoiceHeading);
  const BORDER = hex(invoiceColors.brandSecondary);
  const TINT = hex(invoiceColors.tableHeaderBackground);
  const META = FALLBACK.metaText;
  const INDEX = FALLBACK.indexText;
  const FOOTER_BG = FALLBACK.footerBg;
  const BODY = hex(invoiceColors.tableBodyText);
  const NOTICE =
    invoiceColors.paymentNotice === "#000000"
      ? hex(invoiceColors.brandPrimary)
      : hex(invoiceColors.paymentNotice);
  const THANK_YOU = hex(invoiceColors.thankYouText);

  const subtotal = invoice.items.reduce((s, i) => s + lineTotal(i), 0);
  const serviceFee = subtotal * (invoice.serviceFeePercent / 100);
  const total = subtotal + serviceFee;

  // Top info: date/invoice/customer | TO
  const infoTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [4680, 4680],
    borders: noBorders,
    rows: [
      new TableRow({
        children: [
          cell(
            [
              para([txt("DATE:", { bold: true, color: META, size: pt(8) })]),
              para([txt(invoice.date, { size: pt(9.5) })]),
              para([txt("")]),
              para([txt("INVOICE #", { bold: true, color: META, size: pt(8) })]),
              para([txt(invoice.invoiceNo, { size: pt(9.5) })]),
              para([txt("")]),
              para([txt("CUSTOMER ID:", { bold: true, color: META, size: pt(8) })]),
              para([txt(invoice.customerId, { size: pt(9.5) })]),
            ],
            { width: 4680 },
          ),
          cell(
            [
              para([txt("TO:", { bold: true, color: META, size: pt(8) })], {
                alignment: AlignmentType.RIGHT,
              }),
              para([txt(invoice.customerName, { size: pt(9.5) })], {
                alignment: AlignmentType.RIGHT,
              }),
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
      cell([para([txt(h, { bold: true, color: BODY, size: pt(9) })])], { width: 2340 }),
    ),
  });
  const metaRow = new TableRow({
    children: [invoice.salesperson, invoice.job, invoice.paymentTerms, invoice.dueDate].map((v) =>
      cell([para([txt(v, { color: META, size: pt(9.5) })])], {
        width: 2340,
        fill: TINT,
        borderColor: BORDER,
        borderBottomSize: 12, // matches the ~3px accent line under the info bar
      }),
    ),
  });
  const metaTable = new Table({
    width: { size: 9360, type: WidthType.DXA },
    columnWidths: [2340, 2340, 2340, 2340],
    rows: [metaHeader, metaRow],
  });

  // Items — table borders are a uniform thin hairline, matching InvoiceTemplate
  const colWidths = [720, 4140, 1140, 1680, 1680];
  const headerCells = [
    "S/N",
    `DESCRIPTION – ${invoice.descriptionHeader || ""}`,
    "QUANTITY",
    "UNIT PRICE",
    "LINE TOTAL",
  ];

  const itemHeader = new TableRow({
    tableHeader: true,
    children: headerCells.map((h, i) =>
      cell(
        [
          para(
            [txt(h, { bold: true, color: BODY, size: pt(9) })],
            i === 1 ? {} : { alignment: AlignmentType.CENTER },
          ),
        ],
        { width: colWidths[i], borderColor: BORDER },
      ),
    ),
  });

  const itemRows = invoice.items.map(
    (it, idx) =>
      new TableRow({
        children: [
          cell(
            [
              para([txt(String(idx + 1).padStart(2, "0"), { color: INDEX, size: pt(9.5) })], {
                alignment: AlignmentType.CENTER,
              }),
            ],
            { width: colWidths[0], borderColor: BORDER },
          ),
          cell([para([txt(it.description, { color: BODY, size: pt(9.5) })])], {
            width: colWidths[1],
            borderColor: BORDER,
          }),
          cell(
            [
              para(
                [txt(isLumpSum(it.quantity) ? "LMS" : it.quantity, { color: BODY, size: pt(9.5) })],
                {
                  alignment: AlignmentType.CENTER,
                },
              ),
            ],
            { width: colWidths[2], borderColor: BORDER },
          ),
          cell(
            [
              para([txt(fmt(it.unitPrice), { color: BODY, size: pt(9.5) })], {
                alignment: AlignmentType.RIGHT,
              }),
            ],
            { width: colWidths[3], borderColor: BORDER },
          ),
          cell(
            [
              para([txt(fmt(lineTotal(it)), { color: BODY, size: pt(9.5) })], {
                alignment: AlignmentType.RIGHT,
              }),
            ],
            { width: colWidths[4], borderColor: BORDER },
          ),
        ],
      }),
  );

  const totalsRow = (label: string, value: string, bold = false) =>
    new TableRow({
      children: [
        cell([para([txt("")])], { width: colWidths[0], borderColor: BORDER }),
        cell([para([txt("")])], { width: colWidths[1], borderColor: BORDER }),
        cell([para([txt("")])], { width: colWidths[2], borderColor: BORDER }),
        cell(
          [
            para([txt(label, { bold: true, color: META, size: pt(9.5) })], {
              alignment: AlignmentType.RIGHT,
            }),
          ],
          { width: colWidths[3], fill: TINT, borderColor: BORDER },
        ),
        cell(
          [
            para([txt(value, { bold: bold, color: BODY, size: pt(9.5) })], {
              alignment: AlignmentType.RIGHT,
            }),
          ],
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
      totalsRow("TOTAL", fmt(total), true),
    ],
  });

  const spacer = () => new Paragraph({ children: [new TextRun({ text: "", font: FONT })] });

  const doc = new Document({
    creator: brand.businessName,
    title: `Invoice ${invoice.invoiceNo}`,
    styles: {
      default: { document: { run: { font: FONT, size: pt(9.5) } } },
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
          // Logo / business name — matches component's top-left block
          brand.logoUrl
            ? spacer() // logo insertion needs ImageRun + fetched bytes; see note below
            : para([txt(brand.businessName, { bold: true, color: HEADING, size: pt(14) })]),
          spacer(),
          // Centered INVOICE heading, matching the component's 30pt centered heading
          para([txt("INVOICE", { bold: true, color: HEADING, size: pt(30) })], {
            alignment: AlignmentType.CENTER,
          }),
          // Divider line under the heading (brandSecondary), via bottom-border paragraph
          new Paragraph({
            border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BORDER } },
            children: [new TextRun({ text: "", font: FONT })],
          }),
          spacer(),
          infoTable,
          spacer(),
          metaTable,
          spacer(),
          itemsTable,
          spacer(),
          para([
            txt("ACCOUNT NAME: ", { bold: true, color: META, size: pt(9) }),
            txt(invoice.accountName, { bold: true, color: META, size: pt(9) }),
          ]),
          para([
            txt("ACCOUNT NUMBER: ", { bold: true, color: META, size: pt(9) }),
            txt(invoice.accountNumber, { bold: true, color: META, size: pt(9) }),
          ]),
          para([
            txt("BANK NAME: ", { bold: true, color: META, size: pt(9) }),
            txt(invoice.bankName, { bold: true, color: META, size: pt(9) }),
          ]),
          spacer(),
          para(
            [
              txt(`ALL PAYMENT TO BE MADE TO ${brand.businessName.toUpperCase()} ACCOUNT`, {
                color: NOTICE,
                size: pt(9),
              }),
            ],
            { alignment: AlignmentType.CENTER },
          ),
          para(
            [txt("Thank you for your business!", { bold: true, color: THANK_YOU, size: pt(9) })],
            {
              alignment: AlignmentType.CENTER,
            },
          ),
          spacer(),
          // Footer band — dark green (FOOTER_BG), not brand.primaryColor
          new Table({
            width: { size: 9360, type: WidthType.DXA },
            columnWidths: [2808, 6552],
            borders: noBorders,
            rows: [
              new TableRow({
                children: [
                  cell([para([txt("")])], { width: 2808 }),
                  cell(
                    [
                      para(
                        [
                          txt(`${invoice.address}  |  ${invoice.phones}`, {
                            color: "FFFFFF",
                            size: pt(9),
                          }),
                        ],
                        { alignment: AlignmentType.RIGHT },
                      ),
                    ],
                    { width: 6552, fill: FOOTER_BG },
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
