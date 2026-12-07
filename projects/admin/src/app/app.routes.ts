import { Routes } from '@angular/router';
import { capabilityGuard } from './core/context/capability.guard';
import { authGuard } from './core/context/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'gestao/inicio' },
  { path: 'entrar', loadComponent: () => import('./features/auth/entrar-page').then(m => m.EntrarPage) },
  { path: 'primeiro-acesso', loadComponent: () => import('./features/auth/primeiro-acesso-page').then(m => m.PrimeiroAcessoPage) },
  {
    path: 'gestao',
    loadComponent: () => import('./features/shell/gestao-shell.component').then(m => m.GestaoShellComponent),
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'inicio' },
      { path: 'sem-acesso', loadComponent: () => import('./features/sem-acesso/sem-acesso-page').then(m => m.SemAcessoPage) },
      { path: 'minha-conta', loadComponent: () => import('./features/minha-conta/minha-conta-page').then(m => m.MinhaContaPage) },
      { path: 'bem-vindo', loadComponent: () => import('./features/bem-vindo/bem-vindo-page').then(m => m.BemVindoPage) },
      { path: 'inicio', canActivate: [capabilityGuard], data: { capability: 'inicio' }, loadComponent: () => import('./features/inicio/inicio-page').then(m => m.InicioPage) },
      { path: 'pessoas', canActivate: [capabilityGuard], data: { capability: 'pessoas' }, loadComponent: () => import('./features/pessoas/pessoas-page').then(m => m.PessoasPage) },
      { path: 'pessoas/pre-habilitar', canActivate: [capabilityGuard], data: { capability: 'pessoas' }, loadComponent: () => import('./features/pessoas/pre-habilitar-page').then(m => m.PreHabilitarPage) },
      { path: 'solicitacoes', canActivate: [capabilityGuard], data: { capability: 'solicitacoes' }, loadComponent: () => import('./features/solicitacoes/solicitacoes-page').then(m => m.SolicitacoesPage) },
      { path: 'documentos', canActivate: [capabilityGuard], data: { capability: 'documentos' }, loadComponent: () => import('./features/documentos/documentos-page').then(m => m.DocumentosPage) },
      { path: 'agenda', canActivate: [capabilityGuard], data: { capability: 'agenda' }, loadComponent: () => import('./features/agenda/agenda-page').then(m => m.AgendaPage) },
      { path: 'batismo', canActivate: [capabilityGuard], data: { capability: 'batismo' }, loadComponent: () => import('./features/batismo/batismo-page').then(m => m.BatismoPage) },
      { path: 'grupos', canActivate: [capabilityGuard], data: { capability: 'grupos' }, loadComponent: () => import('./features/grupos/grupos-page').then(m => m.GruposPage) },
      { path: 'escalas', canActivate: [capabilityGuard], data: { capability: 'escalas' }, loadComponent: () => import('./features/escalas/escalas-page').then(m => m.EscalasPage) },
      { path: 'acolhimento', canActivate: [capabilityGuard], data: { capability: 'acolhimento' }, loadComponent: () => import('./features/acolhimento/acolhimento-page').then(m => m.AcolhimentoPage) },
      { path: 'ebd', canActivate: [capabilityGuard], data: { capability: 'ebd' }, loadComponent: () => import('./features/ebd/ebd-page').then(m => m.EbdPage) },
      { path: 'avisos', canActivate: [capabilityGuard], data: { capability: 'avisos' }, loadComponent: () => import('./features/avisos/avisos-page').then(m => m.AvisosPage) },
      { path: 'tesouraria', pathMatch: 'full', redirectTo: 'tesouraria/painel' },
      { path: 'tesouraria/painel', canActivate: [capabilityGuard], data: { capability: 'tesouraria', view: 'painel' }, loadComponent: () => import('./features/tesouraria/tesouraria-page').then(m => m.TesourariaPage) },
      { path: 'tesouraria/lancamentos', canActivate: [capabilityGuard], data: { capability: 'tesouraria', view: 'lancamentos' }, loadComponent: () => import('./features/tesouraria/tesouraria-page').then(m => m.TesourariaPage) },
      { path: 'tesouraria/prestacao-contas', canActivate: [capabilityGuard], data: { capability: 'tesouraria', view: 'prestacao-contas' }, loadComponent: () => import('./features/tesouraria/tesouraria-page').then(m => m.TesourariaPage) },
      { path: 'estrutura/unidades', canActivate: [capabilityGuard], data: { capability: 'estrutura' }, loadComponent: () => import('./features/estrutura/unidades-page').then(m => m.UnidadesPage) },
      { path: 'estrutura/acessos', canActivate: [capabilityGuard], data: { capability: 'acessos' }, loadComponent: () => import('./features/estrutura/acessos-page').then(m => m.AcessosPage) },
      { path: 'relatorios', canActivate: [capabilityGuard], data: { capability: 'relatorios' }, loadComponent: () => import('./features/relatorios/relatorios-page').then(m => m.RelatoriosPage) },
      { path: '**', loadComponent: () => import('./features/nao-encontrada/nao-encontrada-page').then(m => m.NaoEncontradaPage) }
    ]
  },
  { path: '**', redirectTo: 'gestao/inicio' }
];
