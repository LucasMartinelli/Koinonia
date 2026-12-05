import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NetworkStatusService } from '../../core/network/network-status.service';
import { LucideDynamicIcon, LucideWifiOff } from '@lucide/angular';

@Component({
  selector: 'app-offline-banner',
  imports: [LucideDynamicIcon],
  template: `
    @if (!network.online()) {
      <div class="offline-banner" role="status">
        <svg [lucideIcon]="icon" [size]="15" [strokeWidth]="1.9" aria-hidden="true"></svg>
        <span><strong>Sem conexão com a internet.</strong> Algumas ações podem falhar até a conexão voltar.</span>
      </div>
    }
  `,
  styles: [`
    .offline-banner{display:flex;align-items:center;gap:8px;margin:var(--space-3) var(--space-4) 0;padding:9px 12px;border:1px solid color-mix(in srgb, var(--color-status-warning) 32%, var(--color-border-subtle));border-radius:8px;background:color-mix(in srgb, var(--color-status-warning) 6%, var(--color-surface-canvas));color:var(--color-text-primary);font-size:13px}
    .offline-banner svg{flex:0 0 auto;color:var(--color-status-warning)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OfflineBannerComponent {
  readonly network = inject(NetworkStatusService);
  readonly icon = LucideWifiOff;
}
