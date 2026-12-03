/**
 * Escopo do Tecnico Regional (role = 'tec_regional').
 *
 * O Tecnico Regional trabalha nas escolas das regionais gravadas em
 * profiles.regionais_gerenciadas. A "escola atual" dele e profiles.ue, como a
 * do admin: o servidor so aceita gravar ali uma escola cuja regional esteja na
 * lista. Esta e a regra que decide isso - usada pelo seletor de escola (tela) e
 * por updateSelectedSchool / usuarios (servidor).
 *
 * A comparacao ignora espacos nas pontas e caixa: as regionais sao texto livre
 * em escolas.regional, e "PALMAS" e " Palmas" sao a mesma regional.
 */

function chave(r: string | null | undefined): string {
  return typeof r === 'string' ? r.trim().toLocaleUpperCase('pt-BR') : '';
}

/** Tira vazios e repetidas (ignorando caixa), mantendo a primeira grafia, sem espacos nas pontas. */
export function normalizarRegionais(regionais: readonly (string | null | undefined)[] | null | undefined): string[] {
  const vistas = new Set<string>();
  const resultado: string[] = [];
  for (const r of regionais ?? []) {
    const k = chave(r);
    if (!k || vistas.has(k)) continue;
    vistas.add(k);
    resultado.push((r as string).trim());
  }
  return resultado;
}

/** A escola (pela regional dela) esta entre as regionais do Tecnico Regional? */
export function escolaNoEscopoRegional(
  regionais: readonly string[] | null | undefined,
  regionalDaEscola: string | null | undefined,
): boolean {
  const alvo = chave(regionalDaEscola);
  if (!alvo) return false;
  return (regionais ?? []).some(r => chave(r) === alvo);
}
