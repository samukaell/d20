import type { RegraSrdBasica } from "@/data/srdBasico";

export interface LimitesMagiaClasse {
  tipoSelecao: "preparadas" | "conhecidas";
  rotulo: string;
  circuloMaximo: number;
  limitesPorCirculo: Record<number, number>;
}

/**
 * Bônus de espaços de magia por dia devido a atributo alto (D&D 3.5).
 * Círculo 0 nunca recebe espaço bônus.
 */
export function calcularBonusEspacosAtributo(
  circulo: number,
  modAtributo: number
): number {
  if (circulo <= 0 || modAtributo < circulo) return 0;
  return Math.floor((modAtributo - circulo) / 4) + 1;
}

// Tabelas oficiais D&D 3.5 (níveis 1 a 20)
const TABELA_FEITICEIRO_CONHECIDAS: Record<number, Record<number, number>> = {
  1: { 0: 4, 1: 2 },
  2: { 0: 5, 1: 2 },
  3: { 0: 5, 1: 3 },
  4: { 0: 6, 1: 3, 2: 1 },
  5: { 0: 6, 1: 4, 2: 2 },
  6: { 0: 7, 1: 4, 2: 2, 3: 1 },
  7: { 0: 7, 1: 5, 2: 3, 3: 2 },
  8: { 0: 8, 1: 5, 2: 3, 3: 2, 4: 1 },
  9: { 0: 8, 1: 5, 2: 4, 3: 3, 4: 2 },
  10: { 0: 9, 1: 5, 2: 4, 3: 3, 4: 2, 5: 1 },
  11: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 3, 5: 2 },
  12: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 3, 5: 2, 6: 1 },
  13: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 3, 6: 2 },
  14: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 3, 6: 2, 7: 1 },
  15: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 4, 6: 3, 7: 2 },
  16: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 4, 6: 3, 7: 2, 8: 1 },
  17: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 4, 6: 3, 7: 3, 8: 2 },
  18: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 4, 6: 3, 7: 3, 8: 2, 9: 1 },
  19: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 4, 6: 3, 7: 3, 8: 3, 9: 2 },
  20: { 0: 9, 1: 5, 2: 5, 3: 4, 4: 4, 5: 4, 6: 3, 7: 3, 8: 3, 9: 3 },
};

const TABELA_BARDO_CONHECIDAS: Record<number, Record<number, number>> = {
  1: { 0: 4 },
  2: { 0: 5, 1: 2 },
  3: { 0: 6, 1: 3 },
  4: { 0: 6, 1: 3, 2: 2 },
  5: { 0: 6, 1: 4, 2: 3 },
  6: { 0: 6, 1: 4, 2: 3 },
  7: { 0: 6, 1: 4, 2: 4, 3: 2 },
  8: { 0: 6, 1: 4, 2: 4, 3: 3 },
  9: { 0: 6, 1: 4, 2: 4, 3: 3 },
  10: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 2 },
  11: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 3 },
  12: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 3 },
  13: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 2 },
  14: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 3 },
  15: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 3 },
  16: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 2 },
  17: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 3 },
  18: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 3 },
  19: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4 },
  20: { 0: 6, 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4 },
};

const TABELA_DIVINO_PREPARADAS: Record<number, Record<number, number>> = {
  1: { 0: 3, 1: 1 },
  2: { 0: 4, 1: 2 },
  3: { 0: 4, 1: 2, 2: 1 },
  4: { 0: 5, 1: 3, 2: 2 },
  5: { 0: 5, 1: 3, 2: 2, 3: 1 },
  6: { 0: 5, 1: 3, 2: 3, 3: 2 },
  7: { 0: 6, 1: 4, 2: 3, 3: 2, 4: 1 },
  8: { 0: 6, 1: 4, 2: 3, 3: 3, 4: 2 },
  9: { 0: 6, 1: 4, 2: 4, 3: 3, 4: 2, 5: 1 },
  10: { 0: 6, 1: 4, 2: 4, 3: 3, 4: 3, 5: 2 },
  11: { 0: 6, 1: 5, 2: 4, 3: 4, 4: 3, 5: 2, 6: 1 },
  12: { 0: 6, 1: 5, 2: 4, 3: 4, 4: 3, 5: 3, 6: 2 },
  13: { 0: 6, 1: 5, 2: 5, 3: 4, 4: 4, 5: 3, 6: 2, 7: 1 },
  14: { 0: 6, 1: 5, 2: 5, 3: 4, 4: 4, 5: 3, 6: 3, 7: 2 },
  15: { 0: 6, 1: 5, 2: 5, 3: 5, 4: 4, 5: 4, 6: 3, 7: 2, 8: 1 },
  16: { 0: 6, 1: 5, 2: 5, 3: 5, 4: 4, 5: 4, 6: 3, 7: 3, 8: 2 },
  17: { 0: 6, 1: 5, 2: 5, 3: 5, 4: 5, 5: 4, 6: 4, 7: 3, 8: 2, 9: 1 },
  18: { 0: 6, 1: 5, 2: 5, 3: 5, 4: 5, 5: 4, 6: 4, 7: 3, 8: 3, 9: 2 },
  19: { 0: 6, 1: 5, 2: 5, 3: 5, 4: 5, 5: 5, 6: 4, 7: 4, 8: 3, 9: 3 },
  20: { 0: 6, 1: 5, 2: 5, 3: 5, 4: 5, 5: 5, 6: 4, 7: 4, 8: 4, 9: 4 },
};

/**
 * Calcula o limite de magias selecionáveis por círculo (0..9)
 * respeitando a classe (preparadas para Clérigo/Druida/Paladino/Ranger,
 * conhecidas para Mago/Feiticeiro/Bardo), o nível na classe e o atributo de conjuração.
 */
export function calcularLimitesMagia(
  classe: RegraSrdBasica,
  nivelNaClasse: number,
  valorAtributoConjuracao: number
): LimitesMagiaClasse {
  const nivel = Math.min(20, Math.max(1, nivelNaClasse));
  const modAtrib = Math.floor((valorAtributoConjuracao - 10) / 2);

  const norm = `${classe.nome_pt} ${classe.nome_en} ${classe.slug_canonico}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const limites: Record<number, number> = {};

  // Feiticeiro — Conhecidas
  if (norm.includes("feiticeiro") || norm.includes("sorcerer")) {
    const base = TABELA_FEITICEIRO_CONHECIDAS[nivel] ?? { 0: 4, 1: 2 };
    for (const [cStr, qtd] of Object.entries(base)) {
      const c = Number(cStr);
      if (valorAtributoConjuracao >= 10 + c) limites[c] = qtd;
    }
    const circulos = Object.keys(limites).map(Number);
    return {
      tipoSelecao: "conhecidas",
      rotulo: "Magias Conhecidas (Feiticeiro)",
      circuloMaximo: circulos.length ? Math.max(...circulos) : 0,
      limitesPorCirculo: limites,
    };
  }

  // Bardo — Conhecidas
  if (norm.includes("bardo") || norm.includes("bard")) {
    const base = TABELA_BARDO_CONHECIDAS[nivel] ?? { 0: 4 };
    for (const [cStr, qtd] of Object.entries(base)) {
      const c = Number(cStr);
      if (valorAtributoConjuracao >= 10 + c) limites[c] = qtd;
    }
    const circulos = Object.keys(limites).map(Number);
    return {
      tipoSelecao: "conhecidas",
      rotulo: "Magias Conhecidas (Bardo)",
      circuloMaximo: circulos.length ? Math.max(...circulos) : 0,
      limitesPorCirculo: limites,
    };
  }

  // Mago — Conhecidas no Grimório (Nv 1: todos truques + 3+INT de 1º; +2 por nível acima do 1º)
  if (norm.includes("mago") || norm.includes("wizard")) {
    const circMax = Math.min(9, Math.ceil(nivel / 2));
    if (valorAtributoConjuracao >= 10) limites[0] = 20;
    if (valorAtributoConjuracao >= 11) {
      limites[1] = 3 + Math.max(0, modAtrib);
    }
    for (let c = 2; c <= circMax; c++) {
      if (valorAtributoConjuracao >= 10 + c) {
        // 2 magias novas a cada nível em que o círculo está acessível
        limites[c] = 2 * Math.max(1, nivel - (c * 2 - 2));
      }
    }
    const circulos = Object.keys(limites).map(Number);
    return {
      tipoSelecao: "conhecidas",
      rotulo: "Magias Conhecidas no Grimório (Mago)",
      circuloMaximo: circulos.length ? Math.max(...circulos) : 0,
      limitesPorCirculo: limites,
    };
  }

  // Paladino / Ranger — Preparadas (a partir do nível 4)
  if (norm.includes("paladino") || norm.includes("paladin") || norm.includes("ranger")) {
    if (nivel >= 4) {
      const circMax = Math.min(4, Math.floor((nivel - 1) / 3));
      for (let c = 1; c <= circMax; c++) {
        if (valorAtributoConjuracao >= 10 + c) {
          const base = nivel >= c * 3 + 3 ? 1 : 0;
          const total = base + calcularBonusEspacosAtributo(c, modAtrib);
          if (total > 0) limites[c] = total;
        }
      }
    }
    const circulos = Object.keys(limites).map(Number);
    return {
      tipoSelecao: "preparadas",
      rotulo: `Magias Preparadas (${classe.nome_pt})`,
      circuloMaximo: circulos.length ? Math.max(...circulos) : 0,
      limitesPorCirculo: limites,
    };
  }

  // Clérigo / Druida / demais conjuradores preparadores — Preparadas (Base + Bônus de Atributo)
  const baseDiv = TABELA_DIVINO_PREPARADAS[nivel] ?? { 0: 3, 1: 1 };
  for (const [cStr, qtd] of Object.entries(baseDiv)) {
    const c = Number(cStr);
    if (valorAtributoConjuracao >= 10 + c) {
      limites[c] = qtd + calcularBonusEspacosAtributo(c, modAtrib);
    }
  }
  const circulos = Object.keys(limites).map(Number);
  return {
    tipoSelecao: "preparadas",
    rotulo: `Magias Preparadas (${classe.nome_pt})`,
    circuloMaximo: circulos.length ? Math.max(...circulos) : 0,
    limitesPorCirculo: limites,
  };
}
