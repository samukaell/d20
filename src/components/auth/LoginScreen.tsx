"use client";

import React, { useState } from "react";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  Shield,
  Sparkles,
  Swords,
  WifiOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { D20Logo } from "@/components/comum/D20Logo";

const DND_35_LOGO_URL =
  "https://logos-world.net/wp-content/uploads/2021/12/Dungeons-Dragons-Logo-2000.png";

export function LoginScreen() {
  const [modo, setModo] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagemStatus, setMensagemStatus] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCarregando(true);
    setMensagemStatus(null);

    // Simulação inicial enquanto a autenticação Supabase não é conectada
    setTimeout(() => {
      setCarregando(false);
      setMensagemStatus(
        modo === "entrar"
          ? "Pronto para conectar ao Supabase Auth na próxima fase."
          : "Fluxo de criação de conta preparado para integração com Supabase."
      );
    }, 500);
  };

  const handleModoOffline = () => {
    setMensagemStatus(
      "Modo Offline (Local-First) será habilitado junto com a camada Dexie.js."
    );
  };

  return (
    <main className="safe-area-inset relative min-h-screen w-full overflow-hidden bg-black text-white">
      {/* Brilhos sutis de atmosfera em #f71568 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#f71568]/18 blur-[110px] sm:h-96 sm:w-96 lg:left-1/4 lg:top-1/4 lg:h-[460px] lg:w-[460px]" />
        <div className="hidden lg:block absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-[#f71568]/10 blur-[120px]" />
      </div>

      {/* Container principal com 3 dimensionamentos:
          - Smartphone (<640px): coluna única full-width
          - Tablet (640px-1023px): card centralizado com respiro
          - Desktop (>=1024px): split-screen 12 colunas */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-5 py-8 sm:px-8 sm:py-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12">
        {/* PAINEL ESQUERDO — Visível completo no Desktop */}
        <section className="hidden lg:col-span-7 lg:flex lg:flex-col lg:justify-between lg:pr-8">
          <div className="space-y-8">
            {/* Marca d20 + Selo D&D 3.5 */}
            <div className="flex items-center gap-4">
              <D20Logo size={72} />
              <div>
                <div className="flex items-baseline gap-3">
                  <h1 className="font-mono text-5xl font-black tracking-tight text-white">
                    d<span className="text-[#f71568]">20</span>
                  </h1>
                  <span className="rounded-full border border-[#f71568]/40 bg-[#f71568]/10 px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-widest text-[#f71568]">
                    3.5e
                  </span>
                </div>
                <p className="mt-1 text-sm text-zinc-400">
                  Gerenciador de Ficha em Tempo Real
                </p>
              </div>
            </div>

            {/* Logo oficial D&D 3.5 */}
            <div className="inline-flex items-center rounded-2xl border border-zinc-800/80 bg-zinc-950/80 px-5 py-3.5 backdrop-blur-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={DND_35_LOGO_URL}
                alt="Dungeons & Dragons 3.5 Edition"
                className="h-11 w-auto object-contain opacity-95"
              />
            </div>

            {/* Chamada principal */}
            <div className="max-w-xl space-y-3">
              <h2 className="text-3xl font-bold leading-tight tracking-tight text-white xl:text-4xl">
                Sua ficha de D&amp;D 3.5,{" "}
                <span className="text-[#f71568]">calculada na hora</span> na mesa
                de jogo.
              </h2>
              <p className="text-base leading-relaxed text-zinc-400">
                Suporte completo a multiclasse, classes de prestígio, regras de
                empilhamento e modo batalha — funcionando offline no celular,
                tablet ou desktop.
              </p>
            </div>

            {/* Pilares do sistema */}
            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="rounded-xl border border-zinc-800/80 bg-[#09090b]/90 p-4">
                <Swords className="mb-2.5 h-5 w-5 text-[#f71568]" />
                <p className="text-sm font-semibold text-white">Modo Batalha</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Toggles de buffs, condições e sliders dinâmicos.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#09090b]/90 p-4">
                <Shield className="mb-2.5 h-5 w-5 text-[#f71568]" />
                <p className="text-sm font-semibold text-white">Auditoria 3.5</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Veja cada bônus aplicado e o empilhamento exato.
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800/80 bg-[#09090b]/90 p-4">
                <Sparkles className="mb-2.5 h-5 w-5 text-[#f71568]" />
                <p className="text-sm font-semibold text-white">Local-First</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Jogue offline com sincronização automática.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PAINEL DE LOGIN — Smartphone (full), Tablet (card central), Desktop (coluna direita) */}
        <section className="mx-auto w-full max-w-md sm:max-w-lg lg:col-span-5 lg:max-w-none">
          {/* Cabeçalho compacto para Smartphone & Tablet */}
          <div className="mb-7 flex flex-col items-center text-center lg:hidden">
            <div className="mb-3 flex items-center gap-3">
              <D20Logo size={56} className="sm:h-16 sm:w-16" />
              <div className="text-left">
                <div className="flex items-baseline gap-2">
                  <h1 className="font-mono text-4xl font-black tracking-tight text-white sm:text-5xl">
                    d<span className="text-[#f71568]">20</span>
                  </h1>
                  <span className="rounded-full border border-[#f71568]/40 bg-[#f71568]/10 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#f71568]">
                    3.5e
                  </span>
                </div>
                <p className="text-xs text-zinc-400 sm:text-sm">
                  Gerenciador de Ficha D&amp;D 3.5
                </p>
              </div>
            </div>

            {/* Logo oficial D&D 3.5 no Mobile e Tablet */}
            <div className="mt-2 flex items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-950/80 px-4 py-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={DND_35_LOGO_URL}
                alt="Dungeons & Dragons 3.5 Edition"
                className="h-8 w-auto object-contain sm:h-9"
              />
            </div>
          </div>

          {/* Card de Autenticação */}
          <div className="rounded-2xl border border-[#202026] bg-[#09090b]/95 p-6 shadow-[0_0_50px_-20px_rgba(247,21,104,0.35)] backdrop-blur-md sm:p-8">
            {/* Abas Entrar / Criar Conta */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-zinc-800 bg-black p-1">
              <button
                type="button"
                onClick={() => {
                  setModo("entrar");
                  setMensagemStatus(null);
                }}
                className={`h-10 rounded-lg text-sm font-semibold transition-all ${
                  modo === "entrar"
                    ? "bg-[#f71568] text-white shadow-[0_0_18px_-4px_rgba(247,21,104,0.75)]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setModo("criar");
                  setMensagemStatus(null);
                }}
                className={`h-10 rounded-lg text-sm font-semibold transition-all ${
                  modo === "criar"
                    ? "bg-[#f71568] text-white shadow-[0_0_18px_-4px_rgba(247,21,104,0.75)]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Criar conta
              </button>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                {modo === "entrar" ? "Bem-vindo de volta" : "Crie sua conta"}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {modo === "entrar"
                  ? "Acesse suas fichas, campanhas e compêndio compartilhado."
                  : "Sincronize suas fichas de D&D 3.5 entre celular, tablet e PC."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Campo E-mail */}
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                >
                  E-mail
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aventureiro@mesa.com"
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-[#f71568] focus:outline-none focus:ring-2 focus:ring-[#f71568]/40"
                  />
                </div>
              </div>

              {/* Campo Senha */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="senha"
                    className="block text-xs font-medium uppercase tracking-wider text-zinc-400"
                  >
                    Senha
                  </label>
                  {modo === "entrar" && (
                    <button
                      type="button"
                      onClick={() =>
                        setMensagemStatus(
                          "Recuperação de senha será conectada ao Supabase Auth."
                        )
                      }
                      className="text-xs font-medium text-[#f71568] hover:text-[#ff2e7a] transition-colors"
                    >
                      Esqueceu a senha?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    id="senha"
                    type={mostrarSenha ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete={
                      modo === "entrar" ? "current-password" : "new-password"
                    }
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-10 pr-12 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-[#f71568] focus:outline-none focus:ring-2 focus:ring-[#f71568]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha((prev) => !prev)}
                    aria-label={
                      mostrarSenha ? "Ocultar senha" : "Mostrar senha"
                    }
                    className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 hover:text-white transition-colors"
                  >
                    {mostrarSenha ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Feedback de status */}
              {mensagemStatus && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-[#f71568]/35 bg-[#f71568]/10 px-3.5 py-3 text-xs text-zinc-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f71568]" />
                  <span>{mensagemStatus}</span>
                </div>
              )}

              {/* Botão Primário */}
              <button
                type="submit"
                disabled={carregando}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#f71568] px-4 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(247,21,104,0.75)] transition-all hover:bg-[#ff2e7a] active:scale-[0.99] active:bg-[#d40e57] disabled:opacity-60"
              >
                {carregando ? (
                  <span>Rolando iniciativa...</span>
                ) : (
                  <>
                    <span>
                      {modo === "entrar" ? "Entrar no d20" : "Criar conta"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Divisor */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-zinc-800/90" />
              <span className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
                ou
              </span>
              <div className="h-px flex-1 bg-zinc-800/90" />
            </div>

            {/* Acesso Offline (Local-First) */}
            <button
              type="button"
              onClick={handleModoOffline}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-[#f71568]/50 hover:text-white active:scale-[0.99]"
            >
              <WifiOff className="h-4 w-4 text-[#f71568]" />
              <span>Continuar sem conta (Modo Offline)</span>
            </button>
          </div>

          {/* Rodapé com indicador de versão/plataforma */}
          <p className="mt-5 text-center font-mono text-[11px] text-zinc-500">
            d20 • D&amp;D 3.5e • Web &amp; Android Offline-First
          </p>
        </section>
      </div>
    </main>
  );
}
