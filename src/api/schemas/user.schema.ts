import { z } from 'zod';
import { IdSchema } from './common.schema';

/** Password policy enforced by `POST /users/register`. */
export const PasswordSchema = z
  .string()
  .min(8)
  .regex(/[a-z]/, 'needs a lowercase letter')
  .regex(/[A-Z]/, 'needs an uppercase letter')
  .regex(/\d/, 'needs a number')
  .regex(/[^A-Za-z0-9]/, 'needs a symbol');

export const AddressSchema = z.object({
  street: z.string().max(70).nullable(),
  house_number: z.string().max(10).nullable(),
  city: z.string().max(40).nullable(),
  state: z.string().max(40).nullable(),
  country: z.string().max(40).nullable(),
  postal_code: z.string().max(10).nullable(),
});

/** Payload of `POST /users/register` (mirrors the OpenAPI `UserRequest`). */
export const RegisterUserSchema = z.object({
  first_name: z.string().min(1).max(40),
  last_name: z.string().min(1).max(20),
  email: z.email().max(256),
  password: PasswordSchema,
  dob: z.iso.date().optional(),
  phone: z.string().max(24).optional(),
  address: AddressSchema.partial().optional(),
});

export const UserSchema = z.object({
  id: IdSchema,
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
  phone: z.string().nullable().optional(),
  dob: z.string().nullable().optional(),
  address: AddressSchema,
  created_at: z.string().min(1),
});

export const TokenSchema = z.object({
  access_token: z.jwt(),
  token_type: z.literal('bearer'),
  expires_in: z.number().int().positive(),
});

export type RegisterUser = z.infer<typeof RegisterUserSchema>;
export type User = z.infer<typeof UserSchema>;
export type Token = z.infer<typeof TokenSchema>;
