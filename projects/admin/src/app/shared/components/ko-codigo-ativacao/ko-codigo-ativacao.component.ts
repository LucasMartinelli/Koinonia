import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { formatarCodigoAtivacao } from '../../../core/identity/cpf';

/**
 * Cartão de exibição única do código de ativação: formato digitável em destaque,
 * validade e orientações de entrega presencial. O código nunca reaparece depois
 * que a tela ou o diálogo é fechado.
 */
@Component({
  selector: 'ko-codigo-ativacao',
  imports: [DatePipe],
  template: `
    <div class="codigo-card">
      <p class="codigo-card__label">Entregue presencialmente ao titular:</p>
      <p class="codigo-card__valor" aria-label="Código de ativação">{{ formatado() }}</p>
      <p class="codigo-card__validade muted">Válido até <strong>{{ validade() | date:'dd/MM/yyyy' }}</strong> (72 horas). Depois disso, só um operador autorizado pode reemitir — e todo código reemitido invalida os anteriores.</p>
      <ul class="codigo-card__orientacoes">
        <li>Oriente o titular a abrir o aplicativo ou a área de acesso e escolher <strong>primeiro acesso</strong>.</li>
        <li>Ele informará o próprio CPF e este código na mesma etapa — o sistema não confirma separadamente qual está errado.</li>
        <li>Não envie o código por mensagem, WhatsApp ou e-mail: a entrega é presencial.</li>
        <li>Ao sair desta tela, o código não poderá ser exibido novamente. Se ele se perder, será preciso reemitir.</li>
      </ul>
    </div>
  `,
  styles: [`
    .codigo-card{display:grid;gap:6px}
    .codigo-card__label{margin:0;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--color-text-secondary)}
    .codigo-card__valor{margin:2px 0 6px;font-family:var(--font-family-display);font-size:42px;font-variant-numeric:tabular-nums slashed-zero;font-weight:700;letter-spacing:.08em;color:var(--color-brand-primary-strong);line-height:1.05}
    .codigo-card__validade{margin:0;font-size:13px}
    .codigo-card__orientacoes{margin:var(--space-2) 0 0;padding-left:18px;font-size:13px;display:grid;gap:5px;line-height:1.5}
    .muted{color:var(--color-text-secondary)}
    @media (max-width:520px){.codigo-card__valor{font-size:34px}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoCodigoAtivacaoComponent {
  readonly codigo = input.required<string>();
  readonly validade = input.required<string>();

  formatado(): string {
    return formatarCodigoAtivacao(this.codigo());
  }
}
