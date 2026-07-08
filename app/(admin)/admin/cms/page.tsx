"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Globe, FileX } from "lucide-react";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import Modal from "@/components/common/Modal";
import CMSPageForm from "@/components/cms/CMSPageForm";
import { Button } from "@/components/ui/button";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { formatDate } from "@/lib/utils";

interface CmsPageRow {
  id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  updatedAt: string;
}

interface CmsPageDetail {
  id: string;
  title: string;
  slug: string;
  content: string;
  seoTitle: string | null;
  metaDescription: string | null;
  canonicalUrl: string | null;
  isPublished: boolean;
}

export default function AdminCmsPage() {
  const [pages, setPages] = useState<CmsPageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<CmsPageDetail | null>(null);

  const loadPages = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/cms");
    const data = await res.json() as { success: boolean; data: CmsPageRow[] };
    if (data.success) setPages(data.data);
    setLoading(false);
  }, []);

  useEffect(() => { void loadPages(); }, [loadPages]);

  async function handleEdit(row: CmsPageRow) {
    const res = await fetch(`/api/cms/${row.slug}`);
    const data = await res.json() as { success: boolean; data: CmsPageDetail };
    if (data.success) setEditing(data.data);
  }

  return (
    <Container className="py-8">
      <PageHeader
        title="CMS Pages"
        description="Manage static pages like About, Privacy Policy, Terms & Conditions."
        actions={
          <Button onClick={() => setShowCreate(true)} className="gap-2">
            <Plus className="h-4 w-4" /> New Page
          </Button>
        }
      />

      {loading ? (
        <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
      ) : pages.length === 0 ? (
        <div className="flex flex-col items-center py-16 gap-3 text-center">
          <FileX className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground">No pages yet. Create your first page.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-border divide-y divide-border">
          {pages.map((page) => (
            <div key={page.id} className="flex items-center gap-4 px-4 py-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{page.title}</p>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${page.isPublished ? "bg-success/10 text-success" : "bg-warning/10 text-warning-foreground"}`}>
                    {page.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-mono">/{page.slug} · Updated {formatDate(page.updatedAt)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {page.isPublished && (
                  <a href={`/${page.slug}`} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground p-1.5">
                    <Globe className="h-3.5 w-3.5" />
                  </a>
                )}
                <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => void handleEdit(page)}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New CMS Page" size="xl">
        <CMSPageForm
          onSaved={() => { setShowCreate(false); void loadPages(); }}
          onCancel={() => setShowCreate(false)}
        />
      </Modal>

      {/* Edit modal */}
      {editing && (
        <Modal open={!!editing} onClose={() => setEditing(null)} title={`Edit: ${editing.title}`} size="xl">
          <CMSPageForm
            initial={{
              id: editing.id,
              title: editing.title,
              slug: editing.slug,
              content: editing.content,
              seoTitle: editing.seoTitle ?? "",
              metaDescription: editing.metaDescription ?? "",
              canonicalUrl: editing.canonicalUrl ?? "",
              isPublished: editing.isPublished,
            }}
            onSaved={() => { setEditing(null); void loadPages(); }}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </Container>
  );
}
