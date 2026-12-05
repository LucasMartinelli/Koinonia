import { Department, Unit } from './domain';

/**
 * Estrutura organizacional fictícia da demonstração: a árvore ministério → setores →
 * igrejas → pontos de pregação que a camada de dados usa como fonte canônica.
 * Na versão conectada, vem do servidor.
 */
export const UNITS: Unit[] = [
  { id: 'ministerio', nome: 'Administração principal', tipo: 'ministerio', funcoes: ['administracao-principal'], operacional: false, responsavel: 'Pr. Luiz Antônio Campos', codigoInstitucional: 'MIN-001', situacao: 'ativa' },
  { id: 'setor-central', nome: 'Setor 01 — Central', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Marcos Aurélio Ribeiro', codigoInstitucional: 'SET-01', situacao: 'ativa' },
  { id: 'sede', nome: 'Sede do Ministério', tipo: 'igreja', parentId: 'setor-central', funcoes: ['sede-ministerio', 'sede-setorial'], operacional: true, responsavel: 'Pr. Ezequiel Andrade', codigoInstitucional: 'IGR-001', situacao: 'ativa' },
  { id: 'setor-norte', nome: 'Setor 12 — Norte', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Samuel Vasconcelos', codigoInstitucional: 'SET-12', situacao: 'ativa' },
  { id: 'sede-norte', nome: 'Sede Setorial Norte', tipo: 'igreja', parentId: 'setor-norte', funcoes: ['sede-setorial'], operacional: true, responsavel: 'Pr. Josué Carvalho', codigoInstitucional: 'IGR-120', situacao: 'ativa' },
  { id: 'cong-esperanca', nome: 'Igreja Esperança', tipo: 'igreja', parentId: 'setor-norte', funcoes: [], operacional: true, responsavel: 'Pb. Daniel Moraes', codigoInstitucional: 'IGR-121', situacao: 'ativa' },
  { id: 'cong-horebe', nome: 'Igreja Monte Horebe', tipo: 'igreja', parentId: 'setor-norte', funcoes: [], operacional: true, responsavel: 'Pb. Rafael Monteiro', codigoInstitucional: 'IGR-122', situacao: 'ativa' },
  { id: 'cong-betel', nome: 'Igreja Betel', tipo: 'igreja', parentId: 'setor-norte', funcoes: [], operacional: true, responsavel: 'Ev. André Cavalcante', codigoInstitucional: 'IGR-123', situacao: 'ativa' },
  { id: 'setor-sul', nome: 'Setor 18 — Sul', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Abraão Nogueira', codigoInstitucional: 'SET-18', situacao: 'ativa' },
  { id: 'sede-sul', nome: 'Sede Setorial Sul', tipo: 'igreja', parentId: 'setor-sul', funcoes: ['sede-setorial'], operacional: true, responsavel: 'Pr. Natanael Barbosa', codigoInstitucional: 'IGR-180', situacao: 'ativa' },
  { id: 'cong-nova', nome: 'Igreja Nova Aliança', tipo: 'igreja', parentId: 'setor-sul', funcoes: [], operacional: true, responsavel: 'Dc. Elias Ferreira', codigoInstitucional: 'IGR-181', situacao: 'ativa' },
  { id: 'pp-jardim', nome: 'Ponto de pregação Jardim', tipo: 'ponto-pregacao', parentId: 'cong-betel', funcoes: [], operacional: true, responsavel: 'Coop. Anderson Silva', codigoInstitucional: 'PP-123-01', situacao: 'em-implantacao' }
];

/**
 * Taxonomia fictícia de grupos e departamentos da demonstração. Os grupos
 * congregacionais (senhoras, homens, jovens, adolescentes e crianças) cantam
 * nos cultos de domingo e têm de 1 a 3 líderes — também chamados de
 * coordenadores ou conselheiros — e de 1 a 3 regentes. O coral existe apenas
 * em algumas igrejas. Nem toda igreja tem todos os grupos.
 */
export const DEPARTMENTS: Department[] = [
  { id: 'dep-senhoras', nome: 'Grupo de senhoras', tipo: 'grupo' },
  { id: 'dep-homens', nome: 'Grupo de homens', tipo: 'grupo' },
  { id: 'dep-jovens', nome: 'Grupo de jovens', tipo: 'grupo' },
  { id: 'dep-adolescentes', nome: 'Grupo de adolescentes', tipo: 'grupo' },
  { id: 'dep-criancas', nome: 'Grupo de crianças', tipo: 'grupo' },
  { id: 'dep-coral', nome: 'Coral', tipo: 'grupo-musical' },
  { id: 'dep-ensino', nome: 'Departamento de Ensino', tipo: 'ensino' },
  { id: 'dep-oracao', nome: 'Círculo de oração', tipo: 'departamento' },
  { id: 'dep-acolhimento', nome: 'Acolhimento', tipo: 'departamento' },
  { id: 'dep-social', nome: 'Ação social', tipo: 'social' }
];
