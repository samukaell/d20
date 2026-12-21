"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  Coins,
  Dices,
  Flame,
  Heart,
  Layers,
  Lock,
  Minus,
  Package,
  Plus,
  Save,
  Scale,
  Search,
  Shield,
  Sliders,
  Swords,
  Trash2,
  TrendingUp,
  User,
  X,
  Zap,
} from "lucide-react";
import { D20Logo } from "@/components/comum/D20Logo";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { RegraSrdBasica } from "@/data/srdBasico";
import { ARMAS_SRD_35, obterPrecoArmaPo } from "@/data/armasSrd";
import { ITENS_MUNDANOS_SRD_35 } from "@/data/itensMundanosSrd";
import { PERICIAS_SRD_35, obterPericiasDeClasse } from "@/data/periciasBase";
import { validarPreRequisitosTalento } from "@/data/talentosSrd";
import { avaliarCondicao, avaliarFormula } from "@/engine/avaliadorFormulas";

type AbaFicha =
  | "combate"
  | "resumo"
  | "pericias"
  | "talentos_magias"
  | "inventario"
  | "level_up";

type ChaveAtributo =
  | "forca"
  | "destreza"
  | "constituicao"
  | "inteligencia"
  | "sabedoria"
  | "carisma";

interface PersonagemDB {
  id: string;
  nome: string;
  jogador_nome: string;
  tendencia: string;
  tamanho: string;
  raca_id: string;
  atributos_base: Record<ChaveAtributo, number>;
  niveis: Array<{
    nivel_personagem: number;
    classe_id: string;
    nivel_na_classe: number;
    pv_rolado: number;
    melhoria_atributo?: ChaveAtributo | null;
    graduacoes_gastas?: Record<string, number>;
    talentos_escolhidos?: Array<{
      origem: string;
      talento_id: string;
      alvo_arma_id?: string;
    }>;
  }>;
  grimorios?: Array<{
    classe_id: string;
    nome_grimorio: string;
    magias_conhecidas: Record<string, string[]>;
  }>;
  inventario?: Array<{
    instancia_id: string;
    item_id: string;
    nome?: string;
    quantidade: number;
    equipado: boolean;
    slot_corpo: string;
  }>;
  estado_batalha?: {
    pv_atual: number;
    pv_temporario: number;
    dano_nao_letal: number;
    efeitos_ativos?: Array<{
      regra_id: string;
      origem_nome: string;
      parametro_x?: number | null;
    }>;
  };
  configuracoes?: {
    usar_bba_fracionario?: boolean;
  };
}

const MOD_TAMANHO: Record<string, number> = {
  miudo: 8,
  diminuto: 4,
  minimo: 2,
  pequeno: 1,
  medio: 0,
  grande: -1,
  enorme: -2,
  imensuravel: -4,
  colossal: -8,
};

const ATRIBUTOS_LABEL: Array<{
  chave: ChaveAtributo;
  sigla: string;
  nome: string;
}> = [
  { chave: "forca", sigla: "FOR", nome: "Força" },
  { chave: "destreza", sigla: "DES", nome: "Destreza" },
  { chave: "constituicao", sigla: "CON", nome: "Constituição" },
  { chave: "inteligencia", sigla: "INT", nome: "Inteligência" },
  { chave: "sabedoria", sigla: "SAB", nome: "Sabedoria" },
  { chave: "carisma", sigla: "CAR", nome: "Carisma" },
];

const CONDICOES_UNIVERSAIS = [
  { id: "flanqueando", nome: "Flanqueando", resumo: "+2 Ataque corpo a corpo" },
  { id: "investida", nome: "Investida", resumo: "+2 Ataque, -2 CA" },
  { id: "abalado", nome: "Abalado", resumo: "-2 Ataque e TRs" },
  { id: "fatigado", nome: "Fatigado", resumo: "-2 FOR e DES" },
];

const HABILIDADES_E_MAGIAS_BUFF = [
  { id: "furia", nome: "Fúria", resumo: "+4 FOR/CON, +2 Von, -2 CA" },
  { id: "ataque_furtivo", nome: "Ataque Furtivo", resumo: "Dano extra (d6) em alvo desprevenido/flanqueado" },
  { id: "velocidade", nome: "Velocidade", resumo: "+1 Atq/CA/Ref, +1 Ataque" },
  { id: "escudo_arcano", nome: "Escudo Arcano", resumo: "+4 CA (escudo)" },
  { id: "armadura_arcana", nome: "Armadura Arcana", resumo: "+4 CA (armadura)" },
  { id: "bencao", nome: "Bênção", resumo: "+1 Ataque (moral)" },
];

const TODOS_BUFFS_REFERENCIA = [
  ...HABILIDADES_E_MAGIAS_BUFF,
  ...CONDICOES_UNIVERSAIS,
];

function calcularMod(valor: number): number {
  return Math.floor((valor - 10) / 2);
}

function fmtMod(valor: number): string {
  return valor >= 0 ? `+${valor}` : `${valor}`;
}

function dobrarMargemCritico(critico: string): string {
  const matchIntervalo = critico.match(/^(\d+)-20\/(x\d+)$/i);
  if (matchIntervalo) {
    const inicio = Number(matchIntervalo[1]);
    const mult = matchIntervalo[2];
    const novoInicio = Math.max(2, 21 - (21 - inicio) * 2);
    return `${novoInicio}-20/${mult}`;
  }
  const matchSimples = critico.match(/^(x\d+)$/i);
  if (matchSimples) {
    return `19-20/${matchSimples[1]}`;
  }
  return critico;
}

function parseDadoArma(dadoStr: string): { qtd: number; faces: number; min: number; max: number } {
  const match = dadoStr.match(/(\d+)d(\d+)/i);
  if (!match) return { qtd: 1, faces: 4, min: 1, max: 4 };
  const qtd = Number(match[1]);
  const faces = Number(match[2]);
  return { qtd, faces, min: qtd, max: qtd * faces };
}

function rolarDadoArma(dadoStr: string): number {
  const { qtd, faces } = parseDadoArma(dadoStr);
  let total = 0;
  for (let i = 0; i < qtd; i++) {
    total += Math.floor(Math.random() * faces) + 1;
  }
  return total;
}

function obterMargemInicioCritico(critico: string): number {
  const match = critico.match(/^(\d+)-20/i);
  return match ? Number(match[1]) : 20;
}

function agoraMs(): number {
  return Date.now();
}

export function FichaPersonagemScreen() {
  const router = useRouter();
  const [aba, setAba] = useState<AbaFicha>("combate");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [salvandoEstado, setSalvandoEstado] = useState(false);
  const [salvoOk, setSalvoOk] = useState(false);

  const [personagem, setPersonagem] = useState<PersonagemDB | null>(null);
  const [regras, setRegras] = useState<RegraSrdBasica[]>([]);

  // Estado interativo do Modo de Combate
  const [pvAtual, setPvAtual] = useState(1);
  const [pvTemporario, setPvTemporario] = useState(0);
  const [danoNaoLetal, setDanoNaoLetal] = useState(0);
  const [buffsAtivos, setBuffsAtivos] = useState<Record<string, boolean>>({});
  const [ataquePoderosoX, setAtaquePoderosoX] = useState(0);
  const [especializacaoCombateX, setEspecializacaoCombateX] = useState(0);
  const [apenasPericiasTreinadas, setApenasPericiasTreinadas] = useState(false);

  // Área dedicada de Magias de Buff no Modo Combate (com cache em localStorage)
  const [buscaMagiaBuff, setBuscaMagiaBuff] = useState("");
  const [magiasBuffAtivas, setMagiasBuffAtivas] = useState<
    Record<string, boolean>
  >({});
  const [magiasBuffCacheIds, setMagiasBuffCacheIds] = useState<string[]>([]);

  // Estado da aba Level Up
  const [upClasseId, setUpClasseId] = useState<string>("");
  const [upPvRolado, setUpPvRolado] = useState<number>(5);
  const [upMelhoriaAtributo, setUpMelhoriaAtributo] =
    useState<ChaveAtributo | null>(null);
  const [upGraduacoes, setUpGraduacoes] = useState<Record<string, number>>({});
  const [upTalentosIds, setUpTalentosIds] = useState<string[]>([]);
  const [salvandoLevelUp, setSalvandoLevelUp] = useState(false);
  const [msgLevelUp, setMsgLevelUp] = useState<string | null>(null);

  // Pop-up personalizado de Auditoria Matemática (breakdown de bônus)
  const [auditoriaModal, setAuditoriaModal] = useState<{
    titulo: string;
    total: string;
    itens: Array<{ fonte: string; valor: number; buff?: boolean; ignorado?: boolean }>;
  } | null>(null);

  // Painel inline para adicionar item no Inventário (com busca)
  const [painelAddItemAberto, setPainelAddItemAberto] = useState(false);
  const [tipoAddItem, setTipoAddItem] = useState<
    "todos" | "arma" | "api" | "mundano"
  >("todos");
  const [buscaItemInv, setBuscaItemInv] = useState("");
  const [salvandoInv, setSalvandoInv] = useState(false);

  // Pop-up de rolagem de Ataque & Dano da arma
  const [armaModalId, setArmaModalId] = useState<string | null>(null);
  const [indiceAtaqueModal, setIndiceAtaqueModal] = useState(0);
  const [valorD20Modal, setValorD20Modal] = useState<string>("");
  const [girandoD20, setGirandoD20] = useState(false);
  const [valorDanoModal, setValorDanoModal] = useState<string>("");
  const [girandoDano, setGirandoDano] = useState(false);

  const carregarFicha = useCallback(async () => {
    setCarregando(true);
    setErro(null);

    const id =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("id")
        : null;

    if (!id) {
      setErro("ID do personagem não informado.");
      setCarregando(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setErro("Supabase não configurado.");
      setCarregando(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.replace("/d20/login");
      return;
    }

    const [persRes, regrasRes] = await Promise.all([
      supabase
        .from("personagens")
        .select("*")
        .eq("id", id)
        .is("deletado_em", null)
        .maybeSingle(),
      supabase
        .from("regras_compendio")
        .select(
          "id, slug_canonico, tipo, nome_pt, nome_en, livro_origem, escopo, regra_json"
        )
        .is("deletado_em", null),
    ]);

    if (persRes.error || !persRes.data) {
      setErro("Personagem não encontrado.");
      setCarregando(false);
      return;
    }

    const p = persRes.data as PersonagemDB;
    const listaRegras = (regrasRes.data as RegraSrdBasica[] | null) ?? [];
    setPersonagem(p);
    setRegras(listaRegras);

    const ultimaClasseId =
      p.niveis?.[p.niveis.length - 1]?.classe_id ??
      listaRegras.find((r) => r.tipo === "classe")?.id ??
      "";
    const ultimaClasse = listaRegras.find((r) => r.id === ultimaClasseId);
    const dvPadrao = ultimaClasse?.regra_json?.dado_vida ?? 8;
    setUpClasseId(ultimaClasseId);
    setUpPvRolado(Math.floor(dvPadrao / 2) + 1);

    setPvAtual(p.estado_batalha?.pv_atual ?? 1);
    setPvTemporario(p.estado_batalha?.pv_temporario ?? 0);
    setDanoNaoLetal(p.estado_batalha?.dano_nao_letal ?? 0);

    const buffsInit: Record<string, boolean> = {};
    for (const ef of p.estado_batalha?.efeitos_ativos ?? []) {
      buffsInit[ef.regra_id] = true;
    }
    setBuffsAtivos(buffsInit);

    // Carrega magias de buff em cache (localStorage) para acesso rápido
    if (typeof window !== "undefined") {
      try {
        const salvoCache = window.localStorage.getItem(
          `d20_buff_magias_cache_${p.id}`
        );
        if (salvoCache) {
          const parsed = JSON.parse(salvoCache) as string[];
          if (Array.isArray(parsed)) setMagiasBuffCacheIds(parsed);
        }
        const salvoAtivas = window.localStorage.getItem(
          `d20_buff_magias_ativas_${p.id}`
        );
        if (salvoAtivas) {
          const parsedAtivas = JSON.parse(salvoAtivas) as Record<
            string,
            boolean
          >;
          if (parsedAtivas && typeof parsedAtivas === "object") {
            setMagiasBuffAtivas(parsedAtivas);
          }
        }
      } catch {
        // Ignora erro de parse no localStorage
      }
    }

    setCarregando(false);
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void carregarFicha();
    }, 0);
    return () => clearTimeout(timer);
  }, [carregarFicha]);

  const mapaRegras = useMemo(() => {
    const m = new Map<string, RegraSrdBasica>();
    for (const r of regras) m.set(r.id, r);
    return m;
  }, [regras]);

  // Todas as magias de buff disponíveis na API (que possuam modificadores ou modo toggle)
  const todasMagiasBuffSistema = useMemo(() => {
    return regras
      .filter(
        (r) =>
          r.tipo === "magia" &&
          ((r.regra_json?.modificadores?.length ?? 0) > 0 ||
            (r.regra_json as { modo_ativacao?: string })?.modo_ativacao ===
              "toggle")
      )
      .sort((a, b) => a.nome_pt.localeCompare(b.nome_pt));
  }, [regras]);

  const toggleMagiaBuff = (magiaId: string) => {
    setMagiasBuffAtivas((prev) => {
      const novoValor = !prev[magiaId];
      const atualizado = { ...prev, [magiaId]: novoValor };
      if (personagem && typeof window !== "undefined") {
        window.localStorage.setItem(
          `d20_buff_magias_ativas_${personagem.id}`,
          JSON.stringify(atualizado)
        );
      }
      return atualizado;
    });

    setMagiasBuffCacheIds((prev) => {
      if (prev.includes(magiaId)) return prev;
      const atualizado = [magiaId, ...prev];
      if (personagem && typeof window !== "undefined") {
        window.localStorage.setItem(
          `d20_buff_magias_cache_${personagem.id}`,
          JSON.stringify(atualizado)
        );
      }
      return atualizado;
    });
  };

  // Motor de cálculo completo da ficha (com buffs e sliders do Modo Combate)
  const calculado = useMemo(() => {
    if (!personagem) return null;

    const raca = mapaRegras.get(personagem.raca_id);
    const niveis = Array.isArray(personagem.niveis) ? personagem.niveis : [];
    const nivelTotal = Math.max(1, niveis.length);

    // Agrupa classes
    const classesMap = new Map<
      string,
      { classe: RegraSrdBasica; niveis: number }
    >();
    const melhoriasNivel: Record<ChaveAtributo, number> = {
      forca: 0,
      destreza: 0,
      constituicao: 0,
      inteligencia: 0,
      sabedoria: 0,
      carisma: 0,
    };
    const graduacoesTotais: Record<string, number> = {};
    const talentosEscolhidos: Array<{
      origem: string;
      talento_id: string;
      alvo_arma_id?: string;
    }> = [];

    for (const nv of niveis) {
      const cls = mapaRegras.get(nv.classe_id);
      if (cls) {
        const atual = classesMap.get(cls.id);
        if (atual) atual.niveis += 1;
        else classesMap.set(cls.id, { classe: cls, niveis: 1 });
      }
      if (nv.melhoria_atributo) {
        melhoriasNivel[nv.melhoria_atributo] += 1;
      }
      for (const [k, v] of Object.entries(nv.graduacoes_gastas ?? {})) {
        graduacoesTotais[k] = (graduacoesTotais[k] ?? 0) + v;
      }
      for (const t of nv.talentos_escolhidos ?? []) {
        talentosEscolhidos.push(t);
      }
    }

    const resumoClasses = Array.from(classesMap.values());

    // Modificadores raciais
    const modsRaciais: Record<ChaveAtributo, number> = {
      forca: 0,
      destreza: 0,
      constituicao: 0,
      inteligencia: 0,
      sabedoria: 0,
      carisma: 0,
    };
    for (const m of raca?.regra_json?.modificadores ?? []) {
      if (m.alvo.startsWith("atributo.")) {
        const k = m.alvo.replace("atributo.", "") as ChaveAtributo;
        const val = Number(m.formula);
        if (k in modsRaciais && !Number.isNaN(val)) modsRaciais[k] += val;
      }
    }

    // Buffs de atributo (Fúria, Fatigado + Magias de Buff ativas)
    const magiasBuffSelecionadasObjs = todasMagiasBuffSistema.filter(
      (m) => magiasBuffAtivas[m.id]
    );

    const modsBuffAtrib: Record<ChaveAtributo, number> = {
      forca: (buffsAtivos.furia ? 4 : 0) + (buffsAtivos.fatigado ? -2 : 0),
      destreza: buffsAtivos.fatigado ? -2 : 0,
      constituicao: buffsAtivos.furia ? 4 : 0,
      inteligencia: 0,
      sabedoria: 0,
      carisma: 0,
    };

    for (const magia of magiasBuffSelecionadasObjs) {
      for (const m of magia.regra_json?.modificadores ?? []) {
        if (m.alvo.startsWith("atributo.")) {
          const chave = m.alvo.replace("atributo.", "") as ChaveAtributo;
          if (chave in modsBuffAtrib) {
            modsBuffAtrib[chave] += avaliarFormula(m.formula, {
              nivel: { total: nivelTotal, conjurador: nivelTotal },
            });
          }
        }
      }
    }

    const atributosTotais: Record<ChaveAtributo, number> = {
      forca:
        (personagem.atributos_base?.forca ?? 10) +
        modsRaciais.forca +
        melhoriasNivel.forca +
        modsBuffAtrib.forca,
      destreza:
        (personagem.atributos_base?.destreza ?? 10) +
        modsRaciais.destreza +
        melhoriasNivel.destreza +
        modsBuffAtrib.destreza,
      constituicao:
        (personagem.atributos_base?.constituicao ?? 10) +
        modsRaciais.constituicao +
        melhoriasNivel.constituicao +
        modsBuffAtrib.constituicao,
      inteligencia:
        (personagem.atributos_base?.inteligencia ?? 10) +
        modsRaciais.inteligencia +
        melhoriasNivel.inteligencia +
        modsBuffAtrib.inteligencia,
      sabedoria:
        (personagem.atributos_base?.sabedoria ?? 10) +
        modsRaciais.sabedoria +
        melhoriasNivel.sabedoria +
        modsBuffAtrib.sabedoria,
      carisma:
        (personagem.atributos_base?.carisma ?? 10) +
        modsRaciais.carisma +
        melhoriasNivel.carisma +
        modsBuffAtrib.carisma,
    };

    const mods: Record<ChaveAtributo, number> = {
      forca: calcularMod(atributosTotais.forca),
      destreza: calcularMod(atributosTotais.destreza),
      constituicao: calcularMod(atributosTotais.constituicao),
      inteligencia: calcularMod(atributosTotais.inteligencia),
      sabedoria: calcularMod(atributosTotais.sabedoria),
      carisma: calcularMod(atributosTotais.carisma),
    };

    // BBA (padrão ou fracionário)
    const usarFracionario = Boolean(
      personagem.configuracoes?.usar_bba_fracionario
    );
    let bba = 0;
    if (usarFracionario) {
      let soma = 0;
      for (const { classe, niveis: n } of resumoClasses) {
        soma += n * (classe.regra_json?.taxa_bba ?? 1.0);
      }
      bba = Math.floor(soma);
    } else {
      for (const { classe, niveis: n } of resumoClasses) {
        bba += Math.floor(n * (classe.regra_json?.taxa_bba ?? 1.0));
      }
    }

    // TRs base
    let fortBase = 0;
    let refBase = 0;
    let vonBase = 0;
    for (const { classe, niveis: n } of resumoClasses) {
      fortBase +=
        classe.regra_json?.tr_fortitude === "bom"
          ? 2 + Math.floor(n / 2)
          : Math.floor(n / 3);
      refBase +=
        classe.regra_json?.tr_reflexos === "bom"
          ? 2 + Math.floor(n / 2)
          : Math.floor(n / 3);
      vonBase +=
        classe.regra_json?.tr_vontade === "bom"
          ? 2 + Math.floor(n / 2)
          : Math.floor(n / 3);
    }

    // Armadura e Escudo equipados no inventário
    const inventario = personagem.inventario ?? [];
    const itemArmadura = inventario.find(
      (i) => i.equipado && i.slot_corpo === "armadura"
    );
    const itemEscudo = inventario.find(
      (i) => i.equipado && i.slot_corpo === "escudo"
    );
    const regraArmadura = itemArmadura
      ? mapaRegras.get(itemArmadura.item_id)
      : undefined;
    const regraEscudo = itemEscudo
      ? mapaRegras.get(itemEscudo.item_id)
      : undefined;

    const bonusArmaduraItem =
      typeof regraArmadura?.regra_json?.bonus_ca === "number"
        ? regraArmadura.regra_json.bonus_ca
        : Number(
            regraArmadura?.regra_json?.modificadores?.find(
              (m) => m.alvo === "ca.armadura"
            )?.formula ?? 0
          );
    const bonusEscudoItem =
      typeof regraEscudo?.regra_json?.bonus_ca === "number"
        ? regraEscudo.regra_json.bonus_ca
        : Number(
            regraEscudo?.regra_json?.modificadores?.find(
              (m) => m.alvo === "ca.escudo"
            )?.formula ?? 0
          );

    // Avalia bônus das Magias de Buff ativas (CA, TRs, Iniciativa, Ataque, Dano)
    let buffMagiaCaArmadura = 0;
    let buffMagiaCaEscudo = 0;
    let buffMagiaCaNatural = 0;
    let buffMagiaCaDeflexao = 0;
    let buffMagiaCaEsquiva = 0;
    let buffMagiaCaOutros = 0;
    let buffMagiaFort = 0;
    let buffMagiaRef = 0;
    let buffMagiaVon = 0;
    let buffMagiaIni = 0;
    let buffMagiaAtqTodos = 0;
    let buffMagiaAtqCorpo = 0;
    let buffMagiaAtqDist = 0;
    let buffMagiaAtqExtra = 0;
    let buffMagiaDanoTodos = 0;
    let buffMagiaDanoCorpo = 0;
    let buffMagiaDanoDist = 0;

    for (const magia of magiasBuffSelecionadasObjs) {
      for (const m of magia.regra_json?.modificadores ?? []) {
        if (m.alvo.startsWith("atributo.")) continue;
        const val = avaliarFormula(m.formula, {
          mod: mods,
          nivel: { total: nivelTotal, conjurador: nivelTotal },
          bba,
        });
        if (m.alvo === "ca.armadura")
          buffMagiaCaArmadura = Math.max(buffMagiaCaArmadura, val);
        else if (m.alvo === "ca.escudo")
          buffMagiaCaEscudo = Math.max(buffMagiaCaEscudo, val);
        else if (m.alvo === "ca.natural")
          buffMagiaCaNatural = Math.max(buffMagiaCaNatural, val);
        else if (m.alvo === "ca.deflexao")
          buffMagiaCaDeflexao = Math.max(buffMagiaCaDeflexao, val);
        else if (m.alvo === "ca.esquiva") buffMagiaCaEsquiva += val;
        else if (m.alvo === "ca.outros") buffMagiaCaOutros += val;
        else if (m.alvo === "tr.fortitude") buffMagiaFort += val;
        else if (m.alvo === "tr.reflexos") buffMagiaRef += val;
        else if (m.alvo === "tr.vontade") buffMagiaVon += val;
        else if (m.alvo === "iniciativa") buffMagiaIni += val;
        else if (m.alvo === "ataque.todos") buffMagiaAtqTodos += val;
        else if (m.alvo === "ataque.corpo_a_corpo") buffMagiaAtqCorpo += val;
        else if (m.alvo === "ataque.distancia") buffMagiaAtqDist += val;
        else if (m.alvo === "ataque.extra") buffMagiaAtqExtra += val;
        else if (m.alvo === "dano.todos") buffMagiaDanoTodos += val;
        else if (m.alvo === "dano.corpo_a_corpo") buffMagiaDanoCorpo += val;
        else if (m.alvo === "dano.distancia") buffMagiaDanoDist += val;
      }
    }

    // Empilhamento oficial 3.5: Armadura Arcana (+4) vs Armadura física; Escudo Arcano (+4) vs Escudo físico
    const caArmadura = Math.max(
      bonusArmaduraItem,
      buffsAtivos.armadura_arcana ? 4 : 0,
      buffMagiaCaArmadura
    );
    const caEscudo = Math.max(
      bonusEscudoItem,
      buffsAtivos.escudo_arcano ? 4 : 0,
      buffMagiaCaEscudo
    );

    let modDesCa = mods.destreza;
    const dexMaxArm =
      regraArmadura?.regra_json?.destreza_max ??
      regraArmadura?.regra_json?.destreza_maxima ??
      null;
    const dexMaxEsc =
      regraEscudo?.regra_json?.destreza_max ??
      regraEscudo?.regra_json?.destreza_maxima ??
      null;
    if (dexMaxArm !== null) modDesCa = Math.min(modDesCa, dexMaxArm);
    if (dexMaxEsc !== null) modDesCa = Math.min(modDesCa, dexMaxEsc);

    const modTamanho = MOD_TAMANHO[personagem.tamanho] ?? 0;
    const penArmaduraTotal =
      (regraArmadura?.regra_json?.penalidade_armadura ?? 0) +
      (regraEscudo?.regra_json?.penalidade_armadura ?? 0);

    // Talentos passivos (PV, Iniciativa, TRs, CA)
    let bonusPvTalentos = 0;
    let bonusIniTalentos = 0;
    let bonusFortTalentos = 0;
    let bonusRefTalentos = 0;
    let bonusVonTalentos = 0;
    let bonusCaTalentos = 0;

    for (const tc of talentosEscolhidos) {
      const reg = mapaRegras.get(tc.talento_id);
      if (!reg) continue;
      const norm = `${reg.nome_pt} ${reg.nome_en} ${reg.slug_canonico}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      const modsReg = reg.regra_json?.modificadores ?? [];
      if (modsReg.length > 0) {
        for (const m of modsReg) {
          const val = avaliarFormula(m.formula, {
            mod: mods,
            nivel: { total: nivelTotal },
            bba,
          });
          if (m.alvo === "pv.maximo" || m.alvo === "pv.total" || m.alvo === "pv.bonus")
            bonusPvTalentos += val;
          else if (m.alvo === "pv.por_nivel") bonusPvTalentos += val * nivelTotal;
          else if (m.alvo === "iniciativa") bonusIniTalentos += val;
          else if (m.alvo === "tr.fortitude") bonusFortTalentos += val;
          else if (m.alvo === "tr.reflexos") bonusRefTalentos += val;
          else if (m.alvo === "tr.vontade") bonusVonTalentos += val;
          else if (m.alvo.startsWith("ca.")) bonusCaTalentos += val;
        }
      } else {
        if (norm.includes("vitalidade aprimorada")) bonusPvTalentos += nivelTotal;
        else if (norm.includes("vitalidade")) bonusPvTalentos += 3;
        else if (norm.includes("iniciativa aprimorada")) bonusIniTalentos += 4;
        else if (norm.includes("grande fortitude")) bonusFortTalentos += 2;
        else if (norm.includes("reflexos rapidos")) bonusRefTalentos += 2;
        else if (norm.includes("vontade de ferro")) bonusVonTalentos += 2;
      }
    }

    const pvMaximo =
      niveis.reduce(
        (acc, nv) => acc + Math.max(1, nv.pv_rolado + mods.constituicao),
        0
      ) + bonusPvTalentos;

    // CA Total, Toque e Surpresa (com buffs, magias de buff e slider Especialização em Combate)
    const caEsquiva =
      (buffsAtivos.velocidade ? 1 : 0) +
      especializacaoCombateX +
      buffMagiaCaEsquiva;
    const caOutrosBuffs =
      (buffsAtivos.furia ? -2 : 0) +
      (buffsAtivos.investida ? -2 : 0) +
      buffMagiaCaOutros;

    const caTotal =
      10 +
      modDesCa +
      modTamanho +
      caArmadura +
      caEscudo +
      buffMagiaCaNatural +
      buffMagiaCaDeflexao +
      caEsquiva +
      caOutrosBuffs +
      bonusCaTalentos;
    const caToque =
      10 +
      modDesCa +
      modTamanho +
      buffMagiaCaDeflexao +
      caEsquiva +
      caOutrosBuffs +
      bonusCaTalentos;
    const caSurpresa =
      10 +
      Math.min(0, modDesCa) +
      modTamanho +
      caArmadura +
      caEscudo +
      buffMagiaCaNatural +
      buffMagiaCaDeflexao +
      caOutrosBuffs +
      bonusCaTalentos;

    // TRs finais
    const penAbalado = buffsAtivos.abalado ? -2 : 0;
    const fortitude =
      fortBase + mods.constituicao + bonusFortTalentos + penAbalado + buffMagiaFort;
    const reflexos =
      refBase +
      mods.destreza +
      bonusRefTalentos +
      (buffsAtivos.velocidade ? 1 : 0) +
      penAbalado +
      buffMagiaRef;
    const vontade =
      vonBase +
      mods.sabedoria +
      bonusVonTalentos +
      (buffsAtivos.furia ? 2 : 0) +
      penAbalado +
      buffMagiaVon;

    const iniciativa = mods.destreza + bonusIniTalentos + buffMagiaIni;

    // Deslocamento (com reduz_deslocamento da armadura)
    const deslBase = raca?.regra_json?.deslocamento_metros ?? 9;
    const deslocamento = regraArmadura
      ? regraArmadura.regra_json?.reduz_deslocamento
        ? Math.min(deslBase, 6)
        : Math.min(deslBase, 9)
      : deslBase;

    // Verifica se o personagem possui Combater com Duas Armas (Básico / Aprimorado / Maior)
    const normTxtLocal = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const nomesTalentosLocal = talentosEscolhidos.map((tc) => {
      const r = mapaRegras.get(tc.talento_id);
      return normTxtLocal(`${r?.nome_pt ?? ""} ${r?.nome_en ?? ""} ${r?.slug_canonico ?? ""}`);
    });

    const temDuasArmasMaior = nomesTalentosLocal.some(
      (n) =>
        n.includes("combater com duas armas maior") ||
        n.includes("greater two-weapon fighting")
    );
    const temDuasArmasAprimorado =
      temDuasArmasMaior ||
      nomesTalentosLocal.some(
        (n) =>
          n.includes("combater com duas armas aprimorado") ||
          n.includes("improved two-weapon fighting")
      );
    const temDuasArmas =
      temDuasArmasAprimorado ||
      nomesTalentosLocal.some(
        (n) =>
          n.includes("combater com duas armas") ||
          n.includes("two-weapon fighting")
      );

    // Armas do inventário com rotina de ataque iterativo + Velocidade + Combater com Duas Armas + Talentos
    const armasInv = inventario
      .filter((i) => ARMAS_SRD_35.some((a) => a.id === i.item_id))
      .map((i) => {
        const arma = ARMAS_SRD_35.find((a) => a.id === i.item_id)!;
        let usaDes = arma.tipo === "distancia";
        let bonusAtqArma = 0;
        let bonusDanoArma = 0;
        let dobrarCritico = false;

        for (const tc of talentosEscolhidos) {
          const reg = mapaRegras.get(tc.talento_id);
          if (!reg) continue;
          const norm = normTxtLocal(
            `${reg.nome_pt} ${reg.nome_en} ${reg.slug_canonico}`
          );

          if (norm.includes("acuidade com arma") || norm.includes("weapon finesse")) {
            const aplica = avaliarCondicao(
              "arma.leve == true || arma.id in ['sabre', 'chicote', 'corrente_com_cravos']",
              { arma: { id: arma.id, leve: arma.empunhadura === "leve" } }
            );
            if (aplica && mods.destreza > mods.forca) usaDes = true;
          }
          if (
            (norm.includes("foco em arma") || norm.includes("weapon focus")) &&
            tc.alvo_arma_id === arma.id
          ) {
            bonusAtqArma += 1;
          }
          if (
            (norm.includes("especializacao em arma") ||
              norm.includes("especializacao com arma") ||
              norm.includes("weapon specialization")) &&
            tc.alvo_arma_id === arma.id
          ) {
            bonusDanoArma += 2;
          }
          if (
            (norm.includes("sucesso decisivo aprimorado") ||
              norm.includes("improved critical")) &&
            tc.alvo_arma_id === arma.id
          ) {
            dobrarCritico = true;
          }
        }

        const modAtribAtq = usaDes ? mods.destreza : mods.forca;
        const usandoDuasArmas =
          Boolean(buffsAtivos.combater_duas_armas) &&
          temDuasArmas &&
          arma.tipo === "corpo_a_corpo" &&
          arma.empunhadura !== "duas_maos";
        const penDuasArmas = usandoDuasArmas
          ? arma.empunhadura === "leve"
            ? -2
            : -4
          : 0;

        const buffsAtq =
          (buffsAtivos.velocidade ? 1 : 0) +
          (buffsAtivos.bencao ? 1 : 0) +
          (buffsAtivos.flanqueando && arma.tipo === "corpo_a_corpo" ? 2 : 0) +
          (buffsAtivos.investida && arma.tipo === "corpo_a_corpo" ? 2 : 0) +
          buffMagiaAtqTodos +
          (arma.tipo === "corpo_a_corpo" ? buffMagiaAtqCorpo : buffMagiaAtqDist) +
          penAbalado +
          penDuasArmas -
          (arma.tipo === "corpo_a_corpo" ? ataquePoderosoX : 0) -
          (arma.tipo === "corpo_a_corpo" ? especializacaoCombateX : 0);

        const atqPrincipal = bba + modAtribAtq + modTamanho + bonusAtqArma + buffsAtq;
        const rotinaDetalhada: Array<{ rotulo: string; bonus: number }> = [];

        rotinaDetalhada.push({ rotulo: "1º Ataque", bonus: atqPrincipal });

        if (buffsAtivos.velocidade || buffMagiaAtqExtra > 0) {
          rotinaDetalhada.push({
            rotulo: "Extra (Velocidade/Buff)",
            bonus: atqPrincipal,
          });
        }

        if (usandoDuasArmas) {
          rotinaDetalhada.push({
            rotulo: "Mão Secundária (2 Armas)",
            bonus: atqPrincipal,
          });
          if (temDuasArmasAprimorado) {
            rotinaDetalhada.push({
              rotulo: "2º Mão Secundária (2 Armas)",
              bonus: atqPrincipal - 5,
            });
          }
          if (temDuasArmasMaior) {
            rotinaDetalhada.push({
              rotulo: "3º Mão Secundária (2 Armas)",
              bonus: atqPrincipal - 10,
            });
          }
        }

        let bbaRest = bba - 5;
        let numIterativo = 2;
        while (bbaRest >= 1) {
          rotinaDetalhada.push({
            rotulo: `${numIterativo}º Ataque`,
            bonus: bbaRest + modAtribAtq + modTamanho + bonusAtqArma + buffsAtq,
          });
          bbaRest -= 5;
          numIterativo += 1;
        }

        // Ordena do maior acerto para o menor
        rotinaDetalhada.sort((a, b) => b.bonus - a.bonus);
        const rotina = rotinaDetalhada.map((r) => r.bonus);

        const danoFor =
          arma.tipo === "corpo_a_corpo"
            ? arma.empunhadura === "duas_maos" && mods.forca > 0
              ? Math.floor(mods.forca * 1.5)
              : mods.forca
            : 0;
        const danoAp =
          arma.tipo === "corpo_a_corpo"
            ? arma.empunhadura === "duas_maos"
              ? ataquePoderosoX * 2
              : ataquePoderosoX
            : 0;
        const danoTotalBonus =
          danoFor +
          bonusDanoArma +
          danoAp +
          buffMagiaDanoTodos +
          (arma.tipo === "corpo_a_corpo"
            ? buffMagiaDanoCorpo
            : buffMagiaDanoDist);
        const critico = dobrarCritico
          ? dobrarMargemCritico(arma.critico)
          : arma.critico;

        return {
          ...arma,
          equipado: i.equipado,
          quantidade: i.quantidade,
          rotina,
          rotinaDetalhada,
          danoTotalBonus,
          critico,
        };
      });

    // Perícias de classe
    const periciasClasseSet = new Set<string>();
    for (const { classe } of resumoClasses) {
      for (const p of obterPericiasDeClasse(
        classe.nome_pt,
        classe.slug_canonico,
        classe.regra_json?.pericias_de_classe
      )) {
        periciasClasseSet.add(p);
      }
    }

    // Verifica quais habilidades/talentos/magias o personagem realmente possui
    const normTxt = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const nomesTalentos = talentosEscolhidos.map((tc) => {
      const r = mapaRegras.get(tc.talento_id);
      return normTxt(`${r?.nome_pt ?? ""} ${r?.nome_en ?? ""} ${r?.slug_canonico ?? ""}`);
    });

    const temAtaquePoderoso = nomesTalentos.some(
      (n) => n.includes("ataque poderoso") || n.includes("power attack")
    );
    const temEspecializacaoAprimorada = nomesTalentos.some(
      (n) =>
        n.includes("especializacao em combate aprimorada") ||
        n.includes("improved combat expertise")
    );
    const temEspecializacaoCombate =
      temEspecializacaoAprimorada ||
      nomesTalentos.some(
        (n) =>
          n.includes("especializacao em combate") ||
          n.includes("combat expertise")
      );

    const nivelBarbaro = resumoClasses
      .filter(({ classe }) => {
        const n = normTxt(`${classe.nome_pt} ${classe.nome_en} ${classe.slug_canonico}`);
        return n.includes("barbaro") || n.includes("barbarian");
      })
      .reduce((acc, c) => acc + c.niveis, 0);

    const nivelLadino = resumoClasses
      .filter(({ classe }) => {
        const n = normTxt(`${classe.nome_pt} ${classe.nome_en} ${classe.slug_canonico}`);
        return n.includes("ladino") || n.includes("rogue");
      })
      .reduce((acc, c) => acc + c.niveis, 0);

    const magiasConhecidasNomes = (personagem.grimorios ?? []).flatMap((g) =>
      Object.values(g.magias_conhecidas).flatMap((ids) =>
        ids.map((id) => {
          const r = mapaRegras.get(id);
          return normTxt(`${r?.nome_pt ?? ""} ${r?.nome_en ?? ""} ${r?.slug_canonico ?? ""}`);
        })
      )
    );

    const temMagia = (termos: string[]) =>
      magiasConhecidasNomes.some((n) => termos.some((t) => n.includes(t)));

    const dadosAtaqueFurtivo =
      nivelLadino > 0 ? Math.ceil(nivelLadino / 2) : 0;

    const buffsDisponiveis = [
      ...(nivelBarbaro > 0
        ? [HABILIDADES_E_MAGIAS_BUFF.find((b) => b.id === "furia")!]
        : []),
      ...(dadosAtaqueFurtivo > 0
        ? [
            {
              id: "ataque_furtivo",
              nome: "Ataque Furtivo",
              resumo: `+${dadosAtaqueFurtivo}d6 de dano extra`,
            },
          ]
        : []),
      ...(temDuasArmas
        ? [
            {
              id: "combater_duas_armas",
              nome: "Combater com 2 Armas",
              resumo: "Ataque(s) extra(s) com penalidade (-2 leve / -4)",
            },
          ]
        : []),
      ...(temMagia(["velocidade", "haste"])
        ? [HABILIDADES_E_MAGIAS_BUFF.find((b) => b.id === "velocidade")!]
        : []),
      ...(temMagia(["escudo arcano", "shield"])
        ? [HABILIDADES_E_MAGIAS_BUFF.find((b) => b.id === "escudo_arcano")!]
        : []),
      ...(temMagia(["armadura arcana", "mage armor"])
        ? [HABILIDADES_E_MAGIAS_BUFF.find((b) => b.id === "armadura_arcana")!]
        : []),
      ...(temMagia(["bencao", "bless"])
        ? [HABILIDADES_E_MAGIAS_BUFF.find((b) => b.id === "bencao")!]
        : []),
      ...CONDICOES_UNIVERSAIS,
    ];

    const bbaIterativo: number[] = [bba];
    let bbaProx = bba - 5;
    while (bbaProx >= 1) {
      bbaIterativo.push(bbaProx);
      bbaProx -= 5;
    }

    // Rastreamento de quais campos estão sob efeito de buff/habilidade + auditoria
    const caBuffada =
      modsBuffAtrib.destreza !== 0 ||
      Boolean(buffsAtivos.armadura_arcana) ||
      Boolean(buffsAtivos.escudo_arcano) ||
      Boolean(buffsAtivos.velocidade) ||
      Boolean(buffsAtivos.furia) ||
      Boolean(buffsAtivos.investida) ||
      especializacaoCombateX > 0 ||
      buffMagiaCaArmadura !== 0 ||
      buffMagiaCaEscudo !== 0 ||
      buffMagiaCaNatural !== 0 ||
      buffMagiaCaDeflexao !== 0 ||
      buffMagiaCaEsquiva !== 0 ||
      buffMagiaCaOutros !== 0;

    const iniBuffada = modsBuffAtrib.destreza !== 0 || buffMagiaIni !== 0;
    const fortBuffada =
      modsBuffAtrib.constituicao !== 0 || penAbalado !== 0 || buffMagiaFort !== 0;
    const refBuffada =
      modsBuffAtrib.destreza !== 0 ||
      Boolean(buffsAtivos.velocidade) ||
      penAbalado !== 0 ||
      buffMagiaRef !== 0;
    const vonBuffada =
      modsBuffAtrib.sabedoria !== 0 ||
      Boolean(buffsAtivos.furia) ||
      penAbalado !== 0 ||
      buffMagiaVon !== 0;

    const auditoriaCa: Array<{ fonte: string; valor: number; buff?: boolean; ignorado?: boolean }> = [
      { fonte: "Base", valor: 10 },
      { fonte: "Destreza (efetiva)", valor: modDesCa, buff: modsBuffAtrib.destreza !== 0 },
      ...(modTamanho !== 0 ? [{ fonte: "Tamanho", valor: modTamanho }] : []),
      ...(bonusArmaduraItem > 0
        ? [
            {
              fonte: "Armadura (item)",
              valor: bonusArmaduraItem,
              ignorado: caArmadura > bonusArmaduraItem,
            },
          ]
        : []),
      ...(buffsAtivos.armadura_arcana
        ? [{ fonte: "Armadura Arcana", valor: 4, buff: true, ignorado: caArmadura > 4 }]
        : []),
      ...(buffMagiaCaArmadura > 0
        ? [{ fonte: "Magia (Armadura)", valor: buffMagiaCaArmadura, buff: true }]
        : []),
      ...(bonusEscudoItem > 0
        ? [
            {
              fonte: "Escudo (item)",
              valor: bonusEscudoItem,
              ignorado: caEscudo > bonusEscudoItem,
            },
          ]
        : []),
      ...(buffsAtivos.escudo_arcano
        ? [{ fonte: "Escudo Arcano", valor: 4, buff: true, ignorado: caEscudo > 4 }]
        : []),
      ...(buffMagiaCaEscudo > 0
        ? [{ fonte: "Magia (Escudo)", valor: buffMagiaCaEscudo, buff: true }]
        : []),
      ...(buffMagiaCaNatural !== 0
        ? [{ fonte: "Magia (Natural)", valor: buffMagiaCaNatural, buff: true }]
        : []),
      ...(buffMagiaCaDeflexao !== 0
        ? [{ fonte: "Magia (Deflexão)", valor: buffMagiaCaDeflexao, buff: true }]
        : []),
      ...(caEsquiva !== 0
        ? [{ fonte: "Esquiva (Buffs/Combate)", valor: caEsquiva, buff: true }]
        : []),
      ...(caOutrosBuffs !== 0
        ? [{ fonte: "Fúria / Investida / Outros", valor: caOutrosBuffs, buff: true }]
        : []),
      ...(bonusCaTalentos !== 0
        ? [{ fonte: "Talentos", valor: bonusCaTalentos }]
        : []),
    ];

    return {
      raca,
      nivelTotal,
      resumoClasses,
      atributosTotais,
      modsRaciais,
      melhoriasNivel,
      modsBuffAtrib,
      mods,
      bba,
      bbaIterativo,
      pvMaximo,
      caTotal,
      caToque,
      caSurpresa,
      fortBase,
      refBase,
      vonBase,
      fortitude,
      reflexos,
      vontade,
      iniciativa,
      deslocamento,
      penArmaduraTotal,
      armasInv,
      graduacoesTotais,
      periciasClasseSet,
      talentosEscolhidos,
      inventario,
      temAtaquePoderoso,
      temEspecializacaoCombate,
      temEspecializacaoAprimorada,
      dadosAtaqueFurtivo,
      buffsDisponiveis,
      caBuffada,
      iniBuffada,
      fortBuffada,
      refBuffada,
      vonBuffada,
      auditoriaCa,
    };
  }, [
    personagem,
    mapaRegras,
    buffsAtivos,
    todasMagiasBuffSistema,
    magiasBuffAtivas,
    ataquePoderosoX,
    especializacaoCombateX,
  ]);

  const handleSalvarEstadoBatalha = async () => {
    if (!personagem) return;
    setSalvandoEstado(true);
    setSalvoOk(false);

    const efeitos_ativos = Object.entries(buffsAtivos)
      .filter(([, ativo]) => ativo)
      .map(([id]) => ({
        regra_id: id,
        origem_nome: TODOS_BUFFS_REFERENCIA.find((b) => b.id === id)?.nome ?? id,
      }));

    await supabase
      .from("personagens")
      .update({
        estado_batalha: {
          pv_atual: pvAtual,
          pv_temporario: pvTemporario,
          dano_nao_letal: danoNaoLetal,
          efeitos_ativos,
        },
        atualizado_em: Date.now(),
      })
      .eq("id", personagem.id);

    setSalvandoEstado(false);
    setSalvoOk(true);
    setTimeout(() => setSalvoOk(false), 2000);
  };

  const classesDisponiveis = useMemo(
    () =>
      regras
        .filter((r) => r.tipo === "classe" || (r.tipo as string) === "prestigio")
        .sort((a, b) => a.nome_pt.localeCompare(b.nome_pt)),
    [regras]
  );

  const talentosDisponiveisApi = useMemo(
    () =>
      regras
        .filter((r) => r.tipo === "talento")
        .sort((a, b) => a.nome_pt.localeCompare(b.nome_pt)),
    [regras]
  );

  const handleConfirmarLevelUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personagem || !calculado || !upClasseId) return;

    setSalvandoLevelUp(true);
    setMsgLevelUp(null);

    const novoNivelPersonagem = calculado.nivelTotal + 1;
    const niveisNaMesmaClasse = personagem.niveis.filter(
      (n) => n.classe_id === upClasseId
    ).length;
    const novoNivelNaClasse = niveisNaMesmaClasse + 1;

    const novaEntrada = {
      nivel_personagem: novoNivelPersonagem,
      classe_id: upClasseId,
      nivel_na_classe: novoNivelNaClasse,
      pv_rolado: upPvRolado,
      melhoria_atributo:
        novoNivelPersonagem % 4 === 0 ? upMelhoriaAtributo : null,
      graduacoes_gastas: upGraduacoes,
      talentos_escolhidos: upTalentosIds.map((id) => ({
        origem: `nivel_${novoNivelPersonagem}`,
        talento_id: id,
      })),
      habilidades_ganhas_ids: [],
    };

    const novosNiveis = [...personagem.niveis, novaEntrada];
    const ganhoPv = Math.max(1, upPvRolado + calculado.mods.constituicao);
    const novoPvAtual = pvAtual + ganhoPv;

    const { error } = await supabase
      .from("personagens")
      .update({
        niveis: novosNiveis,
        estado_batalha: {
          pv_atual: novoPvAtual,
          pv_temporario: pvTemporario,
          dano_nao_letal: danoNaoLetal,
          efeitos_ativos: personagem.estado_batalha?.efeitos_ativos ?? [],
        },
        atualizado_em: Date.now(),
      })
      .eq("id", personagem.id);

    setSalvandoLevelUp(false);

    if (error) {
      setMsgLevelUp(`Erro ao salvar Level Up: ${error.message}`);
      return;
    }

    setPersonagem({ ...personagem, niveis: novosNiveis });
    setPvAtual(novoPvAtual);
    setUpMelhoriaAtributo(null);
    setUpGraduacoes({});
    setUpTalentosIds([]);
    setMsgLevelUp(`Personagem evoluído para o Nível ${novoNivelPersonagem}!`);
  };

  const itensApiDisponiveis = useMemo(
    () =>
      regras
        .filter((r) => r.tipo === "item")
        .sort((a, b) => a.nome_pt.localeCompare(b.nome_pt)),
    [regras]
  );

  const obterPesoEValorItem = (itemId: string) => {
    const arma = ARMAS_SRD_35.find((a) => a.id === itemId);
    if (arma) {
      const pesoArma =
        arma.empunhadura === "leve"
          ? 1
          : arma.empunhadura === "duas_maos"
            ? 4
            : 2;
      return { precoPo: obterPrecoArmaPo(itemId), pesoKg: pesoArma };
    }
    const mundano = ITENS_MUNDANOS_SRD_35.find((m) => m.id === itemId);
    if (mundano) {
      return { precoPo: mundano.preco_po, pesoKg: mundano.peso_kg };
    }
    const regraApi = mapaRegras.get(itemId);
    if (regraApi) {
      const json = regraApi.regra_json as Record<string, unknown>;
      const precoPo =
        typeof json?.preco_po === "number"
          ? json.preco_po
          : typeof json?.preco === "number"
            ? json.preco
            : 0;
      const pesoKg =
        typeof json?.peso_kg === "number"
          ? json.peso_kg
          : typeof json?.peso === "number"
            ? json.peso
            : 0;
      return { precoPo, pesoKg };
    }
    return { precoPo: 0, pesoKg: 0 };
  };

  const salvarInventarioNoBanco = async (
    novoInventario: NonNullable<PersonagemDB["inventario"]>
  ) => {
    if (!personagem) return;
    setSalvandoInv(true);
    setPersonagem({ ...personagem, inventario: novoInventario });
    await supabase
      .from("personagens")
      .update({ inventario: novoInventario, atualizado_em: agoraMs() })
      .eq("id", personagem.id);
    setSalvandoInv(false);
  };

  const handleAlterarQtdInventario = (instanciaId: string, delta: number) => {
    if (!personagem) return;
    const atual = personagem.inventario ?? [];
    const novo = atual
      .map((it) =>
        it.instancia_id === instanciaId
          ? { ...it, quantidade: it.quantidade + delta }
          : it
      )
      .filter((it) => it.quantidade > 0);
    void salvarInventarioNoBanco(novo);
  };

  const handleAdicionarItemDireto = (
    itemId: string,
    origem: "arma" | "api" | "mundano"
  ) => {
    if (!personagem || !itemId) return;
    const atual = personagem.inventario ?? [];
    const existente = atual.find((i) => i.item_id === itemId);
    if (existente) {
      handleAlterarQtdInventario(existente.instancia_id, 1);
      return;
    }

    let nomeItem = itemId;
    let slot = "mochila";
    let equipado = false;

    if (origem === "arma") {
      const a = ARMAS_SRD_35.find((x) => x.id === itemId);
      nomeItem = a?.nome ?? itemId;
      slot = "mao_principal";
      equipado = true;
    } else if (origem === "mundano") {
      const m = ITENS_MUNDANOS_SRD_35.find((x) => x.id === itemId);
      nomeItem = m?.nome ?? itemId;
    } else {
      const r = mapaRegras.get(itemId);
      nomeItem = r?.nome_pt ?? itemId;
      const mods = r?.regra_json?.modificadores ?? [];
      if (mods.some((m) => m.alvo === "ca.escudo")) {
        slot = "escudo";
        equipado = true;
      } else if (mods.some((m) => m.alvo === "ca.armadura")) {
        slot = "armadura";
        equipado = true;
      }
    }

    const novo = [
      ...atual,
      {
        instancia_id: `${origem}-${itemId}-${agoraMs()}`,
        item_id: itemId,
        nome: nomeItem,
        quantidade: 1,
        equipado,
        slot_corpo: slot,
      },
    ];
    void salvarInventarioNoBanco(novo);
  };

  if (carregando) {
    return (
      <div className="min-h-screen bg-black p-6 text-white">
        <div className="mx-auto max-w-5xl space-y-4">
          <div className="h-16 animate-pulse rounded-2xl bg-[#09090b]" />
          <div className="h-48 animate-pulse rounded-2xl bg-[#09090b]" />
        </div>
      </div>
    );
  }

  if (erro || !personagem || !calculado) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-black p-6 text-center text-white">
        <AlertCircle className="mb-3 h-10 w-10 text-[#f40034]" />
        <p className="text-sm text-zinc-300">{erro ?? "Erro ao carregar ficha."}</p>
        <Link
          href="/d20"
          className="mt-4 rounded-xl bg-[#f40034] px-4 py-2.5 text-xs font-semibold text-white"
        >
          Voltar para a Home
        </Link>
      </div>
    );
  }

  return (
    <div className="safe-area-inset min-h-screen w-full bg-black text-white">
      {/* Header fixo */}
      <header className="sticky top-0 z-30 border-b border-[#202026] bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/d20"
              aria-label="Voltar para a Home"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-300 hover:border-[#f40034]/50 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <D20Logo size={32} value={20} className="shrink-0" />
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-white sm:text-base">
                {personagem.nome}
              </h1>
              <p className="truncate text-[11px] text-zinc-400">
                {calculado.raca?.nome_pt ?? "Raça"} •{" "}
                {calculado.resumoClasses
                  .map((rc) => `${rc.classe.nome_pt} ${rc.niveis}`)
                  .join(" / ")}{" "}
                (Nv {calculado.nivelTotal})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSalvarEstadoBatalha}
            disabled={salvandoEstado}
            className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#f40034] px-3.5 text-xs font-semibold text-white hover:bg-[#ff1f4f] disabled:opacity-60 cursor-pointer"
          >
            {salvoOk ? (
              <>
                <Check className="h-4 w-4" />
                <span className="hidden sm:inline">Salvo</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {salvandoEstado ? "Salvando..." : "Salvar Estado"}
                </span>
              </>
            )}
          </button>
        </div>

        {/* Barra de Abas */}
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2.5 sm:px-6 lg:px-8">
          {(
            [
              { id: "combate", label: "Modo Combate", icon: Swords },
              { id: "resumo", label: "Atributos", icon: User },
              { id: "pericias", label: "Perícias", icon: Dices },
              { id: "talentos_magias", label: "Talentos & Magias", icon: BookOpen },
              { id: "inventario", label: "Inventário & Níveis", icon: Package },
              { id: "level_up", label: "Level Up", icon: TrendingUp },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setAba(id)}
              className={`flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors cursor-pointer ${
                aba === id
                  ? "bg-[#f40034] text-white shadow-[0_0_16px_-4px_rgba(244,0,52,0.8)]"
                  : "border border-zinc-800/80 bg-[#09090b] text-zinc-400 hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        {/* ================= ABA 1: MODO COMBATE ================= */}
        {aba === "combate" && (
          <div className="space-y-6">
            {/* Barra de PV + CA + TRs */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Controle de PV */}
              <section className="rounded-2xl border border-[#f40034]/40 bg-[#09090b] p-5 lg:col-span-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                    <Heart className="h-4 w-4" />
                    Pontos de Vida
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    Máx: <strong className="text-white">{calculado.pvMaximo}</strong>
                  </span>
                </div>

                <div className="mb-4 flex items-baseline justify-center gap-2">
                  <span className="font-mono text-4xl font-black tabular-nums text-white">
                    {pvAtual}
                  </span>
                  <span className="font-mono text-lg text-zinc-500">
                    / {calculado.pvMaximo}
                  </span>
                  {pvTemporario > 0 && (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs text-emerald-400">
                      +{pvTemporario} temp
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[-5, -1, 1, 5].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      onClick={() =>
                        setPvAtual((prev) =>
                          Math.min(calculado.pvMaximo, prev + delta)
                        )
                      }
                      className={`h-11 rounded-xl font-mono text-sm font-bold cursor-pointer ${
                        delta < 0
                          ? "border border-[#f40034]/40 bg-[#f40034]/15 text-[#ff4d73] hover:bg-[#f40034]/25"
                          : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                      }`}
                    >
                      {delta > 0 ? `+${delta}` : delta}
                    </button>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black px-3 py-2">
                    <span className="text-zinc-400">PV Temp</span>
                    <input
                      type="number"
                      min={0}
                      value={pvTemporario}
                      onChange={(e) =>
                        setPvTemporario(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-12 bg-transparent text-right font-mono text-white focus:outline-none"
                    />
                  </label>
                  <label className="flex items-center justify-between rounded-xl border border-zinc-800 bg-black px-3 py-2">
                    <span className="text-zinc-400">Não-Letal</span>
                    <input
                      type="number"
                      min={0}
                      value={danoNaoLetal}
                      onChange={(e) =>
                        setDanoNaoLetal(Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-12 bg-transparent text-right font-mono text-white focus:outline-none"
                    />
                  </label>
                </div>
              </section>

              {/* CA, Iniciativa, Deslocamento e TRs (clicáveis para Auditoria) */}
              <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-7">
                <button
                  type="button"
                  onClick={() =>
                    setAuditoriaModal({
                      titulo: "Classe de Armadura (CA)",
                      total: String(calculado.caTotal),
                      itens: calculado.auditoriaCa,
                    })
                  }
                  className={`rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                    calculado.caBuffada
                      ? "border-emerald-500/60 bg-emerald-500/10 shadow-[0_0_20px_-8px_rgba(16,185,129,0.6)]"
                      : "border-[#202026] bg-[#09090b] hover:border-[#f40034]/50"
                  }`}
                >
                  <Shield
                    className={`mx-auto mb-1 h-4 w-4 ${
                      calculado.caBuffada ? "text-emerald-400" : "text-[#f40034]"
                    }`}
                  />
                  <div
                    className={`font-mono text-3xl font-black tabular-nums ${
                      calculado.caBuffada ? "text-emerald-300" : "text-white"
                    }`}
                  >
                    {calculado.caTotal}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                    CA Total
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-zinc-500">
                    Toque {calculado.caToque} • Surp {calculado.caSurpresa}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setAuditoriaModal({
                      titulo: "Iniciativa",
                      total: fmtMod(calculado.iniciativa),
                      itens: [
                        {
                          fonte: "Mod. Destreza",
                          valor: calculado.mods.destreza,
                          buff: calculado.modsBuffAtrib.destreza !== 0,
                        },
                        ...(calculado.iniciativa - calculado.mods.destreza !== 0
                          ? [
                              {
                                fonte: "Talentos / Buffs",
                                valor:
                                  calculado.iniciativa - calculado.mods.destreza,
                                buff: calculado.iniBuffada,
                              },
                            ]
                          : []),
                      ],
                    })
                  }
                  className={`rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                    calculado.iniBuffada
                      ? "border-emerald-500/60 bg-emerald-500/10 shadow-[0_0_20px_-8px_rgba(16,185,129,0.6)]"
                      : "border-[#202026] bg-[#09090b] hover:border-[#f40034]/50"
                  }`}
                >
                  <Zap
                    className={`mx-auto mb-1 h-4 w-4 ${
                      calculado.iniBuffada ? "text-emerald-400" : "text-[#f40034]"
                    }`}
                  />
                  <div
                    className={`font-mono text-3xl font-black tabular-nums ${
                      calculado.iniBuffada ? "text-emerald-300" : "text-white"
                    }`}
                  >
                    {fmtMod(calculado.iniciativa)}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                    Iniciativa
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-zinc-500">
                    Desloc. {calculado.deslocamento}m
                  </p>
                </button>

                <div className="col-span-2 rounded-2xl border border-[#202026] bg-[#09090b] p-4 sm:col-span-1">
                  <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-wider text-[#f40034]">
                    Testes de Resistência
                  </p>
                  <div className="space-y-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() =>
                        setAuditoriaModal({
                          titulo: "Fortitude",
                          total: fmtMod(calculado.fortitude),
                          itens: [
                            { fonte: "Base (Classes)", valor: calculado.fortBase },
                            {
                              fonte: "Mod. Constituição",
                              valor: calculado.mods.constituicao,
                              buff: calculado.modsBuffAtrib.constituicao !== 0,
                            },
                            ...(calculado.fortitude -
                              calculado.fortBase -
                              calculado.mods.constituicao !==
                            0
                              ? [
                                  {
                                    fonte: "Talentos / Buffs",
                                    valor:
                                      calculado.fortitude -
                                      calculado.fortBase -
                                      calculado.mods.constituicao,
                                    buff: calculado.fortBuffada,
                                  },
                                ]
                              : []),
                          ],
                        })
                      }
                      className="flex w-full justify-between rounded px-1.5 py-0.5 hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-400">Fortitude</span>
                      <span
                        className={`font-mono font-bold ${
                          calculado.fortBuffada
                            ? "text-emerald-400"
                            : "text-white"
                        }`}
                      >
                        {fmtMod(calculado.fortitude)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAuditoriaModal({
                          titulo: "Reflexos",
                          total: fmtMod(calculado.reflexos),
                          itens: [
                            { fonte: "Base (Classes)", valor: calculado.refBase },
                            {
                              fonte: "Mod. Destreza",
                              valor: calculado.mods.destreza,
                              buff: calculado.modsBuffAtrib.destreza !== 0,
                            },
                            ...(calculado.reflexos -
                              calculado.refBase -
                              calculado.mods.destreza !==
                            0
                              ? [
                                  {
                                    fonte: "Talentos / Buffs",
                                    valor:
                                      calculado.reflexos -
                                      calculado.refBase -
                                      calculado.mods.destreza,
                                    buff: calculado.refBuffada,
                                  },
                                ]
                              : []),
                          ],
                        })
                      }
                      className="flex w-full justify-between rounded px-1.5 py-0.5 hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-400">Reflexos</span>
                      <span
                        className={`font-mono font-bold ${
                          calculado.refBuffada
                            ? "text-emerald-400"
                            : "text-white"
                        }`}
                      >
                        {fmtMod(calculado.reflexos)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAuditoriaModal({
                          titulo: "Vontade",
                          total: fmtMod(calculado.vontade),
                          itens: [
                            { fonte: "Base (Classes)", valor: calculado.vonBase },
                            {
                              fonte: "Mod. Sabedoria",
                              valor: calculado.mods.sabedoria,
                              buff: calculado.modsBuffAtrib.sabedoria !== 0,
                            },
                            ...(calculado.vontade -
                              calculado.vonBase -
                              calculado.mods.sabedoria !==
                            0
                              ? [
                                  {
                                    fonte: "Talentos / Buffs",
                                    valor:
                                      calculado.vontade -
                                      calculado.vonBase -
                                      calculado.mods.sabedoria,
                                    buff: calculado.vonBuffada,
                                  },
                                ]
                              : []),
                          ],
                        })
                      }
                      className="flex w-full justify-between rounded px-1.5 py-0.5 hover:bg-zinc-900 cursor-pointer"
                    >
                      <span className="text-zinc-400">Vontade</span>
                      <span
                        className={`font-mono font-bold ${
                          calculado.vonBuffada
                            ? "text-emerald-400"
                            : "text-white"
                        }`}
                      >
                        {fmtMod(calculado.vontade)}
                      </span>
                    </button>
                  </div>
                </div>
              </section>
            </div>

            {/* Armas & Rotinas de Ataque */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                <Swords className="h-4 w-4" />
                Ataques &amp; Armas (BBA{" "}
                {calculado.bbaIterativo.map((b) => fmtMod(b)).join(" / ")})
              </h2>
              {calculado.armasInv.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  Nenhuma arma cadastrada no inventário.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {calculado.armasInv.map((arma) => (
                    <div
                      key={arma.id}
                      className="rounded-xl border border-zinc-800 bg-[#121216] p-4"
                    >
                      <div className="mb-3 flex items-start justify-between gap-2 border-b border-zinc-800/80 pb-2.5">
                        <div>
                          <p className="text-sm font-bold text-white">
                            {arma.nome}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                            Crítico {arma.critico} • {arma.tipo_dano}
                          </p>
                        </div>
                        <p className="font-mono text-xs font-bold text-[#f40034]">
                          {arma.dado_dano}
                          {arma.danoTotalBonus !== 0
                            ? fmtMod(arma.danoTotalBonus)
                            : ""}
                          {buffsAtivos.ataque_furtivo &&
                          calculado.dadosAtaqueFurtivo > 0
                            ? ` +${calculado.dadosAtaqueFurtivo}d6`
                            : ""}
                        </p>
                      </div>

                      {/* Lista vertical de ataques (do maior acerto para o menor) */}
                      <div className="flex flex-col gap-1.5">
                        {arma.rotinaDetalhada.map((atq, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setArmaModalId(arma.id);
                              setIndiceAtaqueModal(idx);
                              setValorD20Modal("");
                              setValorDanoModal("");
                            }}
                            className="flex w-full items-center justify-between rounded-lg border border-zinc-800/90 bg-black px-3 py-2 text-left transition-colors hover:border-[#f40034]/60 cursor-pointer"
                          >
                            <span className="text-xs font-medium text-zinc-300">
                              {atq.rotulo}
                            </span>
                            <span className="font-mono text-sm font-black text-white">
                              {fmtMod(atq.bonus)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Sliders Dinâmicos (exibidos apenas se o personagem possuir o talento) */}
            {(calculado.temAtaquePoderoso ||
              calculado.temEspecializacaoCombate) && (
              <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
                <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                  <Sliders className="h-4 w-4" />
                  Habilidades Variáveis (Sliders)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {calculado.temAtaquePoderoso && (
                    <div className="rounded-xl border border-zinc-800 bg-[#121216] p-4">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-semibold text-white">
                          Ataque Poderoso
                        </span>
                        <span className="font-mono text-[#f40034]">
                          -{ataquePoderosoX} Atq / +{ataquePoderosoX} (1m) ou +
                          {ataquePoderosoX * 2} (2m) Dano
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(1, calculado.bba)}
                        value={ataquePoderosoX}
                        onChange={(e) =>
                          setAtaquePoderosoX(Number(e.target.value))
                        }
                        className="w-full accent-[#f40034]"
                      />
                    </div>
                  )}

                  {calculado.temEspecializacaoCombate && (
                    <div className="rounded-xl border border-zinc-800 bg-[#121216] p-4">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="font-semibold text-white">
                          {calculado.temEspecializacaoAprimorada
                            ? "Especialização em Combate Aprimorada"
                            : "Especialização em Combate"}
                        </span>
                        <span className="font-mono text-[#f40034]">
                          -{especializacaoCombateX} Atq / +
                          {especializacaoCombateX} CA (esquiva)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={
                          calculado.temEspecializacaoAprimorada
                            ? Math.max(1, calculado.bba)
                            : Math.min(5, Math.max(1, calculado.bba))
                        }
                        value={especializacaoCombateX}
                        onChange={(e) =>
                          setEspecializacaoCombateX(Number(e.target.value))
                        }
                        className="w-full accent-[#f40034]"
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Toggles Rápidos de Habilidades, Magias & Condições */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
              <h2 className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                <Flame className="h-4 w-4" />
                Habilidades, Buffs &amp; Condições
              </h2>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                {calculado.buffsDisponiveis.map((buff) => {
                  const ativo = Boolean(buffsAtivos[buff.id]);
                  return (
                    <button
                      key={buff.id}
                      type="button"
                      onClick={() =>
                        setBuffsAtivos((prev) => ({
                          ...prev,
                          [buff.id]: !prev[buff.id],
                        }))
                      }
                      className={`rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        ativo
                          ? "border-[#f40034] bg-[#f40034]/15 text-white shadow-[0_0_18px_-6px_rgba(244,0,52,0.7)]"
                          : "border-zinc-800 bg-[#121216] text-zinc-300 hover:border-zinc-700"
                      }`}
                    >
                      <p className="text-xs font-bold">{buff.nome}</p>
                      <p className="mt-0.5 text-[10px] text-zinc-400">
                        {buff.resumo}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Div dedicada exclusivamente para Magias de Buff (com busca e acesso rápido em cache) */}
              <div className="mt-5 rounded-xl border border-zinc-800/90 bg-black/60 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                    <BookOpen className="h-4 w-4" />
                    Magias de Buff
                  </h3>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {Object.values(magiasBuffAtivas).filter(Boolean).length}{" "}
                    ativa(s)
                  </span>
                </div>

                {/* Acesso Rápido (Magias selecionadas salvas em cache) */}
                {magiasBuffCacheIds.length > 0 && (
                  <div className="mb-3 space-y-1.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      Acesso Rápido (Cache)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {magiasBuffCacheIds.map((id) => {
                        const magia = todasMagiasBuffSistema.find(
                          (m) => m.id === id
                        );
                        if (!magia) return null;
                        const ativa = Boolean(magiasBuffAtivas[id]);
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => toggleMagiaBuff(id)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                              ativa
                                ? "border-[#f40034] bg-[#f40034]/20 text-white shadow-[0_0_16px_-4px_rgba(244,0,52,0.8)]"
                                : "border-zinc-800 bg-[#121216] text-zinc-300 hover:border-[#f40034]/40 hover:text-white"
                            }`}
                          >
                            {magia.nome_pt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Barra de pesquisa de todas as magias de buff do sistema */}
                <div className="relative mb-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={buscaMagiaBuff}
                    onChange={(e) => setBuscaMagiaBuff(e.target.value)}
                    placeholder="Pesquisar magia de buff (ex.: Força do Touro, Escudo Arcano, Velocidade...)"
                    className="h-10 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-9 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
                  />
                </div>

                {todasMagiasBuffSistema.length === 0 ? (
                  <p className="py-2 text-center text-xs text-zinc-500">
                    Nenhuma magia de buff com modificadores cadastrada no banco.
                  </p>
                ) : (
                  <div className="max-h-52 grid grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                    {todasMagiasBuffSistema
                      .filter((m) => {
                        const termo = buscaMagiaBuff.trim().toLowerCase();
                        if (!termo) return true;
                        return (
                          m.nome_pt.toLowerCase().includes(termo) ||
                          m.nome_en.toLowerCase().includes(termo)
                        );
                      })
                      .slice(0, 30)
                      .map((magia) => {
                        const ativa = Boolean(magiasBuffAtivas[magia.id]);
                        const resumoMods = (
                          magia.regra_json?.modificadores ?? []
                        )
                          .map((m) => `${m.alvo} (${m.formula})`)
                          .join(", ");

                        return (
                          <button
                            key={magia.id}
                            type="button"
                            onClick={() => toggleMagiaBuff(magia.id)}
                            className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer ${
                              ativa
                                ? "border-[#f40034] bg-[#f40034]/15 text-white shadow-[0_0_14px_-4px_rgba(244,0,52,0.7)]"
                                : "border-zinc-800/80 bg-[#121216] text-zinc-300 hover:border-zinc-700"
                            }`}
                          >
                            <p className="truncate text-xs font-bold">
                              {magia.nome_pt}
                            </p>
                            {resumoMods && (
                              <p className="mt-0.5 truncate font-mono text-[10px] text-zinc-400">
                                {resumoMods}
                              </p>
                            )}
                          </button>
                        );
                      })}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {/* ================= ABA 2: RESUMO & ATRIBUTOS ================= */}
        {aba === "resumo" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {ATRIBUTOS_LABEL.map(({ chave, sigla, nome }) => {
                const buffVal = calculado.modsBuffAtrib[chave];
                const buffado = buffVal !== 0;

                return (
                  <button
                    key={chave}
                    type="button"
                    onClick={() =>
                      setAuditoriaModal({
                        titulo: `Atributo: ${nome} (${sigla})`,
                        total: `${calculado.atributosTotais[chave]} (${fmtMod(calculado.mods[chave])})`,
                        itens: [
                          {
                            fonte: "Base",
                            valor: personagem.atributos_base?.[chave] ?? 10,
                          },
                          ...(calculado.modsRaciais[chave] !== 0
                            ? [
                                {
                                  fonte: "Raça",
                                  valor: calculado.modsRaciais[chave],
                                },
                              ]
                            : []),
                          ...(calculado.melhoriasNivel[chave] !== 0
                            ? [
                                {
                                  fonte: "Melhorias de Nível",
                                  valor: calculado.melhoriasNivel[chave],
                                },
                              ]
                            : []),
                          ...(buffVal !== 0
                            ? [
                                {
                                  fonte: "Buffs / Magias Ativas",
                                  valor: buffVal,
                                  buff: true,
                                },
                              ]
                            : []),
                        ],
                      })
                    }
                    className={`rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                      buffado
                        ? "border-emerald-500/60 bg-emerald-500/10 shadow-[0_0_20px_-8px_rgba(16,185,129,0.6)]"
                        : "border-[#202026] bg-[#09090b] hover:border-[#f40034]/50"
                    }`}
                  >
                    <p
                      className={`font-mono text-xs font-bold ${
                        buffado ? "text-emerald-400" : "text-[#f40034]"
                      }`}
                    >
                      {sigla}
                    </p>
                    <p
                      className={`mt-1 font-mono text-3xl font-black tabular-nums ${
                        buffado ? "text-emerald-300" : "text-white"
                      }`}
                    >
                      {calculado.atributosTotais[chave]}
                    </p>
                    <p
                      className={`mt-1 inline-block rounded-lg bg-black px-2.5 py-0.5 font-mono text-sm font-bold ${
                        buffado ? "text-emerald-400" : "text-[#f40034]"
                      }`}
                    >
                      {fmtMod(calculado.mods[chave])}
                    </p>
                    <p className="mt-1.5 text-[11px] text-zinc-500">{nome}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 text-sm">
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-[11px] uppercase text-zinc-500">Jogador</p>
                  <p className="font-semibold text-white">
                    {personagem.jogador_nome}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase text-zinc-500">
                    Tendência
                  </p>
                  <p className="font-semibold text-white">
                    {personagem.tendencia}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase text-zinc-500">Tamanho</p>
                  <p className="font-semibold capitalize text-white">
                    {personagem.tamanho}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] uppercase text-zinc-500">
                    BBA Fracionário
                  </p>
                  <p className="font-semibold text-white">
                    {personagem.configuracoes?.usar_bba_fracionario
                      ? "Ativado"
                      : "Padrão"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= ABA 3: PERÍCIAS ================= */}
        {aba === "pericias" && (
          <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#f40034]">
                Perícias
              </h2>
              <button
                type="button"
                onClick={() => setApenasPericiasTreinadas((p) => !p)}
                className="rounded-xl border border-zinc-800 bg-black px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-[#f40034]/50 cursor-pointer"
              >
                {apenasPericiasTreinadas ? "Mostrar Todas" : "Apenas Treinadas"}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {PERICIAS_SRD_35.filter((p) =>
                apenasPericiasTreinadas
                  ? (calculado.graduacoesTotais[p.id] ?? 0) > 0
                  : true
              ).map((p) => {
                const grad = calculado.graduacoesTotais[p.id] ?? 0;
                const modA = calculado.mods[p.atributo];
                const pen = p.penalidadeArmadura
                  ? calculado.penArmaduraTotal
                  : 0;
                const total = grad + modA + pen;
                const periciaBuffada = calculado.modsBuffAtrib[p.atributo] !== 0;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setAuditoriaModal({
                        titulo: `Perícia: ${p.nome}`,
                        total: fmtMod(total),
                        itens: [
                          { fonte: "Graduações", valor: grad },
                          {
                            fonte: `Mod. ${p.atributo.slice(0, 3).toUpperCase()}`,
                            valor: modA,
                            buff: periciaBuffada,
                          },
                          ...(pen < 0
                            ? [{ fonte: "Penalidade de Armadura", valor: pen }]
                            : []),
                        ],
                      })
                    }
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs transition-all cursor-pointer ${
                      periciaBuffada
                        ? "border-emerald-500/50 bg-emerald-500/10"
                        : "border-zinc-800/80 bg-[#121216] hover:border-[#f40034]/40"
                    }`}
                  >
                    <div>
                      <p className="font-medium text-white">{p.nome}</p>
                      <p className="font-mono text-[10px] text-zinc-500">
                        {p.atributo.slice(0, 3).toUpperCase()} {fmtMod(modA)} •{" "}
                        {grad} grad{pen < 0 ? ` • ${pen} arm` : ""}
                      </p>
                    </div>
                    <span
                      className={`font-mono text-sm font-bold ${
                        periciaBuffada ? "text-emerald-400" : "text-[#f40034]"
                      }`}
                    >
                      {fmtMod(total)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= ABA 4: TALENTOS & MAGIAS ================= */}
        {aba === "talentos_magias" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                <Award className="h-4 w-4" />
                Talentos ({calculado.talentosEscolhidos.length})
              </h2>
              {calculado.talentosEscolhidos.length === 0 ? (
                <p className="text-xs text-zinc-500">Nenhum talento salvo.</p>
              ) : (
                <div className="space-y-2">
                  {calculado.talentosEscolhidos.map((tc, i) => {
                    const reg = mapaRegras.get(tc.talento_id);
                    const arma = tc.alvo_arma_id
                      ? ARMAS_SRD_35.find((a) => a.id === tc.alvo_arma_id)
                      : null;
                    return (
                      <div
                        key={`${tc.talento_id}-${i}`}
                        className="rounded-xl border border-zinc-800 bg-[#121216] p-3"
                      >
                        <p className="text-xs font-bold text-white">
                          {reg?.nome_pt ?? tc.talento_id}
                          {arma ? ` (${arma.nome})` : ""}
                        </p>
                        {reg?.regra_json?.descricao && (
                          <p className="mt-0.5 text-[11px] text-zinc-400">
                            {reg.regra_json.descricao}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
              <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                <BookOpen className="h-4 w-4" />
                Grimório &amp; Magias
              </h2>
              {!personagem.grimorios || personagem.grimorios.length === 0 ? (
                <p className="text-xs text-zinc-500">
                  Nenhuma magia cadastrada.
                </p>
              ) : (
                <div className="space-y-3">
                  {personagem.grimorios.map((g, idx) => (
                    <div key={idx} className="space-y-2">
                      <p className="text-xs font-semibold text-zinc-300">
                        {g.nome_grimorio}
                      </p>
                      {Object.entries(g.magias_conhecidas).map(
                        ([circulo, ids]) =>
                          ids.length > 0 && (
                            <div key={circulo} className="space-y-1">
                              <p className="font-mono text-[10px] uppercase text-[#f40034]">
                                {circulo.replace("_", " ")}
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {ids.map((id) => (
                                  <span
                                    key={id}
                                    className="rounded-lg border border-zinc-800 bg-[#121216] px-2.5 py-1 text-xs text-white"
                                  >
                                    {mapaRegras.get(id)?.nome_pt ?? id}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ================= ABA 5: INVENTÁRIO & PROGRESSÃO ================= */}
        {aba === "inventario" &&
          (() => {
            let pesoTotalKg = 0;
            let valorTotalPo = 0;
            for (const item of calculado.inventario) {
              const { precoPo, pesoKg } = obterPesoEValorItem(item.item_id);
              pesoTotalKg += pesoKg * item.quantidade;
              valorTotalPo += precoPo * item.quantidade;
            }
            pesoTotalKg = Math.round(pesoTotalKg * 100) / 100;
            valorTotalPo = Math.round(valorTotalPo * 100) / 100;

            return (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                      <Package className="h-4 w-4" />
                      Inventário ({calculado.inventario.length})
                      {salvandoInv && (
                        <span className="font-mono text-[10px] text-zinc-400">
                          (salvando...)
                        </span>
                      )}
                    </h2>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-black px-2.5 py-1 font-mono text-[11px] text-zinc-300">
                        <Scale className="h-3.5 w-3.5 text-[#f40034]" />
                        {pesoTotalKg} kg
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-[#f40034]/40 bg-[#f40034]/10 px-2.5 py-1 font-mono text-[11px] font-bold text-white">
                        <Coins className="h-3.5 w-3.5 text-[#f40034]" />
                        {valorTotalPo} PO
                      </span>
                      <button
                        type="button"
                        onClick={() => setPainelAddItemAberto((prev) => !prev)}
                        aria-label="Adicionar item ao inventário"
                        title="Adicionar arma ou item"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f40034] text-white hover:bg-[#ff1f4f] cursor-pointer"
                      >
                        {painelAddItemAberto ? (
                          <X className="h-4 w-4" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Painel inline de busca e adição de itens */}
                  {painelAddItemAberto &&
                    (() => {
                      const termo = buscaItemInv.trim().toLowerCase();
                      const catalogoUnificado: Array<{
                        id: string;
                        nome: string;
                        origem: "arma" | "api" | "mundano";
                        detalhe: string;
                        pesoKg: number;
                        precoPo: number;
                      }> = [];

                      if (tipoAddItem === "todos" || tipoAddItem === "arma") {
                        for (const a of ARMAS_SRD_35) {
                          const { pesoKg, precoPo } = obterPesoEValorItem(a.id);
                          catalogoUnificado.push({
                            id: a.id,
                            nome: a.nome,
                            origem: "arma",
                            detalhe: `Arma • ${a.dado_dano} (${a.critico})`,
                            pesoKg,
                            precoPo,
                          });
                        }
                      }
                      if (tipoAddItem === "todos" || tipoAddItem === "api") {
                        for (const r of itensApiDisponiveis) {
                          const { pesoKg, precoPo } = obterPesoEValorItem(r.id);
                          catalogoUnificado.push({
                            id: r.id,
                            nome: r.nome_pt,
                            origem: "api",
                            detalhe: "Armadura / Escudo (API)",
                            pesoKg,
                            precoPo,
                          });
                        }
                      }
                      if (tipoAddItem === "todos" || tipoAddItem === "mundano") {
                        for (const m of ITENS_MUNDANOS_SRD_35) {
                          catalogoUnificado.push({
                            id: m.id,
                            nome: m.nome,
                            origem: "mundano",
                            detalhe:
                              m.categoria === "kit"
                                ? "Kit"
                                : "Item Mundano",
                            pesoKg: m.peso_kg,
                            precoPo: m.preco_po,
                          });
                        }
                      }

                      const filtrados = catalogoUnificado.filter((c) =>
                        termo ? c.nome.toLowerCase().includes(termo) : true
                      );

                      return (
                        <div className="mb-4 rounded-xl border border-[#f40034]/35 bg-black/70 p-3.5">
                          <div className="mb-2.5 flex flex-wrap gap-1.5">
                            {(
                              [
                                { id: "todos", label: "Todos" },
                                { id: "arma", label: "Armas" },
                                { id: "api", label: "Armaduras/API" },
                                { id: "mundano", label: "Kits/Itens" },
                              ] as const
                            ).map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setTipoAddItem(tab.id)}
                                className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold cursor-pointer ${
                                  tipoAddItem === tab.id
                                    ? "bg-[#f40034] text-white"
                                    : "border border-zinc-800 bg-[#121216] text-zinc-400 hover:text-white"
                                }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>

                          <div className="relative mb-2.5">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                            <input
                              type="text"
                              value={buscaItemInv}
                              onChange={(e) => setBuscaItemInv(e.target.value)}
                              placeholder="Buscar arma, armadura, kit ou item..."
                              className="h-10 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-9 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
                            />
                          </div>

                          <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                            {filtrados.length === 0 ? (
                              <p className="py-3 text-center text-xs text-zinc-500">
                                Nenhum item encontrado.
                              </p>
                            ) : (
                              filtrados.slice(0, 40).map((it) => (
                                <div
                                  key={`${it.origem}-${it.id}`}
                                  className="flex items-center justify-between gap-2 rounded-lg border border-zinc-800/80 bg-[#121216] px-3 py-2 text-xs"
                                >
                                  <div className="min-w-0">
                                    <p className="truncate font-medium text-white">
                                      {it.nome}
                                    </p>
                                    <p className="font-mono text-[10px] text-zinc-400">
                                      {it.detalhe} • {it.pesoKg} kg •{" "}
                                      {it.precoPo} PO
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleAdicionarItemDireto(
                                        it.id,
                                        it.origem
                                      )
                                    }
                                    className="flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#f40034] px-2.5 text-[11px] font-semibold text-white hover:bg-[#ff1f4f] cursor-pointer"
                                  >
                                    <Plus className="h-3.5 w-3.5" />
                                    <span>Add</span>
                                  </button>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })()}

                  {calculado.inventario.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-zinc-800 bg-black/50 p-6 text-center text-xs text-zinc-500">
                      Inventário vazio. Clique no{" "}
                      <span className="font-mono text-[#f40034]">+</span> acima
                      para adicionar armas ou itens.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {calculado.inventario.map((item) => {
                        const { precoPo, pesoKg } = obterPesoEValorItem(
                          item.item_id
                        );
                        const subPeso =
                          Math.round(pesoKg * item.quantidade * 100) / 100;
                        const subValor =
                          Math.round(precoPo * item.quantidade * 100) / 100;

                        return (
                          <div
                            key={item.instancia_id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800 bg-[#121216] px-3 py-2.5 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-white">
                                {item.nome ??
                                  mapaRegras.get(item.item_id)?.nome_pt ??
                                  item.item_id}
                              </p>
                              <p className="font-mono text-[10px] text-zinc-400">
                                {subPeso} kg • {subValor} PO • {item.slot_corpo}
                                {item.equipado ? " • Equipado" : ""}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  handleAlterarQtdInventario(
                                    item.instancia_id,
                                    -1
                                  )
                                }
                                aria-label="Diminuir ou remover item"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/60 cursor-pointer"
                              >
                                {item.quantidade === 1 ? (
                                  <Trash2 className="h-3.5 w-3.5 text-[#f40034]" />
                                ) : (
                                  <Minus className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <span className="w-6 text-center font-mono font-bold text-white">
                                {item.quantidade}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleAlterarQtdInventario(
                                    item.instancia_id,
                                    1
                                  )
                                }
                                aria-label="Aumentar quantidade"
                                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/60 cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f40034]">
                    <Layers className="h-4 w-4" />
                    Histórico de Níveis
                  </h2>
                  <div className="space-y-2">
                    {personagem.niveis.map((nv) => (
                      <div
                        key={nv.nivel_personagem}
                        className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#121216] px-3 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="rounded bg-black px-2 py-0.5 font-mono font-bold text-[#f40034]">
                            Nv {nv.nivel_personagem}
                          </span>
                          <span className="font-semibold text-white">
                            {mapaRegras.get(nv.classe_id)?.nome_pt ??
                              nv.classe_id}{" "}
                            {nv.nivel_na_classe}
                          </span>
                        </div>
                        <span className="font-mono text-zinc-400">
                          PV +{nv.pv_rolado}
                          {nv.melhoria_atributo
                            ? ` • +1 ${nv.melhoria_atributo.slice(0, 3).toUpperCase()}`
                            : ""}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            );
          })()}

        {/* ================= ABA 6: LEVEL UP ================= */}
        {aba === "level_up" &&
          (() => {
            const proximoNivel = calculado.nivelTotal + 1;
            const classeUp = classesDisponiveis.find(
              (c) => c.id === upClasseId
            );
            const dvUp = classeUp?.regra_json?.dado_vida ?? 8;
            const nivelNaClasseUp =
              personagem.niveis.filter((n) => n.classe_id === upClasseId)
                .length + 1;
            const temMelhoriaAtrib = proximoNivel % 4 === 0;

            const normCls = `${classeUp?.nome_pt ?? ""} ${classeUp?.slug_canonico ?? ""}`
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "");
            const bonusTalentoClasse =
              (normCls.includes("guerreiro") || normCls.includes("fighter")) &&
              (nivelNaClasseUp === 1 || nivelNaClasseUp % 2 === 0)
                ? 1
                : 0;
            const vagasTalentoUp =
              (proximoNivel % 3 === 0 ? 1 : 0) + bonusTalentoClasse;

            const periciasDaClasseUp = obterPericiasDeClasse(
              classeUp?.nome_pt,
              classeUp?.slug_canonico,
              classeUp?.regra_json?.pericias_de_classe
            );

            const ptsPericiaUp =
              Math.max(
                1,
                (classeUp?.regra_json?.pontos_pericia_por_nivel ?? 2) +
                  calculado.mods.inteligencia
              ) + (calculado.raca?.regra_json?.pontos_pericia_extra_por_nivel ?? 0);

            const ptsGastosUp = Object.entries(upGraduacoes).reduce(
              (acc, [k, v]) => acc + v * (periciasDaClasseUp.has(k) ? 1 : 2),
              0
            );
            const ptsRestantesUp = ptsPericiaUp - ptsGastosUp;

            const alterarGradUp = (periciaId: string, delta: number) => {
              const ehClasse = periciasDaClasseUp.has(periciaId);
              const teto = ehClasse
                ? proximoNivel + 3
                : Math.floor((proximoNivel + 3) / 2);
              const custo = ehClasse ? 1 : 2;
              const jaTem = calculado.graduacoesTotais[periciaId] ?? 0;

              setUpGraduacoes((prev) => {
                const atual = prev[periciaId] ?? 0;
                const prox = atual + delta;
                if (prox < 0 || jaTem + prox > teto) return prev;
                if (delta > 0 && ptsRestantesUp < custo) return prev;
                if (prox === 0) {
                  const copia = { ...prev };
                  delete copia[periciaId];
                  return copia;
                }
                return { ...prev, [periciaId]: prox };
              });
            };

            return (
              <form
                onSubmit={handleConfirmarLevelUp}
                className="mx-auto max-w-3xl space-y-6"
              >
                <section className="rounded-2xl border border-[#f40034]/40 bg-[#09090b] p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#f40034]">
                        <TrendingUp className="h-4 w-4" />
                        Subir para o Nível {proximoNivel}
                      </h2>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Escolha a classe (ou multiclasse), role os PV e distribua
                        perícias e talentos do novo nível.
                      </p>
                    </div>
                    <span className="rounded-full border border-[#f40034]/40 bg-[#f40034]/15 px-3 py-1 font-mono text-xs font-bold text-white">
                      Nv {calculado.nivelTotal} → {proximoNivel}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                        Classe do Nível {proximoNivel}
                      </label>
                      <select
                        value={upClasseId}
                        onChange={(e) => {
                          const id = e.target.value;
                          const c = classesDisponiveis.find((x) => x.id === id);
                          const dv = c?.regra_json?.dado_vida ?? 8;
                          setUpClasseId(id);
                          setUpPvRolado(Math.floor(dv / 2) + 1);
                          setUpGraduacoes({});
                          setUpTalentosIds([]);
                        }}
                        className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none"
                      >
                        {classesDisponiveis.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nome_pt} (d{c.regra_json?.dado_vida ?? 8})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                        PV Rolado (1d{dvUp}) + CON ({fmtMod(calculado.mods.constituicao)})
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          max={dvUp}
                          value={upPvRolado}
                          onChange={(e) =>
                            setUpPvRolado(
                              Math.min(dvUp, Math.max(1, Number(e.target.value) || 1))
                            )
                          }
                          className="h-12 flex-1 rounded-xl border border-zinc-800 bg-[#121216] px-4 font-mono text-base font-bold text-white focus:border-[#f40034] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setUpPvRolado(Math.floor(Math.random() * dvUp) + 1)
                          }
                          title={`Rolar 1d${dvUp}`}
                          className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#f40034]/40 bg-[#f40034]/15 text-[#f40034] hover:bg-[#f40034]/25 cursor-pointer"
                        >
                          <Dices className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {temMelhoriaAtrib && (
                    <div className="mt-4 space-y-1.5">
                      <label className="block text-xs font-medium uppercase tracking-wider text-[#f40034]">
                        Melhoria de Atributo (+1 no Nível {proximoNivel})
                      </label>
                      <select
                        required
                        value={upMelhoriaAtributo ?? ""}
                        onChange={(e) =>
                          setUpMelhoriaAtributo(
                            (e.target.value as ChaveAtributo) || null
                          )
                        }
                        className="h-12 w-full rounded-xl border border-[#f40034]/50 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none"
                      >
                        <option value="">Escolha o atributo (+1)...</option>
                        {ATRIBUTOS_LABEL.map((a) => (
                          <option key={a.chave} value={a.chave}>
                            +1 {a.nome} ({a.sigla})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </section>

                {/* Perícias do novo nível */}
                <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#f40034]">
                      Perícias do Nível {proximoNivel}
                    </h3>
                    <span className="rounded-lg border border-[#f40034]/40 bg-[#f40034]/10 px-2.5 py-1 font-mono text-xs font-bold text-white">
                      Restantes: {ptsRestantesUp} / {ptsPericiaUp}
                    </span>
                  </div>
                  <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                    {PERICIAS_SRD_35.filter((p) =>
                      periciasDaClasseUp.has(p.id)
                    ).map((p) => {
                      const jaTem = calculado.graduacoesTotais[p.id] ?? 0;
                      const novo = upGraduacoes[p.id] ?? 0;
                      return (
                        <div
                          key={p.id}
                          className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#121216] px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-medium text-white">{p.nome}</p>
                            <p className="font-mono text-[10px] text-zinc-500">
                              Atual: {jaTem} grad • Teto: {proximoNivel + 3}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => alterarGradUp(p.id, -1)}
                              disabled={novo <= 0}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 disabled:opacity-35 cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-6 text-center font-mono font-bold text-[#f40034]">
                              +{novo}
                            </span>
                            <button
                              type="button"
                              onClick={() => alterarGradUp(p.id, 1)}
                              disabled={
                                ptsRestantesUp < 1 ||
                                jaTem + novo >= proximoNivel + 3
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 disabled:opacity-35 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Talentos desbloqueados no novo nível (com validação de pré-requisitos) */}
                {vagasTalentoUp > 0 &&
                  (() => {
                    const jaPossuiIds = new Set(
                      calculado.talentosEscolhidos.map((tc) => tc.talento_id)
                    );
                    const todosIdsSelecionados = [
                      ...calculado.talentosEscolhidos.map((tc) => tc.talento_id),
                      ...upTalentosIds,
                    ];
                    const slugsPossuidos = new Set<string>();
                    const nomesPossuidos = new Set<string>();
                    for (const tid of todosIdsSelecionados) {
                      const reg = mapaRegras.get(tid);
                      if (reg) {
                        slugsPossuidos.add(reg.slug_canonico.toLowerCase());
                        nomesPossuidos.add(reg.nome_pt.toLowerCase());
                      }
                    }

                    const atribsPosUp = { ...calculado.atributosTotais };
                    if (temMelhoriaAtrib && upMelhoriaAtributo) {
                      atribsPosUp[upMelhoriaAtributo] += 1;
                    }

                    const gradsPosUp = { ...calculado.graduacoesTotais };
                    for (const [k, v] of Object.entries(upGraduacoes)) {
                      gradsPosUp[k] = (gradsPosUp[k] ?? 0) + v;
                    }

                    const taxaBbaUp = classeUp?.regra_json?.taxa_bba ?? 1.0;
                    const bbaAntesNaClasse = Math.floor(
                      (nivelNaClasseUp - 1) * taxaBbaUp
                    );
                    const bbaDepoisNaClasse = Math.floor(
                      nivelNaClasseUp * taxaBbaUp
                    );
                    const bbaPosUp =
                      calculado.bba + (bbaDepoisNaClasse - bbaAntesNaClasse);

                    const ctxUp = {
                      nivelPersonagem: proximoNivel,
                      bba: bbaPosUp,
                      atributosTotais: atribsPosUp,
                      graduacoes: gradsPosUp,
                      talentosEscolhidosSlugs: slugsPossuidos,
                      talentosEscolhidosNomes: nomesPossuidos,
                      ehConjurador:
                        (personagem.grimorios?.length ?? 0) > 0 ||
                        Boolean(classeUp?.regra_json?.atributo_conjuracao),
                    };

                    return (
                      <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5">
                        <div className="mb-3 flex items-center justify-between">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#f40034]">
                            Novos Talentos ({upTalentosIds.length} /{" "}
                            {vagasTalentoUp})
                          </h3>
                        </div>
                        <div className="max-h-72 grid grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                          {talentosDisponiveisApi.map((t) => {
                            const marcado = upTalentosIds.includes(t.id);
                            const jaPossui = jaPossuiIds.has(t.id);
                            const { atendido, faltando } =
                              validarPreRequisitosTalento(
                                t.regra_json?.pre_requisitos,
                                ctxUp,
                                talentosDisponiveisApi
                              );
                            const limiteAtingido =
                              !marcado &&
                              upTalentosIds.length >= vagasTalentoUp;
                            const bloqueado =
                              !marcado &&
                              (jaPossui || !atendido || limiteAtingido);

                            return (
                              <button
                                key={t.id}
                                type="button"
                                disabled={bloqueado}
                                onClick={() =>
                                  setUpTalentosIds((prev) =>
                                    prev.includes(t.id)
                                      ? prev.filter((x) => x !== t.id)
                                      : !jaPossui &&
                                          atendido &&
                                          prev.length < vagasTalentoUp
                                        ? [...prev, t.id]
                                        : prev
                                  )
                                }
                                className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                                  marcado
                                    ? "border-[#f40034] bg-[#f40034]/15 text-white cursor-pointer"
                                    : bloqueado
                                      ? "border-zinc-800/60 bg-[#0d0d11] text-zinc-500 opacity-60 cursor-not-allowed"
                                      : "border-zinc-800 bg-[#121216] text-zinc-200 hover:border-zinc-700 cursor-pointer"
                                }`}
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-semibold">
                                    {t.nome_pt}
                                    {jaPossui && (
                                      <span className="ml-1.5 font-mono text-[10px] text-zinc-400">
                                        (Já possui)
                                      </span>
                                    )}
                                  </p>
                                  {t.regra_json?.descricao && (
                                    <p className="mt-0.5 line-clamp-2 text-[10px] text-zinc-400">
                                      {t.regra_json.descricao}
                                    </p>
                                  )}
                                  {!jaPossui && !atendido && faltando.length > 0 && (
                                    <p className="mt-1 flex items-center gap-1 font-mono text-[10px] text-[#f40034]">
                                      <Lock className="h-3 w-3 shrink-0" />
                                      <span>Requer: {faltando.join(", ")}</span>
                                    </p>
                                  )}
                                </div>
                                <span
                                  className={`mt-0.5 h-4 w-4 shrink-0 rounded border ${
                                    marcado
                                      ? "border-[#f40034] bg-[#f40034]"
                                      : "border-zinc-600 bg-black"
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })()}

                {msgLevelUp && (
                  <p className="rounded-xl border border-[#f40034]/40 bg-[#f40034]/10 px-4 py-3 text-xs text-white">
                    {msgLevelUp}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={salvandoLevelUp || !upClasseId}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#f40034] text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(244,0,52,0.85)] hover:bg-[#ff1f4f] disabled:opacity-60 cursor-pointer"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>
                    {salvandoLevelUp
                      ? "Salvando evolução..."
                      : `Confirmar Level Up (Nível ${proximoNivel})`}
                  </span>
                </button>
              </form>
            );
          })()}
      </main>

      {/* Pop-up personalizado de Auditoria Matemática (breakdown de bônus) */}
      {auditoriaModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-auditoria-modal"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#202026] bg-[#09090b] p-5 shadow-[0_0_50px_-15px_rgba(244,0,52,0.45)]">
            <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h2
                  id="titulo-auditoria-modal"
                  className="text-sm font-bold text-white"
                >
                  {auditoriaModal.titulo}
                </h2>
                <p className="text-[11px] text-zinc-400">
                  Detalhamento da soma de efeitos
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuditoriaModal(null)}
                aria-label="Fechar"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-2">
              {auditoriaModal.itens.map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs ${
                    item.ignorado
                      ? "border-zinc-800/60 bg-black/40 text-zinc-500 line-through"
                      : item.buff
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                        : "border-zinc-800 bg-[#121216] text-zinc-200"
                  }`}
                >
                  <span>
                    {item.fonte}
                    {item.ignorado && (
                      <span className="ml-1.5 text-[10px] no-underline text-zinc-500">
                        (sobreposto)
                      </span>
                    )}
                  </span>
                  <span className="font-mono font-bold">
                    {item.fonte === "Base"
                      ? item.valor
                      : fmtMod(item.valor)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl border border-[#f40034]/40 bg-[#f40034]/10 px-3.5 py-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-200">
                Total
              </span>
              <span className="font-mono text-lg font-black text-white">
                {auditoriaModal.total}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Pop-up de Rolagem de Ataque (d20) & Dano da Arma */}
      {armaModalId &&
        (() => {
          const armaModal = calculado.armasInv.find(
            (a) => a.id === armaModalId
          );
          if (!armaModal) return null;

          const bonusAtaqueAtual =
            armaModal.rotina[indiceAtaqueModal] ?? armaModal.rotina[0] ?? 0;
          const d20Num =
            valorD20Modal.trim() !== "" ? Number(valorD20Modal) : null;
          const totalAcerto =
            d20Num !== null && !Number.isNaN(d20Num)
              ? d20Num + bonusAtaqueAtual
              : null;
          const margemCritico = obterMargemInicioCritico(armaModal.critico);
          const ehAmeacaCritico = d20Num !== null && d20Num >= margemCritico;
          const ehFalhaCritica = d20Num === 1;

          const infoDado = parseDadoArma(armaModal.dado_dano);
          const danoNum =
            valorDanoModal.trim() !== "" ? Number(valorDanoModal) : null;
          const totalDano =
            danoNum !== null && !Number.isNaN(danoNum)
              ? Math.max(1, danoNum + armaModal.danoTotalBonus)
              : null;

          const rolarD20 = () => {
            if (girandoD20) return;
            setGirandoD20(true);
            const resultado = Math.floor(Math.random() * 20) + 1;
            setTimeout(() => {
              setValorD20Modal(String(resultado));
              setGirandoD20(false);
            }, 450);
          };

          const rolarDano = () => {
            if (girandoDano) return;
            setGirandoDano(true);
            const resultado = rolarDadoArma(armaModal.dado_dano);
            setTimeout(() => {
              setValorDanoModal(String(resultado));
              setGirandoDano(false);
            }, 350);
          };

          return (
            <div
              className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
              role="dialog"
              aria-modal="true"
              aria-labelledby="titulo-modal-ataque"
            >
              <div className="w-full max-w-md rounded-2xl border border-[#202026] bg-[#09090b] p-5 shadow-[0_0_50px_-15px_rgba(244,0,52,0.45)] sm:p-6">
                <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <h2
                      id="titulo-modal-ataque"
                      className="text-base font-bold text-white"
                    >
                      {armaModal.nome}
                    </h2>
                    <p className="font-mono text-[11px] text-zinc-400">
                      {armaModal.dado_dano}
                      {armaModal.danoTotalBonus !== 0
                        ? fmtMod(armaModal.danoTotalBonus)
                        : ""}{" "}
                      • Crítico {armaModal.critico}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setArmaModalId(null)}
                    aria-label="Fechar"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Seletor de ataque iterativo se houver mais de 1 ataque */}
                {armaModal.rotina.length > 1 && (
                  <div className="mb-4 flex flex-wrap gap-1.5">
                    {armaModal.rotina.map((bonus, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setIndiceAtaqueModal(idx)}
                        className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold cursor-pointer ${
                          indiceAtaqueModal === idx
                            ? "bg-[#f40034] text-white"
                            : "border border-zinc-800 bg-black text-zinc-400 hover:text-white"
                        }`}
                      >
                        {idx + 1}º ({fmtMod(bonus)})
                      </button>
                    ))}
                  </div>
                )}

                <div className="space-y-4">
                  {/* Bloco d20 (Acerto) */}
                  <div className="rounded-xl border border-zinc-800 bg-[#121216] p-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-zinc-300">
                        Jogada de Ataque (d20)
                      </span>
                      <span className="font-mono text-zinc-400">
                        Bônus: {fmtMod(bonusAtaqueAtual)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={1}
                        max={20}
                        placeholder="1 a 20"
                        value={valorD20Modal}
                        onChange={(e) => setValorD20Modal(e.target.value)}
                        className="h-12 flex-1 rounded-xl border border-zinc-800 bg-black px-3 font-mono text-base font-bold text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={rolarD20}
                        title="Rolar 1d20"
                        aria-label="Rolar 1d20"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#f40034]/40 bg-[#f40034]/15 hover:bg-[#f40034]/25 cursor-pointer"
                      >
                        <D20Logo
                          size={32}
                          value={d20Num && d20Num >= 1 && d20Num <= 20 ? d20Num : 20}
                          className={girandoD20 ? "animate-d20-spin" : ""}
                        />
                      </button>
                    </div>

                    {totalAcerto !== null && (
                      <div className="mt-3 flex items-center justify-between rounded-lg bg-black px-3 py-2">
                        <span className="text-xs text-zinc-400">
                          Total do Acerto
                        </span>
                        <div className="flex items-center gap-2">
                          {ehAmeacaCritico && (
                            <span className="rounded bg-[#f40034]/20 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#ff4d73]">
                              Crítico!
                            </span>
                          )}
                          {ehFalhaCritica && (
                            <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-zinc-400">
                              Falha Crítica
                            </span>
                          )}
                          <span className="font-mono text-xl font-black text-white">
                            {totalAcerto}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bloco Dano (Dado da Arma) */}
                  <div className="rounded-xl border border-zinc-800 bg-[#121216] p-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase tracking-wider text-zinc-300">
                        Dano ({armaModal.dado_dano})
                      </span>
                      <span className="font-mono text-zinc-400">
                        {infoDado.min} a {infoDado.max} (
                        {fmtMod(armaModal.danoTotalBonus)})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={infoDado.min}
                        max={infoDado.max}
                        placeholder={`${infoDado.min} a ${infoDado.max}`}
                        value={valorDanoModal}
                        onChange={(e) => setValorDanoModal(e.target.value)}
                        className="h-12 flex-1 rounded-xl border border-zinc-800 bg-black px-3 font-mono text-base font-bold text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={rolarDano}
                        title={`Rolar ${armaModal.dado_dano}`}
                        aria-label={`Rolar ${armaModal.dado_dano}`}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#f40034]/40 bg-[#f40034]/15 text-[#f40034] hover:bg-[#f40034]/25 cursor-pointer"
                      >
                        <Dices
                          className={`h-6 w-6 ${girandoDano ? "animate-spin" : ""}`}
                        />
                      </button>
                    </div>

                    {totalDano !== null && (
                      <div className="mt-3 flex items-center justify-between rounded-lg bg-black px-3 py-2">
                        <span className="text-xs text-zinc-400">
                          Total do Dano
                        </span>
                        <span className="font-mono text-xl font-black text-[#f40034]">
                          {totalDano}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
