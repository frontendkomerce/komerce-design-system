import { Component } from '@angular/core';
import { PaginationModule } from '@km-design-system/angular';

@Component({
  selector: 'scenario-pagination-basic',
  standalone: true,
  imports: [PaginationModule],
  template: `
    <div class="kd:flex kd:flex-col kd:gap-3">
      <kd-pagination
        [currentPage]="page"
        [totalPages]="5"
        previousLabel="Sebelumnya"
        nextLabel="Berikutnya"
        (onPageChange)="page = $event"
      ></kd-pagination>
      <span data-testid="pagination-current" class="kd:text-sm kd:text-foreground-muted">
        Halaman aktif: {{ page }}
      </span>
    </div>
  `,
})
export class PaginationBasicScenarioComponent {
  page = 1;
}
export default PaginationBasicScenarioComponent;
