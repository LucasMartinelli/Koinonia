import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { EbdRepository } from '../../core/data/ebd.repository';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { MOCK_TODAY } from '../../core/clock';
import { GroupItem, Nomeacao, TIPOS_REVISTA_EBD } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';

/** Próximo domingo de EBD a partir da data base do mock. */
const PROXIMO_DOMINGO = '2026-12-06';
const DOMINGOS_REFCENCIA = ['2026-11-01', '2026-11-08', '2026-11-15', '2026-11-22', '2026-11-29', PROXIMO_DOMINGO];

function adicionarDias(iso: string, dias: number): string {
  const [ano, mes, dia] = iso.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia);
  data.setDate(data.getDate() + dias);
  return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, '0')}-${String(data.getDate()).padStart(2, '0')}`;
}

/** Formatação por fatiamento ISO — timezone-safe, segue o padrão `dataBr` usado nas demais páginas. */
function dataBr(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
}

function trimestreSeguinte(iso: string): string {
  const [ano, mes] = iso.split('-').map(Number);
  const trimestre = Math.floor((mes - 1) / 3) + 1;
  return trimestre === 4 ? `${ano + 1}-T1` : `${ano}-T${trimestre + 1}`;
}

const DOMINGOS_RECESSO_FUTUROS = Array.from({ length: 8 }, (_, indice) => adicionarDias(PROXIMO_DOMINGO, indice * 7));
const TRIMESTRE_PEDIDO = trimestreSeguinte(MOCK_TODAY);

@Component({
  selector: 'app-ebd-page',
  imports: [DatePipe, ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoPageHeaderComponent, KoStatusIndicatorComponent, KoTagComponent],
  template: `
    <ko-page-header title="Escola bíblica dominical">
      <ko-button label="Revistas" icon="pi pi-book" appearance="outlined" size="small" (clicked)="revistasAbertas.set(true)" />
      @if (context.can('ebd:gerir')) {
        <ko-button label="Recessos" icon="pi pi-calendar-times" appearance="outlined" size="small" (clicked)="abrirRecessos()" />
        <ko-button label="Nova sala" icon="pi pi-plus" size="small" (clicked)="abrirNovaSala()" />
      }
    </ko-page-header>

    <section class="panel table-scroll ebd-salas">
      <header class="ebd-context">
        <div class="ebd-context__lead">
          <div class="ebd-context__heading">
            <h2>Superintendência</h2>
          </div>
          <span class="meta ebd-context__count">{{ salas().length === 1 ? '1 sala' : salas().length + ' salas' }}</span>
          <p>
            <strong>{{ superintendentes() || 'Nenhum superintendente nomeado' }}</strong><span class="ebd-context__sep" aria-hidden="true">·</span><span>institui professores, cria ou dissolve salas, configura recessos e envia o pedido de revistas; a secretaria apoia matrículas e acompanhamento.</span>
          </p>
        </div>
      </header>
      <table class="dense-table">
        <thead><tr><th>Sala</th><th>Professores</th><th class="num">Matriculados</th><th>Última chamada</th><th>Frequência</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (sala of salas(); track sala.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><strong>{{ sala.nome.replace('EBD — ', '') }}</strong><br><small class="muted">{{ base.unitName(sala.unidadeId) }}</small></td>
              <td>
                @if (professoresNomes(sala.id)) {
                  {{ professoresNomes(sala.id) }}
                } @else {
                  <span class="muted">sem professor</span>
                }
              </td>
              <td class="num">{{ grupos.contagemGrupo(sala.id) }}</td>
              <td>
                @if (ultimaChamada(sala.id); as ultima) {
                  <span class="meta">{{ ultima.data | date:'dd/MM' }}</span> · {{ presentesNa(ultima.id) }}/{{ ultima.registros.length }} presentes
                } @else {
                  <span class="muted">sem chamadas</span>
                }
              </td>
              <td>
                @for (falta of ebd.faltasConsecutivas(sala.id); track falta.pessoaId) {
                  @if (falta.faltas >= 2) {
                    <ko-tag [value]="falta.pessoa.split(' ')[0] + ': ' + falta.faltas + ' faltas seguidas'" severity="danger" />
                  }
                }
              </td>
              <td class="row-actions">
                <ko-button label="Chamada" size="small" appearance="text" (clicked)="abrirChamada(sala)" />
                <ko-button label="Matrículas" size="small" appearance="text" (clicked)="abrirMatriculas(sala)" />
                @if (context.can('ebd:gerir')) {
                  <ko-button label="Professores" size="small" appearance="text" (clicked)="abrirProfessores(sala)" />
                  <ko-button label="Dissolver" size="small" appearance="text" severity="danger" (clicked)="abrirDissolucao(sala)" />
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="muted">Nenhuma sala de EBD no escopo.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <ko-dialog [header]="'Chamada — ' + (salaSelecionada()?.nome ?? '')" [visible]="chamadaAberta()" (visibleChange)="!$event && chamadaAberta.set(false)" size="md">
      @if (salaSelecionada(); as sala) {
        <div class="field">
          <label for="ch-data">Domingo</label>
          <p-select inputId="ch-data" [options]="domingoOpcoes()" optionLabel="label" optionValue="value" [formControl]="dataControl" (onChange)="carregarChamada()" appendTo="body" />
        </div>
        <p class="muted"><small>Presente por padrão — desmarque só quem faltou.</small></p>
        @if (dataEmRecesso()) {
          <div class="aviso-recesso">
            <strong>Domingo de recesso.</strong>
            <span>Não há EBD nem chamada nesta data; o recesso não conta como falta e não altera a frequência.</span>
          </div>
        }
        <div class="chamada-lista" [class.chamada-lista--bloqueada]="dataEmRecesso()">
          @for (item of listaChamada(); track item.pessoaId) {
            <label class="chamada-linha" [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'" [class.chamada-linha--falta]="!item.presente">
              <input type="checkbox" [checked]="item.presente" [disabled]="dataEmRecesso()" (change)="alternar(item.pessoaId)" />
              {{ item.pessoa }}
            </label>
          } @empty {
            <p class="muted">Nenhum matriculado nesta sala.</p>
          }
        </div>
        <div class="field">
          <label for="ch-visitante">Visitante presente (nome livre, sem cadastro implícito)</label>
          <input id="ch-visitante" type="text" [formControl]="visitanteControl" placeholder="deixe vazio se não houve" />
        </div>
        <div class="resumo">
          {{ presentesMarcados() }} presentes de {{ listaChamada().length }} matriculados
        </div>
        <ng-template koDialogActions>
          <ko-button label="Registrar chamada" (clicked)="salvarChamada()" [disabled]="listaChamada().length === 0 || dataEmRecesso()" />
        </ng-template>
      }
    </ko-dialog>

    <ko-dialog [header]="'Pedido de revistas — ' + trimestreRotulo()" [visible]="revistasAbertas()" (visibleChange)="!$event && revistasAbertas.set(false)" size="xl">
      <div class="pedido-topo">
        <div>
          @if (pedidoAtual()?.status === 'enviado') {
            <ko-status-indicator label="Pedido enviado" status="enviado" />
          } @else {
            <ko-status-indicator label="Em elaboração" status="em-preparacao" />
          }
          <p class="muted"><small>A quantidade inicial é calculada pelas matrículas ativas de cada sala. Ajustes manuais ficam registrados com autor e data.</small></p>
        </div>
        <ng-template koDialogActions>
          <ko-button label="Enviar pedido" icon="pi pi-send" (clicked)="enviarPedidoRevistas()" [disabled]="!context.can('ebd:gerir') || pedidoAtual()?.status === 'enviado' || linhasPedido().length === 0" />
        </ng-template>
      </div>

      <table class="dense-table">
        <thead><tr><th>Sala</th><th>Revista</th><th class="num">Matriculados</th><th class="num">Sugestão</th><th class="num">Pedido</th><th>Origem</th></tr></thead>
        <tbody>
          @for (linha of linhasPedido(); track linha.salaId) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><strong>{{ linha.sala }}</strong></td>
              <td>{{ tipoRevistaNome(linha.tipoRevista) }}</td>
              <td class="num">{{ linha.matriculados }}</td>
              <td class="num">{{ linha.sugerida }}</td>
              <td class="num">
                <input class="input-quantidade" type="number" min="0" step="1" [value]="linha.quantidade" [disabled]="!context.can('ebd:gerir') || pedidoAtual()?.status === 'enviado'" (change)="salvarQuantidadeRevista(linha.salaId, $event)" />
              </td>
              <td>
                @if (linha.editadaManualmente) {
                  <span>manual</span><br><small class="muted">{{ linha.editadoPor }} · {{ linha.editadoEm | date:'dd/MM/yyyy' }}</small>
                } @else {
                  <span class="muted">automático pelas matrículas</span>
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="muted">Nenhuma sala ativa para compor o pedido.</td></tr>
          }
        </tbody>
      </table>

      <div class="totais-revistas">
        @for (total of totaisPedido(); track total.tipoRevista) {
          <div class="total-revista">
            <span>{{ tipoRevistaNome(total.tipoRevista) }}</span>
            <strong>{{ total.quantidade }}</strong>
            <small>sugestão {{ total.sugerida }}</small>
          </div>
        }
      </div>
    </ko-dialog>

    <ko-dialog header="Recessos da EBD" [visible]="recessosAbertos()" (visibleChange)="!$event && recessosAbertos.set(false)" size="lg">
      <p class="muted"><small>Domingo de recesso não conta como falta, não reduz frequência e impede o registro de chamada na data.</small></p>
      <table class="dense-table">
        <thead><tr><th>Domingo</th><th>Motivo</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (recesso of recessosUnidade(); track recesso.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td class="meta">{{ recesso.data | date:'dd/MM/yyyy' }}</td>
              <td>{{ recesso.motivo }}</td>
              <td class="num row-actions"><ko-button label="Remover" size="small" appearance="text" severity="danger" (clicked)="ebd.removerRecesso(recesso.id)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="3" class="muted">Nenhum recesso configurado.</td></tr>
          }
        </tbody>
      </table>

      <form class="recesso-form" (submit)="registrarRecesso(); $event.preventDefault()">
        <div class="field">
          <label for="recesso-data">Domingo</label>
          <p-select inputId="recesso-data" [options]="recessoOpcoes()" optionLabel="label" optionValue="value" [formControl]="recessoDataControl" appendTo="body" />
        </div>
        <div class="field">
          <label for="recesso-motivo">Motivo</label>
          <input id="recesso-motivo" type="text" [formControl]="recessoMotivoControl" placeholder="ex.: recesso de fim de ano" />
        </div>
        <ko-button label="Configurar recesso" type="submit" appearance="outlined" [disabled]="recessoMotivoControl.value.trim().length < 3 || opcoesRecesso().length === 0" />
      </form>
    </ko-dialog>

    <ko-dialog [header]="'Matrículas — ' + (salaSelecionada()?.nome ?? '')" [visible]="matriculasAbertas()" (visibleChange)="!$event && matriculasAbertas.set(false)" size="xl">
      @if (salaSelecionada(); as sala) {
        <p class="muted"><small>A matrícula é vínculo independente da participação em grupo: a irmã pode ser da sala sem ser do grupo de senhoras, e vice-versa.</small></p>
        <table class="dense-table">
          <thead><tr><th>Aluno</th><th>Desde</th><th>Frequência recente</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (mat of matriculados(sala.id); track mat.pessoaId) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td><strong>{{ mat.pessoa }}</strong></td>
                <td class="meta">{{ mat.inicio | date:'dd/MM/yyyy' }}</td>
                <td>
                  @if (mat.faltasSeguidas > 0) {
                    <ko-tag [value]="mat.faltasSeguidas + (mat.faltasSeguidas === 1 ? ' falta seguida' : ' faltas seguidas')" [severity]="mat.faltasSeguidas >= 2 ? 'danger' : 'warn'" />
                  } @else {
                    <ko-status-indicator label="Presente na última" status="presente" />
                  }
                </td>
                <td class="num row-actions"><ko-button label="Encerrar" size="small" appearance="text" severity="danger" (clicked)="encerrarMatricula(sala.id, mat.pessoaId)" /></td>
              </tr>
            } @empty {
              <tr><td colspan="4" class="muted">Nenhum matriculado.</td></tr>
            }
          </tbody>
        </table>

        <form class="matricula-form matricula-form--inline" (submit)="matricular(); $event.preventDefault()">
          <div class="field">
            <label for="mat-pessoa">Matricular pessoa ativa</label>
            <p-select inputId="mat-pessoa" [options]="candidatosMatricula(sala.id)" optionLabel="nome" optionValue="id" [formControl]="matriculaControl" placeholder="Selecione…" [filter]="true" filterBy="nome" filterPlaceholder="Buscar por nome…" appendTo="body" />
          </div>
          <ko-button label="Matricular" type="submit" appearance="outlined" [disabled]="matriculaControl.invalid" />
        </form>

        <div class="event-section">
          <h3>Consolidação automática de frequência</h3>
          <p class="muted"><small>Presente ●, falta ○, recesso R, não matriculado à época —. É esta consolidação automática que permite à superintendência acompanhar diretamente, sem depender de compilação manual.</small></p>
          <table class="dense-table frequencia-grid">
            <thead><tr><th>Aluno</th>@for (domingo of domingosPassados(); track domingo) { <th class="num meta">{{ domingo | date:'dd/MM' }}</th> }</tr></thead>
            <tbody>
              @for (linha of gradeFrequencia(sala.id); track linha.pessoaId) {
                <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                  <td>{{ linha.pessoa.split(' ')[0] }} {{ linha.pessoa.split(' ')[1] ?? '' }}</td>
                  @for (celula of linha.celulas; track $index) {
                    <td class="num" [class.celula-falta]="celula === 'falta'" [class.celula-presente]="celula === 'presente'" [class.celula-recesso]="celula === 'recesso'">{{ celula === 'presente' ? '●' : celula === 'falta' ? '○' : celula === 'recesso' ? 'R' : '—' }}</td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </ko-dialog>

    <ko-dialog [header]="'Professores — ' + (salaSelecionada()?.nome ?? '')" [visible]="professoresAbertos()" (visibleChange)="!$event && professoresAbertos.set(false)" size="md">
      @if (salaSelecionada(); as sala) {
        <p class="muted"><small>A superintendência institui e destitui professores; cada sala tem de 1 a 3 professores.</small></p>
        <table class="dense-table">
          <thead><tr><th>Professor</th><th>Desde</th><th>Autoridade</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (professor of professores(sala.id); track professor.id) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td><strong>{{ professor.pessoa }}</strong></td>
                <td class="meta">{{ professor.inicio | date:'dd/MM/yyyy' }}</td>
                <td>{{ professor.autoridade }}</td>
                <td class="num row-actions"><ko-button label="Destituir" size="small" appearance="text" severity="danger" (clicked)="destituirProfessor(professor)" /></td>
              </tr>
            } @empty {
              <tr><td colspan="4" class="muted">Nenhum professor instituído.</td></tr>
            }
          </tbody>
        </table>
        <form class="matricula-form matricula-form--inline" (submit)="instituirProfessor(); $event.preventDefault()">
          <div class="field">
            <label for="prof-pessoa">Instituir professor</label>
            <p-select inputId="prof-pessoa" [options]="candidatosProfessor(sala.id)" optionLabel="nome" optionValue="id" [formControl]="professorControl" placeholder="Selecione…" [filter]="true" filterBy="nome" filterPlaceholder="Buscar por nome…" appendTo="body" />
          </div>
          <ko-button label="Instituir professor" type="submit" appearance="outlined" [disabled]="professorControl.invalid" />
        </form>
      }
    </ko-dialog>

    <ko-dialog header="Nova sala de EBD" [visible]="novaSalaAberta()" (visibleChange)="!$event && novaSalaAberta.set(false)" size="sm">
      <form #salaFormRef class="matricula-form" (submit)="criarSala(); $event.preventDefault()">
        <div class="field">
          <label for="sala-nome">Nome da classe</label>
          <input id="sala-nome" type="text" [formControl]="salaControl" placeholder="ex.: adolescentes" />
        </div>
        <div class="field">
          <label for="sala-tipo">Tipo de revista</label>
          <p-select inputId="sala-tipo" [options]="tiposRevista" optionLabel="nome" optionValue="id" [formControl]="salaTipoControl" appendTo="body" />
        </div>
        <p class="muted"><small>A sala nasce sem professor. O próximo passo institucional é a superintendência instituir o professorado.</small></p>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Criar sala" [disabled]="salaControl.invalid" (clicked)="salaFormRef.requestSubmit()" />
        </ng-template>
    </ko-dialog>

    <ko-dialog [header]="'Dissolver ' + (salaDissolucao()?.nome ?? 'sala')" [visible]="dissolucaoAberta()" (visibleChange)="!$event && dissolucaoAberta.set(false)" size="md">
      @if (salaDissolucao(); as sala) {
        <div class="confirmacao-dissolucao">
          <p>Dissolver a sala encerra matrículas e professorado ativos a partir de hoje. Chamadas e histórico permanecem preservados.</p>
          <p><strong>{{ sala.nome.replace('EBD — ', '') }}</strong> · {{ grupos.contagemGrupo(sala.id) }} matriculados · {{ professores(sala.id).length }} professores</p>
          <ng-template koDialogActions>
            <ko-button label="Dissolver sala" severity="danger" (clicked)="dissolverSala()" />
          </ng-template>
        </div>
      }
    </ko-dialog>
  `,
  styles: [`
    .ebd-context{display:flex;align-items:flex-start;justify-content:space-between;min-height:54px;padding:10px 14px;gap:var(--space-4);border-bottom:1px solid var(--hairline);background:color-mix(in srgb, var(--color-surface-muted) 30%, var(--color-surface-canvas))}
    .ebd-context__lead{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--space-4);row-gap:2px;min-width:0;width:100%}
    .ebd-context__heading{display:flex;align-items:baseline;gap:8px;min-width:0}
    .ebd-context h2{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:14px;font-weight:700;letter-spacing:-.01em;line-height:1.25}
    .ebd-context p{grid-column:1/-1;margin:0;color:var(--color-text-secondary);font-size:12px;line-height:1.4;text-wrap:pretty}
    .ebd-context strong{color:var(--color-text-primary);font-weight:700}
    .ebd-context__sep{margin:0 5px;color:var(--color-text-tertiary)}
    .ebd-context__count{color:var(--color-text-secondary);font-size:12px;white-space:nowrap}
    @media (max-width:767px){
      .ebd-context{padding:10px 12px}
    }
    .aviso-recesso{display:grid;gap:2px;margin:var(--space-2) 0;padding:9px 12px;border:1px solid color-mix(in srgb, var(--color-status-warning) 30%, var(--color-border-subtle));border-radius:8px;background:color-mix(in srgb, var(--color-status-warning) 7%, var(--color-surface-canvas));font-size:13px}
    .aviso-recesso span{color:var(--color-text-secondary);font-size:12px}
    .chamada-lista--bloqueada{opacity:.55}
    .pedido-topo{display:flex;justify-content:space-between;align-items:flex-start;gap:var(--space-3);margin-bottom:var(--space-3)}
    .pedido-topo p{margin:6px 0 0;max-width:44rem}
    .input-quantidade{width:5rem;text-align:right;font-variant-numeric:tabular-nums}
    .totais-revistas{display:flex;flex-wrap:wrap;gap:var(--space-2);margin-top:var(--space-3)}
    .total-revista{min-width:8rem;padding:8px 10px;border:1px solid var(--color-border-subtle);border-radius:8px;background:var(--color-surface-muted)}
    .total-revista span,.total-revista small{display:block;color:var(--color-text-secondary);font-size:11px}
    .total-revista strong{display:block;margin:2px 0;font-size:18px;font-variant-numeric:tabular-nums}
    .recesso-form{display:grid;gap:var(--space-2);margin-top:var(--space-3);padding-top:var(--space-3);border-top:1px solid var(--color-border-subtle)}
    .confirmacao-dissolucao{display:grid;gap:var(--space-3)}
    .acoes-confirmacao{display:flex;justify-content:flex-end;gap:var(--space-2)}
    .chamada-lista{display:grid;gap:2px;margin:var(--space-2) 0;max-height:18rem;overflow:auto}
    .chamada-linha{display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:var(--radius-button);font-size:14px;cursor:pointer;border:1px solid transparent;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .chamada-linha:hover{background:var(--color-surface-muted)}
    .chamada-linha--falta{background:color-mix(in srgb, var(--color-status-danger) 6%, var(--color-surface-canvas));border-color:transparent}
    .chamada-linha--falta:hover{background:color-mix(in srgb, var(--color-status-danger) 9%, var(--color-surface-canvas))}
    .chamada-linha input{width:18px;height:18px;margin:0;flex:0 0 auto}
    .resumo{margin:var(--space-2) 0;font-size:13px;font-weight:600}
    .field{display:grid;gap:4px;margin-bottom:var(--space-2)}
    .field label{font-size:12px;font-weight:600}
    .field input{width:100%}
    .matricula-form{display:grid;gap:var(--space-2);margin-top:var(--space-3);border-top:1px solid var(--color-border-subtle);padding-top:var(--space-3)}
    .matricula-form--inline{grid-template-columns:minmax(0,1fr) auto;align-items:end}
    .matricula-form--inline .field{margin-bottom:0}
    @media (max-width:767px){
      .matricula-form--inline{grid-template-columns:1fr}
      .matricula-form--inline ko-button{justify-self:start}
    }
    .event-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .event-section h3{margin:0 0 var(--space-1);font-size:13px}
    .frequencia-grid{margin-top:var(--space-2)}
    .celula-presente{color:var(--color-status-success)}
    .celula-falta{color:var(--color-status-danger);font-weight:700}
    .celula-recesso{color:color-mix(in srgb, var(--color-status-warning) 58%, var(--color-text-primary));font-weight:700}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EbdPage {
  readonly base = inject(GestaoBaseRepository);
  readonly ebd = inject(EbdRepository);
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);

  readonly domingos = computed(() => {
    const recessos = this.ebd.recessos().map(item => item.data);
    return [...new Set([...DOMINGOS_REFCENCIA, ...recessos])].sort();
  });

  readonly domingoOpcoes = computed(() =>
    this.domingos().map(domingo => ({ value: domingo, label: dataBr(domingo) })));

  readonly recessoOpcoes = computed(() =>
    this.opcoesRecesso().map(domingo => ({ value: domingo, label: dataBr(domingo) })));
  readonly tiposRevista = [...TIPOS_REVISTA_EBD];
  readonly trimestrePedido = TRIMESTRE_PEDIDO;
  readonly salaSelecionada = signal<GroupItem | null>(null);
  readonly salaDissolucao = signal<GroupItem | null>(null);
  readonly chamadaAberta = signal(false);
  readonly matriculasAbertas = signal(false);
  readonly professoresAbertos = signal(false);
  readonly novaSalaAberta = signal(false);
  readonly dissolucaoAberta = signal(false);
  readonly revistasAbertas = signal(false);
  readonly recessosAbertos = signal(false);
  readonly dataControl = new FormControl(PROXIMO_DOMINGO, { nonNullable: true });
  readonly visitanteControl = new FormControl('', { nonNullable: true });
  readonly professorControl = new FormControl('', { nonNullable: true });
  readonly salaControl = new FormControl('', { nonNullable: true });
  readonly salaTipoControl = new FormControl('adultos', { nonNullable: true });
  readonly recessoDataControl = new FormControl(PROXIMO_DOMINGO, { nonNullable: true });
  readonly recessoMotivoControl = new FormControl('', { nonNullable: true });
  /** Estado local da chamada em edição — presente por padrão (SPEC-F11: menos de um minuto). */
  readonly listaChamada = signal<{ pessoaId: string; pessoa: string; presente: boolean }[]>([]);

  readonly salas = computed(() =>
    this.grupos.groups().filter(g => g.departamentoId === 'dep-ensino' && g.nome.startsWith('EBD'))
  );

  readonly presentesMarcados = computed(() => this.listaChamada().filter(item => item.presente).length);
  readonly unidadeEbd = computed(() => this.salas()[0]?.unidadeId ?? this.context.homeUnit().id);
  readonly trimestreRotulo = computed(() => {
    const [ano, trimestre] = this.trimestrePedido.split('-T');
    return `${trimestre}º trimestre de ${ano}`;
  });
  readonly pedidoAtual = computed(() => this.ebd.pedidoRevistas(this.unidadeEbd(), this.trimestrePedido));
  readonly linhasPedido = computed(() => this.ebd.linhasPedidoRevistas(this.unidadeEbd(), this.trimestrePedido));
  readonly totaisPedido = computed(() => {
    const totais = new Map<string, { tipoRevista: string; sugerida: number; quantidade: number }>();
    for (const linha of this.linhasPedido()) {
      const atual = totais.get(linha.tipoRevista) ?? { tipoRevista: linha.tipoRevista, sugerida: 0, quantidade: 0 };
      atual.sugerida += linha.sugerida;
      atual.quantidade += linha.quantidade;
      totais.set(linha.tipoRevista, atual);
    }
    return [...totais.values()].sort((a, b) => this.tipoRevistaNome(a.tipoRevista).localeCompare(this.tipoRevistaNome(b.tipoRevista), 'pt-BR'));
  });
  readonly recessosUnidade = computed(() =>
    this.ebd.recessos()
      .filter(item => item.unidadeId === this.unidadeEbd())
      .slice()
      .sort((a, b) => a.data.localeCompare(b.data))
  );
  readonly opcoesRecesso = computed(() => {
    const marcados = new Set(this.recessosUnidade().map(item => item.data));
    return DOMINGOS_RECESSO_FUTUROS.filter(data => !marcados.has(data));
  });

  tipoRevistaNome(tipoRevista: string): string {
    return this.tiposRevista.find(tipo => tipo.id === tipoRevista)?.nome ?? 'Outra revista';
  }

  dataEmRecesso(): boolean {
    const sala = this.salaSelecionada();
    return sala !== null && this.ebd.recessoEm(sala.unidadeId, this.dataControl.value);
  }

  abrirRecessos(): void {
    this.recessoDataControl.setValue(this.opcoesRecesso()[0] ?? PROXIMO_DOMINGO);
    this.recessoMotivoControl.reset('');
    this.recessosAbertos.set(true);
  }

  registrarRecesso(): void {
    const unidadeId = this.unidadeEbd();
    const data = this.recessoDataControl.value;
    this.ebd.registrarRecesso(unidadeId, data, this.recessoMotivoControl.value);
    if (this.ebd.recessoEm(unidadeId, data)) {
      this.recessoMotivoControl.reset('');
      this.recessoDataControl.setValue(this.opcoesRecesso()[0] ?? PROXIMO_DOMINGO);
    }
  }

  salvarQuantidadeRevista(salaId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const quantidade = Number(input.value);
    const linha = this.linhasPedido().find(item => item.salaId === salaId);
    if (!linha || linha.quantidade === quantidade) return;
    this.ebd.salvarQuantidadeRevista(this.unidadeEbd(), this.trimestrePedido, salaId, quantidade);
  }

  enviarPedidoRevistas(): void {
    this.ebd.enviarPedidoRevistas(this.unidadeEbd(), this.trimestrePedido);
  }

  superintendentes(): string {
    const unidades = [...new Set(this.salas().map(sala => sala.unidadeId))];
    if (unidades.length !== 1) return 'Superintendência por igreja local';
    return this.ebd.superintendentesDaEbd(unidades[0]).map(item => item.pessoa).join(', ');
  }

  professores(salaId: string): Nomeacao[] {
    return this.ebd.professoresDaSala(salaId);
  }

  professoresNomes(salaId: string): string {
    return this.professores(salaId).map(item => item.pessoa).join(', ');
  }

  ultimaChamada(salaId: string) {
    return this.ebd.chamadas()
      .filter(c => c.salaId === salaId)
      .sort((a, b) => b.data.localeCompare(a.data))[0];
  }

  presentesNa(chamadaId: string): number {
    return this.ebd.chamadas().find(c => c.id === chamadaId)?.registros.filter(r => r.presente).length ?? 0;
  }

  matriculados(salaId: string) {
    const faltas = new Map(this.ebd.faltasConsecutivas(salaId).map(f => [f.pessoaId, f.faltas]));
    return this.grupos.participacoesDoGrupo(salaId)
      .filter(p => !p.fim)
      .map(participacao => {
        const pessoa = this.pessoas.people().find(p => p.id === participacao.pessoaId);
        return {
          pessoaId: participacao.pessoaId,
          pessoa: pessoa?.nome ?? participacao.pessoaId,
          inicio: participacao.inicio,
          faltasSeguidas: faltas.get(participacao.pessoaId) ?? 0
        };
      });
  }

  abrirChamada(sala: GroupItem): void {
    this.salaSelecionada.set(sala);
    this.dataControl.setValue(PROXIMO_DOMINGO);
    this.visitanteControl.reset('');
    this.carregarChamada();
    this.chamadaAberta.set(true);
  }

  readonly matriculaControl = new FormControl('', { nonNullable: true });

  /** Pessoas ativas da unidade ainda não matriculadas — elegibilidade orienta, não bloqueia (SPEC-F09). */
  candidatosMatricula(salaId: string) {
    const matriculadosIds = new Set(this.matriculados(salaId).map(m => m.pessoaId));
    const sala = this.grupos.groups().find(g => g.id === salaId);
    return this.pessoas.people()
      .filter(p => p.situacao === 'ativo' && !matriculadosIds.has(p.id) && (!sala || p.unidadeId === sala.unidadeId))
      .slice()
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }

  matricular(): void {
    const sala = this.salaSelecionada();
    if (!sala || this.matriculaControl.invalid) return;
    this.grupos.adicionarParticipacao(sala.id, this.matriculaControl.value);
    this.matriculaControl.reset('');
  }

  encerrarMatricula(salaId: string, pessoaId: string): void {
    const participacao = this.grupos.participacoesDoGrupo(salaId).find(p => p.pessoaId === pessoaId && !p.fim);
    if (participacao) this.grupos.encerrarParticipacao(participacao.id);
  }

  domingosPassados(): string[] {
    return DOMINGOS_REFCENCIA.filter(d => d < PROXIMO_DOMINGO);
  }

  /** Grade alunos × domingos — a consolidação que substitui o trabalho manual da secretaria de EBD. */
  gradeFrequencia(salaId: string): { pessoaId: string; pessoa: string; celulas: ('presente' | 'falta' | 'recesso' | 'nulo')[] }[] {
    const domingos = this.domingosPassados();
    const sala = this.grupos.groups().find(item => item.id === salaId);
    const chamadas = this.ebd.chamadas().filter(c => c.salaId === salaId);
    return this.matriculados(salaId).map(mat => ({
      pessoaId: mat.pessoaId,
      pessoa: mat.pessoa,
      celulas: domingos.map(domingo => {
        if (domingo < mat.inicio) return 'nulo' as const;
        if (sala && this.ebd.recessoEm(sala.unidadeId, domingo)) return 'recesso' as const;
        const chamada = chamadas.find(c => c.data === domingo);
        if (!chamada) return 'nulo' as const;
        const registro = chamada.registros.find(r => r.pessoaId === mat.pessoaId);
        if (!registro) return 'nulo' as const;
        return registro.presente ? 'presente' as const : 'falta' as const;
      })
    }));
  }

  abrirMatriculas(sala: GroupItem): void {
    this.matriculaControl.reset('');
    this.salaSelecionada.set(sala);
    this.matriculasAbertas.set(true);
  }

  abrirProfessores(sala: GroupItem): void {
    this.professorControl.reset('');
    this.salaSelecionada.set(sala);
    this.professoresAbertos.set(true);
  }

  abrirNovaSala(): void {
    this.salaControl.reset('');
    this.salaTipoControl.reset('adultos');
    this.novaSalaAberta.set(true);
  }

  abrirDissolucao(sala: GroupItem): void {
    this.salaDissolucao.set(sala);
    this.dissolucaoAberta.set(true);
  }

  candidatosProfessor(salaId: string) {
    const sala = this.grupos.groups().find(item => item.id === salaId);
    const ativos = new Set(this.professores(salaId).map(item => item.pessoaId));
    return this.pessoas.people()
      .filter(pessoa => pessoa.situacao === 'ativo' && (!sala || pessoa.unidadeId === sala.unidadeId) && !ativos.has(pessoa.id))
      .slice()
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  }

  instituirProfessor(): void {
    const sala = this.salaSelecionada();
    if (!sala || this.professorControl.invalid) return;
    this.ebd.instituirProfessor(sala.id, this.professorControl.value);
    this.professorControl.reset('');
  }

  destituirProfessor(nomeacao: Nomeacao): void {
    this.ebd.destituirProfessor(nomeacao.id);
  }

  criarSala(): void {
    const unidadeId = this.salas()[0]?.unidadeId ?? this.context.homeUnit().id;
    if (this.salaControl.invalid) return;
    this.ebd.criarSala(unidadeId, this.salaControl.value, this.salaTipoControl.value);
    this.novaSalaAberta.set(false);
  }

  dissolverSala(): void {
    const sala = this.salaDissolucao();
    if (!sala) return;
    this.ebd.dissolverSala(sala.id);
    this.dissolucaoAberta.set(false);
    this.salaDissolucao.set(null);
  }

  /** Presente por padrão; se já existe chamada no domingo, carrega os registros para correção. */
  carregarChamada(): void {
    const sala = this.salaSelecionada();
    if (!sala) return;
    const existente = this.ebd.chamadaDa(sala.id, this.dataControl.value);
    if (this.dataEmRecesso()) this.visitanteControl.disable({ emitEvent: false });
    else this.visitanteControl.enable({ emitEvent: false });
    this.listaChamada.set(
      this.matriculados(sala.id).map(mat => {
        const registro = existente?.registros.find(r => r.pessoaId === mat.pessoaId);
        return { pessoaId: mat.pessoaId, pessoa: mat.pessoa, presente: registro ? registro.presente : true };
      })
    );
  }

  alternar(pessoaId: string): void {
    this.listaChamada.update(lista => lista.map(item => item.pessoaId === pessoaId ? { ...item, presente: !item.presente } : item));
  }

  salvarChamada(): void {
    const sala = this.salaSelecionada();
    if (!sala || this.dataEmRecesso()) return;
    const registros: { pessoaId: string; presente: boolean; visitante?: boolean }[] = this.listaChamada().map(item => ({ pessoaId: item.pessoaId, presente: item.presente }));
    const visitante = this.visitanteControl.value.trim();
    if (visitante) {
      registros.push({ pessoaId: `VIS:${visitante}`, presente: true, visitante: true });
    }
    this.ebd.registrarChamada(sala.id, this.dataControl.value, registros, this.professores(sala.id)[0]?.pessoa ?? 'superintendência');
    this.chamadaAberta.set(false);
  }
}
