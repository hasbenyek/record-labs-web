import { betterAuth } from "better-auth";
import { getMigrations } from "better-auth/db/migration";
import { nextCookies } from "better-auth/next-js";
import { bearer } from "better-auth/plugins/bearer";
import { emailOTP } from "better-auth/plugins/email-otp";
import { magicLink } from "better-auth/plugins/magic-link";
import { ensureAppTables, getBetterAuthDatabase, isPostgresConfigured } from "./db";
import { sendMagicLinkEmail, sendOtpEmail } from "./email";

const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
export const googleOAuthEnabled = Boolean(googleClientId && googleClientSecret);

export const DEFAULT_PROD_AUTH_URL = "https://recordlab.cv";

const resolvedBaseUrl =
  process.env.BETTER_AUTH_URL?.trim() ||
  (process.env.VERCEL === "1" ? DEFAULT_PROD_AUTH_URL : undefined);

export function getAuthOrigin(fallbackOrigin: string): string {
  return resolvedBaseUrl || fallbackOrigin;
}

const vercelPreviewUrl = process.env.VERCEL_URL?.trim()
  ? `https://${process.env.VERCEL_URL.trim()}`
  : undefined;
const trustedOrigins = Array.from(
  new Set(
    [
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://record-labs-web.vercel.app",
      "https://recordlab.cv",
      "https://www.recordlab.cv",
      resolvedBaseUrl,
      vercelPreviewUrl,
    ].filter((v): v is string => Boolean(v)),
  ),
);

function createAuthInstance() {
  return betterAuth({
    database: getBetterAuthDatabase(),
    secret:
      process.env.BETTER_AUTH_SECRET?.trim() ||
      "dev-only-record-labs-secret-change-in-production-32chars",
    baseURL: resolvedBaseUrl || undefined,
    trustedOrigins,
    emailAndPassword: { enabled: false },
    socialProviders: googleOAuthEnabled
      ? {
          google: {
            clientId: googleClientId,
            clientSecret: googleClientSecret,
            overrideUserInfoOnSignIn: true,
            prompt: "select_account",
          },
        }
      : {},
    session: {
      expiresIn: 60 * 60 * 24 * 90,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 5 * 60 },
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 60,
      storage: "database",
    },
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: 600,
        allowedAttempts: 5,
        sendVerificationOTP: async ({ email, otp }) => {
          await sendOtpEmail(email, otp);
        },
      }),
      magicLink({
        expiresIn: 600,
        sendMagicLink: async ({ email, url }) => {
          await sendMagicLinkEmail(email, url);
        },
      }),
      bearer(),
      nextCookies(), // must remain last
    ],
  });
}

type AuthInstance = ReturnType<typeof createAuthInstance>;

interface MigrationGlobal {
  __rlAuth?: AuthInstance;
  __rlAuthMigrated?: Promise<void>;
}

const g = globalThis as unknown as MigrationGlobal;

export function getAuth(): AuthInstance {
  if (!g.__rlAuth) {
    g.__rlAuth = createAuthInstance();
  }
  return g.__rlAuth;
}

export function ensureAuthReady(): Promise<void> {
  if (process.env.VERCEL === "1") {
    if (!process.env.BETTER_AUTH_SECRET?.trim()) {
      return Promise.reject(
        new Error("BETTER_AUTH_SECRET must be set in production."),
      );
    }
    if (!isPostgresConfigured()) {
      return Promise.reject(
        new Error(
          "DATABASE_URL (Postgres) must be configured in Vercel environment variables.",
        ),
      );
    }
  }
  if (!g.__rlAuthMigrated) {
    g.__rlAuthMigrated = (async () => {
      const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(getAuth().options);
      if (toBeCreated.length > 0 || toBeAdded.length > 0) {
        await runMigrations();
      }
      await ensureAppTables();
    })().catch((err) => {
      g.__rlAuthMigrated = undefined;
      throw err;
    });
  }
  return g.__rlAuthMigrated;
}
