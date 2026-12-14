"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/api";
import { CATEGORY_META } from "@/lib/categories";
import { uploadImage } from "@/lib/upload";
import type { Perfume } from "@/lib/types";

const fieldCls =
  "w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function PerfumeForm({ initial }: { initial?: Perfume }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const editing = !!initial;

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    if (images.length + files.length > 5) return toast.error("You can upload up to 5 images");
    setUploading(true);
    const added: string[] = [];
    for (const f of files) {
      try {
        added.push(await uploadImage(f));
      } catch (err) {
        toast.error(`${f.name}: ${err instanceof Error ? err.message : "upload failed"}`);
      }
    }
    setImages((prev) => [...prev, ...added]);
    setUploading(false);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      itemName: String(fd.get("itemName") || "").trim(),
      brand: String(fd.get("brand") || "").trim(),
      category: String(fd.get("category") || ""),
      description: String(fd.get("description") || "").trim(),
      price: Number(fd.get("price")),
      sizeMl: Number(fd.get("sizeMl")),
      location: String(fd.get("location") || "").trim(),
      images,
    };
    if (body.itemName.length < 2) return toast.error("Perfume name is required");
    if (body.brand.length < 2) return toast.error("Brand is required");
    if (!body.category) return toast.error("Please choose a category");
    if (body.description.length < 10) return toast.error("Description must be at least 10 characters");
    if (!(body.price > 0)) return toast.error("Enter a valid price");
    if (!Number.isInteger(body.sizeMl) || body.sizeMl < 1) return toast.error("Enter the bottle size in ml");
    if (body.location.length < 2) return toast.error("Location is required");
    if (!images.length) return toast.error("Please upload at least one image");

    setSaving(true);
    try {
      const res = editing
        ? await api<{ message: string }>(`/api/vendor/items/${initial!._id}`, { method: "PUT", body })
        : await api<{ message: string }>("/api/vendor/items", { method: "POST", body });
      toast.success(res.message || "Saved");
      router.push("/dashboard/vendor/items");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError && err.code === "LIMIT_REACHED") {
        toast.error(err.message, { action: { label: "Upgrade", onClick: () => router.push("/dashboard/vendor/subscription") } });
      } else {
        toast.error(err instanceof ApiError ? err.message : "Could not save the perfume");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-3xl space-y-5 rounded-xl border bg-card p-5 sm:p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="itemName">Perfume name</Label>
          <Input id="itemName" name="itemName" defaultValue={initial?.itemName} placeholder="e.g. Midnight Oud" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="brand">Brand</Label>
          <Input id="brand" name="brand" defaultValue={initial?.brand} placeholder="e.g. Maison Aurelle" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Scent family</Label>
          <select id="category" name="category" defaultValue={initial?.category ?? ""} required className={`${fieldCls} h-9`}>
            <option value="" disabled>Select a category</option>
            {CATEGORY_META.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Location (area / city)</Label>
          <Input id="location" name="location" defaultValue={initial?.location} placeholder="e.g. Gulshan, Dhaka" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">Price (USD)</Label>
          <Input id="price" name="price" type="number" min="0.01" step="0.01" defaultValue={initial?.price} placeholder="49.99" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sizeMl">Bottle size (ml)</Label>
          <Input id="sizeMl" name="sizeMl" type="number" min="1" max="1000" step="1" defaultValue={initial?.sizeMl} placeholder="50" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea id="description" name="description" rows={5} defaultValue={initial?.description} minLength={10} maxLength={2000} required placeholder="Describe the scent, notes (top, heart, base) and when to wear it." className={fieldCls} />
      </div>

      <div className="space-y-2">
        <Label>Images (1 to 5, required)</Label>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {images.map((src, i) => (
            <div key={src} className="group relative aspect-square overflow-hidden rounded-lg border bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Perfume image ${i + 1}`} className="h-full w-full object-cover" />
              <button type="button" aria-label="Remove image" onClick={() => setImages((p) => p.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white">
                <X className="h-3.5 w-3.5" />
              </button>
              {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">Cover</span>}
            </div>
          ))}
          {images.length < 5 && (
            <button type="button" disabled={uploading} onClick={() => fileRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed text-xs text-muted-foreground transition-colors hover:border-gold hover:text-foreground disabled:opacity-60">
              {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
              {uploading ? "Uploading…" : "Add image"}
            </button>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={onFiles} />
        <p className="text-xs text-muted-foreground">Images are uploaded to ImgBB. Max 5MB each.</p>
      </div>

      {!editing && (
        <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          New perfumes start as <strong>Pending</strong> and appear on the site after an admin approves them. Free plans can have up to 3 active perfumes.
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={saving || uploading}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {saving ? "Saving…" : editing ? "Save changes" : "Submit perfume"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()} disabled={saving}>Cancel</Button>
      </div>
    </form>
  );
}
