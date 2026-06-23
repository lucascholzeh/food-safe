/**
 * Schemas de validação Zod e tipos inferidos.
 */
import { z } from 'zod';

export const dietaryOptionSchema = z.enum([
  'gluten_free',
  'lactose_free',
  'dairy_free',
  'vegan',
]);

export const establishmentTypeSchema = z.enum(['restaurant', 'bar', 'cafe']);

export const menuItemSchema = z.object({
  name: z.string().min(2, 'Nome muito curto').max(80),
  description: z.string().max(200).optional(),
  price: z.number().nonnegative('Preço inválido'),
  dietaryOptions: z.array(dietaryOptionSchema).default([]),
  imageUrl: z.string().url('URL inválida').optional(),
});

export const establishmentSchema = z.object({
  name: z.string().min(3, 'Mínimo de 3 caracteres').max(100),
  type: establishmentTypeSchema,
  description: z.string().min(10, 'Descreva com ao menos 10 caracteres').max(500),
  address: z.string().min(5, 'Endereço muito curto'),
  phone: z
    .string()
    .regex(/^\+?[\d\s()-]{8,}$/, 'Telefone inválido'),
  dietaryOptions: z
    .array(dietaryOptionSchema)
    .min(1, 'Selecione ao menos uma opção alimentar'),
  menuItems: z.array(menuItemSchema).default([]),
  imageUrl: z.string().url('URL inválida').optional(),
});

export const loginSchema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'Mínimo de 6 caracteres'),
});

export const userRoleSchema = z.enum(['consumer', 'restaurant']);

/** Dados do restaurante exigidos quando o registro é do tipo `restaurant`. */
export const restaurantProfileSchema = z.object({
  restaurantName: z.string().min(3, 'Mínimo de 3 caracteres').max(100),
  address: z.string().min(5, 'Endereço muito curto'),
  phone: z.string().regex(/^\+?[\d\s()-]{8,}$/, 'Telefone inválido'),
  dietaryOptions: z
    .array(dietaryOptionSchema)
    .min(1, 'Selecione ao menos uma opção alimentar'),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Informe seu nome'),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(6, 'Mínimo de 6 caracteres'),
    role: userRoleSchema.default('consumer'),
    restaurant: restaurantProfileSchema.optional(),
  })
  .refine((data) => data.role !== 'restaurant' || data.restaurant !== undefined, {
    message: 'Preencha os dados do restaurante',
    path: ['restaurant'],
  });

export const reviewSchema = z.object({
  rating: z.number().int().min(1, 'Dê ao menos 1 estrela').max(5),
  comment: z.string().max(500).optional(),
});

// Tipos inferidos para uso nos formulários.
export type EstablishmentFormValues = z.infer<typeof establishmentSchema>;
export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ReviewFormValues = z.infer<typeof reviewSchema>;
