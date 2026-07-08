import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getCategoryById, updateCategory, deleteCategory } from "@/services/category.service";
import { UpdateCategorySchema } from "@/schemas/category.schema";

export const dynamic = "force-dynamic";

async function getAdminSession(allowedRoles = ["ADMIN", "MANAGER"]) {
  const session = await getSession();
  if (!session) return null;
  if (!allowedRoles.includes(session.roleName)) return null;
  return session;
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const category = await getCategoryById(id);
    if (!category) {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    console.error("GET /api/admin/categories/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch category" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession();
    if (!session) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await req.json() as unknown;
    const parsed = UpdateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const category = await updateCategory(id, parsed.data);
    return NextResponse.json({ success: true, data: category });
  } catch (error) {
    if (error instanceof Error && error.message === "Category not found") {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }
    if (error instanceof Error && (error.message.includes("already in use") || error.message.includes("Circular"))) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    console.error("PATCH /api/admin/categories/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to update category" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getAdminSession(["ADMIN"]);
    if (!session) return NextResponse.json({ success: false, error: "Forbidden — ADMIN only" }, { status: 403 });

    const { id } = await params;
    await deleteCategory(id);
    return NextResponse.json({ success: true, data: { deleted: true } });
  } catch (error) {
    if (error instanceof Error && error.message === "Category not found") {
      return NextResponse.json({ success: false, error: "Category not found" }, { status: 404 });
    }
    if (error instanceof Error && error.message.includes("Cannot delete")) {
      return NextResponse.json({ success: false, error: error.message }, { status: 409 });
    }
    console.error("DELETE /api/admin/categories/[id]:", error);
    return NextResponse.json({ success: false, error: "Failed to delete category" }, { status: 500 });
  }
}
