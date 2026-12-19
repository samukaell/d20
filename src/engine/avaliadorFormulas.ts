export interface ContextoAvaliacao {
  mod?: Record<string, number>;
  nivel?: Record<string, number>;
  bba?: number;
  param?: Record<string, number>;
  arma?: Record<string, string | number | boolean>;
  estado?: Record<string, string | number | boolean>;
  [chave: string]: unknown;
}

/**
 * Resolve um caminho pontuado (ex.: "mod.forca", "arma.id", "nivel.total", "param.x")
 * dentro do contexto de avaliação.
 */
function resolverVariavel(
  caminho: string,
  ctx: ContextoAvaliacao
): string | number | boolean | undefined {
  const partes = caminho.trim().split(".");
  let atual: unknown = ctx;

  for (const parte of partes) {
    if (atual == null || typeof atual !== "object") return undefined;
    atual = (atual as Record<string, unknown>)[parte];
  }

  if (
    typeof atual === "string" ||
    typeof atual === "number" ||
    typeof atual === "boolean"
  ) {
    return atual;
  }
  return undefined;
}

function parseValorLiteral(
  token: string,
  ctx: ContextoAvaliacao
): string | number | boolean | undefined {
  const t = token.trim();
  if (
    (t.startsWith("'") && t.endsWith("'")) ||
    (t.startsWith('"') && t.endsWith('"'))
  ) {
    return t.slice(1, -1);
  }
  if (t === "true") return true;
  if (t === "false") return false;
  if (/^[+-]?\d+(\.\d+)?$/.test(t)) return Number(t);
  return resolverVariavel(t, ctx);
}

/**
 * Avalia uma cláusula condicional simples, incluindo suporte ao operador `in [...]`:
 * Ex.:
 *  - "arma.id in ['sabre', 'chicote', 'corrente_com_cravos']"
 *  - "arma.duas_maos == true"
 *  - "estado.flanqueando == true"
 *  - "bba >= 1"
 */
function avaliarClausulaSimples(
  clausula: string,
  ctx: ContextoAvaliacao
): boolean {
  const limpa = clausula.trim();
  if (!limpa) return true;

  // Operador `not in [...]` ou `in [...]`
  const matchIn = limpa.match(
    /^([a-zA-Z_][a-zA-Z0-9_.]*)\s+(not\s+in|in)\s+\[([^\]]*)\]$/i
  );
  if (matchIn) {
    const esquerda = resolverVariavel(matchIn[1], ctx);
    const operador = matchIn[2].toLowerCase().replace(/\s+/g, " ");
    const itensBrutos = matchIn[3]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => parseValorLiteral(s, ctx));

    const contido = itensBrutos.some((item) => item === esquerda);
    return operador === "not in" ? !contido : contido;
  }

  // Operadores de comparação binária
  const matchComp = limpa.match(
    /^([a-zA-Z0-9_.'"-]+)\s*(==|!=|>=|<=|>|<)\s*([a-zA-Z0-9_.'"-]+)$/
  );
  if (matchComp) {
    const esq = parseValorLiteral(matchComp[1], ctx);
    const op = matchComp[2];
    const dir = parseValorLiteral(matchComp[3], ctx);

    switch (op) {
      case "==":
        return esq === dir;
      case "!=":
        return esq !== dir;
      case ">=":
        return Number(esq) >= Number(dir);
      case "<=":
        return Number(esq) <= Number(dir);
      case ">":
        return Number(esq) > Number(dir);
      case "<":
        return Number(esq) < Number(dir);
      default:
        return false;
    }
  }

  // Valor booleano direto (ex.: "estado.flanqueando")
  return Boolean(parseValorLiteral(limpa, ctx));
}

/**
 * Avaliador seguro de condições (sem eval()), suportando `&&`, `||` e `in [...]`.
 */
export function avaliarCondicao(
  condicao: string | undefined,
  ctx: ContextoAvaliacao
): boolean {
  if (!condicao || !condicao.trim()) return true;

  const blocosOr = condicao.split("||");
  return blocosOr.some((blocoOr) => {
    const blocosAnd = blocoOr.split("&&");
    return blocosAnd.every((clausula) => avaliarClausulaSimples(clausula, ctx));
  });
}

/**
 * Avaliador seguro de fórmulas matemáticas (sem eval()).
 * Suporta: +, -, *, /, parênteses, floor(), ceil(), min(), max() e variáveis de contexto.
 */
export function avaliarFormula(
  formula: string,
  ctx: ContextoAvaliacao = {}
): number {
  const expr = formula.trim();
  if (!expr) return 0;

  // Substitui variáveis conhecidas (ex.: mod.forca, nivel.total, bba, param.x)
  const substituida = expr.replace(
    /\b(?!floor|ceil|min|max)([a-zA-Z_][a-zA-Z0-9_.]*)\b/g,
    (token) => {
      const val = resolverVariavel(token, ctx);
      return typeof val === "number" ? String(val) : "0";
    }
  );

  let pos = 0;

  const pularEspacos = () => {
    while (pos < substituida.length && /\s/.test(substituida[pos])) pos++;
  };

  const parseExpressao = (): number => {
    let valor = parseTermo();
    pularEspacos();
    while (pos < substituida.length) {
      const ch = substituida[pos];
      if (ch === "+") {
        pos++;
        valor += parseTermo();
      } else if (ch === "-") {
        pos++;
        valor -= parseTermo();
      } else {
        break;
      }
      pularEspacos();
    }
    return valor;
  };

  const parseTermo = (): number => {
    let valor = parseFator();
    pularEspacos();
    while (pos < substituida.length) {
      const ch = substituida[pos];
      if (ch === "*") {
        pos++;
        valor *= parseFator();
      } else if (ch === "/") {
        pos++;
        const divisor = parseFator();
        valor = divisor === 0 ? 0 : valor / divisor;
      } else {
        break;
      }
      pularEspacos();
    }
    return valor;
  };

  const parseFator = (): number => {
    pularEspacos();
    if (substituida[pos] === "+") {
      pos++;
      return parseFator();
    }
    if (substituida[pos] === "-") {
      pos++;
      return -parseFator();
    }
    if (substituida[pos] === "(") {
      pos++;
      const val = parseExpressao();
      pularEspacos();
      if (substituida[pos] === ")") pos++;
      return val;
    }

    // Funções: floor(), ceil(), min(), max()
    const matchFn = substituida.slice(pos).match(/^(floor|ceil|min|max)\s*\(/);
    if (matchFn) {
      const fn = matchFn[1];
      pos += matchFn[0].length;
      const args: number[] = [];
      pularEspacos();
      if (substituida[pos] !== ")") {
        args.push(parseExpressao());
        pularEspacos();
        while (substituida[pos] === ",") {
          pos++;
          args.push(parseExpressao());
          pularEspacos();
        }
      }
      if (substituida[pos] === ")") pos++;

      if (fn === "floor") return Math.floor(args[0] ?? 0);
      if (fn === "ceil") return Math.ceil(args[0] ?? 0);
      if (fn === "min") return args.length ? Math.min(...args) : 0;
      if (fn === "max") return args.length ? Math.max(...args) : 0;
    }

    const matchNum = substituida.slice(pos).match(/^\d+(\.\d+)?/);
    if (matchNum) {
      pos += matchNum[0].length;
      return Number(matchNum[0]);
    }

    return 0;
  };

  const resultado = parseExpressao();
  return Number.isFinite(resultado) ? resultado : 0;
}
