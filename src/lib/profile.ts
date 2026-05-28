import { supabase } from "@/integrations/supabase/client";
import { Brand, DEFAULT_BRAND } from "./brand";

type ProfileRow = {
  id: string;
  business_name: string;
  address: string;
  phones: string;
  account_name: string;
  account_number: string;
  bank_name: string;
  logo_url: string | null;
  primary_color: string;
  accent_color: string;
};

const rowToBrand = (r: ProfileRow): Brand => ({
  logoUrl: r.logo_url,
  primaryColor: r.primary_color,
  accentColor: r.accent_color,
  businessName: r.business_name,
  address: r.address,
  phones: r.phones,
  accountName: r.account_name,
  accountNumber: r.account_number,
  bankName: r.bank_name,
});

export async function getMyBrand(userId: string): Promise<Brand> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return DEFAULT_BRAND;
  return rowToBrand(data as ProfileRow);
}

export async function updateMyBrand(userId: string, brand: Brand) {
  const { error } = await supabase
    .from("profiles")
    .update({
      business_name: brand.businessName,
      address: brand.address,
      phones: brand.phones,
      account_name: brand.accountName,
      account_number: brand.accountNumber,
      bank_name: brand.bankName,
      logo_url: brand.logoUrl,
      primary_color: brand.primaryColor,
      accent_color: brand.accentColor,
    })
    .eq("id", userId);
  if (error) throw error;
}

export async function uploadLogo(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "png";
  const path = `${userId}/logo-${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from("logos").upload(path, file, {
    upsert: true,
    contentType: file.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from("logos").getPublicUrl(path);
  return data.publicUrl;
}
