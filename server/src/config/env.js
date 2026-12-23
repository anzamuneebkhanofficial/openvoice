import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]),
  DATABASE_URL: z
    .string()
    .trim()
    .min(1, "DATABASE_URL is required.")
    .refine((value) => {
      try {
        const parsed = new URL(value);
        return (
          ["postgres:", "postgresql:"].includes(parsed.protocol) &&
          Boolean(parsed.hostname)
        );
      } catch {
        return false;
      }
    }, "DATABASE_URL must be a valid PostgreSQL connection URL."),
  CLIENT_ORIGIN: z
    .string()
    .trim()
    .url()
    .refine((value) => {
      try {
        const parsed = new URL(value);
        return (
          ["http:", "https:"].includes(parsed.protocol) &&
          parsed.origin === value
        );
      } catch {
        return false;
      }
    }, "CLIENT_ORIGIN must contain only the web app origin."),
  SESSION_COOKIE_NAME: z
    .string()
    .trim()
    .min(1)
    .regex(/^[A-Za-z0-9_-]+$/, "SESSION_COOKIE_NAME contains invalid characters.")
    .optional(),
  SESSION_TTL_DAYS: z.coerce.number().int().min(1).default(14),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  const details = parsedEnv.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid server environment configuration: ${details}`);
}

const values = parsedEnv.data;

if (
  values.NODE_ENV === "production" &&
  new URL(values.CLIENT_ORIGIN).protocol !== "https:"
) {
  throw new Error(
    "Invalid server environment configuration: CLIENT_ORIGIN must use HTTPS in production."
  );
}

export const env = {
  port: values.PORT,
  nodeEnv: values.NODE_ENV,
  isProd: values.NODE_ENV === "production",
  databaseUrl: values.DATABASE_URL,
  clientOrigin: values.CLIENT_ORIGIN,
  sessionCookieName:
    values.SESSION_COOKIE_NAME ||
    (values.NODE_ENV === "production" ? "__Host-ov_session" : "ov_session"),
  sessionTtlDays: values.SESSION_TTL_DAYS,
};
