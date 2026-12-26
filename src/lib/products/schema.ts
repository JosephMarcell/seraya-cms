import { z } from "zod";
import { imageSchema } from "@/lib/settings/schema";

const slug = z
  .string()
  .trim()
  .min(1, "Required")
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers, and hyphens only");

const usd = z.number({ error: "Enter a number" }).int("Whole dollars only").min(0).max(1_000_000);

export const productInputSchema = z
  .object({
    slug,
    name: z.string().trim().min(1, "Required").max(80),
    categoryId: z.string().min(1, "Select a category"),
    price: usd.min(1, "Price is required"),
    compareAtPrice: usd.nullable(),
    colorway: z.string().trim().max(60),
    origin: z.string().trim().min(1, "Required").max(60),
    weaver: z.string().trim().max(60).nullable(),
    colors: z.array(z.string().trim().min(1).max(30)).max(10),
    images: z.array(imageSchema).min(1, "At least 1 image required").max(12),
    summary: z.string().trim().min(1, "Required").max(300),
    description: z.string().trim().max(1000),
    weave: z.string().trim().max(1000),
    materials: z.string().trim().max(500),
    status: z.enum(["draft", "active", "archived"]),
    isNewArrival: z.boolean(),
    sortOrder: z.number().int().min(0).max(100_000),
  })
  .refine((p) => p.compareAtPrice === null || p.compareAtPrice > p.price, {
    path: ["compareAtPrice"],
    message: "Compare-at price must be greater than selling price",
  });

export type ProductInput = z.infer<typeof productInputSchema>;

export const categoryInputSchema = z.object({
  id: z
    .string()
    .trim()
    .min(1, "Required")
    .max(40)
    .regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers, and hyphens only"),
  slug,
  label: z.string().trim().min(1, "Required").max(30),
  image: imageSchema,
  sortOrder: z.number().int().min(0).max(1000),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;
