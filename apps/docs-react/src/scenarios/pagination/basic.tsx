import React, { useState } from 'react';
import { Pagination } from '@km-design-system/react';

export default function ReactPaginationBasicScenario() {
  const [page, setPage] = useState(1);

  return (
    <div className="kd:flex kd:flex-col kd:gap-3">
      <Pagination
        currentPage={page}
        totalPages={5}
        previousLabel="Sebelumnya"
        nextLabel="Berikutnya"
        onPageChange={setPage}
      />
      <span data-testid="pagination-current" className="kd:text-sm kd:text-foreground-muted">
        Halaman aktif: {page}
      </span>
    </div>
  );
}
