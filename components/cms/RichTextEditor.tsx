"use client";

import dynamic from "next/dynamic";

const RichTextEditorInner = dynamic(() => import("./RichTextEditorInner"), {
  ssr: false,
  loading: () => (
    <div className="rounded-lg border border-border bg-muted/30 min-h-[300px] flex items-center justify-center">
      <span className="text-sm text-muted-foreground">Loading editor…</span>
    </div>
  ),
});

export default RichTextEditorInner;
