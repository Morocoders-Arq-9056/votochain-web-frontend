import { z } from "zod";

const EnvSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url().default("http://localhost:4000/api/v1"),
  NEXT_PUBLIC_EXPLORER_URL: z.string().url().optional(),
  USE_MOCK_API: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  MOCK_DB_BACKEND: z.enum(["file", "redis"]).default("file"),
  KV_REST_API_URL: z.string().url().optional(),
  KV_REST_API_TOKEN: z.string().min(1).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
  MOCK_DB_DIR: z.string().min(1).optional(),
  MOCK_DB_FILE: z.string().min(1).optional(),
});

export const env = EnvSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_EXPLORER_URL: process.env.NEXT_PUBLIC_EXPLORER_URL,
  USE_MOCK_API: process.env.USE_MOCK_API,
  MOCK_DB_BACKEND: process.env.MOCK_DB_BACKEND,
  KV_REST_API_URL: process.env.KV_REST_API_URL,
  KV_REST_API_TOKEN: process.env.KV_REST_API_TOKEN,
  UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
  MOCK_DB_DIR: process.env.MOCK_DB_DIR,
  MOCK_DB_FILE: process.env.MOCK_DB_FILE,
});
