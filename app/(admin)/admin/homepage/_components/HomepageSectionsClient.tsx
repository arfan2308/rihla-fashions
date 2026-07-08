"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronUp,
  GripVertical, Eye, EyeOff, X, Check, Loader2, ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { notify } from "@/components/common/Toast";
import PageHeader from "@/components/layout/PageHeader";

// ── Types ─────────────────────────────────────────────────────────────────────

interface SectionProduct {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productImage: string | null;
  productPrice: number;
  displayOrder: number;
}

interface SectionItem {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  categoryImage: string | null;
  displayOrder: number;
  isActive: boolean;
  products: SectionProduct[];
}

interface Section {
  id: string;
  title: string;
  slug: string;
  displayOrder: number;
  isActive: boolean;
  items: SectionItem[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
  image: string | null;
}

interface PickerProduct {
  id: string;
  name: string;
  slug: string;
  price: string | number;
  images: { url: string }[];
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function HomepageSectionsClient() {
  const [sections, setSections] = useState<Section[]>([]);
  const [allCategories, setAllCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Modals
  const [sectionModal, setSectionModal] = useState<null | { mode: "create" | "edit"; section?: Section }>(null);
  const [assignModal, setAssignModal] = useState<Section | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Section | null>(null);
  const [productPickerModal, setProductPickerModal] = useState<{ section: Section; item: SectionItem } | null>(null);

  // ── Fetch ─────────────────────────────────────────────────────────────────

  const fetchSections = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/homepage-sections");
      const data = await res.json() as { success: boolean; data: Section[] };
      if (data.success) setSections(data.data);
    } catch { notify.error("Failed to load sections"); }
    finally { setLoading(false); }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/categories");
      const data = await res.json() as { success: boolean; data: Category[] };
      if (data.success) setAllCategories(data.data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    void fetchSections();
    void fetchCategories();
  }, [fetchSections, fetchCategories]);

  // ── Section CRUD ──────────────────────────────────────────────────────────

  async function handleToggleActive(section: Section) {
    const res = await fetch(`/api/admin/homepage-sections/${section.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !section.isActive }),
    });
    if ((await res.json() as { success: boolean }).success) {
      setSections((prev) => prev.map((s) => s.id === section.id ? { ...s, isActive: !s.isActive } : s));
    }
  }

  async function handleDeleteSection(section: Section) {
    const res = await fetch(`/api/admin/homepage-sections/${section.id}`, { method: "DELETE" });
    if ((await res.json() as { success: boolean }).success) {
      setSections((prev) => prev.filter((s) => s.id !== section.id));
      notify.success("Section deleted");
    }
    setDeleteConfirm(null);
  }

  async function handleMoveSection(section: Section, dir: "up" | "down") {
    const idx = sections.findIndex((s) => s.id === section.id);
    const newIdx = dir === "up" ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= sections.length) return;

    const sibling = sections[newIdx];
    await Promise.all([
      fetch(`/api/admin/homepage-sections/${section.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: sibling.displayOrder }),
      }),
      fetch(`/api/admin/homepage-sections/${sibling.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayOrder: section.displayOrder }),
      }),
    ]);
    void fetchSections();
  }

  // ── Item CRUD ─────────────────────────────────────────────────────────────

  async function handleRemoveItem(section: Section, item: SectionItem) {
    const res = await fetch(`/api/admin/homepage-sections/${section.id}/items/${item.id}`, { method: "DELETE" });
    if ((await res.json() as { success: boolean }).success) {
      setSections((prev) => prev.map((s) =>
        s.id === section.id ? { ...s, items: s.items.filter((i) => i.id !== item.id) } : s
      ));
    }
  }

  async function handleToggleItem(section: Section, item: SectionItem) {
    const res = await fetch(`/api/admin/homepage-sections/${section.id}/items/${item.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    if ((await res.json() as { success: boolean }).success) {
      setSections((prev) => prev.map((s) =>
        s.id === section.id
          ? { ...s, items: s.items.map((i) => i.id === item.id ? { ...i, isActive: !i.isActive } : i) }
          : s
      ));
    }
  }

  async function handleAssignCategory(section: Section, categoryId: string) {
    const res = await fetch(`/api/admin/homepage-sections/${section.id}/items`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId }),
    });
    const data = await res.json() as { success: boolean; error?: string };
    if (!data.success) { notify.error(data.error ?? "Failed to assign"); return; }
    notify.success("Category assigned");
    void fetchSections();
    setAssignModal(null);
  }

  async function handleAssignProduct(section: Section, item: SectionItem, productId: string) {
    const res = await fetch(
      `/api/admin/homepage-sections/${section.id}/items/${item.id}/products`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId }) }
    );
    const data = await res.json() as { success: boolean; error?: string };
    if (!data.success) { notify.error(data.error ?? "Failed to add product"); return; }
    notify.success("Product added");
    void fetchSections();
    setProductPickerModal(null);
  }

  async function handleRemoveProduct(section: Section, item: SectionItem, product: SectionProduct) {
    const res = await fetch(
      `/api/admin/homepage-sections/${section.id}/items/${item.id}/products/${product.id}`,
      { method: "DELETE" }
    );
    if ((await res.json() as { success: boolean }).success) {
      setSections((prev) => prev.map((s) =>
        s.id !== section.id ? s : {
          ...s, items: s.items.map((it) =>
            it.id !== item.id ? it : { ...it, products: it.products.filter((p) => p.id !== product.id) }
          ),
        }
      ));
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="space-y-6">
      <PageHeader
        title="Homepage Sections"
        description="Create and manage dynamic category sections for the homepage. Changes are reflected instantly."
      />

      <div className="flex justify-end">
        <Button onClick={() => setSectionModal({ mode: "create" })} className="gap-2">
          <Plus className="h-4 w-4" /> New Section
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
      ) : sections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center">
          <p className="text-sm text-muted-foreground">No sections yet.</p>
          <p className="text-xs text-muted-foreground mt-1">Click &quot;New Section&quot; to create the first one.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((section, idx) => (
            <SectionRow
              key={section.id}
              section={section}
              isFirst={idx === 0}
              isLast={idx === sections.length - 1}
              isExpanded={expandedId === section.id}
              onToggleExpand={() => setExpandedId(expandedId === section.id ? null : section.id)}
              onEdit={() => setSectionModal({ mode: "edit", section })}
              onDelete={() => setDeleteConfirm(section)}
              onToggleActive={() => void handleToggleActive(section)}
              onMoveUp={() => void handleMoveSection(section, "up")}
              onMoveDown={() => void handleMoveSection(section, "down")}
              onAssign={() => setAssignModal(section)}
              onRemoveItem={(item) => void handleRemoveItem(section, item)}
              onToggleItem={(item) => void handleToggleItem(section, item)}
              onAddProducts={(item) => setProductPickerModal({ section, item })}
              onRemoveProduct={(item, product) => void handleRemoveProduct(section, item, product)}
            />
          ))}
        </div>
      )}

      {/* Section create/edit modal */}
      {sectionModal && (
        <SectionFormModal
          mode={sectionModal.mode}
          initial={sectionModal.section}
          onClose={() => setSectionModal(null)}
          onSaved={() => { setSectionModal(null); void fetchSections(); }}
        />
      )}

      {/* Category assign modal */}
      {assignModal && (
        <AssignCategoryModal
          section={assignModal}
          allCategories={allCategories}
          onClose={() => setAssignModal(null)}
          onAssign={(catId) => void handleAssignCategory(assignModal, catId)}
        />
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <ConfirmModal
          title="Delete Section"
          message={`Delete "${deleteConfirm.title}" and all its category assignments? This cannot be undone.`}
          onConfirm={() => void handleDeleteSection(deleteConfirm)}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}

      {/* Product picker */}
      {productPickerModal && (
        <ProductPickerModal
          section={productPickerModal.section}
          item={productPickerModal.item}
          onClose={() => setProductPickerModal(null)}
          onAssign={(productId) => void handleAssignProduct(productPickerModal.section, productPickerModal.item, productId)}
        />
      )}
    </div>
  );
}

// ── SectionRow ────────────────────────────────────────────────────────────────

function SectionRow({
  section, isFirst, isLast, isExpanded,
  onToggleExpand, onEdit, onDelete, onToggleActive,
  onMoveUp, onMoveDown, onAssign, onRemoveItem, onToggleItem,
  onAddProducts, onRemoveProduct,
}: {
  section: Section; isFirst: boolean; isLast: boolean; isExpanded: boolean;
  onToggleExpand: () => void; onEdit: () => void; onDelete: () => void;
  onToggleActive: () => void; onMoveUp: () => void; onMoveDown: () => void;
  onAssign: () => void;
  onRemoveItem: (item: SectionItem) => void;
  onToggleItem: (item: SectionItem) => void;
  onAddProducts: (item: SectionItem) => void;
  onRemoveProduct: (item: SectionItem, product: SectionProduct) => void;
}) {
  const totalProducts = section.items.reduce((s, it) => s + it.products.length, 0);

  return (
    <div className={`rounded-xl border bg-card transition-all ${section.isActive ? "border-border" : "border-border/50 opacity-60"}`}>
      {/* Section header */}
      <div className="flex items-center gap-2 px-4 py-3">
        <GripVertical className="h-4 w-4 text-muted-foreground/40 shrink-0" />
        <div className="flex flex-col gap-0.5">
          <button onClick={onMoveUp} disabled={isFirst} className="text-muted-foreground hover:text-foreground disabled:opacity-20"><ChevronUp className="h-3 w-3" /></button>
          <button onClick={onMoveDown} disabled={isLast} className="text-muted-foreground hover:text-foreground disabled:opacity-20"><ChevronDown className="h-3 w-3" /></button>
        </div>

        <div className="flex-1 min-w-0 cursor-pointer" onClick={onToggleExpand}>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm text-foreground">{section.title}</p>
            <span className="font-mono text-xs text-muted-foreground">/{section.slug}</span>
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${section.isActive ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}>
              {section.isActive ? "Active" : "Inactive"}
            </span>
            <span className="text-xs text-muted-foreground">{section.items.length} categories · {totalProducts} products</span>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleActive}>{section.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}</Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}><Pencil className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onDelete}><Trash2 className="h-3.5 w-3.5" /></Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onToggleExpand}>{isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}</Button>
        </div>
      </div>

      {/* Expanded body */}
      {isExpanded && (
        <div className="border-t border-border px-4 py-4 space-y-4">
          {section.items.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-4">No categories assigned yet.</p>
          ) : (
            section.items.map((item) => (
              <div key={item.id} className={`rounded-lg border bg-muted/20 overflow-hidden ${!item.isActive ? "opacity-50" : ""}`}>
                {/* Category header row */}
                <div className="flex items-center gap-2 px-3 py-2 border-b border-border/50 bg-muted/40">
                  {item.categoryImage && (
                    <div className="relative h-7 w-7 rounded shrink-0 border overflow-hidden">
                      <Image src={item.categoryImage} alt={item.categoryName} fill className="object-cover" sizes="28px" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{item.categoryName}</p>
                    <p className="text-[10px] text-muted-foreground">{item.products.length} product{item.products.length !== 1 ? "s" : ""} selected</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] gap-1" onClick={() => onAddProducts(item)}>
                      <ShoppingBag className="h-2.5 w-2.5" /> Add Products
                    </Button>
                    <button onClick={() => onToggleItem(item)} className="p-1 text-muted-foreground hover:text-foreground">
                      {item.isActive ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    </button>
                    <button onClick={() => onRemoveItem(item)} className="p-1 text-destructive hover:text-destructive/70">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Product chips */}
                <div className="px-3 py-2">
                  {item.products.length === 0 ? (
                    <p className="text-[10px] text-muted-foreground italic py-1">No products selected — click &quot;Add Products&quot; to curate this block.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {item.products.map((p) => (
                        <div key={p.id} className="flex items-center gap-1.5 rounded-full bg-background border border-border px-2 py-0.5 text-xs">
                          {p.productImage && (
                            <div className="relative h-4 w-4 rounded-full overflow-hidden shrink-0">
                              <Image src={p.productImage} alt={p.productName} fill className="object-cover" sizes="16px" />
                            </div>
                          )}
                          <span className="truncate max-w-[120px]">{p.productName}</span>
                          <button onClick={() => onRemoveProduct(item, p)} className="text-muted-foreground hover:text-destructive ml-0.5">
                            <X className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          <div className="pt-1">
            <Button size="sm" variant="outline" onClick={onAssign} className="gap-1.5 text-xs">
              <Plus className="h-3 w-3" /> Add Category Block
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ── SectionFormModal ──────────────────────────────────────────────────────────

function SectionFormModal({
  mode, initial, onClose, onSaved,
}: {
  mode: "create" | "edit";
  initial?: Section;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [saving, setSaving] = useState(false);

  function autoSlug(t: string) {
    return t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      const url = mode === "create" ? "/api/admin/homepage-sections" : `/api/admin/homepage-sections/${initial!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";
      const res = await fetch(url, {
        method, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), slug: slug.trim() || autoSlug(title), isActive }),
      });
      const data = await res.json() as { success: boolean; error?: string };
      if (!data.success) { notify.error(data.error ?? "Failed"); return; }
      notify.success(mode === "create" ? "Section created" : "Section updated");
      onSaved();
    } finally { setSaving(false); }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-background rounded-xl border border-border shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-sm">{mode === "create" ? "New Section" : "Edit Section"}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={(e) => void handleSubmit(e)} className="px-5 py-4 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="sec-title">Section Title *</Label>
            <Input
              id="sec-title" value={title} required
              onChange={(e) => { setTitle(e.target.value); if (!initial) setSlug(autoSlug(e.target.value)); }}
              placeholder="e.g. Shop by Occasion"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sec-slug">Slug</Label>
            <Input id="sec-slug" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" />
            <p className="text-[11px] text-muted-foreground">Leave blank to auto-generate from title.</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <div
              onClick={() => setIsActive(!isActive)}
              className={`relative h-5 w-9 rounded-full transition-colors ${isActive ? "bg-primary" : "bg-muted-foreground/30"}`}
            >
              <div className={`absolute top-0.5 h-4 w-4 rounded-full bg-background shadow transition-transform ${isActive ? "translate-x-4" : "translate-x-0.5"}`} />
            </div>
            <span className="text-sm">{isActive ? "Active (visible on homepage)" : "Inactive (hidden)"}</span>
          </label>
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" disabled={saving} className="flex-1 gap-2">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              {mode === "create" ? "Create" : "Save Changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── AssignCategoryModal ───────────────────────────────────────────────────────

function AssignCategoryModal({
  section, allCategories, onClose, onAssign,
}: {
  section: Section;
  allCategories: Category[];
  onClose: () => void;
  onAssign: (categoryId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const assignedIds = new Set(section.items.map((i) => i.categoryId));

  const filtered = allCategories.filter(
    (c) => !assignedIds.has(c.id) && c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-background rounded-xl border border-border shadow-2xl w-full max-w-lg">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-sm">Assign Category to &quot;{section.title}&quot;</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>
        <div className="px-5 pt-4 pb-2">
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search categories…" autoFocus />
        </div>
        <div className="max-h-80 overflow-y-auto px-2 pb-4">
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground py-8">
              {allCategories.length === 0 ? "No categories found." : "All categories already assigned or no match."}
            </p>
          ) : (
            <div className="space-y-1 px-3">
              {filtered.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onAssign(cat.id)}
                  className="w-full flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted transition-colors text-left"
                >
                  {cat.image ? (
                    <div className="relative h-9 w-9 rounded overflow-hidden shrink-0 border bg-muted">
                      <Image src={cat.image} alt={cat.name} fill className="object-cover" sizes="36px" />
                    </div>
                  ) : (
                    <div className="h-9 w-9 rounded shrink-0 border bg-muted flex items-center justify-center text-muted-foreground text-[10px]">IMG</div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{cat.name}</p>
                    <p className="text-[11px] text-muted-foreground font-mono">{cat.slug}</p>
                  </div>
                  <Plus className="h-4 w-4 text-muted-foreground ml-auto shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── ConfirmModal ──────────────────────────────────────────────────────────────

function ConfirmModal({ title, message, onConfirm, onCancel }: {
  title: string; message: string; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-background rounded-xl border border-border shadow-2xl w-full max-w-sm p-5 space-y-4">
        <h2 className="font-semibold text-sm text-foreground">{title}</h2>
        <p className="text-sm text-muted-foreground">{message}</p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel} className="flex-1">Cancel</Button>
          <Button variant="destructive" onClick={onConfirm} className="flex-1">Delete</Button>
        </div>
      </div>
    </div>
  );
}

// ── ProductPickerModal ────────────────────────────────────────────────────────

function ProductPickerModal({ section, item, onClose, onAssign }: {
  section: Section;
  item: SectionItem;
  onClose: () => void;
  onAssign: (productId: string) => void;
}) {
  const [products, setProducts] = useState<PickerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    void (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/homepage-sections/${section.id}/items/${item.id}/products`);
        const data = await res.json() as { success: boolean; data: PickerProduct[] };
        if (data.success) setProducts(data.data);
      } finally { setLoading(false); }
    })();
  }, [section.id, item.id]);

  const assignedProductIds = new Set(item.products.map((p) => p.productId));
  const filtered = products.filter(
    (p) => !assignedProductIds.has(p.id) && p.name.toLowerCase().includes(search.toLowerCase())
  );

  function getPrice(p: PickerProduct) {
    return Number(p.price);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-background rounded-xl border border-border shadow-2xl w-full max-w-lg flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
          <div>
            <h2 className="font-semibold text-sm">Select Products</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Category: <strong>{item.categoryName}</strong></p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>

        <div className="px-5 pt-4 pb-2 shrink-0">
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" autoFocus />
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : filtered.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground py-8">
              {products.length === 0
                ? "No active products in this category."
                : "All products already selected or no match."}
            </p>
          ) : (
            <div className="space-y-1 px-3">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => onAssign(p.id)}
                  className="w-full flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-muted transition-colors text-left"
                >
                  {p.images[0]?.url ? (
                    <div className="relative h-10 w-10 rounded overflow-hidden shrink-0 border bg-muted">
                      <Image src={p.images[0].url} alt={p.name} fill className="object-cover" sizes="40px" />
                    </div>
                  ) : (
                    <div className="h-10 w-10 rounded shrink-0 border bg-muted flex items-center justify-center">
                      <ShoppingBag className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">₹{getPrice(p).toLocaleString("en-IN")}</p>
                  </div>
                  <Plus className="h-4 w-4 text-muted-foreground ml-auto shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
