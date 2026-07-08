"use client";

import { useState } from "react";
import Pagination from "@/components/common/Pagination";

export default function PaginationDemo() {
  const [page1, setPage1] = useState(1);
  const [page2, setPage2] = useState(5);
  const [page3, setPage3] = useState(10);

  return (
    <div className="space-y-4">
      <Pagination currentPage={page1} totalPages={10} onPageChange={setPage1} />
      <Pagination currentPage={page2} totalPages={10} onPageChange={setPage2} />
      <Pagination currentPage={page3} totalPages={10} onPageChange={setPage3} />
    </div>
  );
}
