import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  BETTER_AUTH_SECRET: z
    .string()
    .min(32, "BETTER_AUTH_SECRET es obligatoria y debe tener al menos 32 caracteres."),
  BETTER_AUTH_URL: z.url("BETTER_AUTH_URL es obligatoria y debe ser una URL válida."),
  DATABASE_URL: z.string().min(1, "DATABASE_URL es obligatoria."),
  NEXT_PUBLIC_APP_URL: z.url("NEXT_PUBLIC_APP_URL es obligatoria y debe ser una URL válida."),
});

export const env = envSchema.parse(process.env);
