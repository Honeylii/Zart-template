export type Brand = {
  logoUrl: string | null;
  primaryColor: string; // hex
  accentColor: string; // hex
  businessName: string;
  address: string;
  phones: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
};

export type InvoiceColours = {
  primary: string;
  black: string;
  darkBlue: string;
  purple: string;
  brown: string;
  tableHeaderBg: string;
  footerBg: string;
};

export type InvoiceColorPalette = {
  // Brand
  brandPrimary: string;
  brandSecondary: string;

  // Header
  invoiceHeading: string;
  invoiceMetaLabel: string;
  invoiceMetaValue: string;

  // Customer
  toLabel: string;
  customerName: string;

  // Information Section
  salespersonLabel: string;
  salespersonValue: string;
  jobLabel: string;
  jobValue: string;
  paymentTermsLabel: string;
  paymentTermsValue: string;
  dueDateLabel: string;
  dueDateValue: string;

  // Table
  tableHeaderBackground: string;
  tableHeaderText: string;
  tableBodyText: string;
  tableBodySecondaryText: string;
  tableBorder: string;
  tableDivider: string;

  // Totals
  subtotalLabel: string;
  subtotalValue: string;
  serviceFeeLabel: string;
  serviceFeeValue: string;
  totalLabel: string;
  totalValue: string;

  // Footer
  leadTimeText: string;
  accountLabel: string;
  accountValue: string;
  paymentNotice: string;
  thankYouText: string;
  footerBackground: string;

  // Generic
  primaryText: string;
  secondaryText: string;
  mutedText: string;
  white: string;
};

export const invoiceColors: InvoiceColorPalette = {
  // Brand
  brandPrimary: "#3B5F4D",
  brandSecondary: "#83B29B",

  // Header
  invoiceHeading: "#3B5F4D",
  invoiceMetaLabel: "#000000",
  invoiceMetaValue: "#1D3451",

  // Customer
  toLabel: "#000000",
  customerName: "#000000",

  // Information Section
  salespersonLabel: "#000000",
  salespersonValue: "#5E5B95",

  jobLabel: "#000000",
  jobValue: "#000000",

  paymentTermsLabel: "#000000",
  paymentTermsValue: "#604052",

  dueDateLabel: "#000000",
  dueDateValue: "#000000",

  // Table
  tableHeaderBackground: "#E6EFEA",
  tableHeaderText: "#000000",
  tableBodyText: "#000000",
  tableBodySecondaryText: "#4F4F4F",
  tableBorder: "#D9E5DE",
  tableDivider: "#D9E5DE",

  // Totals
  subtotalLabel: "#000000",
  subtotalValue: "#000000",

  serviceFeeLabel: "#3B5F4D",
  serviceFeeValue: "#3B5F4D",

  totalLabel: "#3B5F4D",
  totalValue: "#3B5F4D",

  // Footer
  leadTimeText: "#000000",

  accountLabel: "#000000",
  accountValue: "#000000",

  paymentNotice: "#000000",

  thankYouText: "#3B5F4D",
  footerBackground: "#83B29B",

  // Generic
  primaryText: "#000000",
  secondaryText: "#4F4F4F",
  mutedText: "#808080",
  white: "#FFFFFF",
};

export const DEFAULT_BRAND: Brand = {
  logoUrl: null,
  primaryColor: "#1F5D3A",
  accentColor: "#6B1F26",
  businessName: "ZART TECHNOLOGY LTD",
  address: "26 Ilelayo Street, Surulere Lagos",
  phones: "08140633060, 08028013171",
  accountName: "ZART TECHNOLOGY LIMITED",
  accountNumber: "6493475414 (NGN)",
  bankName: "MONIEPOINT MFB",
};

export const InvoiceColors = {
  // Primary brand green (Logo, "INVOICE", Total highlight, footer)
  primary: "#3B5F4D",

  // Main body text
  black: "#000000",

  // Dark blue (Invoice number / Customer ID values)
  darkBlue: "#1D3451",

  // Purple (Salesperson value)
  purple: "#5E5B95",

  // Brown/Purple (Payment terms value)
  brown: "#604052",

  // Table header background
  tableHeaderBg: "#E6EFEA",

  // Footer background
  footerBg: "#83B29B",
};
