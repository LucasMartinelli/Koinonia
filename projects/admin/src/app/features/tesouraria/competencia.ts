const MESES_PT = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function competenciaLabel(competencia: string): string {
  const [ano, mes] = competencia.split('-');
  const nome = MESES_PT[Number(mes) - 1] ?? mes;
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)}/${ano}`;
}

export function competenciaAnterior(competencia: string): string {
  const [ano, mes] = competencia.split('-').map(Number);
  if (mes === 1) return `${ano - 1}-12`;
  return `${ano}-${String(mes - 1).padStart(2, '0')}`;
}
