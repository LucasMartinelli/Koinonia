import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type KoStatusTone = 'neutral' | 'progress' | 'success' | 'warning' | 'danger' | 'inactive';

const TONE_BY_STATUS: Record<string, KoStatusTone> = {
  'ativo': 'neutral',
  'membro': 'neutral',
  'congregado': 'neutral',
  'aprovada': 'success',
  'aprovado': 'success',
  'emitido': 'success',
  'confirmada': 'success',
  'confirmado': 'success',
  'conciliado': 'success',
  'concluida': 'success',
  'concluido': 'success',
  'homologada': 'success',
  'homologado': 'success',
  'recebido': 'success',
  'batizado': 'success',
  'integrado': 'success',
  'integrada': 'success',
  'presente': 'success',
  'realizada': 'success',
  'realizado': 'success',
  'pendente': 'progress',
  'enviada': 'progress',
  'enviado': 'progress',
  'em-conferencia': 'progress',
  'em-preparacao': 'progress',
  'encaminhado': 'progress',
  'levantado': 'progress',
  'modelo': 'progress',
  'agendado': 'progress',
  'apto': 'progress',
  'planejada': 'progress',
  'planejado': 'progress',
  'aguardando-emissao': 'progress',
  'em-acompanhamento': 'progress',
  'devolvida': 'warning',
  'devolvido': 'warning',
  'reaberta': 'warning',
  'em-revisao': 'warning',
  'afastado': 'warning',
  'atencao': 'warning',
  'ausente': 'warning',
  'desistiu': 'warning',
  'substituicao': 'warning',
  'erro': 'danger',
  'invalida': 'danger',
  'invalido': 'danger',
  'vencida': 'danger',
  'vencido': 'danger',
  'expirada': 'danger',
  'expirado': 'danger',
  'revogada': 'danger',
  'revogado': 'danger',
  'cancelada': 'danger',
  'cancelado': 'danger',
  'bloqueada': 'danger',
  'bloqueado': 'danger',
  'inativa': 'inactive',
  'inativo': 'inactive',
  'transferido': 'inactive',
  'falecido': 'inactive',
  'excluido': 'inactive',
  'nao-batizado': 'inactive',
  'rascunho': 'inactive',
  'estornado': 'inactive',
  'suspenso': 'inactive',
  'suspensa': 'inactive',
  'encerrado': 'inactive',
  'encerrada': 'inactive',
  'arquivado': 'inactive',
  'arquivada': 'inactive'
};

function normalizeStatus(status: string): string {
  return status.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase().replace(/\s+/g, '-');
}

/** Situação de negócio em texto + ponto semântico discreto — sem transformar toda linha em coleção de badges. */
@Component({
  selector: 'ko-status-indicator',
  template: `
    <span class="ko-status" [class]="'ko-status ko-status--' + resolvedTone()">
      <i aria-hidden="true"></i>
      <span class="ko-status__label">{{ label() }}</span>
      @if (detail()) { <small>{{ detail() }}</small> }
    </span>
  `,
  styles: [`
    .ko-status{display:inline-flex;min-width:0;align-items:center;gap:7px;color:var(--color-text-secondary);font-size:12.5px;font-weight:650;line-height:1.35;white-space:nowrap}
    .ko-status i{width:5px;height:5px;border-radius:50%;background:color-mix(in srgb,var(--color-text-tertiary) 34%,transparent);box-shadow:0 0 0 1px color-mix(in srgb,var(--color-surface-canvas) 70%,transparent);flex:0 0 auto}
    .ko-status small{overflow:hidden;color:var(--color-text-tertiary);font-size:11.5px;font-weight:500;text-overflow:ellipsis;white-space:nowrap}
    .ko-status--progress{color:var(--color-text-primary)}
    .ko-status--progress i{background:var(--color-status-info)}
    .ko-status--success{color:var(--color-text-primary)}
    .ko-status--success i{background:var(--color-status-success)}
    .ko-status--warning{color:var(--color-text-primary)}
    .ko-status--warning i{background:color-mix(in srgb,var(--color-status-warning) 82%,var(--color-text-primary))}
    .ko-status--danger{color:var(--color-text-primary)}
    .ko-status--danger i{background:var(--color-status-danger)}
    .ko-status--inactive{color:var(--color-text-secondary)}
    .ko-status--inactive i{background:transparent;border:1px solid var(--color-text-disabled);box-shadow:none}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoStatusIndicatorComponent {
  readonly label = input.required<string>();
  readonly status = input<string>();
  readonly tone = input<KoStatusTone>();
  readonly detail = input<string>();

  readonly resolvedTone = computed(() => {
    if (this.tone()) return this.tone()!;
    const status = this.status();
    if (!status) return 'neutral';
    return TONE_BY_STATUS[normalizeStatus(status)] ?? 'neutral';
  });
}
