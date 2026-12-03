import { Injectable, computed, signal } from '@angular/core';
import { Capability, PROFILE_PRESETS, UNITS, ProfilePreset, Unit } from '../models';

export interface MenuItem {
  label: string;
  route: string;
  capability: Capability;
  group: string;
}

const MENU: MenuItem[] = [
  { label: 'Início', route: '/gestao/inicio', capability: 'inicio', group: 'Principal' },
  { label: 'Pessoas', route: '/gestao/pessoas', capability: 'pessoas', group: 'Secretaria' },
  { label: 'Solicitações', route: '/gestao/solicitacoes', capability: 'solicitacoes', group: 'Secretaria' },
  { label: 'Documentos', route: '/gestao/documentos', capability: 'documentos', group: 'Secretaria' },
  { label: 'Agenda', route: '/gestao/agenda', capability: 'agenda', group: 'Operação' },
  { label: 'Grupos', route: '/gestao/grupos', capability: 'grupos', group: 'Operação' },
  { label: 'Escalas', route: '/gestao/escalas', capability: 'escalas', group: 'Operação' },
  { label: 'Avisos', route: '/gestao/avisos', capability: 'avisos', group: 'Operação' },
  { label: 'Painel financeiro', route: '/gestao/tesouraria/painel', capability: 'tesouraria', group: 'Tesouraria' },
  { label: 'Lançamentos', route: '/gestao/tesouraria/lancamentos', capability: 'tesouraria', group: 'Tesouraria' },
  { label: 'Prestação de contas', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria', group: 'Tesouraria' },
  { label: 'Unidades', route: '/gestao/estrutura/unidades', capability: 'estrutura', group: 'Administração' },
  { label: 'Acessos', route: '/gestao/estrutura/acessos', capability: 'acessos', group: 'Administração' },
  { label: 'Relatórios', route: '/gestao/relatorios', capability: 'relatorios', group: 'Administração' },
  { label: 'Ministério', route: '/gestao/configuracoes/ministerio', capability: 'configuracoes', group: 'Administração' }
];

@Injectable({ providedIn: 'root' })
export class AppContextService {
  readonly profiles = PROFILE_PRESETS;
  readonly units: Unit[] = UNITS;
  readonly profileId = signal(PROFILE_PRESETS[0].id);
  readonly unitId = signal('sede');
  /**
   * Sessão simulada persistida em sessionStorage: sobrevive a reloads da aba (como uma sessão real)
   * e recomeça autenticada em cada nova aba/janela da demonstração.
   */
  readonly session = signal<'autenticado' | 'expirada' | 'anon'>(this.readSession());

  entrar(profileId: string): void {
    this.profileId.set(profileId);
    this.writeSession('autenticado');
  }

  sair(): void {
    this.writeSession('anon');
  }

  expirarSessao(): void {
    this.writeSession('expirada');
  }

  private readSession(): 'autenticado' | 'expirada' | 'anon' {
    try {
      const stored = sessionStorage.getItem('ko-session');
      return stored === 'anon' || stored === 'expirada' ? stored : 'autenticado';
    } catch {
      return 'autenticado';
    }
  }

  private writeSession(value: 'autenticado' | 'expirada' | 'anon'): void {
    try {
      sessionStorage.setItem('ko-session', value);
    } catch {
      // sessionStorage indisponível: mantém apenas em memória
    }
    this.session.set(value);
  }

  readonly profile = computed<ProfilePreset>(() =>
    this.profiles.find(p => p.id === this.profileId()) ?? this.profiles[0]
  );

  readonly unit = computed<Unit>(() =>
    this.units.find(u => u.id === this.unitId()) ?? this.units[0]
  );

  readonly menu = computed(() =>
    MENU.filter(item => this.profile().capabilities.includes(item.capability))
  );

  readonly groupedMenu = computed(() => {
    const groups = new Map<string, MenuItem[]>();
    for (const item of this.menu()) {
      groups.set(item.group, [...(groups.get(item.group) ?? []), item]);
    }
    return [...groups.entries()].map(([label, items]) => ({ label, items }));
  });

  readonly profileOptions = this.profiles.map(p => ({ label: p.label, value: p.id }));
  readonly unitOptions = this.units.map(u => ({ label: u.nome, value: u.id }));

  hasCapability(capability: Capability): boolean {
    return this.profile().capabilities.includes(capability);
  }
}
