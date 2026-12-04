import { Injectable, computed, signal } from '@angular/core';
import { Capability, PROFILE_PRESETS, UNITS, ProfilePreset, Unit } from '../models';

export interface MenuItem {
  icon?: string;
  label: string;
  route: string;
  capability: Capability;
  group: string;
}

const MENU: MenuItem[] = [
  { label: 'Início', route: '/gestao/inicio', capability: 'inicio', group: 'Principal', icon: 'pi-home' },
  { label: 'Pessoas', route: '/gestao/pessoas', capability: 'pessoas', group: 'Secretaria', icon: 'pi-users' },
  { label: 'Solicitações', route: '/gestao/solicitacoes', capability: 'solicitacoes', group: 'Secretaria', icon: 'pi-inbox' },
  { label: 'Documentos', route: '/gestao/documentos', capability: 'documentos', group: 'Secretaria', icon: 'pi-file' },
  { label: 'Agenda', route: '/gestao/agenda', capability: 'agenda', group: 'Operação', icon: 'pi-calendar' },
  { label: 'Grupos', route: '/gestao/grupos', capability: 'grupos', group: 'Operação', icon: 'pi-sitemap' },
  { label: 'Escalas', route: '/gestao/escalas', capability: 'escalas', group: 'Operação', icon: 'pi-list-check' },
  { label: 'Avisos', route: '/gestao/avisos', capability: 'avisos', group: 'Operação', icon: 'pi-megaphone' },
  { label: 'Painel financeiro', route: '/gestao/tesouraria/painel', capability: 'tesouraria', group: 'Tesouraria', icon: 'pi-chart-line' },
  { label: 'Lançamentos', route: '/gestao/tesouraria/lancamentos', capability: 'tesouraria', group: 'Tesouraria', icon: 'pi-money-bill' },
  { label: 'Prestação de contas', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria', group: 'Tesouraria', icon: 'pi-file-check' },
  { label: 'Unidades', route: '/gestao/estrutura/unidades', capability: 'estrutura', group: 'Administração', icon: 'pi-building' },
  { label: 'Acessos', route: '/gestao/estrutura/acessos', capability: 'acessos', group: 'Administração', icon: 'pi-shield' },
  { label: 'Relatórios', route: '/gestao/relatorios', capability: 'relatorios', group: 'Administração', icon: 'pi-chart-bar' }
];

@Injectable({ providedIn: 'root' })
export class AppContextService {
  readonly profiles = PROFILE_PRESETS;
  readonly units: Unit[] = UNITS;
  readonly profileId = signal(this.readProfile());
  readonly unitId = signal(this.initialHomeUnit());
  readonly session = signal<'autenticado' | 'expirada' | 'anon'>(this.readSession());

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

  readonly allowedUnits = computed<Unit[]>(() => {
    const ids = new Set<string>();
    for (const rootId of this.profile().allowedUnitRootIds) {
      for (const id of this.subtreeIds(rootId)) ids.add(id);
    }
    return this.units.filter(unit => ids.has(unit.id));
  });

  readonly profileOptions = this.profiles.map(p => ({ label: p.label, value: p.id }));
  readonly unitOptions = computed(() => this.allowedUnits().map(u => ({ label: u.nome, value: u.id })));

  entrar(profileId: string): void {
    this.setProfile(profileId);
    this.writeSession('autenticado');
  }

  setProfile(profileId: string): void {
    this.profileId.set(profileId);
    this.writeProfile(profileId);
    const profile = this.profile();
    if (!this.isUnitAllowed(this.unitId())) {
      this.unitId.set(profile.homeUnitId);
    }
  }

  selectUnit(unitId: string): boolean {
    if (!this.isUnitAllowed(unitId)) return false;
    this.unitId.set(unitId);
    return true;
  }

  isUnitAllowed(unitId: string): boolean {
    return this.allowedUnits().some(unit => unit.id === unitId);
  }

  isUnitInCurrentScope(unitId: string): boolean {
    return this.subtreeIds(this.unitId()).has(unitId);
  }

  hasCapability(capability: Capability): boolean {
    return this.profile().capabilities.includes(capability);
  }

  can(capability: Capability): boolean {
    return this.hasCapability(capability);
  }

  sair(): void {
    this.writeSession('anon');
  }

  expirarSessao(): void {
    this.writeSession('expirada');
  }

  private subtreeIds(rootId: string): Set<string> {
    const visible = new Set([rootId]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const unit of this.units) {
        if (unit.parentId && visible.has(unit.parentId) && !visible.has(unit.id)) {
          visible.add(unit.id);
          changed = true;
        }
      }
    }
    return visible;
  }

  private initialHomeUnit(): string {
    const profile = this.profiles.find(item => item.id === this.readProfile()) ?? PROFILE_PRESETS[0];
    return profile.homeUnitId;
  }

  private readProfile(): string {
    try {
      const stored = sessionStorage.getItem('ko-profile');
      return this.profiles.some(profile => profile.id === stored) ? stored! : PROFILE_PRESETS[0].id;
    } catch {
      return PROFILE_PRESETS[0].id;
    }
  }

  private writeProfile(profileId: string): void {
    try {
      sessionStorage.setItem('ko-profile', profileId);
    } catch {
      // sessionStorage indisponível: mantém apenas em memória
    }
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
}
