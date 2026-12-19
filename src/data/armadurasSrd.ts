export interface ArmaduraEscudoSrd {
  id: string;
  nome: string;
  tipo: "armadura" | "escudo";
  categoria: "leve" | "media" | "pesada" | "escudo";
  bonusCa: number;
  destrezaMax: number | null;
  penalidadeArmadura: number;
  falhaArcana: number; // porcentagem (0 a 100)
}

/**
 * Armaduras oficiais do Livro do Jogador / SRD 3.5.
 */
export const ARMADURAS_SRD_35: ArmaduraEscudoSrd[] = [
  // Leves
  { id: "acolchoada", nome: "Armadura Acolchoada", tipo: "armadura", categoria: "leve", bonusCa: 1, destrezaMax: 8, penalidadeArmadura: 0, falhaArcana: 5 },
  { id: "couro", nome: "Armadura de Couro", tipo: "armadura", categoria: "leve", bonusCa: 2, destrezaMax: 6, penalidadeArmadura: 0, falhaArcana: 10 },
  { id: "couro_batido", nome: "Couro Batido", tipo: "armadura", categoria: "leve", bonusCa: 3, destrezaMax: 5, penalidadeArmadura: -1, falhaArcana: 15 },
  { id: "camisao_de_cota", nome: "Camisão de Cota de Malha", tipo: "armadura", categoria: "leve", bonusCa: 4, destrezaMax: 4, penalidadeArmadura: -2, falhaArcana: 20 },

  // Médias
  { id: "gibao_de_peles", nome: "Gibão de Peles", tipo: "armadura", categoria: "media", bonusCa: 3, destrezaMax: 4, penalidadeArmadura: -3, falhaArcana: 20 },
  { id: "brunea", nome: "Brunea", tipo: "armadura", categoria: "media", bonusCa: 4, destrezaMax: 3, penalidadeArmadura: -4, falhaArcana: 25 },
  { id: "cota_de_malha", nome: "Cota de Malha", tipo: "armadura", categoria: "media", bonusCa: 5, destrezaMax: 2, penalidadeArmadura: -5, falhaArcana: 30 },
  { id: "peitoral_de_aco", nome: "Peitoral de Aço", tipo: "armadura", categoria: "media", bonusCa: 5, destrezaMax: 3, penalidadeArmadura: -4, falhaArcana: 25 },

  // Pesadas
  { id: "cota_de_talas", nome: "Cota de Talas", tipo: "armadura", categoria: "pesada", bonusCa: 6, destrezaMax: 0, penalidadeArmadura: -7, falhaArcana: 40 },
  { id: "loriga_segmentada", nome: "Loriga Segmentada", tipo: "armadura", categoria: "pesada", bonusCa: 6, destrezaMax: 1, penalidadeArmadura: -6, falhaArcana: 35 },
  { id: "meia_armadura", nome: "Meia Armadura", tipo: "armadura", categoria: "pesada", bonusCa: 7, destrezaMax: 0, penalidadeArmadura: -7, falhaArcana: 40 },
  { id: "armadura_de_batalha", nome: "Armadura de Batalha", tipo: "armadura", categoria: "pesada", bonusCa: 8, destrezaMax: 1, penalidadeArmadura: -6, falhaArcana: 35 },
];

/**
 * Escudos oficiais do Livro do Jogador / SRD 3.5.
 */
export const ESCUDOS_SRD_35: ArmaduraEscudoSrd[] = [
  { id: "broquel", nome: "Broquel", tipo: "escudo", categoria: "escudo", bonusCa: 1, destrezaMax: null, penalidadeArmadura: -1, falhaArcana: 5 },
  { id: "escudo_leve_madeira", nome: "Escudo Leve de Madeira", tipo: "escudo", categoria: "escudo", bonusCa: 1, destrezaMax: null, penalidadeArmadura: -1, falhaArcana: 5 },
  { id: "escudo_leve_aco", nome: "Escudo Leve de Aço", tipo: "escudo", categoria: "escudo", bonusCa: 1, destrezaMax: null, penalidadeArmadura: -1, falhaArcana: 5 },
  { id: "escudo_pesado_madeira", nome: "Escudo Pesado de Madeira", tipo: "escudo", categoria: "escudo", bonusCa: 2, destrezaMax: null, penalidadeArmadura: -2, falhaArcana: 15 },
  { id: "escudo_pesado_aco", nome: "Escudo Pesado de Aço", tipo: "escudo", categoria: "escudo", bonusCa: 2, destrezaMax: null, penalidadeArmadura: -2, falhaArcana: 15 },
  { id: "escudo_de_corpo", nome: "Escudo de Corpo", tipo: "escudo", categoria: "escudo", bonusCa: 4, destrezaMax: 2, penalidadeArmadura: -10, falhaArcana: 50 },
];
