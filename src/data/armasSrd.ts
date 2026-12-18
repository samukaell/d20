export interface ArmaSrd {
  id: string;
  nome: string;
  categoria: "simples" | "marcial" | "exotica";
  tipo: "corpo_a_corpo" | "distancia";
  empunhadura: "leve" | "uma_mao" | "duas_maos" | "distancia";
  dado_dano: string;
  critico: string;
  tipo_dano: string;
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
