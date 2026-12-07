import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { AcolhimentoRepository } from '../../core/data/acolhimento.repository';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { COMO_CHEGOU_LABELS, ComoChegouVisita, ContatoAcolhimento, DESFECHO_CONTATO_LABELS, DesfechoContato, EncaminhamentoAcolhimento, FAIXA_ETARIA_LABELS, FaixaEtariaVisita, PessoaAcolhida } from '../../core/models';
import { MOCK_TODAY as TODAY, somarDias } from '../../core/clock';

const DIAS_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

function diasEntre(deIso: string, ateIso: string): number {
  const de = new Date(`${deIso}T12:00:00`).getTime();
  const ate = new Date(`${ateIso}T12:00:00`).getTime();
  return Math.max(0, Math.round((ate - de) / 86_400_000));
}

/** Sugestão de coletivo pela faixa etária percebida — a escolha final é sempre humana (SPEC-F22). */
const SUGESTAO_DEPARTAMENTO: Partial<Record<FaixaEtariaVisita, string>> = {
  crianca: 'dep-criancas',
  adolescente: 'dep-adolescentes',
  jovem: 'dep-jovens'
};

@Component({
  selector: 'app-acolhimento-page',
  imports: [ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoStatusIndicatorComponent, KoTagComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Acolhimento" [description]="descricao()">
      @if (recepcaoOperacional()) {
        <ko-button label="Registrar visita" icon="pi pi-plus" size="small" (clicked)="abrirRegistroVisita()" />
      }
    </ko-page-header>

    @if (visaoPastoral()) {
      <section class="panel table-scroll">
        <header class="panel__header">
          <h2>Indicadores agregados</h2><span class="muted">supervisão pastoral anonimizada — sem fila, nomes nem conversas</span></header>
        <table class="dense-table">
          <thead><tr><th>Igreja</th><th class="num">Em acompanhamento</th><th class="num">Com líderes</th><th class="num">Integradas</th><th class="num">Encaminhamentos pendentes</th><th class="num">Novos convertidos</th><th class="num">Opt-ins</th></tr></thead>
          <tbody>
            @for (row of acolhimento.resumoAgregado(); track row.unidadeId) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td>{{ base.unitName(row.unidadeId) }}</td>
                <td class="num">{{ row.emAcompanhamento }}</td>
                <td class="num">{{ row.encaminhados }}</td>
                <td class="num">{{ row.integrados }}</td>
                <td class="num">{{ row.encaminhamentosPendentes }}</td>
                <td class="num">{{ row.novosConvertidos }}</td>
                <td class="num">{{ row.optIns }}</td>
              </tr>
            } @empty {
              <tr><td colspan="7" class="muted">Nenhum indicador de acolhimento no momento.</td></tr>
            }
          </tbody>
        </table>
      </section>
    }

    <!-- Fila de acompanhamento: quem espera contato, do mais esperado ao mais recente.
         Sem cobrança e sem vermelho de atraso — a ordem honesta é o que impede o esquecimento. -->
    @if (!visaoPastoral() && !liderancaDepartamental()) {
    <section class="panel">
      <header class="panel__header">
        <h2>Acompanhar</h2><span class="muted">{{ fila().length === 1 ? '1 pessoa' : fila().length + ' pessoas' }} com a recepção</span></header>
      @if (fila().length === 0) {
        <p class="muted vazio">Ninguém esperando contato — quando houver visita no culto, registre pelo botão acima e ela entra aqui.</p>
      } @else {
        <ul class="fila">
          @for (item of fila(); track item.id) {
            <li class="fila-item" [animate.enter]="'ko-enter-rise'" [animate.leave]="'ko-leave-drop'">
              <button type="button" class="fila-principal" (click)="abrirFicha(item.id)">
                <span class="fila-nome">
                  <strong>{{ item.nome }}</strong>
                  @if (item.novoConvertido) { <ko-tag value="novo convertido" severity="success" /> }
                  @if (item.encaminhamentoPendente) { <ko-status-indicator label="Encaminhamento em espera" tone="inactive" /> }
                </span>
                <span class="fila-meta">
                  {{ COMO_CHEGOU[item.comoChegou] }}@if (item.faixaEtaria) { · {{ FAIXAS[item.faixaEtaria] }} }@if (item.quemConvidou) { · {{ item.quemConvidou }} }
                </span>
                <span class="fila-espera">
                  @if (!item.ultimoContatoEm) {
                    <ko-status-indicator label="Primeiro contato" tone="progress" />
                    <span>registrada há {{ item.esperaDias === 1 ? '1 dia' : item.esperaDias + ' dias' }} — referência: contato em até 48h</span>
                  } @else {
                    <span>último contato há {{ item.esperaDias === 1 ? '1 dia' : item.esperaDias + ' dias' }}@if (item.ultimoDesfecho) { — {{ DESFECHOS[item.ultimoDesfecho].toLowerCase() }} }</span>
                  }
                </span>
              </button>
              <span class="fila-acoes">
                @if (item.telefone) {
                  <a class="whatsapp-link" [href]="whatsappUrl(item)" target="_blank" rel="noopener" aria-label="Abrir WhatsApp de {{ item.nome }}">
                    <i class="pi pi-whatsapp" aria-hidden="true"></i>
                  </a>
                }
                <ko-button label="Ficha" size="small" appearance="outlined" (clicked)="abrirFicha(item.id)" />
              </span>
            </li>
          }
        </ul>
      }
    </section>
    }

    <!-- Encaminhamentos: pendências dos líderes, devoluções para redirecionar e integrações a confirmar.
         Liderança departamental vê somente os encaminhamentos aos coletivos do seu recorte (SPEC-F22). -->
    @if (!visaoPastoral() && (liderancaDepartamental() || encaminhamentosPendentes().length || encaminhamentosDevolvidos().length || encaminhamentosAceitos().length)) {
      <section class="panel">
        <header class="panel__header">
          <h2>Encaminhamentos</h2><span class="muted">a recepção entrega, o líder acolhe, a integração confirma</span></header>
        @if (liderancaDepartamental() && !encaminhamentosPendentes().length && !encaminhamentosAceitos().length) {
          <p class="muted vazio">Nenhum encaminhamento para os coletivos sob sua liderança no momento — quando a recepção encaminhar alguém, a pessoa aparece aqui com o resumo da linha do tempo.</p>
        }
        <ul class="encaminhamentos">
          @for (enc of encaminhamentosPendentes(); track enc.id) {
            <li class="encaminhamento">
              <span class="encaminhamento-texto">
                <strong>{{ nomeAcolhido(enc.acolhidoId) }}</strong> → {{ nomeGrupo(enc.grupoId) }}
                <small class="muted">proposto em {{ enc.propostoEm }} por {{ enc.propostoPor }} — aguardando o líder</small>
              </span>
              <span class="encaminhamento-acoes">
                <ko-button label="Ficha" size="small" appearance="text" (clicked)="abrirFicha(enc.acolhidoId)" />
                <ko-button label="Aceitar" size="small" appearance="outlined" icon="pi pi-check" (clicked)="acolhimento.aceitarEncaminhamento(enc.id)" />
                <ko-button label="Devolver" size="small" appearance="text" (clicked)="abrirDevolucao(enc)" />
              </span>
            </li>
          }
          @if (!visaoPastoral() && !liderancaDepartamental()) {
            @for (enc of encaminhamentosDevolvidos(); track enc.id) {
              <li class="encaminhamento encaminhamento--devolvido">
                <span class="encaminhamento-texto">
                  <strong>{{ nomeAcolhido(enc.acolhidoId) }}</strong> — devolvido por {{ nomeGrupo(enc.grupoId) }}
                  <small class="muted">"{{ enc.motivoDevolucao }}"</small>
                </span>
                <span class="encaminhamento-acoes">
                  <ko-button label="Ficha" size="small" appearance="text" (clicked)="abrirFicha(enc.acolhidoId)" />
                  <ko-button label="Redirecionar" size="small" appearance="outlined" icon="pi pi-send" (clicked)="abrirRedirecionamento(enc)" />
                </span>
              </li>
            }
          }
          @for (enc of encaminhamentosAceitos(); track enc.id) {
            <li class="encaminhamento">
              <span class="encaminhamento-texto">
                <strong>{{ nomeAcolhido(enc.acolhidoId) }}</strong> → {{ nomeGrupo(enc.grupoId) }}
                <small class="muted">aceito em {{ enc.respostaEm }} — o líder confirma quando a pessoa estiver participando</small>
              </span>
              <span class="encaminhamento-acoes">
                <ko-button label="Ficha" size="small" appearance="text" (clicked)="abrirFicha(enc.acolhidoId)" />
                <ko-button label="Confirmar integração" size="small" appearance="outlined" icon="pi pi-verified" (clicked)="acolhimento.confirmarIntegracao(enc.id)" />
              </span>
            </li>
          }
        </ul>
      </section>
    }

    <!-- Kits pendentes de entrega — sem estoque, só o registro de quem ainda não recebeu. -->
    @if (!visaoPastoral() && !liderancaDepartamental() && kitsPendentes().length) {
      <section class="panel">
        <header class="panel__header">
          <h2>Kits a entregar</h2><span class="muted">boas-vindas para todo visitante, completo para novo convertido</span></header>
        <ul class="kits">
          @for (kit of kitsPendentes(); track kit.acolhido.id + kit.tipo) {
            <li class="kit-item">
              <span><strong>{{ kit.acolhido.nome }}</strong> <small class="muted">— {{ kit.tipo === 'boas-vindas' ? 'kit de boas-vindas' : 'kit de novo convertido' }}</small></span>
              <ko-button label="Registrar entrega" size="small" appearance="outlined" icon="pi pi-gift" (clicked)="acolhimento.entregarKit(kit.acolhido.id, kit.tipo)" />
            </li>
          }
        </ul>
      </section>
    }

    @if (!visaoPastoral() && !liderancaDepartamental()) {
      <!-- Avisos de eventos: disparo assistido, somente opt-in. Automação real depende de mensageria futura. -->
      <section class="panel avisos-panel">
        <header class="panel__header">
          <h2>Avisos de eventos</h2><span class="muted">{{ optIns().length === 1 ? '1 pessoa aceitou' : optIns().length + ' pessoas aceitaram' }} receber novidades</span></header>
        @if (optIns().length) {
          <p class="muted">O envio é assistido: o sistema prepara texto e lista, a equipe dispara pelos canais que a igreja já usa. Quem pediu para não ser contatado nunca entra.</p>
          <ko-button label="Preparar aviso" appearance="outlined" icon="pi pi-megaphone" (clicked)="abrirAviso()" />
        } @else {
          <p class="muted">Ninguém com opt-in vigente no momento — a pergunta sobre avisos acontece no registro da visita.</p>
        }
      </section>

      <!-- Situação consolidada: agregado, sem nomes, sem ranking — nunca funil de vendas. -->
      <section class="panel consolidado">
        <span><strong>{{ contagem('em-acompanhamento') }}</strong> em acompanhamento</span>
        <span><strong>{{ contagem('encaminhado') }}</strong> com líderes de área</span>
        <span><strong>{{ contagem('integrado') }}</strong> integradas</span>
        <span class="muted">Encerradas por pedido ou arquivadas não entram em contagem operacional.</span>
      </section>
    }

    <!-- Dialog de registro rápido — modo culto: grava, limpa e permanece aberto para a próxima pessoa. -->
    <ko-dialog header="Registrar visita" [(visible)]="registroOpen" size="md" closeLabel="Concluir">
      <div class="visita-form">
        <div class="field">
          <label for="visita-nome">Como a pessoa se apresenta?</label>
          <input id="visita-nome" type="text" [formControl]="nomeControl" placeholder="Nome" autocomplete="off" />
        </div>
        <div class="field">
          <label for="visita-telefone">Telefone / WhatsApp</label>
          <input id="visita-telefone" type="tel" [formControl]="telefoneControl" placeholder="(11) 9…" autocomplete="off" />
          <small class="muted">Sem o telefone, só conseguimos acompanhar quando ela vier de novo.</small>
        </div>
        <div class="field">
          <label for="visita-como-chegou">Como chegou?</label>
          <p-select inputId="visita-como-chegou" [options]="comoChegouOpcoes" optionLabel="label" optionValue="value" [formControl]="comoChegouControl" placeholder="Selecione…" appendTo="body" />
        </div>
        @if (comoChegouControl.value === 'convite') {
          <div class="field">
            <label for="visita-quem-convidou">Quem convidou?</label>
            <input id="visita-quem-convidou" type="text" [formControl]="quemConvidouControl" placeholder="Nome ou como a pessoa disser" autocomplete="off" />
          </div>
        }
        <div class="field">
          <label for="visita-faixa">Faixa etária percebida</label>
          <p-select inputId="visita-faixa" [options]="faixaOpcoes" optionLabel="label" optionValue="value" [formControl]="faixaControl" placeholder="Opcional" appendTo="body" [showClear]="true" />
        </div>
        <label class="check">
          <input type="checkbox" [formControl]="novoConvertidoControl" />
          <span>Aceitou Jesus no apelo <small class="muted">— entra na lista do kit completo e da preparação para batismo</small></span>
        </label>
        <label class="check">
          <input type="checkbox" [formControl]="aceitaAvisosControl" />
          <span>Aceita receber avisos de eventos</span>
        </label>
        <div class="field">
          <label for="visita-observacao">Observação <small class="muted">(opcional, uma frase)</small></label>
          <input id="visita-observacao" type="text" [formControl]="observacaoControl" placeholder="ex.: veio com os filhos, pediu oração…" autocomplete="off" />
        </div>
      </div>
      <ng-template koDialogActions>
        <ko-button label="Registrar visita" icon="pi pi-plus" [disabled]="!nomeControl.value.trim() || !comoChegouControl.value" (clicked)="registrarVisita()" />
      </ng-template>
      <p class="muted nota-modo">No culto, registre uma pessoa atrás da outra — o formulário limpa sozinho a cada registro.</p>
    </ko-dialog>

    <!-- Ficha da pessoa: ações no topo, linha do tempo em ordem cronológica reversa. -->
    <ko-dialog [header]="selecionado()?.nome ?? 'Ficha'" [visible]="selecionado() !== null" (visibleChange)="!$event && fecharFicha()" size="xl">
      @if (selecionado(); as pessoa) {
        <div class="ficha">
          <div class="ficha-resumo">
            <span class="ficha-tags">
              @if (pessoa.novoConvertido) { <ko-tag value="novo convertido" severity="success" /> }
              <ko-status-indicator [label]="rotuloSituacao(pessoa)" [status]="pessoa.situacao" />
              @if (pessoa.aceitaAvisos) { <ko-tag value="aceita avisos" severity="secondary" /> }
            </span>
            <p class="muted">
              {{ pessoa.telefone || 'sem telefone' }} · {{ COMO_CHEGOU[pessoa.comoChegou] }}@if (pessoa.quemConvidou) { — {{ pessoa.quemConvidou }} }
              @if (pessoa.faixaEtaria) { · {{ FAIXAS[pessoa.faixaEtaria] }} }
              · {{ pessoa.passagens.length }} passagem(ns)
            </p>
            @if (pessoa.observacao) { <p class="observacao">"{{ pessoa.observacao }}"</p> }
          </div>

          @if (podeOperar(pessoa)) {
            <section class="ficha-secao">
              <h3>Contato</h3>
              <div class="mensagem-sugerida">
                <label for="mensagem-texto">Mensagem sugerida — edite à vontade, o envio é seu</label>
                <textarea id="mensagem-texto" rows="4" [formControl]="mensagemControl"></textarea>
                <div class="mensagem-acoes">
                  <ko-button label="Copiar mensagem" size="small" appearance="outlined" icon="pi pi-copy" (clicked)="copiarMensagem()" />
                  @if (pessoa.telefone) {
                    <a class="whatsapp-botao" [href]="whatsappUrl(pessoa)" target="_blank" rel="noopener">
                      <i class="pi pi-whatsapp" aria-hidden="true"></i> Abrir WhatsApp
                    </a>
                  }
                </div>
              </div>
              <div class="contato-form">
                <p-select [options]="canalOpcoes" optionLabel="label" optionValue="value" [formControl]="canalControl" appendTo="body" class="contato-canal" />
                <p-select [options]="desfechoOpcoes" optionLabel="label" optionValue="value" [formControl]="desfechoControl" placeholder="Como foi?" appendTo="body" class="contato-desfecho" />
              </div>
              <div class="field">
                <label class="sr-only" for="resumo-contato">Resumo do contato</label>
                <input id="resumo-contato" type="text" [formControl]="resumoControl" placeholder="Em uma frase: o que aconteceu no contato?" autocomplete="off" />
              </div>
              <ko-button label="Registrar contato" size="small" icon="pi pi-comment" [disabled]="!resumoControl.value.trim() || !desfechoControl.value" (clicked)="registrarContato(pessoa.id)" />
              @if (desfechoControl.value === 'nao-contatar') {
                <p class="aviso-respeito">O acompanhamento será encerrado na hora e a pessoa sai de qualquer aviso — o pedido dela é honrado sem etapas.</p>
              }
            </section>

            <section class="ficha-secao">
              <h3>Encaminhar ao líder de área</h3>
              @if (encaminhamentoAtivo(pessoa.id); as encAtivo) {
                @if (encAtivo.status === 'pendente') {
                  <p class="muted">Encaminhamento para {{ nomeGrupo(encAtivo.grupoId) }} aguardando o líder desde {{ encAtivo.propostoEm }}.</p>
                }
              } @else {
                <div class="contato-form">
                  <p-select [options]="coletivosDestino()" optionLabel="nome" optionValue="id" [formControl]="encaminharControl" placeholder="Escolha o coletivo…" appendTo="body" class="contato-desfecho" />
                  <ko-button label="Encaminhar" size="small" appearance="outlined" icon="pi pi-send" [disabled]="!encaminharControl.value" (clicked)="encaminhar(pessoa.id)" />
                </div>
                @if (sugestaoColetivo(pessoa)) {
                  <p class="muted">Sugestão pelo perfil: <strong>{{ sugestaoColetivo(pessoa) }}</strong> — a escolha final é sempre da equipe.</p>
                }
              }
              <div class="kit-linha">
                @if (!pessoa.kitBoasVindasEntregueEm) {
                  <ko-button label="Entregar kit de boas-vindas" size="small" appearance="text" icon="pi pi-gift" (clicked)="acolhimento.entregarKit(pessoa.id, 'boas-vindas')" />
                }
                @if (pessoa.novoConvertido && !pessoa.kitConvertidoEntregueEm) {
                  <ko-button label="Entregar kit de novo convertido" size="small" appearance="text" icon="pi pi-gift" (clicked)="acolhimento.entregarKit(pessoa.id, 'novo-convertido')" />
                }
                <ko-button label="Arquivar acompanhamento" size="small" appearance="text" severity="secondary" (clicked)="arquivarOpen.set(true)" />
              </div>
            </section>
          } @else if (pessoa.situacao === 'encaminhado' || pessoa.situacao === 'integrado') {
            <p class="muted entrega-nota">O cuidado agora é do líder do coletivo — a recepção acompanha só a situação.</p>
          } @else if (pessoa.situacao === 'encerrado-pedido') {
            <p class="muted entrega-nota">A pessoa pediu para não ser contatada — o registro fica apenas para honrar o pedido.</p>
          }

          <section class="ficha-secao">
            <h3>Linha do tempo</h3>
            <ul class="timeline">
              @for (evento of timeline(pessoa); track evento.chave) {
                <li class="timeline-item">
                  <span class="timeline-data">{{ evento.data }}</span>
                  <span class="timeline-texto">
                    {{ evento.texto }}
                    @if (evento.autor) { <small class="muted"> · {{ evento.autor }}</small> }
                  </span>
                </li>
              }
            </ul>
          </section>
        </div>
      }
    </ko-dialog>

    <!-- Devolução de encaminhamento: o motivo orienta o redirecionamento. -->
    <ko-dialog header="Devolver encaminhamento" [(visible)]="devolucaoOpen" size="sm">
      <div class="field">
        <label for="devolucao-motivo">Em uma frase, por que não é o momento ou o lugar certo?</label>
        <input id="devolucao-motivo" type="text" [formControl]="devolucaoControl" autocomplete="off" />
      </div>
      <ng-template koDialogActions>
        <ko-button label="Devolver" severity="danger" [disabled]="!devolucaoControl.value.trim()" (clicked)="devolver()" />
      </ng-template>
    </ko-dialog>

    <!-- Redirecionamento: decisão do coordenador da recepção, um encaminhamento por vez. -->
    <ko-dialog header="Redirecionar encaminhamento" [(visible)]="redirecionarOpen" size="sm">
      @if (redirecionarAlvo(); as alvo) {
        <p class="muted redirecionar-nota"><strong>{{ nomeAcolhido(alvo.acolhidoId) }}</strong> — devolvido por {{ nomeGrupo(alvo.grupoId) }}: "{{ alvo.motivoDevolucao }}"</p>
        <div class="field">
          <label for="redirecionar-coletivo">Encaminhar para qual coletivo?</label>
          <p-select inputId="redirecionar-coletivo" [options]="coletivosRedirecionamento(alvo)" optionLabel="nome" optionValue="id" [formControl]="redirecionarControl" placeholder="Escolha o coletivo…" appendTo="body" />
        </div>
        <ng-template koDialogActions>
          <ko-button label="Redirecionar" icon="pi pi-send" [disabled]="!redirecionarControl.value" (clicked)="confirmarRedirecionamento()" />
        </ng-template>
      }
    </ko-dialog>

    <!-- Arquivamento: decisão do coordenador, reversível com nova passagem. -->
    <ko-dialog header="Arquivar acompanhamento" [(visible)]="arquivarOpen" size="sm">
      <div class="field">
        <label for="arquivar-motivo">Motivo em uma frase — ex.: sem resposta após vários contatos</label>
        <input id="arquivar-motivo" type="text" [formControl]="arquivarControl" autocomplete="off" />
      </div>
      <p class="muted">Se a pessoa voltar por conta própria, uma nova visita reativa a ficha automaticamente.</p>
      <ng-template koDialogActions>
        <ko-button label="Arquivar" severity="danger" [disabled]="!arquivarControl.value.trim()" (clicked)="arquivar()" />
      </ng-template>
    </ko-dialog>

    <!-- Preparar aviso de evento: texto editável, lista visível, envio assistido. -->
    <ko-dialog header="Preparar aviso de evento" [(visible)]="avisoOpen" size="md">
      <div class="field">
        <label for="aviso-texto">Texto do aviso — edite antes de enviar</label>
        <textarea id="aviso-texto" rows="5" [formControl]="avisoControl"></textarea>
      </div>
      <details class="destinatarios">
        <summary>{{ optIns().length === 1 ? '1 destinatário' : optIns().length + ' destinatários' }} com opt-in vigente</summary>
        <ul>
          @for (pessoa of optIns(); track pessoa.id) {
            <li>{{ pessoa.nome }} <small class="muted">{{ pessoa.telefone || 'sem telefone' }}</small></li>
          }
        </ul>
      </details>
      <ng-template koDialogActions>
        <ko-button label="Copiar texto e registrar disparo" icon="pi pi-copy" [disabled]="!avisoControl.value.trim()" (clicked)="dispararAviso()" />
      </ng-template>
    </ko-dialog>
  `,
  styles: [`
    h3{margin:0 0 var(--space-2);font-size:13px;color:var(--color-text-primary)}
    .muted{color:var(--color-text-secondary);font-size:12px;margin:0}
    .panel__header .muted{font-size:12px}
    .vazio{padding:14px;margin:0}
    .fila,.encaminhamentos,.kits,.timeline{list-style:none;margin:0;padding:0;display:grid}
    .fila-item{display:flex;align-items:center;gap:var(--space-3);padding:10px 14px;border-top:1px solid var(--hairline);flex-wrap:wrap}
    .fila-item:first-child{border-top:0}
    .fila-principal{flex:1 1 20rem;display:grid;gap:2px;text-align:left;background:none;border:0;padding:0;cursor:pointer;font:inherit;color:inherit}
    .fila-principal:hover .fila-nome strong{text-decoration:underline}
    .fila-nome{display:flex;align-items:center;gap:var(--space-2);flex-wrap:wrap;color:var(--color-text-primary)}
    .fila-meta,.fila-espera{color:var(--color-text-secondary);font-size:12px;display:flex;align-items:center;gap:var(--space-2);flex-wrap:wrap}
    .fila-acoes{display:flex;align-items:center;gap:var(--space-2);margin-left:auto}
    .whatsapp-link{color:color-mix(in srgb, var(--color-status-success) 72%, var(--color-text-primary));font-size:1.15rem;display:inline-flex;padding:var(--space-1)}
    .encaminhamento{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);padding:10px 14px;border-top:1px solid var(--hairline);flex-wrap:wrap}
    .encaminhamento:first-child{border-top:0}
    .encaminhamento-texto{display:grid;gap:2px;flex:1 1 16rem;color:var(--color-text-primary)}
    .encaminhamento-acoes{display:flex;align-items:center;gap:var(--space-2);flex-wrap:wrap}
    .encaminhamento--devolvido{background:var(--color-surface-muted)}
    .kit-item{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);padding:8px 14px;border-top:1px solid var(--hairline);color:var(--color-text-primary);flex-wrap:wrap}
    .kit-item:first-child{border-top:0}
    .avisos-panel p{margin:0;padding:12px 14px}
    .consolidado{display:flex;gap:var(--space-5);flex-wrap:wrap;align-items:baseline;padding:12px 14px;color:var(--color-text-secondary);font-size:12px}
    .consolidado strong{color:var(--color-text-primary);font-size:15px}
    .visita-form{display:grid;gap:var(--space-3)}
    .field{display:grid;gap:var(--space-1);width:100%}
    .field label{font-size:12px;color:var(--color-text-primary);font-weight:500}
    .field input,.field textarea{width:100%}
    .check{display:flex;gap:var(--space-2);align-items:baseline;font-size:12px;color:var(--color-text-primary);cursor:pointer}
    .check input{margin-top:2px}
    .dialog-acoes{display:flex;gap:var(--space-2);margin-top:var(--space-4);flex-wrap:wrap}
    .nota-modo{margin-top:var(--space-3)}
    .ficha{display:grid;gap:var(--space-4)}
    .ficha-resumo{display:grid;gap:var(--space-2)}
    .ficha-tags{display:flex;gap:var(--space-2);flex-wrap:wrap}
    .observacao{margin:0;color:var(--color-text-primary);font-style:italic}
    .ficha-secao{border-top:1px solid var(--hairline);padding-top:var(--space-3);display:grid;gap:var(--space-2);justify-items:start}
    .mensagem-sugerida{display:grid;gap:var(--space-2);width:100%}
    .mensagem-sugerida label{font-size:12px;color:var(--color-text-secondary)}
    .mensagem-sugerida textarea{width:100%}
    .mensagem-acoes{display:flex;gap:var(--space-2);align-items:center;flex-wrap:wrap}
    .whatsapp-botao{display:inline-flex;align-items:center;gap:var(--space-1);font-size:12px}
    .contato-form{display:flex;gap:var(--space-2);flex-wrap:wrap;width:100%}
    .contato-canal{flex:0 1 10rem}
    .contato-desfecho{flex:1 1 14rem}
    .aviso-respeito{margin:0;font-size:12px;color:var(--color-text-primary)}
    .kit-linha{display:flex;gap:var(--space-1);flex-wrap:wrap;border-top:1px solid var(--hairline);padding-top:var(--space-2);width:100%}
    .entrega-nota{padding:var(--space-2) 0}
    .timeline{gap:var(--space-2);width:100%}
    .timeline-item{display:flex;gap:var(--space-3);align-items:baseline}
    .timeline-data{flex:0 0 5.4rem;font-size:12px;color:var(--color-text-secondary);font-variant-numeric:tabular-nums}
    .timeline-texto{color:var(--color-text-primary);font-size:12px}
    .destinatarios{margin-top:var(--space-3);font-size:12px;color:var(--color-text-primary)}
    .destinatarios ul{margin:var(--space-2) 0 0;padding-left:var(--space-4)}
    .redirecionar-nota{margin:0 0 var(--space-3)}
`],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AcolhimentoPage {
  readonly acolhimento = inject(AcolhimentoRepository);
  readonly base = inject(GestaoBaseRepository);
  readonly grupos = inject(GruposRepository);
  readonly agenda = inject(AgendaRepository);
  readonly context = inject(AppContextService);
  private readonly feedback = inject(FeedbackService);

  readonly COMO_CHEGOU = COMO_CHEGOU_LABELS;
  readonly FAIXAS = FAIXA_ETARIA_LABELS;
  readonly DESFECHOS = DESFECHO_CONTATO_LABELS;

  readonly registroOpen = signal(false);
  readonly devolucaoOpen = signal(false);
  readonly arquivarOpen = signal(false);
  readonly avisoOpen = signal(false);
  readonly redirecionarOpen = signal(false);
  readonly selecionadoId = signal<string | null>(null);
  private readonly devolucaoAlvo = signal<EncaminhamentoAcolhimento | null>(null);
  readonly redirecionarAlvo = signal<EncaminhamentoAcolhimento | null>(null);

  /**
   * Recorte da liderança departamental (SPEC-F22): líder/coordenador de área não é equipe de
   * recepção — não vê fila nominal, contatos nem kits. Vê somente os encaminhamentos dirigidos
   * aos coletivos do seu departamento, com o resumo da linha do tempo, e age em aceite,
   * devolução e confirmação de integração.
   */
  readonly visaoPastoral = computed(() => this.context.roleId() === 'pastor');
  readonly recepcaoOperacional = computed(() => this.context.roleId() === 'recepcao');
  readonly liderancaDepartamental = computed(() => this.context.roleId() === 'lider' && Boolean(this.context.profile().departamentoId));

  readonly descricao = computed(() => {
    if (this.visaoPastoral()) return 'Indicadores agregados e anônimos do acolhimento — supervisão sem fila nominal nem conteúdo de conversas.';
    if (this.liderancaDepartamental()) return 'Pessoas encaminhadas pela recepção aos coletivos sob sua liderança.';
    return 'Quem visitou a igreja local de vínculo, quem espera um contato e para onde cada pessoa foi encaminhada.';
  });

  /** Encaminhamentos visíveis ao operador: todos para a recepção; só os do próprio recorte para a liderança departamental. */
  private readonly encaminhamentosVisiveis = computed(() => {
    const todos = this.acolhimento.encaminhamentos();
    if (!this.liderancaDepartamental()) return todos;
    const gruposDoRecorte = new Set(this.grupos.groups().map(grupo => grupo.id));
    return todos.filter(enc => gruposDoRecorte.has(enc.grupoId));
  });

  readonly nomeControl = new FormControl('', { nonNullable: true });
  readonly telefoneControl = new FormControl('', { nonNullable: true });
  readonly comoChegouControl = new FormControl<ComoChegouVisita | ''>('', { nonNullable: true });
  readonly quemConvidouControl = new FormControl('', { nonNullable: true });
  readonly faixaControl = new FormControl<FaixaEtariaVisita | null>(null);
  readonly novoConvertidoControl = new FormControl(false, { nonNullable: true });
  readonly aceitaAvisosControl = new FormControl(false, { nonNullable: true });
  readonly observacaoControl = new FormControl('', { nonNullable: true });

  readonly canalControl = new FormControl<ContatoAcolhimento['canal']>('whatsapp', { nonNullable: true });
  readonly desfechoControl = new FormControl<DesfechoContato | ''>('', { nonNullable: true });
  readonly resumoControl = new FormControl('', { nonNullable: true });
  readonly mensagemControl = new FormControl('', { nonNullable: true });
  readonly encaminharControl = new FormControl<string>('', { nonNullable: true });
  readonly redirecionarControl = new FormControl<string>('', { nonNullable: true });
  readonly devolucaoControl = new FormControl('', { nonNullable: true });
  readonly arquivarControl = new FormControl('', { nonNullable: true });
  readonly avisoControl = new FormControl('', { nonNullable: true });

  readonly comoChegouOpcoes = (Object.keys(COMO_CHEGOU_LABELS) as ComoChegouVisita[]).map(value => ({ value, label: COMO_CHEGOU_LABELS[value] }));
  readonly faixaOpcoes = (Object.keys(FAIXA_ETARIA_LABELS) as FaixaEtariaVisita[]).map(value => ({ value, label: FAIXA_ETARIA_LABELS[value] }));
  readonly canalOpcoes = [
    { value: 'whatsapp' as const, label: 'WhatsApp' },
    { value: 'ligacao' as const, label: 'Ligação' },
    { value: 'presencial' as const, label: 'Presencial' },
    { value: 'outro' as const, label: 'Outro' }
  ];
  readonly desfechoOpcoes = (Object.keys(DESFECHO_CONTATO_LABELS) as DesfechoContato[]).map(value => ({ value, label: DESFECHO_CONTATO_LABELS[value] }));

  /**
   * A fila ordenada por espera — quem espera há mais tempo primeiro. Referência de espera:
   * o último contato ou, se nunca houve, a passagem mais recente. Não há cobrança nem
   * semáforo de atraso: a ordem honesta é o que impede o esquecimento (SPEC-F22).
   */
  readonly fila = computed(() =>
    this.acolhimento.acolhidos()
      .filter(pessoa => pessoa.situacao === 'em-acompanhamento')
      .map(pessoa => {
        const contatos = this.acolhimento.contatosDe(pessoa.id);
        const ultimo = contatos[contatos.length - 1];
        const referencia = ultimo?.data ?? pessoa.passagens[pessoa.passagens.length - 1];
        return {
          ...pessoa,
          esperaDias: diasEntre(referencia, TODAY),
          ultimoContatoEm: ultimo?.data,
          ultimoDesfecho: ultimo?.desfecho,
          encaminhamentoPendente: this.acolhimento.encaminhamentos().some(enc => enc.acolhidoId === pessoa.id && enc.status === 'pendente')
        };
      })
      .sort((a, b) => b.esperaDias - a.esperaDias)
  );

  readonly selecionado = computed(() => {
    const id = this.selecionadoId();
    return id ? this.acolhimento.acolhidoPorId(id) ?? null : null;
  });

  readonly encaminhamentosPendentes = computed(() => this.encaminhamentosVisiveis().filter(enc => enc.status === 'pendente'));
  readonly encaminhamentosDevolvidos = computed(() =>
    this.encaminhamentosVisiveis().filter(enc =>
      enc.status === 'devolvido' &&
      !this.acolhimento.encaminhamentos().some(outro => outro.acolhidoId === enc.acolhidoId && outro.id !== enc.id && outro.propostoEm > enc.propostoEm)
    )
  );
  readonly encaminhamentosAceitos = computed(() => this.encaminhamentosVisiveis().filter(enc => enc.status === 'aceito' && !enc.integradoEm));

  readonly kitsPendentes = computed(() =>
    this.acolhimento.acolhidos()
      .filter(pessoa => pessoa.situacao === 'em-acompanhamento' || pessoa.situacao === 'encaminhado')
      .flatMap(pessoa => {
        const kits: { acolhido: PessoaAcolhida; tipo: 'boas-vindas' | 'novo-convertido' }[] = [];
        if (!pessoa.kitBoasVindasEntregueEm) kits.push({ acolhido: pessoa, tipo: 'boas-vindas' });
        if (pessoa.novoConvertido && !pessoa.kitConvertidoEntregueEm) kits.push({ acolhido: pessoa, tipo: 'novo-convertido' });
        return kits;
      })
  );

  readonly optIns = computed(() =>
    this.acolhimento.acolhidos().filter(pessoa =>
      pessoa.aceitaAvisos && (pessoa.situacao === 'em-acompanhamento' || pessoa.situacao === 'encaminhado')
    )
  );

  /** Coletivos de destino do encaminhamento: grupos congregacionais da unidade — sem salas de EBD nem a própria equipe de acolhimento. */
  readonly coletivosDestino = computed(() =>
    this.grupos.groups()
      .filter(grupo => grupo.unidadeId === this.context.unitId() && grupo.departamentoId !== 'dep-ensino' && grupo.departamentoId !== 'dep-acolhimento')
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  );

  /** Programação da semana da unidade — o que torna a mensagem sugerida viva, em vez de texto frio. */
  private readonly programacaoSemana = computed(() =>
    this.agenda.events()
      .filter(evento => evento.unidadeId === this.context.unitId() && evento.status === 'agendado' && evento.data >= TODAY && evento.data <= somarDias(TODAY, 7))
      .sort((a, b) => a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario))
      .slice(0, 6)
  );

  contagem(situacao: PessoaAcolhida['situacao']): number {
    return this.acolhimento.acolhidos().filter(pessoa => pessoa.situacao === situacao).length;
  }

  nomeAcolhido(id: string): string {
    return this.acolhimento.acolhidoPorId(id)?.nome ?? id;
  }

  nomeGrupo(grupoId: string): string {
    return this.grupos.groups().find(grupo => grupo.id === grupoId)?.nome ?? grupoId;
  }

  rotuloSituacao(pessoa: PessoaAcolhida): string {
    const rotulos: Record<PessoaAcolhida['situacao'], string> = {
      'em-acompanhamento': 'Com a recepção',
      encaminhado: 'Com o líder de área',
      integrado: 'Integrada',
      'encerrado-pedido': 'Pediu para não contatar',
      arquivado: 'Arquivada'
    };
    return rotulos[pessoa.situacao];
  }

  podeOperar(pessoa: PessoaAcolhida): boolean {
    // Registrar contato e encaminhar são atos da recepção — a liderança departamental lê a linha do tempo, não opera a fila.
    return !this.liderancaDepartamental() && pessoa.situacao === 'em-acompanhamento';
  }

  abrirRegistroVisita(): void {
    this.registroOpen.set(true);
  }

  registrarVisita(): void {
    const comoChegou = this.comoChegouControl.value;
    if (!comoChegou) return;
    this.acolhimento.registrarVisita({
      nome: this.nomeControl.value,
      telefone: this.telefoneControl.value,
      unidadeId: this.context.homeUnit().id,
      comoChegou,
      quemConvidou: comoChegou === 'convite' ? this.quemConvidouControl.value : undefined,
      faixaEtaria: this.faixaControl.value ?? undefined,
      novoConvertido: this.novoConvertidoControl.value,
      aceitaAvisos: this.aceitaAvisosControl.value,
      observacao: this.observacaoControl.value
    });
    // Modo culto: limpa e permanece aberto para a próxima pessoa.
    this.nomeControl.reset('');
    this.telefoneControl.setValue('');
    this.quemConvidouControl.setValue('');
    this.faixaControl.setValue(null);
    this.novoConvertidoControl.setValue(false);
    this.aceitaAvisosControl.setValue(false);
    this.observacaoControl.setValue('');
  }

  abrirFicha(id: string): void {
    this.selecionadoId.set(id);
    this.resumoControl.setValue('');
    this.desfechoControl.setValue('');
    this.canalControl.setValue('whatsapp');
    this.encaminharControl.setValue('');
    this.preencheMensagemSugerida(id);
  }

  fecharFicha(): void {
    this.selecionadoId.set(null);
  }

  /** Mensagem viva: primeiro contato leva a programação da semana; retorno é simples e humano. */
  private preencheMensagemSugerida(acolhidoId: string): void {
    const pessoa = this.acolhimento.acolhidoPorId(acolhidoId);
    if (!pessoa) return;
    const primeiroNome = pessoa.nome.split(' ')[0];
    const jaContatada = this.acolhimento.contatosDe(acolhidoId).length > 0;
    if (!jaContatada) {
      const programacao = this.programacaoSemana()
        .map(evento => `${DIAS_SEMANA[new Date(`${evento.data}T12:00:00`).getDay()]} ${evento.horario} — ${evento.titulo.toLowerCase()}`)
        .join('; ');
      this.mensagemControl.setValue(
        `Olá, ${primeiroNome}! Aqui é da equipe de acolhimento da igreja. Foi uma alegria receber você no culto — esperamos você de novo. Esta semana: ${programacao || 'a programação segue no ritmo de sempre'}. Qualquer coisa, estou por aqui.`
      );
    } else {
      this.mensagemControl.setValue(`Oi, ${primeiroNome}, tudo bem? Passando para saber como você está — domingo tem culto de novo e será uma alegria ver você por lá.`);
    }
  }

  copiarMensagem(): void {
    navigator.clipboard?.writeText(this.mensagemControl.value);
    this.feedback.success('Mensagem copiada — cole no WhatsApp ou onde preferir.');
  }

  whatsappUrl(pessoa: PessoaAcolhida): string {
    const digitos = pessoa.telefone.replace(/\D/g, '');
    const mensagem = this.selecionadoId() === pessoa.id && this.mensagemControl.value
      ? this.mensagemControl.value
      : '';
    return `https://wa.me/55${digitos}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ''}`;
  }

  registrarContato(acolhidoId: string): void {
    const desfecho = this.desfechoControl.value;
    if (!desfecho) return;
    this.acolhimento.registrarContato(acolhidoId, {
      canal: this.canalControl.value,
      resumo: this.resumoControl.value,
      desfecho
    });
    this.resumoControl.setValue('');
    this.desfechoControl.setValue('');
    if (desfecho === 'nao-contatar') this.fecharFicha();
  }

  encaminhar(acolhidoId: string): void {
    if (!this.encaminharControl.value) return;
    this.acolhimento.encaminhar(acolhidoId, this.encaminharControl.value);
    this.encaminharControl.setValue('');
  }

  encaminhamentoAtivo(acolhidoId: string): EncaminhamentoAcolhimento | undefined {
    return this.acolhimento.encaminhamentoAtivoDe(acolhidoId);
  }

  sugestaoColetivo(pessoa: PessoaAcolhida): string | null {
    if (!pessoa.faixaEtaria) return null;
    const departamento = SUGESTAO_DEPARTAMENTO[pessoa.faixaEtaria];
    if (!departamento) return null;
    const grupo = this.coletivosDestino().find(item => item.departamentoId === departamento);
    return grupo?.nome ?? null;
  }

  coletivosRedirecionamento(enc: EncaminhamentoAcolhimento) {
    return this.coletivosDestino().filter(grupo => grupo.id !== enc.grupoId);
  }

  abrirDevolucao(enc: EncaminhamentoAcolhimento): void {
    this.devolucaoAlvo.set(enc);
    this.devolucaoControl.setValue('');
    this.devolucaoOpen.set(true);
  }

  devolver(): void {
    const alvo = this.devolucaoAlvo();
    if (!alvo) return;
    this.acolhimento.devolverEncaminhamento(alvo.id, this.devolucaoControl.value);
    this.devolucaoOpen.set(false);
    this.devolucaoAlvo.set(null);
  }

  abrirRedirecionamento(enc: EncaminhamentoAcolhimento): void {
    this.redirecionarAlvo.set(enc);
    this.redirecionarControl.setValue('');
    this.redirecionarOpen.set(true);
  }

  confirmarRedirecionamento(): void {
    const alvo = this.redirecionarAlvo();
    if (!alvo || !this.redirecionarControl.value) return;
    this.acolhimento.redirecionarEncaminhamento(alvo.id, this.redirecionarControl.value);
    this.redirecionarControl.setValue('');
    this.redirecionarOpen.set(false);
    this.redirecionarAlvo.set(null);
  }

  arquivar(): void {
    const pessoa = this.selecionado();
    if (!pessoa) return;
    this.acolhimento.arquivar(pessoa.id, this.arquivarControl.value);
    this.arquivarControl.setValue('');
    this.arquivarOpen.set(false);
    this.fecharFicha();
  }

  abrirAviso(): void {
    const programacao = this.programacaoSemana()
      .map(evento => `${DIAS_SEMANA[new Date(`${evento.data}T12:00:00`).getDay()]} ${evento.horario} — ${evento.titulo.toLowerCase()}`)
      .join('; ');
    this.avisoControl.setValue(`Olá! Passando para lembrar da programação da igreja nesta semana: ${programacao || 'culto no domingo'}. Será uma alegria ter você com a gente.`);
    this.avisoOpen.set(true);
  }

  dispararAviso(): void {
    navigator.clipboard?.writeText(this.avisoControl.value);
    this.acolhimento.registrarDisparoAviso(this.context.unitId(), this.avisoControl.value, this.optIns().length);
    this.avisoOpen.set(false);
  }

  /** Linha do tempo: passagens, contatos, encaminhamentos e kits — o mais recente primeiro. */
  timeline(pessoa: PessoaAcolhida): { chave: string; data: string; texto: string; autor?: string }[] {
    const eventos: { chave: string; data: string; texto: string; autor?: string }[] = pessoa.passagens.map((data, indice) => ({
      chave: `passagem-${indice}-${data}`,
      data,
      texto: indice === 0 ? `Primeira visita — ${COMO_CHEGOU_LABELS[pessoa.comoChegou].toLowerCase()}, registrada por ${pessoa.registradoPor}` : 'Voltou ao culto — passagem unida pelo telefone'
    }));
    for (const contato of this.acolhimento.contatosDe(pessoa.id)) {
      eventos.push({
        chave: contato.id,
        data: contato.data,
        texto: `${contato.resumo} (${DESFECHO_CONTATO_LABELS[contato.desfecho].toLowerCase()}, por ${contato.canal === 'whatsapp' ? 'WhatsApp' : contato.canal === 'ligacao' ? 'ligação' : contato.canal})`,
        autor: contato.autor
      });
    }
    for (const enc of this.acolhimento.encaminhamentos().filter(item => item.acolhidoId === pessoa.id)) {
      eventos.push({ chave: `${enc.id}-proposta`, data: enc.propostoEm, texto: `Encaminhada a ${this.nomeGrupo(enc.grupoId).toLowerCase()}`, autor: enc.propostoPor });
      if (enc.status === 'aceito' && enc.respostaEm) eventos.push({ chave: `${enc.id}-aceite`, data: enc.respostaEm, texto: `Líder aceitou o encaminhamento — o cuidado passa a ser dele` });
      if (enc.status === 'devolvido' && enc.respostaEm) eventos.push({ chave: `${enc.id}-devolucao`, data: enc.respostaEm, texto: `Encaminhamento devolvido: "${enc.motivoDevolucao}"` });
      if (enc.integradoEm) eventos.push({ chave: `${enc.id}-integracao`, data: enc.integradoEm, texto: 'Integração confirmada — acompanhamento do acolhimento concluído' });
    }
    if (pessoa.kitBoasVindasEntregueEm) eventos.push({ chave: 'kit-bv', data: pessoa.kitBoasVindasEntregueEm, texto: 'Recebeu o kit de boas-vindas' });
    if (pessoa.kitConvertidoEntregueEm) eventos.push({ chave: 'kit-nc', data: pessoa.kitConvertidoEntregueEm, texto: 'Recebeu o kit de novo convertido' });
    if (pessoa.encerradoEm) eventos.push({ chave: 'encerramento', data: pessoa.encerradoEm, texto: pessoa.situacao === 'encerrado-pedido' ? 'Pediu para não ser contatada — acompanhamento encerrado' : 'Acompanhamento arquivado pelo coordenador' });
    return eventos.sort((a, b) => b.data.localeCompare(a.data));
  }
}
