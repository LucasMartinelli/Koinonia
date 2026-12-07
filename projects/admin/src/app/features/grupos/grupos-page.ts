import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { DEPARTMENTS, GroupItem, Nomeacao, Participacao, TipoNomeacaoColetivo } from '../../core/models';

@Component({
  selector: 'app-grupos-page',
  imports: [ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoTagComponent, KoEmptyStateComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Grupos" />

    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>Nome</th><th>Departamento</th><th>Dia</th><th>Liderança</th><th>Regência</th><th class="num">Participantes</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (group of grupos.groups(); track group.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><strong>{{ group.nome }}</strong></td>
              <td>{{ nomeDepartamento(group.departamentoId) }}</td>
              <td>{{ group.dia }}</td>
              <td>{{ nomesLideres(group) }}</td>
              <td>{{ nomesRegentes(group) }}</td>
              <td class="num">{{ grupos.contagemGrupo(group.id) }}</td>
              <td class="num row-actions"><ko-button label="Composição" size="small" appearance="text" (clicked)="openComposicao(group)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="7"><ko-empty-state title="Nenhum coletivo encontrado nesta unidade." message="A criação de grupos é ato da liderança local com a secretaria." [compact]="true" /></td></tr>
          }
        </tbody>
      </table>
    </section>



      <ko-dialog header="Composição — {{ selected()?.nome }}" [(visible)]="composicaoOpen" size="xl">
        <div class="composicao-layout">
          <section class="composicao-bloco">
            <div class="bloco-titulo">
              <h3>Nomeações</h3>
              <span>Fonte única de liderança, regência e professorado</span>
            </div>
            @if (nomeacoesSelecionadas().length === 0) {
              <p class="muted">Nenhuma nomeação ativa neste coletivo.</p>
            } @else {
              <div class="table-wrap table-wrap--nested">
                <table class="composicao-table">
                  <thead><tr><th>Função</th><th>Pessoa</th><th>Desde</th><th>Ações</th></tr></thead>
                  <tbody>
                    @for (nomeacao of nomeacoesSelecionadas(); track nomeacao.id) {
                      <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                        <td><ko-tag [value]="rotuloNomeacao(nomeacao)" [severity]="toneNomeacao(nomeacao)" /></td>
                        <td>{{ nomeacao.pessoa }}</td>
                        <td>{{ nomeacao.inicio }}</td>
                        <td>
                          @if (podeGerenciarNomeacao(nomeacao)) {
                            <ko-button label="Destituir" size="small" appearance="outlined" icon="pi pi-user-minus" (clicked)="destituirNomeacao(nomeacao)" />
                          } @else {
                            <span class="muted">—</span>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
            @if (context.can('grupos:nomear')) {
              <div class="nomeacao-form">
                <p-select [options]="candidatosNomeacao()" optionLabel="nome" optionValue="id" [formControl]="pessoaNomeacaoControl" placeholder="Pessoa" appendTo="body" class="grow" />
                <p-select [options]="tiposNomeacao" optionLabel="label" optionValue="value" [formControl]="tipoNomeacaoControl" appendTo="body" class="tipo-select" />
                <ko-button label="Instituir" icon="pi pi-user-plus" size="small" (clicked)="instituirNomeacao()" />
              </div>
              <p class="form-note">Instituir liderança ou regência é ato pastoral — a secretaria não executa esta nomeação.</p>
            }
          </section>

          <section class="composicao-bloco">
            <div class="bloco-titulo">
              <h3>Participantes</h3>
              <span>{{ participacoesSelecionadas().length }} vínculos ativos</span>
            </div>
            @if (participacoesSelecionadas().length === 0) {
              <p class="muted">Nenhum vínculo de participação ativo.</p>
            } @else {
              <div class="table-wrap table-wrap--nested">
                <table class="composicao-table">
                  <thead><tr><th>Pessoa</th><th>Nomeação</th><th>Desde</th><th>Ações</th></tr></thead>
                  <tbody>
                    @for (item of participacoesSelecionadas(); track item.id) {
                      <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                        <td>{{ nomePessoa(item.pessoaId) }}</td>
                        <td>{{ papeisNoColetivo(item.pessoaId) || '—' }}</td>
                        <td>{{ item.inicio }}</td>
                        <td>
                          @if (context.can('grupos:gerenciar')) {
                            <ko-button label="Encerrar" size="small" appearance="outlined" icon="pi pi-times" (clicked)="encerrarParticipacao(item)" />
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
            @if (context.can('grupos:gerenciar')) {
              <div class="vinculo-form">
                <p-select [options]="candidatosComposicao()" optionLabel="nome" optionValue="id" [formControl]="pessoaControl" placeholder="Adicionar participante" appendTo="body" class="grow" />
                <ko-button label="Vincular" icon="pi pi-plus" size="small" (clicked)="adicionarParticipacao()" />
              </div>
              <p class="form-note">Participação e nomeação são vínculos independentes — a mesma pessoa pode acumular os dois.</p>
            }
          </section>
        </div>
      </ko-dialog>

      <ko-dialog [header]="confirmacao()?.titulo ?? ''" [visible]="confirmacao() !== null" (visibleChange)="!$event && confirmacao.set(null)" size="sm">
        @if (confirmacao(); as pendente) {
          <p class="confirmacao-texto">{{ pendente.mensagem }}</p>
          <ng-template koDialogActions>
            <ko-button [label]="pendente.rotulo" severity="danger" (clicked)="executarConfirmacao()" />
          </ng-template>
        }
      </ko-dialog>
  `,
  styles: [`
    .composicao-layout{display:grid;gap:var(--space-5)}
    .composicao-bloco{display:grid;gap:var(--space-3)}
    .bloco-titulo{display:flex;justify-content:space-between;align-items:baseline;gap:var(--space-3);flex-wrap:wrap}
    .bloco-titulo h3{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:14px;font-weight:700;letter-spacing:-0.01em}
    .bloco-titulo span,.form-note{color:var(--color-text-secondary);font-size:12px}
    .table-wrap--nested{overflow-x:auto;border:1px solid var(--hairline-strong);border-radius:var(--radius-card)}
    .composicao-table{width:100%;border-collapse:collapse;font-size:13px}
    .composicao-table th{padding:7px 12px;color:var(--color-text-secondary);background:var(--color-surface-muted);border-bottom:1px solid var(--hairline);font-size:11px;font-weight:700;text-align:left;white-space:nowrap}
    .composicao-table td{padding:8px 12px;border-top:1px solid var(--hairline);color:var(--color-text-primary)}
    .composicao-table tbody tr:first-child td{border-top:0}
    .composicao-table tbody tr:hover{background:color-mix(in srgb, var(--color-surface-muted) 62%, transparent)}
    .nomeacao-form,.vinculo-form{display:flex;gap:var(--space-2);align-items:center;flex-wrap:wrap}
    .grow{flex:1 1 14rem;min-width:12rem}
    .tipo-select{flex:0 1 10rem;min-width:9rem}
    .form-note{margin:0}
    .muted{margin:0;color:var(--color-text-secondary);font-size:13px}
    .confirmacao-texto{margin:0 0 var(--space-3);color:var(--color-text-primary)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GruposPage {
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);
  readonly composicaoOpen = signal(false);
  readonly selected = signal<GroupItem | null>(null);
  readonly pessoaControl = new FormControl<string>('', { nonNullable: true });
  readonly pessoaNomeacaoControl = new FormControl<string>('', { nonNullable: true });
  readonly tipoNomeacaoControl = new FormControl<'lider-coletivo' | 'regente-coletivo'>('lider-coletivo', { nonNullable: true });
  readonly tiposNomeacao = [
    { value: 'lider-coletivo' as const, label: 'Liderança' },
    { value: 'regente-coletivo' as const, label: 'Regência' }
  ];

  readonly participacoesSelecionadas = computed(() => {
    const selecionado = this.selected();
    return selecionado ? this.grupos.participacoesDoGrupo(selecionado.id) : [];
  });

  readonly nomeacoesSelecionadas = computed(() => {
    const selecionado = this.selected();
    return selecionado ? this.grupos.nomeacoesDoGrupo(selecionado.id) : [];
  });

  readonly candidatosComposicao = computed(() => {
    const selecionado = this.selected();
    if (!selecionado) return [];
    const ativos = new Set(this.participacoesSelecionadas().map(item => item.pessoaId));
    return this.pessoas.people()
      .filter(pessoa => pessoa.unidadeId === selecionado.unidadeId && pessoa.situacao === 'ativo' && !ativos.has(pessoa.id))
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  });

  readonly candidatosNomeacao = computed(() => {
    const selecionado = this.selected();
    if (!selecionado) return [];
    return this.pessoas.people()
      .filter(pessoa => pessoa.unidadeId === selecionado.unidadeId && pessoa.situacao === 'ativo')
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  });

  nomesLideres(group: GroupItem): string {
    return this.nomesPorTipo(group, 'lider-coletivo');
  }

  nomesRegentes(group: GroupItem): string {
    return this.nomesPorTipo(group, 'regente-coletivo');
  }

  openComposicao(group: GroupItem): void {
    this.selected.set(group);
    this.pessoaControl.setValue('');
    this.pessoaNomeacaoControl.setValue('');
    this.tipoNomeacaoControl.setValue('lider-coletivo');
    this.composicaoOpen.set(true);
  }

  adicionarParticipacao(): void {
    const selecionado = this.selected();
    if (!selecionado || !this.pessoaControl.value) return;
    this.grupos.adicionarParticipacao(selecionado.id, this.pessoaControl.value);
    this.pessoaControl.setValue('');
  }

  readonly confirmacao = signal<{ titulo: string; mensagem: string; rotulo: string; acao: () => void } | null>(null);

  executarConfirmacao(): void {
    const pendente = this.confirmacao();
    if (!pendente) return;
    pendente.acao();
    this.confirmacao.set(null);
  }

  nomeDepartamento(id: string): string {
    return DEPARTMENTS.find(dep => dep.id === id)?.nome ?? id;
  }

  encerrarParticipacao(item: Participacao): void {
    // Encerrar vínculo é destrutivo no presente (o histórico se preserva com data de fim) — pede confirmação explícita.
    this.confirmacao.set({
      titulo: 'Encerrar participação',
      mensagem: `Encerrar a participação de ${this.nomePessoa(item.pessoaId)} neste coletivo? O vínculo fica preservado no histórico com a data de encerramento.`,
      rotulo: 'Encerrar participação',
      acao: () => this.grupos.encerrarParticipacao(item.id)
    });
  }

  instituirNomeacao(): void {
    const selecionado = this.selected();
    if (!selecionado || !this.pessoaNomeacaoControl.value) return;
    this.grupos.instituirNomeacaoColetivo(selecionado.id, this.pessoaNomeacaoControl.value, this.tipoNomeacaoControl.value);
    this.pessoaNomeacaoControl.setValue('');
  }

  destituirNomeacao(nomeacao: Nomeacao): void {
    this.confirmacao.set({
      titulo: 'Destituir nomeação',
      mensagem: `Destituir ${nomeacao.pessoa} da função de ${this.rotuloNomeacao(nomeacao).toLowerCase()}? A nomeação fica preservada no histórico com a data de encerramento.`,
      rotulo: 'Destituir',
      acao: () => this.grupos.encerrarNomeacao(nomeacao.id)
    });
  }

  podeGerenciarNomeacao(nomeacao: Nomeacao): boolean {
    return nomeacao.tipo !== 'professor-ebd' && this.context.can('grupos:nomear');
  }

  nomePessoa(pessoaId: string): string {
    return this.pessoas.people().find(pessoa => pessoa.id === pessoaId)?.nome ?? pessoaId;
  }

  papeisNoColetivo(pessoaId: string): string {
    const rotulos = this.nomeacoesSelecionadas()
      .filter(nomeacao => nomeacao.pessoaId === pessoaId)
      .map(nomeacao => this.rotuloNomeacao(nomeacao));
    return [...new Set(rotulos)].join(' · ');
  }

  rotuloNomeacao(nomeacao: Nomeacao): string {
    if (nomeacao.tipo === 'lider-coletivo') return 'Liderança';
    if (nomeacao.tipo === 'regente-coletivo') return 'Regência';
    if (nomeacao.tipo === 'professor-ebd') return 'Professor';
    return nomeacao.funcao;
  }

  toneNomeacao(nomeacao: Nomeacao): 'info' | 'warn' | 'secondary' {
    if (nomeacao.tipo === 'lider-coletivo') return 'info';
    if (nomeacao.tipo === 'regente-coletivo') return 'warn';
    return 'secondary';
  }

  private nomesPorTipo(group: GroupItem, tipo: TipoNomeacaoColetivo): string {
    const nomes = this.grupos.nomeacoesDoGrupo(group.id)
      .filter(nomeacao => nomeacao.tipo === tipo)
      .map(nomeacao => nomeacao.pessoa);
    return nomes.length ? nomes.join(', ') : '—';
  }
}
