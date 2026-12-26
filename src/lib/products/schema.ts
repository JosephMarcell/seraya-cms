import { z } from "zod";
import { imageSchema } from "@/lib/settings/schema";

const slug = z
  .string()
  .trim()
  .min(1, "Wajib diisi")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Huruf kecil, angka dan tanda hubung saja");

const rupiah = z.number({ error: "Isi angka" }).int("Tanpa desimal").min(0).max(1_000_000_000);

export const productInputSchema = z
  .object({
    slug,
    name: z.string().trim().min(1, "Wajib diisi").max(80),
    categoryId: z.string().min(1, "Pilih kategori"),
    price: rupiah.min(1, "Harga wajib diisi"),
    compareAtPrice: rupiah.nullable(),
    colorway: z.string().trim().max(60),
    origin: z.string().trim().min(1, "Wajib diisi").max(60),
    weaver: z.string().trim().max(60).nullable(),
    colors: z.array(z.string().trim().min(1).max(30)).max(10),
    images: z.array(imageSchema).min(1, "Minimal 1 gambar").max(12),
    summary: z.string().trim().min(1, "Wajib diisi").max(300),
    description: z.string().trim().max(1000),
    weave: z.string().trim().max(1000),
    materials: z.string().trim().max(500),
    status: z.enum(["draft", "active", "archived"]),
    isNewArrival: z.boolean(),
    sortOrder: z.number().int().min(0).max(100_000),
  })
  .refine((p) => p.compareAtPrice === null || p.compareAtPrice > p.price, {
    path: ["compareAtPrice"],
    message: "Harga coret harus lebih besar dari harga jual",
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "Wajib diisi")
    .max(40)
    .regex(/^[a-z0-9-]+$/, "Huruf kecil, angka dan tanda hubung saja"),
  slug,
  label: z.string().trim().min(1, "Wajib diisi").max(30),
  image: imageSchema,
  sortOrder: z.number().int().min(0).max(1000),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
