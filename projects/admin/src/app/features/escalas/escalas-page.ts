import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { ScaleItem } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

@Component({
  selector: 'app-escalas-page',
  imports: [DatePipe, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent, StatusSeverityPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Escalas" description="Publique, confirme e substitua participantes das escalas." />

    <section class="panel rodizio">
      <h2>Participação dos coletivos nos próximos cultos</h2>
      <p class="muted"><small>Leitura derivada das escalas publicadas e rascunhos. Nos cultos de domingo todos os grupos cantam — o que se escala é quem representa cada grupo (regente e vocais); exceções e eventos especiais são tratados pelo líder de cada grupo.</small></p>
      <div class="rodizio-grid">
        @for (culto of rodizio(); track culto.eventoId) {
          <article class="rodizio-card">
            <strong>{{ culto.evento }}</strong>
            <span class="mono muted">{{ culto.data | date:'dd/MM/yyyy' }}</span>
            @for (participacao of culto.coletivos; track participacao.rotulo) {
              <p class="rodizio-linha">
                {{ participacao.rotulo }}
                <span class="muted">· {{ participacao.confirmadas }}/{{ participacao.total }} confirmadas</span>
                @if (!participacao.publicada) { <ko-tag value="rascunho" severity="secondary" /> }
              </p>
            } @empty {
              <p class="muted">Sem escalas de coletivos neste culto.</p>
            }
          </article>
        } @empty {
          <p class="muted">Nenhum culto com escalas no escopo.</p>
        }
      </div>
    </section>

    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Data</th><th>Evento</th><th>Função</th><th>Pessoa</th><th>Status</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (scale of escalas.scales(); track scale.id) {
            <tr>
              <td class="mono">{{ scale.id }}</td><td class="mono">{{ scale.data | date:'dd/MM/yyyy' }}</td>
              <td><strong>{{ scale.evento }}</strong><br><small class="muted">{{ base.unitName(scale.unidadeId) }}</small></td>
              <td>{{ scale.funcao }}</td>
              <td>{{ scale.pessoa }} @if (!scale.publicada) { <ko-tag value="rascunho" severity="secondary" /> }</td>
              <td><ko-tag [value]="statusLabel(scale.status)" [severity]="scale.status | statusSeverity" /></td>
              <td class="row-actions">
                <ko-button label="Detalhe" size="small" appearance="text" (clicked)="openDetail(scale)" />
                <ko-button label="Confirmar" size="small" appearance="text" [disabled]="scale.status === 'confirmada' || scale.status === 'cancelada'" (clicked)="escalas.confirmScale(scale.id)" />
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Nenhuma escala encontrada.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <p-dialog header="Detalhe da escala" [visible]="detail() !== null" (visibleChange)="!$event && detailId.set(null)" [modal]="true" [style]="{width: '38rem'}">
      @if (detail(); as scale) {
        <div class="form-grid">
          <p><strong>Evento</strong><br>{{ scale.evento }}</p>
          <p><strong>Data</strong><br><span class="mono">{{ scale.data | date:'dd/MM/yyyy' }}</span></p>
          <p><strong>Função</strong><br>{{ scale.funcao }}</p>
          <p><strong>Unidade</strong><br>{{ base.unitName(scale.unidadeId) }}</p>
          <p><strong>Participante atual</strong><br>{{ scale.pessoa }}
            @if (conflitosDaPessoa(scale).length > 0) {
              <br><small class="conflito">⚠ escalada em outra atribuição neste dia — verifique o horário</small>
            }
          </p>
          <p><strong>Situação</strong><br><ko-tag [value]="scale.status" [severity]="scale.status | statusSeverity" />
            @if (!scale.publicada) { <ko-tag value="não publicada" severity="secondary" /> }
          </p>
        </div>

        <section class="detail-section">
          <h3>Outras atribuições do mesmo evento</h3>
          @for (other of siblingsOf(scale); track other.id) {
            <p class="detail-line"><span class="mono">{{ other.id }}</span> {{ other.funcao }} — {{ other.pessoa }} (<ko-tag [value]="other.status" [severity]="other.status | statusSeverity" />)</p>
          } @empty {
            <p class="muted">Nenhuma outra atribuição para este evento.</p>
          }
        </section>

        <section class="detail-section">
          <h3>Trilha da escala</h3>
          @for (registro of trilhaOrdenada(scale); track $index) {
            <p class="detail-line">
              <span class="mono">{{ registro.data | date:'dd/MM/yyyy' }}</span>
              @if (registro.tipo === 'substituicao') {
                substituição: {{ registro.dePessoa }} → {{ registro.paraPessoa }}@if (registro.motivo) { — <em>{{ registro.motivo }}</em>}
              } @else if (registro.tipo === 'confirmacao') {
                confirmação de {{ registro.paraPessoa }}
              } @else if (registro.tipo === 'publicacao') {
                escala publicada
              } @else {
                atribuição registrada
              }
              <span class="muted">· {{ registro.autor }}</span>
            </p>
          } @empty {
            <p class="muted">Nenhum registro — atribuição anterior à trilha.</p>
          }
        </section>

        <section class="detail-section">
          <h3>Ações</h3>
          @if (!scale.publicada) {
            <p class="muted">A escala ainda é rascunho; publique para torná-la visível aos participantes.</p>
          }
          <div class="header-actions">
            <ko-button label="Publicar escala" [disabled]="scale.publicada || scale.status === 'cancelada'" (clicked)="escalas.publishScale(scale.id); refreshDetail()" />
            <ko-button label="Confirmar participação" appearance="outlined" [disabled]="scale.status === 'confirmada' || scale.status === 'cancelada'" (clicked)="escalas.confirmScale(scale.id); refreshDetail()" />
          </div>

          <form class="substitute-form" (submit)="submitSubstitution(); $event.preventDefault()">
            <div class="field">
              <label for="substitute-select">Substituir por pessoa ativa (participantes do grupo primeiro)</label>
              <select id="substitute-select" [formControl]="substituteControl">
                <option value="" disabled>Selecione o substituto…</option>
                @for (candidate of candidates(); track candidate.id) { <option [value]="candidate.id">{{ candidate.nome }}{{ candidate.regenteDoGrupo ? ' · regente do grupo' : candidate.doGrupo ? ' · participa do grupo' : candidate.unidadeId === scale.unidadeId ? ' · mesma unidade' : '' }}{{ candidate.conflito ? ' · ⚠ já escalada neste dia' : '' }}</option> }
              </select>
            </div>
            <div class="field">
              <label for="substitute-motivo">Motivo da substituição (opcional, fica na trilha)</label>
              <input id="substitute-motivo" type="text" [formControl]="motivoControl" placeholder="ex.: viagem, saúde, desligamento do grupo…" />
            </div>
            <ko-button label="Substituir participante" severity="danger" appearance="outlined" type="submit" [disabled]="substituteControl.invalid || scale.status === 'cancelada'" />
          </form>
        </section>
      }
    </p-dialog>
  `,
  styles: [`
    .detail-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .detail-section h3{margin:0 0 var(--space-2);font-size:13px}
    .detail-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
    .substitute-form{display:grid;gap:var(--space-2);margin-top:var(--space-3);max-width:26rem}
    .conflito{color:var(--color-warning-text,#8a5a00);font-weight:600}
    .field input{width:100%}
    .rodizio{margin-bottom:var(--space-3);padding:var(--space-3)}
    .rodizio h2{margin:0 0 var(--space-1);font-size:15px}
    .rodizio-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:var(--space-3);margin-top:var(--space-2)}
    .rodizio-card{border:1px solid var(--color-border-subtle);border-radius:var(--radius-md,8px);padding:var(--space-2) var(--space-3);display:grid;gap:2px;align-content:start}
    .rodizio-linha{margin:4px 0 0;font-size:13px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EscalasPage {
  readonly base = inject(GestaoBaseRepository);
  readonly escalas = inject(EscalasRepository);
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly detailId = signal<string | null>(null);
  readonly substituteControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  readonly motivoControl = new FormControl('', { nonNullable: true });

  readonly detail = computed(() => {
    const id = this.detailId();
    return id ? this.escalas.scales().find(scale => scale.id === id) ?? null : null;
  });

  /**
   * Candidatos à substituição ordenados por vínculo real com o coletivo (SPEC-F09/F10):
   * regentes do grupo primeiro quando a função é regência, depois participantes do grupo,
   * depois demais membros da unidade, por fim os demais do escopo. Substituir por quem
   * não participa do coletivo é possível, mas nunca a primeira opção oferecida.
   */
  readonly candidates = computed(() => {
    const scale = this.detail();
    if (!scale) return [];
    const gruposDoRecorte = this.grupos.groups()
      .filter(g => g.unidadeId === scale.unidadeId && (!scale.departamentoId || g.departamentoId === scale.departamentoId));
    const papelPorPessoa = new Map<string, 'participante' | 'lider' | 'regente' | 'professor'>();
    const marcar = (pessoaId: string, papel: 'participante' | 'lider' | 'regente' | 'professor') => {
      const prioridade = { participante: 0, lider: 1, professor: 1, regente: 2 };
      const atual = papelPorPessoa.get(pessoaId);
      if (!atual || prioridade[papel] > prioridade[atual]) papelPorPessoa.set(pessoaId, papel);
    };
    for (const grupo of gruposDoRecorte) {
      for (const participacao of this.grupos.participacoesDoGrupo(grupo.id)) marcar(participacao.pessoaId, 'participante');
      for (const nomeacao of this.grupos.nomeacoesDoGrupo(grupo.id)) {
        if (nomeacao.tipo === 'regente-coletivo') marcar(nomeacao.pessoaId, 'regente');
        else if (nomeacao.tipo === 'lider-coletivo') marcar(nomeacao.pessoaId, 'lider');
        else if (nomeacao.tipo === 'professor-ebd') marcar(nomeacao.pessoaId, 'professor');
      }
    }
    const ehRegencia = scale.funcao.toLowerCase().includes('regente');
    const ehProfessor = scale.funcao.toLowerCase().includes('professor');
    const rank = (pessoaId: string, unidadeId: string): number => {
      const papel = papelPorPessoa.get(pessoaId);
      if (ehRegencia && papel === 'regente') return 0;
      if (ehProfessor && papel === 'professor') return 0;
      if (papel !== undefined) return 1;
      if (unidadeId === scale.unidadeId) return 2;
      return 3;
    };
    return this.pessoas.people()
      .filter(person => person.id !== scale.pessoaId && person.situacao === 'ativo')
      .slice()
      .sort((a, b) => rank(a.id, a.unidadeId) - rank(b.id, b.unidadeId))
      .map(person => ({
        ...person,
        doGrupo: papelPorPessoa.has(person.id),
        regenteDoGrupo: papelPorPessoa.get(person.id) === 'regente',
        conflito: this.escalas.scales().some(item =>
          item.id !== scale.id && item.pessoaId === person.id && item.data === scale.data && item.status !== 'cancelada'
        )
      }));
  });

  /**
   * Participação dos coletivos lida das escalas: agrupa por culto os grupos com atribuições
   * no escopo, com contagem de confirmações. Não há rodízio de grupos — nos cultos de domingo
   * todos cantam; o que se gerencia é a escala de cada grupo (regente, vocais) para o culto.
   */
  readonly rodizio = computed(() => {
    const escalas = this.escalas.scales();
    const grupos = this.grupos.groups();
    const porEvento = new Map<string, { eventoId: string; evento: string; data: string; coletivos: Map<string, { rotulo: string; total: number; confirmadas: number; publicada: boolean }> }>();
    for (const scale of escalas) {
      if (!scale.departamentoId) continue;
      let entrada = porEvento.get(scale.eventoId);
      if (!entrada) {
        entrada = { eventoId: scale.eventoId, evento: scale.evento, data: scale.data, coletivos: new Map() };
        porEvento.set(scale.eventoId, entrada);
      }
      const grupo = grupos.find(g => g.departamentoId === scale.departamentoId && g.unidadeId === scale.unidadeId);
      const rotulo = grupo ? grupo.nome : scale.departamentoId;
      let coletivo = entrada.coletivos.get(rotulo);
      if (!coletivo) {
        coletivo = { rotulo, total: 0, confirmadas: 0, publicada: true };
        entrada.coletivos.set(rotulo, coletivo);
      }
      coletivo.total += 1;
      if (scale.status === 'confirmada') coletivo.confirmadas += 1;
      if (!scale.publicada) coletivo.publicada = false;
    }
    return [...porEvento.values()]
      .sort((a, b) => a.data.localeCompare(b.data))
      .slice(0, 6)
      .map(entrada => ({ ...entrada, coletivos: [...entrada.coletivos.values()] }));
  });

  openDetail(scale: ScaleItem): void {
    this.detailId.set(scale.id);
    this.substituteControl.reset('');
  }

  refreshDetail(): void {
    this.detailId.update(id => id);
  }

  statusLabel(status: ScaleItem['status']): string {
    const rotulos: Record<ScaleItem['status'], string> = {
      pendente: 'pendente', confirmada: 'confirmada', substituicao: 'substituição', cancelada: 'cancelada'
    };
    return rotulos[status];
  }

  siblingsOf(scale: ScaleItem) {
    return this.escalas.scales().filter(item => item.id !== scale.id && item.eventoId === scale.eventoId);
  }

  /** Conflito de horário por pessoa: outras atribuições da mesma pessoa no mesmo dia (F10 — alerta, não bloqueio). */
  conflitosDaPessoa(scale: ScaleItem) {
    return this.escalas.scales().filter(item =>
      item.id !== scale.id && item.pessoaId === scale.pessoaId && item.data === scale.data && item.status !== 'cancelada'
    );
  }

  trilhaOrdenada(scale: ScaleItem) {
    return (scale.trilha ?? []).slice().reverse();
  }

  submitSubstitution(): void {
    const scale = this.detail();
    if (this.substituteControl.invalid || !scale) {
      this.substituteControl.markAsTouched();
      return;
    }
    this.escalas.substituteScale(scale.id, this.substituteControl.value, this.motivoControl.value);
    this.substituteControl.reset('');
    this.motivoControl.reset('');
  }
}
