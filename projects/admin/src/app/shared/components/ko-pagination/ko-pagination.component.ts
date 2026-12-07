import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { KoButtonComponent } from '../ko-button/ko-button.component';

/** Paginação textual previsível das listagens administrativas. */
@Component({
  selector: 'ko-pagination',
  imports: [KoButtonComponent],
  template: `
    <nav class="ko-pagination" aria-label="Paginação">
      <span aria-live="polite">Página {{ page() + 1 }} de {{ totalPages() }}</span>
      <ko-button label="Anterior" appearance="outlined" severity="secondary" size="small" [disabled]="page() === 0" (clicked)="go(page() - 1)" />
      <ko-button label="Próxima" appearance="outlined" severity="secondary" size="small" [disabled]="page() >= totalPages() - 1" (clicked)="go(page() + 1)" />
    </nav>
  `,
  styles: [`
    .ko-pagination{display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:10px 2px 0;color:var(--color-text-tertiary);font-size:12px;font-variant-numeric:tabular-nums}
    .ko-pagination span{margin-right:auto}
    @media (max-width:767px){.ko-pagination{flex-wrap:wrap;justify-content:center}.ko-pagination span{width:100%;margin:0 0 2px;text-align:center}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoPaginationComponent {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  go(page: number): void {
    if (page < 0 || page >= this.totalPages() || page === this.page()) return;
    this.pageChange.emit(page);
  }
}
