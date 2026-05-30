import { Brand, DEFAULT_BRAND } from "./brand";

const KEY = "zart.brand";

export function getBrand(): Brand {
  if (typeof window === "undefined") return DEFAULT_BRAND;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_BRAND;
    return { ...DEFAULT_BRAND, ...JSON.parse(raw) } as Brand;
  } catch {
    return DEFAULT_BRAND;
  }
}

export function saveBrand(brand: Brand) {
  localStorage.setItem(KEY, JSON.stringify(brand));
}

export async function uploadLogo(file: File): Promise<string> {
  // Inline as data URL — no backend needed.
  return await new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read file"));
    r.readAsDataURL(file);
  });
}
