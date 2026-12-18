# Design System — d20 (Gerenciador de Ficha D&D 3.5)

Este documento define a identidade visual, os tokens de design, a tipografia e as diretrizes de responsividade da aplicação **d20**, voltada para uso em mesa de jogo (Web Responsiva + Aplicativo Android via Capacitor).

---

## 1. Identidade da Marca

- **Nome da Aplicação:** `d20`
- **Sistema Alvo:** Dungeons & Dragons 3.5 (com selo oficial da edição 3.5)
- **Logotipo Principal (`<D20Logo />`):**
  - Ícone geométrico de um dado **d20 (icosaedro)** exibindo o número **20** na face frontal (interativo na tela de login/cadastro, girando ao clicar para rolar de 1 a 20).
  - Construído com a cor secundária/accent `#f40034` na face principal e variações progressivamente mais escuras da mesma cor nas faces adjacentes para criar volume e profundidade sobre o fundo preto.
- **Selo Oficial D&D 3.5:**
  - Referência oficial: `https://logos-world.net/wp-content/uploads/2021/12/Dungeons-Dragons-Logo-2000.png`
  - Utilizado na documentação (`README.md`).

---

## 2. Paleta de Cores

A interface é **Dark Mode Nativo**, otimizada para leitura em ambientes de mesa com baixa iluminação e alto contraste para valores numéricos.

### Superfícies & Fundo
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--bg-canvas` | `#000000` | Fundo principal da aplicação (preto absoluto) |
| `--bg-surface` | `#09090b` | Cards, painéis e containers elevados |
| `--bg-surface-elevated` | `#121216` | Inputs, botões secundários e modais |
| `--border-subtle` | `#202026` | Divisores e bordas padrão |
| `--border-accent` | `rgba(244, 0, 52, 0.35)` | Bordas em foco, hover ou destaque |

### Cor Secundária (Accent `#f40034`) e Escala do d20
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--primary` | `#f40034` | Ação primária, face principal do d20, links ativos |
| `--primary-hover` | `#ff1f4f` | Estado hover de botões primários e brilho de arestas |
| `--primary-active` | `#cc002b` | Estado pressed/active |
| `--d20-facet-1` | `#f40034` | Face frontal (número 20) |
| `--d20-facet-2` | `#cc002b` | Faces superiores/laterais iluminadas |
| `--d20-facet-3` | `#a30022` | Faces intermediárias |
| `--d20-facet-4` | `#7a001a` | Faces de meia-sombra |
| `--d20-facet-5` | `#520011` | Faces de sombra profunda |
| `--d20-facet-6` | `#33000b` | Base e facetas mais escuras |

### Tipografia & Estados Semânticos
| Token | Hex | Uso |
| :--- | :--- | :--- |
| `--text-primary` | `#ffffff` | Títulos, valores numéricos e texto principal |
| `--text-secondary` | `#a1a1aa` | Subtítulos, rótulos e descrições |
| `--text-muted` | `#71717a` | Placeholders, metadados e rodapés |
| `--status-success` | `#10b981` | Sincronizado, bônus positivo, cura |
| `--status-warning` | `#f59e0b` | Modo offline, alerta de pré-requisito |
| `--status-danger` | `#ef4444` | Dano, penalidade, erro de validação |

---

## 3. Tipografia

- **Fonte Principal (UI):** `Geist Sans` (`--font-geist-sans`)
  - Títulos de tela: `font-bold tracking-tight`
  - Rótulos de campo: `text-xs font-medium uppercase tracking-wider`
- **Fonte Numérica / Técnica:** `Geist Mono` (`--font-geist-mono`)
  - Obrigatória com `tabular-nums` para atributos, modificadores, CA, BBA, PV, TRs e perícias.

---

## 4. Versionamento de Dimensões (Responsividade)

A aplicação adota estratégia **Mobile-First** com três faixas de dimensionamento bem definidas para garantir fluidez tanto no Android quanto no navegador:

### 1. Android Smartphone (`< 640px` — base `360px` a `430px`)
- Layout em **coluna única** ocupando toda a largura com padding horizontal confortável (`px-5`).
- Cabeçalho compacto com o logo **d20** e o selo **D&D 3.5** centralizados.
- Campos de formulário e botões com altura mínima de **`48px`** (`h-12`) para ergonomia de toque.
- Suporte a `safe-area-inset` para barras de status e navegação do Android (Capacitor).

### 2. Tablet (`640px` a `1023px` — `sm` / `md`)
- Container centralizado (`max-w-lg`) em card elevado com borda sutil e brilho radial suave em `#f71568`.
- Espaçamento ampliado (`p-8`), hierarquia tipográfica intermediária e suporte equilibrado a retrato e paisagem.

### 3. Desktop (`≥ 1024px` — `lg` / `xl`)
- Layout em **painel dividido (Split-Screen)**:
  - **Painel Esquerdo (Brand & Sistema):** Fundo preto com atmosfera sutil em `#f71568`, logotipo **d20** em destaque, selo oficial **D&D 3.5** e resumo dos pilares do sistema (Offline-First, Motor 3.5, Modo Batalha).
  - **Painel Direito (Ação):** Área limpa e focada para autenticação, cadastro ou acesso offline.

---

## 5. Componentes & Interação

- **Botão Primário:** Fundo `#f71568`, texto `#ffffff`, `font-semibold`, sombra sutil `shadow-[0_0_24px_-6px_rgba(247,21,104,0.65)]`, transição suave para `#ff2e7a`.
- **Botão Secundário / Outline:** Fundo `#121216`, borda `#27272a`, texto `#ffffff`, hover com borda `#f71568/50`.
- **Inputs:** Fundo `#0e0e12`, borda `#27272a`, foco com `ring-2 ring-[#f71568]/60 border-[#f71568]`.
- **Acessibilidade:** Contraste mínimo AA/AAA, foco visível por teclado e feedback claro em estados de carregamento e erro.
