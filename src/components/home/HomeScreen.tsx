"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Plus,
  Shield,
  Trash2,
  User,
  X,
  FolderPlus,
} from "lucide-react";
import { HomeHeader } from "@/components/layout/HomeHeader";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

interface CampanhaItem {
  id: string;
  nome: string;
  codigo_convite: string;
}

interface PersonagemResumo {
  id: string;
  campanha_id: string | null;
  nome: string;
  jogador_nome: string;
  tendencia: string;
  tamanho: string;
  niveis: Array<{ nivel_personagem?: number }>;
}

export function HomeScreen() {
  const router = useRouter();

  const [carregando, setCarregando] = useState(true);
  const [modoOffline, setModoOffline] = useState(false);
  const [nomeUsuario, setNomeUsuario] = useState("Aventureiro");
  const [campanhas, setCampanhas] = useState<CampanhaItem[]>([]);
  const [personagens, setPersonagens] = useState<PersonagemResumo[]>([]);
  const [pastasAbertas, setPastasAbertas] = useState<Record<string, boolean>>(
    {}
  );
  const [personagemParaExcluir, setPersonagemParaExcluir] =
    useState<PersonagemResumo | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  // Modal de criação rápida de personagem (acionado pelo botão + flutuante)
  const [modalPersonagemAberto, setModalPersonagemAberto] = useState(false);
  const [novoNomePersonagem, setNovoNomePersonagem] = useState("");
  const [novaCampanhaId, setNovaCampanhaId] = useState<string>("");
  const [novaTendencia, setNovaTendencia] = useState("Neutro");
  const [avisoModal, setAvisoModal] = useState<string | null>(null);

  const carregarDados = useCallback(async () => {
    setCarregando(true);

    const isOfflineParam =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("offline") === "1";

    if (isOfflineParam || !isSupabaseConfigured) {
      setModoOffline(true);
      setNomeUsuario("Modo Offline");
      setCampanhas([]);
      setPersonagens([]);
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

    // Buscar nome de exibição em public.perfis
    const { data: perfil } = await supabase
      .from("perfis")
      .select("nome_exibicao")
      .eq("id", user.id)
      .maybeSingle();

    const nome =
      perfil?.nome_exibicao ||
      (user.user_metadata?.nome_exibicao as string | undefined) ||
      user.email?.split("@")[0] ||
      "Aventureiro";
    setNomeUsuario(nome);

    // Buscar campanhas e personagens ativos (deletado_em IS NULL)
    const [campanhasRes, personagensRes] = await Promise.all([
      supabase
        .from("campanhas")
        .select("id, nome, codigo_convite")
        .is("deletado_em", null)
        .order("nome", { ascending: true }),
      supabase
        .from("personagens")
        .select("id, campanha_id, nome, jogador_nome, tendencia, tamanho, niveis")
        .is("deletado_em", null)
        .order("nome", { ascending: true }),
    ]);

    const listaCampanhas = (campanhasRes.data as CampanhaItem[] | null) ?? [];
    const listaPersonagens =
      (personagensRes.data as PersonagemResumo[] | null) ?? [];

    setCampanhas(listaCampanhas);
    setPersonagens(listaPersonagens);

    // Abrir pastas por padrão
    const abertasInicial: Record<string, boolean> = { avulsos: true };
    for (const c of listaCampanhas) {
      abertasInicial[c.id] = true;
    }
    setPastasAbertas(abertasInicial);
    setCarregando(false);
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void carregarDados();
    }, 0);
    return () => clearTimeout(timer);
  }, [carregarDados]);

  const togglePasta = (id: string) => {
    setPastasAbertas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSair = async () => {
    if (!modoOffline && isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    router.replace("/d20/login");
  };

  const handleConfirmarExclusao = async () => {
    if (!personagemParaExcluir) return;
    setExcluindo(true);
    setErroAcao(null);

    if (
      !modoOffline &&
      isSupabaseConfigured &&
      !personagemParaExcluir.id.startsWith("temp-")
    ) {
      const agora = Date.now();
      const { error } = await supabase
        .from("personagens")
        .update({ deletado_em: agora, atualizado_em: agora })
        .eq("id", personagemParaExcluir.id);

      if (error) {
        setExcluindo(false);
        setErroAcao(`Não foi possível apagar o personagem: ${error.message}`);
        return;
      }
    }

    setPersonagens((prev) =>
      prev.filter((p) => p.id !== personagemParaExcluir.id)
    );
    setExcluindo(false);
    setPersonagemParaExcluir(null);
  };

  const handleCriarPersonagem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!novoNomePersonagem.trim()) return;

    // Adiciona localmente para visualização imediata enquanto o fluxo completo de ficha/raça SRD é implementado
    const novo: PersonagemResumo = {
      id: `temp-${Date.now()}`,
      campanha_id: novaCampanhaId || null,
      nome: novoNomePersonagem.trim(),
      jogador_nome: nomeUsuario,
      tendencia: novaTendencia,
      tamanho: "medio",
      niveis: [{ nivel_personagem: 1 }],
    };

    setPersonagens((prev) => [...prev, novo]);
    setPastasAbertas((prev) => ({
      ...prev,
      [novo.campanha_id ?? "avulsos"]: true,
    }));
    setNovoNomePersonagem("");
    setNovaCampanhaId("");
    setAvisoModal(null);
    setModalPersonagemAberto(false);
  };

  const personagensSemCampanha = personagens.filter((p) => !p.campanha_id);

  return (
    <div className="safe-area-inset min-h-screen w-full bg-black text-white">
      <HomeHeader
        nomeUsuario={nomeUsuario}
        modoOffline={modoOffline}
        onSair={handleSair}
      />

      <main className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 sm:px-6 lg:px-8">
        {/* Cabeçalho da seção */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              Campanhas &amp; Personagens
            </h1>
            <p className="mt-0.5 text-xs text-zinc-400 sm:text-sm">
              Selecione uma pasta de campanha para abrir suas fichas.
            </p>
          </div>
          <span className="rounded-full border border-zinc-800 bg-[#09090b] px-3 py-1 font-mono text-xs text-zinc-400">
            {campanhas.length}{" "}
            {campanhas.length === 1 ? "campanha" : "campanhas"}
          </span>
        </div>

        {carregando ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl border border-[#202026] bg-[#09090b]"
              />
            ))}
          </div>
        ) : campanhas.length === 0 && personagens.length === 0 ? (
          /* Estado vazio */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#09090b]/70 px-6 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#f40034]/30 bg-[#f40034]/10">
              <FolderPlus className="h-7 w-7 text-[#f40034]" />
            </div>
            <h2 className="text-base font-semibold text-white sm:text-lg">
              Nenhuma campanha ou personagem ainda
            </h2>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-400 sm:text-sm">
              Toque no botão <span className="font-mono text-[#f40034]">+</span>{" "}
              no canto inferior direito para criar seu primeiro personagem.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Pastas de Campanhas */}
            {campanhas.map((campanha) => {
              const aberta = Boolean(pastasAbertas[campanha.id]);
              const personagensDaCampanha = personagens.filter(
                (p) => p.campanha_id === campanha.id
              );

              return (
                <section
                  key={campanha.id}
                  className="overflow-hidden rounded-2xl border border-[#202026] bg-[#09090b]"
                >
                  <button
                    type="button"
                    onClick={() => togglePasta(campanha.id)}
                    className="flex w-full items-center justify-between px-4 py-4 text-left transition-colors hover:bg-zinc-900/60 sm:px-5 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {aberta ? (
                        <FolderOpen className="h-5 w-5 shrink-0 text-[#f40034]" />
                      ) : (
                        <Folder className="h-5 w-5 shrink-0 text-[#f40034]" />
                      )}
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-white sm:text-base">
                          {campanha.nome}
                        </h2>
                        <p className="font-mono text-[11px] text-zinc-500">
                          Convite: {campanha.codigo_convite}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="rounded-full border border-zinc-800 bg-black px-2.5 py-0.5 font-mono text-xs text-zinc-400">
                        {personagensDaCampanha.length}
                      </span>
                      {aberta ? (
                        <ChevronDown className="h-4 w-4 text-zinc-400" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-zinc-400" />
                      )}
                    </div>
                  </button>

                  {aberta && (
                    <div className="border-t border-[#202026] bg-black/50 p-3 sm:p-4">
                      {personagensDaCampanha.length === 0 ? (
                        <p className="py-3 text-center text-xs text-zinc-500">
                          Nenhum personagem nesta campanha ainda.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                          {personagensDaCampanha.map((personagem) => (
                            <PersonagemCard
                              key={personagem.id}
                              personagem={personagem}
                              onAbrir={() =>
                                router.push(`/d20/personagem?id=${personagem.id}`)
                              }
                              onSolicitarExclusao={() => {
                                setErroAcao(null);
                                setPersonagemParaExcluir(personagem);
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}

            {/* Pasta de Personagens sem campanha */}
            {personagensSemCampanha.length > 0 && (
              <section className="overflow-hidden rounded-2xl border border-[#202026] bg-[#09090b]">
                <button
                  type="button"
                  onClick={() => togglePasta("avulsos")}
                  className="flex w-full items-center justify-between px-4 py-4 text-left transition-colors hover:bg-zinc-900/60 sm:px-5 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {pastasAbertas.avulsos ? (
                      <FolderOpen className="h-5 w-5 text-[#f40034]" />
                    ) : (
                      <Folder className="h-5 w-5 text-[#f40034]" />
                    )}
                    <div>
                      <h2 className="text-sm font-semibold text-white sm:text-base">
                        Personagens Avulsos
                      </h2>
                      <p className="text-[11px] text-zinc-500">
                        Fichas fora de campanha
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-zinc-800 bg-black px-2.5 py-0.5 font-mono text-xs text-zinc-400">
                      {personagensSemCampanha.length}
                    </span>
                    {pastasAbertas.avulsos ? (
                      <ChevronDown className="h-4 w-4 text-zinc-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-zinc-400" />
                    )}
                  </div>
                </button>

                {pastasAbertas.avulsos && (
                  <div className="border-t border-[#202026] bg-black/50 p-3 sm:p-4">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {personagensSemCampanha.map((personagem) => (
                        <PersonagemCard
                          key={personagem.id}
                          personagem={personagem}
                          onAbrir={() =>
                            router.push(`/d20/personagem?id=${personagem.id}`)
                          }
                          onSolicitarExclusao={() => {
                            setErroAcao(null);
                            setPersonagemParaExcluir(personagem);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </main>

      {/* Botão Flutuante (+) para criar novo personagem */}
      <button
        type="button"
        onClick={() => router.push("/d20/personagem/novo")}
        aria-label="Criar novo personagem"
        title="Criar novo personagem"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#f40034] text-white shadow-[0_0_28px_-4px_rgba(244,0,52,0.85)] transition-all hover:scale-105 hover:bg-[#ff1f4f] active:scale-95 cursor-pointer sm:bottom-8 sm:right-8"
      >
        <Plus className="h-7 w-7" strokeWidth={2.5} />
      </button>

      {/* Modal de Confirmação de Exclusão */}
      {personagemParaExcluir && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-excluir-personagem"
        >
          <div className="w-full max-w-sm rounded-2xl border border-[#202026] bg-[#09090b] p-6 shadow-[0_0_50px_-15px_rgba(244,0,52,0.4)]">
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="titulo-excluir-personagem"
                className="text-base font-bold text-white"
              >
                Apagar personagem
              </h2>
              <button
                type="button"
                onClick={() => setPersonagemParaExcluir(null)}
                aria-label="Fechar"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm text-zinc-300">
              Tem certeza que deseja apagar{" "}
              <span className="font-semibold text-white">
                {personagemParaExcluir.nome}
              </span>
              ?
            </p>

            {erroAcao && (
              <p className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {erroAcao}
              </p>
            )}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                disabled={excluindo}
                onClick={() => setPersonagemParaExcluir(null)}
                className="h-11 flex-1 rounded-xl border border-zinc-800 bg-[#121216] text-sm font-medium text-zinc-300 hover:text-white disabled:opacity-60 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={excluindo}
                onClick={handleConfirmarExclusao}
                className="h-11 flex-1 rounded-xl bg-[#f40034] text-sm font-semibold text-white shadow-[0_0_20px_-6px_rgba(244,0,52,0.8)] hover:bg-[#ff1f4f] disabled:opacity-60 cursor-pointer"
              >
                {excluindo ? "Apagando..." : "Apagar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Novo Personagem */}
      {modalPersonagemAberto && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-novo-personagem"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#202026] bg-[#09090b] p-6 shadow-[0_0_50px_-15px_rgba(244,0,52,0.4)]">
            <div className="mb-5 flex items-center justify-between">
              <h2
                id="titulo-novo-personagem"
                className="text-lg font-bold text-white"
              >
                Novo Personagem
              </h2>
              <button
                type="button"
                onClick={() => setModalPersonagemAberto(false)}
                aria-label="Fechar"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCriarPersonagem} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="nome-personagem"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Nome do Personagem
                </label>
                <input
                  id="nome-personagem"
                  type="text"
                  required
                  value={novoNomePersonagem}
                  onChange={(e) => setNovoNomePersonagem(e.target.value)}
                  placeholder="Ex: Kaelen, o Lâmina"
                  className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white placeholder:text-zinc-600 focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                />
              </div>

              {campanhas.length > 0 && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="campanha-select"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Pasta da Campanha (opcional)
                  </label>
                  <select
                    id="campanha-select"
                    value={novaCampanhaId}
                    onChange={(e) => setNovaCampanhaId(e.target.value)}
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                  >
                    <option value="">Personagens Avulsos</option>
                    {campanhas.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="tendencia-select"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  Tendência
                </label>
                <select
                  id="tendencia-select"
                  value={novaTendencia}
                  onChange={(e) => setNovaTendencia(e.target.value)}
                  className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm text-white focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
                >
                  <option value="Leal e Bom">Leal e Bom</option>
                  <option value="Neutro e Bom">Neutro e Bom</option>
                  <option value="Caótico e Bom">Caótico e Bom</option>
                  <option value="Leal e Neutro">Leal e Neutro</option>
                  <option value="Neutro">Neutro</option>
                  <option value="Caótico e Neutro">Caótico e Neutro</option>
                  <option value="Leal e Mau">Leal e Mau</option>
                  <option value="Neutro e Mau">Neutro e Mau</option>
                  <option value="Caótico e Mau">Caótico e Mau</option>
                </select>
              </div>

              {avisoModal && (
                <p className="text-xs text-[#f40034]">{avisoModal}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalPersonagemAberto(false)}
                  className="h-12 flex-1 rounded-xl border border-zinc-800 bg-[#121216] text-sm font-medium text-zinc-300 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-12 flex-1 rounded-xl bg-[#f40034] text-sm font-semibold text-white shadow-[0_0_20px_-6px_rgba(244,0,52,0.8)] hover:bg-[#ff1f4f] cursor-pointer"
                >
                  Criar Ficha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function PersonagemCard({
  personagem,
  onAbrir,
  onSolicitarExclusao,
}: {
  personagem: PersonagemResumo;
  onAbrir: () => void;
  onSolicitarExclusao: () => void;
}) {
  const nivelTotal = Array.isArray(personagem.niveis)
    ? personagem.niveis.length || 1
    : 1;

  return (
    <div className="group flex items-center justify-between gap-2 rounded-xl border border-zinc-800/90 bg-[#0d0d11] p-4 transition-all hover:border-[#f40034]/50">
      <button
        type="button"
        onClick={onAbrir}
        className="flex flex-1 items-center gap-3 min-w-0 text-left cursor-pointer"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f40034]/30 bg-[#f40034]/10 text-[#f40034]">
          <User className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-white group-hover:text-[#ff4d73] transition-colors">
            {personagem.nome}
          </h3>
          <p className="truncate text-xs text-zinc-400">
            {personagem.tendencia} • {personagem.jogador_nome}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-black px-2 py-1 font-mono text-xs text-zinc-300">
          <Shield className="h-3 w-3 text-[#f40034]" />
          <span>Nv {nivelTotal}</span>
        </div>

        <button
          type="button"
          onClick={onSolicitarExclusao}
          aria-label={`Apagar ${personagem.nome}`}
          title="Apagar personagem"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-black text-zinc-400 transition-colors hover:border-[#f40034]/60 hover:bg-[#f40034]/10 hover:text-[#f40034] cursor-pointer"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
