import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { GroupItem } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

@Component({
  selector: 'app-grupos-page',
  imports: [KoPageHeaderComponent, KoButtonComponent, ReactiveFormsModule, Dialog],
  template: `
    <ko-page-header title="Grupos" description="Grupos congregacionais, lideranças, regentes e composição por unidade." />
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Grupo</th><th>Liderança</th><th>Regência</th><th>Unidade</th><th>Dia</th><th class="num">Participantes</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (group of grupos.groups(); track group.id) {
            <tr>
              <td class="mono">{{ group.id }}</td>
              <td><strong>{{ group.nome }}</strong><br><small class="muted">{{ base.departmentName(group.departamentoId) }}</small></td>
              <td>{{ group.lideres.join(', ') }}<br><small class="muted">{{ group.lideres.length === 1 ? '1 líder' : group.lideres.length + ' líderes' }}</small></td>
              <td>
                @if (group.regentes.length > 0) {
                  {{ group.regentes.join(', ') }}<br><small class="muted">{{ group.regentes.length === 1 ? '1 regente' : group.regentes.length + ' regentes' }}</small>
                } @else {
                  <span class="muted">—</span>
                }
              </td>
              <td>{{ base.unitName(group.unidadeId) }}</td>
              <td>{{ group.dia }}</td>
              <td class="num">{{ grupos.contagemGrupo(group.id) }}</td>
              <td class="row-actions">
                <ko-button label="Composição" size="small" appearance="text" (clicked)="abrirComposicao(group)" />
              </td>
            </tr>
          } @empty {
            <tr><td colspan="8" class="muted">Nenhum grupo encontrado — nem toda igreja tem todos os grupos.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <p-dialog [header]="'Composição — ' + (selecionado()?.nome ?? '')" [visible]="selecionado() !== null" (visibleChange)="selecionado.set(null)" [modal]="true" [style]="{width: '36rem'}">
      @if (selecionado(); as group) {
        <p class="muted">
          {{ base.departmentName(group.departamentoId) }} · {{ base.unitName(group.unidadeId) }} · encontros: {{ group.dia }}.
          A composição vem dos vínculos de participação, não de estimativa.
        </p>
        <table class="dense-table">
          <thead><tr><th>Pessoa</th><th>Função</th><th>Desde</th>@if (context.can('grupos:gerenciar')) { <th class="num">Ações</th> }</tr></thead>
          <tbody>
            @for (item of composicao(); track item.id) {
              <tr>
                <td><strong>{{ nomePessoa(item.pessoaId) }}</strong></td>
                <td>{{ item.funcao === 'regente' ? 'Regente' : 'Participante' }}</td>
                <td class="mono">{{ item.inicio }}</td>
                @if (context.can('grupos:gerenciar')) {
                  <td class="num">
                    @if (item.funcao === 'participante' || context.can('grupos:nomear')) {
                      <ko-button label="Encerrar" size="small" appearance="text" severity="danger" (clicked)="grupos.encerrarParticipacao(item.id)" />
                    } @else {
                      <small class="muted" title="Instituir ou desligar regência é ato do pastor">ato do pastor</small>
                    }
                  </td>
                }
              </tr>
            } @empty {
              <tr><td colspan="4" class="muted">Nenhum vínculo ativo registrado neste coletivo.</td></tr>
            }
          </tbody>
        </table>

        @if (context.can('grupos:gerenciar')) {
          <form class="add-form" [formGroup]="form" (ngSubmit)="incluir()">
            <div class="field">
              <label for="gp-pessoa">Incluir participante</label>
              <select id="gp-pessoa" formControlName="pessoaId">
                <option value="" disabled>Pessoa ativa da unidade…</option>
                @for (pessoa of candidatos(); track pessoa.id) {
                  <option [value]="pessoa.id">{{ pessoa.nome }}</option>
                }
              </select>
            </div>
            <div class="field">
              <label for="gp-funcao">Função</label>
              <select id="gp-funcao" formControlName="funcao">
                <option value="participante">Participante</option>
                @if (group.regentes.length > 0 && context.can('grupos:nomear')) { <option value="regente">Regente</option> }
              </select>
            </div>
            <ko-button label="Incluir" type="submit" size="small" [disabled]="form.invalid" />
          </form>
          <p class="muted"><small>A elegibilidade por faixa/perfil orienta a inclusão, mas não bloqueia — a decisão é da igreja. Instituir regência ou liderança é ato do pastor; a secretaria registra participantes.</small></p>
        }
      }
    </p-dialog>
  `,
  styles: [`
    .add-form{display:grid;grid-template-columns:2fr 1fr auto;gap:var(--space-2);align-items:end;margin-top:var(--space-3);border-top:1px solid var(--color-border-subtle);padding-top:var(--space-3)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GruposPage {
  readonly base = inject(GestaoBaseRepository);
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);

  readonly selecionado = signal<GroupItem | null>(null);

  readonly form = new FormGroup({
    pessoaId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    funcao: new FormControl<'participante' | 'regente'>('participante', { nonNullable: true })
  });

  readonly composicao = computed(() => {
    const group = this.selecionado();
    return group ? this.grupos.participacoesDoGrupo(group.id) : [];
  });

  /** Pessoas ativas da unidade do grupo que ainda não participam dele. */
  readonly candidatos = computed(() => {
    const group = this.selecionado();
    if (!group) return [];
    const presentes = new Set(this.composicao().map(item => item.pessoaId));
    return this.pessoas.people()
      .filter(p => p.unidadeId === group.unidadeId && p.situacao === 'ativo' && !presentes.has(p.id));
  });

  nomePessoa(pessoaId: string): string {
    return this.pessoas.people().find(p => p.id === pessoaId)?.nome ?? pessoaId;
  }

  abrirComposicao(group: GroupItem): void {
    this.selecionado.set(group);
    this.form.reset({ pessoaId: '', funcao: 'participante' });
  }

  incluir(): void {
    const group = this.selecionado();
    if (this.form.invalid || !group) {
      this.form.markAllAsTouched();
      return;
    }
    const { pessoaId, funcao } = this.form.getRawValue();
    if (funcao === 'regente' && !this.context.can('grupos:nomear')) {
      this.form.reset({ pessoaId: '', funcao: 'participante' });
      return;
    }
    this.grupos.adicionarParticipacao(group.id, pessoaId, funcao);
    this.form.reset({ pessoaId: '', funcao: 'participante' });
  }
}
