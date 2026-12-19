import type { PreRequisitoRegra, RegraSrdBasica } from "@/data/srdBasico";

/**
 * Talentos essenciais do SRD 3.5 com seus pré-requisitos oficiais
 * (mesclados com os talentos cadastrados em public.regras_compendio).
 */
export const TALENTOS_SRD_35: RegraSrdBasica[] = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    slug_canonico: "srd35:talento_iniciativa_aprimorada",
    tipo: "talento",
    nome_pt: "Iniciativa Aprimorada",
    nome_en: "Improved Initiative",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "+4 de bônus nos testes de Iniciativa.",
      pre_requisitos: [],
      modificadores: [{ alvo: "iniciativa", tipo_bonus: "sem_tipo", formula: "4" }],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000002",
    slug_canonico: "srd35:talento_vitalidade",
    tipo: "talento",
    nome_pt: "Vitalidade",
    nome_en: "Toughness",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "geral",
      descricao: "Concede +3 pontos de vida adicionais.",
      pre_requisitos: [],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000003",
    slug_canonico: "srd35:talento_vontade_de_ferro",
    tipo: "talento",
    nome_pt: "Vontade de Ferro",
    nome_en: "Iron Will",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "geral",
      descricao: "+2 de bônus nos testes de resistência de Vontade.",
      pre_requisitos: [],
      modificadores: [{ alvo: "tr.vontade", tipo_bonus: "sem_tipo", formula: "2" }],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000004",
    slug_canonico: "srd35:talento_reflexos_rapidos",
    tipo: "talento",
    nome_pt: "Reflexos Rápidos",
    nome_en: "Lightning Reflexes",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "geral",
      descricao: "+2 de bônus nos testes de resistência de Reflexos.",
      pre_requisitos: [],
      modificadores: [{ alvo: "tr.reflexos", tipo_bonus: "sem_tipo", formula: "2" }],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000005",
    slug_canonico: "srd35:talento_grande_fortitude",
    tipo: "talento",
    nome_pt: "Grande Fortitude",
    nome_en: "Great Fortitude",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "geral",
      descricao: "+2 de bônus nos testes de resistência de Fortitude.",
      pre_requisitos: [],
      modificadores: [{ alvo: "tr.fortitude", tipo_bonus: "sem_tipo", formula: "2" }],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000006",
    slug_canonico: "srd35:talento_ataque_poderoso",
    tipo: "talento",
    nome_pt: "Ataque Poderoso",
    nome_en: "Power Attack",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "Troca bônus de ataque corpo a corpo por dano adicional.",
      pre_requisitos: [{ tipo: "atributo", chave: "forca", minimo: 13 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000007",
    slug_canonico: "srd35:talento_trespassar",
    tipo: "talento",
    nome_pt: "Trespassar",
    nome_en: "Cleave",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "Ataque corpo a corpo extra ao derrubar um oponente.",
      pre_requisitos: [
        { tipo: "atributo", chave: "forca", minimo: 13 },
        { tipo: "talento", chave: "srd35:talento_ataque_poderoso", minimo: 1 },
      ],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000008",
    slug_canonico: "srd35:talento_foco_em_arma",
    tipo: "talento",
    nome_pt: "Foco em Arma",
    nome_en: "Weapon Focus",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "+1 nas jogadas de ataque com uma arma escolhida.",
      pre_requisitos: [{ tipo: "bba", minimo: 1 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000009",
    slug_canonico: "srd35:talento_acuidade_com_arma",
    tipo: "talento",
    nome_pt: "Acuidade com Arma",
    nome_en: "Weapon Finesse",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "Usa Destreza no lugar de Força em ataques com armas leves.",
      pre_requisitos: [{ tipo: "bba", minimo: 1 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000010",
    slug_canonico: "srd35:talento_esquiva",
    tipo: "talento",
    nome_pt: "Esquiva",
    nome_en: "Dodge",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "+1 de bônus de esquiva na CA contra um alvo escolhido.",
      pre_requisitos: [{ tipo: "atributo", chave: "destreza", minimo: 13 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000011",
    slug_canonico: "srd35:talento_mobilidade",
    tipo: "talento",
    nome_pt: "Mobilidade",
    nome_en: "Mobility",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "+4 de esquiva na CA contra ataques de oportunidade por movimento.",
      pre_requisitos: [
        { tipo: "atributo", chave: "destreza", minimo: 13 },
        { tipo: "talento", chave: "srd35:talento_esquiva", minimo: 1 },
      ],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000012",
    slug_canonico: "srd35:talento_especializacao_em_combate",
    tipo: "talento",
    nome_pt: "Especialização em Combate",
    nome_en: "Combat Expertise",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "Troca bônus de ataque por bônus de esquiva na CA (até 5).",
      pre_requisitos: [{ tipo: "atributo", chave: "inteligencia", minimo: 13 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000013",
    slug_canonico: "srd35:talento_combater_com_duas_armas",
    tipo: "talento",
    nome_pt: "Combater com Duas Armas",
    nome_en: "Two-Weapon Fighting",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "Reduz as penalidades ao lutar com duas armas.",
      pre_requisitos: [{ tipo: "atributo", chave: "destreza", minimo: 15 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000014",
    slug_canonico: "srd35:talento_tiro_certeiro",
    tipo: "talento",
    nome_pt: "Tiro Certeiro",
    nome_en: "Point Blank Shot",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "+1 em ataque e dano à distância contra alvos até 9m.",
      pre_requisitos: [],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000015",
    slug_canonico: "srd35:talento_tiro_preciso",
    tipo: "talento",
    nome_pt: "Tiro Preciso",
    nome_en: "Precise Shot",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "Ignora a penalidade de -4 ao atirar em alvos em combate corpo a corpo.",
      pre_requisitos: [
        { tipo: "talento", chave: "srd35:talento_tiro_certeiro", minimo: 1 },
      ],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000016",
    slug_canonico: "srd35:talento_tiro_rapido",
    tipo: "talento",
    nome_pt: "Tiro Rápido",
    nome_en: "Rapid Shot",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "guerreiro",
      descricao: "Um ataque à distância extra por rodada com -2 em todos os ataques.",
      pre_requisitos: [
        { tipo: "atributo", chave: "destreza", minimo: 13 },
        { tipo: "talento", chave: "srd35:talento_tiro_certeiro", minimo: 1 },
      ],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000017",
    slug_canonico: "srd35:talento_magias_em_combate",
    tipo: "talento",
    nome_pt: "Magias em Combate",
    nome_en: "Combat Casting",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "geral",
      descricao: "+4 em testes de Concentração para conjurar na defensiva.",
      pre_requisitos: [{ tipo: "conjuracao", minimo: 1 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000018",
    slug_canonico: "srd35:talento_foco_em_magia",
    tipo: "talento",
    nome_pt: "Foco em Magia",
    nome_en: "Spell Focus",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "geral",
      descricao: "+1 na CD dos testes de resistência de uma escola de magia.",
      pre_requisitos: [{ tipo: "conjuracao", minimo: 1 }],
      modificadores: [],
    },
  },
  {
    id: "40000000-0000-4000-8000-000000000019",
    slug_canonico: "srd35:talento_estender_magia",
    tipo: "talento",
    nome_pt: "Estender Magia",
    nome_en: "Extend Spell",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      categoria: "metamagia",
      descricao: "Dobra a duração da magia (+1 círculo).",
      pre_requisitos: [{ tipo: "conjuracao", minimo: 1 }],
      modificadores: [],
    },
  },
];

export interface ContextoValidacaoTalento {
  nivelPersonagem: number;
  bba: number;
  atributosTotais: Record<string, number>;
  graduacoes: Record<string, number>;
  talentosEscolhidosSlugs: Set<string>;
  talentosEscolhidosNomes: Set<string>;
  ehConjurador: boolean;
}

const SIGLAS_ATRIBUTO: Record<string, string> = {
  forca: "FOR",
  destreza: "DES",
  constituicao: "CON",
  inteligencia: "INT",
  sabedoria: "SAB",
  carisma: "CAR",
};

export function validarPreRequisitosTalento(
  preRequisitos: PreRequisitoRegra[] | undefined,
  ctx: ContextoValidacaoTalento,
  catalogoTalentos: RegraSrdBasica[] = []
): { atendido: boolean; faltando: string[] } {
  if (!Array.isArray(preRequisitos) || preRequisitos.length === 0) {
    return { atendido: true, faltando: [] };
  }

  const faltando: string[] = [];

  for (const req of preRequisitos) {
    const minimo = req.minimo ?? 1;

    if (req.tipo === "bba") {
      if (ctx.bba < minimo) {
        faltando.push(`BBA +${minimo}`);
      }
    } else if (req.tipo === "atributo" && req.chave) {
      const val = ctx.atributosTotais[req.chave] ?? 0;
      if (val < minimo) {
        const sigla = SIGLAS_ATRIBUTO[req.chave] ?? req.chave.toUpperCase();
        faltando.push(`${sigla} ${minimo}`);
      }
    } else if (req.tipo === "pericia" && req.chave) {
      const grad = ctx.graduacoes[req.chave] ?? 0;
      if (grad < minimo) {
        faltando.push(`${req.chave} ${minimo} grad.`);
      }
    } else if (req.tipo === "talento" && req.chave) {
      const chaveNorm = req.chave.toLowerCase();
      const tem =
        ctx.talentosEscolhidosSlugs.has(chaveNorm) ||
        ctx.talentosEscolhidosNomes.has(chaveNorm);
      if (!tem) {
        const ref = catalogoTalentos.find(
          (t) =>
            t.slug_canonico.toLowerCase() === chaveNorm ||
            t.nome_pt.toLowerCase() === chaveNorm
        );
        faltando.push(ref ? ref.nome_pt : req.chave);
      }
    } else if (req.tipo === "conjuracao") {
      if (!ctx.ehConjurador) {
        faltando.push("Conjurador");
      }
    } else if (req.tipo === "nivel_classe") {
      if (ctx.nivelPersonagem < minimo) {
        faltando.push(`Nível ${minimo}`);
      }
    }
  }

  return { atendido: faltando.length === 0, faltando };
}

/**
 * Calcula quantos talentos bônus a classe concede no 1º nível no D&D 3.5.
 */
export function calcularTalentosBonusClasseNivel1(
  classe?: RegraSrdBasica
): number {
  if (!classe) return 0;
  if (typeof classe.regra_json?.talentos_bonus_nivel_1 === "number") {
    return classe.regra_json.talentos_bonus_nivel_1;
  }

  const norm = `${classe.nome_pt} ${classe.slug_canonico}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (norm.includes("guerreiro") || norm.includes("fighter")) return 1;
  if (norm.includes("monge") || norm.includes("monk")) return 1;
  return 0;
}
