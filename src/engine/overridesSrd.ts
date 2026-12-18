import {
  extrairModificadoresPorRegex,
  type ModificadorExtraido,
} from "@/engine/parserTextoSrd";

export interface OverrideRegraSrd {
  modo_ativacao: "passivo" | "toggle" | "slider";
  slider_min?: number;
  slider_max_formula?: string;
  modificadores: ModificadorExtraido[];
}

export interface ResultadoConversaoSrd {
  origem: "override" | "regex" | "manual";
  modo_ativacao: "passivo" | "toggle" | "slider";
  slider_min?: number;
  slider_max_formula?: string;
  modificadores: ModificadorExtraido[];
}

/**
 * Camada 2 — Dicionário de Overrides para exceções famosas do D&D 3.5
 * com fórmulas dinâmicas, sliders ou múltiplos alvos.
 */
export const OVERRIDES_SRD_35: Record<string, OverrideRegraSrd> = {
  "power attack": {
    modo_ativacao: "slider",
    slider_min: 0,
    slider_max_formula: "bba",
    modificadores: [
      { alvo: "ataque.corpo_a_corpo", tipo_bonus: "sem_tipo", formula: "-param.x" },
      { alvo: "dano.corpo_a_corpo", tipo_bonus: "sem_tipo", formula: "param.x", condicao: "arma.duas_maos == false" },
      { alvo: "dano.corpo_a_corpo", tipo_bonus: "sem_tipo", formula: "param.x * 2", condicao: "arma.duas_maos == true" },
    ],
  },
  "combat expertise": {
    modo_ativacao: "slider",
    slider_min: 0,
    slider_max_formula: "min(5, bba)",
    modificadores: [
      { alvo: "ataque.corpo_a_corpo", tipo_bonus: "sem_tipo", formula: "-param.x" },
      { alvo: "ca.esquiva", tipo_bonus: "esquiva", formula: "param.x" },
    ],
  },
  haste: {
    modo_ativacao: "toggle",
    modificadores: [
      { alvo: "ataque.todos", tipo_bonus: "sem_tipo", formula: "1" },
      { alvo: "ca.esquiva", tipo_bonus: "esquiva", formula: "1" },
      { alvo: "tr.reflexos", tipo_bonus: "esquiva", formula: "1" },
      { alvo: "ataque.extra", tipo_bonus: "sem_tipo", formula: "1" },
    ],
  },
  "divine favor": {
    modo_ativacao: "toggle",
    modificadores: [
      { alvo: "ataque.todos", tipo_bonus: "sorte", formula: "min(3, max(1, floor(nivel.conjurador / 3)))" },
      { alvo: "dano.todos", tipo_bonus: "sorte", formula: "min(3, max(1, floor(nivel.conjurador / 3)))" },
    ],
  },
  "shield of faith": {
    modo_ativacao: "toggle",
    modificadores: [
      { alvo: "ca.deflexao", tipo_bonus: "deflexao", formula: "2 + floor(nivel.conjurador / 6)" },
    ],
  },
  shield: {
    modo_ativacao: "toggle",
    modificadores: [{ alvo: "ca.escudo", tipo_bonus: "escudo", formula: "4" }],
  },
  "mage armor": {
    modo_ativacao: "toggle",
    modificadores: [{ alvo: "ca.armadura", tipo_bonus: "armadura", formula: "4" }],
  },
  bless: {
    modo_ativacao: "toggle",
    modificadores: [{ alvo: "ataque.todos", tipo_bonus: "moral", formula: "1" }],
  },
  rage: {
    modo_ativacao: "toggle",
    modificadores: [
      { alvo: "atributo.forca", tipo_bonus: "moral", formula: "4" },
      { alvo: "atributo.constituicao", tipo_bonus: "moral", formula: "4" },
      { alvo: "tr.vontade", tipo_bonus: "moral", formula: "2" },
      { alvo: "ca.outros", tipo_bonus: "sem_tipo", formula: "-2" },
    ],
  },
  "barkskin": {
    modo_ativacao: "toggle",
    modificadores: [
      { alvo: "ca.natural", tipo_bonus: "natural", formula: "min(5, 2 + floor((nivel.conjurador - 3) / 3))" },
    ],
  },
  heroism: {
    modo_ativacao: "toggle",
    modificadores: [
      { alvo: "ataque.todos", tipo_bonus: "moral", formula: "2" },
      { alvo: "tr.fortitude", tipo_bonus: "moral", formula: "2" },
      { alvo: "tr.reflexos", tipo_bonus: "moral", formula: "2" },
      { alvo: "tr.vontade", tipo_bonus: "moral", formula: "2" },
    ],
  },
  "improved initiative": {
    modo_ativacao: "passivo",
    modificadores: [{ alvo: "iniciativa", tipo_bonus: "sem_tipo", formula: "4" }],
  },
  "iron will": {
    modo_ativacao: "passivo",
    modificadores: [{ alvo: "tr.vontade", tipo_bonus: "sem_tipo", formula: "2" }],
  },
  "lightning reflexes": {
    modo_ativacao: "passivo",
    modificadores: [{ alvo: "tr.reflexos", tipo_bonus: "sem_tipo", formula: "2" }],
  },
  "great fortitude": {
    modo_ativacao: "passivo",
    modificadores: [{ alvo: "tr.fortitude", tipo_bonus: "sem_tipo", formula: "2" }],
  },
};

function normalizarChave(texto: string): string {
  return texto
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Pipeline unificado (exclusivo para regras do SRD 3.5):
 * 1) Se a regra NÃO for do SRD 3.5 (ex.: veio cadastrada/customizada na API),
 *    retorna os modificadores originais sem sobrescrever.
 * 2) Tenta Camada 2 (Overrides exatos para exceções famosas do SRD 3.5)
 * 3) Tenta Camada 1 (Parser Regex no texto em inglês do SRD 3.5)
 * 4) Caso não encontre bônus numéricos, retorna origem "manual" para Camada 3
 */
export function converterRegraSrd(entrada: {
  nome_en: string;
  descricao_en: string;
  escopo?: "srd" | "privado" | "campanha" | "global";
  modificadoresExistentes?: ModificadorExtraido[];
}): ResultadoConversaoSrd {
  // Garantia: nunca sobrescrever regras que não sejam SRD 3.5 ou que já tenham modificadores da API
  if (
    (entrada.escopo && entrada.escopo !== "srd") ||
    (Array.isArray(entrada.modificadoresExistentes) &&
      entrada.modificadoresExistentes.length > 0)
  ) {
    return {
      origem: "manual",
      modo_ativacao: "toggle",
      modificadores: entrada.modificadoresExistentes ?? [],
    };
  }

  const chave = normalizarChave(entrada.nome_en);
  const override = OVERRIDES_SRD_35[chave];

  if (override) {
    return {
      origem: "override",
      modo_ativacao: override.modo_ativacao,
      slider_min: override.slider_min,
      slider_max_formula: override.slider_max_formula,
      modificadores: override.modificadores,
    };
  }

  const viaRegex = extrairModificadoresPorRegex(entrada.descricao_en);
  if (viaRegex.length > 0) {
    return {
      origem: "regex",
      modo_ativacao: "toggle",
      modificadores: viaRegex,
    };
  }

  return {
    origem: "manual",
    modo_ativacao: "toggle",
    modificadores: [],
  };
}
