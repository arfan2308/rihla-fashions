"use client";

import { useRef, useState, useCallback } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Upload, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/common/Toast";

interface UploadedImage {
  id: string;
  url: string;
  alt?: string | null;
  isPrimary?: boolean;
  sortOrder?: number;
}

interface ImageUploaderProps {
  productId: string;
  images: UploadedImage[];
  onImagesChange: (images: UploadedImage[]) => void;
}

interface UploadingFile {
  name: string;
  progress: "uploading" | "done" | "error";
  error?: string;
}

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ImageUploader({ productId, images, onImagesChange }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState<UploadingFile[]>([]);

  const uploadFile = useCallback(async (file: File) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      notify.error(`${file.name}: unsupported type. Use JPEG, PNG, or WebP.`);
      return;
    }
    if (file.size > MAX_SIZE) {
      notify.error(`${file.name}: exceeds 5 MB limit.`);
      return;
    }

    setUploading((u) => [...u, { name: file.name, progress: "uploading" }]);

    const form = new FormData();
    form.append("file", file);
    form.append("alt", file.name.replace(/\.[^.]+$/, ""));

    try {
      const res = await fetch(`/api/admin/products/${productId}/images`, { method: "POST", body: form });
      const data = await res.json() as { success: boolean; data?: UploadedImage; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Upload failed");

      onImagesChange([...images, data.data!]);
      setUploading((u) => u.map((f) => f.name === file.name ? { ...f, progress: "done" } : f));
      setTimeout(() => setUploading((u) => u.filter((f) => f.name !== file.name)), 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setUploading((u) => u.map((f) => f.name === file.name ? { ...f, progress: "error", error: msg } : f));
      notify.error(`${file.name}: ${msg}`);
    }
  }, [productId, images, onImagesChange]);

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) { await uploadFile(file); }
  }

  async function handleDelete(imageId: string) {
    try {
      const res = await fetch(`/api/admin/products/${productId}/images/${imageId}`, { method: "DELETE" });
      const data = await res.json() as { success: boolean };
      if (!res.ok || !data.success) throw new Error("Delete failed");
      onImagesChange(images.filter((i) => i.id !== imageId));
    } catch {
      notify.error("Failed to delete image");
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); void handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 transition-colors",
          dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
        )}
      >
        <Upload className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground text-center">
          Drag & drop images here, or <span className="text-primary underline">click to browse</span>
        </p>
        <p className="text-xs text-muted-foreground">JPEG, PNG, WebP · Max 5 MB per file</p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => void handleFiles(e.target.files)}
      />

      {uploading.map((f) => (
        <div key={f.name} className={cn("flex items-center gap-2 text-xs rounded px-2 py-1", f.progress === "error" ? "bg-destructive/10" : "bg-muted")}>
          <ImageIcon className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate flex-1">{f.name}</span>
          <span className={f.progress === "error" ? "text-destructive" : "text-muted-foreground"}>
            {f.progress === "uploading" ? "Uploading…" : f.progress === "done" ? "✓" : f.error ?? "Error"}
          </span>
        </div>
      ))}

      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {images.map((img) => (
            <div key={img.id} className="relative group aspect-square overflow-hidden rounded border border-border">
              <Image src={img.url} alt={img.alt ?? ""} fill className="object-cover" sizes="120px" />
              {img.isPrimary && (
                <span className="absolute top-1 left-1 rounded bg-primary px-1 py-0.5 text-[10px] text-primary-foreground font-medium">
                  Primary
                </span>
              )}
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => void handleDelete(img.id)}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
