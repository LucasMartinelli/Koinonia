/** Pluralização explícita em pt-BR para copy operacional. */
export function pluralizar(quantidade: number, singular: string, plural: string): string {
  return quantidade === 1 ? singular : plural;
}

export function contagem(quantidade: number, singular: string, plural: string): string {
  return `${quantidade} ${pluralizar(quantidade, singular, plural)}`;
}
