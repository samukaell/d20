<p align="center">
  <img src="https://logos-world.net/wp-content/uploads/2021/12/Dungeons-Dragons-Logo-2000.png" alt="Dungeons & Dragons 3.5" width="320" />
</p>

# d20 — Gerenciador de Ficha D&D 3.5

Aplicação multiplataforma (**Web Responsiva + Android via Capacitor**) para criação, evolução e gerenciamento em tempo real de fichas de **Dungeons & Dragons 3.5**, com suporte a multiclasse, classes de prestígio, suplementos e funcionamento *offline-first*.

---

## Visão Geral

O **d20** foi projetado para uso real na mesa de jogo, combinando:

- **Motor de Regras Puro (TypeScript):** Cálculo determinístico de atributos, BBA (padrão ou fracionário), Testes de Resistência, PV retroativo, perícias, empilhamento (*stacking*) oficial da 3.5 e auditoria transparente de cada bônus.
- **Arquitetura Local-First + Delta Sync:** Persistência local via IndexedDB (`Dexie.js`) com pré-carga do SRD 3.5 e sincronização incremental com Supabase.
- **Experiência Multiplataforma:** Interface responsiva desenhada para **Android Smartphone**, **Tablet** e **Desktop**, empacotada para Android com Capacitor a partir do build estático do Next.js (`output: 'export'`).

---

## Stack Tecnológica

| Camada | Tecnologia |
| :--- | :--- |
| Framework & Linguagem | Next.js (App Router, Static Export) + TypeScript |
| Estilização & Ícones | Tailwind CSS + Lucide Icons |
| Estado em Memória | Zustand |
| Banco Local (Offline) | Dexie.js + `dexie-react-hooks` |
| Backend & Auth | Supabase (PostgreSQL + Auth) |
| Testes | Vitest |
| Empacotamento Mobile | Capacitor (`@capacitor/android`) |

---

## Identidade Visual

Toda a documentação de cores (`#000000` + `#f71568`), construção do logotipo **d20**, tipografia e breakpoints para Smartphone, Tablet e Desktop está centralizada em [`DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md).

---

## Como Executar Localmente

```bash
# Instalar dependências
npm install

# Rodar em modo desenvolvimento
npm run dev

# Gerar build estático (pasta /out)
npm run build

# Verificar lint
npm run lint
```

A aplicação ficará disponível em `http://localhost:3000`.

---

## Status Atual do Projeto

- [x] Inicialização do projeto Next.js (App Router + TypeScript + Tailwind + Static Export)
- [x] Definição do `DESIGN_SYSTEM.md` e identidade visual **d20**
- [x] Tela de Login responsiva (Android Smartphone, Tablet e Desktop)
- [ ] Motor de Regras 3.5 (`src/engine/`) + Testes Unitários (Vitest)
- [ ] Camada Local-First (`src/db/`) + Seed SRD 3.5
- [ ] Cadastro Unificado de Regras (Anti-Duplicata)
- [ ] Ficha Completa + Assistente de Level Up
- [ ] Modo Batalha + Auditoria Matemática
- [ ] Empacotamento Android (Capacitor)
