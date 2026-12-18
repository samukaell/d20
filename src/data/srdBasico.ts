export interface ModificadorSrd {
  alvo: string;
  tipo_bonus: string;
  formula: string;
}

export interface PreRequisitoRegra {
  tipo: "bba" | "atributo" | "pericia" | "talento" | "nivel_classe" | "conjuracao";
  chave?: string;
  minimo?: number;
}

export interface RegraSrdBasica {
  id: string;
  slug_canonico: string;
  tipo: "raca" | "classe" | "magia" | "talento" | "item";
  nome_pt: string;
  nome_en: string;
  livro_origem: string;
  escopo: "srd" | "privado" | "campanha" | "global";
  regra_json: {
    descricao?: string;
    categoria?: string;
    subtipo?: string;
    slot?: string;
    pre_requisitos?: PreRequisitoRegra[];
    // Armadura / Escudo
    bonus_ca?: number;
    destreza_max?: number | null;
    destreza_maxima?: number | null;
    penalidade_armadura?: number;
    falha_arcana?: number;
    chance_falha_arcana?: number;
    reduz_deslocamento?: boolean;
    preco_po?: number;
    preco?: number;
    // Raça
    tamanho?:
      | "miudo"
      | "diminuto"
      | "minimo"
      | "pequeno"
      | "medio"
      | "grande"
      | "enorme"
      | "imensuravel"
      | "colossal";
    deslocamento_metros?: number;
    talento_extra_nivel_1?: boolean;
    pontos_pericia_extra_nivel_1?: number;
    pontos_pericia_extra_por_nivel?: number;
    // Classe
    dado_vida?: number;
    taxa_bba?: 1.0 | 0.75 | 0.5;
    tr_fortitude?: "bom" | "ruim";
    tr_reflexos?: "bom" | "ruim";
    tr_vontade?: "bom" | "ruim";
    pontos_pericia_por_nivel?: number;
    pericias_de_classe?: string[];
    atributo_conjuracao?: "inteligencia" | "sabedoria" | "carisma";
    nivel_conjurador_inicio?: number;
    talentos_bonus_nivel_1?: number;
    // Magia
    circulo?: number;
    escola?: string;
    classes?: string[];
    circulo_por_classe?: Record<string, number>;
    modificadores: ModificadorSrd[];
  };
}

export const RACAS_SRD_BASICAS: RegraSrdBasica[] = [
  {
    id: "10000000-0000-4000-8000-000000000001",
    slug_canonico: "srd35:raca_humano",
    tipo: "raca",
    nome_pt: "Humano",
    nome_en: "Human",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      descricao: "+1 talento extra no 1º nível, +4 pontos de perícia no 1º nível (+1/nível).",
      tamanho: "medio",
      deslocamento_metros: 9,
      talento_extra_nivel_1: true,
      pontos_pericia_extra_nivel_1: 4,
      pontos_pericia_extra_por_nivel: 1,
      modificadores: [],
    },
  },
  {
    id: "10000000-0000-4000-8000-000000000002",
    slug_canonico: "srd35:raca_elfo",
    tipo: "raca",
    nome_pt: "Elfo",
    nome_en: "Elf",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      descricao: "+2 Destreza, -2 Constituição. Visão na penumbra e imunidade a sono.",
      tamanho: "medio",
      deslocamento_metros: 9,
      modificadores: [
        { alvo: "atributo.destreza", tipo_bonus: "sem_tipo", formula: "2" },
        { alvo: "atributo.constituicao", tipo_bonus: "sem_tipo", formula: "-2" },
      ],
    },
  },
  {
    id: "10000000-0000-4000-8000-000000000003",
    slug_canonico: "srd35:raca_anao",
    tipo: "raca",
    nome_pt: "Anão",
    nome_en: "Dwarf",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      descricao: "+2 Constituição, -2 Carisma. Visão no escuro 18m e estabilidade.",
      tamanho: "medio",
      deslocamento_metros: 6,
      modificadores: [
        { alvo: "atributo.constituicao", tipo_bonus: "sem_tipo", formula: "2" },
        { alvo: "atributo.carisma", tipo_bonus: "sem_tipo", formula: "-2" },
      ],
    },
  },
  {
    id: "10000000-0000-4000-8000-000000000004",
    slug_canonico: "srd35:raca_halfling",
    tipo: "raca",
    nome_pt: "Halfling",
    nome_en: "Halfling",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      descricao: "+2 Destreza, -2 Força. Tamanho Pequeno e +1 em todos os TRs.",
      tamanho: "pequeno",
      deslocamento_metros: 6,
      modificadores: [
        { alvo: "atributo.destreza", tipo_bonus: "sem_tipo", formula: "2" },
        { alvo: "atributo.forca", tipo_bonus: "sem_tipo", formula: "-2" },
      ],
    },
  },
  {
    id: "10000000-0000-4000-8000-000000000005",
    slug_canonico: "srd35:raca_gnomo",
    tipo: "raca",
    nome_pt: "Gnomo",
    nome_en: "Gnome",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      descricao: "+2 Constituição, -2 Força. Tamanho Pequeno e afinidade com ilusões.",
      tamanho: "pequeno",
      deslocamento_metros: 6,
      modificadores: [
        { alvo: "atributo.constituicao", tipo_bonus: "sem_tipo", formula: "2" },
        { alvo: "atributo.forca", tipo_bonus: "sem_tipo", formula: "-2" },
      ],
    },
  },
  {
    id: "10000000-0000-4000-8000-000000000006",
    slug_canonico: "srd35:raca_meio_elfo",
    tipo: "raca",
    nome_pt: "Meio-Elfo",
    nome_en: "Half-Elf",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      descricao: "Visão na penumbra, sangue élfico e bônus em perícias sociais.",
      tamanho: "medio",
      deslocamento_metros: 9,
      modificadores: [],
    },
  },
  {
    id: "10000000-0000-4000-8000-000000000007",
    slug_canonico: "srd35:raca_meio_orc",
    tipo: "raca",
    nome_pt: "Meio-Orc",
    nome_en: "Half-Orc",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      descricao: "+2 Força, -2 Inteligência, -2 Carisma. Visão no escuro 18m.",
      tamanho: "medio",
      deslocamento_metros: 9,
      modificadores: [
        { alvo: "atributo.forca", tipo_bonus: "sem_tipo", formula: "2" },
        { alvo: "atributo.inteligencia", tipo_bonus: "sem_tipo", formula: "-2" },
        { alvo: "atributo.carisma", tipo_bonus: "sem_tipo", formula: "-2" },
      ],
    },
  },
];

export const CLASSES_SRD_BASICAS: RegraSrdBasica[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    slug_canonico: "srd35:classe_guerreiro",
    tipo: "classe",
    nome_pt: "Guerreiro",
    nome_en: "Fighter",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 10,
      taxa_bba: 1.0,
      tr_fortitude: "bom",
      tr_reflexos: "ruim",
      tr_vontade: "ruim",
      pontos_pericia_por_nivel: 2,
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000002",
    slug_canonico: "srd35:classe_barbaro",
    tipo: "classe",
    nome_pt: "Bárbaro",
    nome_en: "Barbarian",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 12,
      taxa_bba: 1.0,
      tr_fortitude: "bom",
      tr_reflexos: "ruim",
      tr_vontade: "ruim",
      pontos_pericia_por_nivel: 4,
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000003",
    slug_canonico: "srd35:classe_mago",
    tipo: "classe",
    nome_pt: "Mago",
    nome_en: "Wizard",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 4,
      taxa_bba: 0.5,
      tr_fortitude: "ruim",
      tr_reflexos: "ruim",
      tr_vontade: "bom",
      pontos_pericia_por_nivel: 2,
      atributo_conjuracao: "inteligencia",
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000004",
    slug_canonico: "srd35:classe_clerigo",
    tipo: "classe",
    nome_pt: "Clérigo",
    nome_en: "Cleric",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 8,
      taxa_bba: 0.75,
      tr_fortitude: "bom",
      tr_reflexos: "ruim",
      tr_vontade: "bom",
      pontos_pericia_por_nivel: 2,
      atributo_conjuracao: "sabedoria",
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000005",
    slug_canonico: "srd35:classe_ladino",
    tipo: "classe",
    nome_pt: "Ladino",
    nome_en: "Rogue",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 6,
      taxa_bba: 0.75,
      tr_fortitude: "ruim",
      tr_reflexos: "bom",
      tr_vontade: "ruim",
      pontos_pericia_por_nivel: 8,
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000006",
    slug_canonico: "srd35:classe_paladino",
    tipo: "classe",
    nome_pt: "Paladino",
    nome_en: "Paladin",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 10,
      taxa_bba: 1.0,
      tr_fortitude: "bom",
      tr_reflexos: "ruim",
      tr_vontade: "ruim",
      pontos_pericia_por_nivel: 2,
      atributo_conjuracao: "sabedoria",
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000007",
    slug_canonico: "srd35:classe_ranger",
    tipo: "classe",
    nome_pt: "Ranger",
    nome_en: "Ranger",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 8,
      taxa_bba: 1.0,
      tr_fortitude: "bom",
      tr_reflexos: "bom",
      tr_vontade: "ruim",
      pontos_pericia_por_nivel: 6,
      atributo_conjuracao: "sabedoria",
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000008",
    slug_canonico: "srd35:classe_feiticeiro",
    tipo: "classe",
    nome_pt: "Feiticeiro",
    nome_en: "Sorcerer",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 4,
      taxa_bba: 0.5,
      tr_fortitude: "ruim",
      tr_reflexos: "ruim",
      tr_vontade: "bom",
      pontos_pericia_por_nivel: 2,
      atributo_conjuracao: "carisma",
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000009",
    slug_canonico: "srd35:classe_bardo",
    tipo: "classe",
    nome_pt: "Bardo",
    nome_en: "Bard",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 6,
      taxa_bba: 0.75,
      tr_fortitude: "ruim",
      tr_reflexos: "bom",
      tr_vontade: "bom",
      pontos_pericia_por_nivel: 6,
      atributo_conjuracao: "carisma",
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000010",
    slug_canonico: "srd35:classe_druida",
    tipo: "classe",
    nome_pt: "Druida",
    nome_en: "Druid",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 8,
      taxa_bba: 0.75,
      tr_fortitude: "bom",
      tr_reflexos: "ruim",
      tr_vontade: "bom",
      pontos_pericia_por_nivel: 4,
      atributo_conjuracao: "sabedoria",
      modificadores: [],
    },
  },
  {
    id: "20000000-0000-4000-8000-000000000011",
    slug_canonico: "srd35:classe_monge",
    tipo: "classe",
    nome_pt: "Monge",
    nome_en: "Monk",
    livro_origem: "SRD 3.5",
    escopo: "srd",
    regra_json: {
      dado_vida: 8,
      taxa_bba: 0.75,
      tr_fortitude: "bom",
      tr_reflexos: "bom",
      tr_vontade: "bom",
      pontos_pericia_por_nivel: 4,
      modificadores: [],
    },
  },
];
