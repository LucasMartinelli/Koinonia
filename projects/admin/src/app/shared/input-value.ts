/** Extrai o valor de um input/select/textarea a partir do evento nativo, sem recorrer a `$any` no template. */
export function inputValue(event: Event): string {
  return (event.target as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement).value;
}
