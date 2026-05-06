import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, X, Check, CheckCircle, XCircle, Clock } from 'lucide-react';

export { useState, useMemo, useRef, useCallback, useEffect };
export { motion };
export { Search, X, Check, CheckCircle, XCircle, Clock };

/* ============ SHARED PAGINATION ============ */
export function Pagination({ page, totalPages, total, perPage, onPageChange, label = 'mục' }: {
  page: number; totalPages: number; total: number; perPage: number;
  onPageChange: (p: number) => void; label?: string;
}) {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
      if (page < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm text-muted-foreground">
        Hiển thị {((page - 1) * perPage) + 1}–{Math.min(page * perPage, total)} / {total.toLocaleString()} {label}
      </p>
      <div className="flex items-center gap-1">
        <button onClick={() => onPageChange(1)} disabled={page <= 1}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed" title="Trang đầu">««</button>
        <button onClick={() => onPageChange(Math.max(1, page - 1))} disabled={page <= 1}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed" title="Trang trước">«</button>
        {getPageNumbers().map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} className="px-2 text-xs text-muted-foreground">…</span>
          ) : (
            <button key={p} onClick={() => onPageChange(p)}
              className={`min-w-[32px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${page === p ? 'gradient-fire text-primary-foreground shadow-glow' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`}>{p}</button>
          )
        )}
        <button onClick={() => onPageChange(Math.min(totalPages, page + 1))} disabled={page >= totalPages}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed" title="Trang sau">»</button>
        <button onClick={() => onPageChange(totalPages)} disabled={page >= totalPages}
          className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed" title="Trang cuối">»»</button>
      </div>
    </div>
  );
}

export function PerPageSelector({ perPage, onChange }: { perPage: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground">Hiển thị:</span>
      {[20, 50, 100].map(n => (
        <button key={n} onClick={() => onChange(n)}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${perPage === n ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary'
            }`}>{n}</button>
      ))}
    </div>
  );
}
