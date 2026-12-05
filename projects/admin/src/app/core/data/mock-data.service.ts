import { Injectable, computed, inject, signal } from '@angular/core';
import { AccessGrant, AuditEvent, DEPARTMENTS, DOCUMENTAL_REQUEST_TYPES, DocumentItem, EventItem, GroupItem, Nomeacao, NoticeItem, Participacao, Person, PrestacaoContas, RequestItem, RolMovement, ScaleItem, SimulacaoMode, TransactionItem, UNITS } from '../models';
import { AppContextService } from '../context/app-context.service';
import { FeedbackService } from '../feedback/feedback.service';
import { GestaoBaseRepository } from './gestao-base.repository';
import { PessoasRepository } from './pessoas.repository';
import { SolicitacoesRepository } from './solicitacoes.repository';
import { DocumentosRepository } from './documentos.repository';
import { AgendaRepository } from './agenda.repository';
import { GruposRepository } from './grupos.repository';
import { EscalasRepository } from './escalas.repository';
import { AvisosRepository } from './avisos.repository';
import { TesourariaRepository } from './tesouraria.repository';
import { AcessosRepository } from './acessos.repository';
import { Capability } from '../models';
import { MOCK_TODAY as TODAY } from '../clock';
import { isRolUnit as unitIsRol, isSelfOrAncestor, subtreeIds } from '../estrutura/unit-hierarchy';

const PEOPLE_SEED: Person[] = [
  { id: 'P-0001', nome: 'Maria Fernanda Ribeiro', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', cpf: '11144477735', telefone: '(11) 90000-0001', formaAdmissao: 'carta', dataAdmissao: '2024-03-17', nascimento: '1988-04-12', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-28' },
  { id: 'P-0002', nome: 'João Pedro Santos', unidadeId: 'cong-esperanca', papel: 'Auxiliar', vinculo: 'membro', situacao: 'em-revisao', cpf: '67890123469', telefone: '(11) 90000-0002', formaAdmissao: 'batismo', dataAdmissao: '2019-08-11', codigoLegado: 'ADB-208', atualizadoEm: '2026-11-25' },
  { id: 'P-0003', nome: 'Ana Beatriz Souza', unidadeId: 'sede', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', cpf: '23456789092', telefone: '(11) 90000-0003', formaAdmissao: 'aclamacao', dataAdmissao: '2018-02-04', codigoLegado: 'ADB-011', atualizadoEm: '2026-11-20' },
  { id: 'P-0004', nome: 'Pedro Henrique Lima', unidadeId: 'cong-horebe', papel: 'Professor', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0004', formaAdmissao: 'batismo', dataAdmissao: '2020-09-06', codigoLegado: 'ADB-317', atualizadoEm: '2026-11-18' },
  { id: 'P-0005', nome: 'Luiza Fernandes Costa', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'afastado', cpf: '01234567890', telefone: '(11) 90000-0005', formaAdmissao: 'carta', dataAdmissao: '2022-05-22', codigoLegado: 'ADB-411', atualizadoEm: '2026-10-31' },
  { id: 'P-0006', nome: 'Carlos Eduardo Rocha', unidadeId: 'cong-nova', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0006', formaAdmissao: 'batismo', dataAdmissao: '2017-11-19', codigoLegado: 'ADB-090', atualizadoEm: '2026-11-27' },
  { id: 'P-0007', nome: 'Rute Almeida Nogueira', unidadeId: 'cong-betel', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0007', dataAdmissao: '2025-01-12', atualizadoEm: '2026-11-29' },
  { id: 'P-0008', nome: 'Tiago Henrique Ferreira', unidadeId: 'cong-betel', papel: 'Auxiliar', vinculo: 'membro', situacao: 'ativo', cpf: '78901234505', telefone: '(11) 90000-0008', formaAdmissao: 'batismo', dataAdmissao: '2021-07-18', codigoLegado: 'ADB-377', atualizadoEm: '2026-11-26' },
  { id: 'P-0009', nome: 'Beatriz Cardoso Pires', unidadeId: 'sede', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0009', formaAdmissao: 'carta', dataAdmissao: '2023-10-01', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-24' },
  { id: 'P-0010', nome: 'Marcos Vinícius Teles', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'candidato-batismo', situacao: 'ativo', cpf: '90123456770', telefone: '(11) 90000-0010', dataAdmissao: '2026-08-30', responsavelNome: 'Célia Regina Teles', atualizadoEm: '2026-12-01' },
  { id: 'P-0011', nome: 'Maria Fernanda Ribeiro', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', cpf: '22255588846', telefone: '(11) 90000-0011', formaAdmissao: 'batismo', dataAdmissao: '2016-05-08', nascimento: '1974-10-02', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-30' },
  { id: 'P-0012', nome: 'Cícero Botelho Reis', unidadeId: 'sede', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', cpf: '12345678909', telefone: '(11) 90000-0012', formaAdmissao: 'batismo', dataAdmissao: '2010-02-14', atualizadoEm: '2026-11-30' },
  { id: 'P-0013', nome: 'Débora Lins Freire', unidadeId: 'sede-norte', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', cpf: '34567890175', telefone: '(11) 90000-0013', formaAdmissao: 'aclamacao', dataAdmissao: '2015-06-21', atualizadoEm: '2026-11-30' },
  { id: 'P-0014', nome: 'Sônia Regina Batista', unidadeId: 'cong-esperanca', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', cpf: '45678901249', telefone: '(11) 90000-0014', formaAdmissao: 'carta', dataAdmissao: '2019-04-07', atualizadoEm: '2026-11-30' },
  { id: 'P-0015', nome: 'Daniel Moraes', unidadeId: 'cong-esperanca', papel: 'Presbítero', vinculo: 'membro', situacao: 'ativo', cpf: '56789012303', telefone: '(11) 90000-0015', formaAdmissao: 'batismo', dataAdmissao: '2008-09-15', atualizadoEm: '2026-11-30' },
  { id: 'P-0016', nome: 'Solange Aparecida Diniz', unidadeId: 'cong-betel', papel: 'Auxiliar', vinculo: 'membro', situacao: 'ativo', cpf: '89012345642', telefone: '(11) 90000-0016', formaAdmissao: 'batismo', dataAdmissao: '2021-03-28', atualizadoEm: '2026-11-30' },
  // Lideranças e participantes dos grupos congregacionais — Igreja Esperança
  { id: 'P-0017', nome: 'Rafael Costa Almeida', unidadeId: 'cong-esperanca', papel: 'Auxiliar', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0017', formaAdmissao: 'batismo', dataAdmissao: '2018-05-20', nascimento: '1996-02-11', atualizadoEm: '2026-11-30' },
  { id: 'P-0018', nome: 'Priscila Nunes Valério', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0018', formaAdmissao: 'batismo', dataAdmissao: '2020-02-09', nascimento: '1998-07-25', atualizadoEm: '2026-11-30' },
  { id: 'P-0019', nome: 'Gabriel Santana Pires', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0019', formaAdmissao: 'batismo', dataAdmissao: '2021-09-05', nascimento: '1999-01-30', atualizadoEm: '2026-11-30' },
  { id: 'P-0020', nome: 'Larissa Monteiro Rezende', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0020', dataAdmissao: '2023-04-16', nascimento: '2001-11-08', atualizadoEm: '2026-11-30' },
  { id: 'P-0021', nome: 'Eunice Barbosa Cavalcante', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0021', formaAdmissao: 'carta', dataAdmissao: '2015-08-23', nascimento: '1972-05-14', atualizadoEm: '2026-11-30' },
  { id: 'P-0022', nome: 'Raquel Domingues Pinto', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0022', formaAdmissao: 'batismo', dataAdmissao: '2017-06-11', nascimento: '1980-09-03', atualizadoEm: '2026-11-30' },
  { id: 'P-0023', nome: 'Andréia Cristina Melo', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0023', formaAdmissao: 'batismo', dataAdmissao: '2014-10-26', nascimento: '1979-12-19', atualizadoEm: '2026-11-30' },
  { id: 'P-0024', nome: 'Jéssica Ribeiro Coutinho', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0024', formaAdmissao: 'batismo', dataAdmissao: '2022-01-30', nascimento: '2000-03-22', atualizadoEm: '2026-11-30' },
  { id: 'P-0025', nome: 'Patrícia Gomes Farias', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0025', formaAdmissao: 'carta', dataAdmissao: '2016-11-13', nascimento: '1985-06-07', atualizadoEm: '2026-11-30' },
  { id: 'P-0026', nome: 'Renata Souza Leitão', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0026', dataAdmissao: '2024-02-18', nascimento: '1993-08-15', atualizadoEm: '2026-11-30' },
  { id: 'P-0027', nome: 'Vitor Hugo Almeida Prado', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0027', formaAdmissao: 'batismo', dataAdmissao: '2023-07-02', nascimento: '2002-04-27', atualizadoEm: '2026-11-30' },
  { id: 'P-0028', nome: 'Camila Duarte Serrano', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0028', dataAdmissao: '2024-09-08', nascimento: '2003-10-31', atualizadoEm: '2026-11-30' },
  { id: 'P-0029', nome: 'Igor Nascimento Rios', unidadeId: 'cong-esperanca', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0029', formaAdmissao: 'batismo', dataAdmissao: '2025-03-16', nascimento: '2004-01-19', atualizadoEm: '2026-11-30' },
  // Lideranças de outras igrejas do setor
  { id: 'P-0030', nome: 'Marta Silveira Campos', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0030', formaAdmissao: 'batismo', dataAdmissao: '2012-07-15', nascimento: '1968-02-28', atualizadoEm: '2026-11-30' },
  { id: 'P-0031', nome: 'Anderson Luiz Barbosa', unidadeId: 'cong-horebe', papel: 'Auxiliar', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0031', formaAdmissao: 'batismo', dataAdmissao: '2011-04-03', nascimento: '1983-12-05', atualizadoEm: '2026-11-30' },
  { id: 'P-0032', nome: 'Felipe Arruda Vasques', unidadeId: 'sede-norte', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0032', formaAdmissao: 'batismo', dataAdmissao: '2019-10-20', nascimento: '1995-05-09', atualizadoEm: '2026-11-30' },
  { id: 'P-0033', nome: 'Natália Regina Cury', unidadeId: 'sede-norte', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0033', formaAdmissao: 'carta', dataAdmissao: '2021-08-29', nascimento: '1997-09-17', atualizadoEm: '2026-11-30' },
  { id: 'P-0034', nome: 'Cristina Alves Barboza', unidadeId: 'cong-betel', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0034', formaAdmissao: 'batismo', dataAdmissao: '2018-12-02', nascimento: '1987-03-11', atualizadoEm: '2026-11-30' }
];

const REQUESTS_SEED: RequestItem[] = [
  { id: 'S-1042', tipo: 'Carta de transferência', pessoaId: 'P-0001', pessoa: 'Maria Fernanda Ribeiro', unidadeId: 'cong-esperanca', destinoId: 'cong-horebe', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-11-29', detalhe: 'Transferência entre igrejas; primeiro aprova a origem, depois o destino confirma recebimento.' },
  { id: 'S-1043', tipo: 'Declaração de vínculo', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', unidadeId: 'cong-esperanca', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-11-30', detalhe: 'Declaração com conferência cadastral pendente.' },
  { id: 'S-1041', tipo: 'Carta de recomendação', pessoaId: 'P-0009', pessoa: 'Beatriz Cardoso Pires', unidadeId: 'sede', status: 'aprovada', etapa: 'concluida', abertura: '2026-11-27', detalhe: 'Recomendação emitida pela secretaria autorizada.' },
  { id: 'S-1044', tipo: 'Carta de mudança', pessoaId: 'P-0004', pessoa: 'Pedro Henrique Lima', unidadeId: 'cong-horebe', destinoId: 'cong-nova', status: 'devolvida', etapa: 'triagem-origem', abertura: '2026-11-26', detalhe: 'Mudança para outro setor.', devolucao: 'Falta confirmação do endereço.' },
  { id: 'S-1045', tipo: 'Ata de batismo', pessoaId: 'P-0010', pessoa: 'Marcos Vinícius Teles', unidadeId: 'cong-esperanca', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-12-01', detalhe: 'Batismo aguardando conferência antes do ingresso no rol.' }
];

const DOCUMENTS_SEED: DocumentItem[] = [
  { id: 'D-201', tipo: 'Carta de recomendação', referenciaId: 'P-0009', referencia: 'Beatriz Cardoso Pires', unidadeId: 'sede', status: 'emitido', data: '2026-11-27', numero: 'CR-2026/0007', autoridadeEmissora: 'Secretaria principal', modeloVersao: 'v1', emitidoEm: '2026-11-27', validade: '2027-02-27' },
  { id: 'D-202', tipo: 'Declaração de vínculo', referenciaId: 'P-0002', referencia: 'João Pedro Santos', solicitacaoId: 'S-1043', unidadeId: 'cong-esperanca', status: 'pendente', data: '2026-11-30', autoridadeEmissora: 'Secretaria setorial', modeloVersao: 'v1' },
  { id: 'D-203', tipo: 'Modelo de ata de batismo', referencia: 'Modelo institucional', unidadeId: 'ministerio', status: 'modelo', data: '2026-11-01', modeloVersao: 'v2' },
  { id: 'D-204', tipo: 'Carta de transferência', referenciaId: 'P-0001', referencia: 'Maria Fernanda Ribeiro', solicitacaoId: 'S-1042', unidadeId: 'cong-esperanca', status: 'pendente', data: '2026-11-29', autoridadeEmissora: 'Secretaria setorial', modeloVersao: 'v1' }
];

const EVENTS_SEED: EventItem[] = [
  { id: 'E-01', titulo: 'Culto de celebração', unidadeId: 'sede', data: '2026-12-06', horario: '18:00', horarioFim: '20:00', local: 'Sede do Ministério', publico: 'Geral', status: 'agendado' },
  { id: 'E-02', titulo: 'Escola bíblica dominical', unidadeId: 'cong-esperanca', departamentoId: 'dep-ensino', data: '2026-12-06', horario: '09:00', horarioFim: '10:30', local: 'Igreja Esperança', publico: 'Geral', status: 'agendado' },
  { id: 'E-03', titulo: 'Culto de doutrina', unidadeId: 'cong-nova', data: '2026-12-09', horario: '19:30', horarioFim: '21:00', local: 'Igreja Nova Aliança', publico: 'Geral', status: 'agendado' },
  { id: 'E-04', titulo: 'Reunião de líderes do setor', unidadeId: 'setor-norte', anfitriaoUnidadeId: 'sede-norte', data: '2026-12-08', horario: '19:30', horarioFim: '21:00', local: 'Sede Setorial Norte', publico: 'Liderança', status: 'agendado' },
  { id: 'E-05', titulo: 'Ensaio do coral', unidadeId: 'cong-horebe', departamentoId: 'dep-coral', data: '2026-12-10', horario: '20:00', horarioFim: '21:30', local: 'Igreja Monte Horebe', publico: 'Equipe', status: 'agendado' },
  { id: 'E-06', titulo: 'Círculo de oração', unidadeId: 'cong-betel', departamentoId: 'dep-oracao', data: '2026-12-11', horario: '14:00', horarioFim: '16:00', local: 'Igreja Betel', publico: 'Departamento', status: 'agendado' },
  { id: 'E-07', titulo: 'Culto de jovens', unidadeId: 'sede-norte', data: '2026-12-12', horario: '19:30', horarioFim: '21:30', local: 'Sede Setorial Norte', publico: 'Jovens', status: 'agendado' },
  { id: 'E-08', titulo: 'Culto evangelístico', unidadeId: 'cong-esperanca', data: '2026-12-13', horario: '18:00', horarioFim: '20:00', local: 'Igreja Esperança', publico: 'Geral', status: 'agendado' },
  { id: 'E-09', titulo: 'Santa ceia', unidadeId: 'sede', data: '2026-12-14', horario: '18:00', horarioFim: '20:30', local: 'Sede do Ministério', publico: 'Membros', status: 'agendado' },
  { id: 'E-10', titulo: 'Vigília da família', unidadeId: 'cong-horebe', data: '2026-12-19', dataFim: '2026-12-20', horario: '22:00', horarioFim: '02:00', local: 'Igreja Monte Horebe', publico: 'Geral', status: 'agendado' },
  // Cultos de domingo da Igreja Esperança — os grupos se alternam cantando
  { id: 'E-21', titulo: 'Culto de celebração', unidadeId: 'cong-esperanca', data: '2026-12-06', horario: '18:00', horarioFim: '20:00', local: 'Igreja Esperança', publico: 'Geral', status: 'agendado' },
  { id: 'E-22', titulo: 'Ensaio do grupo de jovens', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-10', horario: '20:00', horarioFim: '21:30', local: 'Igreja Esperança', publico: 'Equipe', status: 'agendado' },
  { id: 'E-23', titulo: 'Culto de celebração', unidadeId: 'cong-esperanca', data: '2026-12-20', horario: '18:00', horarioFim: '20:00', local: 'Igreja Esperança', publico: 'Geral', status: 'agendado' },
  { id: 'E-24', titulo: 'Culto de celebração', unidadeId: 'cong-esperanca', data: '2026-12-27', horario: '18:00', horarioFim: '20:00', local: 'Igreja Esperança', publico: 'Geral', status: 'agendado' },
  { id: 'E-25', titulo: 'Ensaio do grupo de senhoras', unidadeId: 'cong-esperanca', departamentoId: 'dep-senhoras', data: '2026-12-17', horario: '19:30', horarioFim: '21:00', local: 'Igreja Esperança', publico: 'Equipe', status: 'agendado' },
  // Congressos anuais — data definida pela Sede Setorial para não colidir entre igrejas do setor
  { id: 'E-26', titulo: 'Congresso de jovens — "Geração eleita"', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2027-02-19', dataFim: '2027-02-21', horario: '19:30', horarioFim: '22:00', local: 'Igreja Esperança', publico: 'Jovens e convidados', status: 'agendado' },
  { id: 'E-27', titulo: 'Congresso de senhoras', unidadeId: 'cong-horebe', departamentoId: 'dep-senhoras', data: '2027-03-05', dataFim: '2027-03-07', horario: '19:30', horarioFim: '22:00', local: 'Igreja Monte Horebe', publico: 'Geral', status: 'agendado' }
];

/**
 * Grupos congregacionais fictícios. A distribuição varia por igreja de propósito:
 * a Igreja Esperança não tem grupo de homens nem coral; Monte Horebe não tem
 * jovens nem adolescentes, mas tem coral; Betel tem apenas senhoras e crianças.
 * Nem toda igreja tem todos os grupos — e isso não é erro de cadastro.
 */
const GROUPS_SEED: GroupItem[] = [
  // Igreja Esperança — senhoras, jovens, adolescentes e crianças
  { id: 'G-10', nome: 'Grupo de senhoras', departamentoId: 'dep-senhoras', unidadeId: 'cong-esperanca', lideres: ['Eunice Barbosa Cavalcante', 'Raquel Domingues Pinto'], regentes: ['Andréia Cristina Melo'], dia: 'domingo' },
  { id: 'G-11', nome: 'Grupo de jovens', departamentoId: 'dep-jovens', unidadeId: 'cong-esperanca', lideres: ['Rafael Costa Almeida', 'Priscila Nunes Valério'], regentes: ['Gabriel Santana Pires', 'Larissa Monteiro Rezende'], dia: 'quinta' },
  { id: 'G-12', nome: 'Grupo de adolescentes', departamentoId: 'dep-adolescentes', unidadeId: 'cong-esperanca', lideres: ['Jéssica Ribeiro Coutinho'], regentes: ['Vitor Hugo Almeida Prado'], dia: 'sábado' },
  { id: 'G-13', nome: 'Grupo de crianças', departamentoId: 'dep-criancas', unidadeId: 'cong-esperanca', lideres: ['Patrícia Gomes Farias', 'Renata Souza Leitão'], regentes: ['Patrícia Gomes Farias'], dia: 'domingo' },
  { id: 'G-01', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'cong-esperanca', lideres: ['Daniel Moraes'], regentes: [], dia: 'domingo' },
  { id: 'G-04', nome: 'EBD — classe de jovens', departamentoId: 'dep-ensino', unidadeId: 'cong-esperanca', lideres: ['João Pedro Santos'], regentes: [], dia: 'domingo' },
  // Igreja Monte Horebe — senhoras, homens e coral
  { id: 'G-20', nome: 'Grupo de senhoras', departamentoId: 'dep-senhoras', unidadeId: 'cong-horebe', lideres: ['Marta Silveira Campos'], regentes: ['Maria Fernanda Ribeiro'], dia: 'domingo' },
  { id: 'G-21', nome: 'Grupo de homens', departamentoId: 'dep-homens', unidadeId: 'cong-horebe', lideres: ['Pedro Henrique Lima'], regentes: ['Anderson Luiz Barbosa'], dia: 'sábado' },
  { id: 'G-22', nome: 'Coral', departamentoId: 'dep-coral', unidadeId: 'cong-horebe', lideres: ['Maria Fernanda Ribeiro'], regentes: ['Anderson Luiz Barbosa'], dia: 'quinta' },
  // Igreja Betel — apenas senhoras e crianças
  { id: 'G-30', nome: 'Grupo de senhoras', departamentoId: 'dep-senhoras', unidadeId: 'cong-betel', lideres: ['Solange Aparecida Diniz'], regentes: ['Cristina Alves Barboza'], dia: 'domingo' },
  { id: 'G-31', nome: 'Grupo de crianças', departamentoId: 'dep-criancas', unidadeId: 'cong-betel', lideres: ['Rute Almeida Nogueira'], regentes: ['Cristina Alves Barboza'], dia: 'domingo' },
  { id: 'G-32', nome: 'Círculo de oração', departamentoId: 'dep-oracao', unidadeId: 'cong-betel', lideres: ['Tiago Henrique Ferreira'], regentes: [], dia: 'sexta' },
  // Sede Setorial Norte — jovens
  { id: 'G-40', nome: 'Grupo de jovens', departamentoId: 'dep-jovens', unidadeId: 'sede-norte', lideres: ['Felipe Arruda Vasques'], regentes: ['Natália Regina Cury'], dia: 'sábado' },
  // Sede do Ministério — ação social
  { id: 'G-05', nome: 'Equipe de ação social', departamentoId: 'dep-social', unidadeId: 'sede', lideres: ['Beatriz Cardoso Pires'], regentes: [], dia: 'sábado' }
];

const SCALES_SEED: ScaleItem[] = [
  // Ensino
  { id: 'ES-901', eventoId: 'E-02', evento: 'Escola bíblica dominical', funcao: 'Professor', pessoaId: 'P-0015', pessoa: 'Daniel Moraes', unidadeId: 'cong-esperanca', departamentoId: 'dep-ensino', data: '2026-12-06', status: 'confirmada', publicada: true },
  // Jovens cantam no culto de 06/12 — regente confirmado, uma vocal pendente
  { id: 'ES-910', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-06', status: 'confirmada', publicada: true },
  { id: 'ES-911', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-06', status: 'pendente', publicada: true },
  { id: 'ES-912', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0028', pessoa: 'Camila Duarte Serrano', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-06', status: 'confirmada', publicada: true },
  // Ensaio de quinta
  { id: 'ES-913', eventoId: 'E-22', evento: 'Ensaio do grupo de jovens', funcao: 'Regente', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-10', status: 'pendente', publicada: true },
  // Culto evangelístico 13/12 — regente titular substituído
  { id: 'ES-914', eventoId: 'E-08', evento: 'Culto evangelístico', funcao: 'Regente', pessoaId: 'P-0027', pessoa: 'Vitor Hugo Almeida Prado', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-13', status: 'substituicao', publicada: true },
  { id: 'ES-915', eventoId: 'E-08', evento: 'Culto evangelístico', funcao: 'Vocal', pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-13', status: 'confirmada', publicada: true },
  { id: 'ES-903', eventoId: 'E-08', evento: 'Culto evangelístico', funcao: 'Portaria', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', unidadeId: 'cong-esperanca', data: '2026-12-13', status: 'substituicao', publicada: true },
  // Senhoras cantam no culto de 20/12
  { id: 'ES-916', eventoId: 'E-23', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0023', pessoa: 'Andréia Cristina Melo', unidadeId: 'cong-esperanca', departamentoId: 'dep-senhoras', data: '2026-12-20', status: 'pendente', publicada: true },
  { id: 'ES-917', eventoId: 'E-23', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0022', pessoa: 'Raquel Domingues Pinto', unidadeId: 'cong-esperanca', departamentoId: 'dep-senhoras', data: '2026-12-20', status: 'pendente', publicada: true },
  // Jovens no culto de 27/12 — escala ainda em rascunho, cabe ao líder publicar
  { id: 'ES-918', eventoId: 'E-24', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-27', status: 'pendente', publicada: false },
  { id: 'ES-919', eventoId: 'E-24', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0028', pessoa: 'Camila Duarte Serrano', unidadeId: 'cong-esperanca', departamentoId: 'dep-jovens', data: '2026-12-27', status: 'pendente', publicada: false },
  // Outras igrejas
  { id: 'ES-902', eventoId: 'E-05', evento: 'Ensaio do coral', funcao: 'Regente', pessoaId: 'P-0031', pessoa: 'Anderson Luiz Barbosa', unidadeId: 'cong-horebe', departamentoId: 'dep-coral', data: '2026-12-10', status: 'pendente', publicada: true },
  { id: 'ES-904', eventoId: 'E-06', evento: 'Círculo de oração', funcao: 'Coordenação', pessoaId: 'P-0008', pessoa: 'Tiago Henrique Ferreira', unidadeId: 'cong-betel', departamentoId: 'dep-oracao', data: '2026-12-11', status: 'pendente', publicada: true },
  { id: 'ES-905', eventoId: 'E-04', evento: 'Reunião de líderes do setor', funcao: 'Secretaria de apoio', pessoaId: 'P-0009', pessoa: 'Beatriz Cardoso Pires', unidadeId: 'sede-norte', departamentoId: 'dep-ensino', data: '2026-12-08', status: 'pendente', publicada: false },
  { id: 'ES-906', eventoId: 'E-01', evento: 'Culto de celebração', funcao: 'Recepção', pessoaId: 'P-0012', pessoa: 'Cícero Botelho Reis', unidadeId: 'sede', data: '2026-12-06', status: 'confirmada', publicada: true }
];

const NOTICES_SEED: NoticeItem[] = [
  { id: 'A-01', titulo: 'Ensaio geral', audiencia: 'Departamento', departamentoId: 'dep-coral', unidadeId: 'cong-horebe', data: '2026-12-02', ciencia: 64 },
  { id: 'A-10', titulo: 'Levantamento de fundos — Congresso de jovens 2027', audiencia: 'Departamento', departamentoId: 'dep-jovens', unidadeId: 'cong-esperanca', data: '2026-12-03', ciencia: 58 },
  { id: 'A-11', titulo: 'Escala de domingo publicada', audiencia: 'Departamento', departamentoId: 'dep-jovens', unidadeId: 'cong-esperanca', data: '2026-12-04', ciencia: 72 },
  { id: 'A-12', titulo: 'Datas dos congressos de 2027 definidas pela Sede Setorial', audiencia: 'Liderança', unidadeId: 'setor-norte', data: '2026-12-01', ciencia: 45 },
  { id: 'A-02', titulo: 'Reunião de secretarias', audiencia: 'Liderança', unidadeId: 'setor-norte', data: '2026-12-01', ciencia: 41 },
  { id: 'A-03', titulo: 'Campanha social', audiencia: 'Toda a igreja', departamentoId: 'dep-social', unidadeId: 'ministerio', data: '2026-11-30', ciencia: 28 },
  { id: 'A-13', titulo: 'Reunião de regentes — repertório do trimestre', audiencia: 'Regentes', unidadeId: 'cong-esperanca', data: '2026-12-02', ciencia: 33 },
  { id: 'A-14', titulo: 'Chá de senhoras — inscrições abertas', audiencia: 'Grupos específicos', grupoIds: ['G-10'], unidadeId: 'cong-esperanca', data: '2026-12-03', ciencia: 49 },
  { id: 'A-15', titulo: 'Vigília de jovens — confirmação de participação', audiencia: 'Grupos específicos', grupoIds: ['G-11'], unidadeId: 'cong-esperanca', data: '2026-12-04', ciencia: 61 }
];

const TRANSACTIONS_SEED: TransactionItem[] = [
  { id: 'L-501', descricao: 'Contribuição — culto de domingo', unidadeId: 'cong-esperanca', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 125000, data: '2026-11-30', status: 'conciliado' },
  { id: 'L-502', descricao: 'Oferta — ação social', unidadeId: 'sede', categoria: 'Ofertas destinadas', tipo: 'entrada', valorCentavos: 86000, data: '2026-11-30', status: 'pendente' },
  { id: 'L-503', descricao: 'Conta de energia', unidadeId: 'cong-horebe', categoria: 'Utilidades', tipo: 'saida', valorCentavos: 42050, data: '2026-11-29', status: 'conciliado' },
  { id: 'L-504', descricao: 'Material da EBD', unidadeId: 'cong-esperanca', categoria: 'Ensino', tipo: 'saida', valorCentavos: 31890, data: '2026-11-28', status: 'pendente' },
  { id: 'L-505', descricao: 'Repasse recebido da Sede Setorial', unidadeId: 'cong-esperanca', categoria: 'Repasse interno', tipo: 'entrada', valorCentavos: 75000, data: '2026-11-27', status: 'conciliado', movimentoInterno: true, parLancamentoId: 'L-506' },
  { id: 'L-506', descricao: 'Repasse enviado à Igreja Esperança', unidadeId: 'sede-norte', categoria: 'Repasse interno', tipo: 'saida', valorCentavos: 75000, data: '2026-11-27', status: 'conciliado', movimentoInterno: true, parLancamentoId: 'L-505' },
  { id: 'L-507', descricao: 'Contribuição — Nova Aliança', unidadeId: 'cong-nova', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 98000, data: '2026-11-30', status: 'pendente' },
  { id: 'L-508', descricao: 'Aluguel do salão', unidadeId: 'cong-betel', categoria: 'Ocupação', tipo: 'saida', valorCentavos: 120000, data: '2026-11-26', status: 'conciliado' }
];

const PRESTACOES_SEED: PrestacaoContas[] = [
  { id: 'PC-01', unidadeId: 'cong-esperanca', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 1, valorEsperadoCentavos: 125000, valorRecebidoCentavos: 125000 },
  { id: 'PC-02', unidadeId: 'cong-horebe', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 0, valorEsperadoCentavos: 90000, valorRecebidoCentavos: 90000 },
  { id: 'PC-03', unidadeId: 'cong-betel', periodo: '2026-11', competencia: '2026-11', status: 'enviada', pendencias: 0, valorEsperadoCentavos: 80000, valorRecebidoCentavos: 80000, fechadaEm: '2026-12-01' },
  { id: 'PC-04', unidadeId: 'sede', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 1, valorEsperadoCentavos: 220000, valorRecebidoCentavos: 220000 },
  { id: 'PC-05', unidadeId: 'cong-nova', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 1, valorEsperadoCentavos: 98000, valorRecebidoCentavos: 98000 },
  { id: 'PC-06', unidadeId: 'sede-norte', periodo: '2026-11', competencia: '2026-11', status: 'aberta', pendencias: 0, valorEsperadoCentavos: 75000, valorRecebidoCentavos: 75000 }
];

const ACCESSES_SEED: AccessGrant[] = [
  { id: 'AC-01', pessoaId: 'P-0003', pessoa: 'Ana Beatriz Souza', papel: 'SECRETARIA', unidadeId: 'ministerio', abrangencia: 'UNIDADE_E_SUBORDINADAS', vigenciaInicio: '2026-01-01', vigenciaFim: '2026-12-31' },
  { id: 'AC-02', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', papel: 'TESOUREIRO', unidadeId: 'cong-esperanca', abrangencia: 'SOMENTE_UNIDADE', vigenciaInicio: '2026-06-01', vigenciaFim: '2027-05-31' },
  { id: 'AC-03', pessoaId: 'P-0004', pessoa: 'Pedro Henrique Lima', papel: 'LIDER', unidadeId: 'sede-norte', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-ensino', vigenciaInicio: '2026-01-01', vigenciaFim: '2026-12-31' },
  { id: 'AC-04', pessoaId: 'P-0007', pessoa: 'Rute Almeida Nogueira', papel: 'LIDER', unidadeId: 'cong-horebe', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-criancas', vigenciaInicio: '2026-03-01', vigenciaFim: '2027-02-28' },
  { id: 'AC-05', pessoaId: 'P-0008', pessoa: 'Tiago Henrique Ferreira', papel: 'LIDER', unidadeId: 'cong-betel', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-oracao', vigenciaInicio: '2026-11-20', vigenciaFim: '2027-11-19' },
  { id: 'AC-06', pessoaId: 'P-0016', pessoa: 'Solange Aparecida Diniz', papel: 'SECRETARIA', unidadeId: 'cong-betel', abrangencia: 'SOMENTE_UNIDADE', vigenciaInicio: '2026-11-25', vigenciaFim: '2027-11-24' },
  { id: 'AC-07', pessoaId: 'P-0017', pessoa: 'Rafael Costa Almeida', papel: 'LIDER', unidadeId: 'cong-esperanca', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-jovens', vigenciaInicio: '2026-03-01', vigenciaFim: '2027-02-28' }
];


/**
 * Vínculos de participação em coletivos (SPEC-F09). A sobreposição é proposital:
 * a mesma pessoa participa de grupo congregacional e de sala de EBD — e as
 * populações de sala e grupo são independentes. Regentes aparecem como
 * participantes com função própria; a liderança em si é nomeação (NOMEACOES_SEED).
 */
const PARTICIPACOES_SEED: Participacao[] = [
  // Igreja Esperança — senhoras
  { id: 'PA-001', pessoaId: 'P-0021', grupoId: 'G-10', funcao: 'participante', inicio: '2024-02-01' },
  { id: 'PA-002', pessoaId: 'P-0022', grupoId: 'G-10', funcao: 'participante', inicio: '2024-02-01' },
  { id: 'PA-003', pessoaId: 'P-0023', grupoId: 'G-10', funcao: 'regente', inicio: '2024-06-01' },
  { id: 'PA-004', pessoaId: 'P-0001', grupoId: 'G-10', funcao: 'participante', inicio: '2024-03-10' },
  { id: 'PA-005', pessoaId: 'P-0025', grupoId: 'G-10', funcao: 'participante', inicio: '2025-01-12' },
  { id: 'PA-006', pessoaId: 'P-0026', grupoId: 'G-10', funcao: 'participante', inicio: '2025-08-03' },
  // Esperança — jovens
  { id: 'PA-007', pessoaId: 'P-0017', grupoId: 'G-11', funcao: 'participante', inicio: '2023-05-01' },
  { id: 'PA-008', pessoaId: 'P-0018', grupoId: 'G-11', funcao: 'participante', inicio: '2023-05-01' },
  { id: 'PA-009', pessoaId: 'P-0019', grupoId: 'G-11', funcao: 'regente', inicio: '2023-09-01' },
  { id: 'PA-010', pessoaId: 'P-0020', grupoId: 'G-11', funcao: 'regente', inicio: '2024-02-01' },
  { id: 'PA-011', pessoaId: 'P-0028', grupoId: 'G-11', funcao: 'participante', inicio: '2024-04-14' },
  { id: 'PA-012', pessoaId: 'P-0029', grupoId: 'G-11', funcao: 'participante', inicio: '2025-02-09' },
  // Esperança — adolescentes
  { id: 'PA-013', pessoaId: 'P-0024', grupoId: 'G-12', funcao: 'participante', inicio: '2024-01-01' },
  { id: 'PA-014', pessoaId: 'P-0027', grupoId: 'G-12', funcao: 'regente', inicio: '2024-05-01' },
  // Esperança — crianças (participantes adultos: equipe)
  { id: 'PA-015', pessoaId: 'P-0025', grupoId: 'G-13', funcao: 'regente', inicio: '2023-03-01' },
  { id: 'PA-016', pessoaId: 'P-0026', grupoId: 'G-13', funcao: 'participante', inicio: '2023-03-01' },
  // Esperança — EBD adultos (matrículas independentes dos grupos)
  { id: 'PA-017', pessoaId: 'P-0015', grupoId: 'G-01', funcao: 'participante', inicio: '2022-01-01' },
  { id: 'PA-018', pessoaId: 'P-0001', grupoId: 'G-01', funcao: 'participante', inicio: '2022-01-01' },
  { id: 'PA-019', pessoaId: 'P-0021', grupoId: 'G-01', funcao: 'participante', inicio: '2023-01-01' },
  { id: 'PA-020', pessoaId: 'P-0010', grupoId: 'G-01', funcao: 'participante', inicio: '2024-01-01' },
  { id: 'PA-021', pessoaId: 'P-0014', grupoId: 'G-01', funcao: 'participante', inicio: '2022-06-01' },
  // Esperança — EBD jovens
  { id: 'PA-022', pessoaId: 'P-0002', grupoId: 'G-04', funcao: 'participante', inicio: '2023-01-01' },
  { id: 'PA-023', pessoaId: 'P-0017', grupoId: 'G-04', funcao: 'participante', inicio: '2023-01-01' },
  { id: 'PA-024', pessoaId: 'P-0018', grupoId: 'G-04', funcao: 'participante', inicio: '2024-01-01' },
  { id: 'PA-025', pessoaId: 'P-0028', grupoId: 'G-04', funcao: 'participante', inicio: '2025-01-01' },
  // Monte Horebe
  { id: 'PA-026', pessoaId: 'P-0030', grupoId: 'G-20', funcao: 'participante', inicio: '2023-01-01' },
  { id: 'PA-027', pessoaId: 'P-0011', grupoId: 'G-20', funcao: 'regente', inicio: '2023-01-01' },
  { id: 'PA-028', pessoaId: 'P-0005', grupoId: 'G-20', funcao: 'participante', inicio: '2024-06-01' },
  { id: 'PA-029', pessoaId: 'P-0004', grupoId: 'G-21', funcao: 'participante', inicio: '2022-01-01' },
  { id: 'PA-030', pessoaId: 'P-0031', grupoId: 'G-21', funcao: 'regente', inicio: '2022-01-01' },
  { id: 'PA-031', pessoaId: 'P-0011', grupoId: 'G-22', funcao: 'participante', inicio: '2022-03-01' },
  { id: 'PA-032', pessoaId: 'P-0031', grupoId: 'G-22', funcao: 'regente', inicio: '2022-03-01' },
  { id: 'PA-033', pessoaId: 'P-0005', grupoId: 'G-22', funcao: 'participante', inicio: '2023-05-01' },
  { id: 'PA-034', pessoaId: 'P-0030', grupoId: 'G-22', funcao: 'participante', inicio: '2024-01-01' },
  // Betel
  { id: 'PA-035', pessoaId: 'P-0016', grupoId: 'G-30', funcao: 'participante', inicio: '2025-01-01' },
  { id: 'PA-036', pessoaId: 'P-0034', grupoId: 'G-30', funcao: 'regente', inicio: '2025-01-01' },
  { id: 'PA-037', pessoaId: 'P-0007', grupoId: 'G-31', funcao: 'participante', inicio: '2024-03-01' },
  { id: 'PA-038', pessoaId: 'P-0034', grupoId: 'G-31', funcao: 'regente', inicio: '2024-03-01' },
  { id: 'PA-039', pessoaId: 'P-0008', grupoId: 'G-32', funcao: 'participante', inicio: '2025-11-01' },
  { id: 'PA-040', pessoaId: 'P-0016', grupoId: 'G-32', funcao: 'participante', inicio: '2025-11-01' },
  // Sede Setorial Norte — a sede também é igreja local: tem seus próprios grupos
  { id: 'PA-041', pessoaId: 'P-0032', grupoId: 'G-40', funcao: 'participante', inicio: '2022-01-01' },
  { id: 'PA-042', pessoaId: 'P-0033', grupoId: 'G-40', funcao: 'regente', inicio: '2022-01-01' },
  { id: 'PA-043', pessoaId: 'P-0013', grupoId: 'G-40', funcao: 'participante', inicio: '2023-06-01' },
  // Sede do Ministério — idem
  { id: 'PA-044', pessoaId: 'P-0009', grupoId: 'G-05', funcao: 'participante', inicio: '2021-01-01' },
  { id: 'PA-045', pessoaId: 'P-0003', grupoId: 'G-05', funcao: 'participante', inicio: '2022-01-01' },
  { id: 'PA-046', pessoaId: 'P-0012', grupoId: 'G-05', funcao: 'participante', inicio: '2023-01-01' }
];

const NOMEACOES_SEED: Nomeacao[] = [
  { id: 'N-001', pessoaId: 'P-0003', pessoa: 'Ana Beatriz Souza', funcao: 'Secretaria local', unidadeId: 'sede', inicio: '2026-01-01', autoridade: 'Dirigente', },
  { id: 'N-002', pessoaId: 'P-0004', pessoa: 'Pedro Henrique Lima', funcao: 'Coordenador setorial de ensino', unidadeId: 'setor-norte', departamentoId: 'dep-ensino', inicio: '2026-01-01', autoridade: 'Pastor setorial' },
  { id: 'N-003', pessoaId: 'P-0007', pessoa: 'Rute Almeida Nogueira', funcao: 'Líder do grupo de crianças', unidadeId: 'cong-betel', departamentoId: 'dep-criancas', inicio: '2026-03-01', autoridade: 'Dirigente', interina: true },
  { id: 'N-004', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', funcao: 'Tesoureiro local', unidadeId: 'cong-esperanca', inicio: '2026-06-01', autoridade: 'Dirigente' }
];

const ROL_SEED: RolMovement[] = [
  { id: 'RM-001', pessoaId: 'P-0001', tipo: 'admissao', paraUnidadeId: 'cong-esperanca', data: '2024-03-17', autoridade: 'Secretaria setorial', observacao: 'Admissão por carta' },
  { id: 'RM-002', pessoaId: 'P-0011', tipo: 'admissao', paraUnidadeId: 'cong-horebe', data: '2016-05-08', autoridade: 'Secretaria local', observacao: 'Homônima com registro separado por ID' }
];

function clone<T>(items: T[]): T[] {
  return items.map(item => ({ ...item }));
}

@Injectable({ providedIn: 'root' })
export class MockDataService implements
  GestaoBaseRepository,
  PessoasRepository,
  SolicitacoesRepository,
  DocumentosRepository,
  AgendaRepository,
  GruposRepository,
  EscalasRepository,
  AvisosRepository,
  TesourariaRepository,
  AcessosRepository {
  private readonly context = inject(AppContextService);
  private readonly feedback = inject(FeedbackService);

  private readonly peopleFixtures = signal(clone(PEOPLE_SEED));
  private readonly requestsFixtures = signal(clone(REQUESTS_SEED));
  private readonly documentsFixtures = signal(clone(DOCUMENTS_SEED));
  private readonly eventsFixtures = signal(clone(EVENTS_SEED));
  private readonly groupsFixtures = signal(clone(GROUPS_SEED));
  private readonly scalesFixtures = signal(clone(SCALES_SEED));
  private readonly noticesFixtures = signal(clone(NOTICES_SEED));
  private readonly transactionsFixtures = signal(clone(TRANSACTIONS_SEED));
  private readonly prestacoesFixtures = signal(clone(PRESTACOES_SEED));
  private readonly accessesFixtures = signal(clone(ACCESSES_SEED));
  private readonly auditFixtures = signal<AuditEvent[]>([]);
  private readonly rolFixtures = signal(clone(ROL_SEED));
  private readonly nomeacoesFixtures = signal(clone(NOMEACOES_SEED));
  private readonly participacoesFixtures = signal(clone(PARTICIPACOES_SEED));

  readonly simulacao = signal<SimulacaoMode>('normal');
  readonly carregando = signal(false);
  private simulacaoTimer?: ReturnType<typeof setTimeout>;

  private readonly visibleUnitIds = computed(() => subtreeIds(UNITS, this.context.unitId()));

  readonly people = computed(() => this.gate(this.peopleFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly requests = computed(() => this.gate(this.requestsFixtures().filter(item =>
    this.inScope(item.unidadeId) ||
    (item.destinoId !== undefined && item.etapa !== 'triagem-origem' && this.inScope(item.destinoId))
  )));
  readonly documents = computed(() => this.gate(this.documentsFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly events = computed(() => this.gate(this.eventsFixtures().filter(item => this.inDistributionScope(item.unidadeId) && this.inDepartment(item.departamentoId))));
  readonly groups = computed(() => this.gate(this.groupsFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));
  readonly scales = computed(() => this.gate(this.scalesFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));
  readonly notices = computed(() => this.gate(this.noticesFixtures().filter(item => this.inDistributionScope(item.unidadeId) && this.inDepartment(item.departamentoId) && this.inAudience(item))));
  readonly transactions = computed(() => this.gate(this.transactionsFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly accesses = computed(() => this.gate(this.accessesFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly prestacoes = computed(() => this.gate(this.prestacoesFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly auditTrail = computed(() => this.auditFixtures());
  readonly rolMovements = computed(() => this.gate(this.rolFixtures().filter(item =>
    (!item.deUnidadeId && !item.paraUnidadeId) ||
    this.inScope(item.deUnidadeId ?? '') ||
    this.inScope(item.paraUnidadeId ?? '')
  )));
  readonly nomeacoes = computed(() => this.gate(this.nomeacoesFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));
  readonly participacoes = computed(() => this.gate(this.participacoesFixtures().filter(item => {
    const grupo = this.groupsFixtures().find(g => g.id === item.grupoId);
    return grupo !== undefined && !item.fim && this.inScope(grupo.unidadeId) && this.inDepartmentalWork(grupo.departamentoId);
  })));

  readonly pendingCount = computed(() => this.requests().filter(r => r.status === 'pendente').length);
  readonly lastMutation = signal('');

  setSimulacao(modo: SimulacaoMode): void {
    this.simulacao.set(modo);
    clearTimeout(this.simulacaoTimer);
    if (modo === 'lento') {
      this.carregando.set(true);
      this.simulacaoTimer = setTimeout(() => this.carregando.set(false), 1400);
    } else {
      this.carregando.set(false);
    }
  }

  unitName(id: string): string {
    return UNITS.find(unit => unit.id === id)?.nome ?? id;
  }


  departmentName(id?: string): string {
    if (!id) return 'Geral';
    return DEPARTMENTS.find(dep => dep.id === id)?.nome ?? id;
  }

  createPerson(input: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'> & Partial<Pick<Person, 'vinculo' | 'formaAdmissao' | 'dataAdmissao' | 'codigoLegado' | 'cpf'>>): string | undefined {
    if (this.fail('createPerson') || !this.requireScope(input.unidadeId, 'cadastrar pessoas')) return undefined;
    if (!this.isRolUnit(input.unidadeId)) {
      this.feedback.error('Pessoas com vínculo de rol só podem ser cadastradas em igreja com rol próprio, não em agrupamento administrativo ou ponto de pregação.');
      return undefined;
    }
    const id = this.nextId(this.peopleFixtures(), 'P', 4);
    this.peopleFixtures.update(items => [...items, {
      ...input,
      id,
      vinculo: input.vinculo ?? 'membro',
      situacao: 'ativo',
      atualizadoEm: TODAY
    }]);
    this.rolFixtures.update(items => [...items, { id: this.nextId(items, 'RM', 3), pessoaId: id, tipo: 'admissao', paraUnidadeId: input.unidadeId, data: input.dataAdmissao ?? TODAY, autoridade: 'Cadastro manual' }]);
    this.notify(`Pessoa cadastrada com o ID ${id}.`);
    return id;
  }

  personById(id: string): Person | undefined {
    return this.peopleFixtures().find(item => item.id === id);
  }

  buscarPessoaPorCpf(cpfDigitos: string): Person | undefined {
    return this.peopleFixtures().find(item => item.cpf === cpfDigitos);
  }

  registrarAuditoria(acao: string, detalhe: string): void {
    this.log(acao, detalhe);
  }

  importPeople(rows: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>[]): void {
    if (this.fail('importPeople')) return;
    if (rows.some(row => !this.inScope(row.unidadeId))) {
      this.feedback.error('A importação contém unidade fora da área de responsabilidade atual e foi recusada por completo.');
      return;
    }
    if (rows.some(row => !this.isRolUnit(row.unidadeId))) {
      this.feedback.error('A importação precisa destinar pessoas a uma igreja com rol próprio.');
      return;
    }
    for (const row of rows) {
      const id = this.nextId(this.peopleFixtures(), 'P', 4);
      this.peopleFixtures.update(items => [...items, { ...row, id, vinculo: 'membro', situacao: 'ativo', atualizadoEm: TODAY }]);
    }
    this.notify(`${rows.length} pessoa(s) importada(s); homônimos permanecem como registros separados por ID.`);
  }

  createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'> & Partial<Pick<EventItem, 'anfitriaoUnidadeId' | 'dataFim' | 'horarioFim' | 'departamentoId'>>): void {
    if (this.fail('createEvent')) return;
    const dataFim = input.dataFim ?? input.data;
    if (input.horarioFim && (dataFim < input.data || (dataFim === input.data && input.horarioFim <= input.horario))) {
      this.feedback.error('Término inválido: use a data final quando o evento atravessar a meia-noite.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'criar eventos') || (input.anfitriaoUnidadeId && !this.requireScope(input.anfitriaoUnidadeId, 'usar unidade anfitriã'))) return;
    const id = this.nextId(this.eventsFixtures(), 'E', 2);
    this.eventsFixtures.update(items => [...items, { ...input, id, anfitriaoUnidadeId: input.anfitriaoUnidadeId ?? input.unidadeId, status: 'agendado' }]);
    this.notify(`Evento ${id} criado e incluído no calendário.`);
  }

  cancelEvent(id: string): void {
    if (this.fail('cancelEvent')) return;
    const event = this.eventsFixtures().find(item => item.id === id);
    if (!event || !this.requireScope(event.unidadeId, 'cancelar este evento')) return;
    this.eventsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'cancelado' } : item));
    this.scalesFixtures.update(items => items.map(item => item.eventoId === id ? { ...item, status: 'cancelada' } : item));
    this.notify(`Evento ${id} cancelado; escalas vinculadas foram marcadas como canceladas.`);
    this.log('Cancelamento de evento', id);
  }

  createRequest(input: Pick<RequestItem, 'tipo' | 'pessoaId' | 'unidadeId' | 'detalhe'> & Partial<Pick<RequestItem, 'destinoId'>>): void {
    if (this.fail('createRequest')) return;
    const person = this.peopleFixtures().find(item => item.id === input.pessoaId);
    if (!person) {
      this.feedback.error('Pessoa não encontrada para a solicitação.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'abrir solicitações')) return;
    if (input.destinoId) {
      const destino = UNITS.find(unit => unit.id === input.destinoId);
      if (!destino || !this.isRolUnit(destino.id)) {
        this.feedback.error('O destino precisa ser uma igreja com rol próprio.');
        return;
      }
    }
    const id = this.nextId(this.requestsFixtures(), 'S', 4);
    this.requestsFixtures.update(items => [{
      ...input,
      id,
      pessoa: person.nome,
      status: 'pendente',
      etapa: 'triagem-origem',
      abertura: TODAY
    }, ...items]);
    this.notify(`Solicitação ${id} aberta na unidade de origem.`);
  }

  approveRequest(id: string): void {
    if (!this.require('solicitacoes:aprovar', 'aprovar solicitações') || this.fail('approveRequest')) return;
    const request = this.requestsFixtures().find(item => item.id === id);
    if (!request) {
      this.feedback.error('Solicitação não encontrada.');
      return;
    }
    if (request.status !== 'pendente') {
      this.feedback.error(`${id} não está pendente; a aprovação foi recusada para evitar duplicidade.`);
      return;
    }
    const transfer = (request.tipo === 'Carta de transferência' || request.tipo === 'Carta de mudança') && request.destinoId;
    const ator = this.context.profile().label;
    const unidadeAtuante = this.context.unitId();

    if (transfer && request.etapa === 'triagem-origem') {
      if (!this.inScope(request.unidadeId)) {
        this.feedback.error('A aprovação da origem precisa ocorrer pela unidade de origem.');
        return;
      }
      this.requestsFixtures.update(items => items.map(item => item.id === id ? {
        ...item,
        etapa: 'aceite-destino',
        origemAprovadaEm: TODAY,
        origemAprovadaPor: ator,
        origemAprovadaUnidadeId: unidadeAtuante
      } : item));
      this.notify(`${id} aprovada pela origem; agora aguarda aceite da unidade de destino.`);
      this.log('Aprovação de origem', `${id}: ${request.pessoa} — ${ator} em ${this.unitName(unidadeAtuante)}; aguardando aceite de ${this.unitName(request.destinoId!)}`);
      return;
    }

    if (transfer && !this.inScope(request.destinoId!)) {
      this.feedback.error('O aceite precisa ocorrer pela unidade de destino.');
      return;
    }
    if (!transfer && !this.inScope(request.unidadeId)) {
      this.feedback.error('Esta solicitação está fora da área de responsabilidade atual.');
      return;
    }

    this.requestsFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'aprovada',
      etapa: 'concluida',
      aceiteEm: transfer ? TODAY : item.aceiteEm,
      aceitePor: transfer ? ator : item.aceitePor,
      aceiteUnidadeId: transfer ? unidadeAtuante : item.aceiteUnidadeId,
      origemAprovadaEm: transfer ? item.origemAprovadaEm : TODAY,
      origemAprovadaPor: transfer ? item.origemAprovadaPor : ator,
      origemAprovadaUnidadeId: transfer ? item.origemAprovadaUnidadeId : unidadeAtuante
    } : item));
    if (transfer) {
      this.peopleFixtures.update(items => items.map(person =>
        person.id === request.pessoaId ? { ...person, unidadeId: request.destinoId!, atualizadoEm: TODAY } : person
      ));
      this.rolFixtures.update(items => [...items, {
        id: this.nextId(items, 'RM', 3),
        pessoaId: request.pessoaId,
        tipo: 'transferencia',
        deUnidadeId: request.unidadeId,
        paraUnidadeId: request.destinoId,
        data: TODAY,
        autoridade: `${ator} — ${this.unitName(unidadeAtuante)}`,
        observacao: `${id}: aceite do destino`
      }]);
      this.log('Transferência de membro', `${request.pessoa} (${request.pessoaId}) transferida de ${this.unitName(request.unidadeId)} para ${this.unitName(request.destinoId!)}`);
    }
    this.issueDocumentFor(this.requestsFixtures().find(item => item.id === id) ?? request);
    this.notify(`Solicitação ${id} aprovada${transfer ? '; vínculo movido somente após aceite do destino' : ''}.`);
    this.log('Aprovação de solicitação', `${id} — ${request.tipo} de ${request.pessoa}`);
  }

  returnRequest(id: string, motivo: string): void {
    if (!this.require('solicitacoes:aprovar', 'devolver solicitações') || this.fail('returnRequest')) return;
    const request = this.requestsFixtures().find(item => item.id === id);
    if (!request || request.status !== 'pendente') {
      this.feedback.error('Somente solicitações pendentes podem ser devolvidas para complementação.');
      return;
    }
    const transfer = (request.tipo === 'Carta de transferência' || request.tipo === 'Carta de mudança') && request.destinoId;
    const custodiaId = transfer && request.etapa === 'aceite-destino' ? request.destinoId! : request.unidadeId;
    if (!this.requireScope(custodiaId, 'devolver esta solicitação')) return;
    this.requestsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'devolvida', etapa: 'triagem-origem', devolucao: motivo } : item));
    this.notify(`${id} devolvida para complementação na origem.`);
    this.log('Devolução de solicitação', `${id} — motivo: ${motivo}`);
  }

  private registrarTrilha(item: import('../models').ScaleItem, entrada: import('../models').ScaleTrilhaItem): import('../models').ScaleTrilhaItem[] {
    return [...(item.trilha ?? []), entrada];
  }

  confirmScale(id: string): void {
    if (this.fail('confirmScale')) return;
    const scale = this.scalesFixtures().find(item => item.id === id);
    if (!scale || !this.requireScope(scale.unidadeId, 'confirmar escalas')) return;
    if (scale.status === 'cancelada' || this.eventsFixtures().find(event => event.id === scale.eventoId)?.status === 'cancelado') {
      this.feedback.error('Escala vinculada a evento cancelado não pode ser confirmada.');
      return;
    }
    this.scalesFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'confirmada',
      trilha: this.registrarTrilha(item, { data: new Date().toISOString().slice(0, 10), tipo: 'confirmacao', paraPessoaId: item.pessoaId, paraPessoa: item.pessoa, autor: 'liderança' }),
    } : item));
    this.notify(`Escala ${id} confirmada.`);
  }

  substituteScale(id: string, substitutoPessoaId: string, motivo?: string): void {
    if (this.fail('substituteScale')) return;
    const scale = this.scalesFixtures().find(item => item.id === id);
    const substitute = this.peopleFixtures().find(person => person.id === substitutoPessoaId);
    if (!substitute) {
      this.feedback.error('Substituto não encontrado.');
      return;
    }
    if (!scale || !this.requireScope(scale.unidadeId, 'substituir escalas')) return;
    if (scale.status === 'cancelada' || this.eventsFixtures().find(event => event.id === scale.eventoId)?.status === 'cancelado') {
      this.feedback.error('Escala vinculada a evento cancelado não pode ser substituída.');
      return;
    }
    this.scalesFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'substituicao',
      pessoaId: substitute.id,
      pessoa: substitute.nome,
      trilha: this.registrarTrilha(item, {
        data: new Date().toISOString().slice(0, 10),
        tipo: 'substituicao',
        dePessoaId: item.pessoaId,
        dePessoa: item.pessoa,
        paraPessoaId: substitute.id,
        paraPessoa: substitute.nome,
        motivo: motivo?.trim() || undefined,
        autor: 'liderança',
      }),
    } : item));
    this.notify(`${id}: ${scale?.pessoa ?? 'participante'} substituído por ${substitute.nome}.`);
  }

  publishScale(id: string): void {
    if (this.fail('publishScale')) return;
    const scale = this.scalesFixtures().find(item => item.id === id);
    if (!scale || !this.requireScope(scale.unidadeId, 'publicar escalas')) return;
    if (scale.status === 'cancelada' || this.eventsFixtures().find(event => event.id === scale.eventoId)?.status === 'cancelado') {
      this.feedback.error('Escala vinculada a evento cancelado não pode ser publicada.');
      return;
    }
    this.scalesFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      publicada: true,
      trilha: this.registrarTrilha(item, { data: new Date().toISOString().slice(0, 10), tipo: 'publicacao', autor: 'liderança' }),
    } : item));
    this.notify(`Escala ${id} publicada; participantes serão notificados.`);
  }

  emitDocument(id: string): void {
    if (!this.require('documentos:emitir', 'emitir documentos') || this.fail('emitDocument')) return;
    const document = this.documentsFixtures().find(item => item.id === id);
    if (!document || !this.requireScope(document.unidadeId, 'emitir este documento')) return;
    const relatedRequest = this.requestBlockingEmission(document);
    if (relatedRequest) {
      this.feedback.error(`Documento vinculado a ${relatedRequest.id}; a emissão depende da aprovação da solicitação, não de emissão direta.`);
      return;
    }
    this.documentsFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'emitido',
      emitidoEm: TODAY,
      numero: item.numero ?? `${item.tipo.slice(0, 2).toUpperCase()}-2026/${item.id.slice(-3)}`,
      autoridadeEmissora: item.autoridadeEmissora ?? this.context.profile().label
    } : item));
    this.notify(`${id} marcado como emitido.`);
  }

  createNotice(input: Pick<NoticeItem, 'titulo' | 'audiencia' | 'unidadeId' | 'data'> & Partial<Pick<NoticeItem, 'departamentoId'>>): void {
    if (this.fail('createNotice') || !this.requireScope(input.unidadeId, 'publicar avisos')) return;
    const id = this.nextId(this.noticesFixtures(), 'A', 2);
    this.noticesFixtures.update(items => [{ id, ...input, ciencia: 0 }, ...items]);
    this.notify(`Aviso ${id} publicado para ${this.unitName(input.unidadeId)} e unidades vinculadas.`);
    this.log('Aviso publicado', `${id}: ${input.titulo} (${input.audiencia})`);
  }

  markNoticeRead(id: string): void {
    if (this.fail('markNoticeRead')) return;
    this.noticesFixtures.update(items => items.map(item => item.id === id ? { ...item, ciencia: Math.min(100, item.ciencia + 9) } : item));
    this.notify(`Ciência registrada em ${id}.`);
  }

  createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valorCentavos'>): void {
    if (!this.require('tesouraria:lancar', 'lançar valores') || this.fail('createTransaction') || !this.requireScope(input.unidadeId, 'lançar valores')) return;
    const id = this.nextId(this.transactionsFixtures(), 'L', 3);
    this.transactionsFixtures.update(items => [...items, { ...input, id, data: TODAY, status: 'pendente' }]);
    this.notify(`Lançamento ${id} criado.`);
  }

  updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valorCentavos'>): void {
    if (!this.require('tesouraria:lancar', 'editar lançamentos') || this.fail('updateTransaction')) return;
    const existing = this.transactionsFixtures().find(item => item.id === id);
    if (!existing || !this.requireScope(existing.unidadeId, 'editar este lançamento')) return;
    if (existing.status === 'estornado') {
      this.feedback.error('Lançamento estornado não pode ser editado; registre um novo lançamento ou estorno compensatório.');
      return;
    }
    if (existing.movimentoInterno) {
      this.feedback.error('Movimento interno não é editado isoladamente; estorne o par vinculado e crie um novo repasse.');
      return;
    }
    this.transactionsFixtures.update(items => items.map(item => item.id === id ? { ...item, ...input } : item));
    this.notify(`Lançamento ${id} atualizado.`);
    this.log('Lançamento editado', `${id}: ${input.descricao}`);
  }

  confirmTransaction(id: string): void {
    if (!this.require('tesouraria:confirmar', 'conciliar lançamentos') || this.fail('confirmTransaction')) return;
    const existing = this.transactionsFixtures().find(item => item.id === id);
    if (!existing || !this.requireScope(existing.unidadeId, 'conciliar este lançamento')) return;
    if (existing.status !== 'pendente') {
      this.feedback.error('Somente lançamentos pendentes podem ser conciliados.');
      return;
    }
    const pair = existing.parLancamentoId ? this.transactionsFixtures().find(item => item.id === existing.parLancamentoId) : undefined;
    if (pair && !this.requireScope(pair.unidadeId, 'conciliar o par interno vinculado')) return;
    this.transactionsFixtures.update(items => items.map(item => item.id === id || item.parLancamentoId === id ? { ...item, status: 'conciliado' } : item));
    this.notify(`Lançamento ${id} conciliado${pair ? '; par interno vinculado também foi conciliado' : ''}.`);
  }

  reverseTransaction(id: string): void {
    if (!this.require('tesouraria:estornar', 'estornar lançamentos') || this.fail('reverseTransaction')) return;
    const tx = this.transactionsFixtures().find(item => item.id === id);
    if (!tx || !this.requireScope(tx.unidadeId, 'estornar este lançamento')) return;
    if (tx.status === 'estornado') {
      this.feedback.error('Este lançamento já está estornado.');
      return;
    }
    const pair = tx.parLancamentoId ? this.transactionsFixtures().find(item => item.id === tx.parLancamentoId) : undefined;
    if (pair && !this.requireScope(pair.unidadeId, 'estornar o par interno vinculado')) return;
    this.transactionsFixtures.update(items => items.map(item => item.id === id || item.parLancamentoId === id ? { ...item, status: 'estornado' } : item));
    this.notify(`Lançamento ${id} estornado; o par interno vinculado também é estornado quando existe.`);
    this.log('Estorno de lançamento', `${id} — ${tx?.descricao ?? 'lançamento'}`);
  }

  createRepasse(input: { origemId: string; destinoId: string; valorCentavos: number }): void {
    if (!this.require('tesouraria:lancar', 'criar repasses internos') || this.fail('createRepasse')) return;
    if (input.origemId === input.destinoId) {
      this.feedback.error('Origem e destino do repasse precisam ser unidades diferentes.');
      return;
    }
    if (!this.requireScope(input.origemId, 'criar repasse a partir da origem') || !this.requireScope(input.destinoId, 'criar repasse para o destino')) return;
    const saidaId = this.nextId(this.transactionsFixtures(), 'L', 3);
    const entradaId = `L-${String(Number(saidaId.slice(2)) + 1).padStart(3, '0')}`;
    this.transactionsFixtures.update(items => [...items,
      { id: saidaId, descricao: `Repasse interno enviado para ${this.unitName(input.destinoId)}`, unidadeId: input.origemId, categoria: 'Repasse interno', tipo: 'saida', valorCentavos: input.valorCentavos, data: TODAY, status: 'pendente', movimentoInterno: true, parLancamentoId: entradaId },
      { id: entradaId, descricao: `Repasse interno recebido de ${this.unitName(input.origemId)}`, unidadeId: input.destinoId, categoria: 'Repasse interno', tipo: 'entrada', valorCentavos: input.valorCentavos, data: TODAY, status: 'pendente', movimentoInterno: true, parLancamentoId: saidaId }
    ]);
    this.notify(`Repasse interno criado e vinculado: saída ${saidaId}, entrada ${entradaId}.`);
    this.log('Repasse entre unidades', `${this.unitName(input.origemId)} → ${this.unitName(input.destinoId)}: ${input.valorCentavos} centavos (par ${saidaId}/${entradaId})`);
  }

  closePrestacao(id: string): void {
    if (!this.require('tesouraria:confirmar', 'enviar prestações') || this.fail('closePrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc) {
      this.feedback.error('Prestação de contas não encontrada.');
      return;
    }
    if (!['aberta', 'devolvida', 'reaberta'].includes(pc.status)) {
      this.feedback.error(`Prestação ${id} não está em situação reenviável (${pc.status}).`);
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'enviar esta prestação')) return;
    const pendentes = this.pendenciasNaCompetencia(pc.unidadeId, pc.periodo);
    if (pendentes > 0) {
      this.feedback.error(`Há ${pendentes} lançamento(s) pendente(s) na unidade; a prestação não pode ser enviada.`);
      return;
    }
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'enviada', pendencias: 0, fechadaEm: TODAY, motivoDevolucao: undefined } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} enviada; aguarda homologação.`);
    this.log('Envio de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  returnPrestacao(id: string, motivo: string): void {
    if (!this.require('tesouraria:homologar', 'devolver prestações') || this.fail('returnPrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || pc.status !== 'enviada') {
      this.feedback.error('Somente prestações enviadas podem ser devolvidas pela homologação.');
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'devolver esta prestação')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'devolvida', motivoDevolucao: motivo } : item));
    this.notify(`Prestação ${id} devolvida para ajuste.`);
    this.log('Devolução de prestação', `${id} — ${motivo}`);
  }

  reopenPrestacao(id: string): void {
    if (!this.require('tesouraria:confirmar', 'reabrir prestações') || this.fail('reopenPrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || pc.status !== 'devolvida') {
      this.feedback.error('Somente uma prestação devolvida pode ser reaberta para ajuste.');
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'reabrir esta prestação')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'reaberta' } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} reaberta para ajuste.`);
    this.log('Reabertura de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  homologatePrestacao(id: string): void {
    if (!this.require('tesouraria:homologar', 'homologar prestações') || this.fail('homologatePrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || pc.status !== 'enviada') {
      this.feedback.error('Somente prestações enviadas podem ser homologadas.');
      return;
    }
    if (!this.requireScope(pc.unidadeId, 'homologar esta prestação')) return;
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'homologada' } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} homologada.`);
    this.log('Homologação de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  grantAccess(input: Pick<AccessGrant, 'pessoaId' | 'papel' | 'unidadeId' | 'abrangencia' | 'vigenciaInicio'> & Partial<Pick<AccessGrant, 'departamentoId' | 'vigenciaFim'>>): void {
    if (!this.require('acessos:conceder', 'conceder acessos') || this.fail('grantAccess')) return;
    const person = this.peopleFixtures().find(item => item.id === input.pessoaId);
    if (!person) {
      this.feedback.error('Pessoa não encontrada para concessão de acesso.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'conceder este acesso')) return;
    if (input.vigenciaFim && input.vigenciaFim < input.vigenciaInicio) {
      this.feedback.error('Vigência inválida: o fim precisa ser igual ou posterior ao início.');
      return;
    }
    const id = this.nextId(this.accessesFixtures(), 'AC', 2);
    const normalized = { ...input, vigenciaFim: input.vigenciaFim || undefined };
    this.accessesFixtures.update(items => [...items, { ...normalized, pessoa: person.nome, id }]);
    this.notify(`Acesso ${id} concedido.`);
    const alcance = input.abrangencia === 'UNIDADE_E_SUBORDINADAS' ? 'com abrangência em subordinadas' : 'somente na unidade';
    this.log('Concessão de acesso', `${person.nome} (${person.id}) recebeu o papel ${input.papel} em ${this.unitName(input.unidadeId)}, ${alcance}`);
  }

  revokeAccess(id: string): void {
    if (!this.require('acessos:revogar', 'revogar acessos') || this.fail('revokeAccess')) return;
    const grant = this.accessesFixtures().find(item => item.id === id);
    if (!grant || !this.requireScope(grant.unidadeId, 'revogar este acesso')) return;
    this.accessesFixtures.update(items => items.filter(item => item.id !== id));
    this.notify(`Acesso ${id} revogado.`);
    this.log('Revogação de acesso', `${grant?.pessoa ?? id} perdeu “${grant?.papel ?? 'papel'}” em ${grant ? this.unitName(grant.unidadeId) : 'unidade'}`);
  }

  reset(): void {
    this.setSimulacao('normal');
    this.peopleFixtures.set(clone(PEOPLE_SEED));
    this.requestsFixtures.set(clone(REQUESTS_SEED));
    this.documentsFixtures.set(clone(DOCUMENTS_SEED));
    this.eventsFixtures.set(clone(EVENTS_SEED));
    this.groupsFixtures.set(clone(GROUPS_SEED));
    this.scalesFixtures.set(clone(SCALES_SEED));
    this.noticesFixtures.set(clone(NOTICES_SEED));
    this.participacoesFixtures.set(clone(PARTICIPACOES_SEED));
    this.transactionsFixtures.set(clone(TRANSACTIONS_SEED));
    this.prestacoesFixtures.set(clone(PRESTACOES_SEED));
    this.accessesFixtures.set(clone(ACCESSES_SEED));
    this.rolFixtures.set(clone(ROL_SEED));
    this.nomeacoesFixtures.set(clone(NOMEACOES_SEED));
    this.auditFixtures.set([]);
    this.notify('Dados restaurados para o estado inicial.');
  }

  emissaoBloqueada(doc: DocumentItem): boolean {
    return this.requestBlockingEmission(doc) !== undefined;
  }

  pendenciasNaCompetencia(unidadeId: string, periodo: string): number {
    return this.transactionsFixtures().filter(tx => tx.unidadeId === unidadeId && tx.data.startsWith(periodo) && tx.status === 'pendente').length;
  }

  /** Solicitação que trava a emissão do documento enquanto não for aprovada. */
  private requestBlockingEmission(document: DocumentItem): RequestItem | undefined {
    const related = document.solicitacaoId
      ? this.requestsFixtures().find(item => item.id === document.solicitacaoId)
      : document.referenciaId ? this.requestsFixtures().find(item => item.pessoaId === document.referenciaId && item.tipo === document.tipo) : undefined;
    return related && related.status !== 'aprovada' ? related : undefined;
  }

  private issueDocumentFor(request: RequestItem): void {
    if (!DOCUMENTAL_REQUEST_TYPES.includes(request.tipo)) return;
    const autoridade = request.origemAprovadaPor
      ? `${request.origemAprovadaPor} — ${this.unitName(request.origemAprovadaUnidadeId ?? request.unidadeId)}`
      : `${this.context.profile().label} — ${this.unitName(this.context.unitId())}`;
    const pending = this.documentsFixtures().find(doc => doc.status === 'pendente' && (doc.solicitacaoId === request.id || (!doc.solicitacaoId && doc.tipo === request.tipo && doc.referenciaId === request.pessoaId)));
    if (pending) {
      this.documentsFixtures.update(items => items.map(doc => doc.id === pending.id ? { ...doc, status: 'emitido', data: TODAY, emitidoEm: TODAY, autoridadeEmissora: autoridade, numero: doc.numero ?? `${doc.tipo.slice(0, 2).toUpperCase()}-2026/${doc.id.slice(-3)}` } : doc));
      return;
    }
    const docId = this.nextId(this.documentsFixtures(), 'D', 3);
    this.documentsFixtures.update(items => [...items, { id: docId, tipo: request.tipo, referenciaId: request.pessoaId, referencia: request.pessoa, solicitacaoId: request.id, unidadeId: request.unidadeId, status: 'emitido', data: TODAY, emitidoEm: TODAY, numero: `${request.tipo.slice(0, 2).toUpperCase()}-2026/${docId.slice(-3)}`, autoridadeEmissora: autoridade, modeloVersao: 'v1' }]);
  }

  private gate<T>(items: T[]): T[] {
    const modo = this.simulacao();
    if (modo === 'erro' || modo === 'vazio') return [];
    return items;
  }

  private inScope(unitId: string): boolean {
    return this.visibleUnitIds().has(unitId);
  }

  /** Participações ativas de um coletivo — fonte da composição real (SPEC-F09). */
  participacoesDoGrupo(grupoId: string): Participacao[] {
    return this.participacoes().filter(item => item.grupoId === grupoId);
  }

  contagemGrupo(grupoId: string): number {
    return this.participacoesFixtures().filter(item => item.grupoId === grupoId && !item.fim).length;
  }

  adicionarParticipacao(grupoId: string, pessoaId: string, funcao: 'participante' | 'regente' = 'participante'): void {
    const existente = this.participacoesFixtures().find(item => item.grupoId === grupoId && item.pessoaId === pessoaId);
    if (existente && !existente.fim) {
      this.notify('Esta pessoa já participa deste coletivo.');
      return;
    }
    if (existente) {
      this.participacoesFixtures.update(items => items.map(item => item === existente ? { ...item, fim: undefined, funcao: funcao } : item));
    } else {
      const id = this.nextId(this.participacoesFixtures(), 'PA', 3);
      this.participacoesFixtures.update(items => [...items, { id, pessoaId, grupoId, funcao, inicio: '2026-12-05' }]);
    }
    this.log('Participação registrada', `${pessoaId} em ${grupoId} (${funcao})`);
    this.notify('Participação registrada no coletivo.');
  }

  encerrarParticipacao(participacaoId: string): void {
    this.participacoesFixtures.update(items => items.map(item => item.id === participacaoId ? { ...item, fim: '2026-12-05' } : item));
    this.log('Participação encerrada', participacaoId);
    this.notify('Participação encerrada — o histórico é preservado.');
  }

  private inDistributionScope(unitId: string): boolean {
    return this.inScope(unitId) || isSelfOrAncestor(UNITS, this.context.unitId(), unitId);
  }

  /**
   * Recorte de audiência do aviso. Pastor/dirigente, secretaria e administração acompanham
   * toda a comunicação da unidade (supervisão — todos estão abaixo do pastor local).
   * Liderança operacional vê apenas o que a alcança de fato: avisos gerais, do próprio
   * departamento, de liderança ou dirigidos a grupos do seu departamento. Avisos a regentes
   * não aparecem para líderes — regentes os recebem no app de membros.
   */
  private inAudience(notice: NoticeItem): boolean {
    const role = this.context.profile().role;
    if (role !== 'lider' && role !== 'coordenador') return true;
    if (notice.audiencia === 'Regentes') return false;
    if (notice.audiencia === 'Grupos específicos') {
      const dep = this.context.profile().departamentoId;
      return (notice.grupoIds ?? []).some(gid => this.groupsFixtures().find(g => g.id === gid)?.departamentoId === dep);
    }
    return true;
  }

  private inDepartment(departamentoId?: string): boolean {
    const active = this.context.profile().departamentoId;
    return !active || !departamentoId || departamentoId === active;
  }

  private inDepartmentalWork(departamentoId?: string): boolean {
    const active = this.context.profile().departamentoId;
    return !active || departamentoId === active;
  }

  private require(capability: Capability, action: string): boolean {
    if (this.context.can(capability)) return true;
    this.feedback.error(`Seu perfil não tem permissão para ${action}.`);
    return false;
  }

  private isRolUnit(unitId: string): boolean {
    return unitIsRol(UNITS, unitId);
  }

  private requireScope(unitId: string, action: string): boolean {
    if (this.inScope(unitId)) return true;
    this.feedback.error(`A unidade selecionada não permite ${action}.`);
    return false;
  }

  private fail(_operation: string): boolean {
    if (this.simulacao() !== 'erro') return false;
    this.feedback.error('Não foi possível concluir a ação porque os dados não foram carregados.');
    return true;
  }

  private nextId(items: readonly { id: string }[], prefix: string, pad: number): string {
    const max = items.reduce((acc, item) => {
      const num = Number(item.id.replace(`${prefix}-`, ''));
      return Number.isFinite(num) && num > acc ? num : acc;
    }, 0);
    return `${prefix}-${String(max + 1).padStart(pad, '0')}`;
  }

  private log(acao: string, detalhe: string): void {
    const event: AuditEvent = {
      id: this.nextId(this.auditFixtures(), 'TR', 3),
      data: TODAY,
      ator: `${this.context.profile().label} · ${this.context.profile().papel} em ${this.unitName(this.context.unitId())}`,
      acao,
      detalhe
    };
    this.auditFixtures.update(items => [event, ...items]);
  }

  private notify(message: string): void {
    this.lastMutation.set(message);
    this.feedback.success(message);
  }
}
