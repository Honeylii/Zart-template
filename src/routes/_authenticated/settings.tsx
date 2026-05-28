import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AppNav } from "@/components/AppNav";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Upload, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getMyBrand, updateMyBrand, uploadLogo } from "@/lib/profile";
import { Brand, DEFAULT_BRAND } from "@/lib/brand";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Branding — Zart Invoices" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [brand, setBrand] = useState<Brand>(DEFAULT_BRAND);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["brand", user?.id],
    queryFn: () => getMyBrand(user!.id),
    enabled: !!user,
  });

  useEffect(() => {
    if (data) setBrand(data);
  }, [data]);

  const set = <K extends keyof Brand>(k: K, v: Brand[K]) => setBrand({ ...brand, [k]: v });

  const onUpload = async (file: File) => {
    if (!user) return;
    setUploading(true);
    try {
      const url = await uploadLogo(user.id, file);
      setBrand((b) => ({ ...b, logoUrl: url }));
      toast.success("Logo uploaded");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const onSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await updateMyBrand(user.id, brand);
      qc.invalidateQueries({ queryKey: ["brand"] });
      toast.success("Branding saved");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main className="mx-auto max-w-[900px] px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Branding</h1>
          <p className="text-sm text-muted-foreground">
            Customize your logo, colors, and bank info — applied to every invoice.
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12 text-muted-foreground">
            <Loader2 className="size-4 animate-spin mr-2" /> Loading…
          </div>
        ) : (
          <>
            <Section title="Logo">
              <div className="flex items-center gap-4">
                <div className="size-24 rounded-lg border bg-white flex items-center justify-center overflow-hidden">
                  {brand.logoUrl ? (
                    <img src={brand.logoUrl} alt="Logo" className="max-h-full max-w-full" />
                  ) : (
                    <span className="text-xs text-muted-foreground">No logo</span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) onUpload(f);
                    }}
                  />
                  <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                    {uploading ? <Loader2 className="size-4 mr-2 animate-spin" /> : <Upload className="size-4 mr-2" />}
                    Upload logo
                  </Button>
                  {brand.logoUrl && (
                    <Button variant="ghost" size="sm" onClick={() => set("logoUrl", null)}>
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </Section>

            <Section title="Colors">
              <div className="grid grid-cols-2 gap-4">
                <ColorField label="Primary (green)" value={brand.primaryColor} onChange={(v) => set("primaryColor", v)} />
                <ColorField label="Accent (maroon)" value={brand.accentColor} onChange={(v) => set("accentColor", v)} />
              </div>
            </Section>

            <Section title="Business info">
              <Grid>
                <Field label="Business name" value={brand.businessName} onChange={(v) => set("businessName", v)} />
                <Field label="Address" value={brand.address} onChange={(v) => set("address", v)} />
                <Field label="Phones" value={brand.phones} onChange={(v) => set("phones", v)} />
              </Grid>
            </Section>

            <Section title="Bank details">
              <Grid>
                <Field label="Account name" value={brand.accountName} onChange={(v) => set("accountName", v)} />
                <Field label="Account number" value={brand.accountNumber} onChange={(v) => set("accountNumber", v)} />
                <Field label="Bank name" value={brand.bankName} onChange={(v) => set("bankName", v)} />
              </Grid>
            </Section>

            <div className="flex justify-end">
              <Button onClick={onSave} disabled={saving}>
                {saving && <Loader2 className="size-4 mr-2 animate-spin" />}
                Save branding
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border bg-card p-5">
      <h3 className="text-sm font-semibold tracking-wide text-accent uppercase mb-3">{title}</h3>
      {children}
    </div>
  );
}
function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}
function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 rounded border bg-transparent cursor-pointer"
        />
        <Input value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  );
}
