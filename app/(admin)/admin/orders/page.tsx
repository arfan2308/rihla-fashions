"use client";

import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";
import AdminOrderTable from "@/components/orders/AdminOrderTable";

export default function AdminOrdersPage() {
  return (
    <Container className="py-8">
      <PageHeader
        title="Orders"
        description="Manage customer orders, update statuses, and export reports."
      />
      <AdminOrderTable />
    </Container>
  );
}
