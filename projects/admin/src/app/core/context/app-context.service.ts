import { Injectable, computed, signal } from '@angular/core';
import { subtreeIds } from '../estrutura/unit-hierarchy';
import {
  Capability,
  CHURCH_LEVELS,
  ChurchLevel,
  ContaAcesso,
  DEFAULT_PROFILE_ID,
  MOCK_ROLES,
  MockRole,
  ProfilePreset,
  UNITS,
  Unit,
  composeProfilePreset,
  mockProfileId,
  resolveProfilePreset
} from '../models';

export interface MenuItem {
  icon?: string;
  label: string;
  route: string;
  capability: Capability;
  group?: string;
}

const MENU: MenuItem[] = [
  { label: 'Início', route: '/gestao/inicio', capability: 'inicio', icon: 'home' },
  { label: 'Pessoas', route: '/gestao/pessoas', capability: 'pessoas', group: 'Secretaria', icon: 'users' },
  { label: 'Solicitações', route: '/gestao/solicitacoes', capability: 'solicitacoes', group: 'Secretaria', icon: 'inbox' },
  { label: 'Documentos', route: '/gestao/documentos', capability: 'documentos', group: 'Secretaria', icon: 'file' },
  { label: 'Agenda', route: '/gestao/agenda', capability: 'agenda', group: 'Operação', icon: 'calendar' },
  { label: 'Batismo', route: '/gestao/batismo', capability: 'batismo', group: 'Secretaria', icon: 'droplets' },
  { label: 'Grupos', route: '/gestao/grupos', capability: 'grupos', group: 'Operação', icon: 'sitemap' },
  { label: 'Escalas', route: '/gestao/escalas', capability: 'escalas', group: 'Operação', icon: 'list-check' },
  { label: 'Acolhimento', route: '/gestao/acolhimento', capability: 'acolhimento', group: 'Operação', icon: 'handshake' },
  { label: 'EBD', route: '/gestao/ebd', capability: 'ebd', group: 'Operação', icon: 'book' },
  { label: 'Avisos', route: '/gestao/avisos', capability: 'avisos', group: 'Operação', icon: 'megaphone' },
  { label: 'Painel financeiro', route: '/gestao/tesouraria/painel', capability: 'tesouraria', group: 'Tesouraria', icon: 'chart-line' },
  { label: 'Lançamentos', route: '/gestao/tesouraria/lancamentos', capability: 'tesouraria', group: 'Tesouraria', icon: 'money-bill' },
  { label: 'Prestação de contas', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria', group: 'Tesouraria', icon: 'file-check' },
  { label: 'Unidades', route: '/gestao/estrutura/unidades', capability: 'estrutura', group: 'Administração', icon: 'building' },
  { label: 'Acessos', route: '/gestao/estrutura/acessos', capability: 'acessos', group: 'Administração', icon: 'shield' },
  { label: 'Relatórios', route: '/gestao/relatorios', capability: 'relatorios', group: 'Administração', icon: 'chart-bar' }
];

@Injectable({ providedIn: 'root' })
export class AppContextService {
  readonly units: Unit[] = UNITS;
  readonly profileId = signal(this.readProfile());
  readonly unitId = signal(this.initialScopeUnit());
  readonly session = signal<'autenticado' | 'expirada' | 'anon'>(this.readSession());
  /** Conta de acesso vinculada à sessão quando a entrada foi por CPF (não pelo atalho de demonstração). Persistida como a sessão: um recarregamento a reidrata, como o token faria na versão conectada. */
  readonly conta = signal<ContaAcesso | null>(this.readConta());
  readonly mfaPendente = computed(() => {
    const conta = this.conta();
    return Boolean(conta && conta.privilegiada && !conta.mfaConfigurado);
  });

  readonly profile = computed<ProfilePreset>(() =>
    resolveProfilePreset(this.profileId()) ?? resolveProfilePreset(DEFAULT_PROFILE_ID)!
  );

  readonly roleId = computed<MockRole>(() => this.profile().role);
  readonly levelId = computed<ChurchLevel>(() => this.profile().nivel);

  readonly unit = computed<Unit>(() =>
    this.units.find(u => u.id === this.unitId()) ?? this.units[0]
  );

  readonly homeUnit = computed<Unit>(() =>
    this.units.find(u => u.id === this.profile().homeUnitId) ?? this.unit()
  );

  readonly menu = computed(() =>
    MENU.filter(item => this.profile().capabilities.includes(item.capability))
  );

  readonly groupedMenu = computed(() => {
    const groups = new Map<string, MenuItem[]>();
    for (const item of this.menu()) {
      const group = item.group ?? '';
      groups.set(group, [...(groups.get(group) ?? []), item]);
    }
    return [...groups.entries()].map(([label, items]) => ({ label: label === '' ? undefined : label, items }));
  });

  readonly allowedUnits = computed<Unit[]>(() => {
    const ids = new Set<string>();
    for (const rootId of this.profile().allowedUnitRootIds) {
      for (const id of this.subtreeIds(rootId)) ids.add(id);
    }
    return this.units.filter(unit => ids.has(unit.id));
  });

  readonly levelOptions = CHURCH_LEVELS.map(level => ({ label: level.label, value: level.id }));
  readonly roleOptions = MOCK_ROLES.map(role => ({ label: role.label, value: role.id }));

  entrar(profileId: string): void {
    this.writeConta(null);
    this.setProfile(profileId);
    this.writeSession('autenticado');
  }

  entrarComConta(conta: ContaAcesso): void {
    if (conta.profileId) {
      this.setProfile(conta.profileId);
    }
    this.writeSession('autenticado');
    this.writeConta(conta);
  }

  marcarMfaConfigurado(): void {
    const conta = this.conta();
    if (conta) this.writeConta({ ...conta, mfaConfigurado: true });
  }

  /** Reidrata a conta da sessão a partir das fixtures restauradas, como o token faria na versão conectada; se a conta deixou de existir, a sessão se encerra. */
  ressincronizarConta(contas: ContaAcesso[]): void {
    const conta = this.conta();
    if (!conta) return;
    const restaurada = contas.find(item => item.id === conta.id);
    if (restaurada) {
      this.writeConta(restaurada);
    } else {
      this.sair();
    }
  }

  entrarComContexto(nivel: ChurchLevel, role: MockRole): void {
    this.writeConta(null);
    this.setMockContext(nivel, role);
    this.writeSession('autenticado');
  }

  setMockContext(nivel: ChurchLevel, role: MockRole): void {
    this.setProfile(mockProfileId(role, nivel));
  }

  setLevel(nivel: ChurchLevel): void {
    this.setMockContext(nivel, this.roleId());
  }

  setRole(role: MockRole): void {
    this.setProfile(mockProfileId(role, this.levelId(), this.profile().scopeRootId));
  }

  previewProfile(nivel: ChurchLevel, role: MockRole): ProfilePreset {
    return composeProfilePreset(role, nivel);
  }

  setProfile(profileId: string): void {
    const profile = resolveProfilePreset(profileId);
    if (!profile) return;
    const previousProfileId = this.profileId();
    this.profileId.set(profile.id);
    this.writeProfile(profile.id);
    if (previousProfileId !== profile.id || !this.isUnitAllowed(this.unitId())) {
      this.unitId.set(profile.scopeRootId);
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
    this.writeConta(null);
    this.writeSession('anon');
  }

  expirarSessao(): void {
    this.writeSession('expirada');
  }

  private subtreeIds(rootId: string): Set<string> {
    return subtreeIds(this.units, rootId);
  }

  private initialScopeUnit(): string {
    return (resolveProfilePreset(this.readProfile()) ?? resolveProfilePreset(DEFAULT_PROFILE_ID)!).scopeRootId;
  }

  private readProfile(): string {
    try {
      const stored = sessionStorage.getItem('ko-profile');
      return stored && resolveProfilePreset(stored) ? resolveProfilePreset(stored)!.id : DEFAULT_PROFILE_ID;
    } catch {
      return DEFAULT_PROFILE_ID;
    }
  }

  private writeProfile(profileId: string): void {
    try {
      sessionStorage.setItem('ko-profile', profileId);
    } catch {
      // sessionStorage indisponível: mantém apenas em memória
    }
  }

  private readConta(): ContaAcesso | null {
    try {
      const stored = sessionStorage.getItem('ko-conta');
      if (!stored) return null;
      const parsed = JSON.parse(stored) as Partial<ContaAcesso>;
      if (typeof parsed.id !== 'string' || typeof parsed.cpf !== 'string' || typeof parsed.pessoaId !== 'string') return null;
      return parsed as ContaAcesso;
    } catch {
      return null;
    }
  }

  private writeConta(conta: ContaAcesso | null): void {
    try {
      if (conta) sessionStorage.setItem('ko-conta', JSON.stringify(conta));
      else sessionStorage.removeItem('ko-conta');
    } catch {
      // sessionStorage indisponível: mantém apenas em memória
    }
    this.conta.set(conta);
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
