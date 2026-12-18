export type ChaveAtributoPericia =
  | "forca"
  | "destreza"
  | "constituicao"
  | "inteligencia"
  | "sabedoria"
  | "carisma";

export interface PericiaBase {
  id: string;
  nome: string;
  atributo: ChaveAtributoPericia;
  penalidadeArmadura: boolean;
  apenasTreinada: boolean;
}

/**
 * Lista oficial completa de perícias do D&D 3.5 (SRD 3.5).
 */
export const PERICIAS_SRD_35: PericiaBase[] = [
  { id: "abrir_fechaduras", nome: "Abrir Fechaduras", atributo: "destreza", penalidadeArmadura: false, apenasTreinada: true },
  { id: "acrobacia", nome: "Acrobacia", atributo: "destreza", penalidadeArmadura: true, apenasTreinada: true },
  { id: "adestrar_animais", nome: "Adestrar Animais", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: true },
  { id: "arte_da_fuga", nome: "Arte da Fuga", atributo: "destreza", penalidadeArmadura: true, apenasTreinada: false },
  { id: "atuacao", nome: "Atuação", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: false },
  { id: "avaliacao", nome: "Avaliação", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: false },
  { id: "blefar", nome: "Blefar", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: false },
  { id: "cavalgar", nome: "Cavalgar", atributo: "destreza", penalidadeArmadura: false, apenasTreinada: false },
  { id: "concentracao", nome: "Concentração", atributo: "constituicao", penalidadeArmadura: false, apenasTreinada: false },
  { id: "conhecimento_arcano", nome: "Conhecimento (Arcano)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_arquitetura", nome: "Conhecimento (Arquitetura e Eng.)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_geografia", nome: "Conhecimento (Geografia)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_historia", nome: "Conhecimento (História)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_local", nome: "Conhecimento (Local)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_masmorras", nome: "Conhecimento (Masmorras)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_natureza", nome: "Conhecimento (Natureza)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_nobreza", nome: "Conhecimento (Nobreza e Realeza)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_planos", nome: "Conhecimento (Planos)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "conhecimento_religiao", nome: "Conhecimento (Religião)", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "cura", nome: "Cura", atributo: "sabedoria", penalidadeArmadura: false, apenasTreinada: false },
  { id: "decifrar_escrita", nome: "Decifrar Escrita", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "diplomacia", nome: "Diplomacia", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: false },
  { id: "disfarces", nome: "Disfarces", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: false },
  { id: "equilibrio", nome: "Equilíbrio", atributo: "destreza", penalidadeArmadura: true, apenasTreinada: false },
  { id: "escalar", nome: "Escalar", atributo: "forca", penalidadeArmadura: true, apenasTreinada: false },
  { id: "esconder_se", nome: "Esconder-se", atributo: "destreza", penalidadeArmadura: true, apenasTreinada: false },
  { id: "falsificacao", nome: "Falsificação", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: false },
  { id: "furtividade", nome: "Furtividade", atributo: "destreza", penalidadeArmadura: true, apenasTreinada: false },
  { id: "identificar_magia", nome: "Identificar Magia", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "intimidacao", nome: "Intimidação", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: false },
  { id: "natacao", nome: "Natação", atributo: "forca", penalidadeArmadura: true, apenasTreinada: false },
  { id: "observar", nome: "Observar", atributo: "sabedoria", penalidadeArmadura: false, apenasTreinada: false },
  { id: "obter_informacao", nome: "Obter Informação", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: false },
  { id: "oficios", nome: "Ofícios", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: false },
  { id: "operar_mecanismo", nome: "Operar Mecanismo", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: true },
  { id: "ouvir", nome: "Ouvir", atributo: "sabedoria", penalidadeArmadura: false, apenasTreinada: false },
  { id: "prestidigitacao", nome: "Prestidigitação", atributo: "destreza", penalidadeArmadura: true, apenasTreinada: true },
  { id: "procurar", nome: "Procurar", atributo: "inteligencia", penalidadeArmadura: false, apenasTreinada: false },
  { id: "profissao", nome: "Profissão", atributo: "sabedoria", penalidadeArmadura: false, apenasTreinada: true },
  { id: "saltar", nome: "Saltar", atributo: "forca", penalidadeArmadura: true, apenasTreinada: false },
  { id: "sentir_motivacao", nome: "Sentir Motivação", atributo: "sabedoria", penalidadeArmadura: false, apenasTreinada: false },
  { id: "sobrevivencia", nome: "Sobrevivência", atributo: "sabedoria", penalidadeArmadura: false, apenasTreinada: false },
  { id: "usar_cordas", nome: "Usar Cordas", atributo: "destreza", penalidadeArmadura: false, apenasTreinada: false },
  { id: "usar_instrumento_magico", nome: "Usar Instrumento Mágico", atributo: "carisma", penalidadeArmadura: false, apenasTreinada: true },
];

const TODOS_CONHECIMENTOS = [
  "conhecimento_arcano",
  "conhecimento_arquitetura",
  "conhecimento_geografia",
  "conhecimento_historia",
  "conhecimento_local",
  "conhecimento_masmorras",
  "conhecimento_natureza",
  "conhecimento_nobreza",
  "conhecimento_planos",
  "conhecimento_religiao",
];

/**
 * Perícias de classe padrão do SRD 3.5, usado como referência
 * quando a classe no banco não informar regra_json.pericias_de_classe.
 */
export const PERICIAS_CLASSE_SRD: Record<string, string[]> = {
  barbaro: ["adestrar_animais", "cavalgar", "escalar", "intimidacao", "natacao", "oficios", "ouvir", "saltar", "sobrevivencia"],
  bardo: ["acrobacia", "arte_da_fuga", "atuacao", "avaliacao", "blefar", "concentracao", ...TODOS_CONHECIMENTOS, "decifrar_escrita", "diplomacia", "disfarces", "equilibrio", "escalar", "esconder_se", "furtividade", "identificar_magia", "natacao", "obter_informacao", "oficios", "ouvir", "prestidigitacao", "profissao", "saltar", "sentir_motivacao", "usar_instrumento_magico"],
  clerigo: ["concentracao", "conhecimento_arcano", "conhecimento_historia", "conhecimento_planos", "conhecimento_religiao", "cura", "diplomacia", "identificar_magia", "oficios", "profissao"],
  druida: ["adestrar_animais", "cavalgar", "concentracao", "conhecimento_natureza", "cura", "diplomacia", "identificar_magia", "natacao", "observar", "oficios", "ouvir", "profissao", "sobrevivencia"],
  feiticeiro: ["blefar", "concentracao", "conhecimento_arcano", "identificar_magia", "oficios", "profissao"],
  guerreiro: ["adestrar_animais", "cavalgar", "escalar", "intimidacao", "natacao", "oficios", "saltar"],
  ladino: ["abrir_fechaduras", "acrobacia", "arte_da_fuga", "atuacao", "avaliacao", "blefar", "conhecimento_local", "decifrar_escrita", "diplomacia", "disfarces", "equilibrio", "escalar", "esconder_se", "falsificacao", "furtividade", "intimidacao", "natacao", "observar", "obter_informacao", "oficios", "operar_mecanismo", "ouvir", "prestidigitacao", "procurar", "profissao", "saltar", "sentir_motivacao", "usar_cordas", "usar_instrumento_magico"],
  mago: ["concentracao", ...TODOS_CONHECIMENTOS, "decifrar_escrita", "identificar_magia", "oficios", "profissao"],
  monge: ["acrobacia", "arte_da_fuga", "atuacao", "concentracao", "conhecimento_arcano", "conhecimento_religiao", "diplomacia", "equilibrio", "escalar", "esconder_se", "furtividade", "natacao", "observar", "oficios", "ouvir", "profissao", "saltar", "sentir_motivacao"],
  paladino: ["adestrar_animais", "cavalgar", "concentracao", "conhecimento_nobreza", "conhecimento_religiao", "cura", "diplomacia", "oficios", "profissao", "sentir_motivacao"],
  ranger: ["adestrar_animais", "cavalgar", "concentracao", "conhecimento_geografia", "conhecimento_masmorras", "conhecimento_natureza", "cura", "escalar", "esconder_se", "furtividade", "natacao", "observar", "oficios", "ouvir", "procurar", "profissao", "saltar", "sobrevivencia", "usar_cordas"],
};

export function obterPericiasDeClasse(
  nomeClassePt?: string,
  slugCanonico?: string,
  periciasNoJson?: string[]
): Set<string> {
  if (Array.isArray(periciasNoJson) && periciasNoJson.length > 0) {
    return new Set(periciasNoJson);
  }

  const normalizar = (txt: string) =>
    txt
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const candidatos = [
    slugCanonico ? normalizar(slugCanonico) : "",
    nomeClassePt ? normalizar(nomeClassePt) : "",
  ];

  for (const chave of Object.keys(PERICIAS_CLASSE_SRD)) {
    if (candidatos.some((c) => c.includes(chave))) {
      return new Set(PERICIAS_CLASSE_SRD[chave]);
    }
  }

  return new Set();
}
