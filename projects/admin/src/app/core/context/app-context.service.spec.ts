import { TestBed } from '@angular/core/testing';
import { AppContextService } from './app-context.service';

beforeEach(() => sessionStorage.clear());

describe('AppContextService — sessão simulada', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('começa autenticada, sai, expira e entra com novo perfil', () => {
    const context = TestBed.inject(AppContextService);
    expect(context.session()).toBe('autenticado');

    context.sair();
    expect(context.session()).toBe('anon');

    context.entrar('tesouraria-local');
    expect(context.session()).toBe('autenticado');
    expect(context.profileId()).toBe('tesouraria:igreja');

    context.expirarSessao();
    expect(context.session()).toBe('expirada');

    context.entrar('admin-instancia');
    expect(context.session()).toBe('autenticado');
    expect(context.profileId()).toBe('administrador:sede-ministerio');
  });
});

describe('AppContextService — composição nível + perfil', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('compõe perfil por nível e papel, com unidade de vínculo separada da abrangência', () => {
    const context = TestBed.inject(AppContextService);
    context.setMockContext('sede-setorial', 'tesouraria');

    expect(context.profileId()).toBe('tesouraria:sede-setorial');
    expect(context.profile().label).toBe('Tesouraria · Sede Setorial');
    expect(context.homeUnit().id).toBe('sede-cidade-ademar');
    expect(context.unitId()).toBe('setor-cidade-ademar');
    expect(context.profile().escopo).toContain('Setor 8 — Cidade Ademar');
  });

  it('ajusta menus administrativos conforme o nível do mesmo perfil, mantendo Acessos em todos', () => {
    const context = TestBed.inject(AppContextService);
    const labels = () => context.menu().map(item => item.label);

    // SPEC-F02 §9: secretaria gerencia acessos em qualquer nível — o que muda é o que ela pode delegar
    context.setMockContext('sede-ministerio', 'secretaria');
    expect(labels()).toContain('Unidades');
    expect(labels()).toContain('Acessos');
    expect(labels()).toContain('Relatórios');

    context.setLevel('sede-setorial');
    expect(context.unitId()).toBe('setor-cidade-ademar');
    expect(labels()).toContain('Unidades');
    expect(labels()).toContain('Acessos');
    expect(labels()).toContain('Relatórios');

    context.setLevel('igreja');
    expect(labels()).not.toContain('Unidades');
    expect(labels()).toContain('Acessos');
    // SPEC-F26: a emissão de relatórios do próprio escopo não depende de permissão superior —
    // a secretaria da Igreja emite os relatórios operacionais da sua igreja.
    expect(labels()).toContain('Relatórios');
    expect(labels()).toEqual(expect.arrayContaining(['Pessoas', 'Solicitações', 'Documentos', 'Agenda', 'Grupos', 'Avisos']));
  });

  it('mantém ações sensíveis fora do nível local mesmo quando o menu financeiro aparece', () => {
    const context = TestBed.inject(AppContextService);
    context.setMockContext('igreja', 'tesouraria');

    expect(context.menu().some(item => item.label === 'Painel financeiro')).toBe(true);
    expect(context.can('tesouraria:lancar')).toBe(true);
    expect(context.can('tesouraria:estornar')).toBe(false);
    expect(context.can('tesouraria:homologar')).toBe(false);

    context.setLevel('sede-setorial');
    expect(context.can('tesouraria:estornar')).toBe(true);
    expect(context.can('tesouraria:homologar')).toBe(true);
  });

  it('retorna à raiz da abrangência ao ampliar o nível, evitando herdar um recorte local estreito', () => {
    const context = TestBed.inject(AppContextService);
    context.setMockContext('igreja', 'administrador');
    expect(context.unitId()).toBe('cong-vila-constancia');

    context.setLevel('sede-setorial');
    expect(context.unitId()).toBe('setor-cidade-ademar');

    context.setLevel('sede-ministerio');
    expect(context.unitId()).toBe('ministerio');
  });

  it('resolve perfis legados e variantes setoriais concretas sem expor um terceiro campo na demonstração', () => {
    const context = TestBed.inject(AppContextService);
    context.setProfile('secretaria-setorial-sul');

    expect(context.profileId()).toBe('secretaria:sede-setorial:setor-sul');
    expect(context.unitId()).toBe('setor-sul');
    expect(context.homeUnit().id).toBe('sede-sul');
    expect(context.profile().escopo).toContain('Setor 18 — Sul');
  });
});
