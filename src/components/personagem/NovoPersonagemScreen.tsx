"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Coins,
  Dices,
  Heart,
  Lock,
  Minus,
  Plus,
  Save,
  Search,
  Shield,
  Sparkles,
  Swords,
  Trash2,
} from "lucide-react";
import { D20Logo } from "@/components/comum/D20Logo";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { RegraSrdBasica } from "@/data/srdBasico";
import {
  PERICIAS_SRD_35,
  obterPericiasDeClasse,
} from "@/data/periciasBase";
import {
  calcularTalentosBonusClasseNivel1,
  validarPreRequisitosTalento,
} from "@/data/talentosSrd";
import { ARMAS_SRD_35, obterPrecoArmaPo } from "@/data/armasSrd";
import { ITENS_MUNDANOS_SRD_35 } from "@/data/itensMundanosSrd";
import {
  avaliarCondicao,
  avaliarFormula,
} from "@/engine/avaliadorFormulas";
import { calcularLimitesMagia } from "@/engine/limitesMagia";

type TamanhoDnd =
  | "miudo"
  | "diminuto"
  | "minimo"
  | "pequeno"
  | "medio"
  | "grande"
  | "enorme"
  | "imensuravel"
  | "colossal";

type ChaveAtributo =
  | "forca"
  | "destreza"
  | "constituicao"
  | "inteligencia"
  | "sabedoria"
  | "carisma";

interface CampanhaOpcao {
  id: string;
  nome: string;
}

interface NivelConfig {
  classe_id: string;
  pv_rolado: number;
  melhoria_atributo: ChaveAtributo | null;
}

const ATRIBUTOS_META: Array<{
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

const TENDENCIAS = [
  "Leal e Bom",
  "Neutro e Bom",
  "Caótico e Bom",
  "Leal e Neutro",
  "Neutro",
  "Caótico e Neutro",
  "Leal e Mau",
  "Neutro e Mau",
  "Caótico e Mau",
];

const TAMANHOS: Array<{ valor: TamanhoDnd; label: string; modCa: number }> = [
  { valor: "miudo", label: "Miúdo", modCa: 8 },
  { valor: "diminuto", label: "Diminuto", modCa: 4 },
  { valor: "minimo", label: "Mínimo", modCa: 2 },
  { valor: "pequeno", label: "Pequeno", modCa: 1 },
  { valor: "medio", label: "Médio", modCa: 0 },
  { valor: "grande", label: "Grande", modCa: -1 },
  { valor: "enorme", label: "Enorme", modCa: -2 },
  { valor: "imensuravel", label: "Imensurável", modCa: -4 },
  { valor: "colossal", label: "Colossal", modCa: -8 },
];

function calcularModificador(valor: number): number {
  return Math.floor((valor - 10) / 2);
}

function formatarMod(valor: number): string {
  return valor >= 0 ? `+${valor}` : `${valor}`;
}

function dobrarMargemCritico(critico: string): string {
  const matchIntervalo = critico.match(/^(\d+)-20\/(x\d+)$/i);
  if (matchIntervalo) {
    const inicio = Number(matchIntervalo[1]);
    const mult = matchIntervalo[2];
    const tamanhoAtual = 21 - inicio;
    const novoInicio = Math.max(2, 21 - tamanhoAtual * 2);
    return `${novoInicio}-20/${mult}`;
  }
  const matchSimples = critico.match(/^(x\d+)$/i);
  if (matchSimples) {
    return `19-20/${matchSimples[1]}`;
  }
  return critico;
}

function rolar4d6DescartaMenor(): number {
  const dados = Array.from(
    { length: 4 },
    () => Math.floor(Math.random() * 6) + 1
  );
  dados.sort((a, b) => a - b);
  return dados[1] + dados[2] + dados[3];
}

export function NovoPersonagemScreen() {
  const router = useRouter();

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [usuarioId, setUsuarioId] = useState<string | null>(null);

  const [campanhas, setCampanhas] = useState<CampanhaOpcao[]>([]);
  const [racas, setRacas] = useState<RegraSrdBasica[]>([]);
  const [classes, setClasses] = useState<RegraSrdBasica[]>([]);
  const [magiasBanco, setMagiasBanco] = useState<RegraSrdBasica[]>([]);
  const [talentosBanco, setTalentosBanco] = useState<RegraSrdBasica[]>([]);
  const [itensBanco, setItensBanco] = useState<RegraSrdBasica[]>([]);

  // Perícias, Talentos e Magias selecionadas na criação (Nível 1)
  const [graduacoes, setGraduacoes] = useState<Record<string, number>>({});
  const [filtroPericias, setFiltroPericias] = useState<"classe" | "todas">(
    "classe"
  );
  const [buscaPericia, setBuscaPericia] = useState("");
  const [talentosSelecionados, setTalentosSelecionados] = useState<string[]>(
    []
  );
  const [talentoArmaAlvo, setTalentoArmaAlvo] = useState<
    Record<string, string>
  >({});
  const [armaSelecionadaId, setArmaSelecionadaId] =
    useState<string>("espada_longa");
  const [armasInventario, setArmasInventario] = useState<
    Array<{ armaId: string; quantidade: number }>
  >([{ armaId: "espada_longa", quantidade: 1 }]);
  const [armaParaAdicionar, setArmaParaAdicionar] =
    useState<string>("espada_longa");
  const [itensMundanosInventario, setItensMundanosInventario] = useState<
    Array<{ itemId: string; quantidade: number }>
  >([]);
  const [itemMundanoParaAdicionar, setItemMundanoParaAdicionar] =
    useState<string>(ITENS_MUNDANOS_SRD_35[0].id);
  const [armaduraSelecionadaId, setArmaduraSelecionadaId] =
    useState<string>("");
  const [escudoSelecionadoId, setEscudoSelecionadoId] = useState<string>("");
  const [filtroTalentos, setFiltroTalentos] = useState<"elegiveis" | "todos">(
    "elegiveis"
  );
  const [buscaTalento, setBuscaTalento] = useState("");
  const [magiasSelecionadas, setMagiasSelecionadas] = useState<string[]>([]);
  const [buscaMagia, setBuscaMagia] = useState("");

  // Estado do formulário (espelhando public.personagens)
  const [nome, setNome] = useState("");
  const [jogadorNome, setJogadorNome] = useState("");
  const [campanhaId, setCampanhaId] = useState("");
  const [tendencia, setTendencia] = useState("Neutro");
  const [racaId, setRacaId] = useState("");
  const [niveisConfig, setNiveisConfig] = useState<NivelConfig[]>([]);
  const [tamanho, setTamanho] = useState<TamanhoDnd>("medio");
  const [usarBbaFracionario, setUsarBbaFracionario] = useState(false);

  const [atributosBase, setAtributosBase] = useState<
    Record<ChaveAtributo, number>
  >({
    forca: 10,
    destreza: 10,
    constituicao: 10,
    inteligencia: 10,
    sabedoria: 10,
    carisma: 10,
  });

  const [feedback, setFeedback] = useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);

  const carregarContexto = useCallback(async () => {
    setCarregando(true);

    if (!isSupabaseConfigured) {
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

    setUsuarioId(user.id);

    const [perfilRes, campanhasRes, regrasRes] = await Promise.all([
      supabase
        .from("perfis")
        .select("nome_exibicao")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("campanhas")
        .select("id, nome")
        .is("deletado_em", null)
        .order("nome", { ascending: true }),
      supabase
        .from("regras_compendio")
        .select("id, slug_canonico, tipo, nome_pt, nome_en, livro_origem, escopo, regra_json")
        .in("tipo", ["raca", "classe", "prestigio", "magia", "talento", "item"])
        .is("deletado_em", null)
        .order("nome_pt", { ascending: true }),
    ]);

    const nomePadrao =
      perfilRes.data?.nome_exibicao ||
      (user.user_metadata?.nome_exibicao as string | undefined) ||
      user.email?.split("@")[0] ||
      "Jogador";
    setJogadorNome((prev) => prev || nomePadrao);

    setCampanhas((campanhasRes.data as CampanhaOpcao[] | null) ?? []);

    const regrasBanco = (regrasRes.data as RegraSrdBasica[] | null) ?? [];
    const racasBanco = regrasBanco.filter((r) => r.tipo === "raca");
    const classesBanco = regrasBanco.filter(
      (r) => r.tipo === "classe" || (r.tipo as string) === "prestigio"
    );
    const magias = regrasBanco.filter((r) => r.tipo === "magia");
    const talentos = regrasBanco.filter((r) => r.tipo === "talento");
    const itens = regrasBanco.filter((r) => r.tipo === "item");

    setRacas(racasBanco);
    setClasses(classesBanco);
    setMagiasBanco(magias);
    setTalentosBanco(talentos);
    setItensBanco(itens);

    if (racasBanco.length > 0) {
      setRacaId(racasBanco[0].id);
      if (racasBanco[0].regra_json?.tamanho) {
        setTamanho(racasBanco[0].regra_json.tamanho);
      }
    } else {
      setRacaId("");
    }

    if (classesBanco.length > 0) {
      const primeiraClasse = classesBanco[0];
      setNiveisConfig([
        {
          classe_id: primeiraClasse.id,
          pv_rolado: primeiraClasse.regra_json?.dado_vida ?? 8,
          melhoria_atributo: null,
        },
      ]);
    } else {
      setNiveisConfig([]);
    }

    setCarregando(false);
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void carregarContexto();
    }, 0);
    return () => clearTimeout(timer);
  }, [carregarContexto]);

  const racaSelecionada = useMemo(
    () => racas.find((r) => r.id === racaId) ?? racas[0],
    [racas, racaId]
  );

  const nivelTotal = Math.max(1, niveisConfig.length);

  // Agrupamento de níveis por classe (ex.: Guerreiro 4 / Mago 1)
  const resumoClasses = useMemo(() => {
    const mapa = new Map<string, { classe: RegraSrdBasica; niveis: number }>();
    for (const nv of niveisConfig) {
      const cls = classes.find((c) => c.id === nv.classe_id);
      if (!cls) continue;
      const atual = mapa.get(cls.id);
      if (atual) {
        atual.niveis += 1;
      } else {
        mapa.set(cls.id, { classe: cls, niveis: 1 });
      }
    }
    return Array.from(mapa.values());
  }, [niveisConfig, classes]);

  const classeSelecionada = useMemo(
    () => resumoClasses[0]?.classe ?? classes[0],
    [resumoClasses, classes]
  );

  // Perícias de classe: união de todas as classes do personagem
  const periciasDaClasseSet = useMemo(() => {
    const uniao = new Set<string>();
    for (const { classe } of resumoClasses) {
      const setClasse = obterPericiasDeClasse(
        classe.nome_pt,
        classe.slug_canonico,
        classe.regra_json?.pericias_de_classe
      );
      for (const p of setClasse) uniao.add(p);
    }
    return uniao;
  }, [resumoClasses]);

  // Verifica quais classes do personagem já conjuram no nível atual (nivel_conjurador_inicio <= nivelNaClasse)
  const classesConjuradorasAtivas = useMemo(() => {
    return resumoClasses.filter(({ classe, niveis }) => {
      const nivelInicio = classe.regra_json?.nivel_conjurador_inicio;
      if (typeof nivelInicio === "number") {
        return nivelInicio <= niveis;
      }
      if (classe.regra_json?.atributo_conjuracao) {
        const norm = `${classe.nome_pt} ${classe.slug_canonico}`
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        if (norm.includes("paladino") || norm.includes("ranger")) {
          return niveis >= 4;
        }
        return true;
      }
      return false;
    });
  }, [resumoClasses]);

  const ehConjuradorNivel1 = classesConjuradorasAtivas.length > 0;

  const obterCirculoMagia = useCallback(
    (magia: RegraSrdBasica, classe?: RegraSrdBasica): number => {
      const json = magia.regra_json;
      if (
        classe &&
        json?.circulo_por_classe &&
        typeof json.circulo_por_classe === "object"
      ) {
        const norm = (s: string) =>
          s
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
        const nomeN = norm(classe.nome_pt);
        const slugN = norm(classe.slug_canonico);
        const entrada = Object.entries(json.circulo_por_classe).find(([k]) => {
          const kn = norm(k);
          return nomeN.includes(kn) || slugN.includes(kn) || kn.includes(nomeN);
        });
        if (entrada && typeof entrada[1] === "number") {
          return entrada[1];
        }
      }
      return typeof json?.circulo === "number" ? json.circulo : 0;
    },
    []
  );

  // Magias 100% da API (public.regras_compendio)
  const todasMagiasUnificadas = useMemo(() => {
    const clsPrincipal = classesConjuradorasAtivas[0]?.classe;
    return [...magiasBanco].sort((a, b) => {
      const ca = obterCirculoMagia(a, clsPrincipal);
      const cb = obterCirculoMagia(b, clsPrincipal);
      if (ca !== cb) return ca - cb;
      return a.nome_pt.localeCompare(b.nome_pt);
    });
  }, [magiasBanco, classesConjuradorasAtivas, obterCirculoMagia]);

  // Magias disponíveis para as classes conjuradoras ativas no nível atual
  const magiasDisponiveis = useMemo(() => {
    if (!ehConjuradorNivel1) return [];

    const norm = (s: string) =>
      s
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const circuloMaxGeral = Math.max(
      1,
      ...classesConjuradorasAtivas.map(({ niveis }) =>
        Math.min(9, Math.ceil(niveis / 2))
      )
    );

    return todasMagiasUnificadas.filter((m) => {
      const json = m.regra_json;
      const circulo = typeof json?.circulo === "number" ? json.circulo : null;

      return classesConjuradorasAtivas.some(({ classe, niveis }) => {
        const classeNomeNorm = norm(classe.nome_pt);
        const classeSlugNorm = norm(classe.slug_canonico);
        const circuloMaxClasse = Math.min(9, Math.ceil(niveis / 2));

        if (
          json?.circulo_por_classe &&
          typeof json.circulo_por_classe === "object"
        ) {
          const entrada = Object.entries(json.circulo_por_classe).find(
            ([k]) => {
              const kn = norm(k);
              return (
                classeNomeNorm.includes(kn) ||
                classeSlugNorm.includes(kn) ||
                kn.includes(classeNomeNorm)
              );
            }
          );
          if (!entrada) return false;
          return entrada[1] <= circuloMaxClasse;
        }

        if (Array.isArray(json?.classes) && json.classes.length > 0) {
          const pertence = json.classes.some((c) => {
            const cn = norm(c);
            return (
              classeNomeNorm.includes(cn) ||
              classeSlugNorm.includes(cn) ||
              cn.includes(classeNomeNorm)
            );
          });
          if (!pertence) return false;
        }

        return circulo === null || circulo <= circuloMaxGeral;
      });
    });
  }, [ehConjuradorNivel1, classesConjuradorasAtivas, todasMagiasUnificadas]);

  // Modificadores raciais nos atributos
  const modsRaciais = useMemo(() => {
    const mapa: Record<ChaveAtributo, number> = {
      forca: 0,
      destreza: 0,
      constituicao: 0,
      inteligencia: 0,
      sabedoria: 0,
      carisma: 0,
    };

    const mods = racaSelecionada?.regra_json?.modificadores ?? [];
    for (const m of mods) {
      if (m.alvo.startsWith("atributo.")) {
        const chave = m.alvo.replace("atributo.", "") as ChaveAtributo;
        const val = Number(m.formula);
        if (chave in mapa && !Number.isNaN(val)) {
          mapa[chave] += val;
        }
      }
    }
    return mapa;
  }, [racaSelecionada]);

  const armaSelecionada = useMemo(
    () =>
      ARMAS_SRD_35.find((a) => a.id === armaSelecionadaId) ?? ARMAS_SRD_35[0],
    [armaSelecionadaId]
  );

  const { armadurasApi, escudosApi } = useMemo(() => {
    const parseEquipamento = (item: RegraSrdBasica) => {
      const json = item.regra_json;
      const mods = json?.modificadores ?? [];
      const modArmadura = mods.find((m) => m.alvo === "ca.armadura");
      const modEscudo = mods.find((m) => m.alvo === "ca.escudo");

      const textoCat = `${json?.categoria ?? ""} ${json?.subtipo ?? ""} ${json?.slot ?? ""} ${item.slug_canonico}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      const ehEscudo =
        Boolean(modEscudo) ||
        textoCat.includes("escudo") ||
        textoCat.includes("shield") ||
        textoCat.includes("broquel");

      const ehArmadura =
        !ehEscudo &&
        (Boolean(modArmadura) ||
          textoCat.includes("armadura") ||
          textoCat.includes("armor") ||
          textoCat.includes("leve") ||
          textoCat.includes("media") ||
          textoCat.includes("pesada"));

      if (!ehArmadura && !ehEscudo) return null;

      const bonusCa =
        typeof json?.bonus_ca === "number"
          ? json.bonus_ca
          : ehEscudo && modEscudo
            ? Number(modEscudo.formula) || 0
            : modArmadura
              ? Number(modArmadura.formula) || 0
              : 0;

      const destrezaMax =
        json?.destreza_max !== undefined
          ? json.destreza_max
          : json?.destreza_maxima !== undefined
            ? json.destreza_maxima
            : null;

      const penalidadeArmadura =
        typeof json?.penalidade_armadura === "number"
          ? json.penalidade_armadura
          : 0;

      const falhaArcana =
        typeof json?.falha_arcana === "number"
          ? json.falha_arcana
          : typeof json?.chance_falha_arcana === "number"
            ? json.chance_falha_arcana
            : 0;

      const reduzDeslocamento = Boolean(json?.reduz_deslocamento);
      const precoPo =
        typeof json?.preco_po === "number"
          ? json.preco_po
          : typeof json?.preco === "number"
            ? json.preco
            : 0;

      return {
        id: item.id,
        nome: item.nome_pt,
        ehEscudo,
        reduzDeslocamento,
        bonusCa,
        destrezaMax,
        penalidadeArmadura,
        falhaArcana,
        precoPo,
      };
    };

    const armaduras: Array<NonNullable<ReturnType<typeof parseEquipamento>>> = [];
    const escudos: Array<NonNullable<ReturnType<typeof parseEquipamento>>> = [];

    for (const item of itensBanco) {
      const parsed = parseEquipamento(item);
      if (!parsed) continue;
      if (parsed.ehEscudo) escudos.push(parsed);
      else armaduras.push(parsed);
    }

    return { armadurasApi: armaduras, escudosApi: escudos };
  }, [itensBanco]);

  const armaduraSelecionada = useMemo(
    () => armadurasApi.find((a) => a.id === armaduraSelecionadaId) ?? null,
    [armadurasApi, armaduraSelecionadaId]
  );

  const escudoSelecionado = useMemo(
    () => escudosApi.find((e) => e.id === escudoSelecionadoId) ?? null,
    [escudosApi, escudoSelecionadoId]
  );

  // Valor total exato de todos os equipamentos no inventário (em PO)
  const valorTotalEquipamentosPo = useMemo(() => {
    let total = 0;
    for (const w of armasInventario) {
      total += obterPrecoArmaPo(w.armaId) * w.quantidade;
    }
    if (armaduraSelecionada) total += armaduraSelecionada.precoPo;
    if (escudoSelecionado) total += escudoSelecionado.precoPo;
    for (const entry of itensMundanosInventario) {
      const item = ITENS_MUNDANOS_SRD_35.find((i) => i.id === entry.itemId);
      if (item) total += item.preco_po * entry.quantidade;
    }
    return Math.round(total * 100) / 100;
  }, [
    armasInventario,
    armaduraSelecionada,
    escudoSelecionado,
    itensMundanosInventario,
  ]);

  const adicionarArmaInventario = () => {
    if (!armaParaAdicionar) return;
    setArmasInventario((prev) => {
      const existente = prev.find((w) => w.armaId === armaParaAdicionar);
      if (existente) {
        return prev.map((w) =>
          w.armaId === armaParaAdicionar
            ? { ...w, quantidade: w.quantidade + 1 }
            : w
        );
      }
      return [...prev, { armaId: armaParaAdicionar, quantidade: 1 }];
    });
    setArmaSelecionadaId(armaParaAdicionar);
  };

  const alterarQtdArma = (armaId: string, delta: number) => {
    setArmasInventario((prev) => {
      const atualizado = prev
        .map((w) =>
          w.armaId === armaId ? { ...w, quantidade: w.quantidade + delta } : w
        )
        .filter((w) => w.quantidade > 0);
      if (
        armaId === armaSelecionadaId &&
        !atualizado.some((w) => w.armaId === armaId)
      ) {
        setArmaSelecionadaId(atualizado[0]?.armaId ?? "ataque_desarmado");
      }
      return atualizado;
    });
  };

  const adicionarItemMundano = () => {
    if (!itemMundanoParaAdicionar) return;
    setItensMundanosInventario((prev) => {
      const existente = prev.find((i) => i.itemId === itemMundanoParaAdicionar);
      if (existente) {
        return prev.map((i) =>
          i.itemId === itemMundanoParaAdicionar
            ? { ...i, quantidade: i.quantidade + 1 }
            : i
        );
      }
      return [...prev, { itemId: itemMundanoParaAdicionar, quantidade: 1 }];
    });
  };

  const alterarQtdItemMundano = (itemId: string, delta: number) => {
    setItensMundanosInventario((prev) =>
      prev
        .map((i) =>
          i.itemId === itemId ? { ...i, quantidade: i.quantidade + delta } : i
        )
        .filter((i) => i.quantidade > 0)
    );
  };

  // Detecta se a classe é conjuradora arcana (Mago, Feiticeiro, Bardo, etc.)
  const ehConjuradorArcano = useMemo(() => {
    if (!ehConjuradorNivel1 || !classeSelecionada) return false;
    const norm = `${classeSelecionada.nome_pt} ${classeSelecionada.nome_en} ${classeSelecionada.slug_canonico}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (
      norm.includes("mago") ||
      norm.includes("wizard") ||
      norm.includes("feiticeiro") ||
      norm.includes("sorcerer") ||
      norm.includes("bardo") ||
      norm.includes("bard")
    ) {
      return true;
    }
    const atrib = classeSelecionada.regra_json?.atributo_conjuracao;
    return atrib === "inteligencia" || atrib === "carisma";
  }, [ehConjuradorNivel1, classeSelecionada]);

  // Cálculos derivados em tempo real (Multiclasse D&D 3.5 + Modificadores de Talentos)
  const resumoCalculado = useMemo(() => {
    // Soma melhorias de atributo dos níveis 4, 8, 12, 16, 20
    const melhoriasNivel: Record<ChaveAtributo, number> = {
      forca: 0,
      destreza: 0,
      constituicao: 0,
      inteligencia: 0,
      sabedoria: 0,
      carisma: 0,
    };
    niveisConfig.forEach((nv, idx) => {
      const numeroNivel = idx + 1;
      if (numeroNivel % 4 === 0 && nv.melhoria_atributo) {
        melhoriasNivel[nv.melhoria_atributo] += 1;
      }
    });

    const totais: Record<ChaveAtributo, number> = {
      forca: atributosBase.forca + modsRaciais.forca + melhoriasNivel.forca,
      destreza:
        atributosBase.destreza + modsRaciais.destreza + melhoriasNivel.destreza,
      constituicao:
        atributosBase.constituicao +
        modsRaciais.constituicao +
        melhoriasNivel.constituicao,
      inteligencia:
        atributosBase.inteligencia +
        modsRaciais.inteligencia +
        melhoriasNivel.inteligencia,
      sabedoria:
        atributosBase.sabedoria +
        modsRaciais.sabedoria +
        melhoriasNivel.sabedoria,
      carisma:
        atributosBase.carisma + modsRaciais.carisma + melhoriasNivel.carisma,
    };

    const modFor = calcularModificador(totais.forca);
    const modDes = calcularModificador(totais.destreza);
    const modCon = calcularModificador(totais.constituicao);
    const modInt = calcularModificador(totais.inteligencia);
    const modSab = calcularModificador(totais.sabedoria);
    const modCar = calcularModificador(totais.carisma);

    // BBA multiclasse: padrão vs. fracionário
    let bba = 0;
    if (usarBbaFracionario) {
      let somaFracionaria = 0;
      for (const { classe, niveis } of resumoClasses) {
        somaFracionaria += niveis * (classe.regra_json?.taxa_bba ?? 1.0);
      }
      bba = Math.floor(somaFracionaria);
    } else {
      for (const { classe, niveis } of resumoClasses) {
        bba += Math.floor(niveis * (classe.regra_json?.taxa_bba ?? 1.0));
      }
    }

    // TRs base multiclasse (bom: 2 + floor(n/2), ruim: floor(n/3))
    let fortBase = 0;
    let refBase = 0;
    let vonBase = 0;
    for (const { classe, niveis } of resumoClasses) {
      fortBase +=
        classe.regra_json?.tr_fortitude === "bom"
          ? 2 + Math.floor(niveis / 2)
          : Math.floor(niveis / 3);
      refBase +=
        classe.regra_json?.tr_reflexos === "bom"
          ? 2 + Math.floor(niveis / 2)
          : Math.floor(niveis / 3);
      vonBase +=
        classe.regra_json?.tr_vontade === "bom"
          ? 2 + Math.floor(niveis / 2)
          : Math.floor(niveis / 3);
    }

    const dadoVida = classeSelecionada?.regra_json?.dado_vida ?? 8;
    const modTamanho =
      TAMANHOS.find((t) => t.valor === tamanho)?.modCa ?? 0;

    // Avalia modificadores dos talentos selecionados em tempo real
    let bonusPv = 0;
    let bonusIniciativa = 0;
    let bonusFort = 0;
    let bonusRef = 0;
    let bonusVon = 0;
    let bonusCa = 0;
    let bonusAtaque = 0;
    let bonusDano = 0;
    let dobrarCritico = false;
    let usaDestrezaNoAtaque = armaSelecionada.tipo === "distancia";

    const ctxEval = {
      mod: {
        forca: modFor,
        destreza: modDes,
        constituicao: modCon,
        inteligencia: modInt,
        sabedoria: modSab,
        carisma: modCar,
      },
      nivel: { total: nivelTotal },
      bba,
      arma: {
        id: armaSelecionada.id,
        base_id: armaSelecionada.id,
        tipo: armaSelecionada.tipo,
        categoria: armaSelecionada.categoria,
        empunhadura: armaSelecionada.empunhadura,
        leve: armaSelecionada.empunhadura === "leve",
        duas_maos: armaSelecionada.empunhadura === "duas_maos",
      },
    };

    const talentosAtivos = talentosBanco.filter((t) =>
      talentosSelecionados.includes(t.id)
    );

    for (const talento of talentosAtivos) {
      const normNome = `${talento.nome_pt} ${talento.nome_en} ${talento.slug_canonico}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

      const mods = talento.regra_json?.modificadores ?? [];

      if (
        normNome.includes("acuidade com arma") ||
        normNome.includes("weapon finesse")
      ) {
        const aplicaAcuidade = avaliarCondicao(
          "arma.leve == true || arma.id in ['sabre', 'chicote', 'corrente_com_cravos']",
          ctxEval
        );
        if (aplicaAcuidade && modDes > modFor) {
          usaDestrezaNoAtaque = true;
        }
      }

      if (
        normNome.includes("foco em arma") ||
        normNome.includes("weapon focus")
      ) {
        const armaDoTalento = talentoArmaAlvo[talento.id] || armaSelecionadaId;
        if (armaDoTalento && armaDoTalento === armaSelecionada.id) {
          bonusAtaque += 1;
          continue;
        }
      }

      if (
        normNome.includes("especializacao em arma") ||
        normNome.includes("especializacao com arma") ||
        normNome.includes("weapon specialization")
      ) {
        const armaDoTalento = talentoArmaAlvo[talento.id] || armaSelecionadaId;
        if (armaDoTalento && armaDoTalento === armaSelecionada.id) {
          bonusDano += 2;
          continue;
        }
      }

      if (
        normNome.includes("sucesso decisivo aprimorado") ||
        normNome.includes("improved critical")
      ) {
        const armaDoTalento = talentoArmaAlvo[talento.id] || armaSelecionadaId;
        if (armaDoTalento && armaDoTalento === armaSelecionada.id) {
          dobrarCritico = true;
          continue;
        }
      }

      if (mods.length > 0) {
        for (const mod of mods) {
          const condicao = (mod as { condicao?: string }).condicao;
          if (condicao && !avaliarCondicao(condicao, ctxEval)) {
            continue;
          }
          const val = avaliarFormula(mod.formula, ctxEval);
          if (mod.alvo === "pv.maximo" || mod.alvo === "pv.total" || mod.alvo === "pv.bonus") {
            bonusPv += val;
          } else if (mod.alvo === "pv.por_nivel") {
            bonusPv += val * nivelTotal;
          } else if (mod.alvo === "iniciativa") {
            bonusIniciativa += val;
          } else if (mod.alvo === "tr.fortitude") {
            bonusFort += val;
          } else if (mod.alvo === "tr.reflexos") {
            bonusRef += val;
          } else if (mod.alvo === "tr.vontade") {
            bonusVon += val;
          } else if (mod.alvo.startsWith("ca.")) {
            bonusCa += val;
          } else if (
            mod.alvo === "ataque.todos" ||
            (mod.alvo === "ataque.corpo_a_corpo" && armaSelecionada.tipo === "corpo_a_corpo") ||
            (mod.alvo === "ataque.distancia" && armaSelecionada.tipo === "distancia")
          ) {
            bonusAtaque += val;
          } else if (
            mod.alvo === "dano.todos" ||
            (mod.alvo === "dano.corpo_a_corpo" && armaSelecionada.tipo === "corpo_a_corpo") ||
            (mod.alvo === "dano.distancia" && armaSelecionada.tipo === "distancia")
          ) {
            bonusDano += val;
          }
        }
      } else {
        if (normNome.includes("vitalidade aprimorada") || normNome.includes("improved toughness")) {
          bonusPv += nivelTotal;
        } else if (normNome.includes("vitalidade") || normNome.includes("toughness")) {
          bonusPv += 3;
        } else if (normNome.includes("iniciativa aprimorada") || normNome.includes("improved initiative")) {
          bonusIniciativa += 4;
        } else if (normNome.includes("grande fortitude") || normNome.includes("great fortitude")) {
          bonusFort += 2;
        } else if (normNome.includes("reflexos rapidos") || normNome.includes("lightning reflexes")) {
          bonusRef += 2;
        } else if (normNome.includes("vontade de ferro") || normNome.includes("iron will")) {
          bonusVon += 2;
        }
      }
    }

    // PV Máximo multiclasse com ajuste retroativo de Constituição (mínimo 1 por nível)
    const pvNiveis =
      niveisConfig.length > 0
        ? niveisConfig.reduce(
            (acc, nv) => acc + Math.max(1, nv.pv_rolado + modCon),
            0
          )
        : Math.max(1, dadoVida + modCon);
    const pvMaximo = pvNiveis + bonusPv;

    // Aplica armadura, escudo e limite máximo de Destreza na CA
    const bonusArmadura = armaduraSelecionada?.bonusCa ?? 0;
    const bonusEscudo = escudoSelecionado?.bonusCa ?? 0;
    let modDesEfetivoCa = modDes;
    if (
      armaduraSelecionada?.destrezaMax !== null &&
      armaduraSelecionada?.destrezaMax !== undefined
    ) {
      modDesEfetivoCa = Math.min(modDesEfetivoCa, armaduraSelecionada.destrezaMax);
    }
    if (
      escudoSelecionado?.destrezaMax !== null &&
      escudoSelecionado?.destrezaMax !== undefined
    ) {
      modDesEfetivoCa = Math.min(modDesEfetivoCa, escudoSelecionado.destrezaMax);
    }

    const caBase =
      10 + modDesEfetivoCa + modTamanho + bonusArmadura + bonusEscudo + bonusCa;

    const penalidadeArmaduraTotal =
      (armaduraSelecionada?.penalidadeArmadura ?? 0) +
      (escudoSelecionado?.penalidadeArmadura ?? 0);

    const falhaArcanaTotal =
      (armaduraSelecionada?.falhaArcana ?? 0) +
      (escudoSelecionado?.falhaArcana ?? 0);

    const modAtributoAtaque = usaDestrezaNoAtaque ? modDes : modFor;
    const ataqueTotal = bba + modAtributoAtaque + modTamanho + bonusAtaque;
    const modDanoFor =
      armaSelecionada.tipo === "corpo_a_corpo"
        ? armaSelecionada.empunhadura === "duas_maos" && modFor > 0
          ? Math.floor(modFor * 1.5)
          : modFor
        : 0;
    const danoBonusTotal = modDanoFor + bonusDano;

    // Pontos de perícia totais acumulados em todos os níveis (D&D 3.5)
    const bonusRacaNivel1 =
      racaSelecionada?.regra_json?.pontos_pericia_extra_nivel_1 ?? 0;
    const bonusRacaPorNivel =
      racaSelecionada?.regra_json?.pontos_pericia_extra_por_nivel ?? 0;

    let pontosPericiaNivel1 = 0;
    if (niveisConfig.length > 0) {
      niveisConfig.forEach((nv, idx) => {
        const cls = classes.find((c) => c.id === nv.classe_id);
        const ptsClasse = cls?.regra_json?.pontos_pericia_por_nivel ?? 2;
        if (idx === 0) {
          pontosPericiaNivel1 +=
            Math.max(1, ptsClasse + modInt) * 4 + bonusRacaNivel1;
        } else {
          pontosPericiaNivel1 +=
            Math.max(1, ptsClasse + modInt) + bonusRacaPorNivel;
        }
      });
    } else {
      const ptsClasse =
        classeSelecionada?.regra_json?.pontos_pericia_por_nivel ?? 2;
      pontosPericiaNivel1 =
        Math.max(1, ptsClasse + modInt) * 4 + bonusRacaNivel1;
    }

    const deslocamentoBase =
      racaSelecionada?.regra_json?.deslocamento_metros ?? 9;
    const deslocamento = armaduraSelecionada
      ? armaduraSelecionada.reduzDeslocamento
        ? Math.min(deslocamentoBase, 6)
        : Math.min(deslocamentoBase, 9)
      : deslocamentoBase;

    // Rotina de ataque iterativo (ex: BBA 11 -> +11/+6/+1)
    const ataquesIterativos: number[] = [ataqueTotal];
    let bbaRestante = bba - 5;
    while (bbaRestante >= 1) {
      ataquesIterativos.push(
        bbaRestante + modAtributoAtaque + modTamanho + bonusAtaque
      );
      bbaRestante -= 5;
    }

    const criticoEfetivo = dobrarCritico
      ? dobrarMargemCritico(armaSelecionada.critico)
      : armaSelecionada.critico;

    return {
      totais,
      mods: {
        forca: modFor,
        destreza: modDes,
        constituicao: modCon,
        inteligencia: modInt,
        sabedoria: modSab,
        carisma: modCar,
      },
      dadoVida,
      pvMaximo,
      bba,
      ataqueTotal,
      ataquesIterativos,
      danoBonusTotal,
      criticoEfetivo,
      caBase,
      penalidadeArmaduraTotal,
      falhaArcanaTotal,
      iniciativa: modDes + bonusIniciativa,
      fortitude: fortBase + modCon + bonusFort,
      reflexos: refBase + modDes + bonusRef,
      vontade: vonBase + modSab + bonusVon,
      pontosPericiaNivel1,
      deslocamento,
    };
  }, [
    niveisConfig,
    resumoClasses,
    classes,
    nivelTotal,
    usarBbaFracionario,
    atributosBase,
    modsRaciais,
    classeSelecionada,
    racaSelecionada,
    tamanho,
    armaSelecionada,
    armaduraSelecionada,
    escudoSelecionado,
    talentosBanco,
    talentosSelecionados,
    talentoArmaAlvo,
  ]);

  const pontosGastos = useMemo(() => {
    let total = 0;
    for (const [periciaId, grad] of Object.entries(graduacoes)) {
      if (grad > 0) {
        const custoPorGrad = periciasDaClasseSet.has(periciaId) ? 1 : 2;
        total += grad * custoPorGrad;
      }
    }
    return total;
  }, [graduacoes, periciasDaClasseSet]);

  const pontosRestantes = resumoCalculado.pontosPericiaNivel1 - pontosGastos;

  const periciasFiltradas = useMemo(() => {
    const termo = buscaPericia.trim().toLowerCase();
    return PERICIAS_SRD_35.filter((p) => {
      if (filtroPericias === "classe" && !periciasDaClasseSet.has(p.id)) {
        return false;
      }
      if (termo && !p.nome.toLowerCase().includes(termo)) {
        return false;
      }
      return true;
    });
  }, [filtroPericias, buscaPericia, periciasDaClasseSet]);

  const alterarGraduacao = (periciaId: string, delta: number) => {
    const ehClasse = periciasDaClasseSet.has(periciaId);
    const teto = ehClasse ? nivelTotal + 3 : Math.floor((nivelTotal + 3) / 2);
    const custo = ehClasse ? 1 : 2;

    setGraduacoes((prev) => {
      const atual = prev[periciaId] ?? 0;
      const proximo = atual + delta;
      if (proximo < 0 || proximo > teto) return prev;
      if (delta > 0 && pontosRestantes < custo) return prev;
      if (proximo === 0) {
        const copia = { ...prev };
        delete copia[periciaId];
        return copia;
      }
      return { ...prev, [periciaId]: proximo };
    });
  };

  // Talentos 100% da API (public.regras_compendio)
  const todosTalentosUnificados = useMemo(() => {
    return [...talentosBanco].sort((a, b) =>
      a.nome_pt.localeCompare(b.nome_pt)
    );
  }, [talentosBanco]);

  // Quantidade de talentos no nível atual: 1 + floor(nv/3) + bônus racial + bônus de classes multiclasse
  const talentosPorOrigem = useMemo(() => {
    const baseNivel1 = 1 + Math.floor(nivelTotal / 3);
    const bonusRaca = racaSelecionada?.regra_json?.talento_extra_nivel_1
      ? 1
      : 0;

    let bonusClasse = 0;
    for (const { classe, niveis } of resumoClasses) {
      const norm = `${classe.nome_pt} ${classe.slug_canonico}`
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      if (norm.includes("guerreiro") || norm.includes("fighter")) {
        bonusClasse += 1 + Math.floor(niveis / 2);
      } else if (norm.includes("monge") || norm.includes("monk")) {
        bonusClasse +=
          (niveis >= 1 ? 1 : 0) +
          (niveis >= 2 ? 1 : 0) +
          (niveis >= 6 ? 1 : 0);
      } else {
        bonusClasse += calcularTalentosBonusClasseNivel1(classe);
      }
    }

    return {
      baseNivel1,
      bonusRaca,
      bonusClasse,
      total: baseNivel1 + bonusRaca + bonusClasse,
    };
  }, [nivelTotal, racaSelecionada, resumoClasses]);

  const adicionarNivel = () => {
    if (niveisConfig.length >= 20 || classes.length === 0) return;
    const ultimaClasseId =
      niveisConfig[niveisConfig.length - 1]?.classe_id ?? classes[0].id;
    const cls = classes.find((c) => c.id === ultimaClasseId) ?? classes[0];
    const dv = cls.regra_json?.dado_vida ?? 8;
    const pvMedio = Math.floor(dv / 2) + 1;
    setNiveisConfig((prev) => [
      ...prev,
      { classe_id: cls.id, pv_rolado: pvMedio, melhoria_atributo: null },
    ]);
  };

  const removerUltimoNivel = () => {
    if (niveisConfig.length <= 1) return;
    setNiveisConfig((prev) => prev.slice(0, -1));
  };

  const atualizarClasseNivel = (idx: number, novaClasseId: string) => {
    const cls = classes.find((c) => c.id === novaClasseId);
    const dv = cls?.regra_json?.dado_vida ?? 8;
    setNiveisConfig((prev) =>
      prev.map((nv, i) =>
        i === idx
          ? {
              ...nv,
              classe_id: novaClasseId,
              pv_rolado: i === 0 ? dv : Math.floor(dv / 2) + 1,
            }
          : nv
      )
    );
  };

  const atualizarPvNivel = (idx: number, novoPv: number) => {
    const cls = classes.find((c) => c.id === niveisConfig[idx]?.classe_id);
    const dv = cls?.regra_json?.dado_vida ?? 12;
    const clamped = Math.min(dv, Math.max(1, novoPv));
    setNiveisConfig((prev) =>
      prev.map((nv, i) => (i === idx ? { ...nv, pv_rolado: clamped } : nv))
    );
  };

  const rolarPvNivel = (idx: number) => {
    const cls = classes.find((c) => c.id === niveisConfig[idx]?.classe_id);
    const dv = cls?.regra_json?.dado_vida ?? 8;
    const rolado = Math.floor(Math.random() * dv) + 1;
    atualizarPvNivel(idx, rolado);
  };

  const atualizarMelhoriaNivel = (
    idx: number,
    atributo: ChaveAtributo | null
  ) => {
    setNiveisConfig((prev) =>
      prev.map((nv, i) =>
        i === idx ? { ...nv, melhoria_atributo: atributo } : nv
      )
    );
  };

  const limitesMagiaAtuais = useMemo(() => {
    const principal = classesConjuradorasAtivas[0];
    if (!principal) return null;
    const atribKey =
      principal.classe.regra_json?.atributo_conjuracao ?? "sabedoria";
    const valorAtrib = resumoCalculado.totais[atribKey] ?? 10;
    return calcularLimitesMagia(principal.classe, principal.niveis, valorAtrib);
  }, [classesConjuradorasAtivas, resumoCalculado.totais]);

  const toggleMagia = (magiaId: string) => {
    const clsPrincipal = classesConjuradorasAtivas[0]?.classe;
    setMagiasSelecionadas((prev) => {
      if (prev.includes(magiaId)) {
        return prev.filter((id) => id !== magiaId);
      }
      if (limitesMagiaAtuais) {
        const magia = todasMagiasUnificadas.find((m) => m.id === magiaId);
        const circulo = magia ? obterCirculoMagia(magia, clsPrincipal) : 0;
        const limite = limitesMagiaAtuais.limitesPorCirculo[circulo] ?? 0;
        const jaNoCirculo = prev.filter((id) => {
          const m = todasMagiasUnificadas.find((x) => x.id === id);
          return (m ? obterCirculoMagia(m, clsPrincipal) : 0) === circulo;
        }).length;
        if (jaNoCirculo >= limite) {
          return prev;
        }
      }
      return [...prev, magiaId];
    });
  };

  const exigeEscolhaDeArma = (talento: RegraSrdBasica) => {
    const norm = `${talento.nome_pt} ${talento.nome_en} ${talento.slug_canonico}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    return (
      norm.includes("foco em arma") ||
      norm.includes("weapon focus") ||
      norm.includes("especializacao em arma") ||
      norm.includes("especializacao com arma") ||
      norm.includes("weapon specialization") ||
      norm.includes("sucesso decisivo aprimorado") ||
      norm.includes("improved critical")
    );
  };

  const toggleTalento = (talento: RegraSrdBasica, elegivel: boolean) => {
    setTalentosSelecionados((prev) => {
      if (prev.includes(talento.id)) {
        return prev.filter((id) => id !== talento.id);
      }
      if (!elegivel || prev.length >= talentosPorOrigem.total) {
        return prev;
      }
      if (exigeEscolhaDeArma(talento) && armaSelecionadaId) {
        setTalentoArmaAlvo((mapa) => ({
          ...mapa,
          [talento.id]: mapa[talento.id] || armaSelecionadaId,
        }));
      }
      return [...prev, talento.id];
    });
  };

  const talentosComValidacao = useMemo(() => {
    const selecionadosObjs = todosTalentosUnificados.filter((t) =>
      talentosSelecionados.includes(t.id)
    );
    const slugsSet = new Set(
      selecionadosObjs.map((t) => t.slug_canonico.toLowerCase())
    );
    const nomesSet = new Set(
      selecionadosObjs.map((t) => t.nome_pt.toLowerCase())
    );

    const ctx = {
      nivelPersonagem: nivelTotal,
      bba: resumoCalculado.bba,
      atributosTotais: resumoCalculado.totais,
      graduacoes,
      talentosEscolhidosSlugs: slugsSet,
      talentosEscolhidosNomes: nomesSet,
      ehConjurador: ehConjuradorNivel1,
    };

    const termo = buscaTalento.trim().toLowerCase();

    return todosTalentosUnificados
      .map((talento) => {
        const validacao = validarPreRequisitosTalento(
          talento.regra_json?.pre_requisitos,
          ctx,
          todosTalentosUnificados
        );
        return { talento, ...validacao };
      })
      .filter((item) => {
        if (
          filtroTalentos === "elegiveis" &&
          !item.atendido &&
          !talentosSelecionados.includes(item.talento.id)
        ) {
          return false;
        }
        if (
          termo &&
          !item.talento.nome_pt.toLowerCase().includes(termo) &&
          !item.talento.nome_en.toLowerCase().includes(termo)
        ) {
          return false;
        }
        return true;
      });
  }, [
    nivelTotal,
    todosTalentosUnificados,
    talentosSelecionados,
    resumoCalculado.bba,
    resumoCalculado.totais,
    graduacoes,
    ehConjuradorNivel1,
    filtroTalentos,
    buscaTalento,
  ]);

  const handleTrocarRaca = (novoId: string) => {
    setRacaId(novoId);
    setTalentosSelecionados([]);
    const encontrada = racas.find((r) => r.id === novoId);
    if (encontrada?.regra_json?.tamanho) {
      setTamanho(encontrada.regra_json.tamanho);
    }
  };

  const alterarAtributo = (chave: ChaveAtributo, delta: number) => {
    setAtributosBase((prev) => ({
      ...prev,
      [chave]: Math.min(30, Math.max(3, prev[chave] + delta)),
    }));
  };

  const aplicarPadraoElite = () => {
    setAtributosBase({
      forca: 15,
      destreza: 14,
      constituicao: 13,
      inteligencia: 12,
      sabedoria: 10,
      carisma: 8,
    });
  };

  const rolarTodosAtributos = () => {
    setAtributosBase({
      forca: rolar4d6DescartaMenor(),
      destreza: rolar4d6DescartaMenor(),
      constituicao: rolar4d6DescartaMenor(),
      inteligencia: rolar4d6DescartaMenor(),
      sabedoria: rolar4d6DescartaMenor(),
      carisma: rolar4d6DescartaMenor(),
    });
  };

  const handleSalvar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!usuarioId) {
      setFeedback({
        tipo: "erro",
        texto: "Faça login para salvar o personagem no banco.",
      });
      return;
    }

    if (!racaId || niveisConfig.length === 0) {
      setFeedback({
        tipo: "erro",
        texto:
          "Selecione uma raça e pelo menos um nível de classe cadastrados em regras_compendio.",
      });
      return;
    }

    setSalvando(true);
    setFeedback(null);

    const primeiraClasseConjuradora = classesConjuradorasAtivas[0]?.classe;
    const magiasPorCirculo: Record<string, string[]> = {};
    for (const id of magiasSelecionadas) {
      const m = todasMagiasUnificadas.find((x) => x.id === id);
      const c = m ? obterCirculoMagia(m, primeiraClasseConjuradora) : 0;
      const chave = `circulo_${c}`;
      if (!magiasPorCirculo[chave]) magiasPorCirculo[chave] = [];
      magiasPorCirculo[chave].push(id);
    }

    const grimoriosPayload =
      ehConjuradorNivel1 &&
      primeiraClasseConjuradora &&
      magiasSelecionadas.length > 0
        ? [
            {
              classe_id: primeiraClasseConjuradora.id,
              nome_grimorio: `Grimório de ${primeiraClasseConjuradora.nome_pt}`,
              magias_conhecidas: magiasPorCirculo,
            },
          ]
        : [];

    const talentosEscolhidosPayload = talentosSelecionados.map((id, idx) => {
      let origem = "nivel";
      if (idx === 1 && talentosPorOrigem.bonusRaca > 0) {
        origem = "raca";
      } else if (idx >= talentosPorOrigem.baseNivel1 + talentosPorOrigem.bonusRaca) {
        origem = "classe";
      }
      const regTalento = todosTalentosUnificados.find((t) => t.id === id);
      const alvoArma =
        talentoArmaAlvo[id] ||
        (regTalento && exigeEscolhaDeArma(regTalento)
          ? armaSelecionadaId
          : undefined);
      return alvoArma
        ? { origem, talento_id: id, alvo_arma_id: alvoArma }
        : { origem, talento_id: id };
    });

    const contagemPorClasse: Record<string, number> = {};
    const niveisPayload = niveisConfig.map((nv, idx) => {
      contagemPorClasse[nv.classe_id] =
        (contagemPorClasse[nv.classe_id] ?? 0) + 1;
      return {
        nivel_personagem: idx + 1,
        classe_id: nv.classe_id,
        nivel_na_classe: contagemPorClasse[nv.classe_id],
        pv_rolado: nv.pv_rolado,
        melhoria_atributo: (idx + 1) % 4 === 0 ? nv.melhoria_atributo : null,
        graduacoes_gastas: idx === 0 ? graduacoes : {},
        talentos_escolhidos: idx === 0 ? talentosEscolhidosPayload : [],
        habilidades_ganhas_ids: [],
      };
    });

    const inventarioPayload = [
      ...armasInventario.map((w) => {
        const armaObj = ARMAS_SRD_35.find((a) => a.id === w.armaId);
        return {
          instancia_id: `arma-${w.armaId}`,
          item_id: w.armaId,
          nome: armaObj?.nome ?? w.armaId,
          quantidade: w.quantidade,
          equipado: w.armaId === armaSelecionadaId,
          slot_corpo:
            w.armaId === armaSelecionadaId ? "mao_principal" : "mochila",
        };
      }),
      ...(armaduraSelecionada
        ? [
            {
              instancia_id: `armadura-${armaduraSelecionada.id}`,
              item_id: armaduraSelecionada.id,
              nome: armaduraSelecionada.nome,
              quantidade: 1,
              equipado: true,
              slot_corpo: "armadura",
            },
          ]
        : []),
      ...(escudoSelecionado
        ? [
            {
              instancia_id: `escudo-${escudoSelecionado.id}`,
              item_id: escudoSelecionado.id,
              nome: escudoSelecionado.nome,
              quantidade: 1,
              equipado: true,
              slot_corpo: "escudo",
            },
          ]
        : []),
      ...itensMundanosInventario.map((entry) => {
        const itemObj = ITENS_MUNDANOS_SRD_35.find((i) => i.id === entry.itemId);
        return {
          instancia_id: `item-${entry.itemId}`,
          item_id: entry.itemId,
          nome: itemObj?.nome ?? entry.itemId,
          quantidade: entry.quantidade,
          equipado: false,
          slot_corpo: "mochila",
        };
      }),
    ];

    const payload = {
      usuario_id: usuarioId,
      campanha_id: campanhaId || null,
      nome: nome.trim(),
      jogador_nome: jogadorNome.trim() || "Jogador",
      tendencia,
      tamanho,
      raca_id: racaId,
      atributos_base: atributosBase,
      niveis: niveisPayload,
      grimorios: grimoriosPayload,
      espacos_magia: [],
      inventario: inventarioPayload,
      estado_batalha: {
        pv_atual: resumoCalculado.pvMaximo,
        pv_temporario: 0,
        dano_nao_letal: 0,
        efeitos_ativos: [],
      },
      configuracoes: {
        usar_bba_fracionario: usarBbaFracionario,
      },
      atualizado_em: Date.now(),
    };

    const { error } = await supabase.from("personagens").insert(payload);

    setSalvando(false);

    if (error) {
      setFeedback({
        tipo: "erro",
        texto: `Não foi possível salvar o personagem: ${error.message}`,
      });
      return;
    }

    router.push("/d20");
  };

  return (
    <div className="safe-area-inset min-h-screen w-full bg-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 w-full border-b border-[#202026] bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/d20"
              aria-label="Voltar para a Home"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-300 transition-colors hover:border-[#f40034]/50 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <D20Logo size={32} value={20} />
            <span className="h-5 w-px bg-zinc-800" aria-hidden="true" />
            <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
              Novo Personagem
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSalvar}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* COLUNA PRINCIPAL (Formulário) */}
          <div className="space-y-6 lg:col-span-8">
            {/* 1. Identidade */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#f40034]">
                1. Identidade
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="nome"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Nome do Personagem *
                  </label>
                  <input
                    id="nome"
                    type="text"
                    required
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex: Valen, o Lâmina"
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="jogadorNome"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Nome do Jogador *
                  </label>
                  <input
                    id="jogadorNome"
                    type="text"
                    required
                    value={jogadorNome}
                    onChange={(e) => setJogadorNome(e.target.value)}
                    placeholder="Seu nome"
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="campanha"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Campanha (Pasta)
                  </label>
                  <select
                    id="campanha"
                    value={campanhaId}
                    onChange={(e) => setCampanhaId(e.target.value)}
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    <option value="">Personagens Avulsos (sem campanha)</option>
                    {campanhas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="tendencia"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Tendência
                  </label>
                  <select
                    id="tendencia"
                    value={tendencia}
                    onChange={(e) => setTendencia(e.target.value)}
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    {TENDENCIAS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* 2. Raça, Níveis & Multiclasse */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#f40034]">
                  2. Raça, Níveis &amp; Multiclasse
                </h2>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-zinc-800 bg-black px-3 py-1 font-mono text-xs text-zinc-300">
                    Nível Total:{" "}
                    <strong className="text-[#f40034]">{nivelTotal}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={adicionarNivel}
                    disabled={niveisConfig.length >= 20 || classes.length === 0}
                    className="flex h-9 items-center gap-1.5 rounded-xl bg-[#f40034] px-3 text-xs font-semibold text-white hover:bg-[#ff1f4f] disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Adicionar Nível</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="raca"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Raça
                  </label>
                  <select
                    id="raca"
                    value={racaId}
                    onChange={(e) => handleTrocarRaca(e.target.value)}
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    {racas.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nome_pt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="tamanho"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Tamanho
                  </label>
                  <select
                    id="tamanho"
                    value={tamanho}
                    onChange={(e) => setTamanho(e.target.value as TamanhoDnd)}
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    {TAMANHOS.map((t) => (
                      <option key={t.valor} value={t.valor}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Lista cronológica de níveis (Multiclasse) */}
              <div className="mt-4 space-y-2.5">
                {niveisConfig.map((nv, idx) => {
                  const numeroNivel = idx + 1;
                  const cls = classes.find((c) => c.id === nv.classe_id);
                  const dv = cls?.regra_json?.dado_vida ?? 8;
                  const temMelhoria = numeroNivel % 4 === 0;

                  return (
                    <div
                      key={idx}
                      className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-800/80 bg-[#121216] p-3"
                    >
                      <span className="w-12 shrink-0 rounded-lg bg-black py-1.5 text-center font-mono text-xs font-bold text-[#f40034]">
                        Nv {numeroNivel}
                      </span>

                      <select
                        aria-label={`Classe do nível ${numeroNivel}`}
                        value={nv.classe_id}
                        onChange={(e) =>
                          atualizarClasseNivel(idx, e.target.value)
                        }
                        className="h-10 min-w-[160px] flex-1 rounded-lg border border-zinc-800 bg-black px-3 text-xs text-white focus:border-[#f40034] focus:outline-none"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.nome_pt} (d{c.regra_json?.dado_vida ?? 8})
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] uppercase text-zinc-400">
                          PV
                        </span>
                        <input
                          type="number"
                          min={1}
                          max={dv}
                          value={nv.pv_rolado}
                          disabled={idx === 0}
                          onChange={(e) =>
                            atualizarPvNivel(idx, Number(e.target.value) || 1)
                          }
                          className="h-10 w-14 rounded-lg border border-zinc-800 bg-black text-center font-mono text-xs text-white disabled:opacity-60"
                        />
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => rolarPvNivel(idx)}
                            title={`Rolar 1d${dv}`}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/60 hover:text-white cursor-pointer"
                          >
                            <Dices className="h-4 w-4 text-[#f40034]" />
                          </button>
                        )}
                      </div>

                      {temMelhoria && (
                        <select
                          aria-label={`Melhoria de atributo nível ${numeroNivel}`}
                          value={nv.melhoria_atributo ?? ""}
                          onChange={(e) =>
                            atualizarMelhoriaNivel(
                              idx,
                              (e.target.value as ChaveAtributo) || null
                            )
                          }
                          className="h-10 rounded-lg border border-[#f40034]/40 bg-black px-2.5 text-xs text-white focus:border-[#f40034] focus:outline-none"
                        >
                          <option value="">+1 Atributo...</option>
                          {ATRIBUTOS_META.map((a) => (
                            <option key={a.chave} value={a.chave}>
                              +1 {a.sigla}
                            </option>
                          ))}
                        </select>
                      )}

                      {idx === niveisConfig.length - 1 &&
                        niveisConfig.length > 1 && (
                          <button
                            type="button"
                            onClick={removerUltimoNivel}
                            aria-label="Remover último nível"
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-400 hover:border-[#f40034]/60 hover:text-[#f40034] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                    </div>
                  );
                })}
              </div>

              {racaSelecionada?.regra_json?.descricao && (
                <p className="mt-3 rounded-xl border border-zinc-800/80 bg-black/50 px-3.5 py-2.5 text-xs text-zinc-400">
                  <span className="font-semibold text-zinc-200">
                    {racaSelecionada.nome_pt}:
                  </span>{" "}
                  {racaSelecionada.regra_json.descricao}
                </p>
              )}
            </section>

            {/* 3. Atributos Base */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#f40034]">
                  3. Atributos Base
                </h2>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={aplicarPadraoElite}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#121216] px-3 text-xs font-medium text-zinc-300 hover:border-[#f40034]/50 hover:text-white cursor-pointer"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#f40034]" />
                    <span>Padrão Elite</span>
                  </button>
                  <button
                    type="button"
                    onClick={rolarTodosAtributos}
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#121216] px-3 text-xs font-medium text-zinc-300 hover:border-[#f40034]/50 hover:text-white cursor-pointer"
                  >
                    <Dices className="h-3.5 w-3.5 text-[#f40034]" />
                    <span>Rolar 4d6</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                {ATRIBUTOS_META.map(({ chave, sigla, nome: nomeAtrib }) => {
                  const base = atributosBase[chave];
                  const racial = modsRaciais[chave];
                  const total = resumoCalculado.totais[chave];
                  const mod = resumoCalculado.mods[chave];

                  return (
                    <div
                      key={chave}
                      className="rounded-xl border border-zinc-800/90 bg-[#121216] p-3.5"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#f40034]">
                            {sigla}
                          </span>
                          <span className="ml-1.5 text-xs text-zinc-400">
                            {nomeAtrib}
                          </span>
                        </div>
                        <span className="rounded-md bg-black px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-white">
                          {formatarMod(mod)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => alterarAtributo(chave, -1)}
                          aria-label={`Diminuir ${nomeAtrib}`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 hover:text-white cursor-pointer"
                        >
                          <Minus className="h-4 w-4" />
                        </button>

                        <div className="text-center">
                          <div className="font-mono text-xl font-bold tabular-nums text-white">
                            {total}
                          </div>
                          {racial !== 0 && (
                            <div className="font-mono text-[10px] text-zinc-400">
                              {base} {racial > 0 ? `+${racial}` : racial} raça
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => alterarAtributo(chave, 1)}
                          aria-label={`Aumentar ${nomeAtrib}`}
                          className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 hover:text-white cursor-pointer"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 4. Perícias (SRD 3.5) */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#f40034]">
                    4. Perícias (Nível {nivelTotal})
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Classe: 1 pt/grad (máx. {nivelTotal + 3}) • Cruzada: 2
                    pts/grad (máx. {Math.floor((nivelTotal + 3) / 2)})
                  </p>
                </div>
                <div className="rounded-xl border border-[#f40034]/40 bg-[#f40034]/10 px-3 py-1.5 font-mono text-xs font-bold tabular-nums text-white">
                  Restantes:{" "}
                  <span className="text-[#f40034]">{pontosRestantes}</span> /{" "}
                  {resumoCalculado.pontosPericiaNivel1}
                </div>
              </div>

              <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid grid-cols-2 rounded-xl border border-zinc-800 bg-black p-1 sm:w-56">
                  <button
                    type="button"
                    onClick={() => setFiltroPericias("classe")}
                    className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      filtroPericias === "classe"
                        ? "bg-[#f40034] text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Da Classe
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiltroPericias("todas")}
                    className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      filtroPericias === "todas"
                        ? "bg-[#f40034] text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Todas (3.5)
                  </button>
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={buscaPericia}
                    onChange={(e) => setBuscaPericia(e.target.value)}
                    placeholder="Filtrar perícia..."
                    className="h-10 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-9 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
                  />
                </div>
              </div>

              <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
                {periciasFiltradas.map((pericia) => {
                  const ehClasse = periciasDaClasseSet.has(pericia.id);
                  const grad = graduacoes[pericia.id] ?? 0;
                  const modAtrib = resumoCalculado.mods[pericia.atributo];
                  const total = grad + modAtrib;
                  const teto = ehClasse
                    ? nivelTotal + 3
                    : Math.floor((nivelTotal + 3) / 2);
                  const custo = ehClasse ? 1 : 2;

                  return (
                    <div
                      key={pericia.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-[#121216] px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-medium text-white sm:text-sm">
                            {pericia.nome}
                          </span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                              ehClasse
                                ? "bg-[#f40034]/15 text-[#ff4d73]"
                                : "bg-zinc-800 text-zinc-400"
                            }`}
                          >
                            {ehClasse ? "Classe" : "Cruzada"}
                          </span>
                        </div>
                        <p className="font-mono text-[10px] text-zinc-500">
                          {pericia.atributo.slice(0, 3).toUpperCase()}{" "}
                          {formatarMod(modAtrib)}
                          {pericia.apenasTreinada ? " • Treinada" : ""}
                          {pericia.penalidadeArmadura ? " • Armadura" : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => alterarGraduacao(pericia.id, -1)}
                          disabled={grad <= 0}
                          aria-label={`Diminuir graduação em ${pericia.nome}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 disabled:opacity-35 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-bold tabular-nums text-white">
                          {grad}
                        </span>
                        <button
                          type="button"
                          onClick={() => alterarGraduacao(pericia.id, 1)}
                          disabled={grad >= teto || pontosRestantes < custo}
                          aria-label={`Aumentar graduação em ${pericia.nome}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-10 text-right font-mono text-xs font-bold tabular-nums text-[#f40034]">
                          {formatarMod(total)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Equipamento & Inventário (Baú) */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#f40034]">
                    {/* Ícone de Baú */}
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9Z" />
                      <path d="M3 10V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v3" />
                      <path d="M10 10v3a2 2 0 0 0 4 0v-3" />
                    </svg>
                    <span>Equipamento &amp; Inventário</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Adicione quantas armas desejar, escolha armadura/escudo e
                    monte seus kits e itens mundanos.
                  </p>
                </div>

                {/* Valor total exato dos equipamentos no canto */}
                <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#f40034]/40 bg-[#f40034]/10 px-3 py-1.5 font-mono text-xs font-bold tabular-nums text-white">
                  <Coins className="h-4 w-4 text-[#f40034]" />
                  <span>
                    {valorTotalEquipamentosPo.toLocaleString("pt-BR", {
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 2,
                    })}{" "}
                    PO
                  </span>
                </div>
              </div>

              {/* Múltiplas Armas (SRD 3.5) */}
              <div className="space-y-3">
                <label
                  htmlFor="arma-adicionar"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Armas (SRD 3.5)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    id="arma-adicionar"
                    value={armaParaAdicionar}
                    onChange={(e) => setArmaParaAdicionar(e.target.value)}
                    className="h-12 flex-1 rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    <optgroup label="Armas Simples">
                      {ARMAS_SRD_35.filter((a) => a.categoria === "simples").map(
                        (a) => (
                          <option key={a.id} value={a.id}>
                            {a.nome} ({a.dado_dano}, {a.critico}) —{" "}
                            {obterPrecoArmaPo(a.id)} PO
                          </option>
                        )
                      )}
                    </optgroup>
                    <optgroup label="Armas Marciais">
                      {ARMAS_SRD_35.filter((a) => a.categoria === "marcial").map(
                        (a) => (
                          <option key={a.id} value={a.id}>
                            {a.nome} ({a.dado_dano}, {a.critico}) —{" "}
                            {obterPrecoArmaPo(a.id)} PO
                          </option>
                        )
                      )}
                    </optgroup>
                    <optgroup label="Armas Exóticas">
                      {ARMAS_SRD_35.filter((a) => a.categoria === "exotica").map(
                        (a) => (
                          <option key={a.id} value={a.id}>
                            {a.nome} ({a.dado_dano}, {a.critico}) —{" "}
                            {obterPrecoArmaPo(a.id)} PO
                          </option>
                        )
                      )}
                    </optgroup>
                  </select>
                  <button
                    type="button"
                    onClick={adicionarArmaInventario}
                    className="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#f40034] px-4 text-xs font-semibold text-white hover:bg-[#ff1f4f] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Adicionar Arma</span>
                  </button>
                </div>

                {armasInventario.length > 0 && (
                  <div className="space-y-2">
                    {armasInventario.map((entry) => {
                      const arma = ARMAS_SRD_35.find(
                        (a) => a.id === entry.armaId
                      );
                      if (!arma) return null;
                      const equipada = entry.armaId === armaSelecionadaId;
                      const precoTotal =
                        obterPrecoArmaPo(entry.armaId) * entry.quantidade;

                      return (
                        <div
                          key={entry.armaId}
                          className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2.5 ${
                            equipada
                              ? "border-[#f40034]/60 bg-[#f40034]/10"
                              : "border-zinc-800/80 bg-[#121216]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-xs font-semibold text-white">
                                {arma.nome}
                              </span>
                              <span className="font-mono text-[10px] text-zinc-400">
                                {arma.dado_dano} ({arma.critico})
                              </span>
                            </div>
                            <p className="font-mono text-[10px] text-zinc-500">
                              {precoTotal} PO
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setArmaSelecionadaId(entry.armaId)}
                              className={`h-8 rounded-lg px-2.5 text-[11px] font-semibold cursor-pointer ${
                                equipada
                                  ? "bg-[#f40034] text-white"
                                  : "border border-zinc-800 bg-black text-zinc-400 hover:text-white"
                              }`}
                            >
                              {equipada ? "Equipada" : "Equipar"}
                            </button>
                            <button
                              type="button"
                              onClick={() => alterarQtdArma(entry.armaId, -1)}
                              aria-label={`Remover uma ${arma.nome}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 cursor-pointer"
                            >
                              {entry.quantidade === 1 ? (
                                <Trash2 className="h-3.5 w-3.5 text-[#f40034]" />
                              ) : (
                                <Minus className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <span className="w-5 text-center font-mono text-xs font-bold tabular-nums text-white">
                              {entry.quantidade}
                            </span>
                            <button
                              type="button"
                              onClick={() => alterarQtdArma(entry.armaId, 1)}
                              aria-label={`Adicionar mais uma ${arma.nome}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Armadura e Escudo (API) */}
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="armadura-select"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Armadura
                  </label>
                  <select
                    id="armadura-select"
                    value={armaduraSelecionadaId}
                    onChange={(e) => setArmaduraSelecionadaId(e.target.value)}
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    <option value="">Sem Armadura (+0 CA)</option>
                    {armadurasApi.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nome} (+{a.bonusCa} CA
                        {a.falhaArcana > 0
                          ? `, Falha ${a.falhaArcana}%`
                          : ""}
                        {a.precoPo > 0 ? ` — ${a.precoPo} PO` : ""})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="escudo-select"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Escudo
                  </label>
                  <select
                    id="escudo-select"
                    value={escudoSelecionadoId}
                    onChange={(e) => setEscudoSelecionadoId(e.target.value)}
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    <option value="">Sem Escudo (+0 CA)</option>
                    {escudosApi.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nome} (+{e.bonusCa} CA
                        {e.falhaArcana > 0
                          ? `, Falha ${e.falhaArcana}%`
                          : ""}
                        {e.precoPo > 0 ? ` — ${e.precoPo} PO` : ""})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Itens Mundanos e Kits (SRD 3.5) */}
              <div className="mt-5 space-y-3 border-t border-zinc-800/80 pt-4">
                <label
                  htmlFor="item-mundano-adicionar"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Itens Mundanos &amp; Kits (SRD 3.5)
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <select
                    id="item-mundano-adicionar"
                    value={itemMundanoParaAdicionar}
                    onChange={(e) => setItemMundanoParaAdicionar(e.target.value)}
                    className="h-12 flex-1 rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    <optgroup label="Kits Prontos">
                      {ITENS_MUNDANOS_SRD_35.filter(
                        (i) => i.categoria === "kit"
                      ).map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.nome} — {i.preco_po} PO
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Equipamento de Aventura">
                      {ITENS_MUNDANOS_SRD_35.filter(
                        (i) =>
                          i.categoria === "aventura" ||
                          i.categoria === "ferramenta"
                      ).map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.nome} — {i.preco_po} PO
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Alquimia & Consumíveis">
                      {ITENS_MUNDANOS_SRD_35.filter(
                        (i) => i.categoria === "alquimia"
                      ).map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.nome} — {i.preco_po} PO
                        </option>
                      ))}
                    </optgroup>
                  </select>
                  <button
                    type="button"
                    onClick={adicionarItemMundano}
                    className="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-zinc-800 bg-[#121216] px-4 text-xs font-semibold text-white hover:border-[#f40034]/60 cursor-pointer"
                  >
                    <Plus className="h-4 w-4 text-[#f40034]" />
                    <span>Adicionar Item</span>
                  </button>
                </div>

                {itensMundanosInventario.length > 0 && (
                  <div className="space-y-2">
                    {itensMundanosInventario.map((entry) => {
                      const item = ITENS_MUNDANOS_SRD_35.find(
                        (i) => i.id === entry.itemId
                      );
                      if (!item) return null;
                      const subtotal =
                        Math.round(item.preco_po * entry.quantidade * 100) /
                        100;

                      return (
                        <div
                          key={entry.itemId}
                          className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-[#121216] px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-white">
                              {item.nome}
                            </p>
                            <p className="font-mono text-[10px] text-zinc-500">
                              {subtotal} PO
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                alterarQtdItemMundano(entry.itemId, -1)
                              }
                              aria-label={`Remover ${item.nome}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 cursor-pointer"
                            >
                              {entry.quantidade === 1 ? (
                                <Trash2 className="h-3.5 w-3.5 text-[#f40034]" />
                              ) : (
                                <Minus className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <span className="w-5 text-center font-mono text-xs font-bold tabular-nums text-white">
                              {entry.quantidade}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                alterarQtdItemMundano(entry.itemId, 1)
                              }
                              aria-label={`Adicionar ${item.nome}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-300 hover:border-[#f40034]/50 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            {/* 5. Talentos (API + SRD 3.5) */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#f40034]">
                    <Award className="h-4 w-4" />
                    <span>5. Talentos (Nível 1)</span>
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    {talentosPorOrigem.baseNivel1} Nível
                    {talentosPorOrigem.bonusRaca > 0
                      ? ` + ${talentosPorOrigem.bonusRaca} ${racaSelecionada?.nome_pt ?? "Raça"}`
                      : ""}
                    {talentosPorOrigem.bonusClasse > 0
                      ? ` + ${talentosPorOrigem.bonusClasse} ${classeSelecionada?.nome_pt ?? "Classe"}`
                      : ""}{" "}
                    • Pré-requisitos validados em tempo real (API).
                  </p>
                </div>
                <div className="rounded-xl border border-[#f40034]/40 bg-[#f40034]/10 px-3 py-1.5 font-mono text-xs font-bold tabular-nums text-white">
                  Restantes:{" "}
                  <span className="text-[#f40034]">
                    {Math.max(
                      0,
                      talentosPorOrigem.total - talentosSelecionados.length
                    )}
                  </span>{" "}
                  / {talentosPorOrigem.total}
                </div>
              </div>

              <div className="mb-4 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid grid-cols-2 rounded-xl border border-zinc-800 bg-black p-1 sm:w-56">
                  <button
                    type="button"
                    onClick={() => setFiltroTalentos("elegiveis")}
                    className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      filtroTalentos === "elegiveis"
                        ? "bg-[#f40034] text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Elegíveis
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiltroTalentos("todos")}
                    className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      filtroTalentos === "todos"
                        ? "bg-[#f40034] text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Todos
                  </button>
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    value={buscaTalento}
                    onChange={(e) => setBuscaTalento(e.target.value)}
                    placeholder="Buscar talento..."
                    className="h-10 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-9 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
                  />
                </div>
              </div>

              <div className="max-h-80 grid grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {talentosComValidacao.map(({ talento, atendido, faltando }) => {
                  const marcado = talentosSelecionados.includes(talento.id);
                  const limiteAtingido =
                    !marcado &&
                    talentosSelecionados.length >= talentosPorOrigem.total;
                  const bloqueado = !marcado && (!atendido || limiteAtingido);

                  return (
                    <div
                      key={talento.id}
                      className={`rounded-xl border transition-colors ${
                        marcado
                          ? "border-[#f40034] bg-[#f40034]/12 text-white"
                          : bloqueado
                            ? "border-zinc-800/60 bg-[#0d0d11] text-zinc-500 opacity-60"
                            : "border-zinc-800/80 bg-[#121216] text-zinc-200 hover:border-zinc-700"
                      }`}
                    >
                      <button
                        type="button"
                        disabled={bloqueado}
                        onClick={() => toggleTalento(talento, atendido)}
                        className={`flex w-full items-start justify-between gap-2 px-3 py-2.5 text-left ${
                          bloqueado ? "cursor-not-allowed" : "cursor-pointer"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold">
                            {talento.nome_pt}
                          </p>
                          {talento.regra_json?.descricao && (
                            <p className="mt-0.5 line-clamp-2 text-[10px] text-zinc-400">
                              {talento.regra_json.descricao}
                            </p>
                          )}
                          {!atendido && faltando.length > 0 && (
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

                      {marcado && exigeEscolhaDeArma(talento) && (
                        <div className="border-t border-[#f40034]/25 px-3 py-2">
                          <label className="mb-1 block text-[10px] uppercase tracking-wider text-zinc-400">
                            Arma do Talento
                          </label>
                          <select
                            value={
                              talentoArmaAlvo[talento.id] || armaSelecionadaId
                            }
                            onChange={(e) =>
                              setTalentoArmaAlvo((prev) => ({
                                ...prev,
                                [talento.id]: e.target.value,
                              }))
                            }
                            className="h-8 w-full rounded-lg border border-zinc-800 bg-black px-2 text-xs text-white focus:border-[#f40034] focus:outline-none"
                          >
                            {ARMAS_SRD_35.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.nome}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 6. Magias (apenas para conjuradores com nivel_conjurador_inicio <= nivelNaClasse) */}
            {ehConjuradorNivel1 &&
              limitesMagiaAtuais &&
              (() => {
                const clsPrincipal = classesConjuradorasAtivas[0]?.classe;
                const atribKey =
                  clsPrincipal?.regra_json?.atributo_conjuracao ?? "sabedoria";
                const valorAtrib = resumoCalculado.totais[atribKey] ?? 10;
                const circulosDisponiveis = Array.from(
                  new Set([
                    ...Object.keys(limitesMagiaAtuais.limitesPorCirculo).map(
                      Number
                    ),
                    ...magiasDisponiveis.map((m) =>
                      obterCirculoMagia(m, clsPrincipal)
                    ),
                  ])
                ).sort((a, b) => a - b);

                return (
                  <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#f40034]">
                          <BookOpen className="h-4 w-4" />
                          <span>6. {limitesMagiaAtuais.rotulo}</span>
                        </h2>
                        <p className="mt-0.5 text-xs text-zinc-400">
                          Selecione até o limite de cada círculo (exige{" "}
                          {atribKey.slice(0, 3).toUpperCase()} ≥ 10 + círculo).
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {circulosDisponiveis.map((c) => {
                          const lim =
                            limitesMagiaAtuais.limitesPorCirculo[c] ?? 0;
                          const usadas = magiasSelecionadas.filter((id) => {
                            const m = todasMagiasUnificadas.find(
                              (x) => x.id === id
                            );
                            return (
                              (m ? obterCirculoMagia(m, clsPrincipal) : 0) === c
                            );
                          }).length;
                          return (
                            <span
                              key={c}
                              className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold ${
                                lim === 0
                                  ? "border-zinc-800 bg-zinc-950 text-zinc-500"
                                  : usadas >= lim
                                    ? "border-[#f40034]/60 bg-[#f40034]/15 text-white"
                                    : "border-zinc-800 bg-black text-zinc-300"
                              }`}
                            >
                              {c}º: {usadas}/{lim}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {magiasDisponiveis.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-zinc-800 bg-black/50 p-4 text-center text-xs text-zinc-400">
                        Nenhuma magia disponível cadastrada no banco para esta
                        classe ainda.
                      </p>
                    ) : (
                      <>
                        <div className="relative mb-4">
                          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                          <input
                            type="text"
                            value={buscaMagia}
                            onChange={(e) => setBuscaMagia(e.target.value)}
                            placeholder="Buscar magia..."
                            className="h-10 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-9 pr-3 text-xs text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
                          />
                        </div>

                        <div className="max-h-96 space-y-4 overflow-y-auto pr-1">
                          {circulosDisponiveis.map((circulo) => {
                            const limiteCirculo =
                              limitesMagiaAtuais.limitesPorCirculo[circulo] ?? 0;
                            const usadasCirculo = magiasSelecionadas.filter(
                              (id) => {
                                const x = todasMagiasUnificadas.find(
                                  (item) => item.id === id
                                );
                                return (
                                  (x
                                    ? obterCirculoMagia(x, clsPrincipal)
                                    : 0) === circulo
                                );
                              }
                            ).length;

                            const magiasDoCirculo = magiasDisponiveis.filter(
                              (m) => {
                                if (
                                  obterCirculoMagia(m, clsPrincipal) !== circulo
                                ) {
                                  return false;
                                }
                                return buscaMagia.trim()
                                  ? m.nome_pt
                                      .toLowerCase()
                                      .includes(
                                        buscaMagia.trim().toLowerCase()
                                      ) ||
                                      m.nome_en
                                        .toLowerCase()
                                        .includes(
                                          buscaMagia.trim().toLowerCase()
                                        )
                                  : true;
                              }
                            );

                            if (magiasDoCirculo.length === 0) return null;

                            return (
                              <div key={circulo} className="space-y-2">
                                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1">
                                  <span className="font-mono text-xs font-bold uppercase text-[#f40034]">
                                    {circulo}º Círculo
                                  </span>
                                  <span className="font-mono text-[11px] text-zinc-400">
                                    {valorAtrib < 10 + circulo
                                      ? `Requer ${atribKey.slice(0, 3).toUpperCase()} ${10 + circulo}+`
                                      : `${usadasCirculo} / ${limiteCirculo} selecionadas`}
                                  </span>
                                </div>

                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                  {magiasDoCirculo.map((magia) => {
                                    const marcada =
                                      magiasSelecionadas.includes(magia.id);
                                    const bloqueada =
                                      !marcada &&
                                      (limiteCirculo <= 0 ||
                                        usadasCirculo >= limiteCirculo);

                                    return (
                                      <button
                                        key={magia.id}
                                        type="button"
                                        disabled={bloqueada}
                                        onClick={() => toggleMagia(magia.id)}
                                        className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors ${
                                          marcada
                                            ? "border-[#f40034] bg-[#f40034]/12 text-white cursor-pointer"
                                            : bloqueada
                                              ? "border-zinc-800/60 bg-[#0d0d11] text-zinc-500 opacity-55 cursor-not-allowed"
                                              : "border-zinc-800/80 bg-[#121216] text-zinc-300 hover:border-zinc-700 cursor-pointer"
                                        }`}
                                      >
                                        <div className="min-w-0 pr-2">
                                          <p className="truncate text-xs font-semibold">
                                            {magia.nome_pt}
                                          </p>
                                          <p className="truncate text-[10px] text-zinc-400">
                                            {magia.regra_json?.escola || "Magia"}
                                          </p>
                                        </div>
                                        <span
                                          className={`h-4 w-4 shrink-0 rounded border ${
                                            marcada
                                              ? "border-[#f40034] bg-[#f40034]"
                                              : "border-zinc-600 bg-black"
                                          }`}
                                        />
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </section>
                );
              })()}

            {/* Regras Opcionais */}
            <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-[#f40034]">
                Regras Opcionais
              </h2>
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-zinc-800/80 bg-[#121216] p-4">
                <div>
                  <p className="text-sm font-medium text-white">
                    Usar BBA Fracionário (Unearthed Arcana)
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Soma as frações de BBA entre multiclasses antes de
                    arredondar para baixo.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={usarBbaFracionario}
                  onChange={(e) => setUsarBbaFracionario(e.target.checked)}
                  className="h-5 w-5 accent-[#f40034]"
                />
              </label>
            </section>
          </div>

          {/* COLUNA LATERAL (Resumo em Tempo Real + Salvar) */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 space-y-4 rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                    Prévia Nível {nivelTotal}
                  </p>
                  <h2 className="mt-0.5 text-lg font-bold text-white">
                    {nome.trim() || "Novo Aventureiro"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {racaSelecionada?.nome_pt} •{" "}
                    {resumoClasses
                      .map((rc) => `${rc.classe.nome_pt} ${rc.niveis}`)
                      .join(" / ") || "Sem classe"}
                  </p>
                </div>
                <D20Logo size={44} value={20} />
              </div>

              {/* Métricas principais */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
                <div className="rounded-xl border border-zinc-800 bg-black p-3 text-center">
                  <Heart className="mx-auto mb-1 h-4 w-4 text-[#f40034]" />
                  <div className="font-mono text-lg font-bold tabular-nums text-white">
                    {resumoCalculado.pvMaximo}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    PV Máx
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-black p-3 text-center">
                  <Shield className="mx-auto mb-1 h-4 w-4 text-[#f40034]" />
                  <div className="font-mono text-lg font-bold tabular-nums text-white">
                    {resumoCalculado.caBase}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    CA Base
                  </div>
                </div>
                <div className="rounded-xl border border-[#f40034]/40 bg-[#f40034]/10 p-3 text-center">
                  <Swords className="mx-auto mb-1 h-4 w-4 text-[#f40034]" />
                  <div className="font-mono text-base font-bold tabular-nums text-white">
                    {resumoCalculado.ataquesIterativos
                      .map((a) => formatarMod(a))
                      .join("/")}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-300">
                    Ataque Total
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-800 bg-black p-3 text-center">
                  <Dices className="mx-auto mb-1 h-4 w-4 text-[#f40034]" />
                  <div className="font-mono text-lg font-bold tabular-nums text-white">
                    {formatarMod(resumoCalculado.bba)}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                    BBA
                  </div>
                </div>
              </div>

              {/* Resumo da arma equipada */}
              <div className="rounded-xl border border-zinc-800/80 bg-black/60 px-3.5 py-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    {armaSelecionada.nome}
                  </span>
                  <span className="font-mono font-bold text-[#f40034]">
                    {armaSelecionada.dado_dano}
                    {resumoCalculado.danoBonusTotal !== 0
                      ? formatarMod(resumoCalculado.danoBonusTotal)
                      : ""}
                  </span>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-zinc-400">
                  Acerto:{" "}
                  <span className="text-white">
                    {resumoCalculado.ataquesIterativos
                      .map((a) => formatarMod(a))
                      .join("/")}
                  </span>{" "}
                  • Crítico{" "}
                  <span
                    className={
                      resumoCalculado.criticoEfetivo !== armaSelecionada.critico
                        ? "font-bold text-[#f40034]"
                        : "text-zinc-300"
                    }
                  >
                    {resumoCalculado.criticoEfetivo}
                  </span>{" "}
                  • {armaSelecionada.tipo_dano}
                </p>
              </div>

              {/* TRs e Perícias */}
              <div className="space-y-2 rounded-xl border border-zinc-800/80 bg-[#121216] p-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Fortitude / Ref / Von</span>
                  <span className="font-mono font-semibold tabular-nums text-white">
                    {formatarMod(resumoCalculado.fortitude)} /{" "}
                    {formatarMod(resumoCalculado.reflexos)} /{" "}
                    {formatarMod(resumoCalculado.vontade)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Iniciativa</span>
                  <span className="font-mono font-semibold tabular-nums text-white">
                    {formatarMod(resumoCalculado.iniciativa)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Deslocamento</span>
                  <span className="font-mono font-semibold tabular-nums text-white">
                    {resumoCalculado.deslocamento}m
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Pontos de Perícia (Nv 1)</span>
                  <span className="font-mono font-semibold tabular-nums text-[#f40034]">
                    {resumoCalculado.pontosPericiaNivel1} pts
                  </span>
                </div>
                {resumoCalculado.penalidadeArmaduraTotal < 0 && (
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Penalidade de Armadura</span>
                    <span className="font-mono font-semibold tabular-nums text-amber-400">
                      {resumoCalculado.penalidadeArmaduraTotal}
                    </span>
                  </div>
                )}
              </div>

              {/* Alerta de Falha Arcana para Conjuradores Arcanos */}
              {ehConjuradorArcano && resumoCalculado.falhaArcanaTotal > 0 && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-xs text-amber-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <p className="font-semibold text-amber-300">
                      Alerta de Falha Arcana:{" "}
                      <span className="font-mono">
                        {resumoCalculado.falhaArcanaTotal}%
                      </span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-amber-200/80">
                      Armadura/escudo equipado impõe chance de falha ao conjurar
                      magias arcanas com componente gestual.
                    </p>
                  </div>
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs ${
                    feedback.tipo === "erro"
                      ? "border-red-500/40 bg-red-500/10 text-red-200"
                      : "border-[#f40034]/35 bg-[#f40034]/10 text-zinc-200"
                  }`}
                >
                  {feedback.tipo === "erro" ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f40034]" />
                  )}
                  <span>{feedback.texto}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={salvando || carregando}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#f40034] px-4 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(244,0,52,0.8)] transition-all hover:bg-[#ff1f4f] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>
                  {salvando ? "Salvando personagem..." : "Criar Personagem"}
                </span>
              </button>
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
}
