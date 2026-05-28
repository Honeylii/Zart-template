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
