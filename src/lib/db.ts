import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { DatabaseSync as NodeDatabaseSync } from "node:sqlite";
import { Pool } from "pg";

export interface SyncPayload {
  library: Record<string, unknown>;
  prefs: Record<string, string>;
  searchHistory: string[];
}

export interface SyncRecord {
  userId: string;
  revision: number;
  updatedAtMs: number;
  payload: SyncPayload;
}

export type PutSyncResult =
  | { conflict: false; revision: number; updatedAtMs: number }
  | { conflict: true; current: SyncRecord };

export const FORBIDDEN_PREF_KEYS = new Set<string>([
  "googleCookie",
  "googleVisitorData",
  "googleDataSyncId",
  "googleAccountName",
  "googleAccountEmail",
  "googleAccountChannelHandle",
  "googleAccountPhoto",
  "googleSignedOut",
  "lastFmSessionKey",
  "lastFmUsername",
  "lastFmApiKey",
  "lastFmSecret",
  "lastFmApiSecret",
  "connectDeviceId",
  "preferencesMigrated",
  "windowSessionSaved",
  "windowPlacement",
  "windowWidth",
  "windowHeight",
  "floatingLyricsPosSaved",
  "floatingLyricsPosX",
  "floatingLyricsPosY",
  "lastPlayback",
  "rlAccountTokenEnc",
  "rlAccountUserId",
  "rlAccountEmail",
  "rlAccountName",
  "rlAccountImage",
  "rlAccountGoogleSub",
  "rlAccountSyncRevision",
  "rlAccountBaseUrl",
]);

export function sanitizeSyncPrefs(prefs: unknown): Record<string, string> {
  if (!prefs || typeof prefs !== "object" || Array.isArray(prefs)) {
    return {};
  }
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(prefs as Record<string, unknown>)) {
    if (FORBIDDEN_PREF_KEYS.has(k)) continue;
    if (typeof v === "string") {
      clean[k] = v;
    } else if (v !== null && v !== undefined) {
      clean[k] = String(v);
    }
  }
  return clean;
}

export function hashDesktopCode(code: string): string {
  return createHash("sha256").update(code, "utf8").digest("hex");
}

export function computePkceS256(verifier: string): string {
  return createHash("sha256").update(verifier, "ascii").digest("base64url");
}

export function isPostgresConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim() ?? "";
  return url.startsWith("postgres://") || url.startsWith("postgresql://");
}

interface GlobalDbCache {
  __rlPgPool?: Pool;
  __rlSqlite?: NodeDatabaseSync;
  __rlTablesReady?: Promise<void>;
}

const g = globalThis as unknown as GlobalDbCache;

export function getPgPool(): Pool {
  if (!g.__rlPgPool) {
    g.__rlPgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
    });
  }
  return g.__rlPgPool;
}

export function getSqliteDb(): NodeDatabaseSync {
  if (process.env.VERCEL === "1" && !isPostgresConfigured()) {
    throw new Error(
      "DATABASE_URL (Postgres) must be configured in Vercel environment variables.",
    );
  }
  if (!g.__rlSqlite) {
    // Load built-in `node:sqlite` via Node 22+ `process.getBuiltinModule` so Turbopack
    // never tries to rewrite it into an unsupported CJS `node:` URL require.
    const getBuiltin = (
      process as NodeJS.Process & {
        getBuiltinModule?: (id: string) => unknown;
      }
    ).getBuiltinModule;
    const sqliteMod = getBuiltin?.("node:sqlite") as
      | { DatabaseSync?: new (filePath: string) => NodeDatabaseSync }
      | undefined;
    if (!sqliteMod?.DatabaseSync) {
      throw new Error(
        "Local SQLite fallback requires Node 22+ or a configured Postgres DATABASE_URL.",
      );
    }
    const dataDir = path.join(process.cwd(), ".data");
    fs.mkdirSync(dataDir, { recursive: true });
    const dbPath = path.join(dataDir, "recordlabs-auth.db");
    const db = new sqliteMod.DatabaseSync(dbPath);
    db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
    g.__rlSqlite = db;
  }
  return g.__rlSqlite;
}

export function getBetterAuthDatabase(): Pool | NodeDatabaseSync {
  if (process.env.VERCEL === "1" && !isPostgresConfigured()) {
    throw new Error(
      "DATABASE_URL (Postgres) must be configured in Vercel environment variables.",
    );
  }
  return isPostgresConfigured() ? getPgPool() : getSqliteDb();
}

export function ensureAppTables(): Promise<void> {
  if (!g.__rlTablesReady) {
    g.__rlTablesReady = (async () => {
      if (isPostgresConfigured()) {
        const pool = getPgPool();
        await pool.query(`
          CREATE TABLE IF NOT EXISTS rl_user_sync (
            user_id TEXT PRIMARY KEY,
            revision INTEGER NOT NULL DEFAULT 1,
            updated_at_ms BIGINT NOT NULL,
            library_json TEXT NOT NULL,
            prefs_json TEXT NOT NULL,
            search_history_json TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS rl_desktop_codes (
            code_hash TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            session_token TEXT NOT NULL,
            code_challenge TEXT NOT NULL,
            expires_at_ms BIGINT NOT NULL
          );
        `);
      } else {
        const db = getSqliteDb();
        db.exec(`
          CREATE TABLE IF NOT EXISTS rl_user_sync (
            user_id TEXT PRIMARY KEY,
            revision INTEGER NOT NULL DEFAULT 1,
            updated_at_ms INTEGER NOT NULL,
            library_json TEXT NOT NULL,
            prefs_json TEXT NOT NULL,
            search_history_json TEXT NOT NULL
          );
          CREATE TABLE IF NOT EXISTS rl_desktop_codes (
            code_hash TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            session_token TEXT NOT NULL,
            code_challenge TEXT NOT NULL,
            expires_at_ms INTEGER NOT NULL
          );
        `);
      }
    })().catch((err) => {
      g.__rlTablesReady = undefined;
      throw err;
    });
  }
  return g.__rlTablesReady;
}

function parseSyncRow(row: {
  user_id: string;
  revision: number | string;
  updated_at_ms: number | string;
  library_json: string;
  prefs_json: string;
  search_history_json: string;
}): SyncRecord {
  let library: Record<string, unknown> = {};
  let prefs: Record<string, string> = {};
  let searchHistory: string[] = [];
  try {
    const parsed = JSON.parse(row.library_json);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      library = parsed as Record<string, unknown>;
    }
  } catch {
    library = {};
  }
  try {
    prefs = sanitizeSyncPrefs(JSON.parse(row.prefs_json));
  } catch {
    prefs = {};
  }
  try {
    const parsed = JSON.parse(row.search_history_json);
    if (Array.isArray(parsed)) {
      searchHistory = parsed.filter((x): x is string => typeof x === "string");
    }
  } catch {
    searchHistory = [];
  }
  return {
    userId: row.user_id,
    revision: Number(row.revision) || 0,
    updatedAtMs: Number(row.updated_at_ms) || 0,
    payload: { library, prefs, searchHistory },
  };
}

export async function getUserSync(userId: string): Promise<SyncRecord | null> {
  await ensureAppTables();
  if (isPostgresConfigured()) {
    const pool = getPgPool();
    const res = await pool.query(
      `SELECT user_id, revision, updated_at_ms, library_json, prefs_json, search_history_json
       FROM rl_user_sync WHERE user_id = $1`,
      [userId],
    );
    const row = res.rows[0];
    return row ? parseSyncRow(row) : null;
  }
  const db = getSqliteDb();
  const row = db
    .prepare(
      `SELECT user_id, revision, updated_at_ms, library_json, prefs_json, search_history_json
       FROM rl_user_sync WHERE user_id = ?`,
    )
    .get(userId) as
    | {
        user_id: string;
        revision: number;
        updated_at_ms: number;
        library_json: string;
        prefs_json: string;
        search_history_json: string;
      }
    | undefined;
  return row ? parseSyncRow(row) : null;
}

export async function putUserSync(
  userId: string,
  baseRevision: number,
  payload: SyncPayload,
): Promise<PutSyncResult> {
  await ensureAppTables();
  const nowMs = Date.now();
  const libraryJson = JSON.stringify(payload.library ?? {});
  const prefsJson = JSON.stringify(sanitizeSyncPrefs(payload.prefs));
  const searchHistoryJson = JSON.stringify(
    Array.isArray(payload.searchHistory)
      ? payload.searchHistory.filter((x): x is string => typeof x === "string").slice(0, 200)
      : [],
  );

  if (isPostgresConfigured()) {
    const pool = getPgPool();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const existing = await client.query(
        `SELECT user_id, revision, updated_at_ms, library_json, prefs_json, search_history_json
         FROM rl_user_sync WHERE user_id = $1 FOR UPDATE`,
        [userId],
      );
      if (existing.rows.length === 0) {
        if (baseRevision !== 0) {
          await client.query("ROLLBACK");
          return {
            conflict: true,
            current: {
              userId,
              revision: 0,
              updatedAtMs: 0,
              payload: { library: {}, prefs: {}, searchHistory: [] },
            },
          };
        }
        await client.query(
          `INSERT INTO rl_user_sync (user_id, revision, updated_at_ms, library_json, prefs_json, search_history_json)
           VALUES ($1, 1, $2, $3, $4, $5)`,
          [userId, nowMs, libraryJson, prefsJson, searchHistoryJson],
        );
        await client.query("COMMIT");
        return { conflict: false, revision: 1, updatedAtMs: nowMs };
      }
      const row = existing.rows[0];
      const currentRev = Number(row.revision) || 0;
      if (currentRev !== baseRevision) {
        await client.query("ROLLBACK");
        return { conflict: true, current: parseSyncRow(row) };
      }
      const nextRev = currentRev + 1;
      await client.query(
        `UPDATE rl_user_sync
         SET revision = $2, updated_at_ms = $3, library_json = $4, prefs_json = $5, search_history_json = $6
         WHERE user_id = $1`,
        [userId, nextRev, nowMs, libraryJson, prefsJson, searchHistoryJson],
      );
      await client.query("COMMIT");
      return { conflict: false, revision: nextRev, updatedAtMs: nowMs };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  const db = getSqliteDb();
  const row = db
    .prepare(
      `SELECT user_id, revision, updated_at_ms, library_json, prefs_json, search_history_json
       FROM rl_user_sync WHERE user_id = ?`,
    )
    .get(userId) as
    | {
        user_id: string;
        revision: number;
        updated_at_ms: number;
        library_json: string;
        prefs_json: string;
        search_history_json: string;
      }
    | undefined;

  if (!row) {
    if (baseRevision !== 0) {
      return {
        conflict: true,
        current: {
          userId,
          revision: 0,
          updatedAtMs: 0,
          payload: { library: {}, prefs: {}, searchHistory: [] },
        },
      };
    }
    db.prepare(
      `INSERT INTO rl_user_sync (user_id, revision, updated_at_ms, library_json, prefs_json, search_history_json)
       VALUES (?, 1, ?, ?, ?, ?)`,
    ).run(userId, nowMs, libraryJson, prefsJson, searchHistoryJson);
    return { conflict: false, revision: 1, updatedAtMs: nowMs };
  }

  const currentRev = Number(row.revision) || 0;
  if (currentRev !== baseRevision) {
    return { conflict: true, current: parseSyncRow(row) };
  }
  const nextRev = currentRev + 1;
  db.prepare(
    `UPDATE rl_user_sync
     SET revision = ?, updated_at_ms = ?, library_json = ?, prefs_json = ?, search_history_json = ?
     WHERE user_id = ? AND revision = ?`,
  ).run(nextRev, nowMs, libraryJson, prefsJson, searchHistoryJson, userId, currentRev);
  return { conflict: false, revision: nextRev, updatedAtMs: nowMs };
}

export async function createDesktopCode(params: {
  userId: string;
  sessionToken: string;
  codeChallenge: string;
  ttlMs?: number;
}): Promise<string> {
  await ensureAppTables();
  const rawCode = randomBytes(32).toString("base64url");
  const codeHash = hashDesktopCode(rawCode);
  const expiresAtMs = Date.now() + (params.ttlMs ?? 60_000);

  if (isPostgresConfigured()) {
    const pool = getPgPool();
    await pool.query(`DELETE FROM rl_desktop_codes WHERE expires_at_ms <= $1`, [Date.now()]);
    await pool.query(
      `INSERT INTO rl_desktop_codes (code_hash, user_id, session_token, code_challenge, expires_at_ms)
       VALUES ($1, $2, $3, $4, $5)`,
      [codeHash, params.userId, params.sessionToken, params.codeChallenge, expiresAtMs],
    );
  } else {
    const db = getSqliteDb();
    db.prepare(`DELETE FROM rl_desktop_codes WHERE expires_at_ms <= ?`).run(Date.now());
    db.prepare(
      `INSERT INTO rl_desktop_codes (code_hash, user_id, session_token, code_challenge, expires_at_ms)
       VALUES (?, ?, ?, ?, ?)`,
    ).run(codeHash, params.userId, params.sessionToken, params.codeChallenge, expiresAtMs);
  }
  return rawCode;
}

export async function consumeDesktopCode(params: {
  code: string;
  codeVerifier: string;
}): Promise<{ userId: string; sessionToken: string } | null> {
  await ensureAppTables();
  const codeHash = hashDesktopCode(params.code);
  const nowMs = Date.now();

  let row:
    | {
        user_id: string;
        session_token: string;
        code_challenge: string;
        expires_at_ms: number | string;
      }
    | undefined;

  if (isPostgresConfigured()) {
    const pool = getPgPool();
    const res = await pool.query(
      `DELETE FROM rl_desktop_codes WHERE code_hash = $1
       RETURNING user_id, session_token, code_challenge, expires_at_ms`,
      [codeHash],
    );
    row = res.rows[0];
  } else {
    const db = getSqliteDb();
    row = db
      .prepare(
        `SELECT user_id, session_token, code_challenge, expires_at_ms
         FROM rl_desktop_codes WHERE code_hash = ?`,
      )
      .get(codeHash) as typeof row;
    if (row) {
      db.prepare(`DELETE FROM rl_desktop_codes WHERE code_hash = ?`).run(codeHash);
    }
  }

  if (!row) return null;
  if (Number(row.expires_at_ms) <= nowMs) return null;

  const computed = Buffer.from(computePkceS256(params.codeVerifier), "utf8");
  const expected = Buffer.from(row.code_challenge, "utf8");
  if (computed.length !== expected.length || !timingSafeEqual(computed, expected)) {
    return null;
  }
  return { userId: row.user_id, sessionToken: row.session_token };
}

export async function getGoogleSubForUser(userId: string): Promise<string | null> {
  if (isPostgresConfigured()) {
    const pool = getPgPool();
    const res = await pool.query(
      `SELECT "accountId" FROM "account" WHERE "userId" = $1 AND "providerId" = 'google' LIMIT 1`,
      [userId],
    );
    const raw = res.rows[0]?.accountId;
    const sub = typeof raw === "string" ? raw.trim() : "";
    return sub.length >= 6 ? sub : null;
  }
  const db = getSqliteDb();
  const r = db
    .prepare(
      `SELECT accountId FROM account WHERE userId = ? AND providerId = 'google' LIMIT 1`,
    )
    .get(userId) as { accountId?: string } | undefined;
  const sub = typeof r?.accountId === "string" ? r.accountId.trim() : "";
  return sub.length >= 6 ? sub : null;
}

export async function getUserById(
  userId: string,
): Promise<{ id: string; name: string; email: string; image: string | null } | null> {
  if (isPostgresConfigured()) {
    const pool = getPgPool();
    const res = await pool.query(
      `SELECT id, name, email, image FROM "user" WHERE id = $1 LIMIT 1`,
      [userId],
    );
    const r = res.rows[0];
    if (!r) return null;
    return {
      id: String(r.id),
      name: String(r.name ?? ""),
      email: String(r.email ?? ""),
      image: typeof r.image === "string" ? r.image : null,
    };
  }
  const db = getSqliteDb();
  const r = db
    .prepare(`SELECT id, name, email, image FROM "user" WHERE id = ? LIMIT 1`)
    .get(userId) as
    | { id: string; name: string; email: string; image: string | null }
    | undefined;
  return r ?? null;
}
