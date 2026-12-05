import { z } from 'zod'

const utf8Encoder = new TextEncoder()

export function getUtf8ByteLength(value: string): number {
  return utf8Encoder.encode(value).length
}

export const PASSWORD_REQUIREMENTS = [
  {
    id: 'length',
    label: 'At least 8 characters',
    test: (value: string) => value.length >= 8,
  },
  {
    id: 'letter',
    label: 'At least one letter',
    test: (value: string) => /\p{L}/u.test(value),
  },
  {
    id: 'number',
    label: 'At least one number',
    test: (value: string) => /\p{N}/u.test(value),
  },
  {
    id: 'special',
    label: 'At least one special character',
    test: (value: string) => /[^\p{L}\p{N}\s]/u.test(value),
  },
] as const

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .max(254, 'Email must be 254 characters or fewer')
  .email('Please enter a valid email address')

export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, 'Full name must be at least 3 characters')
      .max(100, 'Full name must be 100 characters or fewer'),
    email: emailSchema,
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .refine(
        (value) => /\p{L}/u.test(value),
        'Password must contain at least one letter',
      )
      .refine(
        (value) => /\p{N}/u.test(value),
        'Password must contain at least one number',
      )
      .refine(
        (value) => /[^\p{L}\p{N}\s]/u.test(value),
        'Password must contain at least one special character',
      )
      .refine(
        (value) => getUtf8ByteLength(value) <= 72,
        'Password must not exceed 72 bytes',
      ),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const signinSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, 'Password is required')
    .refine(
      (value) => getUtf8ByteLength(value) <= 72,
      'Password must not exceed 72 bytes',
    ),
})

export type SignupFormValues = z.infer<typeof signupSchema>
export type SigninFormValues = z.infer<typeof signinSchema>
