/** Iniciais de avatar a partir do nome da pessoa: primeira e última letra significativas. */
export function iniciaisDeNome(nome: string): string {
  const parts = nome.split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase() || 'AD';
}
