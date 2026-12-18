"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  WifiOff,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { D20Logo } from "@/components/comum/D20Logo";

interface LoginScreenProps {
  modoInicial?: "entrar" | "criar";
}

export function LoginScreen({ modoInicial = "entrar" }: LoginScreenProps) {
  const modo = modoInicial;
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagemStatus, setMensagemStatus] = useState<string | null>(null);

  const [valorD20, setValorD20] = useState<number>(20);
  const [girando, setGirando] = useState(false);
  const intervaloRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (intervaloRef.current) clearInterval(intervaloRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const rolarD20 = () => {
    if (girando) return;

    setGirando(true);
    const resultadoFinal = Math.floor(Math.random() * 20) + 1;

    intervaloRef.current = setInterval(() => {
      setValorD20(Math.floor(Math.random() * 20) + 1);
    }, 75);

    timeoutRef.current = setTimeout(() => {
      if (intervaloRef.current) clearInterval(intervaloRef.current);
      setValorD20(resultadoFinal);
      setGirando(false);
    }, 650);
  };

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
      {/* Brilhos sutis de atmosfera em #f40034 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#f40034]/18 blur-[110px] sm:h-96 sm:w-96 lg:left-1/4 lg:top-1/2 lg:h-[460px] lg:w-[460px] lg:-translate-y-1/2" />
        <div className="hidden lg:block absolute -bottom-32 right-1/4 h-80 w-80 rounded-full bg-[#f40034]/10 blur-[120px]" />
      </div>

      {/* Container principal com 3 dimensionamentos:
          - Smartphone (<640px): coluna única full-width
          - Tablet (640px-1023px): card centralizado com respiro
          - Desktop (>=1024px): split-screen 12 colunas */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-5 py-8 sm:px-8 sm:py-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-12">
        {/* PAINEL ESQUERDO (Desktop) — Apenas o d20 interativo */}
        <section className="hidden lg:col-span-7 lg:flex lg:items-center lg:justify-center">
          <button
            type="button"
            onClick={rolarD20}
            aria-label="Rolar d20"
            className="group relative flex items-center justify-center rounded-full p-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f40034] cursor-pointer"
          >
            <D20Logo
              size={280}
              value={valorD20}
              className={`transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${
                girando ? "animate-d20-spin" : ""
              }`}
            />
          </button>
        </section>

        {/* PAINEL DE LOGIN — Smartphone (full), Tablet (card central), Desktop (coluna direita) */}
        <section className="mx-auto w-full max-w-md sm:max-w-lg lg:col-span-5 lg:max-w-none">
          {/* Apenas o d20 interativo no Smartphone & Tablet */}
          <div className="mb-6 flex items-center justify-center lg:hidden">
            <button
              type="button"
              onClick={rolarD20}
              aria-label="Rolar d20"
              className="group relative flex items-center justify-center rounded-full p-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f40034] cursor-pointer"
            >
              <D20Logo
                size={96}
                value={valorD20}
                className={`sm:h-28 sm:w-28 transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${
                  girando ? "animate-d20-spin" : ""
                }`}
              />
            </button>
          </div>

          {/* Card de Autenticação */}
          <div className="rounded-2xl border border-[#202026] bg-[#09090b]/95 p-6 shadow-[0_0_50px_-20px_rgba(244,0,52,0.35)] backdrop-blur-md sm:p-8">
            {/* Abas Entrar (/d20/login) e Criar Conta (/d20/cadastro) */}
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-zinc-800 bg-black p-1">
              <Link
                href="/d20/login"
                className={`flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition-all ${
                  modo === "entrar"
                    ? "bg-[#f40034] text-white shadow-[0_0_18px_-4px_rgba(244,0,52,0.75)]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Entrar
              </Link>
              <Link
                href="/d20/cadastro"
                className={`flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition-all ${
                  modo === "criar"
                    ? "bg-[#f40034] text-white shadow-[0_0_18px_-4px_rgba(244,0,52,0.75)]"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                Criar conta
              </Link>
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
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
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
                      className="text-xs font-medium text-[#f40034] hover:text-[#ff1f4f] transition-colors"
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
                    className="h-12 w-full rounded-xl border border-zinc-800 bg-[#121216] pl-10 pr-12 text-sm text-white placeholder:text-zinc-600 transition-colors focus:border-[#f40034] focus:outline-none focus:ring-2 focus:ring-[#f40034]/40"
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
                  className="flex items-start gap-2.5 rounded-xl border border-[#f40034]/35 bg-[#f40034]/10 px-3.5 py-3 text-xs text-zinc-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#f40034]" />
                  <span>{mensagemStatus}</span>
                </div>
              )}

              {/* Botão Primário */}
              <button
                type="submit"
                disabled={carregando}
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#f40034] px-4 text-sm font-semibold text-white shadow-[0_0_24px_-6px_rgba(244,0,52,0.75)] transition-all hover:bg-[#ff1f4f] active:scale-[0.99] active:bg-[#cc002b] disabled:opacity-60"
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
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-[#121216] px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-[#f40034]/50 hover:text-white active:scale-[0.99]"
            >
              <WifiOff className="h-4 w-4 text-[#f40034]" />
              <span>Continuar sem conta (Modo Offline)</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
