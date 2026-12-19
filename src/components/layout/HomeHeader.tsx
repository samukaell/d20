"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, LogOut, WifiOff } from "lucide-react";
import { D20Logo } from "@/components/comum/D20Logo";

interface HomeHeaderProps {
  nomeUsuario: string;
  modoOffline?: boolean;
  onSair: () => void;
}

export function HomeHeader({
  nomeUsuario,
  modoOffline = false,
  onSair,
}: HomeHeaderProps) {
  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#202026] bg-black/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Esquerda: Ícone de dado | Nome de usuário */}
        <div className="flex items-center gap-3 min-w-0">
          <D20Logo size={36} value={20} className="shrink-0" />
          <span className="h-5 w-px bg-zinc-800 shrink-0" aria-hidden="true" />
          <div className="flex items-center gap-2 min-w-0">
            <span className="truncate text-sm font-semibold text-white sm:text-base">
              {nomeUsuario}
            </span>
            {modoOffline && (
              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
                <WifiOff className="h-3 w-3 text-[#f40034]" />
                Offline
              </span>
            )}
          </div>
        </div>

        {/* Direita: Regras + Botão sair */}
        <div className="flex items-center gap-2">
          <Link
            href="/d20/regras"
            className="flex h-10 items-center gap-2 rounded-xl border border-zinc-800 bg-[#09090b] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-[#f40034]/50 hover:text-white"
          >
            <BookOpen className="h-4 w-4 text-[#f40034]" />
            <span className="hidden sm:inline">Regras</span>
          </Link>

          <button
            type="button"
            onClick={onSair}
            aria-label="Sair"
            title="Sair"
            className="flex h-10 items-center gap-2 rounded-xl border border-zinc-800 bg-[#09090b] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-[#f40034]/50 hover:text-white cursor-pointer"
          >
            <LogOut className="h-4 w-4 text-[#f40034]" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>
    </header>
  );
}
