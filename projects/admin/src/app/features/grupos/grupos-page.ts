import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { Select } from 'primeng/select';
import { Badge } from 'primeng/badge';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { GroupItem, Nomeacao, Participacao, TipoNomeacaoColetivo } from '../../core/models';

@Component({
  selector: 'app-grupos-page',
  imports: [ReactiveFormsModule, Dialog, Select, Badge, KoButtonComponent, KoTagComponent],
  template: `
    <section class="page">
      <header class="page-header">
        <div>
          <h1>Grupos</h1>
          <p>Coletivos locais com composição real derivada de vínculos e nomeações tipadas.</p>
        </div>
      </header>

      <div class="panel table-wrap">
        <table>
          <thead><tr><th>Nome</th><th>Departamento</th><th>Dia</th><th>Liderança</th><th>Regência</th><th>Participantes</th><th>Ações</th></tr></thead>
          <tbody>
            @for (group of grupos.groups(); track group.id) {
              <tr>
                <td><strong>{{ group.nome }}</strong></td>
                <td>{{ group.departamentoId }}</td>
                <td>{{ group.dia }}</td>
                <td>{{ nomesLideres(group) }}</td>
                <td>{{ nomesRegentes(group) }}</td>
                <td><p-badge [value]="grupos.contagemGrupo(group.id).toString()" severity="info" /></td>
                <td><ko-button label="Composição" size="small" appearance="outlined" icon="pi pi-users" (clicked)="openComposicao(group)" /></td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <p-dialog header="Composição — {{ selected()?.nome }}" [(visible)]="composicaoOpen" [modal]="true" [style]="{ width: 'min(100vw - 2rem, 46rem)' }">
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
                      <tr>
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
                      <tr>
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
      </p-dialog>

      <div class="panel placeholder-panel">
        <h2>Placeholder do grupo</h2>
        <p>Substituições pedem disponibilidade dos grupos — comunicação assíncrona coberta em avisos.</p>
        <ko-tag value="Depende da disponibilidade de membros" severity="warn" />
      </div>
    </section>
  `,
  styles: [`
    .page { display: grid; gap: var(--space-4); }
    .page-header { display: flex; justify-content: space-between; align-items: center; gap: var(--space-4); flex-wrap: wrap; }
    h1 { margin: 0 0 var(--space-1); font-size: var(--font-size-2xl); color: var(--color-content); }
    h3 { margin: 0; font-size: var(--font-size-base); color: var(--color-content); }
    p { margin: 0; color: var(--color-content-secondary); }
    .panel { background: var(--color-surface); border: var(--border-width) solid var(--color-border); border-radius: var(--radius-lg); padding: var(--space-5); box-shadow: var(--shadow-sm); }
    .table-wrap { overflow-x: auto; scrollbar-gutter: stable; }
    .table-wrap--nested { padding: 0; border: var(--border-width) solid var(--color-border-subtle); border-radius: var(--radius-md); box-shadow: none; }
    table { width: 100%; border-collapse: collapse; min-width: 52rem; }
    .composicao-table { min-width: 0; }
    th { text-align: left; padding: var(--space-3); color: var(--color-content-secondary); font-weight: 500; font-size: var(--font-size-sm); }
    td { padding: var(--space-3); border-top: var(--border-width) solid var(--color-border-subtle); color: var(--color-content); }
    tbody tr:hover { background: var(--color-surface-hover); }
    .composicao-layout { display: grid; gap: var(--space-5); }
    .composicao-bloco { display: grid; gap: var(--space-3); }
    .bloco-titulo { display: flex; justify-content: space-between; align-items: baseline; gap: var(--space-3); flex-wrap: wrap; }
    .bloco-titulo span, .form-note, .muted { color: var(--color-content-secondary); font-size: var(--font-size-sm); }
    .nomeacao-form, .vinculo-form { display: flex; gap: var(--space-2); align-items: center; flex-wrap: wrap; }
    .grow { flex: 1 1 14rem; min-width: 12rem; }
    .tipo-select { flex: 0 1 10rem; min-width: 9rem; }
    .form-note { margin: 0; }
    .muted { margin: 0; }
    .placeholder-panel { display: grid; gap: var(--space-3); justify-items: start; }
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

  encerrarParticipacao(item: Participacao): void {
    this.grupos.encerrarParticipacao(item.id);
  }

  instituirNomeacao(): void {
    const selecionado = this.selected();
    if (!selecionado || !this.pessoaNomeacaoControl.value) return;
    this.grupos.instituirNomeacaoColetivo(selecionado.id, this.pessoaNomeacaoControl.value, this.tipoNomeacaoControl.value);
    this.pessoaNomeacaoControl.setValue('');
  }

  destituirNomeacao(nomeacao: Nomeacao): void {
    this.grupos.encerrarNomeacao(nomeacao.id);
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
