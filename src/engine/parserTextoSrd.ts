export type TipoBonusCanonico =
  | "melhoria"
  | "moral"
  | "sagrado"
  | "profano"
  | "intuicao"
  | "sorte"
  | "armadura"
  | "escudo"
  | "natural"
  | "deflexao"
  | "esquiva"
  | "circunstancia"
  | "resistencia"
  | "competencia"
  | "alquimico"
  | "sem_tipo";

export interface ModificadorExtraido {
  alvo: string;
  tipo_bonus: TipoBonusCanonico;
  formula: string;
  condicao?: string;
}

const MAPA_TIPO_BONUS: Record<string, TipoBonusCanonico> = {
  enhancement: "melhoria",
  morale: "moral",
  sacred: "sagrado",
  profane: "profano",
  insight: "intuicao",
  luck: "sorte",
  armor: "armadura",
  shield: "escudo",
  "natural armor": "natural",
  natural: "natural",
  deflection: "deflexao",
  dodge: "esquiva",
  circumstance: "circunstancia",
  resistance: "resistencia",
  competence: "competencia",
  alchemical: "alquimico",
};

const MAPA_ALVOS: Array<{ regex: RegExp; alvos: string[] }> = [
  { regex: /\bstrength\b/i, alvos: ["atributo.forca"] },
  { regex: /\bdexterity\b/i, alvos: ["atributo.destreza"] },
  { regex: /\bconstitution\b/i, alvos: ["atributo.constituicao"] },
  { regex: /\bintelligence\b/i, alvos: ["atributo.inteligencia"] },
  { regex: /\bwisdom\b/i, alvos: ["atributo.sabedoria"] },
  { regex: /\bcharisma\b/i, alvos: ["atributo.carisma"] },
  { regex: /\bmelee attack rolls?\b/i, alvos: ["ataque.corpo_a_corpo"] },
  { regex: /\branged attack rolls?\b/i, alvos: ["ataque.distancia"] },
  { regex: /\battack rolls?\b/i, alvos: ["ataque.todos"] },
  { regex: /\b(?:weapon )?damage rolls?\b/i, alvos: ["dano.todos"] },
  { regex: /\bfortitude saves?\b/i, alvos: ["tr.fortitude"] },
  { regex: /\breflex saves?\b/i, alvos: ["tr.reflexos"] },
  { regex: /\bwill saves?\b/i, alvos: ["tr.vontade"] },
  {
    regex: /\b(?:all )?saving throws?\b/i,
    alvos: ["tr.fortitude", "tr.reflexos", "tr.vontade"],
  },
  { regex: /\binitiative(?: checks?)?\b/i, alvos: ["iniciativa"] },
  { regex: /\b(?:armor class|ac)\b/i, alvos: ["ca.outros"] },
];

function resolverAlvoCaPorTipo(
  alvo: string,
  tipoBonus: TipoBonusCanonico
): string {
  if (alvo !== "ca.outros") return alvo;
  if (tipoBonus === "armadura") return "ca.armadura";
  if (tipoBonus === "escudo") return "ca.escudo";
  if (tipoBonus === "natural") return "ca.natural";
  if (tipoBonus === "deflexao") return "ca.deflexao";
  if (tipoBonus === "esquiva") return "ca.esquiva";
  return "ca.outros";
}

/**
 * Camada 1 — Parser ETL com Regex para redação padronizada do SRD 3.5 em inglês.
 * Ex.: "The subject gains a +4 enhancement bonus to Strength"
 *      "grants a +2 morale bonus on attack rolls and weapon damage rolls"
 *      "+4 armor bonus to AC"
 */
export function extrairModificadoresPorRegex(
  textoIngles: string
): ModificadorExtraido[] {
  if (!textoIngles.trim()) return [];

  const encontrados: ModificadorExtraido[] = [];
  const chavesVistas = new Set<string>();

  // Padrão: (+|-)?N [tipo opcional] (bonus|penalty) (to|on) <trecho de alvos>
  const padrao =
    /([+-]?\d+)\s+(?:(natural armor|enhancement|morale|sacred|profane|insight|luck|armor|shield|natural|deflection|dodge|circumstance|resistance|competence|alchemical)\s+)?(bonus|penalty)\s+(?:to|on)\s+([^.;\n]+)/gi;

  let match: RegExpExecArray | null;
  while ((match = padrao.exec(textoIngles)) !== null) {
    const rawValor = parseInt(match[1], 10);
    const tipoIngles = (match[2] ?? "").toLowerCase().trim();
    const natureza = match[3].toLowerCase();
    const trechoAlvos = match[4];

    const valorFinal =
      natureza === "penalty" && rawValor > 0 ? -rawValor : rawValor;
    const tipoBonus: TipoBonusCanonico =
      MAPA_TIPO_BONUS[tipoIngles] ?? "sem_tipo";

    for (const regraAlvo of MAPA_ALVOS) {
      if (regraAlvo.regex.test(trechoAlvos)) {
        for (const alvoBase of regraAlvo.alvos) {
          const alvo = resolverAlvoCaPorTipo(alvoBase, tipoBonus);
          const chave = `${alvo}|${tipoBonus}|${valorFinal}`;
          if (!chavesVistas.has(chave)) {
            chavesVistas.add(chave);
            encontrados.push({
              alvo,
              tipo_bonus: tipoBonus,
              formula: String(valorFinal),
            });
          }
        }
      }
    }
  }

  return encontrados;
}
