import { expect, test } from '@playwright/test';
import { loginAs, openLoginDemo } from './helpers';

/**
 * Jornadas da SPEC-F02 — papéis e acessos.
 * Sementes (mock-identity.service.ts):
 *  CT-0001 Cícero 123.456.789-09 — admin, ativa, MFA configurado
 *  CT-0006 João Pedro 678.901.234-69 — tesouraria, ativa, MFA pendente
 *  CT-0007 Tiago Henrique Ferreira 789.012.345-05 + 417-082 — pendente, não privilegiada (cong-betel)
 *  CT-0008 Solange Aparecida Diniz 890.123.456-42 + 628-394 — pendente, privilegiada (cong-betel)
 *  CT-0010 Luiza Fernandes Costa 012.345.678-90 + 910-345 — pendente, código expirado
 *  P-0001 Maria Fernanda Ribeiro 111.444.777-35 — com CPF, sem conta (cong-esperanca)
 */

async function stepupConfirmar(page: import('@playwright/test').Page): Promise<void> {
  await page.getByRole('checkbox', { name: /Confirmo minha identidade/ }).check();
  await page.getByRole('button', { name: 'Confirmar e executar' }).click();
}

// Navega para /primeiro-acesso sem recarregar a página (via router Angular),
// preservando as mutações em memória do mock — sair + link de primeiro acesso.
async function irParaPrimeiroAcessoSemReload(page: import('@playwright/test').Page): Promise<void> {
  await page.getByRole('button', { name: 'Abrir menu do usuário' }).click();
  await page.getByRole('button', { name: 'Sair', exact: true }).click();
  await expect(page).toHaveURL(/\/entrar/);
  await page.getByRole('link', { name: 'Ative sua conta' }).click();
  await expect(page).toHaveURL(/\/primeiro-acesso/);
}

test.describe('login realista (mock)', () => {
  test('CPF de conta ativa desbloqueia no aparelho e entra na gestão', async ({ page }) => {
    await page.goto('/entrar');
    await page.locator('#login-cpf').fill('123.456.789-09');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.getByText('confirme que é você')).toBeVisible();
    await page.getByRole('button', { name: 'Usar desbloqueio do aparelho' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
  });

  test('CPF sem conta recebe erro neutro que não confirma nem nega cadastro', async ({ page }) => {
    await page.goto('/entrar');
    await page.locator('#login-cpf').fill('529.982.247-25'); // CPF válido, sem conta
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.getByRole('alert')).toContainText('CPF não reconhecido ou acesso não liberado');
    await expect(page).toHaveURL(/\/entrar/);
  });

  test('CPF inválido é rejeitado antes de qualquer consulta', async ({ page }) => {
    await page.goto('/entrar');
    await page.locator('#login-cpf').fill('111.111.111-11');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.getByRole('alert')).toContainText('não é válido');
  });

  test('conta pendente de ativação é orientada ao primeiro acesso', async ({ page }) => {
    await page.goto('/entrar');
    await page.locator('#login-cpf').fill('789.012.345-05');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.locator('.login-alert')).toContainText('ainda não foi ativada');
    await expect(page.getByRole('link', { name: 'primeiro acesso' })).toBeVisible();
  });

  test('atalho de demonstração continua funcional', async ({ page }) => {
    await page.goto('/entrar');
    await openLoginDemo(page);
    await page.locator('#login-level').selectOption('igreja');
    await page.locator('#login-role').selectOption('lider');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page).toHaveURL(/\/gestao\/inicio/);
  });
});

test.describe('primeiro acesso (ativação)', () => {
  test('ativação de conta privilegiada passa pela verificação adicional e abre o onboarding', async ({ page }) => {
    await page.goto('/primeiro-acesso');
    await page.locator('#ativacao-cpf').fill('890.123.456-42'); // Solange — privilegiada
    await page.locator('#ativacao-codigo').fill('628-394');
    await page.getByRole('button', { name: 'Validar e continuar' }).click();

    // confirmação de identidade com dados parciais/mascarados
    const confirmacao = page.locator('.unlock-card');
    await expect(confirmacao).toContainText('É você?');
    await expect(confirmacao).toContainText('Solange D.');
    await expect(confirmacao).toContainText('•••');
    await expect(confirmacao).not.toContainText('890.123.456-42');
    await page.getByRole('button', { name: 'Sim, sou eu' }).click();

    await page.getByRole('button', { name: 'Ativar com o desbloqueio do aparelho' }).click();

    // conta privilegiada: passo de verificação adicional antes das capacidades ampliadas
    await expect(page.getByText('Verificação adicional obrigatória')).toBeVisible();
    await page.getByRole('button', { name: 'Configurar verificação adicional' }).click();

    await expect(page.getByText('Conta ativada')).toBeVisible();
    await page.getByRole('button', { name: 'Entrar na gestão da igreja' }).click();
    await expect(page).toHaveURL(/\/gestao\/bem-vindo/);
    await expect(page.getByRole('heading', { name: /Bem-vindo/ })).toBeVisible();
  });

  test('ativação de conta não privilegiada conclui sem passo de verificação adicional', async ({ page }) => {
    await page.goto('/primeiro-acesso');
    await page.locator('#ativacao-cpf').fill('789.012.345-05'); // Tiago — não privilegiada
    await page.locator('#ativacao-codigo').fill('417-082');
    await page.getByRole('button', { name: 'Validar e continuar' }).click();
    await page.getByRole('button', { name: 'Sim, sou eu' }).click();
    await page.getByRole('button', { name: 'Ativar com o desbloqueio do aparelho' }).click();
    await expect(page.getByText('Conta ativada')).toBeVisible();
    await expect(page.getByText('Verificação adicional obrigatória')).toHaveCount(0);
  });

  test('erro de par CPF+código é neutro e nunca aponta qual campo falhou', async ({ page }) => {
    await page.goto('/primeiro-acesso');
    await page.locator('#ativacao-cpf').fill('789.012.345-05');
    await page.locator('#ativacao-codigo').fill('000-000');
    await page.getByRole('button', { name: 'Validar e continuar' }).click();
    await expect(page.getByRole('alert')).toContainText('CPF ou código não reconhecidos');
    await expect(page.getByRole('alert')).toContainText('não é possível informar qual deles está errado');
  });

  test('código expirado orienta a procurar a secretaria', async ({ page }) => {
    await page.goto('/primeiro-acesso');
    await page.locator('#ativacao-cpf').fill('012.345.678-90'); // Luiza — código expirado
    await page.locator('#ativacao-codigo').fill('910-345');
    await page.getByRole('button', { name: 'Validar e continuar' }).click();
    await expect(page.locator('.login-alert')).toContainText('não está mais válido');
    await expect(page.locator('.login-alert')).toContainText('secretaria');
  });

  test('conta já ativada orienta o login normal', async ({ page }) => {
    await page.goto('/primeiro-acesso');
    await page.locator('#ativacao-cpf').fill('123.456.789-09'); // Cícero — ativa
    await page.locator('#ativacao-codigo').fill('417-082');
    await page.getByRole('button', { name: 'Validar e continuar' }).click();
    await expect(page.locator('.login-alert')).toContainText('já foi ativada');
  });

  test('cinco tentativas erradas bloqueiam o código', async ({ page }) => {
    await page.goto('/primeiro-acesso');
    for (let tentativa = 0; tentativa < 5; tentativa++) {
      await page.locator('#ativacao-cpf').fill('789.012.345-05');
      await page.locator('#ativacao-codigo').fill('000-000');
      await page.getByRole('button', { name: 'Validar e continuar' }).click();
    }
    await expect(page.getByRole('alert')).toContainText('bloqueado após repetidas tentativas');
  });
});

test.describe('pré-habilitação (operador)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
  });

  test('wizard emite código uma única vez para pessoa nova e ele ativa de fato', async ({ page }) => {
    await page.goto('/gestao/pessoas');
    await page.getByRole('link', { name: 'Pré-habilitar acesso' }).click();
    await expect(page).toHaveURL(/\/gestao\/pessoas\/pre-habilitar/);

    // passo 1: unidade + CPF novo
    await page.locator('#pre-unit').selectOption('cong-esperanca');
    await page.locator('#pre-cpf').fill('529.982.247-25'); // válido, não cadastrado
    await page.getByRole('button', { name: 'Consultar CPF' }).click();

    // passo 2: dados mínimos
    await expect(page.getByRole('heading', { name: 'Novo cadastro' })).toBeVisible();
    await page.locator('#pre-nome').fill('Testemunha E2E Fictícia');
    await page.getByRole('button', { name: 'Continuar' }).click();

    // passo 3: verificação presencial declaratória + step-up
    await expect(page.getByRole('heading', { name: 'Verificação presencial' })).toBeVisible();
    await expect(page.locator('.wizard-review')).toContainText('Testemunha E2E Fictícia');
    await expect(page.locator('.wizard-review')).not.toContainText('529.982.247-25'); // CPF sempre mascarado
    await page.locator('.wizard-check input').check();
    await page.getByRole('button', { name: 'Emitir código de ativação' }).click();
    await stepupConfirmar(page);

    // passo 4: código exibido uma única vez, com orientações de entrega presencial
    await expect(page.locator('.codigo-card__valor')).toBeVisible();
    await expect(page.locator('.codigo-card__orientacoes')).toContainText('entrega é presencial');
    await expect(page.locator('.codigo-card__orientacoes')).toContainText('não poderá ser exibido novamente');
    const codigo = (await page.locator('.codigo-card__valor').innerText()).trim();
    expect(codigo).toMatch(/^\d{3}-\d{3}$/);

    // concluir: código some e não há como reexibir
    await page.getByRole('button', { name: 'Concluir' }).click();
    await expect(page.locator('.codigo-card__valor')).toHaveCount(0);
    await expect(page.locator('#pre-cpf')).toBeVisible();

    // o código emitido ativa a conta de fato no primeiro acesso (navegação SPA preserva o estado do mock)
    await irParaPrimeiroAcessoSemReload(page);
    await page.locator('#ativacao-cpf').fill('529.982.247-25');
    await page.locator('#ativacao-codigo').fill(codigo);
    await page.getByRole('button', { name: 'Validar e continuar' }).click();
    await expect(page.locator('.unlock-card')).toContainText('Testemunha F.');
  });

  test('CPF conciliado no escopo reutiliza cadastro sem duplicar', async ({ page }) => {
    await page.goto('/gestao/pessoas/pre-habilitar');
    await page.locator('#pre-unit').selectOption('cong-esperanca');
    await page.locator('#pre-cpf').fill('111.444.777-35'); // Maria Fernanda — com CPF, sem conta
    await page.getByRole('button', { name: 'Consultar CPF' }).click();

    await expect(page.getByRole('heading', { name: 'Cadastro encontrado' })).toBeVisible();
    await expect(page.locator('.wizard-person')).toContainText('Maria Fernanda Ribeiro');
    await expect(page.locator('.wizard-person')).not.toContainText('111.444.777-35');
    await expect(page.getByText(/nenhuma pessoa duplicada será criada/i)).toBeVisible();
  });

  test('CPF de unidade fora do escopo recebe orientação neutra sem expor cadastro', async ({ page }) => {
    await page.goto('/gestao/pessoas/pre-habilitar');
    await page.locator('#pre-unit').selectOption('cong-esperanca');
    await page.locator('#pre-cpf').fill('123.456.789-09'); // Cícero — sede, fora do escopo da secretaria setorial
    await page.getByRole('button', { name: 'Consultar CPF' }).click();

    await expect(page.getByText('fora da sua unidade')).toBeVisible();
    await expect(page.getByText(/não exibe o cadastro/)).toBeVisible();
    await expect(page.locator('main')).not.toContainText('Cícero');
  });

  test('CPF inválido é rejeitado na digitação sem consultar', async ({ page }) => {
    await page.goto('/gestao/pessoas/pre-habilitar');
    await page.locator('#pre-cpf').fill('111.111.111-11');
    await page.getByRole('button', { name: 'Consultar CPF' }).click();
    await expect(page.locator('.field-error')).toContainText('não é válido');
    await expect(page.getByRole('heading', { name: 'Novo cadastro' })).toHaveCount(0);
  });
});

test.describe('gestão de acessos (operador)', () => {
  test('contas pendentes aparecem com validade, situação e CPF mascarado', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/estrutura/acessos');

    await expect(page.getByRole('heading', { name: 'Contas de acesso' })).toBeVisible();
    const painel = page.locator('section', { has: page.getByRole('heading', { name: 'Contas de acesso' }) });
    await expect(painel).toContainText('Tiago Henrique Ferreira');
    await expect(painel).toContainText('pendente de ativação');
    await expect(painel).toContainText('•••');
    await expect(painel).not.toContainText('789.012.345-05');
    await expect(painel).toContainText('expirado'); // código de Luiza venceu
  });

  test('reemissão exige verificação presencial e step-up, invalidando o código anterior', async ({ page }) => {
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/estrutura/acessos');

    const linha = page.locator('tr', { hasText: 'Tiago Henrique Ferreira' });
    await linha.getByRole('button', { name: 'Reemitir código' }).click();

    await expect(page.getByText(/invalida todos os códigos anteriores/)).toBeVisible();
    await page.locator('.reemissao-check input').check();
    await page.getByRole('dialog').getByRole('button', { name: 'Reemitir código' }).click();
    await stepupConfirmar(page);

    // novo código exibido uma única vez
    await expect(page.locator('.codigo-card__valor')).toBeVisible();
    const novoCodigo = (await page.locator('.codigo-card__valor').innerText()).trim();
    expect(novoCodigo).not.toBe('417-082');
    await page.getByRole('button', { name: 'Concluir' }).click();

    // auditoria registra a reemissão sem vazar CPF completo nem código
    const auditoria = page.locator('.audit-body');
    await expect(auditoria).toContainText('Código de ativação reemitido');
    await expect(auditoria).not.toContainText('78901234505');
    await expect(auditoria).not.toContainText(novoCodigo.replace('-', ''));

    // código antigo não ativa mais; o novo ativa (navegação SPA preserva o estado do mock)
    await irParaPrimeiroAcessoSemReload(page);
    await page.locator('#ativacao-cpf').fill('789.012.345-05');
    await page.locator('#ativacao-codigo').fill('417-082');
    await page.getByRole('button', { name: 'Validar e continuar' }).click();
    await expect(page.locator('.login-alert')).toContainText('não está mais válido');

    await page.locator('#ativacao-cpf').fill('789.012.345-05');
    await page.locator('#ativacao-codigo').fill(novoCodigo);
    await page.getByRole('button', { name: 'Validar e continuar' }).click();
    await expect(page.locator('.unlock-card')).toContainText('Tiago F.');
  });

  test('matriz de delegação limita papéis e abrangência por perfil', async ({ page }) => {
    // secretaria local: só pode conceder LIDER, sem abrangência ampla
    await loginAs(page, 'secretaria-local');
    await page.goto('/gestao/estrutura/acessos');
    await page.getByRole('button', { name: 'Conceder papel' }).click();
    await expect(page.locator('#grant-role option')).toHaveCount(1);
    await expect(page.locator('#grant-role')).toContainText('Líder');
    await expect(page.locator('#grant-role')).not.toContainText('Secretaria');
    await expect(page.locator('#grant-scope option')).toHaveCount(1);

    // secretaria setorial: LIDER + SECRETARIA, ainda sem ampla
    await loginAs(page, 'secretaria-setorial');
    await page.goto('/gestao/estrutura/acessos');
    await page.getByRole('button', { name: 'Conceder papel' }).click();
    await expect(page.locator('#grant-role option')).toHaveCount(2);

    // administração do ministério: todos os papéis + abrangência ampla
    await loginAs(page, 'admin-instancia');
    await page.goto('/gestao/estrutura/acessos');
    await page.getByRole('button', { name: 'Conceder papel' }).click();
    await expect(page.locator('#grant-role')).toContainText('Administração geral');
    await expect(page.locator('#grant-scope')).toContainText('Unidade e subordinadas vigentes');
  });
});

test.describe('estado de verificação adicional pendente', () => {
  test('banner aparece para conta privilegiada sem verificação e some ao configurar', async ({ page }) => {
    // João Pedro (tesouraria) está com verificação pendente na seed
    await page.goto('/entrar');
    await page.locator('#login-cpf').fill('678.901.234-69');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await page.getByRole('button', { name: 'Usar desbloqueio do aparelho' }).click();

    await expect(page.locator('.mfa-banner')).toBeVisible();
    await expect(page.locator('.mfa-banner')).toContainText('Verificação adicional pendente');

    await page.getByRole('button', { name: 'Configurar agora' }).click();
    await page.getByRole('button', { name: 'Concluir configuração' }).click();
    await expect(page.locator('.mfa-banner')).toHaveCount(0);
  });
});
