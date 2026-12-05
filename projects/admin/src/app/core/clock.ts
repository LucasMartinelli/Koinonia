/**
 * Relógio único da simulação: todas as datas "de hoje" do protótipo derivam daqui.
 * Na versão conectada, este módulo é substituído pelo relógio real (ou removido,
 * com o servidor impondo as datas).
 */
export const MOCK_TODAY = '2026-12-03';

/** Soma dias a uma data ISO (yyyy-mm-dd) sem surpresas de fuso: ancora ao meio-dia. */
export function somarDias(dataIso: string, dias: number): string {
  const data = new Date(`${dataIso}T12:00:00`);
  data.setDate(data.getDate() + dias);
  return data.toISOString().slice(0, 10);
}
