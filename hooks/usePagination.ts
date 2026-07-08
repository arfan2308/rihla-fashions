"use client";

export function usePagination(
  currentPage: number,
  totalPages: number,
  onPageChange: (page: number) => void
) {
  return {
    currentPage,
    totalPages,
    canPrev: currentPage > 1,
    canNext: currentPage < totalPages,
    goToPrev: () => currentPage > 1 && onPageChange(currentPage - 1),
    goToNext: () => currentPage < totalPages && onPageChange(currentPage + 1),
    goToPage: onPageChange,
  };
}
