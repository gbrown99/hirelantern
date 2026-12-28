import { ChevronLeft, ChevronRight } from 'lucide-react';

// Moves between pages. Pages count from 0 in the code and from 1 on the screen.
export default function Paginator({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-3 flex justify-center">
      <div className="flex items-center gap-1 rounded-full bg-black px-2 py-1 text-white">
        <button
          type="button"
          className="rounded-full p-2 disabled:opacity-30"
          aria-label="Previous page"
          disabled={currentPage === 0}
          onClick={() => onPageChange(currentPage - 1)}
        >
          <ChevronLeft size={20} aria-hidden />
        </button>
        <span className="px-2">
          Page {currentPage + 1} of {totalPages}
        </span>
        <button
          type="button"
          className="rounded-full p-2 disabled:opacity-30"
          aria-label="Next page"
          disabled={currentPage === totalPages - 1}
          onClick={() => onPageChange(currentPage + 1)}
        >
          <ChevronRight size={20} aria-hidden />
        </button>
      </div>
    </nav>
  );
}
