import { Department, Unit } from './domain';

/**
 * Estrutura organizacional fictícia da demonstração: a árvore ministério → setores →
 * igrejas → pontos de pregação que a camada de dados usa como fonte canônica.
 * Na versão conectada, vem do servidor.
 */
export const UNITS: Unit[] = [
  { id: 'ministerio', nome: 'Administração principal', tipo: 'ministerio', funcoes: ['administracao-principal'], operacional: false, responsavel: 'Pr. Luiz Antônio Campos', codigoInstitucional: 'MIN-001', situacao: 'ativa' },
  { id: 'setor-central', nome: 'Setor 01 — Central', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Marcos Aurélio Ribeiro', codigoInstitucional: 'SET-01', situacao: 'ativa' },
  { id: 'sede', nome: 'Sede do Ministério', tipo: 'igreja', parentId: 'setor-central', funcoes: ['sede-ministerio', 'sede-setorial'], operacional: true, responsavel: 'Pr. Ezequiel Andrade', codigoInstitucional: 'IGR-001', situacao: 'ativa', endereco: 'Rua Dr. Fomm, 140 — Belenzinho, São Paulo/SP', horariosCulto: [
    { dia: 'Domingo', titulo: 'Escola bíblica dominical', horario: '08h30' },
    { dia: 'Domingo', titulo: 'Culto da família', horario: '18h00' },
    { dia: 'Terça-feira', titulo: 'Oração e doutrina', horario: '19h30' },
    { dia: 'Quinta-feira', titulo: 'Culto público', horario: '19h30' }
  ] },
  { id: 'setor-cidade-ademar', nome: 'Setor 8 — Cidade Ademar', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Samuel Vasconcelos', codigoInstitucional: 'SET-08', situacao: 'ativa' },
  { id: 'sede-cidade-ademar', nome: 'Sede Setorial Cidade Ademar', tipo: 'igreja', parentId: 'setor-cidade-ademar', funcoes: ['sede-setorial'], operacional: true, responsavel: 'Pr. Josué Carvalho', codigoInstitucional: 'IGR-120', situacao: 'ativa', endereco: 'Rua Carlo Formes, 10 — Vila Império, São Paulo/SP', horariosCulto: [
    { dia: 'Domingo', titulo: 'Escola bíblica dominical', horario: '09h00' },
    { dia: 'Domingo', titulo: 'Culto de celebração', horario: '18h00' },
    { dia: 'Terça-feira', titulo: 'Culto de doutrina', horario: '19h30' },
    { dia: 'Quinta-feira', titulo: 'Culto de oração', horario: '19h30' }
  ] },
  { id: 'cong-vila-constancia', nome: 'Igreja de Vila Constância', tipo: 'igreja', parentId: 'setor-cidade-ademar', funcoes: [], operacional: true, responsavel: 'Pb. Daniel Moraes', codigoInstitucional: 'IGR-121', situacao: 'ativa', endereco: 'Rua Tomás Teixeira, 443 — Vila Constância, São Paulo/SP', horariosCulto: [
    { dia: 'Domingo', titulo: 'Escola bíblica dominical', horario: '09h00' },
    { dia: 'Domingo', titulo: 'Culto de celebração', horario: '18h00' },
    { dia: 'Quarta-feira', titulo: 'Culto de doutrina', horario: '19h30' },
    { dia: '1º domingo', titulo: 'Santa Ceia', horario: '09h00' }
  ] },
  { id: 'cong-horebe', nome: 'Igreja Monte Horebe', tipo: 'igreja', parentId: 'setor-cidade-ademar', funcoes: [], operacional: true, responsavel: 'Pb. Rafael Monteiro', codigoInstitucional: 'IGR-122', situacao: 'ativa' },
  { id: 'cong-betel', nome: 'Igreja Betel', tipo: 'igreja', parentId: 'setor-cidade-ademar', funcoes: [], operacional: true, responsavel: 'Ev. André Cavalcante', codigoInstitucional: 'IGR-123', situacao: 'ativa' },
  { id: 'setor-sul', nome: 'Setor 18 — Sul', tipo: 'setor', parentId: 'ministerio', funcoes: [], operacional: false, responsavel: 'Pr. Abraão Nogueira', codigoInstitucional: 'SET-18', situacao: 'ativa' },
  { id: 'sede-sul', nome: 'Sede Setorial Sul', tipo: 'igreja', parentId: 'setor-sul', funcoes: ['sede-setorial'], operacional: true, responsavel: 'Pr. Natanael Barbosa', codigoInstitucional: 'IGR-180', situacao: 'ativa', endereco: 'Avenida das Nações, 210 — Jardim Sul, São Paulo/SP', horariosCulto: [
    { dia: 'Domingo', titulo: 'Escola bíblica dominical', horario: '09h00' },
    { dia: 'Domingo', titulo: 'Culto de celebração', horario: '18h00' },
    { dia: 'Quarta-feira', titulo: 'Culto de doutrina', horario: '19h30' }
  ] },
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
