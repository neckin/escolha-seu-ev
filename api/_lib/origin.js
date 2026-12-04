// Restringe quem pode chamar /api/segfy/* pelo navegador. ALLOWED_ORIGIN =
// origens separadas por vírgula (ex.: https://escolha-seu-ev.vercel.app).
// Sem a variável, libera tudo em dev/preview e recusa tudo em produção.
//
// Compara a origem exata (protocolo + host + porta), nunca o começo da string:
// com startsWith, "https://site.app.atacante.com" passaria por "https://site.app".
// Não barra scripts fora do navegador (o header pode ser forjado), só impede
// outros sites de usarem este backend a partir do navegador de um visitante.

function originOf(value) {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

export function isAllowedOrigin(req) {
  const allowed = process.env.ALLOWED_ORIGIN;
  // Em produção, esquecer a variável não pode abrir o backend para qualquer
  // site: sem ALLOWED_ORIGIN, recusa (falha fechada). Fora de produção libera.
  if (!allowed) {
    if (process.env.VERCEL_ENV === "production") {
      console.error("[origin] ALLOWED_ORIGIN não configurada em produção; recusando.");
      return false;
    }
    return true;
  }

  const origin = originOf(req.headers.origin || req.headers.referer || "");
  if (!origin) return false;

  return allowed
    .split(",")
    .map((entry) => originOf(entry.trim()))
    .some((entry) => entry === origin);
}
