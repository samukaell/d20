"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import { D20Logo } from "@/components/comum/D20Logo";
import { converterRegraSrd } from "@/engine/overridesSrd";
import type {
  ModificadorExtraido,
  TipoBonusCanonico,
} from "@/engine/parserTextoSrd";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const ALVOS_COMUNS = [
  "atributo.forca",
  "atributo.destreza",
  "atributo.constituicao",
  "atributo.inteligencia",
  "atributo.sabedoria",
  "atributo.carisma",
  "ca.armadura",
  "ca.escudo",
  "ca.natural",
  "ca.deflexao",
  "ca.esquiva",
  "ca.outros",
  "ataque.todos",
  "ataque.corpo_a_corpo",
  "ataque.distancia",
  "ataque.extra",
  "dano.todos",
  "dano.corpo_a_corpo",
  "tr.fortitude",
  "tr.reflexos",
  "tr.vontade",
  "iniciativa",
];

const TIPOS_BONUS: TipoBonusCanonico[] = [
  "melhoria",
  "moral",
  "sagrado",
  "profano",
  "intuicao",
  "sorte",
  "armadura",
  "escudo",
  "natural",
  "deflexao",
  "esquiva",
  "circunstancia",
  "resistencia",
  "competencia",
  "alquimico",
  "sem_tipo",
];

const EXEMPLOS_SRD = [
  {
    label: "Bull's Strength (Camada 1: Regex)",
    tipo: "magia" as const,
    nome_pt: "Força do Touro",
    nome_en: "Bull's Strength",
    descricao_en:
      "The transmuted creature becomes stronger. The spell grants a +4 enhancement bonus to Strength, adding the usual benefits to melee attack rolls, melee damage rolls, and other uses of the Strength modifier.",
  },
  {
    label: "Power Attack (Camada 2: Override)",
    tipo: "talento" as const,
    nome_pt: "Ataque Poderoso",
    nome_en: "Power Attack",
    descricao_en:
      "On your action, before making attack rolls for a round, you may choose to subtract a number from all melee attack rolls and add the same number to all melee damage rolls.",
  },
  {
    label: "Haste (Camada 2: Override)",
    tipo: "magia" as const,
    nome_pt: "Velocidade",
    nome_en: "Haste",
    descricao_en:
      "The transmuted creatures move and act more quickly than normal. A hasted creature gains a +1 bonus on attack rolls and a +1 dodge bonus to AC and Reflex saves.",
  },
  {
    label: "Fireball (Camada 3: Manual)",
    tipo: "magia" as const,
    nome_pt: "Bola de Fogo",
    nome_en: "Fireball",
    descricao_en:
      "A fireball spell is an explosion of flame that detonates with a low roar and deals 1d6 points of fire damage per caster level (maximum 10d6).",
  },
];

export function LaboratorioRegrasScreen() {
  const [tipo, setTipo] = useState<"magia" | "talento" | "item" | "condicao">(
    "magia"
  );
  const [nomePt, setNomePt] = useState("Força do Touro");
  const [nomeEn, setNomeEn] = useState("Bull's Strength");
  const [livroOrigem, setLivroOrigem] = useState("SRD 3.5");
  const [descricaoEn, setDescricaoEn] = useState(
    EXEMPLOS_SRD[0].descricao_en
  );

  const [origemDetectada, setOrigemDetectada] = useState<
    "override" | "regex" | "manual" | null
  >(null);
  const [modoAtivacao, setModoAtivacao] = useState<
    "passivo" | "toggle" | "slider"
  >("toggle");
  const [modificadores, setModificadores] = useState<ModificadorExtraido[]>(
    () =>
      converterRegraSrd({
        nome_en: EXEMPLOS_SRD[0].nome_en,
        descricao_en: EXEMPLOS_SRD[0].descricao_en,
      }).modificadores
  );

  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState<{
    tipo: "sucesso" | "erro";
    texto: string;
  } | null>(null);

  const executarPipeline = (en = nomeEn, desc = descricaoEn) => {
    const res = converterRegraSrd({ nome_en: en, descricao_en: desc });
    setOrigemDetectada(res.origem);
    setModoAtivacao(res.modo_ativacao);
    setModificadores(res.modificadores);
    setFeedback(null);
  };

  const aplicarExemplo = (ex: (typeof EXEMPLOS_SRD)[number]) => {
    setTipo(ex.tipo);
    setNomePt(ex.nome_pt);
    setNomeEn(ex.nome_en);
    setDescricaoEn(ex.descricao_en);
    executarPipeline(ex.nome_en, ex.descricao_en);
  };

  const adicionarModificadorManual = () => {
    setOrigemDetectada("manual");
    setModificadores((prev) => [
      ...prev,
      { alvo: "ataque.todos", tipo_bonus: "moral", formula: "1" },
    ]);
  };

  const atualizarModificador = (
    idx: number,
    campo: keyof ModificadorExtraido,
    valor: string
  ) => {
    setModificadores((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [campo]: valor } : m))
    );
  };

  const removerModificador = (idx: number) => {
    setModificadores((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSalvarNoBanco = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setFeedback({ tipo: "erro", texto: "Supabase não configurado." });
      return;
    }

    setSalvando(true);
    setFeedback(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const slug = `${livroOrigem}_${nomeEn || nomePt}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");

    const { error } = await supabase.from("regras_compendio").upsert(
      {
        slug_canonico: slug,
        tipo,
        nome_pt: nomePt.trim(),
        nome_en: nomeEn.trim() || nomePt.trim(),
        livro_origem: livroOrigem.trim() || "SRD 3.5",
        escopo: "srd",
        criado_por: user?.id ?? null,
        regra_json: {
          modo_ativacao: modoAtivacao,
          descricao: descricaoEn.trim(),
          modificadores,
        },
        atualizado_em: Date.now(),
      },
      { onConflict: "slug_canonico" }
    );

    setSalvando(false);

    if (error) {
      setFeedback({
        tipo: "erro",
        texto: `Erro ao salvar em regras_compendio: ${error.message}`,
      });
      return;
    }

    setFeedback({
      tipo: "sucesso",
      texto: `Regra "${nomePt}" salva em public.regras_compendio com ${modificadores.length} modificador(es)!`,
    });
  };

  return (
    <div className="safe-area-inset min-h-screen w-full bg-black text-white">
      <header className="sticky top-0 z-30 w-full border-b border-[#202026] bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/d20"
              aria-label="Voltar para a Home"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-800 bg-[#09090b] text-zinc-300 hover:border-[#f40034]/50 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <D20Logo size={32} value={20} />
            <span className="h-5 w-px bg-zinc-800" aria-hidden="true" />
            <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
              Conversor SRD 3.5 (3 Camadas)
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        {/* Botões de exemplo rápido */}
        <div className="mb-6 flex flex-wrap gap-2">
          {EXEMPLOS_SRD.map((ex) => (
            <button
              key={ex.nome_en}
              type="button"
              onClick={() => aplicarExemplo(ex)}
              className="rounded-xl border border-zinc-800 bg-[#09090b] px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-[#f40034]/60 hover:text-white cursor-pointer"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSalvarNoBanco} className="space-y-6">
          {/* Entrada do texto SRD */}
          <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-[#f40034]">
              Camada 1 (Regex) &amp; Camada 2 (Overrides)
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Tipo
                </label>
                <select
                  value={tipo}
                  onChange={(e) =>
                    setTipo(
                      e.target.value as "magia" | "talento" | "item" | "condicao"
                    )
                  }
                  className="h-11 w-full rounded-xl border border-zinc-800 bg-[#121216] px-3 text-sm text-white focus:border-[#f40034] focus:outline-none"
                >
                  <option value="magia">Magia</option>
                  <option value="talento">Talento</option>
                  <option value="item">Item</option>
                  <option value="condicao">Condição</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Nome (PT-BR)
                </label>
                <input
                  type="text"
                  required
                  value={nomePt}
                  onChange={(e) => setNomePt(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-800 bg-[#121216] px-3 text-sm text-white focus:border-[#f40034] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Nome (EN - SRD)
                </label>
                <input
                  type="text"
                  value={nomeEn}
                  onChange={(e) => setNomeEn(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-800 bg-[#121216] px-3 text-sm text-white focus:border-[#f40034] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Livro
                </label>
                <input
                  type="text"
                  value={livroOrigem}
                  onChange={(e) => setLivroOrigem(e.target.value)}
                  className="h-11 w-full rounded-xl border border-zinc-800 bg-[#121216] px-3 text-sm text-white focus:border-[#f40034] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <label className="block text-xs font-medium uppercase tracking-wider text-zinc-400">
                Texto em Inglês (SRD 3.5)
              </label>
              <textarea
                rows={3}
                value={descricaoEn}
                onChange={(e) => setDescricaoEn(e.target.value)}
                placeholder='Ex: "The subject gains a +4 enhancement bonus to Strength..."'
                className="w-full rounded-xl border border-zinc-800 bg-[#121216] p-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => executarPipeline()}
                className="flex h-11 items-center gap-2 rounded-xl bg-[#f40034] px-4 text-xs font-semibold text-white shadow-[0_0_20px_-6px_rgba(244,0,52,0.8)] hover:bg-[#ff1f4f] cursor-pointer"
              >
                <Wand2 className="h-4 w-4" />
                <span>Extrair Modificadores</span>
              </button>

              {origemDetectada && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f40034]/40 bg-[#f40034]/10 px-3 py-1 font-mono text-xs text-white">
                  <Sparkles className="h-3.5 w-3.5 text-[#f40034]" />
                  {origemDetectada === "override"
                    ? "Camada 2: Override Aplicado"
                    : origemDetectada === "regex"
                      ? "Camada 1: Extraído via Regex"
                      : "Camada 3: Configuração Manual"}
                </span>
              )}
            </div>
          </section>

          {/* Camada 3 — Configurar Bônus */}
          <section className="rounded-2xl border border-[#202026] bg-[#09090b] p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider text-[#f40034]">
                  Camada 3 — Configurar Bônus (modificadores[])
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Revise os bônus extraídos ou adicione manualmente antes de
                  salvar na campanha.
                </p>
              </div>
              <button
                type="button"
                onClick={adicionarModificadorManual}
                className="flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#121216] px-3 text-xs font-medium text-zinc-200 hover:border-[#f40034]/50 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5 text-[#f40034]" />
                <span>Adicionar Bônus</span>
              </button>
            </div>

            {modificadores.length === 0 ? (
              <p className="rounded-xl border border-dashed border-zinc-800 bg-black/50 p-4 text-center text-xs text-zinc-500">
                Nenhum modificador numérico (regra de dano direto / utilidade).
                Você pode salvar assim mesmo ou clicar em &ldquo;Adicionar
                Bônus&rdquo;.
              </p>
            ) : (
              <div className="space-y-2.5">
                {modificadores.map((mod, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 gap-2 rounded-xl border border-zinc-800 bg-[#121216] p-3 sm:grid-cols-12 sm:items-center"
                  >
                    <select
                      value={mod.alvo}
                      onChange={(e) =>
                        atualizarModificador(idx, "alvo", e.target.value)
                      }
                      className="h-10 rounded-lg border border-zinc-800 bg-black px-2.5 font-mono text-xs text-white sm:col-span-4"
                    >
                      {ALVOS_COMUNS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>

                    <select
                      value={mod.tipo_bonus}
                      onChange={(e) =>
                        atualizarModificador(idx, "tipo_bonus", e.target.value)
                      }
                      className="h-10 rounded-lg border border-zinc-800 bg-black px-2.5 font-mono text-xs text-white sm:col-span-3"
                    >
                      {TIPOS_BONUS.map((tb) => (
                        <option key={tb} value={tb}>
                          {tb}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={mod.formula}
                      onChange={(e) =>
                        atualizarModificador(idx, "formula", e.target.value)
                      }
                      placeholder="Fórmula (ex: 4, -param.x)"
                      className="h-10 rounded-lg border border-zinc-800 bg-black px-2.5 font-mono text-xs text-white sm:col-span-4"
                    />

                    <button
                      type="button"
                      onClick={() => removerModificador(idx)}
                      aria-label="Remover modificador"
                      className="flex h-10 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-400 hover:border-[#f40034]/60 hover:text-[#f40034] sm:col-span-1 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {feedback && (
              <div
                role="status"
                className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs ${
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

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                disabled={salvando}
                className="flex h-12 items-center gap-2 rounded-xl bg-[#f40034] px-5 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(244,0,52,0.8)] hover:bg-[#ff1f4f] disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>
                  {salvando ? "Salvando..." : "Salvar em regras_compendio"}
                </span>
              </button>
            </div>
          </section>
        </form>
      </main>
    </div>
  );
}
