import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge as ShadBadge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import LoadingSpinner, { PageLoader } from "@/components/common/LoadingSpinner";
import { Skeleton, SkeletonCard, SkeletonRow, SkeletonText } from "@/components/common/Skeleton";
import Badge from "@/components/common/Badge";
import EmptyState from "@/components/common/EmptyState";
import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import { ShoppingBag, Package, Star, Search } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import PaginationDemo from "./_components/PaginationDemo";

export const metadata: Metadata = {
  title: "Style Guide",
  robots: { index: false, follow: false },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold border-b border-border pb-2 text-foreground">{title}</h2>
      {children}
    </section>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}

export default function StyleGuidePage() {
  return (
    <Container className="py-12 space-y-12">
      <PageHeader
        title="Style Guide"
        description="Internal visual reference for all shared components, tokens, and variants."
        breadcrumb={
          <Breadcrumb items={[{ label: "Style Guide" }]} />
        }
      />

      {/* ── Color Tokens ─────────────────────────────────────── */}
      <Section title="Color Tokens">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {[
            { label: "primary", cls: "bg-primary" },
            { label: "accent", cls: "bg-accent" },
            { label: "success", cls: "bg-success" },
            { label: "warning", cls: "bg-warning" },
            { label: "error", cls: "bg-error" },
            { label: "info", cls: "bg-info" },
            { label: "muted", cls: "bg-muted border" },
            { label: "secondary", cls: "bg-secondary border" },
            { label: "brand-200", cls: "bg-brand-200" },
            { label: "brand-500", cls: "bg-brand-500" },
          ].map(({ label, cls }) => (
            <div key={label} className="space-y-1.5">
              <div className={`h-12 rounded-md ${cls}`} />
              <p className="text-xs text-muted-foreground font-mono">{label}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Typography ───────────────────────────────────────── */}
      <Section title="Typography">
        <div className="space-y-3">
          <p className="text-3xl font-display font-light">Heading 1 — Rihla Fashion</p>
          <p className="text-2xl font-display font-light">Heading 2 — Premium Ethnic Wear</p>
          <p className="text-xl font-semibold">Heading 3 — Sarees & Kurtis</p>
          <p className="text-lg font-medium">Heading 4 — New Arrivals</p>
          <p className="text-base">Body text — Discover our curated collection of handcrafted ethnic wear.</p>
          <p className="text-sm text-muted-foreground">Small text / Caption — Free shipping above ₹999</p>
          <p className="text-xs text-muted-foreground font-mono">
            formatCurrency: {formatCurrency(1299)} · formatDate: {formatDate(new Date())}
          </p>
        </div>
      </Section>

      {/* ── Buttons ──────────────────────────────────────────── */}
      <Section title="Button">
        <Row>
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </Row>
        <Row>
          <Button size="lg">Large</Button>
          <Button size="default">Default</Button>
          <Button size="sm">Small</Button>
          <Button size="icon"><Search className="h-4 w-4" /></Button>
          <Button disabled>Disabled</Button>
        </Row>
      </Section>

      {/* ── Form Controls ────────────────────────────────────── */}
      <Section title="Form Controls">
        <div className="grid sm:grid-cols-2 gap-6 max-w-xl">
          <div className="space-y-1.5">
            <Label htmlFor="sg-input">Text Input</Label>
            <Input id="sg-input" placeholder="Type something…" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sg-input-err">Input with error</Label>
            <Input id="sg-input-err" placeholder="Invalid value" className="border-destructive" />
            <p className="text-xs text-destructive">This field is required</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sg-textarea">Textarea</Label>
            <Textarea id="sg-textarea" placeholder="Write a review…" rows={3} />
          </div>
          <div className="space-y-4 pt-1">
            <div className="flex items-center gap-2">
              <Checkbox id="sg-checkbox" />
              <Label htmlFor="sg-checkbox">I agree to the terms</Label>
            </div>
            <div className="flex items-center gap-2">
              <Switch id="sg-switch" />
              <Label htmlFor="sg-switch">Enable notifications</Label>
            </div>
          </div>
        </div>
      </Section>

      {/* ── Badge ────────────────────────────────────────────── */}
      <Section title="Badge">
        <Row>
          <Badge variant="default">Default</Badge>
          <Badge variant="success" dot>Active</Badge>
          <Badge variant="warning" dot>Pending</Badge>
          <Badge variant="error" dot>Out of Stock</Badge>
          <Badge variant="info">New</Badge>
          <Badge variant="muted">Draft</Badge>
          <Badge variant="outline">Outline</Badge>
        </Row>
        <Row>
          <ShadBadge>Shadcn Default</ShadBadge>
          <ShadBadge variant="secondary">Secondary</ShadBadge>
          <ShadBadge variant="outline">Outline</ShadBadge>
          <ShadBadge variant="destructive">Destructive</ShadBadge>
        </Row>
      </Section>

      {/* ── Card ─────────────────────────────────────────────── */}
      <Section title="Card">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Banarasi Silk Saree</CardTitle>
              <CardDescription>Premium handwoven silk with zari work</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold text-primary">{formatCurrency(4999)}</p>
              <p className="text-sm text-muted-foreground line-through">{formatCurrency(6999)}</p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button className="flex-1">Add to Cart</Button>
              <Button variant="outline" size="icon"><Star className="h-4 w-4" /></Button>
            </CardFooter>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src="" />
                  <AvatarFallback>ET</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-base">Rihla Fashion Admin</CardTitle>
                  <CardDescription>admin@rihlafashion.com</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Role: ADMIN</p>
            </CardContent>
          </Card>
        </div>
      </Section>

      {/* ── Tabs ─────────────────────────────────────────────── */}
      <Section title="Tabs">
        <Tabs defaultValue="products" className="max-w-lg">
          <TabsList>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>
          <TabsContent value="products" className="pt-4">
            <p className="text-sm text-muted-foreground">10 products in catalogue</p>
          </TabsContent>
          <TabsContent value="orders" className="pt-4">
            <p className="text-sm text-muted-foreground">No orders yet</p>
          </TabsContent>
          <TabsContent value="reviews" className="pt-4">
            <p className="text-sm text-muted-foreground">No reviews yet</p>
          </TabsContent>
        </Tabs>
      </Section>

      {/* ── Table ────────────────────────────────────────────── */}
      <Section title="Table">
        <div className="rounded-md border overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                { name: "Banarasi Silk Saree", cat: "Sarees", price: 4999, status: "Active" },
                { name: "Anarkali Kurti", cat: "Kurtis", price: 1299, status: "Active" },
                { name: "Embroidered Lehenga", cat: "Lehengas", price: 8999, status: "Draft" },
              ].map((row) => (
                <TableRow key={row.name}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.cat}</TableCell>
                  <TableCell>{formatCurrency(row.price)}</TableCell>
                  <TableCell>
                    <Badge variant={row.status === "Active" ? "success" : "muted"} dot>
                      {row.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Section>

      <Separator />

      {/* ── Skeleton ─────────────────────────────────────────── */}
      <Section title="Skeleton">
        <div className="grid sm:grid-cols-3 gap-6">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Text</p>
            <SkeletonText lines={4} />
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Card</p>
            <SkeletonCard />
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Row × 3</p>
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </div>
        </div>
        <Row>
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-24" />
          <Skeleton className="h-8 w-40" />
        </Row>
      </Section>

      {/* ── Loading Spinner ───────────────────────────────────── */}
      <Section title="Loading Spinner">
        <Row>
          <LoadingSpinner size="sm" />
          <LoadingSpinner size="md" />
          <LoadingSpinner size="lg" />
        </Row>
      </Section>

      {/* ── Empty State ───────────────────────────────────────── */}
      <Section title="Empty State">
        <div className="rounded-lg border">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Add some beautiful ethnic wear to get started."
            action={{ label: "Browse Products", href: "/" }}
          />
        </div>
        <div className="rounded-lg border">
          <EmptyState
            icon={Package}
            title="No orders yet"
            description="Your orders will appear here once you make a purchase."
          />
        </div>
      </Section>

      {/* ── Pagination ───────────────────────────────────────── */}
      <Section title="Pagination">
        <PaginationDemo />
      </Section>

      {/* ── Breadcrumb ───────────────────────────────────────── */}
      <Section title="Breadcrumb">
        <div className="space-y-3">
          <Breadcrumb items={[{ label: "Sarees", href: "/sarees" }, { label: "Banarasi Silk" }]} />
          <Breadcrumb items={[{ label: "Admin", href: "/admin" }, { label: "Products", href: "/admin/products" }, { label: "Edit Product" }]} showHome={false} />
        </div>
      </Section>

      {/* ── Page Loader ───────────────────────────────────────── */}
      <Section title="Page Loader">
        <div className="border rounded-lg overflow-hidden h-48">
          <PageLoader />
        </div>
      </Section>
    </Container>
  );
}
