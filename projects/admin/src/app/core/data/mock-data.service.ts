import { Injectable, computed, inject, signal } from '@angular/core';
import { AccessGrant, AuditEvent, BatismoCandidatura, BatismoEdicao, ChamadaItem, ContatoAcolhimento, DEPARTMENTS, LinhaPedidoRevistas, DOCUMENTAL_REQUEST_TYPES, DocumentItem, NivelCustodia, CustodiaDecisoria, ReportCoverageItem, ReportSubmission, EncaminhamentoAcolhimento, AcolhimentoResumoUnidade, EventItem, GroupItem, ItemGrade, Nomeacao, NoticeItem, Participacao, PedidoRevistas, Person, PessoaAcolhida, PresetGrade, PrestacaoContas, RecessoEbd, RecorrenciaGrade, RequestItem, RolMovement, SerieProgramacao, ScaleItem, SimulacaoMode, TipoDocumental, TipoNomeacaoColetivo, TipoProgramacao, TransactionItem, UNITS } from '../models';
import { AppContextService } from '../context/app-context.service';
import { FeedbackService } from '../feedback/feedback.service';
import { contagem } from '../../shared/plural';
import { GestaoBaseRepository } from './gestao-base.repository';
import { PessoasRepository } from './pessoas.repository';
import { SolicitacoesRepository } from './solicitacoes.repository';
import { DocumentosRepository } from './documentos.repository';
import { AgendaRepository } from './agenda.repository';
import { BatismoRepository } from './batismo.repository';
import { GruposRepository } from './grupos.repository';
import { EscalasRepository } from './escalas.repository';
import { AvisosRepository } from './avisos.repository';
import { EbdRepository } from './ebd.repository';
import { TesourariaRepository } from './tesouraria.repository';
import { AcessosRepository } from './acessos.repository';
import { AcolhimentoRepository } from './acolhimento.repository';
import { RelatoriosRepository } from './relatorios.repository';
import { Capability, CONTAS_FINANCEIRAS, ContaFinanceira } from '../models';
import { MOCK_TODAY as TODAY } from '../clock';
import { isFinancialUnit, isRolUnit as unitIsRol, isSelfOrAncestor, repasseValidoEntre, subtreeIds } from '../estrutura/unit-hierarchy';

const PEOPLE_SEED: Person[] = [
  { id: 'P-0001', nome: 'Maria Fernanda Ribeiro', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', cpf: '11144477735', telefone: '(11) 90000-0001', email: 'maria.ribeiro@example.com', formaAdmissao: 'carta', dataAdmissao: '2024-03-17', nascimento: '1988-12-05', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-28' },
  { id: 'P-0002', nome: 'João Pedro Santos', unidadeId: 'cong-vila-constancia', papel: 'Tesoureiro', vinculo: 'membro', situacao: 'em-revisao', cpf: '67890123469', telefone: '(11) 90000-0002', formaAdmissao: 'batismo', dataAdmissao: '2019-08-11', codigoLegado: 'ADB-208', atualizadoEm: '2026-11-25' },
  { id: 'P-0003', nome: 'Ana Beatriz Souza', unidadeId: 'sede', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', cpf: '23456789092', telefone: '(11) 90000-0003', formaAdmissao: 'aclamacao', dataAdmissao: '2018-02-04', codigoLegado: 'ADB-011', atualizadoEm: '2026-11-20' },
  { id: 'P-0004', nome: 'Pedro Henrique Lima', unidadeId: 'cong-horebe', papel: 'Professor', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0004', formaAdmissao: 'batismo', dataAdmissao: '2020-09-06', codigoLegado: 'ADB-317', atualizadoEm: '2026-11-18' },
  { id: 'P-0005', nome: 'Luiza Fernandes Costa', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'afastado', cpf: '01234567890', telefone: '(11) 90000-0005', formaAdmissao: 'carta', dataAdmissao: '2022-05-22', codigoLegado: 'ADB-411', atualizadoEm: '2026-10-31' },
  { id: 'P-0006', nome: 'Carlos Eduardo Rocha', unidadeId: 'cong-nova', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0006', formaAdmissao: 'batismo', dataAdmissao: '2017-11-19', codigoLegado: 'ADB-090', atualizadoEm: '2026-11-27' },
  { id: 'P-0007', nome: 'Rute Almeida Nogueira', unidadeId: 'cong-betel', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0007', dataAdmissao: '2025-01-12', atualizadoEm: '2026-11-29' },
  { id: 'P-0008', nome: 'Tiago Henrique Ferreira', unidadeId: 'cong-betel', papel: 'Líder de grupo', vinculo: 'membro', situacao: 'ativo', cpf: '78901234505', telefone: '(11) 90000-0008', formaAdmissao: 'batismo', dataAdmissao: '2021-07-18', codigoLegado: 'ADB-377', atualizadoEm: '2026-11-26' },
  { id: 'P-0009', nome: 'Beatriz Cardoso Pires', unidadeId: 'sede', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0009', formaAdmissao: 'carta', dataAdmissao: '2023-10-01', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-24' },
  { id: 'P-0010', nome: 'Marcos Vinícius Teles', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'candidato-batismo', situacao: 'ativo', cpf: '90123456770', telefone: '(11) 90000-0010', dataAdmissao: '2026-08-30', responsavelNome: 'Célia Regina Teles', nascimento: '2012-12-08', atualizadoEm: '2026-12-01' },
  { id: 'P-0011', nome: 'Maria Fernanda Ribeiro', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', cpf: '22255588846', telefone: '(11) 90000-0011', formaAdmissao: 'batismo', dataAdmissao: '2016-05-08', nascimento: '1974-10-02', codigoLegado: 'ADB-104', atualizadoEm: '2026-11-30' },
  { id: 'P-0012', nome: 'Cícero Botelho Reis', unidadeId: 'sede', papel: 'Administrador', vinculo: 'membro', situacao: 'ativo', cpf: '12345678909', telefone: '(11) 90000-0012', formaAdmissao: 'batismo', dataAdmissao: '2010-02-14', atualizadoEm: '2026-11-30' },
  { id: 'P-0013', nome: 'Débora Lins Freire', unidadeId: 'sede-cidade-ademar', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', cpf: '34567890175', telefone: '(11) 90000-0013', formaAdmissao: 'aclamacao', dataAdmissao: '2015-06-21', atualizadoEm: '2026-11-30' },
  { id: 'P-0014', nome: 'Sônia Regina Batista', unidadeId: 'cong-vila-constancia', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', cpf: '45678901249', telefone: '(11) 90000-0014', formaAdmissao: 'carta', dataAdmissao: '2019-04-07', nascimento: '1975-12-04', atualizadoEm: '2026-11-30' },
  { id: 'P-0015', nome: 'Daniel Moraes', unidadeId: 'cong-vila-constancia', papel: 'Presbítero', vinculo: 'membro', situacao: 'ativo', cpf: '56789012303', telefone: '(11) 90000-0015', formaAdmissao: 'batismo', dataAdmissao: '2008-09-15', atualizadoEm: '2026-11-30' },
  { id: 'P-0016', nome: 'Solange Aparecida Diniz', unidadeId: 'cong-betel', papel: 'Secretária', vinculo: 'membro', situacao: 'ativo', cpf: '89012345642', telefone: '(11) 90000-0016', formaAdmissao: 'batismo', dataAdmissao: '2021-03-28', atualizadoEm: '2026-11-30' },
  // Lideranças e participantes dos grupos congregacionais — Igreja de Vila Constância
  { id: 'P-0017', nome: 'Rafael Costa Almeida', unidadeId: 'cong-vila-constancia', papel: 'Auxiliar', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0017', formaAdmissao: 'batismo', dataAdmissao: '2018-05-20', nascimento: '1996-02-11', atualizadoEm: '2026-11-30' },
  { id: 'P-0018', nome: 'Priscila Nunes Valério', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0018', formaAdmissao: 'batismo', dataAdmissao: '2020-02-09', nascimento: '1998-07-25', atualizadoEm: '2026-11-30' },
  { id: 'P-0019', nome: 'Gabriel Santana Pires', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0019', formaAdmissao: 'batismo', dataAdmissao: '2021-09-05', nascimento: '1999-01-30', atualizadoEm: '2026-11-30' },
  { id: 'P-0020', nome: 'Larissa Monteiro Rezende', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0020', dataAdmissao: '2023-04-16', nascimento: '2001-11-08', atualizadoEm: '2026-11-30' },
  { id: 'P-0021', nome: 'Eunice Barbosa Cavalcante', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0021', formaAdmissao: 'carta', dataAdmissao: '2015-08-23', nascimento: '1972-05-14', atualizadoEm: '2026-11-30' },
  { id: 'P-0022', nome: 'Raquel Domingues Pinto', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0022', formaAdmissao: 'batismo', dataAdmissao: '2017-06-11', nascimento: '1980-09-03', atualizadoEm: '2026-11-30' },
  { id: 'P-0023', nome: 'Andréia Cristina Melo', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0023', formaAdmissao: 'batismo', dataAdmissao: '2014-10-26', nascimento: '1979-12-19', atualizadoEm: '2026-11-30' },
  { id: 'P-0024', nome: 'Jéssica Ribeiro Coutinho', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0024', formaAdmissao: 'batismo', dataAdmissao: '2022-01-30', nascimento: '2000-03-22', atualizadoEm: '2026-11-30' },
  { id: 'P-0025', nome: 'Patrícia Gomes Farias', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0025', formaAdmissao: 'carta', dataAdmissao: '2016-11-13', nascimento: '1985-06-07', atualizadoEm: '2026-11-30' },
  { id: 'P-0026', nome: 'Renata Souza Leitão', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0026', dataAdmissao: '2024-02-18', nascimento: '1993-08-15', atualizadoEm: '2026-11-30' },
  { id: 'P-0027', nome: 'Vitor Hugo Almeida Prado', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0027', formaAdmissao: 'batismo', dataAdmissao: '2023-07-02', nascimento: '2002-04-27', atualizadoEm: '2026-11-30' },
  { id: 'P-0028', nome: 'Camila Duarte Serrano', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'congregado', situacao: 'ativo', telefone: '(11) 90000-0028', dataAdmissao: '2024-09-08', nascimento: '2003-10-31', atualizadoEm: '2026-11-30' },
  { id: 'P-0029', nome: 'Igor Nascimento Rios', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0029', formaAdmissao: 'batismo', dataAdmissao: '2025-03-16', nascimento: '2004-01-19', atualizadoEm: '2026-11-30' },
  // Lideranças de outras igrejas do setor
  { id: 'P-0030', nome: 'Marta Silveira Campos', unidadeId: 'cong-horebe', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0030', formaAdmissao: 'batismo', dataAdmissao: '2012-07-15', nascimento: '1968-02-28', atualizadoEm: '2026-11-30' },
  { id: 'P-0031', nome: 'Anderson Luiz Barbosa', unidadeId: 'cong-horebe', papel: 'Auxiliar', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0031', formaAdmissao: 'batismo', dataAdmissao: '2011-04-03', nascimento: '1983-12-05', atualizadoEm: '2026-11-30' },
  { id: 'P-0032', nome: 'Felipe Arruda Vasques', unidadeId: 'sede-cidade-ademar', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0032', formaAdmissao: 'batismo', dataAdmissao: '2019-10-20', nascimento: '1995-05-09', atualizadoEm: '2026-11-30' },
  { id: 'P-0033', nome: 'Natália Regina Cury', unidadeId: 'sede-cidade-ademar', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0033', formaAdmissao: 'carta', dataAdmissao: '2021-08-29', nascimento: '1997-09-17', atualizadoEm: '2026-11-30' },
  { id: 'P-0034', nome: 'Cristina Alves Barboza', unidadeId: 'cong-betel', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0034', formaAdmissao: 'batismo', dataAdmissao: '2018-12-02', nascimento: '1987-03-11', atualizadoEm: '2026-11-30' },
  // Batizado na edição de 30/08/2026 — caso de certificado de batismo já emitido pela secretaria local (F8/F10)
  { id: 'P-0035', nome: 'Samuel Costa Reis', unidadeId: 'cong-vila-constancia', papel: 'Membro', vinculo: 'membro', situacao: 'ativo', telefone: '(11) 90000-0035', formaAdmissao: 'batismo', dataAdmissao: '2026-08-30', nascimento: '2005-04-19', atualizadoEm: '2026-11-30' }
];

const REQUESTS_SEED: RequestItem[] = [
  { id: 'S-1042', tipo: 'Carta de transferência', pessoaId: 'P-0001', pessoa: 'Maria Fernanda Ribeiro', unidadeId: 'cong-vila-constancia', destinoId: 'cong-horebe', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-11-29', detalhe: 'Transferência entre igrejas; primeiro aprova a origem, depois o destino confirma recebimento.' },
  { id: 'S-1043', tipo: 'Declaração de vínculo', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', unidadeId: 'cong-vila-constancia', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-11-30', detalhe: 'Declaração com conferência cadastral pendente.' },
  { id: 'S-1041', tipo: 'Carta de recomendação', pessoaId: 'P-0009', pessoa: 'Beatriz Cardoso Pires', unidadeId: 'sede', status: 'aprovada', etapa: 'concluida', abertura: '2026-11-27', detalhe: 'Recomendação emitida pela secretaria autorizada.', origemAprovadaEm: '2026-11-27', origemAprovadaPor: 'Secretaria da Sede do Ministério', origemAprovadaUnidadeId: 'sede' },
  { id: 'S-1044', tipo: 'Carta de mudança', pessoaId: 'P-0004', pessoa: 'Pedro Henrique Lima', unidadeId: 'cong-horebe', destinoId: 'cong-nova', status: 'devolvida', etapa: 'triagem-origem', abertura: '2026-11-26', detalhe: 'Mudança para outro setor.', devolucao: 'Falta confirmação do endereço.', origemAprovadaEm: '2026-11-26', origemAprovadaPor: 'Secretaria da Igreja Monte Horebe', origemAprovadaUnidadeId: 'cong-horebe', devolvidaEm: '2026-11-27', devolvidaPor: 'Secretaria da Sede Setorial Cidade Ademar', devolvidaUnidadeId: 'sede-cidade-ademar' },
  { id: 'S-1045', tipo: 'Ata de batismo', pessoaId: 'P-0010', pessoa: 'Marcos Vinícius Teles', unidadeId: 'cong-vila-constancia', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-12-01', detalhe: 'Batismo aguardando conferência antes do ingresso no rol.' },
  { id: 'S-1046', tipo: 'Indicação ao ministério', pessoaId: 'P-0008', pessoa: 'Tiago Henrique Ferreira', unidadeId: 'cong-betel', status: 'pendente', etapa: 'triagem-origem', abertura: '2026-12-02', detalhe: 'Indicação local aguardando conferência cadastral antes do parecer da Sede Setorial.' },
  { id: 'S-1047', tipo: 'Indicação ao ministério', pessoaId: 'P-0016', pessoa: 'Solange Aparecida Diniz', unidadeId: 'cong-betel', status: 'pendente', etapa: 'analise-setorial', abertura: '2026-11-24', detalhe: 'Dossiê recebido da igreja e aguardando parecer setorial antes da Secretaria Geral.', origemAprovadaEm: '2026-11-25', origemAprovadaPor: 'Secretaria da Igreja Betel', origemAprovadaUnidadeId: 'cong-betel' },
  { id: 'S-1048', tipo: 'Indicação ao ministério', pessoaId: 'P-0012', pessoa: 'Cícero Botelho Reis', unidadeId: 'sede', status: 'pendente', etapa: 'analise-ministerio', abertura: '2026-11-18', detalhe: 'Parecer setorial favorável; aguardando registro e convocação do crivo pela Sede do Ministério.', origemAprovadaEm: '2026-11-19', origemAprovadaPor: 'Secretaria da Sede do Ministério', origemAprovadaUnidadeId: 'sede', setorParecerEm: '2026-11-22', setorParecerPor: 'Secretaria da Sede Setorial Central', setorParecerUnidadeId: 'setor-central' }
];

const DOCUMENTS_SEED: DocumentItem[] = [
  { id: 'D-201', tipo: 'Carta de recomendação', referenciaId: 'P-0009', referencia: 'Beatriz Cardoso Pires', unidadeId: 'sede', status: 'emitido', data: '2026-11-27', numero: 'CR-2026/0007', autoridadeEmissora: 'Secretaria da Sede do Ministério', modeloVersao: 'v1', emitidoEm: '2026-11-27', emitidoPor: 'Ana Beatriz Souza', validade: '2027-02-27', via: 1 },
  { id: 'D-202', tipo: 'Declaração de vínculo', referenciaId: 'P-0002', referencia: 'João Pedro Santos', solicitacaoId: 'S-1043', unidadeId: 'cong-vila-constancia', status: 'pendente', data: '2026-11-30', modeloVersao: 'v1' },
  { id: 'D-203', tipo: 'Modelo de ata de batismo', referencia: 'Modelo institucional', unidadeId: 'ministerio', status: 'modelo', data: '2026-11-01', modeloVersao: 'v2' },
  { id: 'D-204', tipo: 'Carta de transferência', referenciaId: 'P-0001', referencia: 'Maria Fernanda Ribeiro', solicitacaoId: 'S-1042', unidadeId: 'cong-vila-constancia', status: 'pendente', data: '2026-11-29', modeloVersao: 'v1' },
  // Certificado de batismo emitido pela secretaria da igreja local — caso validado do recorte F06/F8
  { id: 'D-205', tipo: 'Certificado de batismo', referenciaId: 'P-0035', referencia: 'Samuel Costa Reis', unidadeId: 'cong-vila-constancia', status: 'emitido', data: '2026-09-02', numero: 'CB-2026/0001', autoridadeEmissora: 'Secretaria da Igreja de Vila Constância', modeloVersao: 'v1', emitidoEm: '2026-09-02', emitidoPor: 'Sônia Regina Batista', via: 1 },
  { id: 'D-206', tipo: 'Modelo de certificado de batismo', referencia: 'Modelo institucional', unidadeId: 'ministerio', status: 'modelo', data: '2026-11-01', modeloVersao: 'v1' },
  { id: 'D-207', tipo: 'Declaração de vínculo', referenciaId: 'P-0021', referencia: 'Eunice Barbosa Cavalcante', unidadeId: 'cong-vila-constancia', status: 'emitido', data: '2025-11-18', numero: 'DV-2025/0004', autoridadeEmissora: 'Secretaria da Igreja de Vila Constância', modeloVersao: 'v1', emitidoEm: '2025-11-18', emitidoPor: 'Sônia Regina Batista', validade: '2026-02-18', via: 1 },
  { id: 'D-208', tipo: 'Certificado de batismo', referenciaId: 'P-0035', referencia: 'Samuel Costa Reis', unidadeId: 'cong-vila-constancia', status: 'emitido', data: '2026-10-14', numero: 'CB-2026/0001-V2', autoridadeEmissora: 'Secretaria da Igreja de Vila Constância', modeloVersao: 'v1', emitidoEm: '2026-10-14', emitidoPor: 'Sônia Regina Batista', via: 2, viaDeId: 'D-205' },
  { id: 'D-209', tipo: 'Carta de recomendação', referenciaId: 'P-0017', referencia: 'Rafael Costa Almeida', unidadeId: 'cong-vila-constancia', status: 'emitido', data: '2026-08-12', numero: 'CR-2026/0003', autoridadeEmissora: 'Secretaria da Igreja de Vila Constância', modeloVersao: 'v1', emitidoEm: '2026-08-12', emitidoPor: 'Sônia Regina Batista', validade: '2026-11-12', via: 1 },
  { id: 'D-210', tipo: 'Declaração de vínculo', referenciaId: 'P-0032', referencia: 'Felipe Arruda Vasques', unidadeId: 'sede-cidade-ademar', status: 'emitido', data: '2026-12-01', numero: 'DV-2026/0002', autoridadeEmissora: 'Secretaria da Sede Setorial Cidade Ademar', modeloVersao: 'v1', emitidoEm: '2026-12-01', emitidoPor: 'Débora Lins Freire', validade: '2027-03-01', via: 1 },
  { id: 'D-211', tipo: 'Carta de mudança', referenciaId: 'P-0004', referencia: 'Pedro Henrique Lima', solicitacaoId: 'S-1044', unidadeId: 'cong-horebe', status: 'pendente', data: '2026-11-26', modeloVersao: 'v1' }
];

/**
 * Matriz documental proposta (F8/D-0003): quem emite cada tipo, numeração e segunda via.
 * É configuração de dados — nunca regra de código. O certificado de batismo é o caso
 * validado de competência da secretaria da igreja local; os demais níveis seguem em
 * documental vigente do protótipo. A ata de batismo é o registro interno da cerimônia
 * — documento do organizador territorial — e não deve ser confundida com o certificado
 * entregue ao membro.
 */
const TIPOS_DOCUMENTAIS_SEED: TipoDocumental[] = [
  { id: 'TD-01', nome: 'Certificado de batismo', emissor: 'igreja-local', prefixo: 'CB', numerado: true, segundaVia: true, exigeSolicitacao: false, emissaoDireta: false, observacao: 'Emitido pela secretaria da igreja local após a reconciliação da edição batismal; entregue ao membro.' },
  { id: 'TD-02', nome: 'Carta de recomendação', emissor: 'igreja-local', prefixo: 'CR', numerado: true, validadeMeses: 3, segundaVia: true, exigeSolicitacao: false, emissaoDireta: true },
  { id: 'TD-03', nome: 'Carta de transferência', emissor: 'igreja-local', prefixo: 'CT', numerado: true, segundaVia: true, exigeSolicitacao: true, emissaoDireta: false },
  { id: 'TD-04', nome: 'Carta de mudança', emissor: 'igreja-local', prefixo: 'CM', numerado: true, segundaVia: true, exigeSolicitacao: true, emissaoDireta: false },
  { id: 'TD-05', nome: 'Declaração de vínculo', emissor: 'igreja-local', prefixo: 'DV', numerado: true, validadeMeses: 3, segundaVia: true, exigeSolicitacao: false, emissaoDireta: true },
  { id: 'TD-06', nome: 'Ata de batismo', emissor: 'sede-setorial', prefixo: 'AB', numerado: true, segundaVia: false, exigeSolicitacao: false, emissaoDireta: false, observacao: 'Registro interno da cerimônia, lavrada pelo organizador territorial da edição — não é o documento entregue ao membro.' }
];

const EVENTS_SEED: EventItem[] = [
  { id: 'E-01', titulo: 'Culto de celebração', unidadeId: 'sede', data: '2026-12-06', horario: '18:00', horarioFim: '20:00', local: 'Sede do Ministério', publico: 'Geral', status: 'agendado' },
  { id: 'E-02', titulo: 'Escola bíblica dominical', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-ensino', tipoId: 'tp-ebd', origem: 'grade', gradeItemId: 'IG-01', data: '2026-12-06', horario: '09:00', horarioFim: '10:30', local: 'Igreja de Vila Constância', publico: 'Geral', status: 'agendado' },
  { id: 'E-03', titulo: 'Culto de doutrina', unidadeId: 'cong-nova', data: '2026-12-09', horario: '19:30', horarioFim: '21:00', local: 'Igreja Nova Aliança', publico: 'Geral', status: 'agendado' },
  { id: 'E-04', titulo: 'Reunião de líderes do setor', unidadeId: 'setor-cidade-ademar', anfitriaoUnidadeId: 'sede-cidade-ademar', data: '2026-12-08', horario: '19:30', horarioFim: '21:00', local: 'Sede Setorial Cidade Ademar', publico: 'Liderança', status: 'agendado' },
  { id: 'E-05', titulo: 'Ensaio do coral', unidadeId: 'cong-horebe', departamentoId: 'dep-coral', data: '2026-12-10', horario: '20:00', horarioFim: '21:30', local: 'Igreja Monte Horebe', publico: 'Equipe', status: 'agendado' },
  { id: 'E-06', titulo: 'Círculo de oração', unidadeId: 'cong-betel', departamentoId: 'dep-oracao', data: '2026-12-11', horario: '14:00', horarioFim: '16:00', local: 'Igreja Betel', publico: 'Departamento', status: 'agendado' },
  { id: 'E-07', titulo: 'Culto de jovens', unidadeId: 'sede-cidade-ademar', data: '2026-12-12', horario: '19:30', horarioFim: '21:30', local: 'Sede Setorial Cidade Ademar', publico: 'Jovens', status: 'agendado' },
  { id: 'E-08', titulo: 'Culto evangelístico', unidadeId: 'cong-vila-constancia', tipoId: 'tp-evangelistico', origem: 'grade', gradeItemId: 'IG-02', observacao: 'Ocorrência da grade dominical personalizada: nesta data o culto da noite é evangelístico.', excecao: true, data: '2026-12-13', horario: '18:00', horarioFim: '20:00', local: 'Igreja de Vila Constância', publico: 'Geral', status: 'agendado' },
  { id: 'E-09', titulo: 'Santa Ceia', unidadeId: 'sede', tipoId: 'tp-ceia', data: '2026-12-14', horario: '18:00', horarioFim: '20:30', local: 'Sede do Ministério', publico: 'Membros', status: 'agendado' },
  { id: 'E-10', titulo: 'Vigília da família', unidadeId: 'cong-horebe', data: '2026-12-19', dataFim: '2026-12-20', horario: '22:00', horarioFim: '02:00', local: 'Igreja Monte Horebe', publico: 'Geral', status: 'agendado' },
  // Cultos de domingo da Igreja de Vila Constância — todos os grupos cantam; escala-se a representação de cada um
  { id: 'E-21', titulo: 'Culto de celebração', unidadeId: 'cong-vila-constancia', tipoId: 'tp-celebracao', origem: 'grade', gradeItemId: 'IG-02', data: '2026-12-06', horario: '18:00', horarioFim: '20:00', local: 'Igreja de Vila Constância', publico: 'Geral', status: 'agendado' },
  { id: 'E-22', titulo: 'Ensaio do grupo de jovens', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-10', horario: '20:00', horarioFim: '21:30', local: 'Igreja de Vila Constância', publico: 'Equipe', status: 'agendado' },
  { id: 'E-23', titulo: 'Culto de celebração', unidadeId: 'cong-vila-constancia', tipoId: 'tp-celebracao', origem: 'grade', gradeItemId: 'IG-02', data: '2026-12-20', horario: '18:00', horarioFim: '20:00', local: 'Igreja de Vila Constância', publico: 'Geral', status: 'agendado' },
  { id: 'E-24', titulo: 'Culto de celebração', unidadeId: 'cong-vila-constancia', tipoId: 'tp-celebracao', origem: 'grade', gradeItemId: 'IG-02', data: '2026-12-27', horario: '18:00', horarioFim: '20:00', local: 'Igreja de Vila Constância', publico: 'Geral', status: 'agendado' },
  { id: 'E-25', titulo: 'Ensaio do grupo de senhoras', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', data: '2026-12-17', horario: '19:30', horarioFim: '21:00', local: 'Igreja de Vila Constância', publico: 'Equipe', status: 'agendado' },
  // Congressos anuais — data definida pela Sede Setorial para não colidir entre igrejas do setor
  { id: 'E-26', titulo: 'Congresso de jovens — "Geração eleita"', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2027-02-19', dataFim: '2027-02-21', horario: '19:30', horarioFim: '22:00', local: 'Igreja de Vila Constância', publico: 'Jovens e convidados', status: 'agendado' },
  { id: 'E-27', titulo: 'Congresso de senhoras', unidadeId: 'cong-horebe', departamentoId: 'dep-senhoras', data: '2027-03-05', dataFim: '2027-03-07', horario: '19:30', horarioFim: '22:00', local: 'Igreja Monte Horebe', publico: 'Geral', status: 'agendado' },
  // Edições batismais — publicadas pelo organizador territorial e referenciadas pelas igrejas locais (sem cópia)
  { id: 'E-33', titulo: 'Batismo em águas', unidadeId: 'sede', tipoId: 'tp-batismo', observacao: 'Edição batismal centralizada; igrejas locais encaminham candidatos e reconciliam presentes.', data: '2026-11-29', horario: '10:00', horarioFim: '12:00', local: 'Sede do Ministério', publico: 'Geral', status: 'realizado' },
  { id: 'E-34', titulo: 'Batismo em águas', unidadeId: 'sede', tipoId: 'tp-batismo', observacao: 'Edição batismal centralizada; igrejas locais encaminham candidatos e reconciliam presentes.', data: '2027-02-28', horario: '10:00', horarioFim: '12:00', local: 'Sede do Ministério', publico: 'Geral', status: 'agendado' },
  // EBD das sedes enquanto igrejas locais — operação própria, distinta da supervisão das subordinadas
  { id: 'E-35', titulo: 'Escola bíblica dominical', unidadeId: 'sede', departamentoId: 'dep-ensino', tipoId: 'tp-ebd', data: '2026-12-06', horario: '09:00', horarioFim: '10:30', local: 'Sede do Ministério', publico: 'Geral', status: 'agendado' },
  { id: 'E-36', titulo: 'Escola bíblica dominical', unidadeId: 'sede-cidade-ademar', departamentoId: 'dep-ensino', tipoId: 'tp-ebd', data: '2026-12-06', horario: '09:00', horarioFim: '10:30', local: 'Sede Setorial Cidade Ademar', publico: 'Geral', status: 'agendado' }
];


/** Catálogo de tipos de programação da instância — configuração como dados, nunca regra de código (SPEC-F14). */
const TIPOS_PROGRAMACAO_SEED: TipoProgramacao[] = [
  { id: 'tp-celebracao', nome: 'Culto de celebração', categoria: 'culto' },
  { id: 'tp-doutrina', nome: 'Culto de doutrina', categoria: 'culto' },
  { id: 'tp-oracao', nome: 'Culto de oração', categoria: 'culto' },
  { id: 'tp-ceia', nome: 'Santa Ceia', categoria: 'rito' },
  { id: 'tp-ebd', nome: 'Escola Bíblica Dominical', categoria: 'ensino' },
  { id: 'tp-evangelistico', nome: 'Culto evangelístico', categoria: 'culto' },
  { id: 'tp-departamental', nome: 'Reunião departamental', categoria: 'departamento' },
  { id: 'tp-ensaio', nome: 'Ensaio', categoria: 'departamento' },
  { id: 'tp-vigilia', nome: 'Vigília', categoria: 'culto' },
  { id: 'tp-batismo', nome: 'Batismo em águas', categoria: 'rito' }
];

/**
 * Grade da Igreja de Vila Constância — ritmo normal sem datas absolutas. A Santa Ceia é o caso
 * de validação da SPEC-F14: rito recorrente local, mensal no primeiro domingo pela manhã
 * (junto à programação da EBD), configurável e com exceções — nunca invariante do núcleo.
 */
const GRADE_SEED: ItemGrade[] = [
  { id: 'IG-01', unidadeId: 'cong-vila-constancia', tipoId: 'tp-ebd', titulo: 'Escola bíblica dominical', recorrencia: { tipo: 'semanal', diaSemana: 0 }, horario: '09:00', horarioFim: '10:30', local: 'Igreja de Vila Constância', publico: 'Geral', departamentoId: 'dep-ensino', vigenciaInicio: '2026-01-01', status: 'ativo' },
  { id: 'IG-02', unidadeId: 'cong-vila-constancia', tipoId: 'tp-celebracao', titulo: 'Culto de celebração', recorrencia: { tipo: 'semanal', diaSemana: 0 }, horario: '18:00', horarioFim: '20:00', local: 'Igreja de Vila Constância', publico: 'Geral', vigenciaInicio: '2026-01-01', status: 'ativo' },
  { id: 'IG-03', unidadeId: 'cong-vila-constancia', tipoId: 'tp-ceia', titulo: 'Santa Ceia', recorrencia: { tipo: 'mensal-posicao', posicao: 1, diaSemana: 0 }, horario: '09:00', horarioFim: '10:30', local: 'Igreja de Vila Constância', publico: 'Membros', vigenciaInicio: '2026-01-01', status: 'ativo' },
  { id: 'IG-04', unidadeId: 'cong-vila-constancia', tipoId: 'tp-doutrina', titulo: 'Culto de doutrina', recorrencia: { tipo: 'semanal', diaSemana: 3 }, horario: '19:30', horarioFim: '21:00', local: 'Igreja de Vila Constância', publico: 'Geral', vigenciaInicio: '2026-01-01', status: 'ativo' }
];

/** Presets ministeriais — ponto de partida opcional, copiados para a Igreja sem vínculo de sincronização. */
const PRESETS_GRADE_SEED: PresetGrade[] = [
  { id: 'PG-01', nome: 'Grade básica dominical', itens: [
    { tipoId: 'tp-ebd', titulo: 'Escola bíblica dominical', recorrencia: { tipo: 'semanal', diaSemana: 0 }, horario: '09:00', horarioFim: '10:30', publico: 'Geral', departamentoId: 'dep-ensino' },
    { tipoId: 'tp-celebracao', titulo: 'Culto de celebração', recorrencia: { tipo: 'semanal', diaSemana: 0 }, horario: '18:00', horarioFim: '20:00', publico: 'Geral' } ] },
  { id: 'PG-02', nome: 'Santa Ceia mensal (1º domingo)', itens: [
    { tipoId: 'tp-ceia', titulo: 'Santa Ceia', recorrencia: { tipo: 'mensal-posicao', posicao: 1, diaSemana: 0 }, horario: '09:00', horarioFim: '10:30', publico: 'Membros' } ] },
  { id: 'PG-03', nome: 'Culto de doutrina em dia de semana', itens: [
    { tipoId: 'tp-doutrina', titulo: 'Culto de doutrina', recorrencia: { tipo: 'semanal', diaSemana: 3 }, horario: '19:30', horarioFim: '21:00', publico: 'Geral' } ] }
];

/**
 * Séries em andamento na Igreja de Vila Constância. O propósito é finito e sequencial;
 * a campanha não tem quantidade final definida — no mock, o horizonte materializado
 * representa a projeção operacional, sem transformar “indefinida” em data final disfarçada.
 */
const SERIES_SEED: SerieProgramacao[] = [
  { id: 'SR-01', unidadeId: 'cong-vila-constancia', natureza: 'proposito', tema: '5 dias de gratidão', pregadores: 'Pr. Anselmo Duarte', tipoId: 'tp-oracao', recorrencia: { tipo: 'diaria' }, dataInicio: '2026-12-08', quantidadeOcorrencias: 5, horario: '19:30', horarioFim: '21:00', local: 'Igreja de Vila Constância', publico: 'Geral', status: 'ativa' },
  { id: 'SR-02', unidadeId: 'cong-vila-constancia', natureza: 'campanha', tema: 'Fé e perseverança', pregadores: 'Pr. Anselmo Duarte e convidados', tipoId: 'tp-celebracao', recorrencia: { tipo: 'semanal', diaSemana: 5 }, dataInicio: '2026-12-05', horario: '19:30', horarioFim: '21:30', local: 'Igreja de Vila Constância', publico: 'Geral', status: 'ativa' }
];


/**
 * Pipeline de batismo (F10). ED-01 é a edição de 29/11 realizada na Sede do Ministério aguardando
 * reconciliação pelas igrejas; Marcos Vinícius (P-0010) foi encaminhado pela Igreja de Vila Constância após
 * curso pré-batismo validado pastoralmente. ED-02 é a próxima edição planejada — cadência em geral
 * trimestral, organizada centralmente; fora de SP seria a estrutura regional/campo (D-0001).
 */
const BATISMO_EDICOES_SEED: BatismoEdicao[] = [
  { id: 'ED-01', organizadorId: 'sede', eventoId: 'E-33', data: '2026-11-29', horario: '10:00', local: 'Sede do Ministério', status: 'realizada', reconciliacao: [{ candidaturaId: 'CB-01' }] },
  { id: 'ED-02', organizadorId: 'sede', eventoId: 'E-34', data: '2027-02-28', horario: '10:00', local: 'Sede do Ministério', status: 'planejada', reconciliacao: [] }
];

const BATISMO_CANDIDATURAS_SEED: BatismoCandidatura[] = [
  { id: 'CB-01', pessoaId: 'P-0010', pessoa: 'Marcos Vinícius Teles', unidadeId: 'cong-vila-constancia', etapa: 'encaminhado', levantadoEm: '2026-09-15', responsavelPreparacao: 'Pr. Anselmo Duarte', edicaoId: 'ED-01',
    encontros: [
      { data: '2026-10-04', tema: 'O significado do batismo', presente: true },
      { data: '2026-10-11', tema: 'Fé, arrependimento e nova vida', presente: true },
      { data: '2026-10-18', tema: 'A vida na igreja local', presente: true },
      { data: '2026-10-25', tema: 'Compromisso e testemunho', presente: true }
    ],
    validadoPor: 'Pr. Anselmo Duarte', validadoEm: '2026-11-08' },
  { id: 'CB-02', pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', unidadeId: 'cong-vila-constancia', etapa: 'em-preparacao', levantadoEm: '2026-11-22', responsavelPreparacao: 'Pr. Anselmo Duarte',
    encontros: [ { data: '2026-11-29', tema: 'O significado do batismo', presente: true } ] }
];

function parseIsoDia(iso: string): Date {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}

function isoDia(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function somarDiasIso(iso: string, dias: number): string {
  const d = parseIsoDia(iso);
  d.setDate(d.getDate() + dias);
  return isoDia(d);
}

function matchRecorrencia(rec: RecorrenciaGrade, d: Date): boolean {
  switch (rec.tipo) {
    case 'diaria': return true;
    case 'semanal': return d.getDay() === rec.diaSemana;
    case 'mensal-dia': return d.getDate() === rec.diaMes;
    case 'mensal-posicao': return d.getDay() === rec.diaSemana && Math.ceil(d.getDate() / 7) === rec.posicao;
  }
}

/** Expande um item de grade em datas dentro do horizonte de materialização, respeitando a vigência. */
function expandirItemGrade(item: ItemGrade, deIso: string, ateIso: string): string[] {
  const inicio = item.vigenciaInicio > deIso ? item.vigenciaInicio : deIso;
  const limite = item.vigenciaFim && item.vigenciaFim < ateIso ? item.vigenciaFim : ateIso;
  const datas: string[] = [];
  const cursor = parseIsoDia(inicio);
  const fim = parseIsoDia(limite);
  while (cursor <= fim) {
    if (matchRecorrencia(item.recorrencia, cursor)) datas.push(isoDia(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return datas;
}

const HORIZONTE_GRADE_DIAS = 100;

/** Ocorrências materializadas de um item de grade, sem duplicar as já existentes (mesmo item + data). */
function ocorrenciasDaGrade(item: ItemGrade, existentes: EventItem[], hoje: string): EventItem[] {
  const fim = somarDiasIso(hoje, HORIZONTE_GRADE_DIAS);
  return expandirItemGrade(item, hoje, fim)
    .filter(data => !existentes.some(e => e.gradeItemId === item.id && e.data === data))
    .map(data => ({
      id: `EG-${item.id}-${data.replaceAll('-', '')}`,
      titulo: item.titulo,
      unidadeId: item.unidadeId,
      anfitriaoUnidadeId: item.unidadeId,
      departamentoId: item.departamentoId,
      tipoId: item.tipoId,
      origem: 'grade' as const,
      gradeItemId: item.id,
      data,
      horario: item.horario,
      horarioFim: item.horarioFim,
      local: item.local,
      publico: item.publico,
      status: 'agendado' as const
    }));
}

/** Ocorrências materializadas de uma série temática, sem duplicar mesma série + data. */
function ocorrenciasDaSerie(serie: SerieProgramacao, existentes: EventItem[], hoje: string): EventItem[] {
  const limite = somarDiasIso(hoje, HORIZONTE_GRADE_DIAS);
  const cursor = parseIsoDia(serie.dataInicio);
  const fim = parseIsoDia(limite);
  const ocorrencias: EventItem[] = [];
  let encontradas = 0;
  const rotulo = serie.natureza === 'campanha' ? 'Campanha' : 'Propósito';
  while (cursor <= fim) {
    if (matchRecorrencia(serie.recorrencia, cursor)) {
      encontradas += 1;
      const data = isoDia(cursor);
      if (data >= hoje && !existentes.some(e => e.serieId === serie.id && e.data === data) && !ocorrencias.some(e => e.data === data)) {
        ocorrencias.push({
          id: `ES-${serie.id}-${data.replaceAll('-', '')}`,
          titulo: `${rotulo} — ${serie.tema}`,
          unidadeId: serie.unidadeId,
          anfitriaoUnidadeId: serie.unidadeId,
          departamentoId: serie.departamentoId,
          tipoId: serie.tipoId,
          origem: 'serie' as const,
          serieId: serie.id,
          tema: serie.tema,
          pregadores: serie.pregadores,
          data,
          horario: serie.horario,
          horarioFim: serie.horarioFim,
          local: serie.local,
          publico: serie.publico,
          status: 'agendado' as const,
          observacao: serie.pregadores ? `Pregação: ${serie.pregadores}.` : undefined
        });
      }
      if (serie.quantidadeOcorrencias !== undefined && encontradas >= serie.quantidadeOcorrencias) break;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return ocorrencias;
}

/** Seed inicial de eventos: ocorrências manuais + materialização das grades e séries ativas no horizonte. */
function buildEventsSeed(): EventItem[] {
  const base = clone(EVENTS_SEED);
  const gerados: EventItem[] = [];
  for (const item of GRADE_SEED) {
    if (item.status !== 'ativo') continue;
    gerados.push(...ocorrenciasDaGrade(item, [...base, ...gerados], TODAY));
  }
  for (const serie of SERIES_SEED) {
    if (serie.status !== 'ativa') continue;
    gerados.push(...ocorrenciasDaSerie(serie, [...base, ...gerados], TODAY));
  }
  return [...base, ...gerados];
}

/**
 * Grupos congregacionais fictícios. A distribuição varia por igreja de propósito:
 * a Igreja de Vila Constância não tem grupo de homens nem coral; Monte Horebe não tem
 * jovens nem adolescentes, mas tem coral; Betel tem apenas senhoras e crianças.
 * Nem toda igreja tem todos os grupos — e isso não é erro de cadastro.
 */
const GROUPS_SEED: GroupItem[] = [
  // Igreja de Vila Constância — senhoras, jovens, adolescentes e crianças
  { id: 'G-10', nome: 'Grupo de senhoras', departamentoId: 'dep-senhoras', unidadeId: 'cong-vila-constancia', dia: 'domingo' },
  { id: 'G-11', nome: 'Grupo de jovens', departamentoId: 'dep-jovens', unidadeId: 'cong-vila-constancia', dia: 'quinta' },
  { id: 'G-12', nome: 'Grupo de adolescentes', departamentoId: 'dep-adolescentes', unidadeId: 'cong-vila-constancia', dia: 'sábado' },
  { id: 'G-13', nome: 'Grupo de crianças', departamentoId: 'dep-criancas', unidadeId: 'cong-vila-constancia', dia: 'domingo' },
  { id: 'G-14', nome: 'Equipe de acolhimento', departamentoId: 'dep-acolhimento', unidadeId: 'cong-vila-constancia', dia: 'domingo' },
  { id: 'G-01', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'cong-vila-constancia', dia: 'domingo', tipoRevista: 'adultos' },
  { id: 'G-04', nome: 'EBD — classe de jovens', departamentoId: 'dep-ensino', unidadeId: 'cong-vila-constancia', dia: 'domingo', tipoRevista: 'jovens' },
  // Igreja Monte Horebe — senhoras, homens e coral
  { id: 'G-20', nome: 'Grupo de senhoras', departamentoId: 'dep-senhoras', unidadeId: 'cong-horebe', dia: 'domingo' },
  { id: 'G-21', nome: 'Grupo de homens', departamentoId: 'dep-homens', unidadeId: 'cong-horebe', dia: 'sábado' },
  { id: 'G-22', nome: 'Coral', departamentoId: 'dep-coral', unidadeId: 'cong-horebe', dia: 'quinta' },
  // Igreja Betel — apenas senhoras e crianças
  { id: 'G-30', nome: 'Grupo de senhoras', departamentoId: 'dep-senhoras', unidadeId: 'cong-betel', dia: 'domingo' },
  { id: 'G-31', nome: 'Grupo de crianças', departamentoId: 'dep-criancas', unidadeId: 'cong-betel', dia: 'domingo' },
  { id: 'G-32', nome: 'Círculo de oração', departamentoId: 'dep-oracao', unidadeId: 'cong-betel', dia: 'sexta' },
  // Sede Setorial Cidade Ademar — jovens
  { id: 'G-40', nome: 'Grupo de jovens', departamentoId: 'dep-jovens', unidadeId: 'sede-cidade-ademar', dia: 'sábado' },
  // Sede do Ministério — ação social
  { id: 'G-05', nome: 'Equipe de ação social', departamentoId: 'dep-social', unidadeId: 'sede', dia: 'sábado' },
  // Pacote mínimo de operação local: sedes e igrejas têm EBD e equipe de acolhimento próprios
  { id: 'G-50', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'sede', dia: 'domingo', tipoRevista: 'adultos' },
  { id: 'G-51', nome: 'Equipe de acolhimento', departamentoId: 'dep-acolhimento', unidadeId: 'sede', dia: 'domingo' },
  { id: 'G-52', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'sede-cidade-ademar', dia: 'domingo', tipoRevista: 'adultos' },
  { id: 'G-53', nome: 'Equipe de acolhimento', departamentoId: 'dep-acolhimento', unidadeId: 'sede-cidade-ademar', dia: 'domingo' },
  { id: 'G-60', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'cong-horebe', dia: 'domingo', tipoRevista: 'adultos' },
  { id: 'G-61', nome: 'Equipe de acolhimento', departamentoId: 'dep-acolhimento', unidadeId: 'cong-horebe', dia: 'domingo' },
  { id: 'G-70', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'cong-betel', dia: 'domingo', tipoRevista: 'adultos' },
  { id: 'G-71', nome: 'Equipe de acolhimento', departamentoId: 'dep-acolhimento', unidadeId: 'cong-betel', dia: 'domingo' },
  { id: 'G-80', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'cong-nova', dia: 'domingo', tipoRevista: 'adultos' },
  { id: 'G-81', nome: 'Equipe de acolhimento', departamentoId: 'dep-acolhimento', unidadeId: 'cong-nova', dia: 'domingo' },
  { id: 'G-90', nome: 'EBD — classe de adultos', departamentoId: 'dep-ensino', unidadeId: 'sede-sul', dia: 'domingo', tipoRevista: 'adultos' },
  { id: 'G-91', nome: 'Equipe de acolhimento', departamentoId: 'dep-acolhimento', unidadeId: 'sede-sul', dia: 'domingo' }
];

const SCALES_SEED: ScaleItem[] = [
  // Ensino
  { id: 'ES-901', eventoId: 'E-02', evento: 'Escola bíblica dominical', funcao: 'Professor', pessoaId: 'P-0015', pessoa: 'Daniel Moraes', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-ensino', data: '2026-12-06', status: 'confirmada', publicada: true },
  // Jovens cantam no culto de 06/12 — regente confirmado, uma vocal pendente
  { id: 'ES-910', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-06', status: 'confirmada', publicada: true },
  { id: 'ES-911', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-06', status: 'pendente', publicada: true },
  { id: 'ES-912', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0028', pessoa: 'Camila Duarte Serrano', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-06', status: 'confirmada', publicada: true },
  // Ensaio de quinta
  { id: 'ES-920', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0023', pessoa: 'Andréia Cristina Melo', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', data: '2026-12-06', status: 'confirmada', publicada: true },
  { id: 'ES-921', eventoId: 'E-21', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0022', pessoa: 'Raquel Domingues Pinto', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', data: '2026-12-06', status: 'pendente', publicada: true },
  { id: 'ES-913', eventoId: 'E-22', evento: 'Ensaio do grupo de jovens', funcao: 'Regente', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-10', status: 'pendente', publicada: true },
  // Culto evangelístico 13/12 — regente titular substituído
  { id: 'ES-914', eventoId: 'E-08', evento: 'Culto evangelístico', funcao: 'Regente', pessoaId: 'P-0027', pessoa: 'Vitor Hugo Almeida Prado', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-13', status: 'substituicao', publicada: true },
  { id: 'ES-915', eventoId: 'E-08', evento: 'Culto evangelístico', funcao: 'Vocal', pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-13', status: 'confirmada', publicada: true },
  { id: 'ES-903', eventoId: 'E-08', evento: 'Culto evangelístico', funcao: 'Portaria', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', unidadeId: 'cong-vila-constancia', data: '2026-12-13', status: 'substituicao', publicada: true },
  // Senhoras cantam no culto de 20/12
  { id: 'ES-916', eventoId: 'E-23', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0023', pessoa: 'Andréia Cristina Melo', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', data: '2026-12-20', status: 'pendente', publicada: true },
  { id: 'ES-917', eventoId: 'E-23', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0022', pessoa: 'Raquel Domingues Pinto', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', data: '2026-12-20', status: 'pendente', publicada: true },
  // Jovens no culto de 27/12 — escala ainda em rascunho, cabe ao líder publicar
  { id: 'ES-922', eventoId: 'E-23', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-20', status: 'pendente', publicada: true },
  { id: 'ES-923', eventoId: 'E-23', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-20', status: 'confirmada', publicada: true },
  { id: 'ES-918', eventoId: 'E-24', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-27', status: 'pendente', publicada: false },
  { id: 'ES-919', eventoId: 'E-24', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0028', pessoa: 'Camila Duarte Serrano', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', data: '2026-12-27', status: 'pendente', publicada: false },
  { id: 'ES-924', eventoId: 'E-24', evento: 'Culto de celebração', funcao: 'Regente', pessoaId: 'P-0023', pessoa: 'Andréia Cristina Melo', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', data: '2026-12-27', status: 'pendente', publicada: false },
  { id: 'ES-925', eventoId: 'E-24', evento: 'Culto de celebração', funcao: 'Vocal', pessoaId: 'P-0022', pessoa: 'Raquel Domingues Pinto', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', data: '2026-12-27', status: 'pendente', publicada: false },
  // Outras igrejas
  { id: 'ES-902', eventoId: 'E-05', evento: 'Ensaio do coral', funcao: 'Regente', pessoaId: 'P-0031', pessoa: 'Anderson Luiz Barbosa', unidadeId: 'cong-horebe', departamentoId: 'dep-coral', data: '2026-12-10', status: 'pendente', publicada: true },
  { id: 'ES-904', eventoId: 'E-06', evento: 'Círculo de oração', funcao: 'Coordenação', pessoaId: 'P-0008', pessoa: 'Tiago Henrique Ferreira', unidadeId: 'cong-betel', departamentoId: 'dep-oracao', data: '2026-12-11', status: 'pendente', publicada: true },
  { id: 'ES-905', eventoId: 'E-04', evento: 'Reunião de líderes do setor', funcao: 'Secretaria de apoio', pessoaId: 'P-0009', pessoa: 'Beatriz Cardoso Pires', unidadeId: 'sede-cidade-ademar', departamentoId: 'dep-ensino', data: '2026-12-08', status: 'pendente', publicada: false },
  { id: 'ES-906', eventoId: 'E-01', evento: 'Culto de celebração', funcao: 'Recepção', pessoaId: 'P-0012', pessoa: 'Cícero Botelho Reis', unidadeId: 'sede', data: '2026-12-06', status: 'confirmada', publicada: true },
  { id: 'ES-930', eventoId: 'E-35', evento: 'Escola bíblica dominical', funcao: 'Professor', pessoaId: 'P-0003', pessoa: 'Ana Beatriz Souza', unidadeId: 'sede', departamentoId: 'dep-ensino', data: '2026-12-06', status: 'confirmada', publicada: true },
  { id: 'ES-931', eventoId: 'E-36', evento: 'Escola bíblica dominical', funcao: 'Professor', pessoaId: 'P-0013', pessoa: 'Débora Lins Freire', unidadeId: 'sede-cidade-ademar', departamentoId: 'dep-ensino', data: '2026-12-06', status: 'confirmada', publicada: true }
];

const NOTICES_SEED: NoticeItem[] = [
  { id: 'A-01', titulo: 'Ensaio geral', audiencia: 'Departamento', departamentoId: 'dep-coral', unidadeId: 'cong-horebe', data: '2026-12-02', ciencia: 64 },
  { id: 'A-10', titulo: 'Levantamento de fundos — Congresso de jovens 2027', audiencia: 'Departamento', departamentoId: 'dep-jovens', unidadeId: 'cong-vila-constancia', data: '2026-12-03', ciencia: 58 },
  { id: 'A-11', titulo: 'Escala de domingo publicada', audiencia: 'Departamento', departamentoId: 'dep-jovens', unidadeId: 'cong-vila-constancia', data: '2026-12-04', ciencia: 72 },
  { id: 'A-12', titulo: 'Datas dos congressos de 2027 definidas pela Sede Setorial', audiencia: 'Liderança', unidadeId: 'setor-cidade-ademar', data: '2026-12-01', ciencia: 45, ciencias: [{ pessoaId: 'P-0017', pessoa: 'Rafael Costa Almeida', data: '2026-12-02' }, { pessoaId: 'P-0018', pessoa: 'Priscila Nunes Valério', data: '2026-12-03' }] },
  { id: 'A-02', titulo: 'Reunião de secretarias', audiencia: 'Liderança', unidadeId: 'setor-cidade-ademar', data: '2026-12-01', ciencia: 41 },
  { id: 'A-03', titulo: 'Campanha social', audiencia: 'Toda a igreja', departamentoId: 'dep-social', unidadeId: 'ministerio', data: '2026-11-30', ciencia: 28 },
  { id: 'A-13', titulo: 'Reunião de regentes — repertório do trimestre', audiencia: 'Regentes', unidadeId: 'cong-vila-constancia', data: '2026-12-02', ciencia: 33, ciencias: [{ pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', data: '2026-12-02' }] },
  { id: 'A-14', titulo: 'Chá de senhoras — inscrições abertas', audiencia: 'Grupos específicos', grupoIds: ['G-10'], unidadeId: 'cong-vila-constancia', data: '2026-12-03', ciencia: 49, ciencias: [{ pessoaId: 'P-0021', pessoa: 'Eunice Barbosa Cavalcante', data: '2026-12-03' }, { pessoaId: 'P-0023', pessoa: 'Andréia Cristina Melo', data: '2026-12-04' }] },
  { id: 'A-15', titulo: 'Vigília de jovens — confirmação de participação', audiencia: 'Grupos específicos', grupoIds: ['G-11'], unidadeId: 'cong-vila-constancia', data: '2026-12-04', ciencia: 61, ciencias: [{ pessoaId: 'P-0017', pessoa: 'Rafael Costa Almeida', data: '2026-12-04' }, { pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', data: '2026-12-04' }, { pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', data: '2026-12-05' }] }
];

/**
 * Lançamentos financeiros fictícios. A cobertura é proposital: novembro é a competência
 * em fechamento e dezembro já tem movimento solto — exercita o ciclo de competências.
 * Comprovantes faltam em parte dos lançamentos de propósito (dor real da tesouraria).
 */
const TRANSACTIONS_SEED: TransactionItem[] = [
  { id: 'L-501', descricao: 'Contribuição — culto de domingo', unidadeId: 'cong-vila-constancia', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 125000, data: '2026-11-30', status: 'conciliado', conta: 'Caixa físico', comprovanteNome: 'resumo-culto-30-11.pdf' },
  { id: 'L-502', descricao: 'Oferta — ação social', unidadeId: 'sede', categoria: 'Ofertas destinadas', tipo: 'entrada', valorCentavos: 86000, data: '2026-11-30', status: 'pendente', conta: 'Caixa físico' },
  { id: 'L-503', descricao: 'Conta de energia', unidadeId: 'cong-horebe', categoria: 'Utilidades', tipo: 'saida', valorCentavos: 42050, data: '2026-11-29', status: 'conciliado', conta: 'Conta bancária', comprovanteNome: 'energia-novembro.pdf' },
  { id: 'L-504', descricao: 'Material da EBD', unidadeId: 'cong-vila-constancia', categoria: 'Ensino', tipo: 'saida', valorCentavos: 31890, data: '2026-11-28', status: 'pendente', conta: 'Conta bancária' },
  { id: 'L-505', descricao: 'Repasse recebido da Sede Setorial', unidadeId: 'cong-vila-constancia', categoria: 'Repasse interno', tipo: 'entrada', valorCentavos: 75000, data: '2026-11-27', status: 'conciliado', movimentoInterno: true, parLancamentoId: 'L-506', conta: 'Conta bancária' },
  { id: 'L-506', descricao: 'Repasse enviado à Igreja de Vila Constância', unidadeId: 'sede-cidade-ademar', categoria: 'Repasse interno', tipo: 'saida', valorCentavos: 75000, data: '2026-11-27', status: 'conciliado', movimentoInterno: true, parLancamentoId: 'L-505', conta: 'Conta bancária', comprovanteNome: 'pix-repasse-27-11.pdf' },
  { id: 'L-507', descricao: 'Contribuição — Nova Aliança', unidadeId: 'cong-nova', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 98000, data: '2026-11-30', status: 'pendente', conta: 'Caixa físico' },
  { id: 'L-508', descricao: 'Aluguel do salão', unidadeId: 'cong-betel', categoria: 'Ocupação', tipo: 'saida', valorCentavos: 120000, data: '2026-11-26', status: 'conciliado', conta: 'Conta bancária' },
  { id: 'L-509', descricao: 'Contribuição — culto de quarta-feira', unidadeId: 'cong-horebe', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 65000, data: '2026-12-02', status: 'pendente', conta: 'Caixa físico' },
  { id: 'L-510', descricao: 'Contribuição — culto de domingo', unidadeId: 'cong-vila-constancia', categoria: 'Dízimos e ofertas', tipo: 'entrada', valorCentavos: 118000, data: '2026-12-01', status: 'conciliado', conta: 'Caixa físico', comprovanteNome: 'resumo-culto-01-12.pdf' },
  { id: 'L-511', descricao: 'Conta de água', unidadeId: 'sede-cidade-ademar', categoria: 'Utilidades', tipo: 'saida', valorCentavos: 38200, data: '2026-12-02', status: 'pendente', conta: 'Conta bancária' }
];

/**
 * Prestações de contas fictícias da competência em fechamento (2026-11). Betel segue
 * com divergência entre o declarado e o esperado — o caso que a homologação precisa
 * esclarecer. Dezembro ainda não tem prestações: são abertas no fluxo, não na fixture.
 */
const PRESTACOES_SEED: PrestacaoContas[] = [
  { id: 'PC-01', unidadeId: 'cong-vila-constancia', periodo: '2026-11', competencia: '2026-11', status: 'aberta', valorEsperadoCentavos: 125000, valorRecebidoCentavos: 125000 },
  { id: 'PC-02', unidadeId: 'cong-horebe', periodo: '2026-11', competencia: '2026-11', status: 'aberta', valorEsperadoCentavos: 90000, valorRecebidoCentavos: 90000 },
  { id: 'PC-03', unidadeId: 'cong-betel', periodo: '2026-11', competencia: '2026-11', status: 'em-conferencia', valorEsperadoCentavos: 80000, valorRecebidoCentavos: 72000, fechadaEm: '2026-12-01', recebidaEm: '2026-12-02', recebidaPor: 'Tesouraria da Sede Setorial Cidade Ademar' },
  { id: 'PC-04', unidadeId: 'sede', periodo: '2026-11', competencia: '2026-11', status: 'aberta', valorEsperadoCentavos: 220000, valorRecebidoCentavos: 220000 },
  { id: 'PC-05', unidadeId: 'cong-nova', periodo: '2026-11', competencia: '2026-11', status: 'aberta', valorEsperadoCentavos: 98000, valorRecebidoCentavos: 98000 },
  { id: 'PC-06', unidadeId: 'sede-cidade-ademar', periodo: '2026-11', competencia: '2026-11', status: 'enviada', valorEsperadoCentavos: 75000, valorRecebidoCentavos: 75000, fechadaEm: '2026-12-02' }
];

/**
 * Circulação formal de relatórios e peças de prestação. O envio local não vira
 * conhecimento automático do superior: alguém recebe, confere, aceita ou devolve.
 */
const REPORT_SUBMISSIONS_SEED: ReportSubmission[] = [
  { id: 'RC-01', tipo: 'Rol de membros e pendências cadastrais', dominio: 'secretaria', unidadeId: 'cong-vila-constancia', competencia: '2026-11', destinoNivel: 'sede-setorial', status: 'em-conferencia', enviadoEm: '2026-12-01', resumo: '19 pessoas ativas; 4 cadastros com pendência de contato ou foto.', linhas: 23, recebidoEm: '2026-12-02', recebidoPor: 'Secretaria da Sede Setorial Cidade Ademar' },
  { id: 'RC-02', tipo: 'Resumo financeiro da prestação', dominio: 'tesouraria', unidadeId: 'cong-betel', competencia: '2026-11', destinoNivel: 'sede-setorial', status: 'enviado', enviadoEm: '2026-12-01', resumo: 'Resumo acompanha a prestação com diferença de R$ 80,00 entre esperado e recebido.', linhas: 11 },
  { id: 'RC-03', tipo: 'Ata de assembleia administrativa', dominio: 'governo', unidadeId: 'cong-horebe', competencia: '2026-11', destinoNivel: 'sede-setorial', status: 'devolvido', enviadoEm: '2026-11-30', resumo: 'Ata sem lista de presença anexada; devolvida para complementação.', linhas: 6, devolucao: 'Anexar lista de presença e assinatura dos signatários.' },
  { id: 'RC-04', tipo: 'Consolidado setorial de secretaria', dominio: 'governo', unidadeId: 'sede-cidade-ademar', competencia: '2026-11', destinoNivel: 'sede-ministerio', status: 'enviado', enviadoEm: '2026-12-02', resumo: 'Consolidado das igrejas do Setor 8 — Cidade Ademar com cobertura de 3 de 4 igrejas.', linhas: 4 },
  { id: 'RC-05', tipo: 'Relatório financeiro consolidado do setor', dominio: 'tesouraria', unidadeId: 'sede-cidade-ademar', competencia: '2026-11', destinoNivel: 'sede-ministerio', status: 'em-conferencia', enviadoEm: '2026-12-02', resumo: 'Resumo agregado por igreja, sem lançamentos nominais; prestação da própria sede segue anexa.', linhas: 8, recebidoEm: '2026-12-03', recebidoPor: 'Tesouraria da Sede do Ministério' },
  { id: 'RC-06', tipo: 'Resumo financeiro da prestação', dominio: 'tesouraria', unidadeId: 'cong-nova', competencia: '2026-11', destinoNivel: 'sede-setorial', status: 'enviado', enviadoEm: '2026-12-01', resumo: 'Primeira prestação da unidade no ciclo, aguardando conferência setorial.', linhas: 9 }
];

const ACCESSES_SEED: AccessGrant[] = [
  { id: 'AC-01', pessoaId: 'P-0003', pessoa: 'Ana Beatriz Souza', papel: 'SECRETARIA', unidadeId: 'ministerio', abrangencia: 'UNIDADE_E_SUBORDINADAS', vigenciaInicio: '2026-01-01', vigenciaFim: '2026-12-31' },
  { id: 'AC-02', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', papel: 'TESOUREIRO', unidadeId: 'cong-vila-constancia', abrangencia: 'SOMENTE_UNIDADE', vigenciaInicio: '2026-06-01', vigenciaFim: '2027-05-31' },
  { id: 'AC-03', pessoaId: 'P-0004', pessoa: 'Pedro Henrique Lima', papel: 'LIDER', unidadeId: 'sede-cidade-ademar', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-ensino', vigenciaInicio: '2026-01-01', vigenciaFim: '2026-12-31' },
  { id: 'AC-04', pessoaId: 'P-0007', pessoa: 'Rute Almeida Nogueira', papel: 'LIDER', unidadeId: 'cong-horebe', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-criancas', vigenciaInicio: '2026-03-01', vigenciaFim: '2027-02-28' },
  { id: 'AC-05', pessoaId: 'P-0008', pessoa: 'Tiago Henrique Ferreira', papel: 'LIDER', unidadeId: 'cong-betel', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-oracao', vigenciaInicio: '2026-11-20', vigenciaFim: '2027-11-19' },
  { id: 'AC-06', pessoaId: 'P-0016', pessoa: 'Solange Aparecida Diniz', papel: 'SECRETARIA', unidadeId: 'cong-betel', abrangencia: 'SOMENTE_UNIDADE', vigenciaInicio: '2026-11-25', vigenciaFim: '2027-11-24' },
  { id: 'AC-07', pessoaId: 'P-0017', pessoa: 'Rafael Costa Almeida', papel: 'LIDER', unidadeId: 'cong-vila-constancia', abrangencia: 'SOMENTE_UNIDADE', departamentoId: 'dep-jovens', vigenciaInicio: '2026-03-01', vigenciaFim: '2027-02-28' }
];


/**
 * Vínculos de participação em coletivos (SPEC-F09). A sobreposição é proposital:
 * a mesma pessoa participa de grupo congregacional e de sala de EBD — e as
 * populações de sala e grupo são independentes. Liderança, regência e professorado
 * são nomeações tipadas (NOMEACOES_SEED), nunca duplicadas no vínculo.
 */
/** Chamadas de EBD — Marcos Vinícius (P-0010, candidato a batismo) falta 3 domingos seguidos: caso de cuidado pastoral. */
const CHAMADAS_SEED: ChamadaItem[] = [
  { id: 'CH-01', salaId: 'G-01', unidadeId: 'cong-vila-constancia', data: '2026-11-08', professor: 'Daniel Moraes', registros: [
    { pessoaId: 'P-0015', pessoa: 'Daniel Moraes', presente: true }, { pessoaId: 'P-0001', pessoa: 'Maria Fernanda Ribeiro', presente: true },
    { pessoaId: 'P-0021', pessoa: 'Eunice Barbosa Cavalcante', presente: true }, { pessoaId: 'P-0010', pessoa: 'Marcos Vinícius Teles', presente: true },
    { pessoaId: 'P-0014', pessoa: 'Sônia Regina Batista', presente: true } ] },
  { id: 'CH-02', salaId: 'G-01', unidadeId: 'cong-vila-constancia', data: '2026-11-15', professor: 'Daniel Moraes', registros: [
    { pessoaId: 'P-0015', pessoa: 'Daniel Moraes', presente: true }, { pessoaId: 'P-0001', pessoa: 'Maria Fernanda Ribeiro', presente: true },
    { pessoaId: 'P-0021', pessoa: 'Eunice Barbosa Cavalcante', presente: true }, { pessoaId: 'P-0010', pessoa: 'Marcos Vinícius Teles', presente: false },
    { pessoaId: 'P-0014', pessoa: 'Sônia Regina Batista', presente: true }, { pessoaId: 'VIS-01', pessoa: 'visitante — acompanhante da irmã Eunice', presente: true, visitante: true } ] },
  { id: 'CH-03', salaId: 'G-01', unidadeId: 'cong-vila-constancia', data: '2026-11-22', professor: 'Daniel Moraes', registros: [
    { pessoaId: 'P-0015', pessoa: 'Daniel Moraes', presente: true }, { pessoaId: 'P-0001', pessoa: 'Maria Fernanda Ribeiro', presente: false },
    { pessoaId: 'P-0021', pessoa: 'Eunice Barbosa Cavalcante', presente: false }, { pessoaId: 'P-0010', pessoa: 'Marcos Vinícius Teles', presente: false },
    { pessoaId: 'P-0014', pessoa: 'Sônia Regina Batista', presente: true } ] },
  { id: 'CH-04', salaId: 'G-01', unidadeId: 'cong-vila-constancia', data: '2026-11-29', professor: 'Daniel Moraes', registros: [
    { pessoaId: 'P-0015', pessoa: 'Daniel Moraes', presente: true }, { pessoaId: 'P-0001', pessoa: 'Maria Fernanda Ribeiro', presente: true },
    { pessoaId: 'P-0021', pessoa: 'Eunice Barbosa Cavalcante', presente: true }, { pessoaId: 'P-0010', pessoa: 'Marcos Vinícius Teles', presente: false },
    { pessoaId: 'P-0014', pessoa: 'Sônia Regina Batista', presente: true } ] },
  { id: 'CH-05', salaId: 'G-04', unidadeId: 'cong-vila-constancia', data: '2026-11-29', professor: 'João Pedro Santos', registros: [
    { pessoaId: 'P-0002', pessoa: 'João Pedro Santos', presente: true }, { pessoaId: 'P-0017', pessoa: 'Rafael Costa Almeida', presente: true },
    { pessoaId: 'P-0018', pessoa: 'Priscila Nunes Valério', presente: true }, { pessoaId: 'P-0028', pessoa: 'Camila Duarte Serrano', presente: false } ] },
];

const RECESSOS_EBD_SEED: RecessoEbd[] = [
  { id: 'RE-01', unidadeId: 'cong-vila-constancia', data: '2026-11-01', motivo: 'Recesso após congresso local' },
  { id: 'RE-02', unidadeId: 'cong-vila-constancia', data: '2026-12-27', motivo: 'Recesso de fim de ano' }
];

const PEDIDOS_REVISTAS_SEED: PedidoRevistas[] = [];

const PARTICIPACOES_SEED: Participacao[] = [
  // Igreja de Vila Constância — senhoras
  { id: 'PA-001', pessoaId: 'P-0021', grupoId: 'G-10', inicio: '2024-02-01' },
  { id: 'PA-002', pessoaId: 'P-0022', grupoId: 'G-10', inicio: '2024-02-01' },
  { id: 'PA-003', pessoaId: 'P-0023', grupoId: 'G-10', inicio: '2024-06-01' },
  { id: 'PA-004', pessoaId: 'P-0001', grupoId: 'G-10', inicio: '2024-03-10' },
  { id: 'PA-005', pessoaId: 'P-0025', grupoId: 'G-10', inicio: '2025-01-12' },
  { id: 'PA-006', pessoaId: 'P-0026', grupoId: 'G-10', inicio: '2025-08-03' },
  // Esperança — jovens
  { id: 'PA-007', pessoaId: 'P-0017', grupoId: 'G-11', inicio: '2023-05-01' },
  { id: 'PA-008', pessoaId: 'P-0018', grupoId: 'G-11', inicio: '2023-05-01' },
  { id: 'PA-009', pessoaId: 'P-0019', grupoId: 'G-11', inicio: '2023-09-01' },
  { id: 'PA-010', pessoaId: 'P-0020', grupoId: 'G-11', inicio: '2024-02-01' },
  { id: 'PA-011', pessoaId: 'P-0028', grupoId: 'G-11', inicio: '2024-04-14' },
  { id: 'PA-012', pessoaId: 'P-0029', grupoId: 'G-11', inicio: '2025-02-09' },
  // Esperança — adolescentes
  { id: 'PA-013', pessoaId: 'P-0024', grupoId: 'G-12', inicio: '2024-01-01' },
  { id: 'PA-014', pessoaId: 'P-0027', grupoId: 'G-12', inicio: '2024-05-01' },
  // Esperança — crianças (participantes adultos: equipe)
  { id: 'PA-015', pessoaId: 'P-0025', grupoId: 'G-13', inicio: '2023-03-01' },
  { id: 'PA-016', pessoaId: 'P-0026', grupoId: 'G-13', inicio: '2023-03-01' },
  // Esperança — equipe de acolhimento (quem anota visitantes no culto e faz os contatos da semana)
  { id: 'PA-047', pessoaId: 'P-0024', grupoId: 'G-14', inicio: '2025-04-01' },
  { id: 'PA-048', pessoaId: 'P-0018', grupoId: 'G-14', inicio: '2025-04-01' },
  { id: 'PA-049', pessoaId: 'P-0026', grupoId: 'G-14', inicio: '2025-09-01' },
  // Esperança — EBD adultos (matrículas independentes dos grupos)
  { id: 'PA-017', pessoaId: 'P-0015', grupoId: 'G-01', inicio: '2022-01-01' },
  { id: 'PA-018', pessoaId: 'P-0001', grupoId: 'G-01', inicio: '2022-01-01' },
  { id: 'PA-019', pessoaId: 'P-0021', grupoId: 'G-01', inicio: '2023-01-01' },
  { id: 'PA-020', pessoaId: 'P-0010', grupoId: 'G-01', inicio: '2024-01-01' },
  { id: 'PA-021', pessoaId: 'P-0014', grupoId: 'G-01', inicio: '2022-06-01' },
  // Esperança — EBD jovens
  { id: 'PA-022', pessoaId: 'P-0002', grupoId: 'G-04', inicio: '2023-01-01' },
  { id: 'PA-023', pessoaId: 'P-0017', grupoId: 'G-04', inicio: '2023-01-01' },
  { id: 'PA-024', pessoaId: 'P-0018', grupoId: 'G-04', inicio: '2024-01-01' },
  { id: 'PA-025', pessoaId: 'P-0028', grupoId: 'G-04', inicio: '2025-01-01' },
  // Monte Horebe
  { id: 'PA-026', pessoaId: 'P-0030', grupoId: 'G-20', inicio: '2023-01-01' },
  { id: 'PA-027', pessoaId: 'P-0011', grupoId: 'G-20', inicio: '2023-01-01' },
  { id: 'PA-028', pessoaId: 'P-0005', grupoId: 'G-20', inicio: '2024-06-01' },
  { id: 'PA-029', pessoaId: 'P-0004', grupoId: 'G-21', inicio: '2022-01-01' },
  { id: 'PA-030', pessoaId: 'P-0031', grupoId: 'G-21', inicio: '2022-01-01' },
  { id: 'PA-031', pessoaId: 'P-0011', grupoId: 'G-22', inicio: '2022-03-01' },
  { id: 'PA-032', pessoaId: 'P-0031', grupoId: 'G-22', inicio: '2022-03-01' },
  { id: 'PA-033', pessoaId: 'P-0005', grupoId: 'G-22', inicio: '2023-05-01' },
  { id: 'PA-034', pessoaId: 'P-0030', grupoId: 'G-22', inicio: '2024-01-01' },
  // Betel
  { id: 'PA-035', pessoaId: 'P-0016', grupoId: 'G-30', inicio: '2025-01-01' },
  { id: 'PA-036', pessoaId: 'P-0034', grupoId: 'G-30', inicio: '2025-01-01' },
  { id: 'PA-037', pessoaId: 'P-0007', grupoId: 'G-31', inicio: '2024-03-01' },
  { id: 'PA-038', pessoaId: 'P-0034', grupoId: 'G-31', inicio: '2024-03-01' },
  { id: 'PA-039', pessoaId: 'P-0008', grupoId: 'G-32', inicio: '2025-11-01' },
  { id: 'PA-040', pessoaId: 'P-0016', grupoId: 'G-32', inicio: '2025-11-01' },
  // Sede Setorial Cidade Ademar — a sede também é igreja local: tem seus próprios grupos
  { id: 'PA-041', pessoaId: 'P-0032', grupoId: 'G-40', inicio: '2022-01-01' },
  { id: 'PA-042', pessoaId: 'P-0033', grupoId: 'G-40', inicio: '2022-01-01' },
  { id: 'PA-043', pessoaId: 'P-0013', grupoId: 'G-40', inicio: '2023-06-01' },
  // Sede do Ministério — idem
  { id: 'PA-044', pessoaId: 'P-0009', grupoId: 'G-05', inicio: '2021-01-01' },
  { id: 'PA-045', pessoaId: 'P-0003', grupoId: 'G-05', inicio: '2022-01-01' },
  { id: 'PA-046', pessoaId: 'P-0012', grupoId: 'G-05', inicio: '2023-01-01' }
];

const NOMEACOES_SEED: Nomeacao[] = [
  // Nomeações administrativas/departamentais já existentes — agora tipadas
  { id: 'N-001', pessoaId: 'P-0003', pessoa: 'Ana Beatriz Souza', tipo: 'secretaria-local', funcao: 'Secretaria local', unidadeId: 'sede', inicio: '2026-01-01', autoridade: 'Dirigente' },
  { id: 'N-002', pessoaId: 'P-0004', pessoa: 'Pedro Henrique Lima', tipo: 'coordenador-departamento', funcao: 'Coordenador setorial de ensino', unidadeId: 'setor-cidade-ademar', departamentoId: 'dep-ensino', inicio: '2026-01-01', autoridade: 'Pastor setorial' },
  { id: 'N-003', pessoaId: 'P-0007', pessoa: 'Rute Almeida Nogueira', tipo: 'lider-coletivo', funcao: 'Líder do grupo de crianças', unidadeId: 'cong-betel', departamentoId: 'dep-criancas', grupoId: 'G-31', inicio: '2026-03-01', autoridade: 'Dirigente local', interina: true },
  { id: 'N-004', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', tipo: 'tesoureiro-local', funcao: 'Tesoureiro local', unidadeId: 'cong-vila-constancia', inicio: '2026-06-01', autoridade: 'Dirigente local' },

  // Igreja de Vila Constância — lideranças e regências dos grupos congregacionais
  { id: 'N-005', pessoaId: 'P-0021', pessoa: 'Eunice Barbosa Cavalcante', tipo: 'lider-coletivo', funcao: 'Líder do grupo de senhoras', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', grupoId: 'G-10', inicio: '2024-02-01', autoridade: 'Dirigente local' },
  { id: 'N-006', pessoaId: 'P-0022', pessoa: 'Raquel Domingues Pinto', tipo: 'lider-coletivo', funcao: 'Líder do grupo de senhoras', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', grupoId: 'G-10', inicio: '2024-02-01', autoridade: 'Dirigente local' },
  { id: 'N-007', pessoaId: 'P-0023', pessoa: 'Andréia Cristina Melo', tipo: 'regente-coletivo', funcao: 'Regente do grupo de senhoras', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-senhoras', grupoId: 'G-10', inicio: '2024-06-01', autoridade: 'Dirigente local' },
  { id: 'N-008', pessoaId: 'P-0017', pessoa: 'Rafael Costa Almeida', tipo: 'lider-coletivo', funcao: 'Líder do grupo de jovens', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', grupoId: 'G-11', inicio: '2023-05-01', autoridade: 'Dirigente local' },
  { id: 'N-009', pessoaId: 'P-0018', pessoa: 'Priscila Nunes Valério', tipo: 'lider-coletivo', funcao: 'Líder do grupo de jovens', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', grupoId: 'G-11', inicio: '2023-05-01', autoridade: 'Dirigente local' },
  { id: 'N-010', pessoaId: 'P-0019', pessoa: 'Gabriel Santana Pires', tipo: 'regente-coletivo', funcao: 'Regente do grupo de jovens', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', grupoId: 'G-11', inicio: '2023-09-01', autoridade: 'Dirigente local' },
  { id: 'N-011', pessoaId: 'P-0020', pessoa: 'Larissa Monteiro Rezende', tipo: 'regente-coletivo', funcao: 'Regente do grupo de jovens', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-jovens', grupoId: 'G-11', inicio: '2024-02-01', autoridade: 'Dirigente local' },
  { id: 'N-012', pessoaId: 'P-0024', pessoa: 'Jéssica Ribeiro Coutinho', tipo: 'lider-coletivo', funcao: 'Líder do grupo de adolescentes', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-adolescentes', grupoId: 'G-12', inicio: '2024-01-01', autoridade: 'Dirigente local' },
  { id: 'N-013', pessoaId: 'P-0027', pessoa: 'Vitor Hugo Almeida Prado', tipo: 'regente-coletivo', funcao: 'Regente do grupo de adolescentes', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-adolescentes', grupoId: 'G-12', inicio: '2024-05-01', autoridade: 'Dirigente local' },
  { id: 'N-014', pessoaId: 'P-0025', pessoa: 'Patrícia Gomes Farias', tipo: 'lider-coletivo', funcao: 'Líder do grupo de crianças', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-criancas', grupoId: 'G-13', inicio: '2023-03-01', autoridade: 'Dirigente local' },
  { id: 'N-015', pessoaId: 'P-0026', pessoa: 'Renata Souza Leitão', tipo: 'lider-coletivo', funcao: 'Líder do grupo de crianças', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-criancas', grupoId: 'G-13', inicio: '2023-03-01', autoridade: 'Dirigente local' },
  { id: 'N-016', pessoaId: 'P-0025', pessoa: 'Patrícia Gomes Farias', tipo: 'regente-coletivo', funcao: 'Regente do grupo de crianças', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-criancas', grupoId: 'G-13', inicio: '2023-03-01', autoridade: 'Dirigente local' },

  { id: 'N-033', pessoaId: 'P-0024', pessoa: 'Jéssica Ribeiro Coutinho', tipo: 'lider-coletivo', funcao: 'Líder da equipe de acolhimento', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-acolhimento', grupoId: 'G-14', inicio: '2025-04-01', autoridade: 'Dirigente local' },

  // EBD da Igreja de Vila Constância — superintendência de departamento e professorado por sala
  { id: 'N-017', pessoaId: 'P-0015', pessoa: 'Daniel Moraes', tipo: 'superintendente-ebd', funcao: 'Superintendente de EBD', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-ensino', inicio: '2025-01-01', autoridade: 'Dirigente local' },
  { id: 'N-018', pessoaId: 'P-0015', pessoa: 'Daniel Moraes', tipo: 'professor-ebd', funcao: 'Professor da classe de adultos', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-ensino', grupoId: 'G-01', inicio: '2022-01-01', autoridade: 'Superintendência de EBD' },
  { id: 'N-019', pessoaId: 'P-0002', pessoa: 'João Pedro Santos', tipo: 'professor-ebd', funcao: 'Professor da classe de jovens', unidadeId: 'cong-vila-constancia', departamentoId: 'dep-ensino', grupoId: 'G-04', inicio: '2023-01-01', autoridade: 'Superintendência de EBD' },

  // Demais igrejas e sedes — toda unidade é antes uma igreja local
  { id: 'N-020', pessoaId: 'P-0030', pessoa: 'Marta Silveira Campos', tipo: 'lider-coletivo', funcao: 'Líder do grupo de senhoras', unidadeId: 'cong-horebe', departamentoId: 'dep-senhoras', grupoId: 'G-20', inicio: '2023-01-01', autoridade: 'Dirigente local' },
  { id: 'N-021', pessoaId: 'P-0011', pessoa: 'Maria Fernanda Ribeiro', tipo: 'regente-coletivo', funcao: 'Regente do grupo de senhoras', unidadeId: 'cong-horebe', departamentoId: 'dep-senhoras', grupoId: 'G-20', inicio: '2023-01-01', autoridade: 'Dirigente local' },
  { id: 'N-022', pessoaId: 'P-0004', pessoa: 'Pedro Henrique Lima', tipo: 'lider-coletivo', funcao: 'Líder do grupo de homens', unidadeId: 'cong-horebe', departamentoId: 'dep-homens', grupoId: 'G-21', inicio: '2022-01-01', autoridade: 'Dirigente local' },
  { id: 'N-023', pessoaId: 'P-0031', pessoa: 'Anderson Luiz Barbosa', tipo: 'regente-coletivo', funcao: 'Regente do grupo de homens', unidadeId: 'cong-horebe', departamentoId: 'dep-homens', grupoId: 'G-21', inicio: '2022-01-01', autoridade: 'Dirigente local' },
  { id: 'N-024', pessoaId: 'P-0011', pessoa: 'Maria Fernanda Ribeiro', tipo: 'lider-coletivo', funcao: 'Líder do coral', unidadeId: 'cong-horebe', departamentoId: 'dep-coral', grupoId: 'G-22', inicio: '2022-03-01', autoridade: 'Dirigente local' },
  { id: 'N-025', pessoaId: 'P-0031', pessoa: 'Anderson Luiz Barbosa', tipo: 'regente-coletivo', funcao: 'Regente do coral', unidadeId: 'cong-horebe', departamentoId: 'dep-coral', grupoId: 'G-22', inicio: '2022-03-01', autoridade: 'Dirigente local' },
  { id: 'N-026', pessoaId: 'P-0016', pessoa: 'Solange Aparecida Diniz', tipo: 'lider-coletivo', funcao: 'Líder do grupo de senhoras', unidadeId: 'cong-betel', departamentoId: 'dep-senhoras', grupoId: 'G-30', inicio: '2025-01-01', autoridade: 'Dirigente local' },
  { id: 'N-027', pessoaId: 'P-0034', pessoa: 'Cristina Alves Barboza', tipo: 'regente-coletivo', funcao: 'Regente do grupo de senhoras', unidadeId: 'cong-betel', departamentoId: 'dep-senhoras', grupoId: 'G-30', inicio: '2025-01-01', autoridade: 'Dirigente local' },
  { id: 'N-028', pessoaId: 'P-0034', pessoa: 'Cristina Alves Barboza', tipo: 'regente-coletivo', funcao: 'Regente do grupo de crianças', unidadeId: 'cong-betel', departamentoId: 'dep-criancas', grupoId: 'G-31', inicio: '2024-03-01', autoridade: 'Dirigente local' },
  { id: 'N-029', pessoaId: 'P-0008', pessoa: 'Tiago Henrique Ferreira', tipo: 'lider-coletivo', funcao: 'Líder do círculo de oração', unidadeId: 'cong-betel', departamentoId: 'dep-oracao', grupoId: 'G-32', inicio: '2025-11-01', autoridade: 'Dirigente local' },
  { id: 'N-030', pessoaId: 'P-0032', pessoa: 'Felipe Arruda Vasques', tipo: 'lider-coletivo', funcao: 'Líder do grupo de jovens', unidadeId: 'sede-cidade-ademar', departamentoId: 'dep-jovens', grupoId: 'G-40', inicio: '2022-01-01', autoridade: 'Dirigente local' },
  { id: 'N-031', pessoaId: 'P-0033', pessoa: 'Natália Regina Cury', tipo: 'regente-coletivo', funcao: 'Regente do grupo de jovens', unidadeId: 'sede-cidade-ademar', departamentoId: 'dep-jovens', grupoId: 'G-40', inicio: '2022-01-01', autoridade: 'Dirigente local' },
  { id: 'N-032', pessoaId: 'P-0009', pessoa: 'Beatriz Cardoso Pires', tipo: 'lider-coletivo', funcao: 'Líder da equipe de ação social', unidadeId: 'sede', departamentoId: 'dep-social', grupoId: 'G-05', inicio: '2021-01-01', autoridade: 'Dirigente local' }
];

const ROL_SEED: RolMovement[] = [
  { id: 'RM-001', pessoaId: 'P-0001', tipo: 'admissao', paraUnidadeId: 'cong-vila-constancia', data: '2024-03-17', autoridade: 'Secretaria setorial', observacao: 'Admissão por carta' },
  { id: 'RM-002', pessoaId: 'P-0011', tipo: 'admissao', paraUnidadeId: 'cong-horebe', data: '2016-05-08', autoridade: 'Secretaria local', observacao: 'Homônima com registro separado por ID' }
];

/**
 * Acolhimento da Igreja de Vila Constância (SPEC-F22) — recorte narrativo em 03/12/2026:
 * um primeiro contato pendente, acompanhamentos em curso, um encaminhamento em cada
 * situação (pendente, aceito, devolvido, integrado), um sem resposta reiterada e um
 * pedido de não contatar. O acolhimento é pré-cadastral: nenhuma dessas pessoas é Person.
 */
const ACOLHIDOS_SEED: PessoaAcolhida[] = [
  // Primeiro contato pendente há 4 dias — o caso que a fila precisa surfaciar sem culpar ninguém
  { id: 'A-01', nome: 'Marcos Paulo Andrade', telefone: '(11) 97000-0101', unidadeId: 'cong-vila-constancia', comoChegou: 'convite', quemConvidou: 'Júlia, amiga da escola', faixaEtaria: 'adolescente', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Jéssica Ribeiro Coutinho', situacao: 'em-acompanhamento', observacao: 'Veio com dois colegas, ficou até o final do culto.' },
  // Contato dentro das 48h, disse que pretende voltar
  { id: 'A-02', nome: 'Roberto Nogueira Silva', telefone: '(11) 97000-0102', unidadeId: 'cong-vila-constancia', comoChegou: 'passou-em-frente', faixaEtaria: 'jovem', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Priscila Nunes Valério', situacao: 'em-acompanhamento', kitBoasVindasEntregueEm: '2026-11-29', observacao: 'Mudou-se há pouco para a região.' },
  // Novo convertido no apelo de 29/11 — kit completo pendente e encaminhamento às senhoras aguardando o líder
  { id: 'A-03', nome: 'Cleusa Maria do Rosário', telefone: '(11) 97000-0103', unidadeId: 'cong-vila-constancia', comoChegou: 'convite', quemConvidou: 'Vizinha do prédio', faixaEtaria: 'adulto', novoConvertido: true, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Jéssica Ribeiro Coutinho', situacao: 'em-acompanhamento', kitBoasVindasEntregueEm: '2026-11-29', observacao: 'Aceitou Jesus no apelo. Muito emocionada, pediu oração pela família.' },
  // Duas passagens unidas por telefone, encaminhado aos jovens e aceito — a recepção já saiu de cena
  { id: 'A-04', nome: 'Felipe Augusto Ribeiro', telefone: '(11) 97000-0104', unidadeId: 'cong-vila-constancia', comoChegou: 'redes-sociais', faixaEtaria: 'jovem', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-15', '2026-11-22'], registradoPor: 'Priscila Nunes Valério', situacao: 'encaminhado', kitBoasVindasEntregueEm: '2026-11-15' },
  // Integração confirmada — o marco final do acompanhamento
  { id: 'A-05', nome: 'Ana Paula Vicente', telefone: '(11) 97000-0105', unidadeId: 'cong-vila-constancia', comoChegou: 'convite', quemConvidou: 'Eunice Barbosa Cavalcante', faixaEtaria: 'adulto', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-10-11', '2026-10-18', '2026-11-01'], registradoPor: 'Jéssica Ribeiro Coutinho', situacao: 'integrado', kitBoasVindasEntregueEm: '2026-10-11' },
  // Três contatos sem resposta — afunda na fila até a decisão do coordenador
  { id: 'A-06', nome: 'Antônio Carlos Ferreira', telefone: '(11) 97000-0106', unidadeId: 'cong-vila-constancia', comoChegou: 'passou-em-frente', faixaEtaria: 'idoso', novoConvertido: false, aceitaAvisos: false, passagens: ['2026-11-08'], registradoPor: 'Renata Souza Leitão', situacao: 'em-acompanhamento', kitBoasVindasEntregueEm: '2026-11-08' },
  // Pediu para não ser contatado — encerramento imediato e respeitoso
  { id: 'A-07', nome: 'Jorge Luis Santiago', telefone: '(11) 97000-0107', unidadeId: 'cong-vila-constancia', comoChegou: 'evento', faixaEtaria: 'adulto', novoConvertido: false, aceitaAvisos: false, passagens: ['2026-11-15'], registradoPor: 'Priscila Nunes Valério', situacao: 'encerrado-pedido', kitBoasVindasEntregueEm: '2026-11-15', encerradoEm: '2026-11-20' },
  // Encaminhamento devolvido pelo grupo de crianças — aguarda redirecionamento do coordenador
  { id: 'A-08', nome: 'Maria Clara Nunes', telefone: '(11) 97000-0108', unidadeId: 'cong-vila-constancia', comoChegou: 'convite', quemConvidou: 'Veio com a avó, que frequenta a Igreja Betel', faixaEtaria: 'crianca', novoConvertido: false, aceitaAvisos: false, passagens: ['2026-11-22'], registradoPor: 'Renata Souza Leitão', situacao: 'em-acompanhamento', observacao: 'Contato é do telefone da avó.' },
  // Pacote mínimo das demais igrejas locais — inclusive sedes, que também recebem visitantes
  { id: 'A-20', nome: 'Paulo Sérgio Camargo', telefone: '(11) 97000-0120', unidadeId: 'sede', comoChegou: 'convite', quemConvidou: 'Cícero Botelho Reis', faixaEtaria: 'adulto', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Equipe de acolhimento da Sede', situacao: 'em-acompanhamento' },
  { id: 'A-21', nome: 'Larissa Nunes Peixoto', telefone: '(11) 97000-0121', unidadeId: 'sede-cidade-ademar', comoChegou: 'redes-sociais', faixaEtaria: 'jovem', novoConvertido: true, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Equipe de acolhimento da Sede Setorial Cidade Ademar', situacao: 'em-acompanhamento' },
  { id: 'A-22', nome: 'Miguel Torres Amaral', telefone: '(11) 97000-0122', unidadeId: 'cong-horebe', comoChegou: 'passou-em-frente', faixaEtaria: 'adulto', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Equipe de acolhimento de Monte Horebe', situacao: 'em-acompanhamento' },
  { id: 'A-23', nome: 'Helena Prado Muniz', telefone: '(11) 97000-0123', unidadeId: 'cong-betel', comoChegou: 'convite', quemConvidou: 'Cristina Alves Barboza', faixaEtaria: 'adulto', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Equipe de acolhimento de Betel', situacao: 'em-acompanhamento' },
  { id: 'A-24', nome: 'Otávio Reis Fontoura', telefone: '(11) 97000-0124', unidadeId: 'cong-nova', comoChegou: 'evento', faixaEtaria: 'jovem', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Equipe de acolhimento de Nova Aliança', situacao: 'em-acompanhamento' },
  { id: 'A-25', nome: 'Sandra Meireles Couto', telefone: '(11) 97000-0125', unidadeId: 'sede-sul', comoChegou: 'passou-em-frente', faixaEtaria: 'adulto', novoConvertido: false, aceitaAvisos: true, passagens: ['2026-11-29'], registradoPor: 'Equipe de acolhimento da Sede Setorial Sul', situacao: 'em-acompanhamento' }
];

const CONTATOS_ACOLHIMENTO_SEED: ContatoAcolhimento[] = [
  { id: 'CTA-001', acolhidoId: 'A-02', unidadeId: 'cong-vila-constancia', data: '2026-11-30', autor: 'Priscila Nunes Valério', canal: 'whatsapp', resumo: 'Conversei com o Roberto — mudou-se há pouco para a região e disse que pretende vir no domingo.', desfecho: 'pretende-vir' },
  { id: 'CTA-002', acolhidoId: 'A-03', unidadeId: 'cong-vila-constancia', data: '2026-12-01', autor: 'Jéssica Ribeiro Coutinho', canal: 'whatsapp', resumo: 'Cleusa agradeceu muito o contato, contou que está lendo o livrete. Orei com ela pela família.', desfecho: 'conversou-interesse' },
  { id: 'CTA-003', acolhidoId: 'A-04', unidadeId: 'cong-vila-constancia', data: '2026-11-16', autor: 'Priscila Nunes Valério', canal: 'whatsapp', resumo: 'Felipe chegou pelas redes sociais, procurava uma igreja perto de casa. Demonstrou interesse.', desfecho: 'conversou-interesse' },
  { id: 'CTA-004', acolhidoId: 'A-04', unidadeId: 'cong-vila-constancia', data: '2026-11-22', autor: 'Jéssica Ribeiro Coutinho', canal: 'presencial', resumo: 'Voltou ao culto e conversamos na saída — quer conhecer o grupo de jovens.', desfecho: 'relatou-que-veio' },
  { id: 'CTA-005', acolhidoId: 'A-05', unidadeId: 'cong-vila-constancia', data: '2026-10-12', autor: 'Jéssica Ribeiro Coutinho', canal: 'ligacao', resumo: 'Ana Paula é conhecida da Eunice e já tinha vindo outras vezes anos atrás. Quer voltar a congregar.', desfecho: 'conversou-interesse' },
  { id: 'CTA-006', acolhidoId: 'A-06', unidadeId: 'cong-vila-constancia', data: '2026-11-12', autor: 'Renata Souza Leitão', canal: 'whatsapp', resumo: 'Mensagem de boas-vindas enviada, sem retorno.', desfecho: 'sem-resposta' },
  { id: 'CTA-007', acolhidoId: 'A-06', unidadeId: 'cong-vila-constancia', data: '2026-11-19', autor: 'Renata Souza Leitão', canal: 'whatsapp', resumo: 'Nova mensagem perguntando se estava tudo bem, sem retorno.', desfecho: 'sem-resposta' },
  { id: 'CTA-008', acolhidoId: 'A-06', unidadeId: 'cong-vila-constancia', data: '2026-11-26', autor: 'Renata Souza Leitão', canal: 'ligacao', resumo: 'Ligação caiu na caixa postal.', desfecho: 'sem-resposta' },
  { id: 'CTA-009', acolhidoId: 'A-07', unidadeId: 'cong-vila-constancia', data: '2026-11-18', autor: 'Priscila Nunes Valério', canal: 'whatsapp', resumo: 'Mensagem de boas-vindas enviada, sem retorno.', desfecho: 'sem-resposta' },
  { id: 'CTA-010', acolhidoId: 'A-07', unidadeId: 'cong-vila-constancia', data: '2026-11-20', autor: 'Priscila Nunes Valério', canal: 'ligacao', resumo: 'Atendeu e pediu educadamente que não liguemos mais — disse que veio só acompanhar um amigo no evento.', desfecho: 'nao-contatar' },
  { id: 'CTA-011', acolhidoId: 'A-08', unidadeId: 'cong-vila-constancia', data: '2026-11-23', autor: 'Renata Souza Leitão', canal: 'whatsapp', resumo: 'Falei com a avó da Maria Clara — ela frequenta a Betel e traz a menina quando fica com ela aos domingos.', desfecho: 'conversou-interesse' }
];

const ENCAMINHAMENTOS_SEED: EncaminhamentoAcolhimento[] = [
  { id: 'ENC-001', acolhidoId: 'A-03', unidadeId: 'cong-vila-constancia', grupoId: 'G-10', propostoEm: '2026-12-01', propostoPor: 'Jéssica Ribeiro Coutinho', status: 'pendente' },
  { id: 'ENC-002', acolhidoId: 'A-04', unidadeId: 'cong-vila-constancia', grupoId: 'G-11', propostoEm: '2026-11-23', propostoPor: 'Jéssica Ribeiro Coutinho', status: 'aceito', respostaEm: '2026-11-24' },
  { id: 'ENC-003', acolhidoId: 'A-05', unidadeId: 'cong-vila-constancia', grupoId: 'G-10', propostoEm: '2026-10-20', propostoPor: 'Jéssica Ribeiro Coutinho', status: 'aceito', respostaEm: '2026-10-21', integradoEm: '2026-11-19' },
  { id: 'ENC-004', acolhidoId: 'A-08', unidadeId: 'cong-vila-constancia', grupoId: 'G-13', propostoEm: '2026-11-23', propostoPor: 'Jéssica Ribeiro Coutinho', status: 'devolvido', respostaEm: '2026-11-25', motivoDevolucao: 'Ela veio uma só vez e acompanhada da avó — melhor a recepção confirmar o interesse da família antes de eu apresentar no grupo.' }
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
  BatismoRepository,
  GruposRepository,
  EscalasRepository,
  AvisosRepository,
  EbdRepository,
  TesourariaRepository,
  AcessosRepository,
  AcolhimentoRepository,
  RelatoriosRepository {
  private readonly context = inject(AppContextService);
  private readonly feedback = inject(FeedbackService);

  /** Plano de contas fictício — na versão conectada é governança da organização, editável pela administração. */
  readonly categoriasPorTipo: Record<'entrada' | 'saida', string[]> = {
    entrada: ['Dízimos e ofertas', 'Contribuições', 'Ofertas destinadas', 'Outras entradas'],
    saida: ['Operação', 'Utilidades', 'Ensino', 'Ocupação', 'Ação social', 'Outras saídas']
  };
  readonly contasFinanceiras: ContaFinanceira[] = CONTAS_FINANCEIRAS;

  private readonly peopleFixtures = signal(clone(PEOPLE_SEED));
  private readonly requestsFixtures = signal(clone(REQUESTS_SEED));
  private readonly documentsFixtures = signal(clone(DOCUMENTS_SEED));
  private readonly eventsFixtures = signal(buildEventsSeed());
  private readonly batismoEdicoesFixtures = signal(clone(BATISMO_EDICOES_SEED));
  private readonly batismoCandidaturasFixtures = signal(clone(BATISMO_CANDIDATURAS_SEED));
  private readonly gradeFixtures = signal(clone(GRADE_SEED));
  private readonly seriesFixtures = signal(clone(SERIES_SEED));
  private readonly groupsFixtures = signal(clone(GROUPS_SEED));
  private readonly scalesFixtures = signal(clone(SCALES_SEED));
  private readonly noticesFixtures = signal(clone(NOTICES_SEED));
  private readonly transactionsFixtures = signal(clone(TRANSACTIONS_SEED));
  private readonly prestacoesFixtures = signal(clone(PRESTACOES_SEED));
  private readonly reportSubmissionsFixtures = signal(clone(REPORT_SUBMISSIONS_SEED));
  private readonly accessesFixtures = signal(clone(ACCESSES_SEED));
  private readonly auditFixtures = signal<AuditEvent[]>([]);
  private readonly rolFixtures = signal(clone(ROL_SEED));
  private readonly nomeacoesFixtures = signal(clone(NOMEACOES_SEED));
  private readonly participacoesFixtures = signal(clone(PARTICIPACOES_SEED));
  private readonly chamadasFixtures = signal(clone(CHAMADAS_SEED));
  private readonly acolhidosFixtures = signal(clone(ACOLHIDOS_SEED));
  private readonly contatosAcolhimentoFixtures = signal(clone(CONTATOS_ACOLHIMENTO_SEED));
  private readonly encaminhamentosFixtures = signal(clone(ENCAMINHAMENTOS_SEED));
  private readonly recessosEbdFixtures = signal(clone(RECESSOS_EBD_SEED));
  private readonly pedidosRevistasFixtures = signal(clone(PEDIDOS_REVISTAS_SEED));

  readonly simulacao = signal<SimulacaoMode>('normal');
  readonly carregando = signal(false);
  private simulacaoTimer?: ReturnType<typeof setTimeout>;

  private readonly visibleUnitIds = computed(() => subtreeIds(UNITS, this.context.unitId()));

  readonly people = computed(() => this.gate(this.peopleFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly requests = computed(() => this.gate(this.requestsFixtures().filter(item =>
    this.inScope(item.unidadeId) ||
    (item.destinoId !== undefined && item.etapa !== 'triagem-origem' && this.inScope(item.destinoId))
  )));
  readonly documents = computed(() => this.gate(this.documentsFixtures().filter(item => item.status === 'modelo' || this.inScope(item.unidadeId))));
  readonly tiposDocumentais = computed(() => this.gate(TIPOS_DOCUMENTAIS_SEED));
  readonly events = computed(() => this.gate(this.eventsFixtures().filter(item => this.inDistributionScope(item.unidadeId) && this.inDepartment(item.departamentoId))));
  readonly tiposProgramacao = computed(() => this.gate(TIPOS_PROGRAMACAO_SEED));
  readonly presetsGrade = computed(() => this.gate(PRESETS_GRADE_SEED));
  readonly grade = computed(() => this.gate(this.gradeFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartment(item.departamentoId))));
  readonly series = computed(() => this.gate(this.seriesFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartment(item.departamentoId))));
  readonly candidaturas = computed(() => this.gate(this.batismoCandidaturasFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly edicoes = computed(() => this.gate(this.batismoEdicoesFixtures().filter(item =>
    this.inDistributionScope(item.organizadorId) || item.reconciliacao.some(r => {
      const c = this.batismoCandidaturasFixtures().find(x => x.id === r.candidaturaId);
      return c !== undefined && this.inScope(c.unidadeId);
    })
  )));
  readonly groupsInScope = computed(() => this.gate(this.groupsFixtures().filter(item => !item.encerradoEm && this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));
  readonly groups = computed(() => this.groupsInScope().filter(item => item.unidadeId === this.context.homeUnit().id));
  readonly scalesInScope = computed(() => this.gate(this.scalesFixtures().filter(item => this.inScope(item.unidadeId) && this.inDepartmentalWork(item.departamentoId))));
  readonly scales = computed(() => this.scalesInScope().filter(item => item.unidadeId === this.context.homeUnit().id));
  readonly notices = computed(() => this.gate(this.noticesFixtures().filter(item => this.inDistributionScope(item.unidadeId) && this.inDepartment(item.departamentoId) && this.inAudience(item))));
  readonly transactions = computed(() => this.gate(this.transactionsFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly accesses = computed(() => this.gate(this.accessesFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly prestacoes = computed(() => this.gate(this.prestacoesFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly reportSubmissions = computed(() => this.gate(this.reportSubmissionsFixtures().filter(item => this.inScope(item.unidadeId))));
  readonly reportCoverage = computed<ReportCoverageItem[]>(() => {
    const nivel = this.context.levelId();
    if (nivel === 'igreja') return [];
    const unidades = UNITS.filter(unit => unit.operacional && unit.tipo === 'igreja' && this.inScope(unit.id) && this.unidadeReportaPara(unit.id) === nivel);
    return unidades.map(unit => {
      const enviadas = this.reportSubmissionsFixtures().filter(item => item.unidadeId === unit.id && item.destinoNivel === nivel);
      const esperados = 2;
      const enviados = enviadas.filter(item => item.status === 'enviado').length;
      const emConferencia = enviadas.filter(item => item.status === 'em-conferencia').length;
      const recebidos = enviadas.filter(item => item.status === 'recebido').length;
      const devolvidos = enviadas.filter(item => item.status === 'devolvido').length;
      const chegaram = enviados + emConferencia + recebidos;
      const pendentes = Math.max(0, esperados - chegaram);
      return { unidadeId: unit.id, esperados, enviados, emConferencia, recebidos, devolvidos, pendentes, cobertura: chegaram / esperados };
    }).sort((a, b) => b.pendentes - a.pendentes || this.unitName(a.unidadeId).localeCompare(this.unitName(b.unidadeId)));
  });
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

  readonly chamadas = computed(() => this.gate(this.chamadasFixtures().filter(item => item.unidadeId === this.context.homeUnit().id)));

  // Acolhimento (SPEC-F22/M07): acompanhamento nominal só existe na própria igreja —
  // nada sobe na hierarquia, nem leitura. Por isso o recorte é estrito, sem inScope nem filtro de departamento.
  readonly acolhidos = computed(() => this.gate(this.acolhidosFixtures().filter(item => item.unidadeId === this.context.homeUnit().id)));
  readonly contatosAcolhimento = computed(() => this.gate(this.contatosAcolhimentoFixtures().filter(item => item.unidadeId === this.context.homeUnit().id)));
  readonly encaminhamentos = computed(() => this.gate(this.encaminhamentosFixtures().filter(item => item.unidadeId === this.context.homeUnit().id)));
  readonly resumoAgregado = computed<AcolhimentoResumoUnidade[]>(() => {
    const territorial = this.context.levelId() === 'igreja' ? new Set([this.context.homeUnit().id]) : this.visibleUnitIds();
    const unidades = UNITS.filter(unit => unit.tipo === 'igreja' && unit.operacional && territorial.has(unit.id));
    return this.gate(unidades.map(unit => {
      const acolhidos = this.acolhidosFixtures().filter(item => item.unidadeId === unit.id);
      const encaminhamentos = this.encaminhamentosFixtures().filter(item => item.unidadeId === unit.id);
      return {
        unidadeId: unit.id,
        emAcompanhamento: acolhidos.filter(item => item.situacao === 'em-acompanhamento').length,
        encaminhados: acolhidos.filter(item => item.situacao === 'encaminhado').length,
        integrados: acolhidos.filter(item => item.situacao === 'integrado').length,
        encaminhamentosPendentes: encaminhamentos.filter(item => item.status === 'pendente').length,
        novosConvertidos: acolhidos.filter(item => item.novoConvertido && item.situacao !== 'encerrado-pedido').length,
        optIns: acolhidos.filter(item => item.aceitaAvisos && item.situacao !== 'encerrado-pedido').length
      };
    }));
  });
  readonly recessos = computed(() => this.gate(this.recessosEbdFixtures().filter(item => item.unidadeId === this.context.homeUnit().id)));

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

  createPerson(input: Pick<Person, 'nome' | 'unidadeId'> & Partial<Pick<Person, 'telefone' | 'papel' | 'vinculo' | 'formaAdmissao' | 'dataAdmissao' | 'codigoLegado' | 'cpf' | 'email' | 'nascimento' | 'foto'>>): string | undefined {
    if (this.fail('createPerson') || !this.requireScope(input.unidadeId, 'cadastrar pessoas')) return undefined;
    if (!this.isRolUnit(input.unidadeId)) {
      this.feedback.error('Pessoas com vínculo de rol só podem ser cadastradas em igreja com rol próprio, não em agrupamento administrativo ou ponto de pregação.');
      return undefined;
    }
    const id = this.nextId(this.peopleFixtures(), 'P', 4);
    this.peopleFixtures.update(items => [...items, {
      ...input,
      telefone: input.telefone ?? '',
      papel: input.papel ?? 'Membro',
      id,
      vinculo: input.vinculo ?? 'membro',
      situacao: 'ativo',
      atualizadoEm: TODAY
    }]);
    this.rolFixtures.update(items => [...items, { id: this.nextId(items, 'RM', 3), pessoaId: id, tipo: 'admissao', paraUnidadeId: input.unidadeId, data: input.dataAdmissao ?? TODAY, autoridade: 'Cadastro manual' }]);
    this.notify(`Pessoa cadastrada com o ID ${id}.`);
    return id;
  }

  updatePerson(id: string, input: Partial<Pick<Person, 'nome' | 'telefone' | 'email' | 'cpf' | 'nascimento' | 'foto' | 'vinculo' | 'dataAdmissao'>>): void {
    if (this.fail('updatePerson')) return;
    const existing = this.peopleFixtures().find(item => item.id === id);
    if (!existing || !this.requireScope(existing.unidadeId, 'editar dados cadastrais')) return;
    this.peopleFixtures.update(items => items.map(item => item.id === id ? { ...item, ...input, atualizadoEm: TODAY } : item));
    this.notify(`Cadastro de ${existing.nome} atualizado.`);
    this.log('Edição cadastral', `${id}: ${input.nome ?? existing.nome}`);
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
    this.notify(`${contagem(rows.length, 'pessoa importada', 'pessoas importadas')}; homônimos permanecem como registros separados por ID.`);
  }

  createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'> & Partial<Pick<EventItem, 'anfitriaoUnidadeId' | 'dataFim' | 'horarioFim' | 'departamentoId' | 'tipoId' | 'observacao'>>): void {
    if (!this.require('agenda:gerir', 'criar programações') || this.fail('createEvent')) return;
    const dataFim = input.dataFim ?? input.data;
    if (input.horarioFim && (dataFim < input.data || (dataFim === input.data && input.horarioFim <= input.horario))) {
      this.feedback.error('Término inválido: use a data final quando o evento atravessar a meia-noite.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'criar eventos') || (input.anfitriaoUnidadeId && !this.requireScope(input.anfitriaoUnidadeId, 'usar unidade anfitriã'))) return;
    const id = this.nextId(this.eventsFixtures(), 'E', 2);
    this.eventsFixtures.update(items => [...items, { ...input, id, anfitriaoUnidadeId: input.anfitriaoUnidadeId ?? input.unidadeId, origem: 'manual', status: 'agendado' }]);
    this.notify(`Evento ${id} criado e incluído no calendário.`);
    this.log('Criação de programação', `${id}: ${input.titulo}`);
  }

  cancelEvent(id: string): void {
    if (!this.require('agenda:gerir', 'cancelar programações') || this.fail('cancelEvent')) return;
    const event = this.eventsFixtures().find(item => item.id === id);
    if (!event || !this.requireScope(event.unidadeId, 'cancelar este evento')) return;
    this.eventsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'cancelado' } : item));
    this.scalesFixtures.update(items => items.map(item => item.eventoId === id ? { ...item, status: 'cancelada' } : item));
    this.notify(`Evento ${id} cancelado; escalas vinculadas foram marcadas como canceladas.`);
    this.log('Cancelamento de evento', id);
  }


  remanejarEvento(id: string, novaData: string, novoHorario: string): void {
    if (!this.require('agenda:gerir', 'remanejar programações') || this.fail('remanejarEvento')) return;
    const event = this.eventsFixtures().find(item => item.id === id);
    if (!event || !this.requireScope(event.unidadeId, 'remanejar esta ocorrência')) return;
    if (event.status !== 'agendado') {
      this.feedback.error('Só é possível remanejar uma ocorrência ainda agendada.');
      return;
    }
    if (novaData < TODAY) {
      this.feedback.error('A nova data não pode estar no passado.');
      return;
    }
    const novoId = this.nextId(this.eventsFixtures(), 'E', 2);
    const duracaoDias = event.dataFim && event.dataFim > event.data
      ? Math.round((parseIsoDia(event.dataFim).getTime() - parseIsoDia(event.data).getTime()) / 86_400_000)
      : 0;
    const substituta: EventItem = { ...event, id: novoId, data: novaData, dataFim: duracaoDias > 0 ? somarDiasIso(novaData, duracaoDias) : novaData, horario: novoHorario, status: 'agendado', excecao: true, remanejadaParaId: undefined, observacao: `${event.observacao ? event.observacao + ' ' : ''}Remanejada de ${event.data} às ${event.horario}.` };
    this.eventsFixtures.update(items => [
      ...items.map(item => item.id === id ? { ...item, status: 'remanejado' as const, remanejadaParaId: novoId } : item),
      substituta
    ]);
    this.notify(`Ocorrência remanejada para ${novaData} às ${novoHorario}; a grade permanece inalterada. Escalas da data original devem ser revisadas.`);
    this.log('Remanejamento de ocorrência', `${id} → ${novoId}`);
  }

  criarItemGrade(input: Omit<ItemGrade, 'id' | 'status'>): void {
    if (!this.require('agenda:gerir', 'gerenciar a grade de programação') || this.fail('criarItemGrade')) return;
    if (!this.requireGradeLocal(input.unidadeId)) return;
    const id = this.nextId(this.gradeFixtures(), 'IG', 2);
    const item: ItemGrade = { ...input, id, status: 'ativo' };
    this.gradeFixtures.update(items => [...items, item]);
    const novas = ocorrenciasDaGrade(item, this.eventsFixtures(), TODAY);
    if (novas.length) this.eventsFixtures.update(items => [...items, ...novas]);
    this.notify(`Item de grade ${id} criado; ${contagem(novas.length, 'ocorrência gerada', 'ocorrências geradas')} no horizonte.`);
    this.log('Criação de item de grade', id);
  }

  editarItemGrade(id: string, input: Partial<Omit<ItemGrade, 'id' | 'unidadeId' | 'status'>>): void {
    if (!this.require('agenda:gerir', 'gerenciar a grade de programação') || this.fail('editarItemGrade')) return;
    const atual = this.gradeFixtures().find(item => item.id === id);
    if (!atual || !this.requireGradeLocal(atual.unidadeId)) return;
    const atualizado: ItemGrade = { ...atual, ...input, id: atual.id, unidadeId: atual.unidadeId, status: atual.status };
    if (atualizado.vigenciaFim && atualizado.vigenciaFim < atualizado.vigenciaInicio) {
      this.feedback.error('O fim da vigência precisa ser posterior ao início.');
      return;
    }
    this.gradeFixtures.update(items => items.map(item => item.id === id ? atualizado : item));

    // Regeneração limitada: remove somente o futuro ainda agendado e não personalizado.
    // Cancelamentos, remanejamentos e exceções continuam vinculados à origem e impedem duplicação na mesma data.
    this.eventsFixtures.update(items => items.filter(event => !(event.gradeItemId === id && event.origem === 'grade' && event.status === 'agendado' && event.data >= TODAY && !event.excecao)));
    let geradas = 0;
    if (atualizado.status === 'ativo') {
      const novas = ocorrenciasDaGrade(atualizado, this.eventsFixtures(), TODAY);
      geradas = novas.length;
      if (novas.length) this.eventsFixtures.update(items => [...items, ...novas]);
    }
    this.notify(`Item de grade ${id} atualizado; ${contagem(geradas, 'ocorrência futura regenerada', 'ocorrências futuras regeneradas')} sem tocar nas exceções.`);
    this.log('Edição de item de grade', `${id}: ${atualizado.titulo}`);
  }

  mudarStatusItemGrade(id: string, status: ItemGrade['status']): void {
    if (!this.require('agenda:gerir', 'gerenciar a grade de programação') || this.fail('mudarStatusItemGrade')) return;
    const item = this.gradeFixtures().find(g => g.id === id);
    if (!item || !this.requireGradeLocal(item.unidadeId)) return;
    this.gradeFixtures.update(items => items.map(g => g.id === id ? { ...g, status } : g));
    if (status === 'ativo') {
      const novas = ocorrenciasDaGrade({ ...item, status }, this.eventsFixtures(), TODAY);
      if (novas.length) this.eventsFixtures.update(items => [...items, ...novas]);
      this.notify(`Item ${id} reativado; ${contagem(novas.length, 'ocorrência gerada', 'ocorrências geradas')}.`);
    } else {
      const removidas = this.eventsFixtures().filter(e => e.gradeItemId === id && e.origem === 'grade' && e.status === 'agendado' && e.data >= TODAY && !e.excecao).length;
      this.eventsFixtures.update(items => items.filter(e => !(e.gradeItemId === id && e.origem === 'grade' && e.status === 'agendado' && e.data >= TODAY && !e.excecao)));
      this.notify(`Item ${id} ${status === 'suspenso' ? 'suspenso' : 'encerrado'}; ${contagem(removidas, 'ocorrência futura não personalizada removida', 'ocorrências futuras não personalizadas removidas')}. Canceladas ou remanejadas são preservadas.`);
    }
    this.log('Alteração de status de item de grade', `${id}: ${status}`);
  }

  aplicarPresetGrade(presetId: string, unidadeId: string, itensEditados?: PresetGrade['itens']): void {
    if (!this.require('agenda:gerir', 'aplicar preset de grade') || this.fail('aplicarPresetGrade')) return;
    const preset = PRESETS_GRADE_SEED.find(pg => pg.id === presetId);
    if (!preset || !this.requireGradeLocal(unidadeId)) return;
    const itensAplicar = itensEditados ?? preset.itens;
    const local = UNITS.find(u => u.id === unidadeId)?.nome ?? 'Igreja local';
    let criados = 0;
    let geradas = 0;
    for (const itemPreset of itensAplicar) {
      const id = this.nextId(this.gradeFixtures(), 'IG', 2);
      const item: ItemGrade = { ...itemPreset, id, unidadeId, local, vigenciaInicio: TODAY, status: 'ativo' };
      this.gradeFixtures.update(items => [...items, item]);
      const novas = ocorrenciasDaGrade(item, this.eventsFixtures(), TODAY);
      if (novas.length) this.eventsFixtures.update(items => [...items, ...novas]);
      criados += 1;
      geradas += novas.length;
    }
    this.notify(`Preset "${preset.nome}" aplicado: ${contagem(criados, 'item de grade', 'itens de grade')}, ${contagem(geradas, 'ocorrência gerada', 'ocorrências geradas')}. Os itens foram copiados e podem ser ajustados livremente.`);
    this.log('Aplicação de preset de grade', presetId);
  }


  criarSerie(input: Omit<SerieProgramacao, 'id' | 'status'>): void {
    if (!this.require('agenda:gerir', 'criar campanhas e propósitos') || this.fail('criarSerie')) return;
    if (!this.requireGradeLocal(input.unidadeId)) return;
    if (!input.tema.trim() || input.tema.trim().length < 4) {
      this.feedback.error('Informe o tema da campanha ou propósito.');
      return;
    }
    if (input.quantidadeOcorrencias !== undefined && input.quantidadeOcorrencias < 1) {
      this.feedback.error('A quantidade de ocorrências precisa ser maior que zero — ou fique vazia para duração indefinida.');
      return;
    }
    const id = this.nextId(this.seriesFixtures(), 'SR', 2);
    const serie: SerieProgramacao = { ...input, tema: input.tema.trim().replace(/\s+/g, ' '), pregadores: input.pregadores?.trim() || undefined, id, status: 'ativa' };
    this.seriesFixtures.update(items => [...items, serie]);
    const novas = ocorrenciasDaSerie(serie, this.eventsFixtures(), TODAY);
    if (novas.length) this.eventsFixtures.update(items => [...items, ...novas]);
    const duracao = serie.quantidadeOcorrencias === undefined ? 'sem quantidade final definida' : `${contagem(serie.quantidadeOcorrencias, 'ocorrência prevista', 'ocorrências previstas')}`;
    this.notify(`${serie.natureza === 'campanha' ? 'Campanha' : 'Propósito'} ${id} ${serie.natureza === 'campanha' ? 'criada' : 'criado'}, ${duracao}; ${contagem(novas.length, 'ocorrência materializada', 'ocorrências materializadas')} no horizonte.`);
    this.log('Criação de série de programação', `${id}: ${serie.tema}`);
  }

  encerrarSerie(id: string, futuras: 'manter' | 'cancelar'): void {
    if (!this.require('agenda:gerir', 'encerrar campanhas e propósitos') || this.fail('encerrarSerie')) return;
    const serie = this.seriesFixtures().find(item => item.id === id);
    if (!serie || serie.status !== 'ativa' || !this.requireGradeLocal(serie.unidadeId)) return;
    this.seriesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'encerrada' as const } : item));
    let afetadas = 0;
    if (futuras === 'cancelar') {
      const alvo = this.eventsFixtures().filter(event => event.serieId === id && event.origem === 'serie' && event.status === 'agendado' && event.data >= TODAY && !event.excecao);
      afetadas = alvo.length;
      const ids = new Set(alvo.map(event => event.id));
      this.eventsFixtures.update(items => items.map(event => ids.has(event.id) ? { ...event, status: 'cancelado' as const } : event));
      this.scalesFixtures.update(items => items.map(item => ids.has(item.eventoId) ? { ...item, status: 'cancelada' as const } : item));
    }
    this.notify(`Série ${id} encerrada; ${futuras === 'cancelar' ? `${contagem(afetadas, 'ocorrência futura não personalizada cancelada', 'ocorrências futuras não personalizadas canceladas')}` : 'as ocorrências já publicadas foram mantidas'}. Exceções e histórico permanecem.`);
    this.log('Encerramento de série de programação', `${id}: ${futuras}`);
  }


  // ---------- Pipeline de batismo (F10) ----------

  criarCandidatura(pessoaId: string, unidadeId: string, responsavelPreparacao?: string): void {
    if (this.fail('criarCandidatura') || !this.require('batismo:gerir', 'levantar candidatos ao batismo')) return;
    const person = this.peopleFixtures().find(item => item.id === pessoaId);
    if (!person || !this.requireLocalOperationalUnit(unidadeId, 'levantar candidatos ao batismo')) return;
    if (person.vinculo === 'membro') {
      this.feedback.error('Esta pessoa já é membro — a candidatura ao batismo parte de congregados ou candidatos.');
      return;
    }
    if (this.batismoCandidaturasFixtures().some(c => c.pessoaId === pessoaId && !['batizado', 'nao-batizado'].includes(c.etapa))) {
      this.feedback.error('Já existe uma candidatura em andamento para esta pessoa.');
      return;
    }
    const id = this.nextId(this.batismoCandidaturasFixtures(), 'CB', 2);
    this.batismoCandidaturasFixtures.update(items => [...items, {
      id, pessoaId, pessoa: person.nome, unidadeId, etapa: 'levantado', levantadoEm: TODAY, responsavelPreparacao, encontros: []
    }]);
    if (person.vinculo !== 'candidato-batismo') {
      this.peopleFixtures.update(items => items.map(item => item.id === pessoaId ? { ...item, vinculo: 'candidato-batismo' } : item));
    }
    this.notify(`Candidatura ${id} levantada para ${person.nome}.`);
    this.log('Candidatura ao batismo levantada', id);
  }

  registrarEncontro(candidaturaId: string, tema: string, presente: boolean): void {
    if (this.fail('registrarEncontro') || !this.require('batismo:gerir', 'registrar preparação batismal')) return;
    const c = this.batismoCandidaturasFixtures().find(item => item.id === candidaturaId);
    if (!c || !this.requireLocalOperationalUnit(c.unidadeId, 'registrar preparação batismal')) return;
    if (!['levantado', 'em-preparacao'].includes(c.etapa)) {
      this.feedback.error('Encontros só podem ser registrados antes da validação pastoral.');
      return;
    }
    this.batismoCandidaturasFixtures.update(items => items.map(item => item.id === candidaturaId
      ? { ...item, etapa: 'em-preparacao', encontros: [...item.encontros, { data: TODAY, tema, presente }] }
      : item));
    this.notify(`Encontro registrado na candidatura ${candidaturaId}.`);
  }

  validarPreparacao(candidaturaId: string): void {
    if (this.fail('validarPreparacao') || !this.require('batismo:validar', 'validar preparação batismal')) return;
    const c = this.batismoCandidaturasFixtures().find(item => item.id === candidaturaId);
    if (!c || !this.requireLocalOperationalUnit(c.unidadeId, 'validar preparação batismal')) return;
    if (c.etapa !== 'em-preparacao' && c.etapa !== 'levantado') {
      this.feedback.error('Esta candidatura já passou da etapa de preparação.');
      return;
    }
    if (!c.encontros.some(e => e.presente)) {
      this.feedback.error('Registre ao menos um encontro de preparação antes da validação — a frequência informa, mas não substitui, a validação pastoral.');
      return;
    }
    this.batismoCandidaturasFixtures.update(items => items.map(item => item.id === candidaturaId
      ? { ...item, etapa: 'apto', validadoPor: 'Validação pastoral local', validadoEm: TODAY }
      : item));
    this.notify(`Preparação de ${c.pessoa} validada pastoralmente — candidato apto a ser encaminhado.`);
    this.log('Validação pastoral de candidatura ao batismo', candidaturaId);
  }

  encaminharParaEdicao(candidaturaId: string, edicaoId: string): void {
    if (this.fail('encaminharParaEdicao') || !this.require('batismo:validar', 'encaminhar candidatos ao batismo')) return;
    const c = this.batismoCandidaturasFixtures().find(item => item.id === candidaturaId);
    const ed = this.batismoEdicoesFixtures().find(item => item.id === edicaoId);
    if (!c || !ed || !this.requireLocalOperationalUnit(c.unidadeId, 'encaminhar candidatos ao batismo')) return;
    if (c.etapa !== 'apto') {
      this.feedback.error('Só candidatos com preparação validada pastoralmente podem ser encaminhados.');
      return;
    }
    if (ed.reconciliacao.some(r => r.candidaturaId === candidaturaId)) {
      this.feedback.error('Candidato já encaminhado para esta edição.');
      return;
    }
    this.batismoCandidaturasFixtures.update(items => items.map(item => item.id === candidaturaId ? { ...item, etapa: 'encaminhado', edicaoId } : item));
    this.batismoEdicoesFixtures.update(items => items.map(item => item.id === edicaoId
      ? { ...item, reconciliacao: [...item.reconciliacao, { candidaturaId }] }
      : item));
    this.notify(`${c.pessoa} encaminhado(a) à edição de ${ed.data}.`);
    this.log('Encaminhamento a edição batismal', `${candidaturaId} → ${edicaoId}`);
  }

  registrarDesfecho(edicaoId: string, candidaturaId: string, desfecho: 'batizado' | 'ausente' | 'desistiu'): void {
    if (this.fail('registrarDesfecho') || !this.require('batismo:organizar', 'reconciliar edições batismais')) return;
    const ed = this.batismoEdicoesFixtures().find(item => item.id === edicaoId);
    const c = this.batismoCandidaturasFixtures().find(item => item.id === candidaturaId);
    if (!ed || !c || !this.requireLocalOperationalUnit(c.unidadeId, 'reconciliar candidatos da igreja local')) return;
    this.batismoEdicoesFixtures.update(items => items.map(item => item.id === edicaoId
      ? { ...item, reconciliacao: item.reconciliacao.map(r => r.candidaturaId === candidaturaId ? { ...r, desfecho } : r) }
      : item));
    if (desfecho === 'batizado') {
      this.batismoCandidaturasFixtures.update(items => items.map(item => item.id === candidaturaId ? { ...item, etapa: 'batizado' } : item));
      // Efeitos integrados: vínculo vira membro, admissão no rol e certificado emitido pela secretaria local (F8 × F10)
      this.peopleFixtures.update(items => items.map(item => item.id === c.pessoaId
        ? { ...item, vinculo: 'membro', formaAdmissao: 'batismo', dataAdmissao: ed.data, papel: 'Membro', atualizadoEm: TODAY }
        : item));
      this.rolFixtures.update(items => [...items, { id: this.nextId(items, 'RM', 3), pessoaId: c.pessoaId, tipo: 'admissao', paraUnidadeId: c.unidadeId, data: ed.data, autoridade: `Batismo — edição ${edicaoId} de ${ed.data}` }]);
      const tipo = TIPOS_DOCUMENTAIS_SEED.find(t => t.nome === 'Certificado de batismo');
      if (tipo) {
        const ano = ed.data.slice(0, 4);
        const seq = this.documentsFixtures().filter(d => d.tipo === tipo.nome && d.numero?.includes(ano)).length + 1;
        const id = this.nextId(this.documentsFixtures(), 'D', 3);
        this.documentsFixtures.update(items => [...items, {
          id, tipo: tipo.nome, referenciaId: c.pessoaId, referencia: c.pessoa, unidadeId: c.unidadeId, status: 'emitido',
          data: TODAY, numero: `${tipo.prefixo}-${ano}/${String(seq).padStart(4, '0')}`,
          autoridadeEmissora: `Secretaria da ${UNITS.find(u => u.id === c.unidadeId)?.nome ?? 'igreja local'}`,
          modeloVersao: 'v1', emitidoEm: TODAY, emitidoPor: 'Secretaria local', via: 1
        }]);
      }
      this.notify(`${c.pessoa} reconciliado(a) como batizado(a): vínculo atualizado para membro, admissão registrada no rol e certificado de batismo emitido pela secretaria local.`);
      this.log('Reconciliação batismal — batizado', candidaturaId);
    } else {
      this.batismoCandidaturasFixtures.update(items => items.map(item => item.id === candidaturaId ? { ...item, etapa: 'nao-batizado', observacao: desfecho === 'ausente' ? 'Ausente na edição' : 'Desistiu na edição' } : item));
      this.notify(`${c.pessoa} registrado(a) como ${desfecho} — a candidatura pode ser retomada em edição futura.`);
      this.log('Reconciliação batismal — não batizado', `${candidaturaId}: ${desfecho}`);
    }
  }

  criarEdicao(input: Pick<BatismoEdicao, 'organizadorId' | 'data' | 'horario' | 'local'>): void {
    if (this.fail('criarEdicao') || !this.require('batismo:organizar', 'programar edições batismais')) return;
    if (!this.requireLocalOperationalUnit(input.organizadorId, 'programar edições batismais')) return;
    const eventoId = this.nextId(this.eventsFixtures(), 'E', 2);
    this.eventsFixtures.update(items => [...items, {
      id: eventoId, titulo: 'Batismo em águas', unidadeId: input.organizadorId, tipoId: 'tp-batismo',
      observacao: 'Edição batismal centralizada; igrejas locais encaminham candidatos e reconciliam presentes.',
      data: input.data, horario: input.horario, horarioFim: '12:00', local: input.local, publico: 'Geral', status: 'agendado'
    }]);
    const id = this.nextId(this.batismoEdicoesFixtures(), 'ED', 2);
    this.batismoEdicoesFixtures.update(items => [...items, { ...input, id, eventoId, status: 'planejada', reconciliacao: [] }]);
    this.notify(`Edição batismal ${id} programada para ${input.data} e publicada na agenda.`);
    this.log('Programação de edição batismal', id);
  }

  private isTransferRequest(request: RequestItem): boolean {
    return (request.tipo === 'Carta de transferência' || request.tipo === 'Carta de mudança') && request.destinoId !== undefined;
  }

  private isIndicationRequest(request: RequestItem): boolean {
    return request.tipo === 'Indicação ao ministério';
  }

  private sectorRootOf(unitId: string): string {
    let current = UNITS.find(unit => unit.id === unitId);
    while (current?.parentId) {
      const atual = current;
      if (atual.parentId === 'ministerio') return atual.id;
      const parent = UNITS.find(unit => unit.id === atual.parentId);
      if (!parent) break;
      if (parent.tipo === 'setor') return parent.id;
      current = parent;
    }
    return 'setor-central';
  }

  private nivelAtualCustodia(): NivelCustodia {
    const nivel = this.context.levelId();
    return nivel === 'igreja' ? 'igreja-local' : nivel;
  }

  custodyOfRequest(request: RequestItem): CustodiaDecisoria {
    if (this.isIndicationRequest(request)) {
      if (request.etapa === 'analise-setorial') {
        const setorId = this.sectorRootOf(request.unidadeId);
        const sede = UNITS.find(unit => unit.parentId === setorId && unit.funcoes.includes('sede-setorial'));
        return { nivel: 'sede-setorial', unidadeId: setorId, rotulo: sede?.nome ?? this.unitName(setorId) };
      }
      if (request.etapa === 'analise-ministerio') {
        return { nivel: 'sede-ministerio', unidadeId: 'ministerio', rotulo: 'Sede do Ministério' };
      }
    }
    if (this.isTransferRequest(request) && request.etapa === 'aceite-destino') {
      return { nivel: 'igreja-local', unidadeId: request.destinoId!, rotulo: this.unitName(request.destinoId!) };
    }
    return { nivel: 'igreja-local', unidadeId: request.unidadeId, rotulo: this.unitName(request.unidadeId) };
  }

  canActOnRequest(request: RequestItem): boolean {
    if (!this.context.can('solicitacoes:aprovar')) return false;
    const custodia = this.custodyOfRequest(request);
    if (custodia.nivel === 'colegiado-ministerio') return false;
    if (custodia.nivel === 'sede-setorial' || custodia.nivel === 'sede-ministerio') {
      // Visibilidade consolidada não concede alçada: o ministério acompanha a etapa
      // setorial sem pular a cadeia; a decisão só aparece como ação no nível custodiante.
      return this.nivelAtualCustodia() === custodia.nivel && this.inScope(request.unidadeId);
    }
    if (this.isTransferRequest(request) && request.etapa === 'aceite-destino') return this.inScope(request.destinoId!);
    return this.inScope(request.unidadeId);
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
    const request: RequestItem = {
      ...input,
      id,
      pessoa: person.nome,
      status: 'pendente',
      etapa: 'triagem-origem',
      abertura: TODAY
    };
    this.requestsFixtures.update(items => [request, ...items]);
    this.ensurePendingDocumentFor(request);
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

    if (this.isIndicationRequest(request)) {
      if (!this.canActOnRequest(request)) {
        this.feedback.error(`${id} está com ${this.custodyOfRequest(request).rotulo}; seu perfil acompanha a etapa, mas não decide por ela.`);
        return;
      }
      if (request.etapa === 'triagem-origem') {
        this.requestsFixtures.update(items => items.map(item => item.id === id ? {
          ...item,
          etapa: 'analise-setorial',
          devolucao: undefined,
          origemAprovadaEm: TODAY,
          origemAprovadaPor: ator,
          origemAprovadaUnidadeId: unidadeAtuante
        } : item));
        this.notify(`${id} conferida pela igreja local; agora aguarda parecer da Sede Setorial.`);
        this.log('Encaminhamento de indicação ao setor', `${id}: ${request.pessoa} — origem conferida por ${ator}`);
        return;
      }
      if (request.etapa === 'analise-setorial') {
        this.requestsFixtures.update(items => items.map(item => item.id === id ? {
          ...item,
          etapa: 'analise-ministerio',
          setorParecerEm: TODAY,
          setorParecerPor: ator,
          setorParecerUnidadeId: unidadeAtuante
        } : item));
        this.notify(`${id} recebeu parecer setorial favorável e seguiu para a Sede do Ministério.`);
        this.log('Parecer setorial de indicação', `${id}: ${request.pessoa} — ${ator}`);
        return;
      }
      if (request.etapa === 'analise-ministerio') {
        this.requestsFixtures.update(items => items.map(item => item.id === id ? {
          ...item,
          status: 'aprovada',
          etapa: 'concluida',
          ministerioAprovadoEm: TODAY,
          ministerioAprovadoPor: ator,
          ministerioAprovadoUnidadeId: unidadeAtuante
        } : item));
        this.notify(`${id} registrada pela Sede do Ministério; a indicação segue para a convocação do crivo.`);
        this.log('Registro ministerial de indicação', `${id}: ${request.pessoa} — ${ator}`);
        return;
      }
      this.feedback.error('Esta indicação já foi concluída ou devolvida.');
      return;
    }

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
      // SPEC-F09: transferência encerra vínculos de coletivos e nomeações locais na origem;
      // histórico permanece datado e o destino nunca herda participações automaticamente.
      const gruposDaOrigem = new Set(this.groupsFixtures().filter(grupo => grupo.unidadeId === request.unidadeId).map(grupo => grupo.id));
      this.participacoesFixtures.update(items => items.map(item =>
        item.pessoaId === request.pessoaId && !item.fim && gruposDaOrigem.has(item.grupoId) ? { ...item, fim: TODAY } : item
      ));
      this.nomeacoesFixtures.update(items => items.map(item =>
        item.pessoaId === request.pessoaId && !item.fim && item.unidadeId === request.unidadeId ? { ...item, fim: TODAY } : item
      ));
      this.log('Transferência de membro', `${request.pessoa} (${request.pessoaId}) transferida de ${this.unitName(request.unidadeId)} para ${this.unitName(request.destinoId!)}; vínculos locais encerrados na origem`);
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
    if (!this.canActOnRequest(request)) {
      this.feedback.error(`A devolução de ${id} cabe a ${this.custodyOfRequest(request).rotulo}.`);
      return;
    }
    this.requestsFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'devolvida',
      etapa: 'triagem-origem',
      devolucao: motivo,
      devolvidaEm: TODAY,
      devolvidaPor: this.context.profile().label,
      devolvidaUnidadeId: this.context.unitId()
    } : item));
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

  /**
   * Montagem da escala — o fluxo semanal central do líder de coletivo (F10). Toda atribuição
   * nasce rascunho e pendente: vira compromisso do participante só quando publicada, e a
   * confirmação é resposta dele. A mesma pessoa não entra duas vezes no mesmo evento.
   */
  createScale(input: { eventoId: string; funcao: string; pessoaId: string; departamentoId?: string }): void {
    if (this.fail('createScale')) return;
    const evento = this.eventsFixtures().find(item => item.id === input.eventoId);
    if (!evento || !this.requireScope(evento.unidadeId, 'montar escala')) return;
    if (evento.status === 'cancelado') {
      this.feedback.error('Não se monta escala para evento cancelado.');
      return;
    }
    const pessoa = this.peopleFixtures().find(item => item.id === input.pessoaId);
    if (!pessoa || pessoa.situacao !== 'ativo') {
      this.feedback.error('Pessoa não encontrada ou sem vínculo ativo.');
      return;
    }
    const funcao = input.funcao.trim();
    if (!funcao) {
      this.feedback.error('Informe a função — regente, vocal, professor…');
      return;
    }
    const duplicada = this.scalesFixtures().some(item => item.eventoId === input.eventoId && item.pessoaId === input.pessoaId && item.status !== 'cancelada');
    if (duplicada) {
      this.feedback.error(`${pessoa.nome} já tem atribuição neste evento — ajuste pela escala existente.`);
      return;
    }
    const id = this.nextId(this.scalesFixtures(), 'ES', 3);
    const hoje = new Date().toISOString().slice(0, 10);
    this.scalesFixtures.update(items => [...items, {
      id,
      eventoId: evento.id,
      evento: evento.titulo,
      unidadeId: evento.unidadeId,
      data: evento.data,
      pessoaId: pessoa.id,
      pessoa: pessoa.nome,
      funcao,
      departamentoId: input.departamentoId,
      status: 'pendente',
      publicada: false,
      trilha: [{ data: hoje, tipo: 'atribuicao', paraPessoaId: pessoa.id, paraPessoa: pessoa.nome, autor: 'liderança' }]
    }]);
    this.notify(`${id}: ${pessoa.nome} como ${funcao} em ${evento.titulo} — rascunho aguardando publicação.`);
    this.log('Escala montada', `${id}: ${pessoa.nome} — ${funcao} (${evento.titulo})`);
  }

  /** Publicação em lote: a escala do culto é do coletivo inteiro — publicar pessoa a pessoa seria artificial. */
  publishMany(ids: string[]): void {
    if (this.fail('publishMany')) return;
    const elegiveis = ids.filter(id => {
      const scale = this.scalesFixtures().find(item => item.id === id);
      return scale !== undefined &&
        !scale.publicada &&
        scale.status !== 'cancelada' &&
        this.inScope(scale.unidadeId) &&
        this.eventsFixtures().find(event => event.id === scale.eventoId)?.status !== 'cancelado';
    });
    if (elegiveis.length === 0) {
      this.feedback.info('Nenhum rascunho elegível para publicação.');
      return;
    }
    const hoje = new Date().toISOString().slice(0, 10);
    this.scalesFixtures.update(items => items.map(item => elegiveis.includes(item.id) ? {
      ...item,
      publicada: true,
      trilha: this.registrarTrilha(item, { data: hoje, tipo: 'publicacao', autor: 'liderança' }),
    } : item));
    this.notify(`${contagem(elegiveis.length, 'escala publicada', 'escalas publicadas')}; participantes serão notificados.`);
    this.log('Escalas publicadas em lote', elegiveis.join(', '));
  }

  createDocument(input: { tipo: string; pessoaId: string; unidadeId: string }): void {
    if (!this.require('documentos:emitir', 'iniciar documentos') || this.fail('createDocument')) return;
    const tipo = TIPOS_DOCUMENTAIS_SEED.find(item => item.nome === input.tipo);
    const pessoa = this.peopleFixtures().find(item => item.id === input.pessoaId);
    if (!tipo || !pessoa) {
      this.feedback.error('Tipo documental ou pessoa não encontrados.');
      return;
    }
    if (!tipo.emissaoDireta || tipo.exigeSolicitacao) {
      this.feedback.error(`${input.tipo} não pode ser iniciado diretamente; use o trâmite correspondente da secretaria.`);
      return;
    }
    if (pessoa.unidadeId !== input.unidadeId) {
      this.feedback.error('A pessoa precisa pertencer à igreja emissora do documento.');
      return;
    }
    if (!this.requireScope(input.unidadeId, 'iniciar este documento')) return;
    if (!this.emissorCompetente(tipo, input.unidadeId)) {
      this.feedback.error(`${tipo.nome} não é emitido por esta unidade conforme a matriz documental.`);
      return;
    }
    const id = this.nextId(this.documentsFixtures(), 'D', 3);
    this.documentsFixtures.update(items => [...items, {
      id,
      tipo: input.tipo,
      referenciaId: pessoa.id,
      referencia: pessoa.nome,
      unidadeId: input.unidadeId,
      status: 'pendente',
      data: TODAY,
      modeloVersao: 'v1'
    }]);
    this.notify(`${input.tipo} iniciado para ${pessoa.nome}; emissão pendente.`);
    this.log('Documento iniciado', `${id}: ${input.tipo} — ${pessoa.nome}`);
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
    const tipo = this.tipoDocumentalDe(document);
    if (tipo && !this.emissorCompetente(tipo, document.unidadeId)) {
      this.feedback.error(`${document.tipo} não é emitido por esta unidade conforme a matriz documental.`);
      return;
    }
    const numero = document.numero ?? this.proximoNumeroDocumento(tipo, document.unidadeId, document.id);
    const validade = tipo?.validadeMeses ? this.validadeDocumental(tipo.validadeMeses) : undefined;
    this.documentsFixtures.update(items => items.map(item => item.id === id ? {
      ...item,
      status: 'emitido',
      data: TODAY,
      emitidoEm: TODAY,
      emitidoPor: this.context.profile().label,
      numero,
      validade: item.validade ?? validade,
      via: item.via ?? 1,
      autoridadeEmissora: item.autoridadeEmissora ?? this.autoridadeEmissoraDocumento(document.unidadeId)
    } : item));
    this.notify(`${id} emitido com o número ${numero}.`);
    this.log('Documento emitido', `${id}: ${document.tipo} — ${document.referencia}; número ${numero}`);
  }

  tipoDocumentalDe(doc: DocumentItem): TipoDocumental | undefined {
    return TIPOS_DOCUMENTAIS_SEED.find(tipo => tipo.nome === doc.tipo);
  }

  podeEmitir(doc: DocumentItem): boolean {
    const tipo = this.tipoDocumentalDe(doc);
    return this.context.can('documentos:emitir')
      && doc.status === 'pendente'
      && !this.emissaoBloqueada(doc)
      && this.inScope(doc.unidadeId)
      && (!tipo || this.emissorCompetente(tipo, doc.unidadeId));
  }

  emitirSegundaVia(id: string): void {
    if (!this.require('documentos:emitir', 'emitir segunda via') || this.fail('emitirSegundaVia')) return;
    const original = this.documentsFixtures().find(item => item.id === id);
    if (!original || !this.requireScope(original.unidadeId, 'emitir segunda via deste documento')) return;
    if (original.status !== 'emitido') {
      this.feedback.error('Segunda via só pode ser emitida para documento já emitido.');
      return;
    }
    const tipo = this.tipoDocumentalDe(original);
    if (tipo && !tipo.segundaVia) {
      this.feedback.error(`${original.tipo} não admite segunda via conforme a matriz documental.`);
      return;
    }
    if (tipo && !this.emissorCompetente(tipo, original.unidadeId)) {
      this.feedback.error(`${original.tipo} não é emitido por esta unidade conforme a matriz documental.`);
      return;
    }
    const raizId = original.viaDeId ?? original.id;
    const vias = this.documentsFixtures().filter(item => (item.viaDeId ?? item.id) === raizId).length;
    const docId = this.nextId(this.documentsFixtures(), 'D', 3);
    const numeroBase = original.numero?.replace(/-V\d+$/, '');
    const numero = numeroBase ? `${numeroBase}-V${vias + 1}` : this.proximoNumeroDocumento(tipo, original.unidadeId, docId);
    this.documentsFixtures.update(items => [...items, {
      ...original,
      id: docId,
      status: 'emitido',
      data: TODAY,
      numero,
      emitidoEm: TODAY,
      emitidoPor: this.context.profile().label,
      autoridadeEmissora: original.autoridadeEmissora ?? this.autoridadeEmissoraDocumento(original.unidadeId),
      via: vias + 1,
      viaDeId: raizId,
      solicitacaoId: undefined
    }]);
    this.notify(`Segunda via de ${raizId} emitida com o número ${numero}.`);
    this.log('Segunda via emitida', `${docId}: ${original.tipo} — ${original.referencia}; via ${vias + 1} de ${raizId}; número ${numero}`);
  }

  /** Numeração sequencial por tipo, unidade e ano — formato CB-2026/0001 (F8). */
  private proximoNumeroDocumento(tipo: TipoDocumental | undefined, unidadeId: string, fallbackId: string): string {
    const ano = TODAY.slice(0, 4);
    const prefixo = tipo?.prefixo ?? fallbackId.slice(0, 2).toUpperCase();
    const sequenciais = this.documentsFixtures()
      .filter(doc => doc.unidadeId === unidadeId && doc.numero?.startsWith(`${prefixo}-${ano}/`))
      .map(doc => Number(doc.numero!.split('/')[1]))
      .filter(Number.isFinite);
    const proximo = (sequenciais.length ? Math.max(...sequenciais) : 0) + 1;
    return `${prefixo}-${ano}/${String(proximo).padStart(4, '0')}`;
  }

  private validadeDocumental(validadeMeses: number): string {
    const data = new Date(`${TODAY}T12:00:00`);
    data.setMonth(data.getMonth() + validadeMeses);
    return data.toISOString().slice(0, 10);
  }

  createNotice(input: Pick<NoticeItem, 'titulo' | 'audiencia' | 'unidadeId' | 'data'> & Partial<Pick<NoticeItem, 'departamentoId'>>): void {
    if (this.fail('createNotice') || !this.requireScope(input.unidadeId, 'publicar avisos')) return;
    const id = this.nextId(this.noticesFixtures(), 'A', 2);
    this.noticesFixtures.update(items => [{ id, ...input, ciencia: 0 }, ...items]);
    this.notify(`Aviso ${id} publicado para ${this.unitName(input.unidadeId)} e unidades vinculadas.`);
    this.log('Aviso publicado', `${id}: ${input.titulo} (${input.audiencia})`);
  }

  /**
   * Destinatários individuais do aviso por audiência (M14/SPEC-F09):
   * liderança, regência e professorado resolvem-se por `pessoaId` nas nomeações tipadas;
   * grupos e departamentos somam os participantes por vínculo real. Não há resolução por
   * nome — homônimos são apenas pessoas distintas com IDs distintos.
   */
  destinatariosDoAviso(notice: NoticeItem): { pessoaId: string; nome: string }[] {
    const subtree = subtreeIds(UNITS, notice.unidadeId);
    const pessoas = this.peopleFixtures();
    const resultado = new Map<string, { pessoaId: string; nome: string }>();
    const addPessoa = (pessoaId: string, nome: string) => { if (!resultado.has(pessoaId)) resultado.set(pessoaId, { pessoaId, nome }); };
    const nomeacoesAtivas = this.nomeacoesFixtures().filter(item => !item.fim && subtree.has(item.unidadeId));
    const addNomeacao = (nomeacao: Nomeacao) => {
      const pessoa = pessoas.find(p => p.id === nomeacao.pessoaId);
      if (pessoa) addPessoa(pessoa.id, pessoa.nome);
    };

    if (notice.audiencia === 'Toda a igreja') {
      for (const pessoa of pessoas.filter(p => p.situacao === 'ativo' && subtree.has(p.unidadeId))) addPessoa(pessoa.id, pessoa.nome);
      return [...resultado.values()];
    }

    let grupos = this.groupsFixtures().filter(g => !g.encerradoEm && subtree.has(g.unidadeId));
    if (notice.audiencia === 'Grupos específicos') grupos = grupos.filter(g => notice.grupoIds?.includes(g.id));
    if (notice.audiencia === 'Departamento') grupos = grupos.filter(g => g.departamentoId === notice.departamentoId);

    for (const grupo of grupos) {
      const nomeacoesDoColetivo = nomeacoesAtivas.filter(item => item.grupoId === grupo.id);
      if (notice.audiencia === 'Liderança') {
        for (const nomeacao of nomeacoesDoColetivo.filter(item => item.tipo === 'lider-coletivo')) addNomeacao(nomeacao);
      } else if (notice.audiencia === 'Regentes') {
        for (const nomeacao of nomeacoesDoColetivo.filter(item => item.tipo === 'regente-coletivo')) addNomeacao(nomeacao);
      } else {
        for (const participacao of this.participacoesFixtures().filter(item => item.grupoId === grupo.id && !item.fim)) {
          const pessoa = pessoas.find(p => p.id === participacao.pessoaId);
          if (pessoa) addPessoa(pessoa.id, pessoa.nome);
        }
        for (const nomeacao of nomeacoesDoColetivo) addNomeacao(nomeacao);
      }
    }

    if (notice.audiencia === 'Liderança') {
      for (const nomeacao of nomeacoesAtivas.filter(item => !item.grupoId && (item.tipo === 'superintendente-ebd' || item.tipo === 'coordenador-departamento'))) addNomeacao(nomeacao);
    }
    if (notice.audiencia === 'Departamento') {
      for (const nomeacao of nomeacoesAtivas.filter(item => !item.grupoId && item.departamentoId === notice.departamentoId && (item.tipo === 'superintendente-ebd' || item.tipo === 'coordenador-departamento'))) addNomeacao(nomeacao);
    }
    return [...resultado.values()];
  }

  chamadaDa(salaId: string, data: string): ChamadaItem | undefined {
    return this.chamadasFixtures().find(item => item.salaId === salaId && item.data === data);
  }

  registrarChamada(salaId: string, data: string, registros: { pessoaId: string; presente: boolean; visitante?: boolean }[], professor: string): void {
    if (this.fail('registrarChamada')) return;
    const sala = this.groupsFixtures().find(g => g.id === salaId);
    if (!sala || !this.requireScope(sala.unidadeId, 'registrar chamada')) return;
    if (this.recessoEm(sala.unidadeId, data)) {
      this.feedback.error('Este domingo está configurado como recesso da EBD; não há chamada a registrar.');
      return;
    }
    const pessoas = this.peopleFixtures();
    const completos = registros.map(r => ({
      ...r,
      pessoa: r.visitante ? r.pessoaId.replace('VIS:', '') : pessoas.find(p => p.id === r.pessoaId)?.nome ?? r.pessoaId,
      pessoaId: r.visitante ? `VIS-${data}` : r.pessoaId,
    }));
    const existente = this.chamadaDa(salaId, data);
    if (existente) {
      this.chamadasFixtures.update(items => items.map(item => item.id === existente.id ? { ...item, registros: completos, professor } : item));
      this.notify(`Chamada de ${data} atualizada — ${completos.filter(r => r.presente).length} presentes.`);
    } else {
      const id = this.nextId(this.chamadasFixtures(), 'CH', 2);
      this.chamadasFixtures.update(items => [...items, { id, salaId, unidadeId: sala.unidadeId, data, registros: completos, professor }]);
      this.notify(`Chamada registrada — ${completos.filter(r => r.presente).length} presentes em ${completos.filter(r => !r.visitante).length} matriculados.`);
    }
  }

  /** Faltas consecutivas nas últimas chamadas da sala — frequência como cuidado pastoral, nunca exposta a líderes de grupos. */
  faltasConsecutivas(salaId: string): { pessoaId: string; pessoa: string; faltas: number }[] {
    const sala = this.groupsFixtures().find(item => item.id === salaId);
    const recessos = new Set(this.recessosEbdFixtures().filter(item => item.unidadeId === sala?.unidadeId).map(item => item.data));
    const chamadas = this.chamadasFixtures()
      .filter(item => item.salaId === salaId && !recessos.has(item.data))
      .sort((a, b) => b.data.localeCompare(a.data));
    if (chamadas.length === 0) return [];
    const porPessoa = new Map<string, { pessoa: string; faltas: number }>();
    for (const registro of chamadas[0].registros.filter(r => !r.visitante)) {
      let faltas = 0;
      for (const chamada of chamadas) {
        const reg = chamada.registros.find(r => r.pessoaId === registro.pessoaId);
        if (reg && !reg.presente) faltas += 1; else break;
      }
      if (faltas > 0) porPessoa.set(registro.pessoaId, { pessoa: registro.pessoa, faltas });
    }
    // matriculados ausentes há mais tempo que a chamada mais recente (sem registro nenhum)
    return [...porPessoa.entries()]
      .map(([pessoaId, info]) => ({ pessoaId, ...info }))
      .sort((a, b) => b.faltas - a.faltas);
  }

  markNoticeRead(id: string): void {
    if (this.fail('markNoticeRead')) return;
    const notice = this.noticesFixtures().find(item => item.id === id);
    if (!notice) return;
    // simula a próxima pessoa pendente tomando ciência — no produto real, a ciência nasce da leitura no app de membros
    const pendentes = this.destinatariosDoAviso(notice).filter(d => !(notice.ciencias ?? []).some(c => c.pessoaId === d.pessoaId));
    if (pendentes.length === 0) {
      this.feedback.info('Todos os destinatários já têm ciência registrada.');
      return;
    }
    const proximo = pendentes[0];
    this.noticesFixtures.update(items => items.map(item => {
      if (item.id !== id) return item;
      const ciencias = [...(item.ciencias ?? []), { pessoaId: proximo.pessoaId, pessoa: proximo.nome, data: TODAY }];
      const total = this.destinatariosDoAviso(item).length;
      return { ...item, ciencias, ciencia: total > 0 ? Math.round(ciencias.length / total * 100) : item.ciencia };
    }));
    this.notify(`Ciência registrada: ${proximo.nome}.`);
  }

  createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valorCentavos' | 'data'> & Partial<Pick<TransactionItem, 'comprovanteNome' | 'conta'>>): void {
    if (!this.require('tesouraria:lancar', 'lançar valores') || this.fail('createTransaction') || !this.requireScope(input.unidadeId, 'lançar valores')) return;
    if (!isFinancialUnit(UNITS, input.unidadeId)) {
      this.feedback.error('Lançamentos só podem ser registrados em igrejas operacionais — agrupamentos administrativos e pontos de pregação não têm caixa próprio.');
      return;
    }
    if (input.data > TODAY) {
      this.feedback.error('A data do lançamento não pode estar no futuro.');
      return;
    }
    if (this.competenciaEncerrada(input.unidadeId, input.data.slice(0, 7))) {
      this.feedback.error(`A competência ${input.data.slice(0, 7)} de ${this.unitName(input.unidadeId)} já foi enviada ou homologada — lance na competência corrente ou aguarde a devolução da prestação.`);
      return;
    }
    const id = this.nextId(this.transactionsFixtures(), 'L', 3);
    this.transactionsFixtures.update(items => [...items, { ...input, id, status: 'pendente' }]);
    this.notify(`Lançamento ${id} criado.`);
  }

  updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valorCentavos'> & Partial<Pick<TransactionItem, 'comprovanteNome' | 'conta'>>): void {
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
    if (this.competenciaEncerrada(existing.unidadeId, existing.data.slice(0, 7))) {
      this.feedback.error(`A competência ${existing.data.slice(0, 7)} já foi enviada ou homologada — o lançamento está congelado.`);
      return;
    }
    // Editar valor ou categoria de um lançamento já conciliado invalida a conferência:
    // ele volta a pendente. Anexar comprovante ou corrigir descrição não reinicia a conciliação.
    const voltaPendente = existing.status === 'conciliado' && (input.valorCentavos !== existing.valorCentavos || input.categoria !== existing.categoria);
    this.transactionsFixtures.update(items => items.map(item => item.id === id ? { ...item, ...input, status: voltaPendente ? 'pendente' : item.status } : item));
    this.notify(`Lançamento ${id} atualizado${voltaPendente ? ' e devolvido para conciliação — o valor ou a categoria mudaram após a conferência' : ''}.`);
    this.log('Lançamento editado', `${id}: ${input.descricao}${voltaPendente ? ' (conciliação reiniciada)' : ''}`);
  }

  confirmTransaction(id: string): void {
    if (!this.require('tesouraria:confirmar', 'conciliar lançamentos') || this.fail('confirmTransaction')) return;
    const existing = this.transactionsFixtures().find(item => item.id === id);
    if (!existing || !this.requireScope(existing.unidadeId, 'conciliar este lançamento')) return;
    if (existing.status !== 'pendente') {
      this.feedback.error('Somente lançamentos pendentes podem ser conciliados.');
      return;
    }
    // A conciliação é por lado: cada tesouraria confere o próprio livro. O par interno
    // na outra unidade segue pendente até a tesouraria de lá confirmar o recebimento.
    const pair = existing.parLancamentoId ? this.transactionsFixtures().find(item => item.id === existing.parLancamentoId) : undefined;
    this.transactionsFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'conciliado' } : item));
    this.notify(`Lançamento ${id} conciliado.${pair && pair.status === 'pendente' ? ` O par interno ${pair.id} segue pendente na tesouraria de ${this.unitName(pair.unidadeId)}.` : ''}`);
  }

  reverseTransaction(id: string, motivo: string): void {
    if (!this.require('tesouraria:estornar', 'estornar lançamentos') || this.fail('reverseTransaction')) return;
    const tx = this.transactionsFixtures().find(item => item.id === id);
    if (!tx || !this.requireScope(tx.unidadeId, 'estornar este lançamento')) return;
    if (tx.status === 'estornado') {
      this.feedback.error('Este lançamento já está estornado.');
      return;
    }
    if (this.competenciaEncerrada(tx.unidadeId, tx.data.slice(0, 7))) {
      this.feedback.error(`A competência ${tx.data.slice(0, 7)} já foi enviada ou homologada — registre um lançamento compensatório na competência corrente ou devolva a prestação.`);
      return;
    }
    // O estorno de um movimento interno desfaz a operação como um todo: o par vinculado
    // é estornado sistemicamente, mesmo quando pertence a outra unidade.
    this.transactionsFixtures.update(items => items.map(item => item.id === id || item.parLancamentoId === id ? { ...item, status: 'estornado', motivoEstorno: motivo } : item));
    this.notify(`Lançamento ${id} estornado; o par interno vinculado também é estornado quando existe.`);
    this.log('Estorno de lançamento', `${id} — ${tx?.descricao ?? 'lançamento'} — motivo: ${motivo}`);
  }

  createRepasse(input: { origemId: string; destinoId: string; valorCentavos: number }): void {
    if (!this.require('tesouraria:lancar', 'criar repasses internos') || this.fail('createRepasse')) return;
    if (!repasseValidoEntre(UNITS, input.origemId, input.destinoId)) {
      this.feedback.error('Repasses seguem a hierarquia: igreja ↔ sede setorial do próprio setor ou sede setorial ↔ sede do ministério — nunca entre igrejas irmãs ou unidades sem caixa próprio.');
      return;
    }
    // Escopo exigido só na origem: quem autoriza a saída do próprio caixa. A entrada no
    // destino é criada como pendente mesmo fora do recorte — cabe à tesouraria de lá conciliar.
    if (!this.requireScope(input.origemId, 'criar repasse a partir da origem')) return;
    const saidaId = this.nextId(this.transactionsFixtures(), 'L', 3);
    const entradaId = `L-${String(Number(saidaId.slice(2)) + 1).padStart(3, '0')}`;
    this.transactionsFixtures.update(items => [...items,
      { id: saidaId, descricao: `Repasse interno enviado para ${this.unitName(input.destinoId)}`, unidadeId: input.origemId, categoria: 'Repasse interno', tipo: 'saida', valorCentavos: input.valorCentavos, data: TODAY, status: 'pendente', movimentoInterno: true, parLancamentoId: entradaId, conta: 'Conta bancária' },
      { id: entradaId, descricao: `Repasse interno recebido de ${this.unitName(input.origemId)}`, unidadeId: input.destinoId, categoria: 'Repasse interno', tipo: 'entrada', valorCentavos: input.valorCentavos, data: TODAY, status: 'pendente', movimentoInterno: true, parLancamentoId: saidaId, conta: 'Conta bancária' }
    ]);
    const destinoForaDoRecorte = !this.inScope(input.destinoId);
    this.notify(`Repasse interno criado e vinculado: saída ${saidaId}, entrada ${entradaId}.${destinoForaDoRecorte ? ` A entrada fica pendente de conciliação pela tesouraria de ${this.unitName(input.destinoId)}.` : ''}`);
    this.log('Repasse entre unidades', `${this.unitName(input.origemId)} → ${this.unitName(input.destinoId)}: ${input.valorCentavos} centavos (par ${saidaId}/${entradaId})`);
  }

  openPrestacao(unidadeId: string, periodo: string): void {
    if (!this.require('tesouraria:confirmar', 'iniciar prestações') || this.fail('openPrestacao')) return;
    if (!isFinancialUnit(UNITS, unidadeId)) {
      this.feedback.error('Prestação de contas só existe para igrejas operacionais.');
      return;
    }
    if (!this.requireScope(unidadeId, 'iniciar esta prestação')) return;
    if (this.prestacoesFixtures().some(item => item.unidadeId === unidadeId && item.periodo === periodo)) {
      this.feedback.error('Já existe prestação desta unidade na competência.');
      return;
    }
    const id = this.nextId(this.prestacoesFixtures(), 'PC', 2);
    const entradas = this.transactionsFixtures()
      .filter(tx => tx.unidadeId === unidadeId && tx.tipo === 'entrada' && !tx.movimentoInterno && tx.status !== 'estornado' && tx.data.startsWith(periodo))
      .reduce((sum, tx) => sum + tx.valorCentavos, 0);
    this.prestacoesFixtures.update(items => [...items, { id, unidadeId, periodo, competencia: periodo, status: 'aberta', valorEsperadoCentavos: entradas, valorRecebidoCentavos: entradas }]);
    this.notify(`Prestação de ${this.unitName(unidadeId)} iniciada na competência ${periodo}.`);
    this.log('Abertura de prestação', `${this.unitName(unidadeId)} — período ${periodo}`);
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
      this.feedback.error(`Há ${contagem(pendentes, 'lançamento pendente', 'lançamentos pendentes')} na unidade; a prestação não pode ser enviada.`);
      return;
    }
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'enviada', fechadaEm: TODAY, motivoDevolucao: undefined } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} enviada; aguarda homologação.`);
    this.log('Envio de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  receivePrestacao(id: string): void {
    if (!this.require('tesouraria:homologar', 'receber prestações') || this.fail('receivePrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || pc.status !== 'enviada') {
      this.feedback.error('Somente prestações enviadas aguardam recebimento pela tesouraria superior.');
      return;
    }
    if (!this.canReceivePrestacao(pc)) {
      this.feedback.error(`O recebimento desta prestação cabe a ${this.rotuloRevisorPrestacao(pc)}.`);
      return;
    }
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'em-conferencia', recebidaEm: TODAY, recebidaPor: this.context.profile().label } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} recebida para conferência.`);
    this.log('Recebimento de prestação', `${id} — ${this.unitName(pc.unidadeId)} · ${pc.periodo}`);
  }

  returnPrestacao(id: string, motivo: string): void {
    if (!this.require('tesouraria:homologar', 'devolver prestações') || this.fail('returnPrestacao')) return;
    const pc = this.prestacoesFixtures().find(item => item.id === id);
    if (!pc || !['enviada', 'em-conferencia'].includes(pc.status)) {
      this.feedback.error('Somente prestações enviadas ou em conferência podem ser devolvidas pela tesouraria superior.');
      return;
    }
    if (!this.canActComoRevisor(pc)) {
      this.feedback.error(`A devolução desta prestação cabe a ${this.rotuloRevisorPrestacao(pc)}.`);
      return;
    }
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
    if (!pc || pc.status !== 'em-conferencia') {
      this.feedback.error('Receba a prestação para conferência antes de homologar — recebimento e homologação são atos distintos.');
      return;
    }
    if (!this.canHomologatePrestacao(pc)) {
      this.feedback.error(`A homologação desta prestação cabe a ${this.rotuloRevisorPrestacao(pc)}.`);
      return;
    }
    const pendentes = this.pendenciasNaCompetencia(pc.unidadeId, pc.periodo);
    if (pendentes > 0) {
      this.feedback.error(`Há ${contagem(pendentes, 'lançamento pendente', 'lançamentos pendentes')} na competência — devolva a prestação para ajuste em vez de homologar.`);
      return;
    }
    this.prestacoesFixtures.update(items => items.map(item => item.id === id ? { ...item, status: 'homologada', homologadaEm: TODAY, homologadaPor: this.context.profile().label } : item));
    this.notify(`Prestação de ${this.unitName(pc.unidadeId)} homologada.`);
    this.log('Homologação de prestação', `${this.unitName(pc.unidadeId)} — período ${pc.periodo}`);
  }

  nivelRevisorPrestacao(prestacao: PrestacaoContas): NivelCustodia {
    const unit = UNITS.find(item => item.id === prestacao.unidadeId);
    if (unit?.funcoes.includes('sede-ministerio')) return 'colegiado-ministerio';
    if (unit?.funcoes.includes('sede-setorial')) return 'sede-ministerio';
    return 'sede-setorial';
  }

  rotuloRevisorPrestacao(prestacao: PrestacaoContas): string {
    const nivel = this.nivelRevisorPrestacao(prestacao);
    if (nivel === 'colegiado-ministerio') return 'o colegiado da administração principal';
    if (nivel === 'sede-ministerio') return 'a tesouraria da Sede do Ministério';
    const setorId = this.sectorRootOf(prestacao.unidadeId);
    const sede = UNITS.find(unit => unit.parentId === setorId && unit.funcoes.includes('sede-setorial'));
    return `a tesouraria da ${sede?.nome ?? this.unitName(setorId)}`;
  }

  private canActComoRevisor(prestacao: PrestacaoContas): boolean {
    if (!this.context.can('tesouraria:homologar') || !this.inScope(prestacao.unidadeId)) return false;
    const revisor = this.nivelRevisorPrestacao(prestacao);
    if (revisor === 'colegiado-ministerio') return false;
    return this.nivelAtualCustodia() === revisor;
  }

  canReceivePrestacao(prestacao: PrestacaoContas): boolean {
    return prestacao.status === 'enviada' && this.canActComoRevisor(prestacao);
  }

  canHomologatePrestacao(prestacao: PrestacaoContas): boolean {
    return prestacao.status === 'em-conferencia' && this.canActComoRevisor(prestacao);
  }

  canReviewReport(item: ReportSubmission): boolean {
    if (!this.context.can('relatorios:revisar') || !this.inScope(item.unidadeId)) return false;
    if (this.nivelAtualCustodia() !== item.destinoNivel) return false;
    const role = this.context.profile().role;
    if (role === 'tesouraria') return item.dominio !== 'secretaria';
    if (role === 'secretaria') return item.dominio !== 'tesouraria';
    return true;
  }

  receiveReport(id: string): void {
    if (!this.require('relatorios:revisar', 'receber relatórios') || this.fail('receiveReport')) return;
    const item = this.reportSubmissionsFixtures().find(report => report.id === id);
    if (!item || item.status !== 'enviado') {
      this.feedback.error('Somente relatórios enviados aguardam recebimento.');
      return;
    }
    if (!this.canReviewReport(item)) {
      this.feedback.error('Este relatório pertence a outro nível ou domínio de conferência.');
      return;
    }
    this.reportSubmissionsFixtures.update(items => items.map(report => report.id === id ? { ...report, status: 'em-conferencia', recebidoEm: TODAY, recebidoPor: this.context.profile().label } : report));
    this.notify(`${id} recebido para conferência.`);
    this.log('Recebimento de relatório', `${id}: ${item.tipo} — ${this.unitName(item.unidadeId)} · ${item.competencia}`);
  }

  concludeReport(id: string): void {
    if (!this.require('relatorios:revisar', 'concluir conferência de relatórios') || this.fail('concludeReport')) return;
    const item = this.reportSubmissionsFixtures().find(report => report.id === id);
    if (!item || item.status !== 'em-conferencia') {
      this.feedback.error('Receba o relatório antes de concluir a conferência.');
      return;
    }
    if (!this.canReviewReport(item)) {
      this.feedback.error('Este relatório pertence a outro nível ou domínio de conferência.');
      return;
    }
    this.reportSubmissionsFixtures.update(items => items.map(report => report.id === id ? { ...report, status: 'recebido' } : report));
    this.notify(`${id} conferido e aceito no consolidado.`);
    this.log('Aceite de relatório recebido', `${id}: ${item.tipo} — ${this.unitName(item.unidadeId)}`);
  }

  returnReport(id: string, motivo: string): void {
    if (!this.require('relatorios:revisar', 'devolver relatórios') || this.fail('returnReport')) return;
    const item = this.reportSubmissionsFixtures().find(report => report.id === id);
    if (!item || !['enviado', 'em-conferencia'].includes(item.status)) {
      this.feedback.error('Somente relatórios enviados ou em conferência podem ser devolvidos.');
      return;
    }
    if (!this.canReviewReport(item)) {
      this.feedback.error('Este relatório pertence a outro nível ou domínio de conferência.');
      return;
    }
    if (!motivo.trim()) {
      this.feedback.error('Informe o que a unidade precisa complementar antes do reenvio.');
      return;
    }
    this.reportSubmissionsFixtures.update(items => items.map(report => report.id === id ? { ...report, status: 'devolvido', devolucao: motivo.trim() } : report));
    this.notify(`${id} devolvido para complementação.`);
    this.log('Devolução de relatório', `${id}: ${motivo.trim()}`);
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
    this.eventsFixtures.set(buildEventsSeed());
    this.batismoEdicoesFixtures.set(clone(BATISMO_EDICOES_SEED));
    this.batismoCandidaturasFixtures.set(clone(BATISMO_CANDIDATURAS_SEED));
    this.gradeFixtures.set(clone(GRADE_SEED));
    this.seriesFixtures.set(clone(SERIES_SEED));
    this.groupsFixtures.set(clone(GROUPS_SEED));
    this.scalesFixtures.set(clone(SCALES_SEED));
    this.noticesFixtures.set(clone(NOTICES_SEED));
    this.participacoesFixtures.set(clone(PARTICIPACOES_SEED));
    this.chamadasFixtures.set(clone(CHAMADAS_SEED));
    this.recessosEbdFixtures.set(clone(RECESSOS_EBD_SEED));
    this.pedidosRevistasFixtures.set(clone(PEDIDOS_REVISTAS_SEED));
    this.transactionsFixtures.set(clone(TRANSACTIONS_SEED));
    this.prestacoesFixtures.set(clone(PRESTACOES_SEED));
    this.reportSubmissionsFixtures.set(clone(REPORT_SUBMISSIONS_SEED));
    this.accessesFixtures.set(clone(ACCESSES_SEED));
    this.rolFixtures.set(clone(ROL_SEED));
    this.nomeacoesFixtures.set(clone(NOMEACOES_SEED));
    this.auditFixtures.set([]);
    this.notify('Dados restaurados para o estado inicial.');
  }

  emissaoBloqueada(doc: DocumentItem): boolean {
    return this.requestBlockingEmission(doc) !== undefined;
  }

  /** Competência congelada para escritas: prestação enviada (aguardando homologação) ou homologada. */
  private competenciaEncerrada(unidadeId: string, periodo: string): boolean {
    const pc = this.prestacoesFixtures().find(item => item.unidadeId === unidadeId && item.periodo === periodo);
    return pc !== undefined && (pc.status === 'enviada' || pc.status === 'em-conferencia' || pc.status === 'homologada');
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

  /** Aprovar a solicitação desbloqueia a peça; a emissão continua sendo ato documental próprio. */
  private issueDocumentFor(request: RequestItem): void {
    this.ensurePendingDocumentFor(request);
  }

  private ensurePendingDocumentFor(request: RequestItem): void {
    if (!DOCUMENTAL_REQUEST_TYPES.includes(request.tipo)) return;
    const existente = this.documentsFixtures().find(doc => doc.solicitacaoId === request.id || (!doc.solicitacaoId && doc.tipo === request.tipo && doc.referenciaId === request.pessoaId && doc.status === 'pendente'));
    if (existente) return;
    const docId = this.nextId(this.documentsFixtures(), 'D', 3);
    this.documentsFixtures.update(items => [...items, {
      id: docId,
      tipo: request.tipo,
      referenciaId: request.pessoaId,
      referencia: request.pessoa,
      solicitacaoId: request.id,
      unidadeId: this.unidadeEmissoraDocumento(request.tipo, request.unidadeId),
      status: 'pendente',
      data: request.abertura,
      modeloVersao: 'v1'
    }]);
  }

  /** Unidade que detém a emissão da peça; a solicitação pode nascer na igreja local enquanto a ata pertence ao organizador territorial. */
  private unidadeEmissoraDocumento(tipoNome: string, unidadeOrigemId: string): string {
    const tipo = TIPOS_DOCUMENTAIS_SEED.find(item => item.nome === tipoNome);
    if (!tipo || tipo.emissor === 'igreja-local') return unidadeOrigemId;
    if (tipo.emissor === 'administracao-principal') return 'sede';
    let current: string | undefined = unidadeOrigemId;
    let setorId: string | undefined;
    while (current) {
      const unidade = UNITS.find(item => item.id === current);
      if (!unidade) break;
      if (unidade.tipo === 'setor') {
        setorId = unidade.id;
        break;
      }
      current = unidade.parentId;
    }
    return UNITS.find(item => item.parentId === setorId && item.funcoes.includes('sede-setorial'))?.id ?? unidadeOrigemId;
  }

  private autoridadeEmissoraDocumento(unidadeId: string): string {
    return `Secretaria da ${this.unitName(unidadeId)}`;
  }

  private emissorCompetente(tipo: TipoDocumental, unidadeId: string): boolean {
    const unidade = UNITS.find(item => item.id === unidadeId);
    if (!unidade) return false;
    if (tipo.emissor === 'igreja-local') return unidade.tipo === 'igreja' && unidade.operacional;
    if (tipo.emissor === 'sede-setorial') return unidade.funcoes.includes('sede-setorial') || unidade.funcoes.includes('sede-ministerio');
    return unidade.funcoes.includes('sede-ministerio');
  }

  private gate<T>(items: T[]): T[] {
    const modo = this.simulacao();
    if (modo === 'erro' || modo === 'vazio') return [];
    return items;
  }

  private unidadeReportaPara(unitId: string): 'sede-setorial' | 'sede-ministerio' | 'igreja' {
    const unit = UNITS.find(item => item.id === unitId);
    if (!unit || unit.tipo !== 'igreja') return 'igreja';
    if (unit.funcoes.includes('sede-ministerio') || unit.funcoes.includes('sede-setorial')) return 'sede-ministerio';
    return 'sede-setorial';
  }

  private inScope(unitId: string): boolean {
    return this.visibleUnitIds().has(unitId);
  }

  /** Participações ativas de um coletivo — fonte da composição real (SPEC-F09). */
  participacoesDoGrupo(grupoId: string): Participacao[] {
    return this.participacoes().filter(item => item.grupoId === grupoId);
  }

  /** Nomeações ativas do coletivo no recorte visível — fonte única de liderança/regência/professorado. */
  nomeacoesDoGrupo(grupoId: string): Nomeacao[] {
    return this.nomeacoes().filter(item => item.grupoId === grupoId && !item.fim);
  }

  contagemGrupo(grupoId: string): number {
    return this.participacoesFixtures().filter(item => item.grupoId === grupoId && !item.fim).length;
  }

  adicionarParticipacao(grupoId: string, pessoaId: string): void {
    const existente = this.participacoesFixtures().find(item => item.grupoId === grupoId && item.pessoaId === pessoaId);
    if (existente && !existente.fim) {
      this.notify('Esta pessoa já participa deste coletivo.');
      return;
    }
    if (existente) {
      this.participacoesFixtures.update(items => items.map(item => item === existente ? { ...item, fim: undefined } : item));
    } else {
      const id = this.nextId(this.participacoesFixtures(), 'PA', 3);
      this.participacoesFixtures.update(items => [...items, { id, pessoaId, grupoId, inicio: TODAY }]);
    }
    this.log('Participação registrada', `${pessoaId} em ${grupoId}`);
    this.notify('Participação registrada no coletivo.');
  }

  encerrarParticipacao(participacaoId: string): void {
    this.participacoesFixtures.update(items => items.map(item => item.id === participacaoId ? { ...item, fim: TODAY } : item));
    this.log('Participação encerrada', participacaoId);
    this.notify('Participação encerrada — o histórico é preservado.');
  }

  instituirNomeacaoColetivo(grupoId: string, pessoaId: string, tipo: Exclude<TipoNomeacaoColetivo, 'professor-ebd'>): void {
    if (!this.require('grupos:nomear', 'instituir liderança ou regência')) return;
    const grupo = this.groupsFixtures().find(item => item.id === grupoId && !item.encerradoEm);
    const pessoa = this.peopleFixtures().find(item => item.id === pessoaId);
    if (!grupo || !pessoa) return;
    if (!this.requireScope(grupo.unidadeId, 'instituir nesta unidade')) return;
    if (pessoa.unidadeId !== grupo.unidadeId || pessoa.situacao !== 'ativo') {
      this.feedback.error('A nomeação exige uma pessoa ativa da mesma igreja local do coletivo.');
      return;
    }
    const ativas = this.nomeacoesFixtures().filter(item => item.grupoId === grupoId && item.tipo === tipo && !item.fim);
    if (ativas.some(item => item.pessoaId === pessoaId)) {
      this.notify('Esta pessoa já ocupa esta função no coletivo.');
      return;
    }
    if (ativas.length >= 3) {
      this.feedback.error('O coletivo já tem o máximo de 3 pessoas nesta função.');
      return;
    }
    const rotulo = tipo === 'lider-coletivo' ? 'Líder' : 'Regente';
    const id = this.nextId(this.nomeacoesFixtures(), 'N', 3);
    this.nomeacoesFixtures.update(items => [...items, {
      id, pessoaId, pessoa: pessoa.nome, tipo,
      funcao: `${rotulo} d${grupo.nome.startsWith('EBD') ? 'a' : 'o'} ${grupo.nome}`,
      unidadeId: grupo.unidadeId, departamentoId: grupo.departamentoId, grupoId,
      inicio: TODAY, autoridade: 'Dirigente local'
    }]);
    this.log('Nomeação instituída', `${pessoa.nome}: ${rotulo} em ${grupo.nome}`);
    this.notify(`${rotulo} instituído em ${grupo.nome}.`);
  }

  encerrarNomeacao(nomeacaoId: string): void {
    const nomeacao = this.nomeacoesFixtures().find(item => item.id === nomeacaoId);
    if (!nomeacao || nomeacao.fim) return;
    const capability: Capability = nomeacao.tipo === 'professor-ebd' ? 'ebd:gerir' : 'grupos:nomear';
    const acao = nomeacao.tipo === 'professor-ebd' ? 'destituir professor' : 'destituir liderança ou regência';
    if (!this.require(capability, acao)) return;
    if (!this.requireScope(nomeacao.unidadeId, acao)) return;
    this.nomeacoesFixtures.update(items => items.map(item => item.id === nomeacaoId ? { ...item, fim: TODAY } : item));
    this.log('Nomeação encerrada', `${nomeacao.pessoa}: ${nomeacao.funcao}`);
    this.notify('Nomeação encerrada — o histórico é preservado.');
  }

  professoresDaSala(salaId: string): Nomeacao[] {
    return this.nomeacoes().filter(item => item.grupoId === salaId && item.tipo === 'professor-ebd' && !item.fim);
  }

  superintendentesDaEbd(unidadeId: string): Nomeacao[] {
    return this.nomeacoes().filter(item => item.unidadeId === unidadeId && item.tipo === 'superintendente-ebd' && !item.fim);
  }

  instituirProfessor(salaId: string, pessoaId: string): void {
    if (!this.require('ebd:gerir', 'instituir professor da EBD')) return;
    const sala = this.groupsFixtures().find(item => item.id === salaId && !item.encerradoEm && item.departamentoId === 'dep-ensino');
    const pessoa = this.peopleFixtures().find(item => item.id === pessoaId);
    if (!sala || !pessoa) return;
    if (!this.requireScope(sala.unidadeId, 'instituir professor nesta igreja')) return;
    if (pessoa.unidadeId !== sala.unidadeId || pessoa.situacao !== 'ativo') {
      this.feedback.error('O professor precisa ser uma pessoa ativa da mesma igreja local da sala.');
      return;
    }
    const ativas = this.nomeacoesFixtures().filter(item => item.grupoId === salaId && item.tipo === 'professor-ebd' && !item.fim);
    if (ativas.some(item => item.pessoaId === pessoaId)) {
      this.notify('Esta pessoa já é professor desta sala.');
      return;
    }
    if (ativas.length >= 3) {
      this.feedback.error('A sala já tem o máximo de 3 professores.');
      return;
    }
    const id = this.nextId(this.nomeacoesFixtures(), 'N', 3);
    const classe = sala.nome.replace(/^EBD —\s*/, '');
    this.nomeacoesFixtures.update(items => [...items, {
      id, pessoaId, pessoa: pessoa.nome, tipo: 'professor-ebd', funcao: `Professor da classe de ${classe}`,
      unidadeId: sala.unidadeId, departamentoId: 'dep-ensino', grupoId: salaId,
      inicio: TODAY, autoridade: 'Superintendência de EBD'
    }]);
    this.log('Professor instituído', `${pessoa.nome}: ${sala.nome}`);
    this.notify(`Professor instituído na ${sala.nome} pela superintendência.`);
  }

  destituirProfessor(nomeacaoId: string): void {
    const nomeacao = this.nomeacoesFixtures().find(item => item.id === nomeacaoId);
    if (!nomeacao || nomeacao.tipo !== 'professor-ebd') return;
    this.encerrarNomeacao(nomeacaoId);
  }

  criarSala(unidadeId: string, nome: string, tipoRevista = 'outra'): void {
    if (!this.require('ebd:gerir', 'criar sala de EBD')) return;
    if (!this.requireScope(unidadeId, 'criar sala nesta igreja')) return;
    const nomeLimpo = nome.trim().replace(/\s+/g, ' ');
    if (nomeLimpo.length < 2) {
      this.feedback.error('Informe o nome da classe.');
      return;
    }
    const duplicada = this.groupsFixtures().some(item => !item.encerradoEm && item.unidadeId === unidadeId && item.departamentoId === 'dep-ensino' && item.nome.replace(/^EBD —\s*/, '').toLowerCase() === nomeLimpo.toLowerCase());
    if (duplicada) {
      this.feedback.error('Já existe uma sala de EBD com este nome nesta igreja.');
      return;
    }
    const id = this.nextId(this.groupsFixtures(), 'G', 2);
    this.groupsFixtures.update(items => [...items, { id, nome: `EBD — ${nomeLimpo}`, departamentoId: 'dep-ensino', unidadeId, dia: 'domingo', tipoRevista }]);
    this.log('Sala de EBD criada', `${id}: ${nomeLimpo} (${unidadeId})`);
    this.notify(`Sala “${nomeLimpo}” criada pela superintendência. Institua os professores antes da primeira chamada.`);
  }

  dissolverSala(salaId: string): void {
    if (!this.require('ebd:gerir', 'dissolver sala de EBD')) return;
    const sala = this.groupsFixtures().find(item => item.id === salaId && item.departamentoId === 'dep-ensino');
    if (!sala || sala.encerradoEm) return;
    if (!this.requireScope(sala.unidadeId, 'dissolver sala nesta igreja')) return;
    this.groupsFixtures.update(items => items.map(item => item.id === salaId ? { ...item, encerradoEm: TODAY } : item));
    this.participacoesFixtures.update(items => items.map(item => item.grupoId === salaId && !item.fim ? { ...item, fim: TODAY } : item));
    this.nomeacoesFixtures.update(items => items.map(item => item.grupoId === salaId && !item.fim ? { ...item, fim: TODAY } : item));
    this.log('Sala de EBD dissolvida', `${sala.id}: ${sala.nome}`);
    this.notify(`Sala “${sala.nome.replace(/^EBD —\s*/, '')}” dissolvida. Matrículas, professorado e chamadas permanecem no histórico.`);
  }

  recessoEm(unidadeId: string, data: string): boolean {
    return this.recessosEbdFixtures().some(item => item.unidadeId === unidadeId && item.data === data);
  }

  registrarRecesso(unidadeId: string, data: string, motivo: string): void {
    if (!this.require('ebd:gerir', 'configurar recesso da EBD')) return;
    if (!this.requireScope(unidadeId, 'configurar recesso nesta igreja')) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || parseIsoDia(data).getDay() !== 0) {
      this.feedback.error('O recesso da EBD precisa ser configurado em um domingo.');
      return;
    }
    if (this.recessoEm(unidadeId, data)) {
      this.feedback.error('Este domingo já está configurado como recesso.');
      return;
    }
    if (this.chamadasFixtures().some(item => item.unidadeId === unidadeId && item.data === data)) {
      this.feedback.error('Não é possível marcar recesso em um domingo que já tem chamada registrada.');
      return;
    }
    const motivoLimpo = motivo.trim().replace(/\s+/g, ' ');
    if (motivoLimpo.length < 3) {
      this.feedback.error('Informe o motivo do recesso.');
      return;
    }
    const id = this.nextId(this.recessosEbdFixtures(), 'RE', 2);
    this.recessosEbdFixtures.update(items => [...items, { id, unidadeId, data, motivo: motivoLimpo }]);
    this.log('Recesso da EBD configurado', `${this.unitName(unidadeId)} — ${data}: ${motivoLimpo}`);
    this.notify(`Domingo ${data} configurado como recesso da EBD.`);
  }

  removerRecesso(recessoId: string): void {
    if (!this.require('ebd:gerir', 'remover recesso da EBD')) return;
    const recesso = this.recessosEbdFixtures().find(item => item.id === recessoId);
    if (!recesso || !this.requireScope(recesso.unidadeId, 'remover recesso nesta igreja')) return;
    this.recessosEbdFixtures.update(items => items.filter(item => item.id !== recessoId));
    this.log('Recesso da EBD removido', `${this.unitName(recesso.unidadeId)} — ${recesso.data}: ${recesso.motivo}`);
    this.notify(`Recesso de ${recesso.data} removido.`);
  }

  linhasPedidoRevistas(unidadeId: string, trimestre: string): LinhaPedidoRevistas[] {
    const pedido = this.pedidoRevistas(unidadeId, trimestre);
    if (pedido?.status === 'enviado') {
      return pedido.itens.flatMap(item => {
        const sala = this.groupsFixtures().find(grupo => grupo.id === item.salaId);
        if (!sala) return [];
        return [{
          salaId: sala.id,
          sala: sala.nome.replace(/^EBD —\s*/, ''),
          tipoRevista: sala.tipoRevista ?? 'outra',
          matriculados: item.sugerida,
          sugerida: item.sugerida,
          quantidade: item.quantidade,
          editadaManualmente: item.origem === 'manual',
          origem: item.origem,
          editadoEm: item.editadoEm,
          editadoPor: item.editadoPor
        }];
      });
    }
    return this.groupsFixtures()
      .filter(item => !item.encerradoEm && item.unidadeId === unidadeId && item.departamentoId === 'dep-ensino')
      .map(sala => {
        const matriculados = this.participacoesFixtures().filter(item => item.grupoId === sala.id && !item.fim).length;
        const ajuste = pedido?.itens.find(item => item.salaId === sala.id);
        return {
          salaId: sala.id,
          sala: sala.nome.replace(/^EBD —\s*/, ''),
          tipoRevista: sala.tipoRevista ?? 'outra',
          matriculados,
          sugerida: matriculados,
          quantidade: ajuste?.quantidade ?? matriculados,
          editadaManualmente: ajuste?.origem === 'manual',
          origem: ajuste?.origem,
          editadoEm: ajuste?.editadoEm,
          editadoPor: ajuste?.editadoPor
        };
      });
  }

  pedidoRevistas(unidadeId: string, trimestre: string): PedidoRevistas | undefined {
    return this.pedidosRevistasFixtures().find(item => item.unidadeId === unidadeId && item.trimestre === trimestre);
  }

  salvarQuantidadeRevista(unidadeId: string, trimestre: string, salaId: string, quantidade: number): void {
    if (!this.require('ebd:gerir', 'ajustar o pedido de revistas')) return;
    if (!this.requireScope(unidadeId, 'ajustar o pedido desta igreja')) return;
    const sala = this.groupsFixtures().find(item => item.id === salaId && item.unidadeId === unidadeId && item.departamentoId === 'dep-ensino' && !item.encerradoEm);
    if (!sala) return;
    if (!Number.isInteger(quantidade) || quantidade < 0) {
      this.feedback.error('Informe uma quantidade inteira igual ou maior que zero.');
      return;
    }
    const pedido = this.garantirPedidoRevistas(unidadeId, trimestre);
    if (pedido.status === 'enviado') {
      this.feedback.error('O pedido deste trimestre já foi enviado e não pode ser alterado.');
      return;
    }
    const sugerida = this.participacoesFixtures().filter(item => item.grupoId === salaId && !item.fim).length;
    const ajuste = { salaId, sugerida, quantidade, origem: 'manual' as const, editadoEm: TODAY, editadoPor: this.context.profile().label };
    this.pedidosRevistasFixtures.update(items => items.map(item => {
      if (item.id !== pedido.id) return item;
      const semAtual = item.itens.filter(ajusteAtual => ajusteAtual.salaId !== salaId);
      return { ...item, itens: [...semAtual, ajuste] };
    }));
    this.log('Quantidade de revistas ajustada', `${trimestre} — ${sala.nome}: ${contagem(quantidade, 'revista', 'revistas')}`);
    this.notify(`Quantidade de revistas da ${sala.nome} ajustada para ${quantidade}.`);
  }

  enviarPedidoRevistas(unidadeId: string, trimestre: string): void {
    if (!this.require('ebd:gerir', 'enviar o pedido de revistas')) return;
    if (!this.requireScope(unidadeId, 'enviar o pedido desta igreja')) return;
    const linhas = this.linhasPedidoRevistas(unidadeId, trimestre);
    if (linhas.length === 0) {
      this.feedback.error('Não há salas ativas para compor o pedido de revistas.');
      return;
    }
    const pedido = this.garantirPedidoRevistas(unidadeId, trimestre);
    if (pedido.status === 'enviado') {
      this.feedback.error('O pedido deste trimestre já foi enviado.');
      return;
    }
    const itensFinais = linhas.map(linha => {
      const ajuste = pedido.itens.find(item => item.salaId === linha.salaId);
      return ajuste
        ? { ...ajuste, sugerida: linha.sugerida, quantidade: linha.quantidade }
        : { salaId: linha.salaId, sugerida: linha.sugerida, quantidade: linha.quantidade, origem: 'automatica' as const, editadoEm: TODAY, editadoPor: this.context.profile().label };
    });
    this.pedidosRevistasFixtures.update(items => items.map(item => item.id === pedido.id ? { ...item, itens: itensFinais, status: 'enviado', enviadoEm: TODAY, enviadoPor: this.context.profile().label } : item));
    const total = linhas.reduce((acc, linha) => acc + linha.quantidade, 0);
    this.log('Pedido de revistas enviado', `${this.unitName(unidadeId)} — ${trimestre}: ${contagem(total, 'revista', 'revistas')}`);
    this.notify(`Pedido de revistas de ${trimestre} enviado com ${contagem(total, 'revista', 'revistas')}.`);
  }

  private garantirPedidoRevistas(unidadeId: string, trimestre: string): PedidoRevistas {
    const existente = this.pedidoRevistas(unidadeId, trimestre);
    if (existente) return existente;
    const pedido: PedidoRevistas = {
      id: this.nextId(this.pedidosRevistasFixtures(), 'PR', 2),
      unidadeId,
      trimestre,
      status: 'em-elaboracao',
      itens: []
    };
    this.pedidosRevistasFixtures.update(items => [...items, pedido]);
    return pedido;
  }

  // ——— Acolhimento e integração de visitantes (SPEC-F22) ———

  acolhidoPorId(id: string): PessoaAcolhida | undefined {
    return this.acolhidosFixtures().find(item => item.id === id);
  }

  contatosDe(acolhidoId: string): ContatoAcolhimento[] {
    return this.contatosAcolhimentoFixtures()
      .filter(item => item.acolhidoId === acolhidoId)
      .sort((a, b) => a.data.localeCompare(b.data));
  }

  encaminhamentoAtivoDe(acolhidoId: string): EncaminhamentoAcolhimento | undefined {
    return this.encaminhamentosFixtures()
      .filter(item => item.acolhidoId === acolhidoId && item.status !== 'devolvido')
      .sort((a, b) => b.propostoEm.localeCompare(a.propostoEm))[0];
  }

  registrarVisita(input: { nome: string; telefone: string; unidadeId: string; comoChegou: PessoaAcolhida['comoChegou']; quemConvidou?: string; faixaEtaria?: PessoaAcolhida['faixaEtaria']; novoConvertido: boolean; aceitaAvisos: boolean; observacao?: string }): string | undefined {
    if (this.fail('registrarVisita') || !this.requireReception('registrar visitas') || !this.requireLocalOperationalUnit(input.unidadeId, 'registrar visitas')) return undefined;
    if (!input.nome.trim()) {
      this.feedback.error('Como a pessoa se apresenta?');
      return undefined;
    }
    const digitos = input.telefone.replace(/\D/g, '');
    const existente = digitos
      ? this.acolhidosFixtures().find(item => item.unidadeId === input.unidadeId && item.telefone.replace(/\D/g, '') === digitos)
      : undefined;
    if (existente) {
      const jaPassou = existente.passagens.includes(TODAY);
      this.acolhidosFixtures.update(items => items.map(item => {
        if (item.id !== existente.id) return item;
        const reativar = item.situacao === 'arquivado';
        return {
          ...item,
          passagens: jaPassou ? item.passagens : [...item.passagens, TODAY],
          situacao: reativar ? 'em-acompanhamento' : item.situacao,
          encerradoEm: reativar ? undefined : item.encerradoEm
        };
      }));
      this.log('Passagem unida no acolhimento', `${existente.id}: ${existente.nome}`);
      if (existente.situacao === 'encerrado-pedido') {
        this.notify(`A visita foi anotada na ficha de ${existente.nome}, mas a pessoa pediu para não ser contatada — a ficha continua encerrada.`);
      } else if (existente.situacao === 'arquivado') {
        this.notify(`${existente.nome} voltou por conta própria — a ficha foi reativada e entrou de novo na fila de acompanhamento.`);
      } else {
        this.notify(`Telefone já registrado — a visita foi unida à ficha de ${existente.nome} como nova passagem, sem duplicar.`);
      }
      return existente.id;
    }
    const id = this.nextId(this.acolhidosFixtures(), 'A', 2);
    this.acolhidosFixtures.update(items => [...items, {
      id,
      nome: input.nome.trim().replace(/\s+/g, ' '),
      telefone: input.telefone.trim(),
      unidadeId: input.unidadeId,
      comoChegou: input.comoChegou,
      quemConvidou: input.quemConvidou?.trim() || undefined,
      faixaEtaria: input.faixaEtaria,
      novoConvertido: input.novoConvertido,
      aceitaAvisos: input.aceitaAvisos,
      passagens: [TODAY],
      registradoPor: this.context.profile().papel,
      observacao: input.observacao?.trim() || undefined,
      situacao: 'em-acompanhamento'
    }]);
    this.log('Visita registrada no acolhimento', `${id}: ${input.nome}${input.novoConvertido ? ' (novo convertido)' : ''}`);
    this.notify(`${input.nome.split(' ')[0]} registrado(a) — o primeiro contato em até 48h já está na fila da equipe.${input.novoConvertido ? ' Como novo convertido, entra também na lista do kit completo.' : ''}`);
    return id;
  }

  registrarContato(acolhidoId: string, input: { canal: ContatoAcolhimento['canal']; resumo: string; desfecho: ContatoAcolhimento['desfecho'] }): void {
    if (this.fail('registrarContato') || !this.requireReception('registrar contatos')) return;
    const acolhido = this.acolhidosFixtures().find(item => item.id === acolhidoId);
    if (!acolhido || !this.requireLocalOperationalUnit(acolhido.unidadeId, 'registrar contatos')) return;
    if (!input.resumo.trim()) {
      this.feedback.error('Registre em uma frase o que aconteceu no contato.');
      return;
    }
    if (acolhido.situacao === 'encaminhado' || acolhido.situacao === 'integrado') {
      this.feedback.error('O acompanhamento dessa pessoa agora é do líder do coletivo — a recepção já entregou o cuidado.');
      return;
    }
    if (acolhido.situacao === 'encerrado-pedido') {
      this.feedback.error('Essa pessoa pediu para não ser contatada — a ficha permanece encerrada por respeito ao pedido.');
      return;
    }
    if (acolhido.situacao === 'arquivado') {
      this.feedback.error('A ficha está arquivada — se a pessoa voltou, registre a passagem pela entrada de visitas para reativá-la.');
      return;
    }
    const id = this.nextId(this.contatosAcolhimentoFixtures(), 'CTA', 3);
    this.contatosAcolhimentoFixtures.update(items => [...items, {
      id,
      acolhidoId,
      unidadeId: acolhido.unidadeId,
      data: TODAY,
      autor: this.context.profile().papel,
      canal: input.canal,
      resumo: input.resumo.trim(),
      desfecho: input.desfecho
    }]);
    if (input.desfecho === 'nao-contatar') {
      this.acolhidosFixtures.update(items => items.map(item => item.id === acolhidoId
        ? { ...item, situacao: 'encerrado-pedido', encerradoEm: TODAY, aceitaAvisos: false }
        : item));
      this.notify(`Acompanhamento de ${acolhido.nome.split(' ')[0]} encerrado com respeito — sem novos contatos nem avisos.`);
    } else {
      this.notify(`Contato registrado — a linha do tempo de ${acolhido.nome.split(' ')[0]} foi atualizada.`);
    }
    this.log('Contato de acolhimento registrado', `${acolhidoId}: ${input.desfecho}`);
  }

  entregarKit(acolhidoId: string, kit: 'boas-vindas' | 'novo-convertido'): void {
    if (this.fail('entregarKit') || !this.requireReception('registrar entrega de kit')) return;
    const acolhido = this.acolhidosFixtures().find(item => item.id === acolhidoId);
    if (!acolhido || !this.requireLocalOperationalUnit(acolhido.unidadeId, 'registrar entrega de kit')) return;
    if (kit === 'novo-convertido' && !acolhido.novoConvertido) {
      this.feedback.error('O kit completo é só para quem aceitou Jesus — para visitantes, use o kit de boas-vindas.');
      return;
    }
    const campo = kit === 'boas-vindas' ? 'kitBoasVindasEntregueEm' : 'kitConvertidoEntregueEm';
    if (acolhido[campo]) {
      this.feedback.error('A entrega desse kit já está registrada.');
      return;
    }
    this.acolhidosFixtures.update(items => items.map(item => item.id === acolhidoId ? { ...item, [campo]: TODAY } : item));
    this.notify(`Entrega do kit ${kit === 'boas-vindas' ? 'de boas-vindas' : 'de novo convertido'} registrada para ${acolhido.nome.split(' ')[0]}.`);
    this.log('Entrega de kit de acolhimento', `${acolhidoId}: ${kit}`);
  }

  encaminhar(acolhidoId: string, grupoId: string): void {
    if (this.fail('encaminhar') || !this.requireReception('encaminhar ao líder de área')) return;
    const acolhido = this.acolhidosFixtures().find(item => item.id === acolhidoId);
    if (!acolhido || !this.requireLocalOperationalUnit(acolhido.unidadeId, 'encaminhar ao líder de área')) return;
    if (acolhido.situacao !== 'em-acompanhamento') {
      this.feedback.error('Só é possível encaminhar quem está em acompanhamento pela recepção.');
      return;
    }
    if (this.encaminhamentosFixtures().some(item => item.acolhidoId === acolhidoId && item.status === 'pendente')) {
      this.feedback.error('Já existe um encaminhamento aguardando resposta do líder.');
      return;
    }
    const grupo = this.groupsFixtures().find(item => item.id === grupoId);
    if (!grupo || grupo.unidadeId !== acolhido.unidadeId) {
      this.feedback.error('Escolha um coletivo da própria igreja.');
      return;
    }
    const id = this.nextId(this.encaminhamentosFixtures(), 'ENC', 3);
    this.encaminhamentosFixtures.update(items => [...items, {
      id,
      acolhidoId,
      unidadeId: acolhido.unidadeId,
      grupoId,
      propostoEm: TODAY,
      propostoPor: this.context.profile().papel,
      status: 'pendente'
    }]);
    this.notify(`Encaminhamento proposto — a liderança de ${grupo.nome.toLowerCase()} já pode acolher ${acolhido.nome.split(' ')[0]}.`);
    this.log('Encaminhamento proposto', `${acolhidoId} → ${grupoId}`);
  }

  aceitarEncaminhamento(encaminhamentoId: string): void {
    if (this.fail('aceitarEncaminhamento')) return;
    const enc = this.encaminhamentosFixtures().find(item => item.id === encaminhamentoId);
    if (!enc || enc.status !== 'pendente' || !this.requireLocalOperationalUnit(enc.unidadeId, 'responder encaminhamentos') || !this.canRespondEncaminhamento(enc.grupoId)) {
      if (enc && !this.canRespondEncaminhamento(enc.grupoId)) this.feedback.error('Somente a liderança do coletivo destinatário pode responder este encaminhamento.');
      return;
    }
    this.encaminhamentosFixtures.update(items => items.map(item => item.id === encaminhamentoId ? { ...item, status: 'aceito', respostaEm: TODAY } : item));
    const acolhido = this.acolhidosFixtures().find(item => item.id === enc.acolhidoId);
    this.acolhidosFixtures.update(items => items.map(item => item.id === enc.acolhidoId ? { ...item, situacao: 'encaminhado' } : item));
    this.notify(`${acolhido?.nome.split(' ')[0] ?? 'A pessoa'} agora é acompanhado(a) pelo líder do coletivo — a recepção entrega o cuidado e sai de cena.`);
    this.log('Encaminhamento aceito', encaminhamentoId);
  }

  devolverEncaminhamento(encaminhamentoId: string, motivo: string): void {
    if (this.fail('devolverEncaminhamento')) return;
    const enc = this.encaminhamentosFixtures().find(item => item.id === encaminhamentoId);
    if (!enc || enc.status !== 'pendente' || !this.requireLocalOperationalUnit(enc.unidadeId, 'responder encaminhamentos') || !this.canRespondEncaminhamento(enc.grupoId)) {
      if (enc && !this.canRespondEncaminhamento(enc.grupoId)) this.feedback.error('Somente a liderança do coletivo destinatário pode responder este encaminhamento.');
      return;
    }
    if (!motivo.trim()) {
      this.feedback.error('Conte em uma frase por que não é o momento ou o lugar certo — o motivo orienta o redirecionamento.');
      return;
    }
    this.encaminhamentosFixtures.update(items => items.map(item => item.id === encaminhamentoId ? { ...item, status: 'devolvido', respostaEm: TODAY, motivoDevolucao: motivo.trim() } : item));
    this.notify('Encaminhamento devolvido — o coordenador do acolhimento avalia o redirecionamento.');
    this.log('Encaminhamento devolvido', encaminhamentoId);
  }

  redirecionarEncaminhamento(encaminhamentoId: string, grupoId: string): void {
    if (this.fail('redirecionarEncaminhamento') || !this.requireReception('redirecionar encaminhamentos')) return;
    const enc = this.encaminhamentosFixtures().find(item => item.id === encaminhamentoId);
    if (!enc || enc.status !== 'devolvido' || !this.requireLocalOperationalUnit(enc.unidadeId, 'redirecionar encaminhamentos')) return;
    const grupo = this.groupsFixtures().find(item => item.id === grupoId);
    if (!grupo || grupo.unidadeId !== enc.unidadeId) {
      this.feedback.error('Escolha um coletivo da própria igreja.');
      return;
    }
    if (grupoId === enc.grupoId) {
      this.feedback.error('O redirecionamento precisa ir para um coletivo diferente do que devolveu.');
      return;
    }
    const id = this.nextId(this.encaminhamentosFixtures(), 'ENC', 3);
    this.encaminhamentosFixtures.update(items => [...items, {
      id,
      acolhidoId: enc.acolhidoId,
      unidadeId: enc.unidadeId,
      grupoId,
      propostoEm: TODAY,
      propostoPor: this.context.profile().papel,
      status: 'pendente'
    }]);
    this.notify(`Encaminhamento redirecionado para ${grupo.nome.toLowerCase()}.`);
    this.log('Encaminhamento redirecionado', `${encaminhamentoId} → ${grupoId}`);
  }

  confirmarIntegracao(encaminhamentoId: string): void {
    if (this.fail('confirmarIntegracao')) return;
    const enc = this.encaminhamentosFixtures().find(item => item.id === encaminhamentoId);
    if (!enc || enc.status !== 'aceito' || enc.integradoEm || !this.requireLocalOperationalUnit(enc.unidadeId, 'confirmar integração')) return;
    if (!this.canRespondEncaminhamento(enc.grupoId)) {
      this.feedback.error('Somente a liderança do coletivo destinatário pode confirmar a integração.');
      return;
    }
    this.encaminhamentosFixtures.update(items => items.map(item => item.id === encaminhamentoId ? { ...item, integradoEm: TODAY } : item));
    const acolhido = this.acolhidosFixtures().find(item => item.id === enc.acolhidoId);
    this.acolhidosFixtures.update(items => items.map(item => item.id === enc.acolhidoId ? { ...item, situacao: 'integrado' } : item));
    this.notify(`Integração confirmada — ${acolhido?.nome.split(' ')[0] ?? 'a pessoa'} segue agora no acompanhamento normal da igreja.`);
    this.log('Integração confirmada no acolhimento', encaminhamentoId);
  }

  arquivar(acolhidoId: string, motivo: string): void {
    if (this.fail('arquivar') || !this.requireReception('arquivar acompanhamentos')) return;
    const acolhido = this.acolhidosFixtures().find(item => item.id === acolhidoId);
    if (!acolhido || !this.requireLocalOperationalUnit(acolhido.unidadeId, 'arquivar acompanhamentos')) return;
    if (acolhido.situacao !== 'em-acompanhamento') {
      this.feedback.error('Só é possível arquivar quem está em acompanhamento pela recepção.');
      return;
    }
    if (!motivo.trim()) {
      this.feedback.error('Registre em uma frase o motivo do arquivamento.');
      return;
    }
    this.acolhidosFixtures.update(items => items.map(item => item.id === acolhidoId ? { ...item, situacao: 'arquivado', encerradoEm: TODAY } : item));
    this.notify(`Acompanhamento de ${acolhido.nome.split(' ')[0]} arquivado — se a pessoa voltar, uma nova visita reativa a ficha.`);
    this.log('Acompanhamento arquivado', `${acolhidoId}: ${motivo.trim()}`);
  }

  registrarDisparoAviso(unidadeId: string, texto: string, destinatarios: number): void {
    if (this.fail('registrarDisparoAviso') || !this.requireReception('avisar visitantes') || !this.requireLocalOperationalUnit(unidadeId, 'avisar visitantes')) return;
    if (!texto.trim()) {
      this.feedback.error('Escreva o texto do aviso antes de preparar o envio.');
      return;
    }
    this.log('Disparo assistido de aviso a visitantes', `${unidadeId}: ${contagem(destinatarios, 'destinatário', 'destinatários')} com opt-in`);
    this.notify(`Aviso preparado para ${contagem(destinatarios, 'pessoa', 'pessoas')} que aceitaram receber novidades — envio pelos canais que a igreja já usa.`);
  }

  private canOperateReception(): boolean {
    return this.context.roleId() === 'recepcao';
  }

  private canRespondEncaminhamento(grupoId: string): boolean {
    if (this.context.roleId() !== 'lider') return false;
    const grupo = this.groupsFixtures().find(item => item.id === grupoId);
    return grupo?.departamentoId === this.context.profile().departamentoId;
  }

  private requireReception(action: string): boolean {
    if (this.canOperateReception()) return true;
    this.feedback.error(`Seu perfil não tem designação operacional para ${action}.`);
    return false;
  }

  private requireLocalOperationalUnit(unitId: string, action: string): boolean {
    if (!this.isRolUnit(unitId)) {
      this.feedback.error('Esta operação só existe em uma igreja local operacional — agrupamentos administrativos não têm acolhimento, EBD ou coletivos próprios de rol.');
      return false;
    }
    if (unitId !== this.context.homeUnit().id) {
      this.feedback.error(`Esta operação é da igreja local de vínculo do perfil; a abrangência hierárquica não autoriza ${action} em uma igreja subordinada.`);
      return false;
    }
    return true;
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

  /** A grade recorrente pertence à Igreja local; sedes não redefinem o ritmo das igrejas subordinadas (SPEC-F14). */
  private requireGradeLocal(unidadeId: string): boolean {
    if (this.context.homeUnit().id === unidadeId) return true;
    this.feedback.error('A grade recorrente só pode ser alterada pela autoridade da própria igreja local.');
    return false;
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
