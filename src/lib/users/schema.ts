import { z } from "zod";
import { PASSWORD_MIN } from "@/lib/auth/password";

const password = z
  .string()
  .min(PASSWORD_MIN, `Minimal ${PASSWORD_MIN} karakter`)
  .max(200);

export const createUserSchema = z.object({
  email: z.email("Email tidak valid").trim().toLowerCase().max(120),
  name: z.string().trim().min(1, "Wajib diisi").max(60),
  role: z.enum(["admin", "editor"]),
  password,
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1, "Wajib diisi").max(60),
  role: z.enum(["admin", "editor"]),
  active: z.boolean(),
});

export const passwordSchema = z.object({ password });

export const changeOwnPasswordSchema = z
  .object({ current: z.string().min(1, "Wajib diisi"), password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Konfirmasi tidak sama" });

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
