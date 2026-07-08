"use client";

import { useState, useCallback } from "react";

interface UploadState {
  uploading: boolean;
  progress: number;
  error: string | null;
}

export function useImageUpload(productId: string) {
  const [state, setState] = useState<UploadState>({ uploading: false, progress: 0, error: null });

  const upload = useCallback(async (file: File): Promise<{ id: string; url: string } | null> => {
    setState({ uploading: true, progress: 0, error: null });
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`/api/admin/products/${productId}/images`, { method: "POST", body: form });
      const data = await res.json() as { success: boolean; data?: { id: string; url: string }; error?: string };
      if (!res.ok || !data.success) throw new Error(data.error ?? "Upload failed");
      setState({ uploading: false, progress: 100, error: null });
      return data.data ?? null;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      setState({ uploading: false, progress: 0, error: msg });
      return null;
    }
  }, [productId]);

  const deleteImage = useCallback(async (imageId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/admin/products/${productId}/images/${imageId}`, { method: "DELETE" });
      return res.ok;
    } catch { return false; }
  }, [productId]);

  return { ...state, upload, deleteImage };
}
