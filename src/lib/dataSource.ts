/**
 * Origem dos dados no navegador.
 *
 * O servidor (/api/*) é a ÚNICA fonte de chamados e colaboradores. Versões antigas do app também
 * consultavam/gravavam o Supabase direto do navegador (credenciais VITE_* ou salvas no localStorage)
 * e guardavam caches sem dono; quando essas credenciais apontavam para outra base, a tela alternava
 * para chamados antigos. Aqui ficam o cache "com dono" e a limpeza desses resíduos.
 */

/** Chaves antigas que podiam trazer dados de outra base para a tela. */
const LEGACY_KEYS = [
  "gran7_tickets_cache", // cache de chamados sem dono (podia vir do Supabase direto)
  "gran7_users_cache",
  "gran7_tickets_backup", // supabase-client-db.ts (módulo antigo)
  "gran7_users_backup",
  "gran7_supabase_url", // credenciais Supabase do navegador (não são mais usadas)
  "gran7_supabase_key",
];

export function clearLegacyBrowserDataSources(): void {
  try {
    for (const k of LEGACY_KEYS) localStorage.removeItem(k);
  } catch {
    /* localStorage indisponível: nada a limpar */
  }
}

type CacheKind = "tickets" | "users";
const cacheKey = (kind: CacheKind) => `gran7_${kind}_cache_v2`;

interface OwnedCache<T> {
  owner: string;
  savedAt: number;
  data: T;
}

/** Último dado VIVO recebido do servidor para este usuário (ou null). */
export function readOwnedCache<T>(kind: CacheKind, owner: string): T | null {
  if (!owner) return null;
  try {
    const raw = localStorage.getItem(cacheKey(kind));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as OwnedCache<T>;
    return parsed && parsed.owner === owner ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Guarda SOMENTE dados vindos do servidor, marcados com o usuário da sessão. */
export function writeOwnedCache<T>(kind: CacheKind, owner: string, data: T): void {
  if (!owner) return;
  try {
    const value: OwnedCache<T> = { owner, savedAt: Date.now(), data };
    localStorage.setItem(cacheKey(kind), JSON.stringify(value));
  } catch {
    /* cota cheia: segue sem cache */
  }
}
