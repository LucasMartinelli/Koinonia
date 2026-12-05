/** Utilidades de CPF para os fluxos de acesso. CPF é identificador cadastral, nunca senha. */

export function apenasDigitos(valor: string): string {
  return valor.replace(/\D/g, '');
}

export function cpfValido(valor: string): boolean {
  const cpf = apenasDigitos(valor);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  const digitos = cpf.split('').map(Number);
  const calcular = (base: number[], pesoInicial: number): number => {
    const soma = base.reduce((acc, n, i) => acc + n * (pesoInicial - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  const d1 = calcular(digitos.slice(0, 9), 10);
  const d2 = calcular(digitos.slice(0, 10), 11);
  return digitos[9] === d1 && digitos[10] === d2;
}

/** Verdadeiro quando a entrada tem os 11 dígitos do CPF (não valida dígitos verificadores). */
export function cpfCompleto(valor: string): boolean {
  return apenasDigitos(valor).length === 11;
}

/** Formata dígitos como 000.000.000-00; aceita entrada parcial durante a digitação. */
export function formatarCpf(valor: string): string {
  const digitos = apenasDigitos(valor).slice(0, 11);
  const parte1 = digitos.slice(0, 3);
  const parte2 = digitos.slice(3, 6);
  const parte3 = digitos.slice(6, 9);
  const parte4 = digitos.slice(9, 11);
  let resultado = parte1;
  if (parte2) resultado += `.${parte2}`;
  if (parte3) resultado += `.${parte3}`;
  if (parte4) resultado += `-${parte4}`;
  return resultado;
}

/**
 * Máscara de exibição: CPF completo só aparece quando indispensável (a digitação do fluxo).
 * Revela apenas os dois últimos dígitos para desambiguação mínima.
 */
export function mascararCpf(valor: string): string {
  const digitos = apenasDigitos(valor);
  if (digitos.length !== 11) return '•••.•••.•••-••';
  return `•••.•••.•••-${digitos.slice(9)}`;
}

/** Formata o código de ativação de 6 dígitos como 000-000; aceita entrada parcial. */
export function formatarCodigoAtivacao(valor: string): string {
  const digitos = apenasDigitos(valor).slice(0, 6);
  if (digitos.length <= 3) return digitos;
  return `${digitos.slice(0, 3)}-${digitos.slice(3)}`;
}

export function codigoAtivacaoCompleto(valor: string): boolean {
  return apenasDigitos(valor).length === 6;
}
