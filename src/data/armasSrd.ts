export interface ArmaSrd {
  id: string;
  nome: string;
  categoria: "simples" | "marcial" | "exotica";
  tipo: "corpo_a_corpo" | "distancia";
  empunhadura: "leve" | "uma_mao" | "duas_maos" | "distancia";
  dado_dano: string;
  critico: string;
  tipo_dano: string;
  preco_po?: number;
}

/**
 * Preço oficial em PO (Peças de Ouro) das armas do SRD 3.5.
 */
export const PRECO_ARMAS_SRD_PO: Record<string, number> = {
  manopla: 2,
  ataque_desarmado: 0,
  adaga: 2,
  adaga_de_soco: 2,
  manopla_com_cravos: 5,
  maca_leve: 5,
  foice_curta: 6,
  clava: 0,
  maca_pesada: 12,
  maca_estrela: 8,
  lanca_curta: 1,
  lanca_longa: 5,
  bordao: 0,
  lanca: 2,
  besta_pesada: 50,
  besta_leve: 35,
  dardo: 0.5,
  azagaia: 1,
  funda: 0,
  machadinha_arremesso: 8,
  martelo_leve: 1,
  machadinha: 6,
  kukri: 8,
  picareta_leve: 4,
  porrete: 1,
  espada_curta: 10,
  machado_de_batalha: 10,
  mangual_leve: 8,
  espada_longa: 15,
  picareta_pesada: 8,
  sabre: 20,
  cimitarra: 15,
  tridente: 15,
  martelo_de_guerra: 12,
  alfange: 75,
  glaive: 8,
  machado_grande: 20,
  clava_grande: 5,
  mangual_pesado: 15,
  espada_larga: 50,
  guisarme: 9,
  alabarda: 10,
  lanca_de_justa: 10,
  ranseur: 10,
  foice_longa: 18,
  arco_longo: 75,
  arco_longo_composto: 100,
  arco_curto: 30,
  arco_curto_composto: 75,
  kama: 2,
  nunchaku: 2,
  sai: 1,
  siangham: 3,
  espada_bastarda: 35,
  machado_de_guerra_anao: 30,
  chicote: 1,
  machado_duplo_orc: 60,
  corrente_com_cravos: 25,
  mangual_atroz: 90,
  martelo_gnomo_com_gancho: 20,
  espada_de_duas_laminas: 100,
  urgrosh_anao: 50,
  boleadeira: 5,
  besta_de_mao: 100,
  besta_de_repeticao_pesada: 400,
  besta_de_repeticao_leve: 250,
  rede: 20,
  shuriken: 1,
};

export function obterPrecoArmaPo(armaId: string): number {
  return PRECO_ARMAS_SRD_PO[armaId] ?? 0;
}

/**
 * Lista completa das armas do Livro do Jogador / SRD 3.5 (Tamanho Médio).
 */
export const ARMAS_SRD_35: ArmaSrd[] = [
  // ===== ARMAS SIMPLES — CORPO A CORPO =====
  { id: "manopla", nome: "Manopla", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d3", critico: "x2", tipo_dano: "Concussão" },
  { id: "ataque_desarmado", nome: "Ataque Desarmado", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d3", critico: "x2", tipo_dano: "Concussão" },
  { id: "adaga", nome: "Adaga", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d4", critico: "19-20/x2", tipo_dano: "Perfurante/Cortante" },
  { id: "adaga_de_soco", nome: "Adaga de Soco", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d4", critico: "x3", tipo_dano: "Perfurante" },
  { id: "manopla_com_cravos", nome: "Manopla com Cravos", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d4", critico: "x2", tipo_dano: "Perfurante" },
  { id: "maca_leve", nome: "Maça Leve", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x2", tipo_dano: "Concussão" },
  { id: "foice_curta", nome: "Foice Curta", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x2", tipo_dano: "Cortante" },
  { id: "clava", nome: "Clava", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d6", critico: "x2", tipo_dano: "Concussão" },
  { id: "maca_pesada", nome: "Maça Pesada", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d8", critico: "x2", tipo_dano: "Concussão" },
  { id: "maca_estrela", nome: "Maça-Estrela", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d8", critico: "x2", tipo_dano: "Concussão/Perfurante" },
  { id: "lanca_curta", nome: "Lança Curta", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d6", critico: "x2", tipo_dano: "Perfurante" },
  { id: "lanca_longa", nome: "Lança Longa", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8", critico: "x3", tipo_dano: "Perfurante" },
  { id: "bordao", nome: "Bordão", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d6/1d6", critico: "x2", tipo_dano: "Concussão" },
  { id: "lanca", nome: "Lança", categoria: "simples", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8", critico: "x3", tipo_dano: "Perfurante" },

  // ===== ARMAS SIMPLES — À DISTÂNCIA =====
  { id: "besta_pesada", nome: "Besta Pesada", categoria: "simples", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d10", critico: "19-20/x2", tipo_dano: "Perfurante" },
  { id: "besta_leve", nome: "Besta Leve", categoria: "simples", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d8", critico: "19-20/x2", tipo_dano: "Perfurante" },
  { id: "dardo", nome: "Dardo", categoria: "simples", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d4", critico: "x2", tipo_dano: "Perfurante" },
  { id: "azagaia", nome: "Azagaia", categoria: "simples", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d6", critico: "x2", tipo_dano: "Perfurante" },
  { id: "funda", nome: "Funda", categoria: "simples", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d4", critico: "x2", tipo_dano: "Concussão" },

  // ===== ARMAS MARCIAIS — CORPO A CORPO =====
  { id: "machadinha_arremesso", nome: "Machadinha de Arremesso", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x2", tipo_dano: "Cortante" },
  { id: "martelo_leve", nome: "Martelo Leve", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d4", critico: "x2", tipo_dano: "Concussão" },
  { id: "machadinha", nome: "Machadinha", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x3", tipo_dano: "Cortante" },
  { id: "kukri", nome: "Kukri", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d4", critico: "18-20/x2", tipo_dano: "Cortante" },
  { id: "picareta_leve", nome: "Picareta Leve", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d4", critico: "x4", tipo_dano: "Perfurante" },
  { id: "porrete", nome: "Porrete", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x2", tipo_dano: "Concussão" },
  { id: "espada_curta", nome: "Espada Curta", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "19-20/x2", tipo_dano: "Perfurante" },
  { id: "machado_de_batalha", nome: "Machado de Batalha", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d8", critico: "x3", tipo_dano: "Cortante" },
  { id: "mangual_leve", nome: "Mangual", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d8", critico: "x2", tipo_dano: "Concussão" },
  { id: "espada_longa", nome: "Espada Longa", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d8", critico: "19-20/x2", tipo_dano: "Cortante" },
  { id: "picareta_pesada", nome: "Picareta Pesada", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d6", critico: "x4", tipo_dano: "Perfurante" },
  { id: "sabre", nome: "Sabre", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d6", critico: "18-20/x2", tipo_dano: "Perfurante" },
  { id: "cimitarra", nome: "Cimitarra", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d6", critico: "18-20/x2", tipo_dano: "Cortante" },
  { id: "tridente", nome: "Tridente", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d8", critico: "x2", tipo_dano: "Perfurante" },
  { id: "martelo_de_guerra", nome: "Martelo de Guerra", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d8", critico: "x3", tipo_dano: "Concussão" },
  { id: "alfange", nome: "Alfange", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "2d4", critico: "18-20/x2", tipo_dano: "Cortante" },
  { id: "glaive", nome: "Glaive", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d10", critico: "x3", tipo_dano: "Cortante" },
  { id: "machado_grande", nome: "Machado Grande", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d12", critico: "x3", tipo_dano: "Cortante" },
  { id: "clava_grande", nome: "Clava Grande", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d10", critico: "x2", tipo_dano: "Concussão" },
  { id: "mangual_pesado", nome: "Mangual Pesado", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d10", critico: "19-20/x2", tipo_dano: "Concussão" },
  { id: "espada_larga", nome: "Espada Larga", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "2d6", critico: "19-20/x2", tipo_dano: "Cortante" },
  { id: "guisarme", nome: "Guisarme", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "2d4", critico: "x3", tipo_dano: "Cortante" },
  { id: "alabarda", nome: "Alabarda", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d10", critico: "x3", tipo_dano: "Perfurante/Cortante" },
  { id: "lanca_de_justa", nome: "Lança de Justa", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8", critico: "x3", tipo_dano: "Perfurante" },
  { id: "ranseur", nome: "Ranseur", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "2d4", critico: "x3", tipo_dano: "Perfurante" },
  { id: "foice_longa", nome: "Foice Longa", categoria: "marcial", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "2d4", critico: "x4", tipo_dano: "Perfurante/Cortante" },

  // ===== ARMAS MARCIAIS — À DISTÂNCIA =====
  { id: "arco_longo", nome: "Arco Longo", categoria: "marcial", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d8", critico: "x3", tipo_dano: "Perfurante" },
  { id: "arco_longo_composto", nome: "Arco Longo Composto", categoria: "marcial", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d8", critico: "x3", tipo_dano: "Perfurante" },
  { id: "arco_curto", nome: "Arco Curto", categoria: "marcial", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d6", critico: "x3", tipo_dano: "Perfurante" },
  { id: "arco_curto_composto", nome: "Arco Curto Composto", categoria: "marcial", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d6", critico: "x3", tipo_dano: "Perfurante" },

  // ===== ARMAS EXÓTICAS — CORPO A CORPO =====
  { id: "kama", nome: "Kama", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x2", tipo_dano: "Cortante" },
  { id: "nunchaku", nome: "Nunchaku", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x2", tipo_dano: "Concussão" },
  { id: "sai", nome: "Sai", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d4", critico: "x2", tipo_dano: "Concussão" },
  { id: "siangham", nome: "Siangham", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "leve", dado_dano: "1d6", critico: "x2", tipo_dano: "Perfurante" },
  { id: "espada_bastarda", nome: "Espada Bastarda", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d10", critico: "19-20/x2", tipo_dano: "Cortante" },
  { id: "machado_de_guerra_anao", nome: "Machado de Guerra Anão", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d10", critico: "x3", tipo_dano: "Cortante" },
  { id: "chicote", nome: "Chicote", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "uma_mao", dado_dano: "1d3", critico: "x2", tipo_dano: "Cortante" },
  { id: "machado_duplo_orc", nome: "Machado Duplo Orc", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8/1d8", critico: "x3", tipo_dano: "Cortante" },
  { id: "corrente_com_cravos", nome: "Corrente com Cravos", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "2d4", critico: "x2", tipo_dano: "Perfurante" },
  { id: "mangual_atroz", nome: "Mangual Atroz", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8/1d8", critico: "x2", tipo_dano: "Concussão" },
  { id: "martelo_gnomo_com_gancho", nome: "Martelo Gnomo com Gancho", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8/1d6", critico: "x3/x4", tipo_dano: "Concussão/Perfurante" },
  { id: "espada_de_duas_laminas", nome: "Espada de Duas Lâminas", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8/1d8", critico: "19-20/x2", tipo_dano: "Cortante" },
  { id: "urgrosh_anao", nome: "Urgrosh Anão", categoria: "exotica", tipo: "corpo_a_corpo", empunhadura: "duas_maos", dado_dano: "1d8/1d6", critico: "x3", tipo_dano: "Cortante/Perfurante" },

  // ===== ARMAS EXÓTICAS — À DISTÂNCIA =====
  { id: "boleadeira", nome: "Boleadeira", categoria: "exotica", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d4", critico: "x2", tipo_dano: "Concussão" },
  { id: "besta_de_mao", nome: "Besta de Mão", categoria: "exotica", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d4", critico: "19-20/x2", tipo_dano: "Perfurante" },
  { id: "besta_de_repeticao_pesada", nome: "Besta de Repetição Pesada", categoria: "exotica", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d10", critico: "19-20/x2", tipo_dano: "Perfurante" },
  { id: "besta_de_repeticao_leve", nome: "Besta de Repetição Leve", categoria: "exotica", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d8", critico: "19-20/x2", tipo_dano: "Perfurante" },
  { id: "rede", nome: "Rede", categoria: "exotica", tipo: "distancia", empunhadura: "distancia", dado_dano: "—", critico: "—", tipo_dano: "Especial" },
  { id: "shuriken", nome: "Shuriken", categoria: "exotica", tipo: "distancia", empunhadura: "distancia", dado_dano: "1d2", critico: "x2", tipo_dano: "Perfurante" },
];
