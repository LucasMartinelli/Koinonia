import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { MOCK_TODAY } from '../../core/clock';
import { ScaleItem } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

@Component({
  selector: 'app-escalas-page',
  imports: [DatePipe, ReactiveFormsModule, KoDialogComponent, Select, KoButtonComponent, KoEmptyStateComponent, KoStatusIndicatorComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Escalas">
      @if (rascunhosVisiveis().length) {
        <ko-button [label]="'Publicar rascunhos (' + rascunhosVisiveis().length + ')'" appearance="outlined" size="small" icon="pi pi-send" (clicked)="publicarRascunhos()" />
      }
      <ko-button label="Montar escala" icon="pi pi-plus" size="small" (clicked)="abrirMontagem()" />
    </ko-page-header>

    <section class="panel rodizio">
      <header class="panel__header"><h2>Participação dos coletivos nos próximos cultos</h2><span class="meta">escalas publicadas e rascunhos</span></header>
      <p class="panel-caption muted">Leitura derivada das escalas publicadas e rascunhos. Nos cultos de domingo todos os grupos cantam — o que se escala é quem representa cada grupo (regente e vocais); exceções e eventos especiais são tratados pelo líder de cada grupo.</p>
      <div class="rodizio-grid">
        @for (culto of rodizio(); track culto.eventoId) {
          <article class="rodizio-card">
            <strong>{{ culto.evento }}</strong>
            <span class="meta muted">{{ culto.data | date:'dd/MM/yyyy' }}</span>
            @for (participacao of culto.coletivos; track participacao.rotulo) {
              <p class="rodizio-linha">
                {{ participacao.rotulo }}
                <span class="muted">· {{ participacao.confirmadas }}/{{ participacao.total }} confirmadas</span>
                @if (!participacao.publicada) { <ko-status-indicator label="Rascunho" tone="inactive" /> }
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
        <thead><tr><th>Data</th><th>Evento</th><th>Função</th><th>Pessoa</th><th>Status</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (scale of escalas.scales(); track scale.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td class="meta">{{ scale.data | date:'dd/MM/yyyy' }}</td>
              <td><strong>{{ scale.evento }}</strong><br><small class="muted">{{ base.unitName(scale.unidadeId) }}</small></td>
              <td>{{ scale.funcao }}</td>
              <td>{{ scale.pessoa }} @if (!scale.publicada) { <ko-status-indicator label="Rascunho" tone="inactive" /> }</td>
              <td><ko-status-indicator [label]="statusLabel(scale.status)" [status]="scale.status" /></td>
              <td class="row-actions">
                <ko-button label="Detalhe" size="small" appearance="text" (clicked)="openDetail(scale)" />
                <ko-button label="Confirmar" size="small" appearance="text" [disabled]="scale.status === 'confirmada' || scale.status === 'cancelada'" (clicked)="escalas.confirmScale(scale.id)" />
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6"><ko-empty-state title="Nenhuma escala encontrada." message="Monte uma escala para os próximos eventos." [compact]="true" /></td></tr>
          }
        </tbody>
      </table>
    </section>

    <ko-dialog header="Detalhe da escala" [visible]="detail() !== null" (visibleChange)="!$event && detailId.set(null)" size="lg">
      @if (detail(); as scale) {
        <div class="form-grid">
          <p><strong>Evento</strong><br>{{ scale.evento }}</p>
          <p><strong>Data</strong><br><span class="meta">{{ scale.data | date:'dd/MM/yyyy' }}</span></p>
          <p><strong>Função</strong><br>{{ scale.funcao }}</p>
          <p><strong>Unidade</strong><br>{{ base.unitName(scale.unidadeId) }}</p>
          <p><strong>Participante atual</strong><br>{{ scale.pessoa }}
            @if (conflitosDaPessoa(scale).length > 0) {
              <br><small class="conflito">⚠ escalada em outra atribuição neste dia — verifique o horário</small>
            }
          </p>
          <p><strong>Situação</strong><br><ko-status-indicator [label]="statusLabel(scale.status)" [status]="scale.status" />
            @if (!scale.publicada) { <ko-status-indicator label="Não publicada" tone="inactive" /> }
          </p>
        </div>

        <section class="detail-section">
          <h3>Outras atribuições do mesmo evento</h3>
          @for (other of siblingsOf(scale); track other.id) {
            <p class="detail-line"><span class="meta">{{ other.id }}</span> {{ other.funcao }} — {{ other.pessoa }} (<ko-status-indicator [label]="statusLabel(other.status)" [status]="other.status" />)</p>
          } @empty {
            <p class="muted">Nenhuma outra atribuição para este evento.</p>
          }
        </section>

        <section class="detail-section">
          <h3>Trilha da escala</h3>
          @for (registro of trilhaOrdenada(scale); track $index) {
            <p class="detail-line">
              <span class="meta">{{ registro.data | date:'dd/MM/yyyy' }}</span>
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
            <ko-button label="Publicar escala" [disabled]="scale.publicada || scale.status === 'cancelada'" (clicked)="escalas.publishScale(scale.id)" />
            <ko-button label="Confirmar participação" appearance="outlined" [disabled]="scale.status === 'confirmada' || scale.status === 'cancelada'" (clicked)="escalas.confirmScale(scale.id)" />
          </div>

          <form class="substitute-form" (submit)="submitSubstitution(); $event.preventDefault()">
            <div class="field">
              <label for="substitute-select">Substituir por pessoa ativa (participantes do grupo primeiro)</label>
              <p-select inputId="substitute-select" [options]="substitutoOpcoes()" optionLabel="label" optionValue="value" [formControl]="substituteControl" placeholder="Selecione o substituto…" [filter]="true" filterBy="label" filterPlaceholder="Buscar por nome…" appendTo="body">
                <ng-template #item let-opcao>
                  <div class="pessoa-item">
                    <strong>{{ opcao.label }}</strong>
                    @if (opcao.detalhe) { <small class="muted" [class.pessoa-item-alerta]="opcao.alerta">{{ opcao.detalhe }}</small> }
                  </div>
                </ng-template>
              </p-select>
            </div>
            <div class="field">
              <label for="substitute-motivo">Motivo da substituição (opcional, fica na trilha)</label>
              <input id="substitute-motivo" type="text" [formControl]="motivoControl" placeholder="ex.: viagem, saúde, desligamento do grupo…" />
            </div>
            <ko-button label="Substituir participante" severity="danger" appearance="outlined" type="submit" [disabled]="substituteControl.invalid || scale.status === 'cancelada'" />
          </form>
        </section>
      }
    </ko-dialog>

    <!-- Montagem da escala: fluxo semanal do líder — escolhe o evento e o coletivo uma vez,
         adiciona pessoa a pessoa; cada atribuição nasce rascunho até a publicação. -->
    <ko-dialog header="Montar escala" [(visible)]="montagemOpen" size="md" closeLabel="Concluir">
      <div class="montagem-form">
        <div class="field">
          <label for="mont-evento">Evento</label>
          <p-select inputId="mont-evento" [options]="eventoOpcoes()" optionLabel="label" optionValue="value" [formControl]="montagemEventoControl" placeholder="Escolha o evento…" appendTo="body" />
        </div>
        <div class="field">
          <label for="mont-grupo">Coletivo escalado</label>
          <p-select inputId="mont-grupo" [options]="gruposElegiveis()" optionLabel="nome" optionValue="id" [formControl]="montagemGrupoControl" appendTo="body" />
        </div>
        <div class="montagem-linha">
          <div class="field montagem-funcao">
            <label for="mont-funcao">Função</label>
            <input id="mont-funcao" type="text" list="funcoes-sugeridas" [formControl]="montagemFuncaoControl" placeholder="Regente, vocal…" autocomplete="off" />
            <datalist id="funcoes-sugeridas">
              <option value="Regente"></option>
              <option value="Vocal"></option>
              <option value="Professor"></option>
              <option value="Coordenação"></option>
            </datalist>
          </div>
          <div class="field montagem-pessoa">
            <label for="mont-pessoa">Pessoa</label>
            <p-select inputId="mont-pessoa" [options]="montagemPessoaOpcoes()" optionLabel="label" optionValue="value" [formControl]="montagemPessoaControl" placeholder="Escolha…" [filter]="true" filterBy="label" filterPlaceholder="Buscar por nome…" appendTo="body">
              <ng-template #item let-opcao>
                <div class="pessoa-item">
                  <strong>{{ opcao.label }}</strong>
                  @if (opcao.detalhe) { <small class="muted" [class.pessoa-item-alerta]="opcao.alerta">{{ opcao.detalhe }}</small> }
                </div>
              </ng-template>
            </p-select>
          </div>
        </div>
        <div class="montagem-acao">
          <ko-button label="Adicionar à escala" icon="pi pi-plus" size="small" [disabled]="!montagemEventoControl.value || !montagemGrupoControl.value || !montagemPessoaControl.value || !montagemFuncaoControl.value.trim()" (clicked)="adicionarNaEscala()" />
        </div>
        @if (rascunhosDoEventoSelecionado().length) {
          <div class="montagem-rascunhos">
            <strong>Rascunhos deste evento</strong>
            @for (item of rascunhosDoEventoSelecionado(); track item.id) {
              <p class="montagem-rascunho"><span class="meta">{{ item.id }}</span> {{ item.funcao }} — {{ item.pessoa }}</p>
            }
            <small class="muted">Rascunho ainda não é compromisso: publique para o participante ser notificado e responder.</small>
          </div>
        }
      </div>
    </ko-dialog>
  `,
  styles: [`
    .detail-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .detail-section h3{margin:0 0 var(--space-2);font-size:13px}
    .detail-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
    .substitute-form{display:grid;gap:var(--space-2);margin-top:var(--space-3);max-width:26rem}
    .conflito{color:color-mix(in srgb, var(--color-status-warning) 58%, var(--color-text-primary));font-weight:600}
    .pessoa-item{display:grid;gap:1px;line-height:1.3}
    .pessoa-item small{font-size:11px}
    .pessoa-item-alerta{color:var(--color-status-warning);font-weight:700}
    .field input{width:100%}
    .rodizio{margin-bottom:var(--space-4)}
    .rodizio-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:1px;background:var(--hairline)}
    .rodizio-card{background:var(--color-surface-canvas);padding:10px 14px;display:grid;gap:2px;align-content:start}
    .rodizio-linha{margin:4px 0 0;font-size:13px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
    .montagem-form{display:grid;gap:var(--space-3)}
    .montagem-linha{display:flex;gap:var(--space-2);flex-wrap:wrap}
    .montagem-funcao{flex:0 1 10rem}
    .montagem-pessoa{flex:1 1 14rem}
    .montagem-acao{display:flex;justify-content:flex-start}
    .montagem-rascunhos{border-top:1px solid var(--color-border-subtle);padding-top:var(--space-2);display:grid;gap:4px;font-size:13px}
    .montagem-rascunho{margin:0;display:flex;gap:6px;align-items:baseline}
    .header-actions{display:flex;gap:var(--space-2);margin-top:var(--space-2)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EscalasPage {
  readonly base = inject(GestaoBaseRepository);
  readonly escalas = inject(EscalasRepository);
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly agenda = inject(AgendaRepository);
  readonly detailId = signal<string | null>(null);
  readonly substituteControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });
  readonly motivoControl = new FormControl('', { nonNullable: true });

  readonly montagemOpen = signal(false);
  readonly montagemEventoControl = new FormControl('', { nonNullable: true });
  readonly montagemGrupoControl = new FormControl('', { nonNullable: true });
  readonly montagemFuncaoControl = new FormControl('', { nonNullable: true });
  readonly montagemPessoaControl = new FormControl('', { nonNullable: true });

  /** Rascunhos visíveis no recorte — publicar é o passo que transforma intenção em compromisso com o participante. */
  readonly rascunhosVisiveis = computed(() =>
    this.escalas.scales().filter(item => !item.publicada && item.status !== 'cancelada')
  );

  /** Eventos futuros do recorte para os quais se pode montar escala. */
  readonly eventosElegiveis = computed(() =>
    this.agenda.events()
      .filter(evento => evento.status === 'agendado' && evento.data >= MOCK_TODAY)
      .sort((a, b) => a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario))
  );

  /** Coletivos do recorte que recebem escala — para a liderança departamental, somente os do próprio departamento. */
  readonly gruposElegiveis = computed(() =>
    this.grupos.groups().slice().sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  );

  readonly eventoOpcoes = computed(() =>
    this.eventosElegiveis().map(evento => ({
      value: evento.id,
      label: `${evento.data.slice(8, 10)}/${evento.data.slice(5, 7)}/${evento.data.slice(0, 4)} — ${evento.titulo} · ${this.base.unitName(evento.unidadeId)}`
    })));

  /** Opções de substituição com vínculo e conflito em linha própria — a leitura do risco não compete com o nome. */
  readonly substitutoOpcoes = computed(() => {
    const scale = this.detail();
    return this.candidates().map(candidate => {
      const vinculo = candidate.regenteDoGrupo ? 'regente do grupo'
        : candidate.doGrupo ? 'participa do grupo'
        : scale && candidate.unidadeId === scale.unidadeId ? 'mesma unidade' : '';
      return {
        value: candidate.id,
        label: candidate.nome,
        detalhe: [vinculo, candidate.conflito ? '⚠ já escalada neste dia' : ''].filter(Boolean).join(' · '),
        alerta: candidate.conflito
      };
    });
  });

  readonly montagemPessoaOpcoes = computed(() =>
    this.candidatosMontagem().map(candidato => ({
      value: candidato.id,
      label: candidato.nome,
      detalhe: candidato.tag.replace(/^ · /, ''),
      alerta: candidato.tag.includes('⚠')
    })));

  abrirMontagem(): void {
    this.montagemEventoControl.setValue('');
    this.montagemGrupoControl.setValue(this.gruposElegiveis()[0]?.id ?? '');
    this.montagemFuncaoControl.setValue('');
    this.montagemPessoaControl.setValue('');
    this.montagemOpen.set(true);
  }

  /** Candidatos à montagem: participantes e nomeados do coletivo escolhido primeiro (SPEC-F09), com conflito de dia sinalizado. */
  candidatosMontagem(): { id: string; nome: string; tag: string }[] {
    const grupoId = this.montagemGrupoControl.value;
    const eventoId = this.montagemEventoControl.value;
    const evento = this.eventosElegiveis().find(item => item.id === eventoId);
    const papelPorPessoa = new Map<string, 'participante' | 'lider' | 'regente' | 'professor'>();
    if (grupoId) {
      for (const participacao of this.grupos.participacoesDoGrupo(grupoId)) papelPorPessoa.set(participacao.pessoaId, 'participante');
      for (const nomeacao of this.grupos.nomeacoesDoGrupo(grupoId)) {
        if (nomeacao.tipo === 'regente-coletivo') papelPorPessoa.set(nomeacao.pessoaId, 'regente');
        else if (nomeacao.tipo === 'lider-coletivo') papelPorPessoa.set(nomeacao.pessoaId, 'lider');
        else if (nomeacao.tipo === 'professor-ebd') papelPorPessoa.set(nomeacao.pessoaId, 'professor');
      }
    }
    const escaladosNoEvento = new Set(
      this.escalas.scales().filter(item => item.eventoId === eventoId && item.status !== 'cancelada').map(item => item.pessoaId)
    );
    return this.pessoas.people()
      .filter(person => person.situacao === 'ativo' && !escaladosNoEvento.has(person.id))
      .slice()
      .sort((a, b) => {
        const rankA = papelPorPessoa.has(a.id) ? 0 : a.unidadeId === evento?.unidadeId ? 1 : 2;
        const rankB = papelPorPessoa.has(b.id) ? 0 : b.unidadeId === evento?.unidadeId ? 1 : 2;
        return rankA - rankB || a.nome.localeCompare(b.nome, 'pt-BR');
      })
      .map(person => {
        const papel = papelPorPessoa.get(person.id);
        const conflito = evento !== undefined && this.escalas.scales().some(item =>
          item.eventoId !== eventoId && item.pessoaId === person.id && item.data === evento.data && item.status !== 'cancelada'
        );
        const tag = papel === 'regente' ? ' · regente do coletivo'
          : papel === 'lider' ? ' · liderança do coletivo'
          : papel === 'professor' ? ' · professor do coletivo'
          : papel === 'participante' ? ' · participa do coletivo'
          : person.unidadeId === evento?.unidadeId ? ' · mesma unidade' : '';
        return { id: person.id, nome: person.nome, tag: `${tag}${conflito ? ' · ⚠ já escalada neste dia' : ''}` };
      });
  }

  rascunhosDoEventoSelecionado(): ScaleItem[] {
    const eventoId = this.montagemEventoControl.value;
    if (!eventoId) return [];
    return this.escalas.scales().filter(item => item.eventoId === eventoId && !item.publicada && item.status !== 'cancelada');
  }

  adicionarNaEscala(): void {
    const eventoId = this.montagemEventoControl.value;
    const grupo = this.gruposElegiveis().find(item => item.id === this.montagemGrupoControl.value);
    const pessoaId = this.montagemPessoaControl.value;
    const funcao = this.montagemFuncaoControl.value.trim();
    if (!eventoId || !grupo || !pessoaId || !funcao) return;
    this.escalas.createScale({ eventoId, funcao, pessoaId, departamentoId: grupo.departamentoId });
    // fluxo contínuo: mantém evento e coletivo, limpa pessoa para a próxima atribuição
    this.montagemPessoaControl.setValue('');
  }

  publicarRascunhos(): void {
    this.escalas.publishMany(this.rascunhosVisiveis().map(item => item.id));
  }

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

  statusLabel(status: ScaleItem['status']): string {
    const rotulos: Record<ScaleItem['status'], string> = {
      pendente: 'Pendente', confirmada: 'Confirmada', substituicao: 'Substituída', cancelada: 'Cancelada'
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
