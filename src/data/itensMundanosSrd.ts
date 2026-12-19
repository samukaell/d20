export interface ItemMundanoSrd {
  id: string;
  nome: string;
  categoria: "kit" | "aventura" | "alquimia" | "ferramenta";
  preco_po: number;
  peso_kg: number;
}

/**
 * Itens mundanos e kits oficiais do Livro do Jogador / SRD 3.5 (preços em PO).
 */
export const ITENS_MUNDANOS_SRD_35: ItemMundanoSrd[] = [
  // ===== KITS =====
  { id: "kit_aventureiro", nome: "Kit de Aventureiro (Mochila, Saco de Dormir, Rações, Tochas, Cantil)", categoria: "kit", preco_po: 15, peso_kg: 12 },
  { id: "kit_escalada", nome: "Kit de Escalada", categoria: "kit", preco_po: 80, peso_kg: 2.5 },
  { id: "kit_cura", nome: "Kit de Cura (10 usos)", categoria: "kit", preco_po: 50, peso_kg: 0.5 },
  { id: "kit_disfarces", nome: "Kit de Disfarces (10 usos)", categoria: "kit", preco_po: 50, peso_kg: 4 },
  { id: "ferramentas_ladrao", nome: "Ferramentas de Ladrão", categoria: "kit", preco_po: 30, peso_kg: 0.5 },
  { id: "ferramentas_ladrao_obra_prima", nome: "Ferramentas de Ladrão (Obra-Prima)", categoria: "kit", preco_po: 100, peso_kg: 1 },
  { id: "bolsa_componentes_magia", nome: "Bolsa de Componentes de Magia", categoria: "kit", preco_po: 5, peso_kg: 1 },
  { id: "grimorio_mago", nome: "Grimório de Mago (em branco)", categoria: "kit", preco_po: 15, peso_kg: 1.5 },
  { id: "simbolo_sagrado_madeira", nome: "Símbolo Sagrado (Madeira)", categoria: "kit", preco_po: 1, peso_kg: 0 },
  { id: "simbolo_sagrado_prata", nome: "Símbolo Sagrado (Prata)", categoria: "kit", preco_po: 25, peso_kg: 0.5 },

  // ===== EQUIPAMENTO DE AVENTURA =====
  { id: "mochila", nome: "Mochila", categoria: "aventura", preco_po: 2, peso_kg: 1 },
  { id: "saco_de_dormir", nome: "Saco de Dormir", categoria: "aventura", preco_po: 0.1, peso_kg: 2.5 },
  { id: "corda_canhamo_15m", nome: "Corda de Cânhamo (15m)", categoria: "aventura", preco_po: 1, peso_kg: 5 },
  { id: "corda_seda_15m", nome: "Corda de Seda (15m)", categoria: "aventura", preco_po: 10, peso_kg: 2.5 },
  { id: "arpeu", nome: "Arpéu", categoria: "aventura", preco_po: 1, peso_kg: 2 },
  { id: "cantil", nome: "Cantil", categoria: "aventura", preco_po: 1, peso_kg: 2 },
  { id: "racoes_viagem", nome: "Rações de Viagem (1 dia)", categoria: "aventura", preco_po: 0.5, peso_kg: 0.5 },
  { id: "tocha", nome: "Tocha", categoria: "aventura", preco_po: 0.01, peso_kg: 0.5 },
  { id: "lanterna_furta_fogo", nome: "Lanterna Furta-Fogo", categoria: "aventura", preco_po: 12, peso_kg: 1.5 },
  { id: "oleo_frasco", nome: "Óleo (frasco)", categoria: "aventura", preco_po: 0.1, peso_kg: 0.5 },
  { id: "pederneira_isqueiro", nome: "Pederneira e Isqueiro", categoria: "aventura", preco_po: 1, peso_kg: 0 },
  { id: "pe_de_cabra", nome: "Pé de Cabra", categoria: "ferramenta", preco_po: 2, peso_kg: 2.5 },
  { id: "estrepes", nome: "Estrepes (bolsa)", categoria: "aventura", preco_po: 1, peso_kg: 1 },
  { id: "algemas", nome: "Algemas", categoria: "ferramenta", preco_po: 15, peso_kg: 1 },
  { id: "luneta", nome: "Luneta", categoria: "ferramenta", preco_po: 1000, peso_kg: 0.5 },

  // ===== ALQUIMIA & CONSUMÍVEIS =====
  { id: "fogo_alquimico", nome: "Fogo Alquímico", categoria: "alquimia", preco_po: 20, peso_kg: 0.5 },
  { id: "acido_frasco", nome: "Ácido (frasco)", categoria: "alquimia", preco_po: 10, peso_kg: 0.5 },
  { id: "agua_benta", nome: "Água Benta (frasco)", categoria: "alquimia", preco_po: 25, peso_kg: 0.5 },
  { id: "antitoxina", nome: "Antitoxina (frasco)", categoria: "alquimia", preco_po: 50, peso_kg: 0 },
  { id: "bastao_solar", nome: "Bastão Solar", categoria: "alquimia", preco_po: 2, peso_kg: 0.5 },
  { id: "bolsa_cola", nome: "Bolsa de Cola (Tanglefoot Bag)", categoria: "alquimia", preco_po: 50, peso_kg: 2 },
  { id: "pedra_trovao", nome: "Pedra Trovão", categoria: "alquimia", preco_po: 30, peso_kg: 0.5 },
];
